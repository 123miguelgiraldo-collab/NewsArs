<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

function newsars_require_visible_publication(PDO $pdo, int $postId, int $viewerId, bool $lock = false): void
{
    $query = $pdo->prepare(
        'SELECT p.id_publicacion FROM publicaciones p JOIN usuarios u ON u.id_usuario = p.id_usuario '
        . 'WHERE p.id_publicacion = :post_id AND (u.perfil_privado = 0 OR u.id_usuario = :owner_id OR EXISTS ('
        . 'SELECT 1 FROM seguidores s WHERE s.id_seguidor = :viewer_id AND s.id_seguido = u.id_usuario))'
        . ($lock ? ' FOR UPDATE' : '')
    );
    $query->execute([
        'post_id' => $postId,
        'owner_id' => $viewerId,
        'viewer_id' => $viewerId,
    ]);
    if ($query->fetchColumn() === false) {
        newsars_json_response(['ok' => false, 'error' => 'No encontramos esa publicación disponible.'], 404);
    }
}

newsars_require_method('POST');
newsars_require_csrf();
$user = newsars_require_auth();
$input = newsars_read_json();
$action = (string) ($input['accion'] ?? $input['action'] ?? '');

try {
    $pdo = newsars_db();
    if ($action === 'reaccion' || $action === 'reaction') {
        $postId = filter_var($input['id_publicacion'] ?? $input['post_id'] ?? null, FILTER_VALIDATE_INT);
        $type = $input['tipo'] ?? $input['type'] ?? 'like';
        if ($postId === false || $postId === null || $postId < 1 || !is_string($type)
            || !in_array($type, ['like', 'inspiracion', 'aplauso'], true)) {
            newsars_json_response(['ok' => false, 'error' => 'La reacción no es válida.'], 422);
        }
        $pdo->beginTransaction();
        newsars_require_visible_publication($pdo, $postId, (int) $user['id'], true);
        $current = $pdo->prepare('SELECT tipo FROM reacciones WHERE id_usuario = :user_id AND id_publicacion = :post_id FOR UPDATE');
        $current->execute(['user_id' => (int) $user['id'], 'post_id' => $postId]);
        $existing = $current->fetchColumn();
        if ($existing === $type) {
            $pdo->prepare('DELETE FROM reacciones WHERE id_usuario = :user_id AND id_publicacion = :post_id')
                ->execute(['user_id' => (int) $user['id'], 'post_id' => $postId]);
            $reaction = null;
        } else {
            $pdo->prepare(
                'INSERT INTO reacciones (id_usuario, id_publicacion, tipo) VALUES (:user_id, :post_id, :type) '
                . 'ON DUPLICATE KEY UPDATE tipo = VALUES(tipo), creado_en = CURRENT_TIMESTAMP'
            )->execute(['user_id' => (int) $user['id'], 'post_id' => $postId, 'type' => $type]);
            $reaction = $type;
        }
        $count = $pdo->prepare('SELECT COUNT(*) FROM reacciones WHERE id_publicacion = :post_id');
        $count->execute(['post_id' => $postId]);
        $total = (int) $count->fetchColumn();
        $pdo->commit();
        newsars_json_response([
            'ok' => true,
            'mensaje' => $reaction === null ? 'Reacción quitada.' : 'Reacción guardada.',
            'datos' => ['id_publicacion' => $postId, 'mi_reaccion' => $reaction, 'total_reacciones' => $total],
        ]);
    }

    if ($action === 'comentario' || $action === 'comment') {
        $postId = filter_var($input['id_publicacion'] ?? $input['post_id'] ?? null, FILTER_VALIDATE_INT);
        $contentValue = $input['contenido'] ?? $input['content'] ?? null;
        if ($postId === false || $postId === null || $postId < 1 || !is_string($contentValue)) {
            newsars_json_response(['ok' => false, 'error' => 'Escribe un comentario de hasta 500 caracteres.'], 422);
        }
        $content = trim($contentValue);
        if ($content === '' || strlen($content) > 500) {
            newsars_json_response(['ok' => false, 'error' => 'Escribe un comentario de hasta 500 caracteres.'], 422);
        }
        newsars_require_visible_publication($pdo, $postId, (int) $user['id']);
        $insert = $pdo->prepare('INSERT INTO comentarios (id_publicacion, id_usuario, contenido) VALUES (:post_id, :user_id, :content)');
        $insert->execute(['post_id' => $postId, 'user_id' => (int) $user['id'], 'content' => $content]);
        $commentId = (int) $pdo->lastInsertId();
        $select = $pdo->prepare(
            'SELECT c.id_comentario, c.id_publicacion, c.contenido, c.creado_en, '
            . 'u.id_usuario, u.nombre_completo, u.username, u.avatar_url '
            . 'FROM comentarios c JOIN usuarios u ON u.id_usuario = c.id_usuario WHERE c.id_comentario = :id'
        );
        $select->execute(['id' => $commentId]);
        $row = $select->fetch();
        $comment = [
            'id' => (int) $row['id_comentario'],
            'id_publicacion' => (int) $row['id_publicacion'],
            'contenido' => (string) $row['contenido'],
            'creado_en' => (string) $row['creado_en'],
            'autor' => [
                'id' => (int) $row['id_usuario'],
                'nombre_completo' => (string) $row['nombre_completo'],
                'username' => (string) $row['username'],
                'avatar_url' => (string) ($row['avatar_url'] ?? ''),
            ],
        ];
        newsars_json_response(['ok' => true, 'mensaje' => 'Comentario añadido.', 'datos' => ['comentario' => $comment], 'comentario' => $comment], 201);
    }

    if ($action === 'guardar' || $action === 'save') {
        $postId = filter_var($input['id_publicacion'] ?? $input['post_id'] ?? null, FILTER_VALIDATE_INT);
        $collectionValue = $input['coleccion'] ?? 'General';
        $save = $input['guardar'] ?? $input['saved'] ?? true;
        if ($postId === false || $postId === null || $postId < 1 || !is_string($collectionValue)) {
            newsars_json_response(['ok' => false, 'error' => 'Los datos del guardado no son válidos.'], 422);
        }
        $collection = trim($collectionValue);
        if (strlen($collection) > 60
            || (!is_bool($save) && !in_array($save, [0, 1, '0', '1'], true))) {
            newsars_json_response(['ok' => false, 'error' => 'Los datos del guardado no son válidos.'], 422);
        }
        newsars_require_visible_publication($pdo, $postId, (int) $user['id']);
        if ((bool) $save) {
            $pdo->prepare(
                'INSERT INTO guardados (id_usuario, id_publicacion, coleccion) VALUES (:user_id, :post_id, :collection) '
                . 'ON DUPLICATE KEY UPDATE coleccion = VALUES(coleccion)'
            )->execute([
                'user_id' => (int) $user['id'],
                'post_id' => $postId,
                'collection' => $collection === '' ? 'General' : $collection,
            ]);
        } else {
            $pdo->prepare('DELETE FROM guardados WHERE id_usuario = :user_id AND id_publicacion = :post_id')
                ->execute(['user_id' => (int) $user['id'], 'post_id' => $postId]);
        }
        newsars_json_response([
            'ok' => true,
            'mensaje' => (bool) $save ? 'Publicación guardada.' : 'Publicación quitada de guardados.',
            'datos' => ['id_publicacion' => $postId, 'guardada' => (bool) $save, 'coleccion' => (bool) $save ? ($collection ?: 'General') : null],
        ]);
    }

    newsars_json_response(['ok' => false, 'error' => 'La acción solicitada no es válida.'], 422);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    newsars_finish_with_server_error($error);
}
