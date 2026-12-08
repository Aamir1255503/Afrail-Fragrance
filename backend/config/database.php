<?php
declare(strict_types=1);

/**
 * Lightweight .env loader (no external composer dependency required).
 */
function loadEnvFile(string $envPath): void
{
    if (!is_file($envPath) || !is_readable($envPath)) {
        return;
    }

    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }

    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#')) {
            continue;
        }

        $eqPos = strpos($trimmed, '=');
        if ($eqPos === false) {
            continue;
        }

        $key = trim(substr($trimmed, 0, $eqPos));
        $val = trim(substr($trimmed, $eqPos + 1));

        // Strip matching surrounding quotes
        if (
            (str_starts_with($val, '"') && str_ends_with($val, '"')) ||
            (str_starts_with($val, "'") && str_ends_with($val, "'"))
        ) {
            $val = substr($val, 1, -1);
        }

        if ($key !== '' && getenv($key) === false) {
            putenv("{$key}={$val}");
            $_ENV[$key] = $val;
        }
    }
}

function envValue(string $key, string $default = ''): string
{
    $val = getenv($key);
    return $val !== false ? (string) $val : $default;
}

loadEnvFile(__DIR__ . '/../.env');

/**
 * Returns a hardened PDO MySQL connection singleton.
 *
 * Security guarantees:
 * - PDO::ATTR_EMULATE_PREPARES => false (forces native MySQL prepared statements, preventing SQL injection)
 * - PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION (consistent error handling without leaking raw queries)
 * - utf8mb4 charset in DSN
 */
function getPDO(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = envValue('DB_HOST', '127.0.0.1');
    $port = envValue('DB_PORT', '3306');
    $dbName = envValue('DB_NAME', 'afrail_fragrance');
    $user = envValue('DB_USER', 'root');
    $pass = envValue('DB_PASS', '');
    $charset = envValue('DB_CHARSET', 'utf8mb4');

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=%s',
        $host,
        $port,
        $dbName,
        $charset
    );

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
        PDO::MYSQL_ATTR_FOUND_ROWS   => true,
    ];

    $pdo = new PDO($dsn, $user, $pass, $options);
    return $pdo;
}
