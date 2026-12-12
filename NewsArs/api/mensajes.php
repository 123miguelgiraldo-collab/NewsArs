<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

$method = newsars_require_get_or_post();
$user = newsars_require_auth();

if ($method === 'GET') {
    try {
        $pdo = newsars_db();
        $otherId = filter_input(INPUT_GET, 'id_usuario', FILTER_VALIDATE_INT);
        if (array_key_exists('id_usuario', $_GET) && ($otherId === false || $otherId === null || $otherId < 1)) {
            newsars_json_response(['ok' => false, 'error' => 'El id del usuario no es válido.'], 422);
        }
        if ($otherId !== null && $otherId !== false) {
            if ($otherId < 1 || $otherId === (int) $user['id']) {
                newsars_json_response(['ok' => false, 'error' => 'Selecciona otro usuario válido.'], 422);
            }
            $otherUser = $pdo->prepare('SELECT id_usuario FROM usuarios WHERE id_usuario = :id');
            $otherUser->execute(['id' => $otherId]);
            if ($otherUser->fetchColumn() === false) {
                newsars_json_response(['ok' => false, 'error' => 'No encontramos ese usuario.'], 404);
            }
            $pdo->prepare('UPDATE mensajes SET leido = 1 WHERE id_emisor = :other AND id_receptor = :me AND leido = 0')
                ->execute(['other' => $otherId, 'me' => (int) $user['id']]);
            $query = $pdo->prepare(
                'SELECT m.id_mensaje, m.id_emisor, m.id_receptor, m.contenido, m.leido, m.creado_en, '
                . 'u.id_usuario AS id_emisor_usuario, u.nombre_completo AS nombre_emisor, '
                . 'u.username AS username_emisor, u.avatar_url AS avatar_emisor '
                . 'FROM mensajes m JOIN usuarios u ON u.id_usuario = m.id_emisor '
                . 'WHERE (m.id_emisor = :me_sent AND m.id_receptor = :other_received) '
                . 'OR (m.id_emisor = :other_sent AND m.id_receptor = :me_received) ORDER BY m.creado_en ASC, m.id_mensaje ASC'
            );
            $query->execute([
                'me_sent' => (int) $user['id'],
                'other_received' => $otherId,
                'other_sent' => $otherId,
                'me_received' => (int) $user['id'],
            ]);
            $messages = array_map(static function (array $row): array {
                return [
                    'id' => (int) $row['id_mensaje'],
                    'id_emisor' => (int) $row['id_emisor'],
                    'id_receptor' => (int) $row['id_receptor'],
                    'contenido' => (string) $row['contenido'],
                    'leido' => (bool) $row['leido'],
                    'creado_en' => (string) $row['creado_en'],
                    'autor' => [
                        'id' => (int) $row['id_emisor_usuario'],
                        'nombre_completo' => (string) $row['nombre_emisor'],
                        'username' => (string) $row['username_emisor'],
                        'avatar_url' => (string) ($row['avatar_emisor'] ?? ''),
                    ],
                ];
            }, $query->fetchAll());
            newsars_json_response([
                'ok' => true,
                'mensaje' => 'Mensajes obtenidos.',
                'datos' => ['id_usuario' => $otherId, 'mensajes' => $messages],
                'id_usuario' => $otherId,
                'mensajes' => $messages,
            ]);
        }

        $query = $pdo->prepare(
            'SELECT partner.id_usuario, partner.nombre_completo, partner.username, partner.avatar_url, partner.color_acento, '
            . '(SELECT m.contenido FROM mensajes m WHERE '
            . '((m.id_emisor = :me_last_sent AND m.id_receptor = partner.id_usuario) '
            . 'OR (m.id_emisor = partner.id_usuario AND m.id_receptor = :me_last_received)) '
            . 'ORDER BY m.creado_en DESC, m.id_mensaje DESC LIMIT 1) AS ultimo_mensaje, '
            . '(SELECT m.creado_en FROM mensajes m WHERE '
            . '((m.id_emisor = :me_date_sent AND m.id_receptor = partner.id_usuario) '
            . 'OR (m.id_emisor = partner.id_usuario AND m.id_receptor = :me_date_received)) '
            . 'ORDER BY m.creado_en DESC, m.id_mensaje DESC LIMIT 1) AS fecha_ultimo, '
            . '(SELECT COUNT(*) FROM mensajes unread WHERE unread.id_emisor = partner.id_usuario '
            . 'AND unread.id_receptor = :me_unread AND unread.leido = 0) AS no_leidos '
            . 'FROM usuarios partner WHERE partner.id_usuario <> :me_partner AND EXISTS ('
            . 'SELECT 1 FROM mensajes m WHERE (m.id_emisor = :me_exists_sent AND m.id_receptor = partner.id_usuario) '
            . 'OR (m.id_emisor = partner.id_usuario AND m.id_receptor = :me_exists_received)) '
            . 'ORDER BY fecha_ultimo DESC'
        );
        $id = (int) $user['id'];
        $query->execute([
            'me_last_sent' => $id,
            'me_last_received' => $id,
            'me_date_sent' => $id,
            'me_date_received' => $id,
            'me_unread' => $id,
            'me_partner' => $id,
            'me_exists_sent' => $id,
            'me_exists_received' => $id,
        ]);
        $conversations = [];
        foreach ($query->fetchAll() as $row) {
            $conversations[] = [
                'id_usuario' => (int) $row['id_usuario'],
                'nombre_completo' => (string) $row['nombre_completo'],
                'username' => (string) $row['username'],
                'avatar_url' => (string) ($row['avatar_url'] ?? ''),
                'color_acento' => (string) ($row['color_acento'] ?? 'morado'),
                'ultimo_mensaje' => (string) ($row['ultimo_mensaje'] ?? ''),
                'fecha_ultimo' => $row['fecha_ultimo'],
                'no_leidos' => (int) $row['no_leidos'],
            ];
        }
        newsars_json_response([
            'ok' => true,
            'mensaje' => 'Conversaciones obtenidas.',
            'datos' => ['conversaciones' => $conversations],
            'conversaciones' => $conversations,
        ]);
    } catch (Throwable $error) {
        newsars_finish_with_server_error($error);
    }
}

