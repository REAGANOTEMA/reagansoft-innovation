<?php
/**
 * Apply the non-destructive customer reviews migration.
 * Run from the project root: php tools/apply-reviews-migration.php
 * Safe to run more than once (CREATE TABLE IF NOT EXISTS).
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("This migration is command-line only.\n");
}

require_once __DIR__ . '/../config/config.php';

$file = __DIR__ . '/../sql/system/migrations/2026-12-30-customer-reviews.sql';
if (!is_file($file) || !is_readable($file)) {
    fwrite(STDERR, "Migration file is missing or unreadable.\n");
    exit(1);
}

$sql = (string)file_get_contents($file);
$sql = (string)preg_replace('/^\s*--.*$/m', '', $sql);
$statements = array_values(array_filter(array_map('trim', explode(';', $sql)), static fn(string $s): bool => $s !== ''));

try {
    $pdo = db();
    foreach ($statements as $statement) {
        $pdo->exec($statement . ';');
    }

    $exists = (bool)$pdo->query("SHOW TABLES LIKE 'reviews'")->fetchColumn();
    if (!$exists) {
        throw new RuntimeException('Required table missing after migration: reviews');
    }

    echo "Customer reviews migration applied successfully to the primary database.\n";
    echo "Verified table: reviews\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Migration failed: ' . $e->getMessage() . "\n");
    exit(1);
}
