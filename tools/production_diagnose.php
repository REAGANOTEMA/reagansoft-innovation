<?php
/**
 * Reagansoft production diagnostics (safe).
 * CLI: php tools/production_diagnose.php
 * Web: /tools is blocked by .htaccess; run via CLI/hosting terminal only.
 */
declare(strict_types=1);
$isCli = PHP_SAPI === 'cli';
if (!$isCli) {
    http_response_code(403);
    header('Content-Type: text/plain; charset=utf-8');
    echo "Forbidden. Run from CLI.\n";
    exit;
}

$_SERVER['HTTP_HOST'] = $_SERVER['HTTP_HOST'] ?? 'reagansoftinnovation.com';
$_SERVER['HTTPS'] = $_SERVER['HTTPS'] ?? 'on';
$_SERVER['REQUEST_URI'] = $_SERVER['REQUEST_URI'] ?? '/';
$_SERVER['SCRIPT_NAME'] = $_SERVER['SCRIPT_NAME'] ?? '/tools/production_diagnose.php';

require __DIR__ . '/../config/config.php';

$pass = 0; $fail = 0; $warn = 0;
function row(string $status, string $label, string $detail = ''): void {
    global $pass, $fail, $warn;
    $status = strtoupper($status);
    if ($status === 'PASS') $pass++; elseif ($status === 'FAIL') $fail++; else $warn++;
    echo str_pad('[' . $status . ']', 16) . $label . ($detail !== '' ? ' :: ' . $detail : '') . PHP_EOL;
}

echo "Reagansoft production diagnostics\n";
echo str_repeat('=', 60) . PHP_EOL;

row('PASS', 'PHP version', PHP_VERSION . ' (' . PHP_SAPI . ')');
foreach (['pdo','pdo_mysql','mbstring','json','openssl','curl','fileinfo'] as $ext) {
    row(extension_loaded($ext) ? 'PASS' : 'FAIL', 'PHP extension ' . $ext, extension_loaded($ext) ? 'loaded' : 'missing');
}

row(defined('APP_URL') && APP_URL !== '' ? 'PASS' : 'FAIL', 'APP_URL configured', defined('APP_URL') ? APP_URL : 'missing');
row((defined('RSI_DB_CONFIG_MISSING') ? count(RSI_DB_CONFIG_MISSING) : 0) === 0 ? 'PASS' : 'FAIL', 'DB config present', (defined('RSI_DB_CONFIG_MISSING') && RSI_DB_CONFIG_MISSING) ? 'missing: '.implode(', ', RSI_DB_CONFIG_MISSING) : 'required values set');
row(DB_HOST !== '' ? 'PASS' : 'FAIL', 'DB host set', DB_HOST !== '' ? DB_HOST : 'missing');
row(DB_NAME !== '' ? 'PASS' : 'FAIL', 'DB name set', DB_NAME !== '' ? DB_NAME : 'missing');
row(DB_USER !== '' ? 'PASS' : 'FAIL', 'DB user set', DB_USER !== '' ? '(set)' : 'missing');
row(DB_PASS !== '' ? 'PASS' : 'WARN', 'DB password set', DB_PASS !== '' ? '(set, hidden)' : 'empty');

// Application-factory connection check (uses same db() used by app)
$appDbOk = false;
try {
    $pdo = db();
    $appDbOk = true;
    row('PASS', 'Primary DB connection (app factory db())', 'connected');
} catch (Throwable $e) {
    row('FAIL', 'Primary DB connection (app factory db())', get_class($e).':'.$e->getCode());
}

