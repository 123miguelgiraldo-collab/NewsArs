<?php
declare(strict_types=1);

function newsars_db(): PDO
{
    static $connection = null;
    if ($connection instanceof PDO) {
        return $connection;
    }

    $host = getenv('NEWSARS_DB_HOST') ?: '127.0.0.1';
    $database = getenv('NEWSARS_DB_NAME') ?: 'newsars_db';
    $username = getenv('NEWSARS_DB_USER');
    $password = getenv('NEWSARS_DB_PASSWORD');

    if ($username === false || $password === false) {
        throw new RuntimeException(
            'Configura NEWSARS_DB_USER y NEWSARS_DB_PASSWORD en el entorno de PHP.'
        );
    }

    $dsn = sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $host, $database);
    $connection = new PDO($dsn, $username, $password, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);

    return $connection;
}
