<?php
/**
 * Secure web diagnostic endpoint (disabled by default).
 * To enable temporarily: set RSI_DIAG_TOKEN in private env/.env and request
 * /tools/web_diagnose.php?token=YOUR_TOKEN over HTTPS. Remove token after use.
 * This script never prints passwords/secrets.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
$token = (string)(getenv('RSI_DIAG_TOKEN') ?: ($_ENV['RSI_DIAG_TOKEN'] ?? ''));
$given = (string)($_GET['token'] ?? '');
if ($token === '' || $given === '' || !hash_equals($token, $given)) {
    http_response_code(403);
    echo json_encode(['ok' => false, 'error' => 'Forbidden']);
    exit;
}
require_once __DIR__ . '/../config/config.php';
$out = ['ok' => true, 'time' => date('c'), 'checks' => []];
$out['checks']['php'] = ['version' => PHP_VERSION, 'sapi' => PHP_SAPI];
$out['checks']['extensions'] = [];
foreach (['pdo','pdo_mysql','mbstring','json','openssl','curl','fileinfo'] as $ext) $out['checks']['extensions'][$ext] = extension_loaded($ext);
$out['checks']['config'] = [
    'app_url' => defined('APP_URL') ? APP_URL : null,
    'db_host_set' => DB_HOST !== '',
    'db_name_set' => DB_NAME !== '',
    'db_user_set' => DB_USER !== '',
    'db_pass_set' => DB_PASS !== '',
    'db_port' => defined('DB_PORT') ? DB_PORT : null,
    'db_missing' => defined('RSI_DB_CONFIG_MISSING') ? RSI_DB_CONFIG_MISSING : [],
];
try {
    $pdo = db();
    $out['checks']['db_primary'] = [
        'connected' => true,
        'database' => $pdo->query('SELECT DATABASE()')->fetchColumn(),
        'select_1' => (int)$pdo->query('SELECT 1')->fetchColumn(),
    ];
    $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    $required = ['users','settings','services','projects','invoices','payments','contact_messages'];
    $out['checks']['db_primary']['table_count'] = count($tables);
    $out['checks']['db_primary']['missing_required_tables'] = array_values(array_diff($required, $tables));
} catch (Throwable $e) {
    $out['ok'] = false;
    $out['checks']['db_primary'] = ['connected' => false, 'error_class' => get_class($e), 'error_code' => (string)$e->getCode()];
}
echo json_encode($out, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
