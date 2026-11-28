<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

newsars_require_method('GET');
newsars_start_session();
$user = $_SESSION['user'] ?? null;

newsars_json_response([
    'ok' => true,
    'authenticated' => is_array($user),
    'user' => is_array($user) ? $user : null,
    'csrfToken' => newsars_new_csrf_token(),
]);
