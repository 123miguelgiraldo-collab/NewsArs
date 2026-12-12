<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

newsars_require_method('POST');
newsars_require_csrf();
$input = newsars_read_json();

$nameValue = $input['name'] ?? null;
$emailValue = $input['email'] ?? null;
$password = $input['password'] ?? null;
if (!is_string($nameValue) || !is_string($emailValue) || !is_string($password)) {
    newsars_json_response(['ok' => false, 'error' => 'Completa el nombre, correo y contraseña.'], 422);
}

$name = trim($nameValue);
$email = strtolower(trim($emailValue));
$nameLength = preg_match_all('/./us', $name, $unusedMatches);

if ($nameLength === false || $nameLength < 2 || $nameLength > 100) {
    newsars_json_response(['ok' => false, 'error' => 'El nombre debe tener entre 2 y 100 caracteres.'], 422);
}
if (strlen($email) > 120 || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    newsars_json_response(['ok' => false, 'error' => 'Escribe un correo electrónico válido.'], 422);
}
if (strlen($password) < 8 || strlen($password) > 72) {
    newsars_json_response(['ok' => false, 'error' => 'La contraseña debe tener entre 8 y 72 bytes.'], 422);
}

try {
    $pdo = newsars_db();
    $existingEmail = $pdo->prepare('SELECT id_usuario FROM usuarios WHERE correo = :email LIMIT 1');
    $existingEmail->execute(['email' => $email]);
    if ($existingEmail->fetchColumn() !== false) {
        newsars_json_response(['ok' => false, 'error' => 'Ya existe una cuenta con ese correo electrónico.'], 409);
    }
    $asciiName = function_exists('iconv')
        ? iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $name)
        : $name;
    $base = strtolower((string) ($asciiName === false ? $name : $asciiName));
    $base = trim((string) preg_replace('/[^a-z0-9._]+/', '.', $base), '._');
    $base = substr($base !== '' ? $base : 'creador', 0, 24);
    if (strlen($base) < 3) {
        $base = $base . '.na';
    }
    $candidate = $base;
    $suffix = 1;
    $checkUsername = $pdo->prepare('SELECT 1 FROM usuarios WHERE username = :username LIMIT 1');
    while (true) {
        $checkUsername->execute(['username' => $candidate]);
        if ($checkUsername->fetchColumn() === false) {
            break;
        }
        $ending = '.' . $suffix++;
        $candidate = substr($base, 0, 24 - strlen($ending)) . $ending;
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);
    if ($passwordHash === false) {
        throw new RuntimeException('No se pudo generar el hash de contraseña.');
    }

    $pdo->beginTransaction();
    $insertUser = $pdo->prepare(
        'INSERT INTO usuarios (nombre_completo, username, correo, password_hash) '
        . 'VALUES (:name, :username, :email, :password_hash)'
    );
    $insertUser->execute([
        'name' => $name,
        'username' => $candidate,
        'email' => $email,
        'password_hash' => $passwordHash,
    ]);
    $userId = (int) $pdo->lastInsertId();

    $insertSettings = $pdo->prepare('INSERT INTO configuracion_usuario (id_usuario) VALUES (:user_id)');
    $insertSettings->execute(['user_id' => $userId]);

    $selectUser = $pdo->prepare(
        'SELECT id_usuario, nombre_completo, username, correo, rol_creativo, color_acento, avatar_url '
        . 'FROM usuarios WHERE id_usuario = :user_id'
    );
    $selectUser->execute(['user_id' => $userId]);
    $user = $selectUser->fetch();
    $pdo->commit();

    session_regenerate_id(true);
    $_SESSION['user'] = newsars_public_user($user);
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

    newsars_json_response([
        'ok' => true,
        'authenticated' => true,
        'user' => $_SESSION['user'],
        'csrfToken' => $_SESSION['csrf_token'],
    ], 201);
} catch (PDOException $error) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ($error->getCode() === '23000') {
        newsars_json_response(['ok' => false, 'error' => 'Ese correo o nombre de usuario ya existe. Usa otro correo o intenta de nuevo.'], 409);
    }
    newsars_finish_with_server_error($error);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    newsars_finish_with_server_error($error);
}
