<?php
/**
 * Reagansoft Innovation Limited, REST API helpers (v1).
 *
 * Shared by every API route. Uses the existing application configuration,
 * PDO connection, session, CSRF tokens, audit trail and upload validation.
 */

declare(strict_types=1);

require_once __DIR__ . '/../../config/config.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, max-age=0');
header('X-Content-Type-Options: nosniff');

final class ApiException extends RuntimeException
{
    public int $status;
    public array $errors;

    public function __construct(string $message, int $status = 400, array $errors = [])
    {
        parent::__construct($message);
        $this->status = $status;
        $this->errors = $errors;
    }
}

function api_response(array $payload, int $status = 200): never
{
    if (function_exists('http_status_line')) {
        http_status_line($status);
    } else {
        http_response_code($status);
    }
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function api_ok(mixed $data = null, ?array $meta = null, int $status = 200): never
{
    $payload = ['ok' => true, 'data' => $data];
    if ($meta !== null) {
        $payload['meta'] = $meta;
    }
    api_response($payload, $status);
}

function api_error(string $message, int $status = 400, array $errors = []): never
{
    api_response(['ok' => false, 'error' => $message, 'errors' => $errors], $status);
}

function api_method(string ...$allowed): string
{
    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $override = strtoupper((string)($_SERVER['HTTP_X_HTTP_METHOD_OVERRIDE'] ?? ''));
    if ($override !== '') {
        $method = $override;
    }
    if (!in_array($method, $allowed, true)) {
        header('Allow: ' . implode(', ', $allowed));
        throw new ApiException('Method not allowed.', 405);
    }
    return $method;
}

/** Raw request body decoded from JSON, or $_POST for form/multipart requests. */
function api_body(): array
{
    static $body = null;
    if ($body !== null) {
        return $body;
    }
    $type = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
    if (str_contains($type, 'application/json')) {
        $raw = file_get_contents('php://input');
        $decoded = $raw === '' ? [] : json_decode($raw, true);
        if (!is_array($decoded)) {
            throw new ApiException('The request body is not valid JSON.', 400);
        }
        $body = $decoded;
    } else {
        $body = $_POST;
    }
    return $body;
}

function api_scalar(array $data, string $key, mixed $default = null): mixed
{
    return array_key_exists($key, $data) ? $data[$key] : $default;
}

function api_string(array $data, string $key, string $label, int $max, bool $required = false, string $default = ''): string
{
    $value = trim((string)api_scalar($data, $key, $default));
    if ($required && $value === '') {
        throw new ApiException($label . ' is required.', 422, [$key => $label . ' is required.']);
    }
    if ($max > 0 && mb_strlen($value) > $max) {
        throw new ApiException($label . ' is too long.', 422, [$key => 'Maximum ' . $max . ' characters.']);
    }
    return $value;
}

function api_int(array $data, string $key, ?int $default = null): ?int
{
    $value = api_scalar($data, $key, null);
    if ($value === null || $value === '') {
        return $default;
    }
    if (!is_numeric($value)) {
        throw new ApiException('Invalid number for ' . $key . '.', 422, [$key => 'Must be a number.']);
    }
    return (int)$value;
}

function api_decimal(array $data, string $key, float $default = 0.0): float
{
    $value = api_scalar($data, $key, null);
    if ($value === null || $value === '') {
        return $default;
    }
    if (!is_numeric($value)) {
        throw new ApiException('Invalid amount for ' . $key . '.', 422, [$key => 'Must be a number.']);
    }
    return round((float)$value, 2);
}

function api_date(array $data, string $key): ?string
{
    $value = trim((string)api_scalar($data, $key, ''));
    if ($value === '') {
        return null;
    }
    $ts = strtotime($value);
    if ($ts === false) {
        throw new ApiException('Invalid date for ' . $key . '.', 422, [$key => 'Use YYYY-MM-DD.']);
    }
    return date('Y-m-d', $ts);
}

function api_bool(array $data, string $key, bool $default = false): bool
{
    $value = api_scalar($data, $key, $default);
    return in_array($value, [true, 1, '1', 'true', 'yes', 'on'], true);
}

function api_in_enum(string $value, array $allowed, string $label): string
{
    if (!in_array($value, $allowed, true)) {
        throw new ApiException('Invalid ' . $label . '.', 422, ['value' => 'Invalid ' . $label . '.']);
    }
    return $value;
}

function api_user(): ?array
{
    return current_user();
}

function api_require_login(): array
{
    $user = api_user();
    if ($user === null) {
        throw new ApiException('Please sign in to continue.', 401);
    }
    return $user;
}

function api_require_role(string ...$roles): array
{
    $user = api_require_login();
    if (!in_array((string)$user['role'], $roles, true)) {
        throw new ApiException('You are not authorised to perform this action.', 403);
    }
    return $user;
}

function api_require_staff(): array
{
    return api_require_role('admin', 'staff');
}

function api_require_admin(): array
{
    return api_require_role('admin');
}

function api_csrf_token(): string
{
    return csrf_token();
}

function api_require_csrf(): void
{
    $jsonToken = null;
    $contentType = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
    $provided = (string)($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($_POST['csrf'] ?? ''));
    if ($provided === '' && str_contains($contentType, 'application/json')) {
        try {
            $decodedBody = api_body();
        } catch (ApiException $e) {
            // Invalid JSON is reported by the endpoint body parser.
            $decodedBody = [];
        }
        if (is_array($decodedBody) && isset($decodedBody['csrf']) && is_string($decodedBody['csrf'])) {
            $jsonToken = $decodedBody['csrf'];
        }
    }
    if ($provided === '') {
        $provided = (string)($jsonToken ?? '');
    }
    $expected = (string)($_SESSION['csrf'] ?? '');
    if ($provided === '' || $expected === '' || !hash_equals($expected, $provided)) {
        log_error('API CSRF rejected: cookie=' . (!empty($_COOKIE[session_name()]) ? 'present' : 'missing')
            . ', session=' . (session_status() === PHP_SESSION_ACTIVE ? 'active' : 'inactive')
            . ', expected_len=' . strlen($expected) . ', provided_len=' . strlen($provided));
        audit('csrf_rejected', null, null, 'API request with an invalid security token');
        throw new ApiException('Your security token expired. Refresh the page and try again.', 419);
    }
}

/**
 * Calls the configured OpenAI chat completions endpoint and returns the
 * assistant text. Never fabricates a response: missing configuration or
 * upstream failures throw an ApiException so callers can respond honestly.
 */
function rsi_openai_chat(array $messages, ?string $model = null): string
{
    $apiKey = rsi_env('RSI_OPENAI_API_KEY');
    if ($apiKey === null || trim($apiKey) === '') {
        $apiKey = rsi_env('OPENAI_API_KEY');
    }
    $apiKey = trim((string)$apiKey);

    $providerRaw = trim((string)(rsi_env('RSI_AI_PROVIDER') ?? rsi_env('AI_PROVIDER') ?? ''));
    $provider = $providerRaw !== '' ? strtolower($providerRaw) : 'openai';

    if ($provider !== 'openai' || $apiKey === '') {
        throw new ApiException('The AI concierge is not configured yet. Please use the contact form or WhatsApp.', 503);
    }

    $modelRaw = trim((string)$model);
    if ($modelRaw === '') {
        $modelRaw = trim((string)(rsi_env('RSI_AI_MODEL') ?? rsi_env('AI_MODEL') ?? ''));
    }
    $model = $modelRaw !== '' ? $modelRaw : 'gpt-4o-mini';

    $payload = json_encode([
        'model' => $model,
        'messages' => $messages,
        'temperature' => 0.4,
        'max_tokens' => 500,
    ], JSON_UNESCAPED_SLASHES);

    $url = 'https://api.openai.com/v1/chat/completions';
    $headers = [
        'Authorization: Bearer ' . $apiKey,
        'Content-Type: application/json',
        'Accept: application/json',
    ];

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_HTTPHEADER => $headers,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 25,
            CURLOPT_CONNECTTIMEOUT => 8,
        ]);
        $response = curl_exec($ch);
        $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);
        curl_close($ch);
        if ($response === false || $status < 200 || $status >= 300) {
            $decoded = is_string($response) ? json_decode($response, true) : null;
            $providerCode = (string)($decoded['error']['code'] ?? $decoded['error']['type'] ?? '');
            log_error('OpenAI request failed: HTTP ' . $status . ' ' . $providerCode . ' ' . $curlError);
            throw new ApiException('Nova could not reach the live AI model right now. Please try again or use WhatsApp.', 503);
        }
    } else {
        $context = stream_context_create([
            'http' => [
                'method' => 'POST',
                'header' => implode("\r\n", $headers),
                'content' => $payload,
                'timeout' => 25,
                'ignore_errors' => true,
            ],
        ]);
        $response = @file_get_contents($url, false, $context);
        if ($response === false) {
            log_error('OpenAI request failed: stream transport error.');
            throw new ApiException('Nova could not reach the live AI model right now. Please try again or use WhatsApp.', 503);
        }
    }

    $decoded = json_decode((string)$response, true);
    $answer = trim((string)($decoded['choices'][0]['message']['content'] ?? ''));
    if ($answer === '') {
        throw new ApiException('Nova could not produce an answer right now. Please try again.', 502);
    }
    return $answer;
}

