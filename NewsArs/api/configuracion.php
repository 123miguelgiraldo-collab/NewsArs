<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

$method = newsars_require_get_or_post();
$user = newsars_require_auth();
$fields = [
    'notificar_reacciones',
    'notificar_comentarios',
    'notificar_seguidores',
    'reducir_animaciones',
    'mostrar_estado_linea',
];
$allowedThemes = ['sistema', 'claro', 'oscuro'];
$input = [];
if ($method === 'POST') {
    newsars_require_csrf();
    $input = newsars_read_json();
}

try {
    $pdo = newsars_db();
    if ($method === 'POST') {
        $updates = [];
        if (array_key_exists('tema', $input)) {
            $theme = $input['tema'];
            if (!is_string($theme) || !in_array($theme, $allowedThemes, true)) {
                newsars_json_response(['ok' => false, 'error' => 'La preferencia de tema no es válida.'], 422);
            }
            $updates['tema'] = $theme;
        }
        foreach ($fields as $field) {
            if (!array_key_exists($field, $input)) {
                continue;
            }
            $value = $input[$field];
            if (!is_bool($value) && !in_array($value, [0, 1, '0', '1'], true)) {
                newsars_json_response(['ok' => false, 'error' => "El campo {$field} debe ser booleano."], 422);
            }
            $updates[$field] = (int) (bool) $value;
        }
        if (!$updates) {
            newsars_json_response(['ok' => false, 'error' => 'No hay preferencias válidas para actualizar.'], 422);
        }
        $pdo->prepare('INSERT IGNORE INTO configuracion_usuario (id_usuario) VALUES (:user_id)')
            ->execute(['user_id' => (int) $user['id']]);
        $assignments = [];
        $params = ['user_id' => (int) $user['id']];
        foreach ($updates as $field => $value) {
            $assignments[] = "`{$field}` = :{$field}";
            $params[$field] = $value;
        }
        $statement = $pdo->prepare(
            'UPDATE configuracion_usuario SET ' . implode(', ', $assignments) . ' WHERE id_usuario = :user_id'
        );
        $statement->execute($params);
    }

    $query = $pdo->prepare(
        'SELECT notificar_reacciones, notificar_comentarios, notificar_seguidores, '
        . 'reducir_animaciones, mostrar_estado_linea, tema FROM configuracion_usuario WHERE id_usuario = :user_id'
    );
    $query->execute(['user_id' => (int) $user['id']]);
    $row = $query->fetch();
    $settings = [];
    foreach ($fields as $field) {
        $settings[$field] = $row ? (bool) $row[$field] : in_array($field, [
            'notificar_reacciones',
            'notificar_comentarios',
            'notificar_seguidores',
            'mostrar_estado_linea',
        ], true);
    }
    $settings['tema'] = $row && in_array((string) $row['tema'], $allowedThemes, true)
        ? (string) $row['tema']
        : 'sistema';
    newsars_json_response([
        'ok' => true,
        'mensaje' => $method === 'POST' ? 'Preferencias guardadas.' : 'Preferencias obtenidas.',
        'datos' => ['configuracion' => $settings],
        'configuracion' => $settings,
    ]);
} catch (Throwable $error) {
    newsars_finish_with_server_error($error);
}
