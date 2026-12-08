<?php
declare(strict_types=1);

/**
 * POST /promo/validate
 * Request:  { "code": "AFRAIL10", "subtotal": 285 }
 * Response: { "valid": bool, "code": string, "discountPercent": int, "discountAmount": float, "message": string }
 */
function handleValidatePromo(PDO $pdo): never
{
    $input = getJsonInput();
    $code = strtoupper(requireNonEmptyString($input, 'code', 40));

    if (!isset($input['subtotal']) || !is_numeric($input['subtotal']) || (float) $input['subtotal'] < 0) {
        jsonError("Field 'subtotal' must be a non-negative number.", 422);
    }
    $subtotal = (float) $input['subtotal'];

    $stmt = $pdo->prepare(
        'SELECT `code`, `discount_percent`, `description`
         FROM `promo_codes`
         WHERE `code` = ?
           AND `is_active` = 1
           AND (`expires_at` IS NULL OR `expires_at` > NOW())
         LIMIT 1'
    );
    $stmt->execute([$code]);
    $promo = $stmt->fetch();

    if (!$promo) {
        jsonResponse([
            'valid'           => false,
            'code'            => $code,
            'discountPercent' => 0,
            'discountAmount'  => 0,
            'message'         => 'Invalid or expired promo code. Try AFRAIL10 for 10% off.',
        ]);
    }

    $percent = (int) $promo['discount_percent'];
    $discountAmount = (float) round($subtotal * ($percent / 100));

    jsonResponse([
        'valid'           => true,
        'code'            => (string) $promo['code'],
        'discountPercent' => $percent,
        'discountAmount'  => $discountAmount,
        'message'         => (string) $promo['description'],
    ]);
}
