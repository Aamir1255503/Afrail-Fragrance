<?php
declare(strict_types=1);

require_once __DIR__ . '/config/database.php';
require_once __DIR__ . '/helpers/cors.php';
require_once __DIR__ . '/helpers/response.php';
require_once __DIR__ . '/helpers/mailer.php';

require_once __DIR__ . '/api/perfumes.php';
require_once __DIR__ . '/api/scent_worlds.php';
require_once __DIR__ . '/api/reviews.php';
require_once __DIR__ . '/api/promo.php';
require_once __DIR__ . '/api/orders.php';
require_once __DIR__ . '/api/contact.php';

$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
$requestUri = $_SERVER['REQUEST_URI'] ?? '/';
$rawPath = parse_url($requestUri, PHP_URL_PATH);
$rawPath = is_string($rawPath) ? $rawPath : '/';

// Serve uploaded product images (/uploads/perfumes/<filename>)
if (preg_match('#^/uploads/perfumes/([a-zA-Z0-9_-]+\.(?:jpg|jpeg|png|webp|gif))$#i', $rawPath, $uploadMatch)) {
    $filePath = __DIR__ . '/uploads/perfumes/' . basename($uploadMatch[1]);
    if (is_file($filePath)) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mime = $finfo ? (string) finfo_file($finfo, $filePath) : 'application/octet-stream';
        if ($finfo) {
            finfo_close($finfo);
        }
        header("Content-Type: {$mime}");
        header('Cache-Control: public, max-age=86400');
        readfile($filePath);
        exit;
    }
    http_response_code(404);
    exit;
}

// Route Admin Dashboard (/admin, /admin/, /admin/products.php, etc.)
if ($rawPath === '/admin') {
    header('Location: /admin/');
    exit;
}
if (preg_match('#^/admin(?:/([a-zA-Z0-9_-]+(?:\.php)?))?/?$#', $rawPath, $adminMatch)) {
    $page = $adminMatch[1] ?? 'index.php';
    if (!str_ends_with($page, '.php')) {
        $page .= '.php';
    }
    $allowedAdminPages = ['index.php', 'login.php', 'logout.php', 'products.php', 'categories.php', 'orders.php', 'inquiries.php'];
    if (in_array($page, $allowedAdminPages, true)) {
        require __DIR__ . '/admin/' . $page;
        exit;
    }
    http_response_code(404);
    echo 'Admin page not found.';
    exit;
}

handleCors();

$path = $rawPath;

// Normalize path when hosted inside a subdirectory (e.g. /afrail-fragrance/backend/perfumes)
$scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? ''));
if ($scriptDir !== '/' && $scriptDir !== '.' && str_starts_with($path, $scriptDir)) {
    $path = substr($path, strlen($scriptDir));
}
$path = '/' . trim($path, '/');

// Also strip optional /api or /v1 prefix if caller includes it
if (preg_match('#^/(?:api|v1)(/.*)$#', $path, $prefixMatch)) {
    $path = $prefixMatch[1];
}

try {
    // Health check route (no DB required)
    if ($method === 'GET' && ($path === '/' || $path === '/health')) {
        jsonResponse([
            'status'  => 'ok',
            'service' => 'Afrail Fragrance PHP PDO API',
        ]);
    }

    $pdo = getPDO();

    // 1. GET /perfumes
    if ($method === 'GET' && $path === '/perfumes') {
        handleGetPerfumes($pdo);
    }

    // 2. GET /perfumes/{id}
    if ($method === 'GET' && preg_match('#^/perfumes/([^/]+)$#', $path, $matches)) {
        handleGetPerfumeById($pdo, urldecode($matches[1]));
    }

    // 3. GET /categories/scent-worlds
    if ($method === 'GET' && $path === '/categories/scent-worlds') {
        handleGetScentWorlds($pdo);
    }

    // 4. GET /reviews & POST /reviews
    if ($method === 'GET' && $path === '/reviews') {
        handleGetReviews($pdo);
    }
    if ($method === 'POST' && $path === '/reviews') {
        handleCreateReview($pdo);
    }

    // 5. POST /promo/validate
    if ($method === 'POST' && $path === '/promo/validate') {
        handleValidatePromo($pdo);
    }

    // 6. POST /orders & GET /orders/{orderNumber}
    if ($method === 'POST' && $path === '/orders') {
        handleCreateOrder($pdo);
    }
    if ($method === 'GET' && preg_match('#^/orders/([^/]+)$#', $path, $orderMatches)) {
        handleTrackOrder($pdo, urldecode($orderMatches[1]));
    }

    // 7. POST /contact
    if ($method === 'POST' && $path === '/contact') {
        handleSubmitContact($pdo);
    }

    jsonError('Endpoint not found.', 404);
} catch (PDOException $e) {
    error_log('[Afrail API PDOException] ' . $e->getMessage());
    $debug = strtolower(envValue('APP_DEBUG', 'false')) === 'true';
    jsonError(
        $debug ? ('Database error: ' . $e->getMessage()) : 'Internal database error.',
        500
    );
} catch (Throwable $e) {
    error_log('[Afrail API Throwable] ' . $e->getMessage());
    $debug = strtolower(envValue('APP_DEBUG', 'false')) === 'true';
    jsonError(
        $debug ? ('Server error: ' . $e->getMessage()) : 'Internal server error.',
        500
    );
}
