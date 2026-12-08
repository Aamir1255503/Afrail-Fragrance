<?php
declare(strict_types=1);

/**
 * Sends a JSON response and terminates execution.
 */
function jsonResponse(mixed $data, int $statusCode = 200): never
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Sends a standardized JSON error response.
 */
function jsonError(string $message, int $statusCode = 400, array $extra = []): never
{
    $payload = array_merge(['error' => $message], $extra);
    jsonResponse($payload, $statusCode);
}

/**
 * Parses and validates the JSON request body.
 *
 * @return array<string, mixed>
 */
function getJsonInput(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        jsonError('Request body must be valid JSON.', 400);
    }

    $decoded = json_decode($raw, true);
    if (json_last_error() !== JSON_ERROR_NONE || !is_array($decoded)) {
        jsonError('Malformed JSON payload.', 400);
    }

    return $decoded;
}

/**
 * Trims and normalizes a required string field.
 */
function requireNonEmptyString(array $input, string $field, int $maxLength = 500): string
{
    if (!isset($input[$field]) || !is_string($input[$field])) {
        jsonError("Field '{$field}' is required.", 422);
    }

    $value = trim($input[$field]);
    if ($value === '') {
        jsonError("Field '{$field}' cannot be empty.", 422);
    }

    if (mb_strlen($value, 'UTF-8') > $maxLength) {
        jsonError("Field '{$field}' exceeds maximum length of {$maxLength} characters.", 422);
    }

    return $value;
}

/**
 * Validates an email address.
 */
function requireValidEmail(array $input, string $field = 'email'): string
{
    $email = requireNonEmptyString($input, $field, 160);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        jsonError("Field '{$field}' must be a valid email address.", 422);
    }
    return $email;
}
