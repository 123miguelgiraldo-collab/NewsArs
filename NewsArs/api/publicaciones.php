<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

$method = newsars_require_get_or_post();

if ($method === 'GET') {
    $categoryValue = $_GET['categoria'] ?? '';
    $tagValue = $_GET['etiqueta'] ?? '';
    if (!is_string($categoryValue) || !is_string($tagValue)) {
        newsars_json_response(['ok' => false, 'error' => 'Los filtros no son válidos.'], 422);
    }
    $category = trim($categoryValue);
    $tag = trim($tagValue);
    $authorId = filter_input(INPUT_GET, 'id_usuario', FILTER_VALIDATE_INT);
    if (array_key_exists('id_usuario', $_GET) && ($authorId === false || $authorId === null || $authorId < 1)) {
        newsars_json_response(['ok' => false, 'error' => 'El id del autor no es válido.'], 422);
    }
    $postId = filter_input(INPUT_GET, 'id_publicacion', FILTER_VALIDATE_INT);
    if (array_key_exists('id_publicacion', $_GET) && ($postId === false || $postId === null || $postId < 1)) {
        newsars_json_response(['ok' => false, 'error' => 'El id de la publicación no es válido.'], 422);
    }
    if ($category !== '' && !in_array($category, ['noticia', 'arte', 'proyecto', 'devlog', 'texto', 'historia', 'comic'], true)) {
        newsars_json_response(['ok' => false, 'error' => 'La categoría no es válida.'], 422);
    }
    try {
        $pdo = newsars_db();
        $viewer = newsars_current_user();
        $conditions = [];
        $params = [
            'reaction_viewer_id' => $viewer === null ? 0 : (int) $viewer['id'],
            'saved_viewer_id' => $viewer === null ? 0 : (int) $viewer['id'],
            'privacy_owner_id' => $viewer === null ? 0 : (int) $viewer['id'],
            'privacy_viewer_id' => $viewer === null ? 0 : (int) $viewer['id'],
            'following_viewer_id' => $viewer === null ? 0 : (int) $viewer['id'],
            'comment_owner_id' => $viewer === null ? 0 : (int) $viewer['id'],
            'comment_viewer_id' => $viewer === null ? 0 : (int) $viewer['id'],
        ];
        $conditions[] = '(u.perfil_privado = 0 OR u.id_usuario = :privacy_owner_id OR EXISTS ('
            . 'SELECT 1 FROM seguidores sf WHERE sf.id_seguidor = :privacy_viewer_id '
            . 'AND sf.id_seguido = u.id_usuario))';
        if ($category !== '') {
            $conditions[] = 'p.categoria = :category';
            $params['category'] = $category;
        }
        if ($authorId !== null && $authorId !== false) {
            $conditions[] = 'p.id_usuario = :author_id';
            $params['author_id'] = $authorId;
        }
        if ($postId !== null && $postId !== false) {
            $conditions[] = 'p.id_publicacion = :post_id';
            $params['post_id'] = $postId;
        }
        if ($tag !== '') {
            $conditions[] = 'EXISTS (SELECT 1 FROM publicacion_etiquetas pet '
                . 'JOIN etiquetas et ON et.id_etiqueta = pet.id_etiqueta '
                . 'WHERE pet.id_publicacion = p.id_publicacion AND et.nombre = :tag)';
            $params['tag'] = ltrim($tag, '#');
        }
        $where = $conditions ? 'WHERE ' . implode(' AND ', $conditions) : '';
        $limit = filter_input(INPUT_GET, 'limite', FILTER_VALIDATE_INT);
        $limit = $limit === false || $limit === null ? 100 : max(1, min(100, $limit));
        $query = $pdo->prepare(
            'SELECT p.id_publicacion, p.id_usuario, p.titulo, p.contenido, p.categoria, p.imagen_url, '
            . 'p.es_fijada, p.creado_en, u.nombre_completo, u.username, u.rol_creativo, u.avatar_url, u.color_acento, '
            . '(SELECT COUNT(*) FROM reacciones r WHERE r.id_publicacion = p.id_publicacion) AS total_reacciones, '
            . '(SELECT COUNT(*) FROM comentarios c JOIN usuarios cu ON cu.id_usuario = c.id_usuario '
            . 'WHERE c.id_publicacion = p.id_publicacion AND (cu.perfil_privado = 0 '
            . 'OR cu.id_usuario = :comment_owner_id OR EXISTS (SELECT 1 FROM seguidores sc '
            . 'WHERE sc.id_seguidor = :comment_viewer_id AND sc.id_seguido = cu.id_usuario))) AS total_comentarios, '
            . '(SELECT COUNT(*) FROM seguidores sf WHERE sf.id_seguidor = :following_viewer_id '
            . 'AND sf.id_seguido = p.id_usuario) AS seguido_por_viewer, '
            . 'r.tipo AS mi_reaccion, g.coleccion AS mi_coleccion '
            . 'FROM publicaciones p JOIN usuarios u ON u.id_usuario = p.id_usuario '
            . 'LEFT JOIN reacciones r ON r.id_publicacion = p.id_publicacion AND r.id_usuario = :reaction_viewer_id '
            . 'LEFT JOIN guardados g ON g.id_publicacion = p.id_publicacion AND g.id_usuario = :saved_viewer_id '
            . $where . ' ORDER BY p.es_fijada DESC, p.creado_en DESC LIMIT ' . $limit
        );
        $query->execute($params);
        $rows = $query->fetchAll();
        $ids = array_map(static function (array $row): int {
            return (int) $row['id_publicacion'];
        }, $rows);
        $tagsByPost = [];
        $commentsByPost = [];
        if ($ids) {
            $placeholders = implode(',', array_fill(0, count($ids), '?'));
            $tagQuery = $pdo->prepare(
                'SELECT pe.id_publicacion, e.nombre FROM publicacion_etiquetas pe '
                . 'JOIN etiquetas e ON e.id_etiqueta = pe.id_etiqueta '
                . 'WHERE pe.id_publicacion IN (' . $placeholders . ') ORDER BY e.nombre'
            );
            $tagQuery->execute($ids);
            foreach ($tagQuery->fetchAll() as $tagRow) {
                $tagsByPost[(int) $tagRow['id_publicacion']][] = (string) $tagRow['nombre'];
            }
            $commentQuery = $pdo->prepare(
                'SELECT c.id_publicacion, c.id_comentario, c.contenido, c.creado_en, '
                . 'u.id_usuario, u.nombre_completo, u.username, u.avatar_url FROM comentarios c '
                . 'JOIN usuarios u ON u.id_usuario = c.id_usuario '
                . 'WHERE c.id_publicacion IN (' . $placeholders . ') '
                . 'AND (u.perfil_privado = 0 OR u.id_usuario = ? OR EXISTS ('
                . 'SELECT 1 FROM seguidores sc WHERE sc.id_seguidor = ? '
                . 'AND sc.id_seguido = u.id_usuario)) '
                . 'ORDER BY c.creado_en DESC, c.id_comentario DESC LIMIT 500'
            );
            $viewerId = $viewer === null ? 0 : (int) $viewer['id'];
            $commentQuery->execute(array_merge($ids, [$viewerId, $viewerId]));
            foreach ($commentQuery->fetchAll() as $commentRow) {
                $commentsByPost[(int) $commentRow['id_publicacion']][] = [
                    'id' => (int) $commentRow['id_comentario'],
                    'contenido' => (string) $commentRow['contenido'],
                    'creado_en' => (string) $commentRow['creado_en'],
                    'autor' => [
                        'id' => (int) $commentRow['id_usuario'],
                        'nombre_completo' => (string) $commentRow['nombre_completo'],
                        'username' => (string) $commentRow['username'],
                        'avatar_url' => (string) ($commentRow['avatar_url'] ?? ''),
                    ],
                ];
            }
        }
        $posts = [];
        foreach ($rows as $row) {
            $id = (int) $row['id_publicacion'];
            $posts[] = [
                'id' => $id,
                'id_usuario' => (int) $row['id_usuario'],
                'titulo' => (string) $row['titulo'],
                'contenido' => (string) $row['contenido'],
                'categoria' => (string) $row['categoria'],
                'imagen_url' => $row['imagen_url'],
                'es_fijada' => (bool) $row['es_fijada'],
                'creado_en' => (string) $row['creado_en'],
                'autor' => [
                    'nombre_completo' => (string) $row['nombre_completo'],
                    'username' => (string) $row['username'],
                    'id' => (int) $row['id_usuario'],
                    'rol_creativo' => (string) ($row['rol_creativo'] ?? 'Creador'),
                    'avatar_url' => (string) ($row['avatar_url'] ?? ''),
                    'color_acento' => (string) ($row['color_acento'] ?? 'morado'),
                    'seguido_por_viewer' => (bool) $row['seguido_por_viewer'],
                ],
                'etiquetas' => $tagsByPost[$id] ?? [],
                'total_reacciones' => (int) $row['total_reacciones'],
                'total_comentarios' => (int) $row['total_comentarios'],
                'comentarios' => $commentsByPost[$id] ?? [],
                'mi_reaccion' => $row['mi_reaccion'],
                'guardada' => $row['mi_coleccion'] !== null,
            ];
        }
        newsars_json_response([
            'ok' => true,
            'mensaje' => 'Publicaciones obtenidas.',
            'datos' => ['publicaciones' => $posts],
            'publicaciones' => $posts,
        ]);
    } catch (Throwable $error) {
        newsars_finish_with_server_error($error);
    }
}

