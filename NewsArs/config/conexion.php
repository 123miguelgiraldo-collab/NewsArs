<?php
declare(strict_types=1);

function newsars_db(): PDO
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $hostValue = getenv('NEWSARS_DB_HOST');
    $databaseValue = getenv('NEWSARS_DB_NAME');
    $usernameValue = getenv('NEWSARS_DB_USER');
    $passwordValue = getenv('NEWSARS_DB_PASSWORD');

    $host = is_string($hostValue) && trim($hostValue) !== '' ? trim($hostValue) : '127.0.0.1';
    $database = is_string($databaseValue) && trim($databaseValue) !== ''
        ? trim($databaseValue)
        : 'newsars_db';

    $normalizedDbHost = strtolower(trim($host, '[]'));
    $isLocalDbHost = in_array($normalizedDbHost, ['localhost', '127.0.0.1', '::1'], true);
    $environmentValue = getenv('NEWSARS_ENV');
    $explicitLocalEnvironment = is_string($environmentValue)
        && in_array(strtolower(trim($environmentValue)), ['local', 'development'], true);
    $requestHostValue = $_SERVER['HTTP_HOST'] ?? $_SERVER['SERVER_NAME'] ?? '';
    $requestHost = is_string($requestHostValue)
        ? strtolower((string) parse_url('http://' . $requestHostValue, PHP_URL_HOST))
        : '';
    $isLocalRequest = in_array($requestHost, ['localhost', '127.0.0.1', '::1'], true);
    $isLocalDevelopment = $isLocalDbHost && ($explicitLocalEnvironment || $isLocalRequest);

    if (is_string($usernameValue) && trim($usernameValue) !== '') {
        $username = trim($usernameValue);
    } elseif ($isLocalDevelopment) {
        // XAMPP suele crear root sin contraseña; configura NEWSARS_DB_USER si usas otro usuario.
        $username = 'root';
    } else {
        throw new RuntimeException('Configura NEWSARS_DB_USER en el entorno de PHP.');
    }

    if ($passwordValue !== false) {
        $password = $passwordValue;
    } elseif ($isLocalDevelopment) {
        // Solo se permite la contraseña vacía con una conexión de desarrollo a una BD local.
        $password = '';
    } else {
        throw new RuntimeException('Configura NEWSARS_DB_PASSWORD en el entorno de PHP.');
    }

    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $host, $database);
    $connection = new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    return $connection;
}