newsars_require_csrf();
$input = newsars_read_json();
$receiverId = filter_var($input['id_usuario'] ?? $input['recipient_id'] ?? null, FILTER_VALIDATE_INT);
$contentValue = $input['contenido'] ?? $input['content'] ?? null;
if (!is_string($contentValue)) {
    newsars_json_response(['ok' => false, 'error' => 'El contenido del mensaje no es válido.'], 422);
}
$content = trim($contentValue);
if ($receiverId === false || $receiverId === null || $receiverId < 1 || $receiverId === (int) $user['id']
    || $content === '' || strlen($content) > 10000) {
    newsars_json_response(['ok' => false, 'error' => 'Indica un destinatario válido y un mensaje de hasta 10 000 caracteres.'], 422);
}

try {
    $pdo = newsars_db();
    $recipient = $pdo->prepare('SELECT id_usuario FROM usuarios WHERE id_usuario = :id');
    $recipient->execute(['id' => $receiverId]);
    if ($recipient->fetchColumn() === false) {
        newsars_json_response(['ok' => false, 'error' => 'No encontramos al destinatario.'], 404);
    }
    $insert = $pdo->prepare(
        'INSERT INTO mensajes (id_emisor, id_receptor, contenido) VALUES (:sender, :recipient, :content)'
    );
    $insert->execute([
        'sender' => (int) $user['id'],
        'recipient' => $receiverId,
        'content' => $content,
    ]);
    $id = (int) $pdo->lastInsertId();
    newsars_json_response([
        'ok' => true,
        'mensaje' => 'Mensaje enviado.',
        'datos' => [
            'id' => $id,
            'id_emisor' => (int) $user['id'],
            'id_receptor' => $receiverId,
            'contenido' => $content,
            'leido' => false,
            'creado_en' => date('Y-m-d H:i:s'),
        ],
    ], 201);
} catch (Throwable $error) {
    newsars_finish_with_server_error($error);
}
