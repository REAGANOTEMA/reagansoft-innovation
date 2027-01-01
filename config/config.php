<?php
/**
 * Reagansoft Innovation Limited, application bootstrap.
 *
 * Every page loads this file first. It sets up the secure session,
 * security headers, error handling, database connection and the
 * shared helper library.
 */

declare(strict_types=1);

function rsi_env_store(?string $name = null, $value = null, bool $set = false)
{
    static $store = [];
    if ($set && $name !== null) {
        $store[$name] = (string)$value;
        return null;
    }
    if ($name === null) {
        return $store;
    }
    return array_key_exists($name, $store) ? $store[$name] : null;
}

function rsi_put_server_env(string $name, string $value): void
{
    $existing = getenv($name);
    if ($existing === false || $existing === '') {
        // Best-effort: make value visible to getenv()/$_ENV where allowed.
        @putenv($name . '=' . $value);
        if (!array_key_exists($name, $_ENV) || $_ENV[$name] === '' || $_ENV[$name] === null) {
            $_ENV[$name] = $value;
        }
        if (!array_key_exists($name, $_SERVER) || $_SERVER[$name] === '' || $_SERVER[$name] === null) {
            $_SERVER[$name] = $value;
        }
    } elseif ($existing !== $value) {
        $GLOBALS['__rsi_env_overrides'][] = $name;
    }
}

function rsi_load_env(): void
{
    // Primary source: the private .env next to config/. Optional fallback:
    // config/env.php, a plain PHP file returning an array, for hosts or
    // upload workflows that drop dotfiles. Neither file is web-readable.
    $file = __DIR__ . '/../.env';
    if (is_file($file) && is_readable($file)) {
        $lines = @file($file, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if ($lines !== false) {
            foreach ($lines as $line) {
                $line = trim($line);
                if ($line === '' || str_starts_with($line, '#') || !str_contains($line, '=')) {
                    continue;
                }
                [$name, $value] = explode('=', $line, 2);
                $name = trim($name);
                $value = trim($value);
                if (!preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $name)) {
                    continue;
                }
                if (strlen($value) >= 2 && (($value[0] === '"' && str_ends_with($value, '"')) || ($value[0] === "'" && str_ends_with($value, "'")))) {
                    $value = substr($value, 1, -1);
                }

                // Always keep an internal copy (works even when putenv/getenv are disabled on shared hosting).
                if (rsi_env_store($name) === null) {
                    rsi_env_store($name, $value, true);
                }
                rsi_put_server_env($name, $value);
            }
        }
    }

    $fallback = __DIR__ . '/env.php';
    if (is_file($fallback) && is_readable($fallback)) {
        $values = @include $fallback;
        if (is_array($values)) {
            foreach ($values as $name => $value) {
                if (!is_string($name) || !preg_match('/^[A-Za-z_][A-Za-z0-9_]*$/', $name)) {
                    continue;
                }
                if (!is_scalar($value)) {
                    continue;
                }
                $value = (string)$value;
                // .env and real server environment variables take precedence.
                // An empty .env entry must not mask a real fallback value, except
                // for the mirror keys where empty explicitly means "disabled".
                $stored = rsi_env_store($name);
                if ($stored !== null && $stored !== '') {
                    continue;
                }
                if ($stored === '' && str_starts_with($name, 'RSI_DB_MIRROR')) {
                    continue;
                }
                $existing = getenv($name);
                if ($existing !== false && $existing !== '') {
                    if ($existing !== $value) {
                        $GLOBALS['__rsi_env_overrides'][] = $name;
                    }
                    continue;
                }
                rsi_env_store($name, $value, true);
                rsi_put_server_env($name, $value);
            }
        }
    }
}

rsi_load_env();

/* ------------------------------------------------------------------
 * Error handling (log technical errors, show friendly messages)
 * ------------------------------------------------------------------ */
define('APP_DEBUG', false); // Production responses never disclose diagnostics.

ini_set('display_errors', APP_DEBUG ? '1' : '0');
error_reporting(E_ALL);

