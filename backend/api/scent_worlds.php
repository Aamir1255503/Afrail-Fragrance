<?php
declare(strict_types=1);

/**
 * GET /categories/scent-worlds
 */
function handleGetScentWorlds(PDO $pdo): never
{
    $stmt = $pdo->prepare(
        'SELECT `gender`, `title`, `subtitle`, `description`, `starting_price`, `image`
         FROM `scent_worlds`
         ORDER BY `sort_order` ASC'
    );
    $stmt->execute();
    $rows = $stmt->fetchAll();

    $result = array_map(static function (array $row): array {
        return [
            'gender'        => (string) $row['gender'],
            'title'         => (string) $row['title'],
            'subtitle'      => (string) $row['subtitle'],
            'description'   => (string) $row['description'],
            'startingPrice' => (float) $row['starting_price'],
            'image'         => (string) $row['image'],
        ];
    }, $rows);

    jsonResponse($result);
}
