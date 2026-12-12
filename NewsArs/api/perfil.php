<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

$method = newsars_require_get_or_post();

if ($method === 'GET') {
    try {
        $pdo = newsars_db();
        $viewer = newsars_current_user();
        $requestedId = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
        $usernameValue = $_GET['username'] ?? $_GET['user'] ?? '';
        if (!is_string($usernameValue)) {
            newsars_json_response(['ok' => false, 'error' => 'El nombre de usuario no es válido.'], 422);
        }
        $username = trim($usernameValue);
        if (array_key_exists('id', $_GET) && ($requestedId === false || $requestedId === null || $requestedId < 1)) {
            newsars_json_response(['ok' => false, 'error' => 'El id del perfil no es válido.'], 422);
        }
        if ($requestedId !== null && $requestedId !== false && $username !== '') {
            newsars_json_response(['ok' => false, 'error' => 'Indica un id o un usuario, no ambos.'], 400);
        }

        if (($requestedId === null || $requestedId === false) && $username === '') {
            $viewer = newsars_require_auth();
            $requestedId = (int) $viewer['id'];
        }
        if ($username !== '' && strlen($username) > 50) {
            newsars_json_response(['ok' => false, 'error' => 'El nombre de usuario no es válido.'], 422);
        }
        $connectionsValue = $_GET['conexiones'] ?? '';
        if (!is_string($connectionsValue) || !in_array($connectionsValue, ['', 'followers', 'following'], true)) {
            newsars_json_response(['ok' => false, 'error' => 'El tipo de conexiones no es válido.'], 422);
        }

        $sql = 'SELECT u.id_usuario, u.nombre_completo, u.username, u.correo, u.rol_creativo, u.biografia, '
            . 'u.estado_texto, u.ubicacion, u.sitio_web, u.avatar_url, u.banner_url, '
            . 'u.color_acento, u.perfil_privado, u.creado_en, '
            . 'COALESCE((SELECT cu.mostrar_estado_linea FROM configuracion_usuario cu '
            . 'WHERE cu.id_usuario = u.id_usuario), 1) AS mostrar_estado_linea, '
            . '(SELECT COUNT(*) FROM seguidores s WHERE s.id_seguido = u.id_usuario) AS seguidores, '
            . '(SELECT COUNT(*) FROM seguidores s WHERE s.id_seguidor = u.id_usuario) AS seguidos, '
            . '(SELECT COUNT(*) FROM publicaciones p WHERE p.id_usuario = u.id_usuario) AS publicaciones, '
            . '(SELECT COUNT(*) FROM seguidores s WHERE s.id_seguidor = :viewer_following '
            . 'AND s.id_seguido = u.id_usuario) AS seguido_por_viewer '
            . 'FROM usuarios u WHERE ';
        $params = ['viewer_following' => $viewer === null ? 0 : (int) $viewer['id']];
        if ($username !== '') {
            $sql .= 'u.username = :username';
            $params['username'] = $username;
        } else {
            $sql .= 'u.id_usuario = :user_id';
            $params['user_id'] = (int) $requestedId;
        }
        $sql .= ' LIMIT 1';
        $statement = $pdo->prepare($sql);
        $statement->execute($params);
        $profile = $statement->fetch();
        if (!$profile) {
            newsars_json_response(['ok' => false, 'error' => 'No encontramos ese perfil.'], 404);
        }

        $isOwner = $viewer !== null && (int) $viewer['id'] === (int) $profile['id_usuario'];
        $isPrivate = (int) $profile['perfil_privado'] === 1;
        $privacyLocked = $isPrivate && !$isOwner && (int) $profile['seguido_por_viewer'] !== 1;
        $showOnlineStatus = (bool) $profile['mostrar_estado_linea'];

        $posts = [];
        if (!$privacyLocked) {
            $postsQuery = $pdo->prepare(
            'SELECT p.id_publicacion, p.titulo, p.contenido, p.categoria, p.imagen_url, p.es_fijada, p.creado_en, '
            . '(SELECT COUNT(*) FROM reacciones r WHERE r.id_publicacion = p.id_publicacion) AS reacciones, '
            . '(SELECT r.tipo FROM reacciones r WHERE r.id_publicacion = p.id_publicacion '
            . 'AND r.id_usuario = :viewer_id LIMIT 1) AS mi_reaccion, '
            . '(SELECT COUNT(*) FROM comentarios c JOIN usuarios cu ON cu.id_usuario = c.id_usuario '
            . 'WHERE c.id_publicacion = p.id_publicacion AND (cu.perfil_privado = 0 '
            . 'OR cu.id_usuario = :comment_owner_count OR EXISTS (SELECT 1 FROM seguidores sc '
            . 'WHERE sc.id_seguidor = :comment_viewer_count AND sc.id_seguido = cu.id_usuario))) AS total_comentarios, '
            . 'GROUP_CONCAT(DISTINCT e.nombre ORDER BY e.nombre SEPARATOR \',\') AS etiquetas '
            . 'FROM publicaciones p LEFT JOIN publicacion_etiquetas pe ON pe.id_publicacion = p.id_publicacion '
            . 'LEFT JOIN etiquetas e ON e.id_etiqueta = pe.id_etiqueta '
            . 'WHERE p.id_usuario = :user_id GROUP BY p.id_publicacion '
            . 'ORDER BY p.es_fijada DESC, p.creado_en DESC'
            );
            $postsQuery->execute([
                'user_id' => (int) $profile['id_usuario'],
                'viewer_id' => $viewer === null ? 0 : (int) $viewer['id'],
                'comment_owner_count' => $viewer === null ? 0 : (int) $viewer['id'],
                'comment_viewer_count' => $viewer === null ? 0 : (int) $viewer['id'],
            ]);
            $postRows = $postsQuery->fetchAll();
            $commentsByPost = [];
            if ($postRows) {
                $postIds = array_map(static function (array $post): int {
                    return (int) $post['id_publicacion'];
                }, $postRows);
                $postPlaceholders = [];
                $commentParams = [
                    'comment_owner_id' => $viewer === null ? 0 : (int) $viewer['id'],
                    'comment_viewer_id' => $viewer === null ? 0 : (int) $viewer['id'],
                ];
                foreach ($postIds as $index => $postId) {
                    $key = 'post_' . $index;
                    $postPlaceholders[] = ':' . $key;
                    $commentParams[$key] = $postId;
                }
                $commentsQuery = $pdo->prepare(
                    'SELECT c.id_publicacion, c.id_comentario, c.contenido, c.creado_en, '
                    . 'u.id_usuario, u.nombre_completo, u.username, u.avatar_url '
                    . 'FROM comentarios c JOIN usuarios u ON u.id_usuario = c.id_usuario '
                    . 'WHERE c.id_publicacion IN (' . implode(',', $postPlaceholders) . ') '
                    . 'AND (u.perfil_privado = 0 OR u.id_usuario = :comment_owner_id OR EXISTS ('
                    . 'SELECT 1 FROM seguidores sc WHERE sc.id_seguidor = :comment_viewer_id '
                    . 'AND sc.id_seguido = u.id_usuario)) '
                    . 'ORDER BY c.creado_en DESC, c.id_comentario DESC LIMIT 300'
                );
                $commentsQuery->execute($commentParams);
                foreach ($commentsQuery->fetchAll() as $comment) {
                    $commentsByPost[(int) $comment['id_publicacion']][] = [
                        'id' => (int) $comment['id_comentario'],
                        'contenido' => (string) $comment['contenido'],
                        'autor' => [
                            'id' => (int) $comment['id_usuario'],
                            'nombre_completo' => (string) $comment['nombre_completo'],
                            'username' => (string) $comment['username'],
                            'avatar_url' => (string) ($comment['avatar_url'] ?? ''),
                        ],
                        'creado_en' => (string) $comment['creado_en'],
                    ];
                }
            }
            foreach ($postRows as $post) {
                $posts[] = [
                    'id' => (int) $post['id_publicacion'],
                    'titulo' => (string) $post['titulo'],
                    'contenido' => (string) $post['contenido'],
                    'categoria' => (string) $post['categoria'],
                    'imagen_url' => $post['imagen_url'],
                    'es_fijada' => (bool) $post['es_fijada'],
                    'creado_en' => (string) $post['creado_en'],
                    'reacciones' => (int) $post['reacciones'],
                    'mi_reaccion' => $post['mi_reaccion'],
                    'total_comentarios' => (int) $post['total_comentarios'],
                    'comentarios' => $commentsByPost[(int) $post['id_publicacion']] ?? [],
                    'etiquetas' => $post['etiquetas'] ? explode(',', (string) $post['etiquetas']) : [],
                ];
            }
        }

        $connections = [];
        if ($connectionsValue !== '' && !$privacyLocked) {
            $connectionId = $connectionsValue === 'followers' ? 's.id_seguidor' : 's.id_seguido';
            $relationship = $connectionsValue === 'followers'
                ? 's.id_seguido = :profile_id'
                : 's.id_seguidor = :profile_id';
            $connectionQuery = $pdo->prepare(
                'SELECT u.id_usuario, u.nombre_completo, u.username, u.rol_creativo, u.avatar_url, u.color_acento, '
                . '(SELECT COUNT(*) FROM seguidores viewer_follow WHERE viewer_follow.id_seguidor = :viewer_id '
                . 'AND viewer_follow.id_seguido = u.id_usuario) AS seguido_por_viewer '
                . 'FROM seguidores s JOIN usuarios u ON u.id_usuario = ' . $connectionId . ' '
                . 'WHERE ' . $relationship . ' ORDER BY s.creado_en DESC, u.id_usuario DESC'
            );
            $connectionQuery->execute([
                'profile_id' => (int) $profile['id_usuario'],
                'viewer_id' => $viewer === null ? 0 : (int) $viewer['id'],
            ]);
            foreach ($connectionQuery->fetchAll() as $connection) {
                $connections[] = [
                    'id' => (int) $connection['id_usuario'],
                    'nombre_completo' => (string) $connection['nombre_completo'],
                    'username' => (string) $connection['username'],
                    'rol_creativo' => (string) ($connection['rol_creativo'] ?? 'Creador'),
                    'avatar_url' => (string) ($connection['avatar_url'] ?? ''),
                    'color_acento' => (string) ($connection['color_acento'] ?? 'morado'),
                    'seguido_por_viewer' => (bool) $connection['seguido_por_viewer'],
                ];
            }
        }

        $profileData = [
            'id' => (int) $profile['id_usuario'],
            'nombre_completo' => (string) $profile['nombre_completo'],
            'username' => (string) $profile['username'],
            'rol_creativo' => (string) ($profile['rol_creativo'] ?? 'Creador'),
            'biografia' => (string) ($profile['biografia'] ?? ''),
            'estado_texto' => $showOnlineStatus ? (string) ($profile['estado_texto'] ?? '') : '',
            'ubicacion' => (string) ($profile['ubicacion'] ?? ''),
            'sitio_web' => (string) ($profile['sitio_web'] ?? ''),
            'avatar_url' => (string) ($profile['avatar_url'] ?? ''),
            'banner_url' => (string) ($profile['banner_url'] ?? ''),
            'color_acento' => (string) ($profile['color_acento'] ?? 'morado'),
            'perfil_privado' => $isPrivate,
            'mostrar_estado_linea' => $showOnlineStatus,
            'creado_en' => (string) $profile['creado_en'],
            'seguidores' => (int) $profile['seguidores'],
            'seguidos' => (int) $profile['seguidos'],
            'total_publicaciones' => (int) $profile['publicaciones'],
            'seguido_por_viewer' => (bool) $profile['seguido_por_viewer'],
            'es_propietario' => $isOwner,
            'privacy_locked' => $privacyLocked,
        ];
        if ($privacyLocked) {
            $profileData = [
                'id' => (int) $profile['id_usuario'],
                'nombre_completo' => (string) $profile['nombre_completo'],
                'username' => (string) $profile['username'],
                'avatar_url' => (string) ($profile['avatar_url'] ?? ''),
                'color_acento' => (string) ($profile['color_acento'] ?? 'morado'),
                'perfil_privado' => true,
                'seguido_por_viewer' => false,
                'es_propietario' => false,
                'privacy_locked' => true,
            ];
        }
        if ($isOwner) {
            $profileData['correo'] = (string) $profile['correo'];
        }
        newsars_json_response([
            'ok' => true,
            'mensaje' => 'Perfil obtenido.',
            'datos' => ['perfil' => $profileData, 'publicaciones' => $posts, 'conexiones' => $connections],
            'perfil' => $profileData,
            'publicaciones' => $posts,
            'conexiones' => $connections,
        ]);
    } catch (Throwable $error) {
        newsars_finish_with_server_error($error);
    }
}