// Safe raw diagnostic (no password/DSN output) to reveal actionable error code.
try {
    $dsn = 'mysql:host=' . DB_HOST . ';port=' . (string)DB_PORT . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    $raw = new PDO($dsn, DB_USER, DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
    row('PASS', 'Primary DB raw PDO connect', 'ok');
    $raw->query('SELECT 1');
    row('PASS', 'Primary DB SELECT 1', 'ok');
    $db = (string)$raw->query('SELECT DATABASE()')->fetchColumn();
    row($db === DB_NAME ? 'PASS' : 'WARN', 'Primary DB selected', $db !== '' ? $db : '(none)');
    $tables = $raw->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    row(count($tables) > 0 ? 'PASS' : 'FAIL', 'Primary DB tables', count($tables) . ' tables');
    $required = ['users','settings','services','projects','project_tasks','project_messages','project_files','quotations','quotation_items','invoices','invoice_items','payments','expenses','notifications','activity_logs','contact_messages','newsletter_subscribers'];
    $missing = array_values(array_diff($required, $tables));
    row($missing === [] ? 'PASS' : 'FAIL', 'Primary required tables', $missing === [] ? 'all present' : 'missing: '.implode(', ', $missing));
    $cols = [];
    foreach (['users'=>['id','email','password_hash','role','active'],'projects'=>['id','client_id','service_id','status'],'invoices'=>['id','invoice_no','client_id','total'],'payments'=>['id','invoice_id','amount','status']] as $t=>$need) {
        if (!in_array($t, $tables, true)) { $cols[] = $t.'(missing table)'; continue; }
        $have = $raw->query("SHOW COLUMNS FROM `$t`")->fetchAll(PDO::FETCH_COLUMN);
        foreach ($need as $c) if (!in_array($c, $have, true)) $cols[] = "$t.$c";
    }
    row($cols === [] ? 'PASS' : 'FAIL', 'Primary required columns', $cols === [] ? 'ok' : 'missing: '.implode(', ', $cols));
    $stmt = $raw->query('SELECT COUNT(*) FROM users');
    row('PASS', 'Primary DB read users', 'count='.(string)$stmt->fetchColumn());
    $stmt = $raw->query('SELECT COUNT(*) FROM services');
    row('PASS', 'Primary DB read services', 'count='.(string)$stmt->fetchColumn());
    try {
        $raw->beginTransaction();
        $raw->exec('CREATE TEMPORARY TABLE IF NOT EXISTS rsi_diag_tmp (id INT PRIMARY KEY)');
        $raw->exec('INSERT INTO rsi_diag_tmp (id) VALUES (1)');
        $raw->exec('DROP TEMPORARY TABLE rsi_diag_tmp');
        $raw->rollBack();
        row('PASS', 'Primary DB temp-write privilege', 'temp table create/insert/drop ok (rolled back)');
    } catch (Throwable $e) {
        if ($raw->inTransaction()) { try { $raw->rollBack(); } catch (Throwable $ignore) {} }
        row('WARN', 'Primary DB temp-write privilege', 'limited: '.get_class($e).':'.$e->getCode());
    }
} catch (Throwable $e) {
    $code = (string)$e->getCode();
    $hint = match ($code) {
        '1045' => 'access denied (wrong user/password/host privilege)',
        '1044' => 'user lacks privilege for this database (grant needed or wrong db/user prefix)',
        '1049' => 'unknown database (wrong DB name/prefix)',
        '2002','2003' => 'cannot reach MySQL host/port/socket',
        default => 'connection/query failed',
    };
    row('FAIL', 'Primary DB raw PDO connect', get_class($e).':'.$code.' '.$hint);
}

if (DB_MIRROR !== '') {
    row(DB_MIRROR_USER !== '' ? 'PASS' : 'WARN', 'Mirror DB user set', DB_MIRROR_USER !== '' ? '(set)' : 'missing');
    row(DB_MIRROR_PASS !== '' ? 'PASS' : 'WARN', 'Mirror DB password set', DB_MIRROR_PASS !== '' ? '(set, hidden)' : 'empty');
    try {
        $m = new PDO('mysql:host=' . DB_HOST . ';port=' . (string)DB_PORT . ';dbname=' . DB_MIRROR . ';charset=utf8mb4', DB_MIRROR_USER, DB_MIRROR_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]);
        $m->query('SELECT 1');
        $mt = $m->query('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
        row('PASS', 'Mirror DB connection', DB_MIRROR . ' (' . count($mt) . ' tables)');
    } catch (Throwable $e) {
        row('FAIL', 'Mirror DB connection', DB_MIRROR . ' ' . get_class($e).':'.$e->getCode());
    }
} else {
    row('WARN', 'Mirror DB configured', 'disabled (RSI_DB_MIRROR empty)');
}

foreach ([
    'storage' => __DIR__ . '/../storage',
    'storage/logs' => __DIR__ . '/../storage/logs',
    'storage/sessions' => __DIR__ . '/../storage/sessions',
    'uploads' => __DIR__ . '/../uploads',
] as $label => $path) {
    $exists = is_dir($path);
    $writable = $exists && is_writable($path);
    row($exists && $writable ? 'PASS' : 'FAIL', "Writable dir: $label", $exists ? ($writable ? 'writable' : 'not writable') : 'missing');
}

foreach ([
    'app/index.html' => __DIR__ . '/../app/index.html',
    'api/v1/index.php' => __DIR__ . '/../api/v1/index.php',
    '.htaccess' => __DIR__ . '/../.htaccess',
    'api/.htaccess' => __DIR__ . '/../api/.htaccess',
    'api/v1/.htaccess' => __DIR__ . '/../api/v1/.htaccess',
] as $label => $path) {
    row(file_exists($path) ? 'PASS' : 'FAIL', "Required file: $label", file_exists($path) ? 'present' : 'missing');
}

// API smoke tests using internal include (no HTTP needed)
try {
    require_once __DIR__ . '/../api/v1/lib.php';
    row('PASS', 'API lib loads', 'ok');
} catch (Throwable $e) {
    row('FAIL', 'API lib loads', get_class($e).':'.$e->getCode());
}

echo str_repeat('-', 60) . PHP_EOL;
echo "Summary: PASS=$pass FAIL=$fail WARN=$warn" . PHP_EOL;
exit($fail > 0 ? 1 : 0);