$user = newsars_require_auth();
newsars_require_csrf();
$input = newsars_read_json();
$action = (string) ($input['accion'] ?? $input['action'] ?? 'crear');

try {
    $pdo = newsars_db();
    if ($action === 'eliminar' || $action === 'delete') {
        $postId = filter_var($input['id_publicacion'] ?? $input['id'] ?? null, FILTER_VALIDATE_INT);
        if ($postId === false || $postId === null || $postId < 1) {
            newsars_json_response(['ok' => false, 'error' => 'La publicación no es válida.'], 422);
        }
        $delete = $pdo->prepare('DELETE FROM publicaciones WHERE id_publicacion = :id AND id_usuario = :user_id');
        $delete->execute(['id' => $postId, 'user_id' => (int) $user['id']]);
        if ($delete->rowCount() !== 1) {
            newsars_json_response(['ok' => false, 'error' => 'No encontramos una publicación propia con ese id.'], 404);
        }
        newsars_json_response(['ok' => true, 'mensaje' => 'Publicación eliminada.', 'datos' => ['id' => $postId]]);
    }
    if ($action === 'fijar' || $action === 'pin') {
        $postId = filter_var($input['id_publicacion'] ?? $input['id'] ?? null, FILTER_VALIDATE_INT);
        $pinned = $input['es_fijada'] ?? $input['fijada'] ?? true;
        if ($postId === false || $postId === null || $postId < 1 || (!is_bool($pinned) && !in_array($pinned, [0, 1, '0', '1'], true))) {
            newsars_json_response(['ok' => false, 'error' => 'Los datos para fijar la publicación no son válidos.'], 422);
        }
        $pdo->beginTransaction();
        $owned = $pdo->prepare('SELECT id_publicacion FROM publicaciones WHERE id_publicacion = :id AND id_usuario = :user_id FOR UPDATE');
        $owned->execute(['id' => $postId, 'user_id' => (int) $user['id']]);
        if ($owned->fetchColumn() === false) {
            $pdo->rollBack();
            newsars_json_response(['ok' => false, 'error' => 'Solo puedes fijar publicaciones propias.'], 403);
        }
        $shouldPin = (bool) $pinned;
        if ($shouldPin) {
            $pdo->prepare('UPDATE publicaciones SET es_fijada = 0 WHERE id_usuario = :user_id')->execute(['user_id' => (int) $user['id']]);
        }
        $update = $pdo->prepare('UPDATE publicaciones SET es_fijada = :pinned WHERE id_publicacion = :id AND id_usuario = :user_id');
        $update->execute(['pinned' => $shouldPin ? 1 : 0, 'id' => $postId, 'user_id' => (int) $user['id']]);
        $pdo->commit();
        newsars_json_response(['ok' => true, 'mensaje' => $shouldPin ? 'Publicación fijada.' : 'Publicación desfijada.', 'datos' => ['id' => $postId, 'es_fijada' => $shouldPin]]);
    }
    if (!in_array($action, ['crear', 'create'], true)) {
        newsars_json_response(['ok' => false, 'error' => 'La acción solicitada no es válida.'], 422);
    }

    $titleValue = $input['titulo'] ?? $input['title'] ?? null;
    $contentValue = $input['contenido'] ?? $input['content'] ?? null;
    $categoryValue = $input['categoria'] ?? $input['category'] ?? null;
    if (!is_string($titleValue) || !is_string($contentValue) || !is_string($categoryValue)) {
        newsars_json_response(['ok' => false, 'error' => 'El título, contenido o categoría no son válidos.'], 422);
    }
    $title = trim($titleValue);
    $content = trim($contentValue);
    $category = $categoryValue;
    $imageUrl = $input['imagen_url'] ?? $input['image_url'] ?? null;
    if (preg_match_all('/./us', $title, $unusedMatches) < 3 || strlen($title) > 150
        || $content === '' || strlen($content) > 60000
        || !in_array($category, ['noticia', 'arte', 'proyecto', 'devlog', 'texto', 'historia', 'comic'], true)) {
        newsars_json_response(['ok' => false, 'error' => 'Completa el título, contenido y una categoría válida.'], 422);
    }
    if ($imageUrl !== null && $imageUrl !== '') {
        if (!is_string($imageUrl) || strlen($imageUrl) > 255 || filter_var($imageUrl, FILTER_VALIDATE_URL) === false
            || !in_array(strtolower((string) parse_url($imageUrl, PHP_URL_SCHEME)), ['http', 'https'], true)) {
            newsars_json_response(['ok' => false, 'error' => 'La imagen debe ser una URL HTTP o HTTPS válida.'], 422);
        }
    } else {
        $imageUrl = null;
    }
    $tags = $input['etiquetas'] ?? $input['tags'] ?? [];
    if (is_string($tags)) {
        $tags = preg_split('/[,\s]+/', $tags, -1, PREG_SPLIT_NO_EMPTY);
    }
    if (!is_array($tags) || count($tags) > 20) {
        newsars_json_response(['ok' => false, 'error' => 'La lista de etiquetas no es válida.'], 422);
    }
    $cleanTags = [];
    foreach ($tags as $tag) {
        if (!is_string($tag)) {
            newsars_json_response(['ok' => false, 'error' => 'Cada etiqueta debe ser texto.'], 422);
        }
        $tag = ltrim(trim($tag), '#');
        if ($tag === '') {
            continue;
        }
        if (preg_match_all('/./us', $tag, $unusedMatches) > 50) {
            newsars_json_response(['ok' => false, 'error' => 'Cada etiqueta admite hasta 50 caracteres.'], 422);
        }
        $cleanTags[strtolower($tag)] = $tag;
    }

    $pdo->beginTransaction();
    $insert = $pdo->prepare(
        'INSERT INTO publicaciones (id_usuario, titulo, contenido, categoria, imagen_url) '
        . 'VALUES (:user_id, :title, :content, :category, :image_url)'
    );
    $insert->execute([
        'user_id' => (int) $user['id'],
        'title' => $title,
        'content' => $content,
        'category' => $category,
        'image_url' => $imageUrl,
    ]);
    $postId = (int) $pdo->lastInsertId();
    $findTag = $pdo->prepare('SELECT id_etiqueta FROM etiquetas WHERE nombre = :name LIMIT 1');
    $addTag = $pdo->prepare('INSERT IGNORE INTO etiquetas (nombre) VALUES (:name)');
    $linkTag = $pdo->prepare('INSERT IGNORE INTO publicacion_etiquetas (id_publicacion, id_etiqueta) VALUES (:post_id, :tag_id)');
    foreach ($cleanTags as $tag) {
        $findTag->execute(['name' => $tag]);
        $tagId = $findTag->fetchColumn();
        if ($tagId === false) {
            $addTag->execute(['name' => $tag]);
            $findTag->execute(['name' => $tag]);
            $tagId = $findTag->fetchColumn();
        }
        $linkTag->execute(['post_id' => $postId, 'tag_id' => (int) $tagId]);
    }
    $pdo->commit();
    $post = [
        'id' => $postId,
        'id_usuario' => (int) $user['id'],
        'titulo' => $title,
        'contenido' => $content,
        'categoria' => $category,
        'imagen_url' => $imageUrl,
        'es_fijada' => false,
        'creado_en' => date('Y-m-d H:i:s'),
        'autor' => [
            'id' => (int) $user['id'],
            'nombre_completo' => (string) ($user['name'] ?? ''),
            'username' => (string) ($user['handle'] ?? ''),
            'avatar_url' => (string) ($user['avatarUrl'] ?? ''),
            'color_acento' => (string) ($user['color'] ?? 'morado'),
        ],
        'etiquetas' => array_values($cleanTags),
        'total_reacciones' => 0,
        'total_comentarios' => 0,
        'mi_reaccion' => null,
        'guardada' => false,
    ];
    newsars_json_response([
        'ok' => true,
        'mensaje' => 'Publicación creada.',
        'datos' => ['publicacion' => $post],
        'publicacion' => $post,
    ], 201);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    newsars_finish_with_server_error($error);
}
