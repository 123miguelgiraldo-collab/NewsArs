<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

newsars_require_method('POST');
newsars_require_csrf();
$input = newsars_read_json();

$identityValue = $input['email'] ?? null;
$password = $input['password'] ?? null;
if (!is_string($identityValue) || !is_string($password)) {
    newsars_json_response(['ok' => false, 'error' => 'Completa el correo y la contraseña.'], 422);
}
$identity = strtolower(trim($identityValue));
if ($identity === '' || strlen($identity) > 120 || $password === '' || strlen($password) > 1024) {
    newsars_json_response(['ok' => false, 'error' => 'Completa el correo y la contraseña.'], 422);
}

try {
    $pdo = newsars_db();
    $statement = $pdo->prepare(
        'SELECT id_usuario, nombre_completo, username, correo, password_hash, rol_creativo, color_acento, avatar_url '
        . 'FROM usuarios WHERE correo = :email_identity OR username = :username_identity LIMIT 1'
    );
    $statement->execute([
        'email_identity' => $identity,
        'username_identity' => $identity,
    ]);
    $row = $statement->fetch();

    if (!$row || !password_verify($password, (string) $row['password_hash'])) {
        newsars_json_response(['ok' => false, 'error' => 'Correo o contraseña incorrectos.'], 401);
    }

    session_regenerate_id(true);
    $_SESSION['user'] = newsars_public_user($row);
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

    newsars_json_response([
        'ok' => true,
        'authenticated' => true,
        'user' => $_SESSION['user'],
        'csrfToken' => $_SESSION['csrf_token'],
    ]);
} catch (Throwable $error) {
    newsars_finish_with_server_error($error);
}
