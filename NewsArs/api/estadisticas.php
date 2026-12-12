<?php
declare(strict_types=1);

require_once __DIR__ . '/common.php';

newsars_require_method('GET');
$user = newsars_require_auth();

$rangeValue = $_GET['rango'] ?? '30d';
$categoryValue = $_GET['categoria'] ?? 'all';
$allowedCategories = ['noticia', 'arte', 'proyecto', 'devlog', 'texto', 'historia', 'comic'];
if (!is_string($rangeValue) || !in_array($rangeValue, ['7d', '30d', 'all'], true)) {
    newsars_json_response(['ok' => false, 'error' => 'El periodo indicado no es válido.'], 422);
}
if (!is_string($categoryValue) || ($categoryValue !== 'all' && !in_array($categoryValue, $allowedCategories, true))) {
    newsars_json_response(['ok' => false, 'error' => 'La categoría indicada no es válida.'], 422);
}

$since = null;
if ($rangeValue !== 'all') {
    $days = $rangeValue === '7d' ? 7 : 30;
    $since = (new DateTimeImmutable('now'))->modify('-' . $days . ' days')->format('Y-m-d H:i:s');
}

$sources = [
    'publicaciones' => [
        'from' => 'publicaciones p',
        'owner' => 'p.id_usuario',
        'date' => 'p.creado_en',
        'category' => 'p.categoria',
    ],
    'reacciones' => [
        'from' => 'reacciones r JOIN publicaciones p ON p.id_publicacion = r.id_publicacion',
        'owner' => 'p.id_usuario',
        'date' => 'r.creado_en',
        'category' => 'p.categoria',
    ],
    'comentarios' => [
        'from' => 'comentarios c JOIN publicaciones p ON p.id_publicacion = c.id_publicacion',
        'owner' => 'p.id_usuario',
        'date' => 'c.creado_en',
        'category' => 'p.categoria',
    ],
    'guardados' => [
        'from' => 'guardados g JOIN publicaciones p ON p.id_publicacion = g.id_publicacion',
        'owner' => 'p.id_usuario',
        'date' => 'g.creado_en',
        'category' => 'p.categoria',
    ],
    'seguidores' => [
        'from' => 'seguidores s',
        'owner' => 's.id_seguido',
        'date' => 's.creado_en',
        'category' => null,
    ],
];

$buildFilters = static function (
    string $prefix,
    array $source,
    ?int $ownerId,
    ?string $rangeStart,
    string $selectedCategory
): array {
    $conditions = [];
    $params = [];
    if ($ownerId !== null) {
        $conditions[] = $source['owner'] . ' = :' . $prefix . '_owner';
        $params[$prefix . '_owner'] = $ownerId;
    }
    if ($rangeStart !== null) {
        $conditions[] = $source['date'] . ' >= :' . $prefix . '_since';
        $params[$prefix . '_since'] = $rangeStart;
    }
    if ($selectedCategory !== 'all' && $source['category'] !== null) {
        $conditions[] = $source['category'] . ' = :' . $prefix . '_category';
        $params[$prefix . '_category'] = $selectedCategory;
    }
    return [$conditions ? implode(' AND ', $conditions) : '1 = 1', $params];
};

