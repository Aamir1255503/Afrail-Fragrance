<?php
declare(strict_types=1);

/**
 * GET /reviews
 * Optional query param: ?perfume_id=sovereign-oud
 */
function handleGetReviews(PDO $pdo): never
{
    $perfumeId = isset($_GET['perfume_id']) && is_string($_GET['perfume_id'])
        ? trim($_GET['perfume_id'])
        : '';

    if ($perfumeId !== '') {
        $stmt = $pdo->prepare(
            'SELECT `id`, `reviewer_name`, `reviewer_context`, `perfume_id`, `perfume_name`, `volume`, `rating`, `comment`
             FROM `customer_reviews`
             WHERE `perfume_id` = ?
             ORDER BY `created_at` DESC, `id` DESC'
        );
        $stmt->execute([$perfumeId]);
    } else {
        $stmt = $pdo->prepare(
            'SELECT `id`, `reviewer_name`, `reviewer_context`, `perfume_id`, `perfume_name`, `volume`, `rating`, `comment`
             FROM `customer_reviews`
             ORDER BY `created_at` DESC, `id` DESC'
        );
        $stmt->execute();
    }

    $rows = $stmt->fetchAll();

    $result = array_map(static function (array $row): array {
        return [
            'id'              => (string) $row['id'],
            'reviewerName'    => (string) $row['reviewer_name'],
            'reviewerContext' => (string) $row['reviewer_context'],
            'perfumeId'       => (string) ($row['perfume_id'] ?? ''),
            'perfumeName'     => (string) $row['perfume_name'],
            'volume'          => (string) $row['volume'],
            'rating'          => (int) $row['rating'],
            'comment'         => (string) $row['comment'],
        ];
    }, $rows);

    jsonResponse($result);
}

/**
 * POST /reviews
 * Request: { "perfumeId": "...", "reviewerName": "...", "reviewerContext": "...", "volume": "50 ml", "rating": 5, "comment": "..." }
 */
function handleCreateReview(PDO $pdo): never
{
    $input = getJsonInput();

    $perfumeId    = requireNonEmptyString($input, 'perfumeId', 64);
    $reviewerName = requireNonEmptyString($input, 'reviewerName', 120);
    $comment      = requireNonEmptyString($input, 'comment', 1000);

    $reviewerContext = isset($input['reviewerContext']) && is_string($input['reviewerContext']) && trim($input['reviewerContext']) !== ''
        ? mb_substr(trim($input['reviewerContext']), 0, 120, 'UTF-8')
        : 'Verified Customer';

    $volume = isset($input['volume']) && is_string($input['volume']) && in_array(trim($input['volume']), ['50 ml', '100 ml'], true)
        ? trim($input['volume'])
        : '50 ml';

    $rating = isset($input['rating']) && is_numeric($input['rating']) ? (int) $input['rating'] : 0;
    if ($rating < 1 || $rating > 5) {
        jsonError("Field 'rating' must be an integer between 1 and 5.", 422);
    }

    // Verify perfume exists in DB and fetch authoritative perfume_name
    $perfumeStmt = $pdo->prepare('SELECT `id`, `perfume_name` FROM `perfumes` WHERE `id` = ? LIMIT 1');
    $perfumeStmt->execute([$perfumeId]);
    $perfume = $perfumeStmt->fetch();

    if (!$perfume) {
        jsonError('Perfume not found.', 404);
    }

    $reviewId = 'rev-' . bin2hex(random_bytes(4));
    $perfumeName = (string) $perfume['perfume_name'];

    $insertStmt = $pdo->prepare(
        'INSERT INTO `customer_reviews` (`id`, `reviewer_name`, `reviewer_context`, `perfume_id`, `perfume_name`, `volume`, `rating`, `comment`)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $insertStmt->execute([
        $reviewId,
        $reviewerName,
        $reviewerContext,
        $perfumeId,
        $perfumeName,
        $volume,
        $rating,
        $comment,
    ]);

    jsonResponse([
        'id'              => $reviewId,
        'reviewerName'    => $reviewerName,
        'reviewerContext' => $reviewerContext,
        'perfumeId'       => $perfumeId,
        'perfumeName'     => $perfumeName,
        'volume'          => $volume,
        'rating'          => $rating,
        'comment'         => $comment,
    ], 201);
}
