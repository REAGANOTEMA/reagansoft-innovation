<?php
declare(strict_types=1);

/**
 * React SPA shell.
 *
 * Serves the Vite build from /app with the install path injected as meta
 * tags, so the same build works at the domain root or in a subfolder such
 * as /reagansoft-innovation.
 */

$root = __DIR__;
$build = $root . DIRECTORY_SEPARATOR . 'app' . DIRECTORY_SEPARATOR . 'index.html';

if (!is_file($build)) {
    http_response_code(503);
    header('Content-Type: text/plain; charset=UTF-8');
    echo "The application has not been built yet.\n\nRun: cd frontend && npm install && npm run build\n";
    exit;
}

$scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '/spa.php');
$base = rtrim(str_replace('\\', '/', dirname($scriptName)), '/');
if ($base === '.' || $base === '/') {
    $base = '';
}

$assetBase = $base . '/assets/img';
$apiBase = $base . '/api/v1';
$requestScheme = 'http';
if ((!empty($_SERVER['HTTPS']) && strtolower((string)$_SERVER['HTTPS']) !== 'off')
    || strtolower(trim(explode(',', (string)($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? ''))[0])) === 'https'
    || (int)($_SERVER['SERVER_PORT'] ?? 0) === 443) {
    $requestScheme = 'https';
}
$requestHost = '';
foreach ([(string)($_SERVER['HTTP_X_FORWARDED_HOST'] ?? ''), (string)($_SERVER['HTTP_HOST'] ?? '')] as $candidate) {
    $candidate = trim(explode(',', $candidate)[0]);
    if ($candidate !== '' && preg_match('/^\\[?[A-Za-z0-9._-]+\\]?(?::[0-9]{1,5})?$/', $candidate)) {
        $requestHost = $candidate;
        break;
    }
}
if ($requestHost === '') {
    http_response_code(400);
    exit('Invalid host header.');
}
$canonicalOrigin = $requestScheme . '://' . $requestHost;
$absoluteAssetBase = $canonicalOrigin . $assetBase;
$currentPath = parse_url((string) ($_SERVER['REQUEST_URI'] ?? '/'), PHP_URL_PATH) ?: '/';
if ($base !== '' && ($currentPath === $base || str_starts_with($currentPath, $base . '/'))) {
    $currentPath = substr($currentPath, strlen($base)) ?: '/';
}
if ($currentPath === '/spa.php' || $currentPath === '/index.php') {
    $currentPath = '/';
}
$currentPath = $currentPath === '/' ? '/' : rtrim($currentPath, '/');
$canonicalUrl = $canonicalOrigin . $currentPath;

$html = (string) file_get_contents($build);
$html = preg_replace('/<link\s+rel=["\']canonical["\'][^>]*>/i', '', $html) ?? $html;
$html = preg_replace('/<meta\s+property=["\']og:url["\'][^>]*>/i', '', $html) ?? $html;
$html = preg_replace('/<meta\s+property=["\']og:image["\'][^>]*>/i', '', $html) ?? $html;
$html = preg_replace('/<meta\s+name=["\']twitter:(?:card|image)["\'][^>]*>/i', '', $html) ?? $html;

$inject = implode("\n    ", [
    '<base href="' . htmlspecialchars($base . '/app/', ENT_QUOTES, 'UTF-8') . '">',
    '<meta name="rsi-base" content="' . htmlspecialchars($base, ENT_QUOTES, 'UTF-8') . '">',
    '<meta name="rsi-api-base" content="' . htmlspecialchars($apiBase, ENT_QUOTES, 'UTF-8') . '">',
    '<meta name="rsi-asset-base" content="' . htmlspecialchars($assetBase, ENT_QUOTES, 'UTF-8') . '">',
    '<link rel="canonical" href="' . htmlspecialchars($canonicalUrl, ENT_QUOTES, 'UTF-8') . '">',
    '<link rel="icon" href="' . htmlspecialchars($assetBase . '/rsi-favicon.ico', ENT_QUOTES, 'UTF-8') . '" sizes="any">',
    '<link rel="icon" type="image/png" sizes="48x48" href="' . htmlspecialchars($assetBase . '/rsi-favicon-48.png', ENT_QUOTES, 'UTF-8') . '">',
    '<link rel="icon" type="image/png" sizes="32x32" href="' . htmlspecialchars($assetBase . '/rsi-favicon-32.png', ENT_QUOTES, 'UTF-8') . '">',
    '<link rel="icon" type="image/png" sizes="16x16" href="' . htmlspecialchars($assetBase . '/rsi-favicon-16.png', ENT_QUOTES, 'UTF-8') . '">',
    '<link rel="apple-touch-icon" sizes="180x180" href="' . htmlspecialchars($assetBase . '/rsi-icon-180.png', ENT_QUOTES, 'UTF-8') . '">',
    '<link rel="manifest" href="' . htmlspecialchars($assetBase . '/site.webmanifest', ENT_QUOTES, 'UTF-8') . '">',
    '<meta property="og:url" content="' . htmlspecialchars($canonicalUrl, ENT_QUOTES, 'UTF-8') . '">',
    '<meta property="og:image" content="' . htmlspecialchars($absoluteAssetBase . '/rsi-og.jpg', ENT_QUOTES, 'UTF-8') . '">',
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:image" content="' . htmlspecialchars($absoluteAssetBase . '/rsi-og.jpg', ENT_QUOTES, 'UTF-8') . '">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<meta name="apple-mobile-web-app-title" content="Reagansoft">',
    '<meta name="mobile-web-app-capable" content="yes">',
]);

$html = preg_replace('/<head>/i', "<head>\n    " . $inject . "\n", $html, 1) ?? $html;

header('Content-Type: text/html; charset=UTF-8');
header('Cache-Control: no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: SAMEORIGIN');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Permissions-Policy: camera=(), microphone=(self), geolocation=(), interest-cohort=()');
if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
    header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
}
echo $html;

