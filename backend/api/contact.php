<?php
declare(strict_types=1);

/**
 * POST /contact
 * Request:  { "name": "...", "email": "...", "topic": "...", "message": "..." }
 * Response: { "success": true, "ticketId": "INQ-...", "message": "..." }
 */
function handleSubmitContact(PDO $pdo): never
{
    $input = getJsonInput();

    $name    = requireNonEmptyString($input, 'name', 120);
    $email   = requireValidEmail($input, 'email');
    $topic   = requireNonEmptyString($input, 'topic', 160);
    $message = requireNonEmptyString($input, 'message', 3000);

    $ticketId = 'INQ-' . random_int(1000, 9999) . '-' . strtoupper(bin2hex(random_bytes(2)));

    $stmt = $pdo->prepare(
        'INSERT INTO `contact_inquiries` (`ticket_id`, `name`, `email`, `topic`, `message`)
         VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->execute([$ticketId, $name, $email, $topic, $message]);

    jsonResponse([
        'success'  => true,
        'ticketId' => $ticketId,
        'message'  => "Thank you, {$name}. Our Afrail Fragrance concierge team will reply to {$email} within one business day.",
    ], 201);
}