define('STORAGE_DIR', __DIR__ . '/../storage');
define('LOG_DIR', STORAGE_DIR . '/logs');
define('APP_LOG_FILE', LOG_DIR . '/app.log');

if (!is_dir(LOG_DIR)) {
    @mkdir(LOG_DIR, 0775, true);
}

set_exception_handler(function (Throwable $e): void {
    log_error((string)$e);
    http_response_code($e instanceof DatabaseUnavailable ? 503 : 500);
    $uri = (string)($_SERVER['REQUEST_URI'] ?? '');
    $accept = strtolower((string)($_SERVER['HTTP_ACCEPT'] ?? ''));
    $xhr = strtolower((string)($_SERVER['HTTP_X_REQUESTED_WITH'] ?? ''));
    $contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
    $script = strtolower((string)($_SERVER['SCRIPT_NAME'] ?? ''));
    $isApi = str_contains($uri, '/api/') || str_contains($script, '/api/') || str_contains($accept, 'application/json') || $xhr === 'xmlhttprequest' || str_starts_with($contentType, 'application/json');
    if ($isApi) {
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=utf-8');
            header('Cache-Control: no-store, max-age=0');
        }
        echo json_encode([
            'ok' => false,
            'error' => $e instanceof DatabaseUnavailable
                ? 'The service is temporarily unavailable. Please try again later.'
                : (APP_DEBUG ? $e->getMessage() : 'An unexpected server error occurred.'),
            'errors' => [],
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($e instanceof DatabaseUnavailable) {
        if (!headers_sent()) {
            header('Content-Type: text/html; charset=utf-8');
        }
        echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Temporarily offline - ' . e(APP_NAME) . '</title>'
            . '<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1b2b;color:#eaf4ff;font-family:"Segoe UI",system-ui,-apple-system,sans-serif;text-align:center;padding:24px}'
            . '.card{max-width:520px}h1{font-size:26px;margin:0 0 10px}p{line-height:1.6;margin:0 0 8px}a{color:#6fc8ff}</style></head><body><div class="card">'
            . '<h1>We are briefly offline</h1><p style="opacity:.85">Our system is momentarily offline while we restore the connection. Please try again in a few minutes.</p>'
            . '<p><a href="">Reload this page</a></p></div></body></html>';
        exit;
    }
    if (APP_DEBUG) {
        echo '<pre>' . htmlspecialchars((string)$e, ENT_QUOTES, 'UTF-8') . '</pre>';
    } else {
        echo '<h1>Something went wrong</h1><p>Please try again or contact support.</p>';
    }
    exit;
});

function log_error(string $message): void {
    @file_put_contents(APP_LOG_FILE, '[' . date('Y-m-d H:i:s') . '] ' . $message . PHP_EOL, FILE_APPEND);
    @file_put_contents(APP_LOG_FILE, '  IP: ' . ($_SERVER['REMOTE_ADDR'] ?? '') . '  URI: ' . ($_SERVER['REQUEST_URI'] ?? '') . PHP_EOL, FILE_APPEND);
}

/* ------------------------------------------------------------------
 * Timezone
 * ------------------------------------------------------------------ */
date_default_timezone_set('Africa/Kampala');

/* ------------------------------------------------------------------
 * Secure session
 * ------------------------------------------------------------------ */
if (session_status() === PHP_SESSION_NONE) {
    session_name('rsi_session');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',
        'domain'   => '',
        'secure'   => rsi_request_scheme() === 'https',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
        $savePath = (string)ini_get('session.save_path');
        if ($savePath !== '' && str_starts_with($savePath, ';')) {
            $parts = explode(';', $savePath, 2);
            $savePath = (string)($parts[1] ?? '');
        }
        if ($savePath !== '' && !is_dir($savePath)) {
            @mkdir($savePath, 0775, true);
        }
        $started = @session_start();
        if (!$started || session_status() !== PHP_SESSION_ACTIVE) {
            $fallback = __DIR__ . '/../storage/sessions';
            if (!is_dir($fallback)) {
                @mkdir($fallback, 0775, true);
            }
            if (is_dir($fallback) && is_writable($fallback)) {
                if (session_status() === PHP_SESSION_ACTIVE) {
                    @session_write_close();
                }
                session_save_path($fallback);
                $started = @session_start();
            }
        }
        if (!$started || session_status() !== PHP_SESSION_ACTIVE) {
            log_error('Session start failed. Verify PHP session.save_path exists and is writable by the web server user.');
        }
}

/* ------------------------------------------------------------------
 * Security headers (applied on every page)
 * ------------------------------------------------------------------ */
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: camera=(), microphone=(self), geolocation=(), interest-cohort=()');
// Google Fonts (Sora / Inter / IBM Plex Mono) are fetched from
// fonts.googleapis.com (stylesheets) and fonts.gstatic.com (font files).
header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; font-src 'self' https://fonts.gstatic.com; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'");
header('X-XSS-Protection: 1; mode=block');

/* ------------------------------------------------------------------
 * Base URL detection
 * ------------------------------------------------------------------
 * APP_URL is used for every link, stylesheet, script and image, so it
 * must always match the origin the page was actually requested on.
 * A hardcoded http:// base breaks as soon as the site is opened over
 * HTTPS: the browser reports every asset as mixed content and then
 * blocks it because the CSP compares the URL against 'self', which is
 * the HTTPS origin. The scheme, host and install path are therefore
 * derived from the request unless RSI_APP_URL says otherwise.
 * ------------------------------------------------------------------ */
function rsi_request_scheme(): string {
    $https = $_SERVER['HTTPS'] ?? '';
    if ($https !== '' && strtolower((string)$https) !== 'off') {
        return 'https';
    }
    if (strtolower(trim(explode(',', (string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''))[0])) === 'https') {
        return 'https';
    }
    if (strtolower((string)($_SERVER['HTTP_X_FORWARDED_SSL'] ?? '')) === 'on'
        || strtolower((string)($_SERVER['HTTP_FRONT_END_HTTPS'] ?? '')) === 'on'
        || str_contains(strtolower((string)($_SERVER['HTTP_CF_VISITOR'] ?? '')), '"https"')) {
        return 'https';
    }
    return ((int)($_SERVER['SERVER_PORT'] ?? 0) === 443) ? 'https' : 'http';
}

function rsi_request_host(): string {
    $candidates = [(string)($_SERVER['HTTP_X_FORWARDED_HOST'] ?? ''), (string)($_SERVER['HTTP_HOST'] ?? '')];
    foreach ($candidates as $candidate) {
        $host = trim(explode(',', $candidate)[0]);
        // host, optional port, optional bracketed IPv6 literal, nothing else
        if ($host !== '' && preg_match('/^\[?[A-Za-z0-9._-]+\]?(?::[0-9]{1,5})?$/', $host) === 1) {
            return $host;
        }
    }
    return 'localhost';
}

/**
 * Install path below the document root: '' when the app sits in the web
 * root, '/reagansoft-innovation' when it sits in a sub-folder. Derived
 * from the filesystem, so it is correct on any host without config.
 */
function rsi_base_path(): string {
    $docRoot = rtrim(str_replace('\\', '/', (string)($_SERVER['DOCUMENT_ROOT'] ?? '')), '/');
    $appDir  = rtrim(str_replace('\\', '/', dirname(__DIR__)), '/');
    if ($docRoot === '' || $appDir === '' || stripos($appDir . '/', $docRoot . '/') !== 0) {
        return '';
    }
    return substr($appDir, strlen($docRoot));
}

/* ------------------------------------------------------------------
 * Application constants (override via environment in production)
 * ------------------------------------------------------------------ */
define('APP_NAME', 'Reagansoft Innovation Limited');
define('APP_SHORT', 'RSI');
define('APP_URL', rtrim(rsi_env('RSI_APP_URL') ?: rsi_request_scheme() . '://' . rsi_request_host() . rsi_base_path(), '/'));
define('SITE_URL', APP_URL);
define('APP_CANONICAL_ORIGIN', 'https://reagansoftinnovation.com');
define('APP_FOUNDER', 'Reagan Otema');
define('APP_LOCATION', 'Jinja, Uganda');
define('APP_VERSION', '2.0.0');

/* ------------------------------------------------------------------
 * Database configuration
 * ------------------------------------------------------------------
 * The application uses ONE active database (RSI_DB_NAME) and can
 * optionally mirror to a second database (RSI_DB_MIRROR). Each
 * database may have its own account credentials.
 *
 * Configuration is loaded from the server environment or the private
 * .env file (see .env.example). Production hosts should supply real
 * values through their control panel / environment; never hardcode
 * secrets in code or frontend assets.
 *
 * Supported keys (RSI_* preferred; DB_* also accepted for hosting panels):
 *   RSI_DB_HOST / DB_HOST
 *   RSI_DB_PORT / DB_PORT
 *   RSI_DB_NAME / DB_DATABASE / DB_NAME
 *   RSI_DB_USER / DB_USERNAME / DB_USER
 *   RSI_DB_PASS / DB_PASSWORD / DB_PASS
 *   RSI_DB_MIRROR / RSI_DB_MIRROR_USER / RSI_DB_MIRROR_PASS
 *
 * Missing primary credentials fail closed with a clear configuration
 * error (no silent fallback to localhost/root/empty password).
 * ------------------------------------------------------------------ */
/**
 * Reads an environment variable, treating "set but empty" as a real
 * value rather than as "not set".
 *
 * The mirror database is the reason this exists. With the usual
 * `getenv('RSI_DB_MIRROR') ?: 'reagansoft_website'`, setting the variable
 * to an empty string, the documented way to switch the mirror off on a
 * single-database host, was falsy, so PHP fell back to the default and
 * the mirror stayed switched on. rsi_env() returns '' for an empty
 * string, and the empty value is now honoured to disable the mirror.
 *
 * @return string|null null only when the variable is genuinely absent
 */
function rsi_env(string $name): ?string
{
    $v = getenv($name);
    if ($v !== false && $v !== '') {
        return $v;
    }
    if (array_key_exists($name, $_ENV) && $_ENV[$name] !== '' && $_ENV[$name] !== null) {
        return (string)$_ENV[$name];
    }
    if (array_key_exists($name, $_SERVER)) {
        $sv = $_SERVER[$name];
        if (is_string($sv) && $sv !== '') return $sv;
    }
    // Internal .env store (works when putenv/getenv are disabled by hosting).
    $stored = rsi_env_store($name);
    if ($stored !== null && $stored !== '') {
        return $stored;
    }
    // If an empty value was explicitly set in process env, honour it (mirror-disable case).
    if ($v === '') return '';
    if (array_key_exists($name, $_ENV) && $_ENV[$name] === '') return '';
    if ($stored === '') return '';
    return null; // not set at all -> use the default
}

function rsi_env_first(array $names): ?string
{
    foreach ($names as $name) {
        $value = rsi_env($name);
        if ($value !== null) {
            return $value;
        }
    }
    return null;
}

$_dbHost = rsi_env_first(['RSI_DB_HOST', 'DB_HOST']);
$_dbPort = rsi_env_first(['RSI_DB_PORT', 'DB_PORT']);
$_dbName = rsi_env_first(['RSI_DB_NAME', 'DB_DATABASE', 'DB_NAME']);
$_dbMirror = rsi_env('RSI_DB_MIRROR');
$_dbUser = rsi_env_first(['RSI_DB_USER', 'DB_USERNAME', 'DB_USER']);
$_dbPass = rsi_env_first(['RSI_DB_PASS', 'DB_PASSWORD', 'DB_PASS']);
$_dbMirrorUser = rsi_env('RSI_DB_MIRROR_USER');
$_dbMirrorPass = rsi_env('RSI_DB_MIRROR_PASS');

$missingDb = [];
if ($_dbHost === null || trim((string)$_dbHost) === '') $missingDb[] = 'RSI_DB_HOST';
if ($_dbName === null || trim((string)$_dbName) === '') $missingDb[] = 'RSI_DB_NAME';
if ($_dbUser === null || trim((string)$_dbUser) === '') $missingDb[] = 'RSI_DB_USER';
// Password may be empty in local dev, but must be explicitly configured.
if ($_dbPass === null) $missingDb[] = 'RSI_DB_PASS';

define('RSI_DB_CONFIG_MISSING', $missingDb);
define('DB_HOST', ($_dbHost !== null && trim((string)$_dbHost) !== '') ? trim((string)$_dbHost) : '');
$_dbPortValue = ($_dbPort !== null && trim((string)$_dbPort) !== '') ? (int)$_dbPort : 3306;
if ($_dbPortValue <= 0) $_dbPortValue = 3306;
define('DB_PORT', $_dbPortValue);
// DB_MIRROR: empty string intentionally disables the mirror.
define('DB_NAME', ($_dbName !== null && trim((string)$_dbName) !== '') ? trim((string)$_dbName) : '');
define('DB_MIRROR', $_dbMirror !== null ? trim((string)$_dbMirror) : '');
define('DB_USER', ($_dbUser !== null && trim((string)$_dbUser) !== '') ? trim((string)$_dbUser) : '');
define('DB_PASS', ($_dbPass !== null) ? (string)$_dbPass : '');
define('DB_MIRROR_USER', ($_dbMirrorUser !== null) ? (string)$_dbMirrorUser : '');
define('DB_MIRROR_PASS', ($_dbMirrorPass !== null) ? (string)$_dbMirrorPass : '');

define('MAX_UPLOAD_BYTES', 10 * 1024 * 1024);        // 10 MB
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('UPLOAD_WEB_PREFIX', '/uploads/');
define('LOGIN_MAX_ATTEMPTS', 6);
define('LOGIN_LOCK_MINUTES', 15);

/* ------------------------------------------------------------------
 * Database connection (PDO, exceptions, real prepared statements)
 * ------------------------------------------------------------------
 * The session time zone is pinned to East Africa Time (UTC+3, no
 * daylight saving) so NOW(), CURDATE() and every TIMESTAMP column
 * agree with PHP's Africa/Kampala clock. Without it a hosted MySQL
 * running in UTC silently disagrees with PHP by three hours, which
 * shows up as wrong timestamps, due dates and reports.
 * ------------------------------------------------------------------ */
function db(): PDO {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $baseOptions = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
        PDO::ATTR_STRINGIFY_FETCHES  => false,
        PDO::ATTR_TIMEOUT            => 5,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+03:00'",
    ];

    $attempts = [];
    $host = trim((string)DB_HOST);
    $port = (int)DB_PORT;
    $name = trim((string)DB_NAME);
    $user = trim((string)DB_USER);
    $pass = (string)DB_PASS;

    if (defined('RSI_DB_CONFIG_MISSING') && is_array(RSI_DB_CONFIG_MISSING) && RSI_DB_CONFIG_MISSING !== []) {
        log_error('Database configuration missing: ' . implode(', ', RSI_DB_CONFIG_MISSING));
        db_connection_failed(new RuntimeException('Database configuration is incomplete.'));
    }

    $candidates = [];
    if ($host !== '') {
        $candidates[] = ['host' => $host, 'port' => $port];
        // Common shared-hosting mismatch: localhost socket vs 127.0.0.1 TCP, and vice versa.
        if (strtolower($host) === 'localhost') {
            $candidates[] = ['host' => '127.0.0.1', 'port' => $port > 0 ? $port : 3306];
        } elseif ($host === '127.0.0.1') {
            $candidates[] = ['host' => 'localhost', 'port' => $port > 0 ? $port : 3306];
        }
    }

    $seen = [];
    $last = null;
    foreach ($candidates as $candidate) {
        $key = strtolower($candidate['host']) . ':' . (string)$candidate['port'];
        if (isset($seen[$key])) {
            continue;
        }
        $seen[$key] = true;
        $dsn = 'mysql:host=' . $candidate['host'] . ';port=' . (string)$candidate['port'] . ';dbname=' . $name . ';charset=utf8mb4';
        try {
            $pdo = new PDO($dsn, $user, $pass, $baseOptions);
            try {
                $pdo->exec('SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci');
            } catch (Throwable $ignored) {
                // The DSN charset already negotiates utf8mb4 on hosts that reject explicit collation.
            }
            return $pdo;
        } catch (Throwable $e) {
            $last = $e;
            $attempts[] = $candidate['host'] . ':' . (string)$candidate['port'] . ' [' . get_class($e) . ' ' . (string)$e->getCode() . ']';
            continue;
        }
    }

    if ($attempts !== []) {
        log_error('Database connection attempts failed: ' . implode(' | ', $attempts));
    }
    db_connection_failed($last instanceof Throwable ? $last : new RuntimeException('Database connection failed.'));
}

/**
 * True when the connection is alive. Used by the health check and
 * before a long export so a dead connection is reported as such
 * instead of as a random query error.
 */
function db_is_connected(): bool {
    try {
        db()->query('SELECT 1');
        return true;
    } catch (Throwable $e) {
        return false;
    }
}

/**
 * A dead database must never show a raw PDO message to a visitor.
 * Log the real reason, then show a short, honest maintenance notice.
 */
final class DatabaseUnavailable extends RuntimeException {}

function db_connection_failed(Throwable $e): never {
    // Keep diagnostics in the private server log only. Never return the
    // DSN, username, password, hostname or raw PDO message to API visitors.
    $driverAvailable = class_exists(PDO::class)
        && in_array('mysql', PDO::getAvailableDrivers(), true);
    $code = (string)$e->getCode();
    $hint = match ($code) {
        '1045' => 'Access denied: DB username, password, or host grant is wrong for this MySQL server.',
        '1049' => 'Unknown database: RSI_DB_NAME does not exist on this MySQL server.',
        '2002', '2003' => 'Cannot reach MySQL server: check RSI_DB_HOST and RSI_DB_PORT (some hosts require 127.0.0.1 or a specific remote host instead of localhost socket).',
        '2006', '2013' => 'MySQL server closed the connection or timed out.',
        default => '',
    };
    $reason = !$driverAvailable
        ? 'PDO MySQL driver is not installed/enabled on this hosting PHP runtime.'
        : 'PDO connection failed (exception=' . get_class($e) . ', code=' . $code . '). ' . $hint;
    $overrides = array_values(array_unique($GLOBALS['__rsi_env_overrides'] ?? []));
    $overrideNote = $overrides !== []
        ? ' Server environment variables differ from and override .env for: ' . implode(', ', $overrides) . '.'
        : '';
    log_error('Database connection unavailable. ' . $reason . $overrideNote
        . ' Verify RSI_DB_HOST, RSI_DB_PORT, RSI_DB_NAME, RSI_DB_USER and RSI_DB_PASS in the private hosting environment.');
    throw new DatabaseUnavailable('The database is temporarily unavailable.', 0, $e);
}

/* ------------------------------------------------------------------
 * Core helpers
 * ------------------------------------------------------------------ */
function e(mixed $value): string {
    return htmlspecialchars((string)($value ?? ''), ENT_QUOTES, 'UTF-8');
}

function redirect(string $path): never {
    header('Location: ' . $path);
    exit;
}

function http_status_line(int $code): void {
    static $reasons = [
        200 => 'OK', 201 => 'Created', 202 => 'Accepted', 204 => 'No Content',
        301 => 'Moved Permanently', 302 => 'Found', 304 => 'Not Modified',
        400 => 'Bad Request', 401 => 'Unauthorized', 402 => 'Payment Required',
        403 => 'Forbidden', 404 => 'Not Found', 405 => 'Method Not Allowed',
        406 => 'Not Acceptable', 408 => 'Request Timeout', 409 => 'Conflict',
        410 => 'Gone', 413 => 'Payload Too Large', 415 => 'Unsupported Media Type',
        419 => 'Page Expired', 422 => 'Unprocessable Entity', 423 => 'Locked',
        429 => 'Too Many Requests', 500 => 'Internal Server Error',
        501 => 'Not Implemented', 502 => 'Bad Gateway', 503 => 'Service Unavailable',
        504 => 'Gateway Timeout',
    ];
    if (isset($reasons[$code])) {
        header('HTTP/1.1 ' . $code . ' ' . $reasons[$code]);
        return;
    }
    http_response_code($code);
}

function csrf_token(): string {
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string {
    return '<input type="hidden" name="csrf" value="' . e(csrf_token()) . '">';
}

function verify_csrf(): void {
    $provided = $_POST['csrf'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    if (!is_string($provided) || $provided === '' || empty($_SESSION['csrf']) || !hash_equals($_SESSION['csrf'], $provided)) {
        log_error('CSRF verification failed');
        http_status_line(419);
        exit('Security token expired. Please go back, refresh the page and try again.');
    }
}

function flash(string $key, ?string $value = null): ?string {
    if ($value !== null) {
        $_SESSION['flash'][$key] = $value;
        return null;
    }
    $msg = $_SESSION['flash'][$key] ?? null;
    unset($_SESSION['flash'][$key]);
    return $msg;
}

function flash_errors(): array {
    $errors = $_SESSION['flash']['errors'] ?? [];
    unset($_SESSION['flash']['errors']);
    return is_array($errors) ? $errors : [];
}

function set_errors(array $errors): void {
    $_SESSION['flash']['errors'] = $errors;
}

function old(string $key, string $default = ''): string {
    return e($_SESSION['old'][$key] ?? $default);
}

function keep_old(array $fields = []): void {
    foreach ($fields as $f) {
        $_SESSION['old'][$f] = (string)($_POST[$f] ?? '');
    }
}

function clear_old(): void {
    unset($_SESSION['old']);
}

/**
 * Absolute URL for a path inside the app, always on the origin the
 * current request came in on, so assets never trip mixed content or
 * the 'self' source in the Content Security Policy.
 */
function app_url(string $path = ''): string {
    return APP_URL . ($path === '' ? '' : '/' . ltrim($path, '/'));
}

/* ------------------------------------------------------------------
 * Authentication / authorization
 * ------------------------------------------------------------------ */
function current_user(): ?array {
    static $user = false;
    if ($user === false) {
        if (empty($_SESSION['user_id'])) {
            $user = null;
        } else {
            $st = db()->prepare('SELECT * FROM users WHERE id = ? AND active = 1 LIMIT 1');
            $st->execute([(int)$_SESSION['user_id']]);
            $user = $st->fetch() ?: null;
        }
    }
    return $user;
}

function is_logged_in(): bool {
    return current_user() !== null;
}

function user_role(): ?string {
    $u = current_user();
    return $u['role'] ?? null;
}

function require_login(): void {
    if (!is_logged_in()) {
        $_SESSION['intended'] = $_SERVER['REQUEST_URI'] ?? '';
        flash('error', 'Please sign in to continue.');
        redirect(app_url('login.php'));
    }
}

function require_role(string $role): void {
    require_login();
    if (user_role() !== $role) {
        http_response_code(403);
        exit('You are not authorised to view this page.');
    }
}

function require_client(): void {
    require_role('client');
}

function require_staff(): void {
    require_login();
    if (!in_array(user_role(), ['admin', 'staff'], true)) {
        http_response_code(403);
        exit('Staff access required.');
    }
}

function require_admin(): void {
    require_role('admin');
}

function can_manage_projects(): bool {
    return in_array(user_role(), ['admin', 'staff'], true);
}

function can_use_admin_console(): bool {
    return in_array(user_role(), ['admin', 'staff'], true);
}

/* ------------------------------------------------------------------
 * Shared library
 * ------------------------------------------------------------------ */
require_once __DIR__ . '/../inc/functions.php';
// The payment-details gate. Loaded after functions.php because it uses
// phone_digits(), settings() and e(), and it must be available to every
// page that can take money, checkout.php, client/project.php and
// client/billing.php.
require_once __DIR__ . '/../inc/billing.php';
require_once __DIR__ . '/../inc/layout.php';