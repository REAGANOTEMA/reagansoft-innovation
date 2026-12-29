<?php
/**
 * Secure CLI/web admin health check.
 * Web access requires RSI_HEALTH_TOKEN env/.env value as ?token=...
 * CLI access is always allowed.
 */
declare(strict_types=1);
$isCli = PHP_SAPI === 'cli';
if (!$isCli) {
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, max-age=0');
}
require_once __DIR__ . '/../config/config.php';

$token = (string)(rsi_env('RSI_HEALTH_TOKEN') ?? '');
$given = (string)($_GET['token'] ?? '');
if (!$isCli) {
    if ($token === '' || !hash_equals($token, $given)) {
        http_response_code(403);
        echo json_encode(['ok' => false, 'error' => 'Forbidden'], JSON_UNESCAPED_SLASHES);
        exit;
    }
}

$checks = [];
$checks['php_version'] = PHP_VERSION;
$checks['php_sapi'] = PHP_SAPI;
$checks['extensions'] = [
    'pdo' => extension_loaded('pdo'),
    'pdo_mysql' => extension_loaded('pdo_mysql'),
    'mbstring' => extension_loaded('mbstring'),
    'json' => extension_loaded('json'),
    'curl' => extension_loaded('curl'),
    'openssl' => extension_loaded('openssl'),
    'gd' => extension_loaded('gd'),
];
$checks['app_url'] = defined('APP_URL') ? APP_URL : null;
$checks['db_configured'] = (DB_HOST !== '' && DB_NAME !== '' && DB_USER !== '' && DB_PASS !== '');
$checks['db_host'] = DB_HOST;
$checks['db_name'] = DB_NAME;
$checks['db_port'] = DB_PORT;
$checks['db_user_set'] = DB_USER !== '';
$checks['db_pass_set'] = DB_PASS !== '';
$checks['db_connected'] = false;
$checks['db_error'] = null;
try {
    $pdo = db();
    $pdo->query('SELECT 1');
    $checks['db_connected'] = true;
} catch (Throwable $e) {
    $checks['db_error'] = get_class($e) . ':' . $e->getCode();
}

$tables = ['users','services','projects','settings','contact_messages','newsletter_subscribers','quotations','invoices','payments','activity_logs','notifications'];
$checks['tables'] = [];
if ($checks['db_connected']) {
    try {
        $pdo = db();
        foreach ($tables as $t) {
            try {
                $pdo->query("SELECT 1 FROM `$t` LIMIT 1");
                $checks['tables'][$t] = true;
            } catch (Throwable $e) {
                $checks['tables'][$t] = false;
            }
        }
    } catch (Throwable $e) {
        $checks['tables_error'] = get_class($e);
    }
}

$paths = [
    'storage' => __DIR__ . '/../storage',
    'storage/logs' => __DIR__ . '/../storage/logs',
    'storage/sessions' => __DIR__ . '/../storage/sessions',
    'uploads' => __DIR__ . '/../uploads',
    'app/index.html' => __DIR__ . '/../app/index.html',
    'api/v1/index.php' => __DIR__ . '/../api/v1/index.php',
    '.env' => __DIR__ . '/../.env',
];
$checks['paths'] = [];
foreach ($paths as $label => $path) {
    $checks['paths'][$label] = [
        'exists' => file_exists($path),
        'readable' => is_readable($path),
        'writable' => is_writable($path),
        'dir' => is_dir($path),
    ];
}

$checks['api_routes'] = [
    'public_site' => file_exists(__DIR__ . '/../api/v1/routes/public.php'),
    'auth' => file_exists(__DIR__ . '/../api/v1/routes/auth.php'),
    'admin' => file_exists(__DIR__ . '/../api/v1/routes/admin.php'),
    'client' => file_exists(__DIR__ . '/../api/v1/routes/client.php'),
];

$ok = $checks['db_connected'] && !in_array(false, $checks['extensions'], true);
$result = ['ok' => $ok, 'checks' => $checks, 'time' => date('c')];
echo json_encode($result, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . ($isCli ? PHP_EOL : '');
