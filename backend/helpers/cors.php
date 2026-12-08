<?php
declare(strict_types=1);

/**
 * Applies CORS and security headers and handles OPTIONS preflight requests.
 */
function handleCors(): void
{
    $allowedOrigin = envValue('CORS_ALLOWED_ORIGIN', '*');
    $requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';

    if ($allowedOrigin === '*') {
        header('Access-Control-Allow-Origin: *');
    } else {
        $origins = array_map('trim', explode(',', $allowedOrigin));
        if ($requestOrigin !== '' && in_array($requestOrigin, $origins, true)) {
            header("Access-Control-Allow-Origin: {$requestOrigin}");
            header('Vary: Origin');
        } else {
            header('Access-Control-Allow-Origin: ' . $origins[0]);
            header('Vary: Origin');
        }
    }

    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization');
    header('Access-Control-Max-Age: 86400');

    // Basic security headers for JSON APIs
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');

    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}
