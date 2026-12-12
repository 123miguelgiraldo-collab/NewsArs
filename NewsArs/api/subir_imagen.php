<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

newsars_require_method('POST');
$user = newsars_require_auth();
newsars_require_csrf();

$maxBytes = 5 * 1024 * 1024;
$contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
if ($contentLength > $maxBytes + 65536) {
    newsars_json_response(['ok' => false, 'error' => 'La imagen supera el límite de 5 MB.'], 413);
}

$type = $_POST['tipo'] ?? '';
$targets = [
    'avatar' => ['column' => 'avatar_url'],
    'banner' => ['column' => 'banner_url'],
    'publicacion' => ['column' => 'imagen_url'],
];
if (!is_string($type) || !isset($targets[$type])) {
    newsars_json_response(['ok' => false, 'error' => 'El destino de la imagen no es válido.'], 422);
}

$file = $_FILES['imagen'] ?? null;
if (
    !is_array($file)
    || !isset($file['error'], $file['tmp_name'], $file['size'])
    || !is_numeric($file['error'])
    || !is_string($file['tmp_name'])
    || !is_numeric($file['size'])
) {
    newsars_json_response(['ok' => false, 'error' => 'Selecciona una imagen para subir.'], 422);
}
if ((int) $file['error'] !== UPLOAD_ERR_OK) {
    $status = in_array((int) $file['error'], [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true) ? 413 : 422;
    $message = $status === 413 ? 'La imagen supera el límite de 5 MB.' : 'No fue posible recibir la imagen.';
    newsars_json_response(['ok' => false, 'error' => $message], $status);
}
if (!is_uploaded_file($file['tmp_name']) || (int) $file['size'] < 1 || (int) $file['size'] > $maxBytes) {
    newsars_json_response(['ok' => false, 'error' => 'La imagen no es válida o supera el límite de 5 MB.'], 422);
}

$mimeExtensions = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/webp' => 'webp',
    'image/gif' => 'gif',
];
$destination = null;

try {
    if (!class_exists('finfo')) {
        newsars_json_response(['ok' => false, 'error' => 'El servidor no tiene habilitada la extensión PHP Fileinfo.'], 500);
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mime = $finfo->file($file['tmp_name']);
    $imageInfo = @getimagesize($file['tmp_name']);
    if (!is_string($mime) || !isset($mimeExtensions[$mime]) || !is_array($imageInfo) || ($imageInfo['mime'] ?? '') !== $mime) {
        newsars_json_response(['ok' => false, 'error' => 'Usa una imagen JPEG, PNG, WebP o GIF válida.'], 422);
    }
    if (($imageInfo[0] ?? 0) < 1 || ($imageInfo[1] ?? 0) < 1 || $imageInfo[0] * $imageInfo[1] > 25000000) {
        newsars_json_response(['ok' => false, 'error' => 'Las dimensiones de la imagen no son válidas.'], 422);
    }

    $filename = bin2hex(random_bytes(16)) . '.' . $mimeExtensions[$mime];
    $uploadDirectory = __DIR__ . '/../assets/uploads';
    $destination = $uploadDirectory . '/' . $filename;
    $relativeUrl = 'assets/uploads/' . $filename;
    if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0755, true) && !is_dir($uploadDirectory)) {
        throw new RuntimeException('No fue posible crear el directorio de imágenes.');
    }

    $pdo = newsars_db();
    $previousUrl = null;
    if ($type === 'publicacion') {
        $postId = filter_var($_POST['id_publicacion'] ?? null, FILTER_VALIDATE_INT);
        if ($postId === false || $postId === null || $postId < 1) {
            newsars_json_response(['ok' => false, 'error' => 'La publicación indicada no es válida.'], 422);
        }
        $ownerQuery = $pdo->prepare(
            'SELECT imagen_url FROM publicaciones WHERE id_publicacion = :post_id AND id_usuario = :user_id LIMIT 1'
        );
        $ownerQuery->execute(['post_id' => $postId, 'user_id' => (int) $user['id']]);
        $previousUrl = $ownerQuery->fetchColumn();
        if ($previousUrl === false) {
            newsars_json_response(['ok' => false, 'error' => 'No encontramos una publicación tuya con ese id.'], 404);
        }
        $targets[$type]['post_id'] = $postId;
    } else {
        $profileQuery = $pdo->prepare(
            'SELECT ' . $targets[$type]['column'] . ' FROM usuarios WHERE id_usuario = :user_id LIMIT 1'
        );
        $profileQuery->execute(['user_id' => (int) $user['id']]);
        $previousUrl = $profileQuery->fetchColumn();
        if ($previousUrl === false) {
            newsars_json_response(['ok' => false, 'error' => 'No encontramos el perfil de tu cuenta.'], 404);
        }
    }

    if (!move_uploaded_file($file['tmp_name'], $destination)) {
        throw new RuntimeException('No fue posible guardar la imagen recibida.');
    }

    $pdo->beginTransaction();
    if ($type === 'publicacion') {
        $update = $pdo->prepare(
            'UPDATE publicaciones SET imagen_url = :image_url WHERE id_publicacion = :post_id AND id_usuario = :user_id'
        );
        $update->execute([
            'image_url' => $relativeUrl,
            'post_id' => $targets[$type]['post_id'],
            'user_id' => (int) $user['id'],
        ]);
    } else {
        $column = $targets[$type]['column'];
        $update = $pdo->prepare("UPDATE usuarios SET `{$column}` = :image_url WHERE id_usuario = :user_id");
        $update->execute(['image_url' => $relativeUrl, 'user_id' => (int) $user['id']]);
    }
    $pdo->commit();

    $responseData = ['tipo' => $type, 'url' => $relativeUrl];
    if ($type === 'publicacion') {
        $responseData['id_publicacion'] = $targets[$type]['post_id'];
    }
    newsars_json_response([
        'ok' => true,
        'mensaje' => 'Imagen subida correctamente.',
        'datos' => $responseData,
        'url' => $relativeUrl,
    ]);
} catch (Throwable $error) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if (is_string($destination) && is_file($destination)) {
        unlink($destination);
    }
    newsars_finish_with_server_error($error);
}
