<?php
declare(strict_types=1);

/**
 * POST /orders
 * Creates an order with server-side price, promo, and shipping verification inside a PDO transaction.
 */
function handleCreateOrder(PDO $pdo): never
{
    $input = getJsonInput();

    $customerName  = requireNonEmptyString($input, 'customerName', 120);
    $email         = requireValidEmail($input, 'email');
    $phone         = requireNonEmptyString($input, 'phone', 40);
    $streetAddress = requireNonEmptyString($input, 'streetAddress', 255);
    $city          = requireNonEmptyString($input, 'city', 100);
    $postalCode    = requireNonEmptyString($input, 'postalCode', 30);

    $deliveryTier = $input['deliveryTier'] ?? '';
    if (!in_array($deliveryTier, ['standard', 'priority'], true)) {
        jsonError("Field 'deliveryTier' must be 'standard' or 'priority'.", 422);
    }

    $paymentMethod = $input['paymentMethod'] ?? '';
    if (!in_array($paymentMethod, ['cod', 'card'], true)) {
        jsonError("Field 'paymentMethod' must be 'cod' or 'card'.", 422);
    }

    $cardLastFour = null;
    if ($paymentMethod === 'card') {
        $rawCard = isset($input['cardLastFour']) && is_string($input['cardLastFour'])
            ? preg_replace('/\D/', '', $input['cardLastFour'])
            : '';
        if ($rawCard === null || strlen($rawCard) < 4) {
            jsonError("Field 'cardLastFour' (4 digits) is required for card payments.", 422);
        }
        $cardLastFour = substr($rawCard, -4);
    }

    if (!isset($input['items']) || !is_array($input['items']) || $input['items'] === []) {
        jsonError("Field 'items' must be a non-empty array.", 422);
    }

    // Look up authoritative perfume prices and stock from DB to prevent client-side price tampering
    $itemLookupStmt = $pdo->prepare(
        'SELECT p.`id`, p.`perfume_name`, p.`price_50ml`, p.`price_100ml`, p.`stock`,
                (SELECT pi.`image_path` FROM `perfume_images` pi WHERE pi.`perfume_id` = p.`id` ORDER BY pi.`id` ASC LIMIT 1) AS `image_path`
         FROM `perfumes` p
         WHERE p.`id` = ?
         LIMIT 1'
    );

    $verifiedItems = [];
    $subtotal = 0.0;

    foreach ($input['items'] as $idx => $rawItem) {
        if (!is_array($rawItem)) {
            jsonError("Order item at index {$idx} is invalid.", 422);
        }

        $perfumeId = isset($rawItem['perfumeId']) && is_string($rawItem['perfumeId'])
            ? trim($rawItem['perfumeId'])
            : '';
        $size = isset($rawItem['size']) && is_string($rawItem['size'])
            ? trim($rawItem['size'])
            : '';
        $quantity = isset($rawItem['quantity']) && is_numeric($rawItem['quantity'])
            ? (int) $rawItem['quantity']
            : 0;

        if ($perfumeId === '' || !in_array($size, ['50 ml', '100 ml'], true) || $quantity < 1 || $quantity > 50) {
            jsonError("Invalid perfumeId, size ('50 ml' or '100 ml'), or quantity (1-50) at item index {$idx}.", 422);
        }

        $itemLookupStmt->execute([$perfumeId]);
        $dbItem = $itemLookupStmt->fetch();

        if (!$dbItem) {
            jsonError("Perfume '{$perfumeId}' was not found.", 422);
        }
        if ((int) $dbItem['stock'] < $quantity) {
            jsonError("'{$dbItem['perfume_name']}' does not have enough stock ({$dbItem['stock']} available).", 422);
        }

        $unitPrice = $size === '100 ml' ? (float) $dbItem['price_100ml'] : (float) $dbItem['price_50ml'];
        $lineTotal = $unitPrice * $quantity;
        $subtotal += $lineTotal;

        $verifiedItems[] = [
            'key'       => "{$perfumeId}-{$size}",
            'perfumeId' => (string) $dbItem['id'],
            'name'      => (string) $dbItem['perfume_name'],
            'size'      => $size,
            'price'     => $unitPrice,
            'quantity'  => $quantity,
            'image'     => (string) ($dbItem['image_path'] ?? ''),
            'lineTotal' => $lineTotal,
        ];
    }

    // Server-side promo validation
    $appliedPromoCode = null;
    $discount = 0.0;
    if (isset($input['promoCode']) && is_string($input['promoCode']) && trim($input['promoCode']) !== '') {
        $promoCode = strtoupper(trim($input['promoCode']));
        $promoStmt = $pdo->prepare(
            'SELECT `code`, `discount_percent`
             FROM `promo_codes`
             WHERE `code` = ?
               AND `is_active` = 1
               AND (`expires_at` IS NULL OR `expires_at` > NOW())
             LIMIT 1'
        );
        $promoStmt->execute([$promoCode]);
        $promo = $promoStmt->fetch();

        if ($promo) {
            $appliedPromoCode = (string) $promo['code'];
            $discount = (float) min($subtotal, round($subtotal * ((int) $promo['discount_percent'] / 100)));
        }
    }

    // Server-side shipping calculation matching BRAND_CONFIG in src/data/storeData.ts
    $discountedSubtotal = max(0.0, $subtotal - $discount);
    $shippingFee = $deliveryTier === 'priority'
        ? 28.0
        : ($discountedSubtotal >= 200.0 ? 0.0 : 18.0);
    $totalAmount = $discountedSubtotal + $shippingFee;

    $orderNumber = 'AF-' . random_int(1000, 9999) . '-' . strtoupper(bin2hex(random_bytes(2)));
    $status = 'Pending';
    $paymentStatus = $paymentMethod === 'cod' ? 'pending_cod' : 'paid';

    $pdo->beginTransaction();
    try {
        $insertOrderStmt = $pdo->prepare(
            'INSERT INTO `orders` (
                `order_number`, `status`, `payment_status`, `customer_name`, `email`, `phone`,
                `street_address`, `city`, `postal_code`, `delivery_tier`, `payment_method`,
                `card_last_four`, `promo_code`, `subtotal`, `discount`, `shipping_fee`, `total_amount`
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
        );
        $insertOrderStmt->execute([
            $orderNumber,
            $status,
            $paymentStatus,
            $customerName,
            $email,
            $phone,
            $streetAddress,
            $city,
            $postalCode,
            $deliveryTier,
            $paymentMethod,
            $cardLastFour,
            $appliedPromoCode,
            $subtotal,
            $discount,
            $shippingFee,
            $totalAmount,
        ]);

        $orderId = (int) $pdo->lastInsertId();

        $insertItemStmt = $pdo->prepare(
            'INSERT INTO `order_items` (
                `order_id`, `perfume_id`, `perfume_name`, `size`, `unit_price`, `quantity`, `line_total`
            ) VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $decrementStockStmt = $pdo->prepare(
            'UPDATE `perfumes` SET `stock` = `stock` - ? WHERE `id` = ? AND `stock` >= ?'
        );

        foreach ($verifiedItems as $vi) {
            $insertItemStmt->execute([
                $orderId,
                $vi['perfumeId'],
                $vi['name'],
                $vi['size'],
                $vi['price'],
                $vi['quantity'],
                $vi['lineTotal'],
            ]);
            $decrementStockStmt->execute([
                $vi['quantity'],
                $vi['perfumeId'],
                $vi['quantity'],
            ]);
        }

        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    $responseItems = array_map(static function (array $vi): array {
        unset($vi['lineTotal']);
        return $vi;
    }, $verifiedItems);

    $orderPayload = [
        'orderNumber'   => $orderNumber,
        'status'        => $status,
        'paymentStatus' => $paymentStatus,
        'customerName'  => $customerName,
        'email'         => $email,
        'phone'         => $phone,
        'fullAddress'   => "{$streetAddress}, {$city} {$postalCode}",
        'deliveryTier'  => $deliveryTier === 'priority'
            ? 'Priority Air Express'
            : 'Standard Insured Courier',
        'paymentMethod' => $paymentMethod === 'cod'
            ? 'Cash on Delivery (COD)'
            : "Card Ending •••• {$cardLastFour}",
        'subtotal'      => $subtotal,
        'discount'      => $discount,
        'shipping'      => $shippingFee,
        'total'         => $totalAmount,
        'items'         => $responseItems,
    ];

    sendOrderConfirmationEmail($orderPayload);

    jsonResponse($orderPayload, 201);
}

/**
 * GET /orders/{orderNumber}
 * Allows customers to trace their order status using their order number.
 */
function handleTrackOrder(PDO $pdo, string $orderNumber): never
{
    $clean = strtoupper(trim($orderNumber));
    if ($clean === '' || !preg_match('/^AF-[A-Z0-9-]{4,20}$/', $clean)) {
        jsonError('Invalid order number format.', 400);
    }

    $stmt = $pdo->prepare(
        'SELECT `order_number`, `status`, `payment_status`, `delivery_tier`, `total_amount`, `created_at`
         FROM `orders`
         WHERE `order_number` = ?
         LIMIT 1'
    );
    $stmt->execute([$clean]);
    $order = $stmt->fetch();

    if (!$order) {
        jsonError('Order not found.', 404);
    }

    jsonResponse([
        'orderNumber'   => (string) $order['order_number'],
        'status'        => (string) $order['status'],
        'paymentStatus' => (string) $order['payment_status'],
        'deliveryTier'  => (string) $order['delivery_tier'],
        'total'         => (float) $order['total_amount'],
        'createdAt'     => (string) $order['created_at'],
    ]);
}
