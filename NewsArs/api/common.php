<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/conexion.php';

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff');

function newsars_json_response(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function newsars_require_method(string $method): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== $method) {
        header('Allow: ' . $method);
        newsars_json_response(['ok' => false, 'error' => 'Método no permitido.'], 405);
    }
}

function newsars_read_json(): array
{
    $length = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($length > 16384) {
        newsars_json_response(['ok' => false, 'error' => 'La solicitud es demasiado grande.'], 413);
    }

    $raw = file_get_contents('php://input');
    $data = json_decode($raw === false ? '' : $raw);
    if (!is_object($data)) {
        newsars_json_response(['ok' => false, 'error' => 'El cuerpo debe ser un objeto JSON válido.'], 400);
    }

    return get_object_vars($data);
}

function newsars_start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('NEWSARSSESSID');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function newsars_require_csrf(): void
{
    newsars_start_session();
    $provided = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if (!is_string($provided) || !is_string($expected) || $expected === '' || !hash_equals($expected, $provided)) {
        newsars_json_response(['ok' => false, 'error' => 'La sesión de seguridad expiró. Recarga la página e inténtalo de nuevo.'], 403);
    }
}

function newsars_new_csrf_token(): string
{
    newsars_start_session();
    if (!isset($_SESSION['csrf_token']) || !is_string($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function newsars_public_user(array $row): array
{
    return [
        'id' => (int) $row['id_usuario'],
        'name' => (string) $row['nombre_completo'],
        'handle' => (string) $row['username'],
        'email' => (string) $row['correo'],
        'role' => (string) ($row['rol_creativo'] ?? 'Creador'),
        'color' => (string) ($row['color_acento'] ?? 'morado'),
    ];
}

function newsars_finish_with_server_error(Throwable $error): void
{
    error_log('[NewsArs API] ' . $error->getMessage());
    newsars_json_response([
        'ok' => false,
        'error' => 'No fue posible completar la solicitud. Verifica la configuración de PHP y MariaDB.',
    ], 500);
}
