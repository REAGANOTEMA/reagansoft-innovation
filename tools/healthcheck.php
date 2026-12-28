<?php
/**
 * Private production health check.
 * Run from CLI: php tools/healthcheck.php
 * Web access is blocked by root .htaccess (/tools). Do not expose publicly.
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    header('Content-Type: text/plain; charset=UTF-8');
    echo "Forbidden.\n";
    exit;
}

$_SERVER['HTTP_HOST'] = $_SERVER['HTTP_HOST'] ?? 'reagansoftinnovation.com';
$_SERVER['HTTPS'] = $_SERVER['HTTPS'] ?? 'on';
$_SERVER['REQUEST_URI'] = $_SERVER['REQUEST_URI'] ?? '/';

require __DIR__ . '/../config/config.php';

$result = [
    'php_version' => PHP_VERSION,
    'php_sapi' => PHP_SAPI,
    'app_url' => APP_URL,
    'app_env_debug' => APP_DEBUG,
    'db_host' => DB_HOST,
    'db_port' => defined('DB_PORT') ? DB_PORT : null,
    'db_name' => DB_NAME,
    'db_user' => DB_USER,
    'db_password_set' => DB_PASS !== '',
    'mirror_name' => DB_MIRROR,
    'mirror_user' => DB_MIRROR_USER,
    'mirror_password_set' => DB_MIRROR_PASS !== '',
    'extensions' => [
        'pdo' => extension_loaded('pdo'),
        'pdo_mysql' => extension_loaded('pdo_mysql'),
        'mbstring' => extension_loaded('mbstring'),
        'json' => extension_loaded('json'),
        'curl' => extension_loaded('curl'),
        'gd' => extension_loaded('gd'),
        'fileinfo' => extension_loaded('fileinfo'),
        'openssl' => extension_loaded('openssl'),
    ],
];

try {
    $pdo = db();
    $result['primary_connection'] = 'ok';
    $result['primary_select_1'] = (int)$pdo->query('SELECT 1')->fetchColumn();
    $result['primary_database'] = $pdo->query('SELECT DATABASE()')->fetchColumn();
    $tables = $pdo->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    $result['primary_table_count'] = count($tables);
    $required = ['users','settings','services','projects','project_tasks','project_messages','project_files','quotations','quotation_items','invoices','invoice_items','payments','expenses','notifications','activity_logs','contact_messages','newsletter_subscribers'];
    $result['missing_required_tables'] = array_values(array_diff($required, $tables));
} catch (Throwable $e) {
    $result['primary_connection'] = 'failed';
    $result['primary_error'] = $e->getMessage();
}

if (DB_MIRROR !== '') {
    try {
        $m = new PDO('mysql:host=' . DB_HOST . ';port=' . (string)(defined('DB_PORT') ? DB_PORT : 3306) . ';dbname=' . DB_MIRROR . ';charset=utf8mb4', DB_MIRROR_USER, DB_MIRROR_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5]);
        $m->query('SELECT 1');
        $mt = $m->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
        $result['mirror_connection'] = 'ok';
        $result['mirror_table_count'] = count($mt);
    } catch (Throwable $e) {
        $result['mirror_connection'] = 'failed';
        $result['mirror_error'] = $e->getMessage();
    }
}

$checks = [
    STORAGE_DIR,
    LOG_DIR,
    UPLOAD_DIR,
];
$writable = [];
foreach ($checks as $dir) {
    $writable[$dir] = is_dir($dir) ? is_writable($dir) : false;
}
$result['writable'] = $writable;
$result['app_index_exists'] = is_file(__DIR__ . '/../app/index.html');
$result['spa_php_exists'] = is_file(__DIR__ . '/../spa.php');

echo json_encode($result, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . PHP_EOL;