function api_rate_limit_login(string $email): void
{
    $ip = (string)($_SERVER['REMOTE_ADDR'] ?? '');
    if ($ip !== '') {
        $st = db()->prepare(
            "SELECT COUNT(*) FROM activity_logs
             WHERE action = 'login_failed' AND ip_address = ? AND created_at > (NOW() - INTERVAL 15 MINUTE)"
        );
        $st->execute([$ip]);
        if ((int)$st->fetchColumn() >= 25) {
            throw new ApiException('Too many sign-in attempts from this network. Try again in 15 minutes.', 429);
        }
    }
}

function api_apply_login_audit(string $action, string $details): void
{
    try {
        db()->prepare(
            'INSERT INTO activity_logs (user_id, action, entity_type, details, ip_address) VALUES (?,?,?,?,?)'
        )->execute([null, $action, 'auth', $details, $_SERVER['REMOTE_ADDR'] ?? null]);
    } catch (Throwable $e) {
        log_error('api login audit: ' . $e->getMessage());
    }
}

function api_pagination(int $total, int $page, int $perPage): array
{
    $totalPages = max(1, (int)ceil($total / max(1, $perPage)));
    $page = max(1, min($totalPages, $page));
    return [
        'total' => $total,
        'page' => $page,
        'per_page' => $perPage,
        'total_pages' => $totalPages,
        'offset' => ($page - 1) * $perPage,
    ];
}

