<?php
/**
 * Apply the non-destructive visitor intelligence migration.
 * Run from the project root: php tools/apply-visitor-migration.php
 * Safe to run more than once (CREATE TABLE IF NOT EXISTS).
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit("This migration is command-line only.\n");
}

require_once __DIR__ . '/../config/config.php';

$file = __DIR__ . '/../sql/system/migrations/2026-12-30-visitor-intelligence.sql';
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

    $tables = $pdo->query("SHOW TABLES LIKE 'visitor_%'")->fetchAll(PDO::FETCH_COLUMN);
    $required = ['visitor_pageviews', 'visitor_sessions'];
    foreach ($required as $table) {
        if (!in_array($table, $tables, true)) {
            throw new RuntimeException('Required table missing after migration: ' . $table);
        }
    }

    echo "Visitor intelligence migration applied successfully to the primary database.\n";
    echo "Verified tables: " . implode(', ', $required) . "\n";
} catch (Throwable $e) {
    fwrite(STDERR, 'Migration failed: ' . $e->getMessage() . "\n");
    exit(1);
}
