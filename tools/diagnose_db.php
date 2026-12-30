<?php
declare(strict_types=1);
/**
 * Reagansoft Innovation Limited - secure production DB diagnostic (CLI only).
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    echo "Forbidden. Run via CLI only.\n";
    exit(1);
}
$argvList = $argv ?? ($_SERVER['argv'] ?? []);
$tokenArg = '';
foreach ($argvList as $arg) {
    if (is_string($arg) && str_starts_with($arg, '--token=')) {
        $tokenArg = substr($arg, 8);
    }
}
$requiredToken = (string)(getenv('RSI_HEALTH_TOKEN') ?: '');
if ($requiredToken !== '' && !hash_equals($requiredToken, $tokenArg)) {
    fwrite(STDERR, "FAIL: RSI_HEALTH_TOKEN is set; provide --token=<RSI_HEALTH_TOKEN>.\n");
    exit(2);
}
require_once __DIR__ . '/../config/config.php';
$exit = 0;
function row(string $status, string $label, string $detail = ''): void {
    global $exit;
    if ($status === 'FAIL') $exit = 1;
    echo str_pad($status, 8) . ' ' . $label . ($detail !== '' ? ' - ' . $detail : '') . PHP_EOL;
}
row('PASS', 'PHP version', PHP_VERSION);
foreach (['pdo_mysql','json','mbstring','openssl'] as $ext) { row(extension_loaded($ext) ? 'PASS' : 'FAIL', "PHP extension {$ext}"); }
row(DB_HOST !== '' ? 'PASS' : 'FAIL', 'RSI_DB_HOST configured');
row(DB_NAME !== '' ? 'PASS' : 'FAIL', 'RSI_DB_NAME configured');
row(DB_USER !== '' ? 'PASS' : 'FAIL', 'RSI_DB_USER configured');
row(DB_PASS !== '' ? 'PASS' : 'WARNING', 'RSI_DB_PASS configured', DB_PASS !== '' ? 'set' : 'empty (only valid for local dev)');
row(defined('APP_URL') && APP_URL !== '' ? 'PASS' : 'WARNING', 'APP_URL', defined('APP_URL') ? APP_URL : 'missing');
row(APP_DEBUG ? 'WARNING' : 'PASS', 'APP_DEBUG', APP_DEBUG ? 'enabled (disable in production)' : 'disabled');
try {
    $pdo = db();
    row('PASS', 'Primary DB connection');
    $pdo->query('SELECT 1');
    row('PASS', 'Primary DB SELECT 1');
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?");
    foreach (['users','settings','services','projects','invoices','payments','contact_messages'] as $table) {
        $stmt->execute([$table]);
        row(((int)$stmt->fetchColumn() > 0) ? 'PASS' : 'FAIL', "Table {$table}");
    }
    $userCount = (int)$pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
    row($userCount > 0 ? 'PASS' : 'WARNING', 'Users exist', (string)$userCount);
} catch (Throwable $e) {
    row('FAIL', 'Primary DB check', get_class($e) . ' code=' . $e->getCode());
}
exit($exit);