function api_public_settings(): array
{
    $keys = [
        'company_name', 'company_tagline', 'company_about', 'company_email', 'company_ceo_email',
        'company_phone', 'company_phone_alt', 'company_whatsapp', 'company_address', 'company_founder',
        'company_hours', 'company_map_url', 'company_fb', 'company_linkedin',
        'company_x', 'currency', 'project_deposit', 'registration_open',
        'company_legal_name', 'company_registration_no', 'company_registration_country', 'usd_rate',
        'seo_keywords', 'site_announcement', 'support_email', 'newsletter_enabled',
    ];
    $out = [];
    foreach ($keys as $key) {
        $out[$key] = settings($key, '');
    }
    $out['logo_mark_url'] = logo_url('new', false);
    $out['logo_mark_dark_url'] = logo_url('new', true);
    $out['logo_real_url'] = logo_url('real', false);
    $out['logo_real_dark_url'] = logo_url('real', true);
    return $out;
}

function api_public_service(array $row): array
{
    $features = array_values(array_filter(array_map('trim', preg_split("/\r\n|\n|\r/", (string)($row['features'] ?? '')))));
    return [
        'id' => (int)$row['id'],
        'name' => $row['name'],
        'slug' => $row['slug'],
        'description' => $row['description'],
        'price_min' => (float)$row['price_min'],
        'price_max' => $row['price_max'] !== null ? (float)$row['price_max'] : null,
        'currency' => $row['currency'],
        'pricing_type' => $row['pricing_type'],
        'price_note' => $row['price_note'],
        'price_display' => service_price_display($row),
        'price_short' => service_price_short($row),
        'features' => $features,
        'delivery_days' => $row['delivery_days'] !== null ? (int)$row['delivery_days'] : null,
        'icon' => $row['icon'],
    ];
}

function api_project_statuses(): array
{
    return project_statuses();
}

/**
 * Normalises a SQL row for JSON: casts numeric fields that the frontend
 * expects as numbers and leaves everything else as text.
 */
function api_row(array $row, array $ints = [], array $floats = []): array
{
    foreach ($ints as $key) {
        if (array_key_exists($key, $row) && $row[$key] !== null) {
            $row[$key] = (int)$row[$key];
        }
    }
    foreach ($floats as $key) {
        if (array_key_exists($key, $row) && $row[$key] !== null) {
            $row[$key] = (float)$row[$key];
        }
    }
    return $row;
}

function api_notify(int $userId, string $title, string $message, string $type = 'info', ?int $projectId = null): void
{
    notify($userId, $title, $message, $type, $projectId);
}