try {
    $pdo = newsars_db();
    $own = [];
    $community = [];
    foreach ($sources as $metric => $source) {
        [$where, $params] = $buildFilters('own_' . $metric, $source, (int) $user['id'], $since, $categoryValue);
        $statement = $pdo->prepare('SELECT COUNT(*) FROM ' . $source['from'] . ' WHERE ' . $where);
        $statement->execute($params);
        $own[$metric] = (int) $statement->fetchColumn();

        [$communityWhere, $communityParams] = $buildFilters(
            'community_' . $metric,
            $source,
            null,
            $since,
            $categoryValue
        );
        $communityStatement = $pdo->prepare(
            'SELECT COUNT(*) FROM ' . $source['from'] . ' WHERE ' . $communityWhere
        );
        $communityStatement->execute($communityParams);
        $community[$metric] = (int) $communityStatement->fetchColumn();
    }

    $activityParts = [];
    $activityParams = [];
    foreach ($sources as $metric => $source) {
        [$where, $params] = $buildFilters('activity_' . $metric, $source, (int) $user['id'], $since, $categoryValue);
        $columns = [];
        foreach (array_keys($sources) as $column) {
            $columns[] = $column === $metric ? 'COUNT(*) AS ' . $column : '0 AS ' . $column;
        }
        $activityParts[] = 'SELECT DATE(' . $source['date'] . ') AS fecha, '
            . implode(', ', $columns)
            . ' FROM ' . $source['from']
            . ' WHERE ' . $where
            . ' GROUP BY DATE(' . $source['date'] . ')';
        $activityParams += $params;
    }
    $activityQuery = $pdo->prepare(
        'SELECT fecha, ' . implode(', ', array_map(
            static function (string $metric): string {
                return 'SUM(' . $metric . ') AS ' . $metric;
            },
            array_keys($sources)
        ))
        . ' FROM (' . implode(' UNION ALL ', $activityParts) . ') AS actividad '
        . 'GROUP BY fecha ORDER BY fecha ASC'
    );
    $activityQuery->execute($activityParams);
    $activity = [];
    foreach ($activityQuery->fetchAll() as $row) {
        $activity[] = [
            'fecha' => (string) $row['fecha'],
            'publicaciones' => (int) $row['publicaciones'],
            'reacciones' => (int) $row['reacciones'],
            'comentarios' => (int) $row['comentarios'],
            'guardados' => (int) $row['guardados'],
            'seguidores' => (int) $row['seguidores'],
        ];
    }

    $categoryParts = [];
    $categoryParams = [];
    foreach (array_slice($sources, 0, 4, true) as $metric => $source) {
        [$where, $params] = $buildFilters('category_' . $metric, $source, (int) $user['id'], $since, $categoryValue);
        $columns = [];
        foreach (array_keys($sources) as $column) {
            $columns[] = $column === $metric ? 'COUNT(*) AS ' . $column : '0 AS ' . $column;
        }
        $categoryParts[] = 'SELECT ' . $source['category'] . ' AS categoria, '
            . implode(', ', $columns)
            . ' FROM ' . $source['from']
            . ' WHERE ' . $where
            . ' GROUP BY ' . $source['category'];
        $categoryParams += $params;
    }
    $categoryQuery = $pdo->prepare(
        'SELECT categoria, ' . implode(', ', array_map(
            static function (string $metric): string {
                return 'SUM(' . $metric . ') AS ' . $metric;
            },
            array_keys($sources)
        ))
        . ' FROM (' . implode(' UNION ALL ', $categoryParts) . ') AS actividad_categoria '
        . 'GROUP BY categoria'
    );
    $categoryQuery->execute($categoryParams);
    $categoryRows = [];
    foreach ($allowedCategories as $category) {
        $categoryRows[$category] = [
            'categoria' => $category,
            'publicaciones' => 0,
            'reacciones' => 0,
            'comentarios' => 0,
            'guardados' => 0,
        ];
    }
    foreach ($categoryQuery->fetchAll() as $row) {
        $category = (string) $row['categoria'];
        if (isset($categoryRows[$category])) {
            foreach (['publicaciones', 'reacciones', 'comentarios', 'guardados'] as $metric) {
                $categoryRows[$category][$metric] = (int) $row[$metric];
            }
        }
    }

    $topConditions = ['p.id_usuario = :top_owner'];
    $topParams = ['top_owner' => (int) $user['id']];
    if ($since !== null) {
        $topConditions[] = 'p.creado_en >= :top_since';
        $topParams['top_since'] = $since;
    }
    if ($categoryValue !== 'all') {
        $topConditions[] = 'p.categoria = :top_category';
        $topParams['top_category'] = $categoryValue;
    }
    $topSubqueries = [];
    foreach (['reacciones' => 'reacciones', 'comentarios' => 'comentarios', 'guardados' => 'guardados'] as $metric => $table) {
        $dateParam = 'top_' . $metric . '_since';
        $dateCondition = $since === null ? '' : ' AND evento.creado_en >= :' . $dateParam;
        if ($since !== null) {
            $topParams[$dateParam] = $since;
        }
        $topSubqueries[] = '(SELECT COUNT(*) FROM ' . $table . ' evento '
            . 'WHERE evento.id_publicacion = p.id_publicacion' . $dateCondition . ') AS ' . $metric;
    }
    $topQuery = $pdo->prepare(
        'SELECT p.id_publicacion, p.titulo, p.categoria, p.creado_en, '
        . implode(', ', $topSubqueries)
        . ' FROM publicaciones p WHERE ' . implode(' AND ', $topConditions)
        . ' ORDER BY ('
        . '(SELECT COUNT(*) FROM reacciones evento WHERE evento.id_publicacion = p.id_publicacion'
        . ($since === null ? '' : ' AND evento.creado_en >= :top_order_reacciones_since')
        . ') + (SELECT COUNT(*) FROM comentarios evento WHERE evento.id_publicacion = p.id_publicacion'
        . ($since === null ? '' : ' AND evento.creado_en >= :top_order_comentarios_since')
        . ') + (SELECT COUNT(*) FROM guardados evento WHERE evento.id_publicacion = p.id_publicacion'
        . ($since === null ? '' : ' AND evento.creado_en >= :top_order_guardados_since')
        . ')) DESC, p.creado_en DESC LIMIT 5'
    );
    if ($since !== null) {
        $topParams['top_order_reacciones_since'] = $since;
        $topParams['top_order_comentarios_since'] = $since;
        $topParams['top_order_guardados_since'] = $since;
    }
    $topQuery->execute($topParams);
    $topPosts = [];
    foreach ($topQuery->fetchAll() as $row) {
        $topPosts[] = [
            'id' => (int) $row['id_publicacion'],
            'titulo' => (string) $row['titulo'],
            'categoria' => (string) $row['categoria'],
            'creado_en' => (string) $row['creado_en'],
            'reacciones' => (int) $row['reacciones'],
            'comentarios' => (int) $row['comentarios'],
            'guardados' => (int) $row['guardados'],
            'interacciones' => (int) $row['reacciones'] + (int) $row['comentarios'] + (int) $row['guardados'],
        ];
    }

    $statistics = [
        'rango' => $rangeValue,
        'categoria' => $categoryValue,
        'usuario' => $own,
        'comunidad' => $community,
        'actividad' => $activity,
        'por_categoria' => array_values($categoryRows),
        'publicaciones_destacadas' => $topPosts,
    ];
    newsars_json_response([
        'ok' => true,
        'mensaje' => 'Estadísticas obtenidas desde NewsArs.',
        'datos' => ['estadisticas' => $statistics],
        'estadisticas' => $statistics,
    ]);
} catch (Throwable $error) {
    newsars_finish_with_server_error($error);
}
