<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

$method = newsars_require_get_or_post();
$user = newsars_require_auth();

if ($method === 'GET') {
    $projectId = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
    if (array_key_exists('id', $_GET) && ($projectId === false || $projectId === null || $projectId < 1)) {
        newsars_json_response(['ok' => false, 'error' => 'El proyecto solicitado no es válido.'], 422);
    }

    try {
        $pdo = newsars_db();
        if ($projectId !== null && $projectId !== false) {
            $query = $pdo->prepare(
                'SELECT id_proyecto_estudio, nombre, contenido_json, creado_en, actualizado_en '
                . 'FROM proyectos_estudio WHERE id_proyecto_estudio = :id AND id_usuario = :user_id LIMIT 1'
            );
            $query->execute(['id' => $projectId, 'user_id' => (int) $user['id']]);
            $row = $query->fetch();
            if (!$row) {
                newsars_json_response(['ok' => false, 'error' => 'No encontramos ese proyecto.'], 404);
            }
            $project = json_decode((string) $row['contenido_json'], true);
            if (!is_array($project)) {
                throw new RuntimeException('El proyecto guardado no contiene JSON válido.');
            }
            newsars_json_response([
                'ok' => true,
                'mensaje' => 'Proyecto obtenido.',
                'datos' => [
                    'proyecto' => [
                        'id' => (int) $row['id_proyecto_estudio'],
                        'nombre' => (string) $row['nombre'],
                        'contenido' => $project,
                        'creado_en' => (string) $row['creado_en'],
                        'actualizado_en' => (string) $row['actualizado_en'],
                    ],
                ],
            ]);
        }

        $query = $pdo->prepare(
            'SELECT id_proyecto_estudio AS id, nombre, creado_en, actualizado_en '
            . 'FROM proyectos_estudio WHERE id_usuario = :user_id '
            . 'ORDER BY actualizado_en DESC, id_proyecto_estudio DESC LIMIT 100'
        );
        $query->execute(['user_id' => (int) $user['id']]);
        $projects = array_map(static function (array $row): array {
            return [
                'id' => (int) $row['id'],
                'nombre' => (string) $row['nombre'],
                'creado_en' => (string) $row['creado_en'],
                'actualizado_en' => (string) $row['actualizado_en'],
            ];
        }, $query->fetchAll());
        newsars_json_response([
            'ok' => true,
            'mensaje' => 'Proyectos obtenidos.',
            'datos' => ['proyectos' => $projects],
        ]);
    } catch (Throwable $error) {
        newsars_finish_with_server_error($error);
    }
}

newsars_require_csrf();
$input = newsars_read_json(7 * 1024 * 1024);
$action = $input['accion'] ?? 'guardar';
if (!is_string($action) || !in_array($action, ['guardar', 'eliminar'], true)) {
    newsars_json_response(['ok' => false, 'error' => 'La acción solicitada no es válida.'], 422);
}

$projectId = filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);
if (array_key_exists('id', $input) && ($projectId === false || $projectId === null || $projectId < 1)) {
    newsars_json_response(['ok' => false, 'error' => 'El proyecto solicitado no es válido.'], 422);
}

try {
    $pdo = newsars_db();
    if ($action === 'eliminar') {
        if ($projectId === null || $projectId === false) {
            newsars_json_response(['ok' => false, 'error' => 'Indica el proyecto que quieres eliminar.'], 422);
        }
        $delete = $pdo->prepare(
            'DELETE FROM proyectos_estudio WHERE id_proyecto_estudio = :id AND id_usuario = :user_id'
        );
        $delete->execute(['id' => $projectId, 'user_id' => (int) $user['id']]);
        if ($delete->rowCount() !== 1) {
            newsars_json_response(['ok' => false, 'error' => 'No encontramos ese proyecto.'], 404);
        }
        newsars_json_response([
            'ok' => true,
            'mensaje' => 'Proyecto eliminado.',
            'datos' => ['id' => $projectId],
        ]);
    }

    $nameValue = $input['nombre'] ?? null;
    $content = $input['contenido'] ?? null;
    if (!is_string($nameValue) || !is_string($content)) {
        newsars_json_response(['ok' => false, 'error' => 'El nombre o el contenido del proyecto no son válidos.'], 422);
    }
    $name = trim($nameValue);
    if ($name === '' || preg_match_all('/./us', $name, $unusedMatches) > 60
        || strlen($content) < 2 || strlen($content) > 7 * 1024 * 1024) {
        newsars_json_response(['ok' => false, 'error' => 'El proyecto debe tener nombre y no superar el tamaño permitido.'], 422);
    }
    $document = json_decode($content, true, 64);
    if (!is_array($document) || !isset($document['pages']) || !is_array($document['pages'])
        || count($document['pages']) < 1 || count($document['pages']) > 50
        || !isset($document['name']) || !is_string($document['name'])) {
        newsars_json_response(['ok' => false, 'error' => 'La estructura del proyecto no es válida.'], 422);
    }
    foreach ($document['pages'] as $page) {
        if (!is_array($page) || !isset($page['format'], $page['layers'], $page['strokes'])
            || !in_array($page['format'], ['post', 'story', 'banner'], true)
            || !is_array($page['layers']) || count($page['layers']) > 200
            || !is_array($page['strokes']) || count($page['strokes']) > 10000) {
            newsars_json_response(['ok' => false, 'error' => 'Una página del proyecto no tiene un formato válido.'], 422);
        }
        foreach ($page['layers'] as $layer) {
            if (!is_array($layer) || ($layer['type'] ?? null) !== 'image') {
                continue;
            }
            $source = $layer['src'] ?? null;
            if (!is_string($source)
                || !preg_match('/^data:image\/(?:jpeg|png|webp|gif);base64,[A-Za-z0-9+\/=\r\n]+$/D', $source)) {
                newsars_json_response(['ok' => false, 'error' => 'Las imágenes del proyecto deben estar integradas en el archivo guardado.'], 422);
            }
        }
    }

    if ($projectId !== null && $projectId !== false) {
        $update = $pdo->prepare(
            'UPDATE proyectos_estudio SET nombre = :name, contenido_json = :content '
            . 'WHERE id_proyecto_estudio = :id AND id_usuario = :user_id'
        );
        $update->execute([
            'name' => $name,
            'content' => $content,
            'id' => $projectId,
            'user_id' => (int) $user['id'],
        ]);
        if ($update->rowCount() === 0) {
            $exists = $pdo->prepare(
                'SELECT id_proyecto_estudio FROM proyectos_estudio '
                . 'WHERE id_proyecto_estudio = :id AND id_usuario = :user_id'
            );
            $exists->execute(['id' => $projectId, 'user_id' => (int) $user['id']]);
            if ($exists->fetchColumn() === false) {
                newsars_json_response(['ok' => false, 'error' => 'No encontramos ese proyecto.'], 404);
            }
        }
    } else {
        $insert = $pdo->prepare(
            'INSERT INTO proyectos_estudio (id_usuario, nombre, contenido_json) '
            . 'VALUES (:user_id, :name, :content)'
        );
        $insert->execute([
            'user_id' => (int) $user['id'],
            'name' => $name,
            'content' => $content,
        ]);
        $projectId = (int) $pdo->lastInsertId();
    }

    newsars_json_response([
        'ok' => true,
        'mensaje' => 'Proyecto guardado.',
        'datos' => ['id' => (int) $projectId, 'nombre' => $name],
    ]);
} catch (Throwable $error) {
    newsars_finish_with_server_error($error);
}