$user = newsars_require_auth();
newsars_require_csrf();
$input = newsars_read_json();

$allowedFields = [
    'nombre_completo' => ['type' => 'string', 'max' => 100],
    'username' => ['type' => 'string', 'max' => 50],
    'rol_creativo' => ['type' => 'string', 'max' => 80],
    'biografia' => ['type' => 'string', 'max' => 300],
    'estado_texto' => ['type' => 'string', 'max' => 60],
    'ubicacion' => ['type' => 'string', 'max' => 100],
    'sitio_web' => ['type' => 'string', 'max' => 200],
    'color_acento' => ['type' => 'string', 'max' => 10],
    'perfil_privado' => ['type' => 'boolean'],
];
$updates = [];
foreach ($allowedFields as $field => $rules) {
    if (!array_key_exists($field, $input)) {
        continue;
    }
    $value = $input[$field];
    if ($value === null && in_array($field, ['rol_creativo', 'biografia', 'estado_texto', 'ubicacion', 'sitio_web'], true)) {
        $updates[$field] = null;
        continue;
    }
    if ($rules['type'] === 'boolean') {
        if (!is_bool($value) && !in_array($value, [0, 1, '0', '1'], true)) {
            newsars_json_response(['ok' => false, 'error' => "El campo {$field} debe ser booleano."], 422);
        }
        $updates[$field] = (int) (bool) $value;
        continue;
    }
    if (!is_string($value)) {
        newsars_json_response(['ok' => false, 'error' => "El campo {$field} no es válido."], 422);
    }
    $value = trim($value);
    if (preg_match_all('/./us', $value, $unusedMatches) > $rules['max']) {
        newsars_json_response(['ok' => false, 'error' => "El campo {$field} supera el máximo permitido."], 422);
    }
    if ($field === 'nombre_completo' && preg_match_all('/./us', $value, $unusedMatches) < 2) {
        newsars_json_response(['ok' => false, 'error' => 'El nombre debe tener al menos 2 caracteres.'], 422);
    }
    if ($field === 'username' && !preg_match('/^[A-Za-z0-9._]{3,50}$/', $value)) {
        newsars_json_response(['ok' => false, 'error' => 'El nombre de usuario debe tener entre 3 y 50 caracteres válidos.'], 422);
    }
    if ($field === 'color_acento' && !in_array($value, ['morado', 'azul', 'naranja'], true)) {
        newsars_json_response(['ok' => false, 'error' => 'El color de acento no es válido.'], 422);
    }
    if ($field === 'sitio_web' && $value !== '') {
        $url = filter_var($value, FILTER_VALIDATE_URL);
        $scheme = strtolower((string) parse_url($value, PHP_URL_SCHEME));
        if ($url === false || !in_array($scheme, ['http', 'https'], true)) {
            newsars_json_response(['ok' => false, 'error' => 'El sitio web debe ser una URL HTTP o HTTPS válida.'], 422);
        }
    }
    $updates[$field] = $value === '' && in_array($field, ['rol_creativo', 'biografia', 'estado_texto', 'ubicacion', 'sitio_web'], true)
        ? null
        : $value;
}
if (!$updates) {
    newsars_json_response(['ok' => false, 'error' => 'No hay campos válidos para actualizar.'], 422);
}

