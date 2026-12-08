<?php
declare(strict_types=1);

/**
 * Resolves /uploads/... relative paths into full backend URLs so the frontend can load them.
 */
function resolveUploadImageUrl(string $imagePath): string
{
    if (str_starts_with($imagePath, '/uploads/') && !empty($_SERVER['HTTP_HOST'])) {
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? ''));
        $basePrefix = ($scriptDir !== '/' && $scriptDir !== '.') ? rtrim($scriptDir, '/') : '';
        return "{$scheme}://{$_SERVER['HTTP_HOST']}{$basePrefix}{$imagePath}";
    }
    return $imagePath;
}

/**
 * Formats a perfume DB row + its perfume_images rows into the simplified Perfume contract.
 *
 * @param array<string, mixed> $row
 * @param array<int, array<string, mixed>> $imageRows
 * @return array<string, mixed>
 */
function formatPerfumePayload(array $row, array $imageRows): array
{
    $images = array_map(
        static fn(array $img): string => resolveUploadImageUrl((string) $img['image_path']),
        $imageRows
    );

    return [
        'id'               => (string) $row['id'],
        'perfume_name'     => (string) $row['perfume_name'],
        'description'      => (string) $row['description'],
        'notes'            => (string) $row['notes'],
        'price_50ml'       => (float) $row['price_50ml'],
        'price_100ml'      => (float) $row['price_100ml'],
        'category_id'      => (int) $row['category_id'],
        'category_name'    => (string) ($row['category_name'] ?? ''),
        'subcategory_id'   => (int) $row['subcategory_id'],
        'subcategory_name' => (string) ($row['subcategory_name'] ?? ''),
        'stock'            => (int) $row['stock'],
        'images'           => $images,
        'image'            => $images[0] ?? '',
    ];
}

/**
 * GET /perfumes
 * Optional query params: ?category_id=1&subcategory_id=2 (or ?gender=Men&family=Oud & Wood)
 */
function handleGetPerfumes(PDO $pdo): never
{
    $conditions = [];
    $params = [];

    if (isset($_GET['category_id']) && is_numeric($_GET['category_id'])) {
        $conditions[] = 'p.`category_id` = ?';
        $params[] = (int) $_GET['category_id'];
    } elseif (isset($_GET['gender']) && is_string($_GET['gender']) && $_GET['gender'] !== '' && $_GET['gender'] !== 'All') {
        $conditions[] = 'c.`name` = ?';
        $params[] = trim($_GET['gender']);
    }

    if (isset($_GET['subcategory_id']) && is_numeric($_GET['subcategory_id'])) {
        $conditions[] = 'p.`subcategory_id` = ?';
        $params[] = (int) $_GET['subcategory_id'];
    } elseif (isset($_GET['family']) && is_string($_GET['family']) && $_GET['family'] !== '' && $_GET['family'] !== 'All') {
        $conditions[] = 's.`name` = ?';
        $params[] = trim($_GET['family']);
    }

    $sql = 'SELECT p.*, c.`name` AS `category_name`, s.`name` AS `subcategory_name`
            FROM `perfumes` p
            INNER JOIN `categories` c ON c.`id` = p.`category_id`
            INNER JOIN `subcategories` s ON s.`id` = p.`subcategory_id`';
    if ($conditions !== []) {
        $sql .= ' WHERE ' . implode(' AND ', $conditions);
    }
    $sql .= ' ORDER BY p.`created_at` DESC, p.`perfume_name` ASC';

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $perfumes = $stmt->fetchAll();

    if ($perfumes === []) {
        jsonResponse([]);
    }

    $imgStmt = $pdo->prepare('SELECT `perfume_id`, `image_path` FROM `perfume_images` ORDER BY `id` ASC');
    $imgStmt->execute();
    $allImages = $imgStmt->fetchAll();

    $imagesByPerfume = [];
    foreach ($allImages as $img) {
        $imagesByPerfume[(string) $img['perfume_id']][] = $img;
    }

    $result = array_map(static function (array $p) use ($imagesByPerfume): array {
        $pid = (string) $p['id'];
        return formatPerfumePayload($p, $imagesByPerfume[$pid] ?? []);
    }, $perfumes);

    jsonResponse($result);
}

/**
 * GET /perfumes/{id}
 */
function handleGetPerfumeById(PDO $pdo, string $id): never
{
    $cleanId = trim($id);
    if ($cleanId === '' || !preg_match('/^[a-zA-Z0-9_-]{1,64}$/', $cleanId)) {
        jsonError('Invalid perfume ID format.', 400);
    }

    $stmt = $pdo->prepare(
        'SELECT p.*, c.`name` AS `category_name`, s.`name` AS `subcategory_name`
         FROM `perfumes` p
         INNER JOIN `categories` c ON c.`id` = p.`category_id`
         INNER JOIN `subcategories` s ON s.`id` = p.`subcategory_id`
         WHERE p.`id` = ?
         LIMIT 1'
    );
    $stmt->execute([$cleanId]);
    $perfume = $stmt->fetch();

    if (!$perfume) {
        jsonError('Perfume not found.', 404);
    }

    $imgStmt = $pdo->prepare('SELECT `image_path` FROM `perfume_images` WHERE `perfume_id` = ? ORDER BY `id` ASC');
    $imgStmt->execute([$cleanId]);
    $images = $imgStmt->fetchAll();

    jsonResponse(formatPerfumePayload($perfume, $images));
}
