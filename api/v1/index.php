<?php
/**
 * Reagansoft Innovation Limited, REST API v1 front controller.
 *
 * Request:
 *   GET  /api/v1/public/site
 *   POST /api/v1/auth/login
 *   GET  /api/v1/admin/overview
 *
 * Responses always use:
 *   { "ok": true,  "data": ..., "meta": ... }
 *   { "ok": false, "error": "...", "errors": { ... } }
 *
 * Authentication uses the existing secure PHP session. Mutating requests
 * must send X-CSRF-Token (returned by /auth/session and /public/site).
 */

declare(strict_types=1);

require_once __DIR__ . '/lib.php';

set_exception_handler(function (Throwable $e): void {
    if ($e instanceof ApiException) {
        api_error($e->getMessage(), $e->status, $e->errors);
    }
    if ($e instanceof DatabaseUnavailable) {
        api_error('The service is temporarily unavailable. Please try again later.', 503);
    }
    log_error('API unhandled: ' . (string)$e);
    $detail = APP_DEBUG ? $e->getMessage() : 'An unexpected server error occurred.';
    api_error($detail, 500);
});

set_error_handler(function (int $severity, string $message, string $file, int $line): bool {
    throw new ErrorException($message, 0, $severity, $file, $line);
});

function api_route(): string
{
    if (!empty($_GET['route'])) {
        $route = (string)$_GET['route'];
    } else {
        $path = (string)(parse_url((string)($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/');
        // SCRIPT_NAME remains tied to this deployed API file even when Apache
        // internally rewrites /api/v1/auth/session to index.php.
        $script = str_replace('\\\\', '/', (string)($_SERVER['SCRIPT_NAME'] ?? ''));
        $scriptDir = rtrim(str_replace('\\\\', '/', dirname($script)), '/.');
        $prefix = ($scriptDir === '' ? '' : $scriptDir) . '/api/v1';
        // If SCRIPT_NAME is /api/v1/index.php, dirname already includes /api/v1.
        if (str_ends_with($scriptDir, '/api/v1')) {
            $prefix = $scriptDir;
        }
        if ($prefix !== '' && ($path === $prefix || str_starts_with($path, $prefix . '/'))) {
            $route = substr($path, strlen($prefix));
        } elseif (isset($_SERVER['PATH_INFO'])) {
            $route = (string)$_SERVER['PATH_INFO'];
        } else {
            $route = '';
        }
    }
    $route = '/' . trim($route, '/');
    $route = preg_replace('#/+#', '/', $route) ?: '/';
    return $route;
}

function api_segments(string $route): array
{
    $parts = array_values(array_filter(explode('/', trim($route, '/')), static fn($p) => $p !== ''));
    return array_map('urldecode', $parts);
}

$route = api_route();
$segments = api_segments($route);
$method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');

if ($method === 'OPTIONS') {
    header('Allow: GET, POST, PATCH, PUT, DELETE, OPTIONS');
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/routes/public.php';
require_once __DIR__ . '/routes/visitors.php';
require_once __DIR__ . '/routes/auth.php';require_once __DIR__ . '/routes/client.php';
require_once __DIR__ . '/routes/admin.php';
require_once __DIR__ . '/routes/ai.php';

$domain = $segments[0] ?? '';

// Define constant for AI route access
define('RSI_API', true);

try {
    // Do not force a database connection for every endpoint. Public session
    // bootstrap and cached/public fallback content must remain available when
    // MySQL is temporarily unavailable. Data-changing/authenticated routes
    // acquire the database connection in their own handlers.
    $handled = match ($domain) {
        'public' => handle_public($method, $segments),
        'auth' => handle_auth($method, $segments),
        'client' => handle_client($method, $segments),
        'admin' => handle_admin($method, $segments),
        'ai' => handle_ai($method, $segments),
        default => false,
    };
    if (!$handled) {
        throw new ApiException('Endpoint not found.', 404);
    }
    throw new ApiException('The route did not produce a response.', 500);
} catch (ApiException $e) {
    api_error($e->getMessage(), $e->status, $e->errors);
} catch (Throwable $e) {
    if ($e instanceof DatabaseUnavailable) {
        api_error('The service is temporarily unavailable. Please try again later.', 503);
    }
    log_error('API ' . $method . ' ' . $route . ': ' . (string)$e);
    api_error(APP_DEBUG ? $e->getMessage() : 'An unexpected server error occurred.', 500);
}
