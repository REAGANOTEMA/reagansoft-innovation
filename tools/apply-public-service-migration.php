<?php
/**
 * Apply the non-destructive public service catalogue migration.
 * Run from the project root: php tools/apply-public-service-migration.php
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("This migration is command-line only.\n");
}

require_once __DIR__ . '/../config/config.php';

$file = __DIR__ . '/../sql/system/migrations/2026-12-28-public-service-catalogue.sql';
if (!is_file($file) || !is_readable($file)) {
    fwrite(STDERR, "Migration file is missing or unreadable.\n");
    exit(1);
}

try {
    $pdo = db();
    $sql = (string)file_get_contents($file);
    $statements = preg_split('/;\s*(?=INSERT\s+INTO\s+services)/i', trim($sql));
    if (!is_array($statements) || count($statements) !== 2) {
        throw new RuntimeException('The expected two-statement migration could not be parsed.');
    }

    foreach ($statements as $statement) {
        $statement = trim($statement);
        if ($statement === '') continue;
        $pdo->exec(rtrim($statement, "; \t\r\n") . ';');
    }

    $slugs = $pdo->query(
        "SELECT slug FROM services WHERE slug IN ('lost-phone-tracking-solutions', 'developer-training-and-software-development-education') ORDER BY slug"
    )->fetchAll(PDO::FETCH_COLUMN);
    if (count($slugs) !== 2) {
        throw new RuntimeException('Migration ran, but one or more expected service records are still missing.');
    }

    echo "Public service catalogue migration applied successfully to the primary database.\n";
    echo "Verified service records: " . implode(', ', $slugs) . "\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Migration failed: ' . $e->getMessage() . "\n");
    exit(1);
}
