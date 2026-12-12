<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

$method = newsars_require_get_or_post();
$user = newsars_require_auth();

if ($method === 'GET') {
    try {
        $pdo = newsars_db();
        $query = $pdo->prepare(
            'SELECT n.id_notificacion, n.tipo, n.referencia_id, n.mensaje, n.leida, n.creado_en, '
            .             'u.id_usuario AS id_origen, u.nombre_completo AS nombre_origen, '
            . 'u.username AS username_origen, u.avatar_url AS avatar_origen '
            . 'FROM notificaciones n LEFT JOIN usuarios u ON u.id_usuario = n.id_usuario_origen '
            . 'WHERE n.id_usuario_destino = :user_id ORDER BY n.creado_en DESC, n.id_notificacion DESC LIMIT 100'
        );
        $query->execute(['user_id' => (int) $user['id']]);
        $typeMap = ['reaccion' => 'reaction', 'comentario' => 'comment', 'seguidor' => 'follower', 'sistema' => 'system'];
        $notifications = [];
        foreach ($query->fetchAll() as $row) {
            $notifications[] = [
                'id' => (int) $row['id_notificacion'],
                'tipo' => (string) $row['tipo'],
                'type' => $typeMap[$row['tipo']] ?? 'system',
                'referencia_id' => $row['referencia_id'] === null ? null : (int) $row['referencia_id'],
                'mensaje' => (string) $row['mensaje'],
                'leida' => (bool) $row['leida'],
                'creado_en' => (string) $row['creado_en'],
                'origen' => $row['id_origen'] === null ? null : [
                    'id' => (int) $row['id_origen'],
                    'nombre_completo' => (string) $row['nombre_origen'],
                    'username' => (string) $row['username_origen'],
                    'avatar_url' => (string) ($row['avatar_origen'] ?? ''),
                ],
            ];
        }
        $unread = $pdo->prepare('SELECT COUNT(*) FROM notificaciones WHERE id_usuario_destino = :user_id AND leida = 0');
        $unread->execute(['user_id' => (int) $user['id']]);
        $count = (int) $unread->fetchColumn();
        newsars_json_response([
            'ok' => true,
            'mensaje' => 'Notificaciones obtenidas.',
            'datos' => ['notificaciones' => $notifications, 'no_leidas' => $count],
            'notificaciones' => $notifications,
            'no_leidas' => $count,
        ]);
    } catch (Throwable $error) {
        newsars_finish_with_server_error($error);
    }
}

newsars_require_csrf();
$input = newsars_read_json();
$all = $input['todas'] ?? $input['all'] ?? false;
if (!is_bool($all) && !in_array($all, [0, 1, '0', '1'], true)) {
    newsars_json_response(['ok' => false, 'error' => 'El valor para marcar todas no es válido.'], 422);
}
try {
    $pdo = newsars_db();
    if ((bool) $all) {
        $update = $pdo->prepare('UPDATE notificaciones SET leida = 1 WHERE id_usuario_destino = :user_id AND leida = 0');
        $update->execute(['user_id' => (int) $user['id']]);
        $updated = $update->rowCount();
    } else {
        $notificationId = filter_var($input['id_notificacion'] ?? $input['id'] ?? null, FILTER_VALIDATE_INT);
        if ($notificationId === false || $notificationId === null || $notificationId < 1) {
            newsars_json_response(['ok' => false, 'error' => 'Indica una notificación válida o marca todas.'], 422);
        }
        $update = $pdo->prepare(
            'UPDATE notificaciones SET leida = 1 WHERE id_notificacion = :id AND id_usuario_destino = :user_id'
        );
        $update->execute(['id' => $notificationId, 'user_id' => (int) $user['id']]);
        if ($update->rowCount() < 1) {
            $exists = $pdo->prepare('SELECT leida FROM notificaciones WHERE id_notificacion = :id AND id_usuario_destino = :user_id');
            $exists->execute(['id' => $notificationId, 'user_id' => (int) $user['id']]);
            if ($exists->fetchColumn() === false) {
                newsars_json_response(['ok' => false, 'error' => 'No encontramos esa notificación.'], 404);
            }
        }
        $updated = $update->rowCount();
    }
    newsars_json_response([
        'ok' => true,
        'mensaje' => 'Notificaciones marcadas como leídas.',
        'datos' => ['actualizadas' => $updated],
    ]);
} catch (Throwable $error) {
    newsars_finish_with_server_error($error);
}
