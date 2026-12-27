<?php
// CLI only. No credentials or SQL errors are printed.
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
require_once __DIR__ . '/../config/config.php';
try {
    $pdo = db();
    $pdo->query('SELECT 1')->fetchColumn();
    echo "Database connection: OK\\n";
    foreach (['users', 'settings', 'activity_logs'] as $table) {
        $pdo->query("SELECT 1 FROM `$table` LIMIT 1");
        echo "Required table $table: OK\\n";
    }
} catch (Throwable $e) {
    fwrite(STDERR, "Database or required table check failed. Verify hosting settings and schema privately.\\n");
    exit(1);
}