try {
    $pdo = newsars_db();
    if (isset($updates['username'])) {
        $check = $pdo->prepare('SELECT id_usuario FROM usuarios WHERE username = :username AND id_usuario <> :id LIMIT 1');
        $check->execute(['username' => $updates['username'], 'id' => (int) $user['id']]);
        if ($check->fetchColumn() !== false) {
            newsars_json_response(['ok' => false, 'error' => 'Ese nombre de usuario ya está en uso.'], 409);
        }
    }
    $assignments = [];
    $params = ['id' => (int) $user['id']];
    foreach ($updates as $field => $value) {
        $assignments[] = "`{$field}` = :{$field}";
        $params[$field] = $value;
    }
    $statement = $pdo->prepare('UPDATE usuarios SET ' . implode(', ', $assignments) . ' WHERE id_usuario = :id');
    $statement->execute($params);
    $select = $pdo->prepare(
        'SELECT id_usuario, nombre_completo, username, correo, rol_creativo, color_acento, avatar_url '
        . 'FROM usuarios WHERE id_usuario = :id'
    );
    $select->execute(['id' => (int) $user['id']]);
    $updatedUser = $select->fetch();
    $_SESSION['user'] = newsars_public_user($updatedUser);
    newsars_json_response([
        'ok' => true,
        'mensaje' => 'Perfil actualizado.',
        'datos' => ['usuario' => $_SESSION['user']],
        'user' => $_SESSION['user'],
    ]);
} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        newsars_json_response(['ok' => false, 'error' => 'Ese nombre de usuario ya está en uso.'], 409);
    }
    newsars_finish_with_server_error($error);
} catch (Throwable $error) {
    newsars_finish_with_server_error($error);
}
