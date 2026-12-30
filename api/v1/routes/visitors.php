<?php
/**
 * Visitor intelligence: anonymous site-visit tracking for the owner/admin
 * console and admin alerts for new human visitors.
 *
 * Deliberately never stores form contents, passwords, tokens or raw session
 * identifiers. Only request metadata and page paths are recorded.
 */

declare(strict_types=1);

function visitor_country_name(?string $code): string
{
    $code = strtoupper(trim((string)$code));
    if ($code === '' || $code === 'XX' || $code === 'T1') {
        return 'Unknown';
    }
    static $map = [
        'UG' => 'Uganda', 'KE' => 'Kenya', 'TZ' => 'Tanzania', 'RW' => 'Rwanda', 'BI' => 'Burundi',
        'SS' => 'South Sudan', 'CD' => 'DR Congo', 'NG' => 'Nigeria', 'GH' => 'Ghana', 'ZA' => 'South Africa',
        'ZM' => 'Zambia', 'ZW' => 'Zimbabwe', 'ET' => 'Ethiopia', 'SO' => 'Somalia', 'SD' => 'Sudan',
        'EG' => 'Egypt', 'MA' => 'Morocco', 'DZ' => 'Algeria', 'TN' => 'Tunisia', 'SN' => 'Senegal',
        'CM' => 'Cameroon', 'CI' => 'Côte d’Ivoire', 'MW' => 'Malawi', 'MZ' => 'Mozambique', 'BW' => 'Botswana',
        'NA' => 'Namibia', 'AE' => 'United Arab Emirates', 'SA' => 'Saudi Arabia', 'QA' => 'Qatar',
        'TR' => 'Türkiye', 'IN' => 'India', 'PK' => 'Pakistan', 'BD' => 'Bangladesh', 'CN' => 'China',
        'JP' => 'Japan', 'KR' => 'South Korea', 'SG' => 'Singapore', 'MY' => 'Malaysia', 'ID' => 'Indonesia',
        'PH' => 'Philippines', 'AU' => 'Australia', 'NZ' => 'New Zealand', 'US' => 'United States',
        'CA' => 'Canada', 'GB' => 'United Kingdom', 'IE' => 'Ireland', 'FR' => 'France', 'DE' => 'Germany',
        'NL' => 'Netherlands', 'BE' => 'Belgium', 'CH' => 'Switzerland', 'AT' => 'Austria', 'IT' => 'Italy',
        'ES' => 'Spain', 'PT' => 'Portugal', 'SE' => 'Sweden', 'NO' => 'Norway', 'DK' => 'Denmark',
        'FI' => 'Finland', 'PL' => 'Poland', 'UA' => 'Ukraine', 'RO' => 'Romania', 'RU' => 'Russia',
        'BR' => 'Brazil', 'MX' => 'Mexico', 'AR' => 'Argentina', 'CL' => 'Chile', 'CO' => 'Colombia',
    ];
    return $map[$code] ?? $code;
}

function visitor_client_ip(): string
{
    $candidates = [];
    if (!empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
        $candidates[] = (string)$_SERVER['HTTP_CF_CONNECTING_IP'];
    }
    if (!empty($_SERVER['REMOTE_ADDR'])) {
        $candidates[] = (string)$_SERVER['REMOTE_ADDR'];
    }
    foreach ($candidates as $candidate) {
        $candidate = trim(explode(',', $candidate)[0]);
        if (filter_var($candidate, FILTER_VALIDATE_IP)) {
            return $candidate;
        }
    }
    return '';
}

function visitor_parse_ua(string $ua): array
{
    $ua = trim($ua);
    $isBot = $ua !== '' && (bool)preg_match('/bot\b|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|curl\/|wget\/|python-|headless|monitor|uptime|postman|go-http-client|axios\//i', $ua);

    if (preg_match('/iPad|Tablet/i', $ua)) {
        $device = 'tablet';
    } elseif (preg_match('/Mobi|Android|iPhone|iPod/i', $ua)) {
        $device = 'mobile';
    } elseif ($ua === '') {
        $device = 'unknown';
    } else {
        $device = 'desktop';
    }

    $browser = 'Unknown';
    $browserMap = [
        'Edge' => '/Edg(?:e|A|iOS)?\//i',
        'Opera' => '/OPR\/|Opera/i',
        'Samsung Internet' => '/SamsungBrowser\//i',
        'Chrome' => '/Chrome\/|CriOS\//i',
        'Firefox' => '/Firefox\/|FxiOS\//i',
        'Safari' => '/Safari\//i',
        'Internet Explorer' => '/MSIE |Trident\//i',
        'Googlebot' => '/Googlebot/i',
    ];
    foreach ($browserMap as $name => $pattern) {
        if (preg_match($pattern, $ua)) {
            $browser = $name;
            break;
        }
    }

    $os = 'Unknown';
    $osMap = [
        'iOS' => '/iPhone|iPad|iPod/i',
        'Android' => '/Android/i',
        'Windows' => '/Windows NT|Windows/i',
        'macOS' => '/Mac OS X|Macintosh/i',
        'ChromeOS' => '/CrOS/i',
        'Linux' => '/Linux|X11/i',
    ];
    foreach ($osMap as $name => $pattern) {
        if (preg_match($pattern, $ua)) {
            $os = $name;
            break;
        }
    }

    if ($isBot) {
        $device = 'bot';
    }

    return ['device' => $device, 'browser' => $browser, 'os' => $os, 'is_bot' => $isBot ? 1 : 0];
}

function visitor_clean_path(string $path): string
{
    $path = trim($path);
    if ($path === '' || $path[0] !== '/') {
        $path = '/' . $path;
    }
    $path = (string)(parse_url($path, PHP_URL_PATH) ?: '/');
    $path = (string)preg_replace('#[^A-Za-z0-9\-_/\.~%]#', '', $path);
    $path = (string)preg_replace('#/+#', '/', $path);
    if ($path === '') {
        $path = '/';
    }
    return substr($path, 0, 255);
}

function visitor_clean_referrer(string $referrer): array
{
    $referrer = trim($referrer);
    if ($referrer === '' || !preg_match('#^https?://#i', $referrer)) {
        return ['', ''];
    }
    $parts = parse_url($referrer);
    if (!is_array($parts) || empty($parts['host'])) {
        return ['', ''];
    }
    $host = strtolower((string)$parts['host']);
    $currentHost = strtolower((string)($_SERVER['HTTP_HOST'] ?? ''));
    $currentHost = (string)preg_replace('/:\d+$/', '', $currentHost);
    if ($host === $currentHost) {
        $internalPath = (string)($parts['path'] ?? '/');
        return [substr($internalPath, 0, 500), ''];
    }
    $clean = 'https://' . $host . (string)($parts['path'] ?? '/');
    return [substr($clean, 0, 500), substr($host, 0, 190)];
}

function visitor_alert_admins(string $title, string $message): void
{
    try {
        $admins = db()->query("SELECT id FROM users WHERE role = 'admin' AND active = 1")->fetchAll();
        foreach ($admins as $admin) {
            notify((int)$admin['id'], $title, $message, 'info');
        }
    } catch (Throwable $e) {
        log_error('visitor alert skipped: ' . $e->getMessage());
    }
}

function visitor_track(): never
{
    api_method('POST');
    try {
        api_require_csrf();
    } catch (ApiException $e) {
        // Anonymous analytics should never break the public site UX.
        if ($e->status === 419) {
            api_ok(['tracked' => false]);
        }
        throw $e;
    }

    $nowTs = time();
    $window = (int)($_SESSION['visitor_track_window'] ?? 0);
    $count = (int)($_SESSION['visitor_track_count'] ?? 0);
    if ($window < $nowTs - 60) {
        $window = $nowTs;
        $count = 0;
    }
    if ($count >= 120) {
        api_ok(['tracked' => false]);
    }
    $_SESSION['visitor_track_window'] = $window;
    $_SESSION['visitor_track_count'] = $count + 1;

    $data = api_body();
    $path = visitor_clean_path(api_string($data, 'path', 'Path', 255));
    $title = trim(strip_tags(api_string($data, 'title', 'Title', 190)));
    $language = substr(trim(strip_tags(api_string($data, 'language', 'Language', 40))), 0, 40);
    $timezone = substr(trim(strip_tags(api_string($data, 'timezone', 'Timezone', 80))), 0, 80);
    $screen = substr(trim(strip_tags(api_string($data, 'screen', 'Screen', 30))), 0, 30);
    [$referrer, $referrerHost] = visitor_clean_referrer(api_string($data, 'referrer', 'Referrer', 500));

    $ua = substr(trim((string)($_SERVER['HTTP_USER_AGENT'] ?? '')), 0, 500);
    $parsed = visitor_parse_ua($ua);
    $ip = visitor_client_ip();
    $country = strtoupper(substr(trim((string)($_SERVER['HTTP_CF_IPCOUNTRY'] ?? $_SERVER['HTTP_X_COUNTRY_CODE'] ?? '')), 0, 2));
    if ($country === 'XX' || $country === 'T1' || !preg_match('/^[A-Z]{2}$/', $country)) {
        $country = '';
    }
    $region = substr(trim((string)($_SERVER['HTTP_CF_REGION'] ?? $_SERVER['HTTP_X_REGION'] ?? '')), 0, 90);
    $city = substr(trim((string)($_SERVER['HTTP_CF_IPCITY'] ?? $_SERVER['HTTP_X_CITY'] ?? '')), 0, 90);
    if ($city !== '' && !mb_check_encoding($city, 'UTF-8')) {
        $city = '';
    }

    $visitorUid = (string)($_COOKIE['rsi_vid'] ?? '');
    if (!preg_match('/^[a-f0-9]{32}$/', $visitorUid)) {
        $visitorUid = bin2hex(random_bytes(16));
        if (!headers_sent()) {
            setcookie('rsi_vid', $visitorUid, [
                'expires' => time() + 60 * 60 * 24 * 365,
                'path' => '/',
                'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
                'httponly' => true,
                'samesite' => 'Lax',
            ]);
        }
    }
    $sessionId = session_id();
    $sessionHash = $sessionId !== '' ? hash('sha256', $sessionId . '|' . APP_URL) : null;
    $userId = (int)(current_user()['id'] ?? 0) ?: null;
    $now = date('Y-m-d H:i:s', $nowTs);
    $windowStart = date('Y-m-d H:i:s', $nowTs - 1800);

    try {
        $pdo = db();
        $st = $pdo->prepare('SELECT * FROM visitor_sessions WHERE visitor_uid = ? AND last_seen >= ? ORDER BY id DESC LIMIT 1');
        $st->execute([$visitorUid, $windowStart]);
        $session = $st->fetch();

        $isNewSession = false;
        if ($session) {
            $visitorId = (int)$session['id'];
            $pdo->prepare(
                'UPDATE visitor_sessions SET last_seen = ?, current_page = ?, user_id = COALESCE(?, user_id),
                    language = COALESCE(NULLIF(?, \'\'), language), timezone = COALESCE(NULLIF(?, \'\'), timezone),
                    screen = COALESCE(NULLIF(?, \'\'), screen), country = COALESCE(NULLIF(?, \'\'), country),
                    region = COALESCE(NULLIF(?, \'\'), region), city = COALESCE(NULLIF(?, \'\'), city),
                    session_hash = COALESCE(?, session_hash), referrer_host = COALESCE(NULLIF(?, \'\'), referrer_host)
                 WHERE id = ?'
            )->execute([$now, $path, $userId, $language, $timezone, $screen, $country, $region, $city, $sessionHash, $referrerHost, $visitorId]);
        } else {
            $isNewSession = true;
            $pdo->prepare(
                'INSERT INTO visitor_sessions
                    (visitor_uid, session_hash, user_id, ip_address, user_agent, device_type, browser, os,
                     country, region, city, language, timezone, screen, referrer, referrer_host,
                     landing_page, current_page, pages_viewed, is_bot, first_seen, last_seen)
                 VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,?,?,?)'
            )->execute([
                $visitorUid, $sessionHash, $userId, $ip ?: null, $ua ?: null, $parsed['device'],
                $parsed['browser'], $parsed['os'], $country ?: null, $region ?: null, $city ?: null,
                $language ?: null, $timezone ?: null, $screen ?: null, $referrer ?: null,
                $referrerHost ?: null, $path, $path, $parsed['is_bot'], $now, $now,
            ]);
            $visitorId = (int)$pdo->lastInsertId();
        }

        $lastSt = $pdo->prepare('SELECT page_path, created_at FROM visitor_pageviews WHERE visitor_id = ? ORDER BY id DESC LIMIT 1');
        $lastSt->execute([$visitorId]);
        $lastPage = $lastSt->fetch();
        $recordView = true;
        if ($lastPage && (string)$lastPage['page_path'] === $path && (strtotime((string)$lastPage['created_at']) ?: 0) >= $nowTs - 5) {
            $recordView = false;
        }
        if ($recordView) {
            $pdo->prepare('INSERT INTO visitor_pageviews (visitor_id, page_path, page_title, referrer) VALUES (?,?,?,?)')
                ->execute([$visitorId, $path, $title !== '' ? $title : null, ($referrer !== '' || $referrerHost !== '') ? trim($referrer) : null]);
            $pdo->prepare('UPDATE visitor_sessions SET pages_viewed = pages_viewed + 1 WHERE id = ?')->execute([$visitorId]);
        }

        if ($isNewSession && $parsed['is_bot'] === 0) {
            $throttle = date('Y-m-d H:i:s', $nowTs - 6 * 3600);
            $st = $pdo->prepare('SELECT COUNT(*) FROM visitor_sessions WHERE visitor_uid = ? AND alerted_at >= ?');
            $st->execute([$visitorUid, $throttle]);
            if ((int)$st->fetchColumn() === 0) {
                $place = $city !== '' ? $city . ', ' . visitor_country_name($country) : visitor_country_name($country);
                if ($region !== '' && $city === '' && $country !== '') {
                    $place = $region . ', ' . visitor_country_name($country);
                }
                $parts = [
                    $place,
                    ucfirst($parsed['device']) . ' · ' . $parsed['browser'] . ' on ' . $parsed['os'],
                    'Landed on ' . $path,
                ];
                if ($referrerHost !== '') {
                    $parts[] = 'From ' . $referrerHost;
                }
                if ($ip !== '') {
                    $parts[] = 'IP ' . $ip;
                }
                if ($timezone !== '') {
                    $parts[] = $timezone;
                }
                $message = substr(implode(' · ', $parts), 0, 600);
                visitor_alert_admins('New website visitor · ' . visitor_country_name($country), $message);
                $pdo->prepare('UPDATE visitor_sessions SET alerted_at = ? WHERE id = ?')->execute([$now, $visitorId]);
            }
        }

        api_ok(['tracked' => true, 'new_session' => $isNewSession]);
    } catch (Throwable $e) {
        log_error('visitor track skipped: ' . $e->getMessage());
        api_ok(['tracked' => false]);
    }
}

function admin_visitors(): never
{
    api_require_staff();
    $pdo = db();

    $preset = strtolower(trim((string)($_GET['range'] ?? '7d')));
    $presets = ['today' => 0, '7d' => 6, '30d' => 29, 'all' => null];
    if (!array_key_exists($preset, $presets)) {
        $preset = '7d';
    }
    $start = $presets[$preset] === null ? null : date('Y-m-d 00:00:00', strtotime('-' . $presets[$preset] . ' days'));
    $q = trim((string)($_GET['q'] ?? ''));
    $q = mb_substr($q, 0, 80);

    $empty = [
        'installed' => false,
        'range' => ['preset' => $preset, 'from' => $start, 'to' => date('Y-m-d H:i:s')],
        'summary' => ['total_visits' => 0, 'unique_visitors' => 0, 'pageviews' => 0, 'today_visitors' => 0, 'online_now' => 0, 'human_visits' => 0, 'bot_visits' => 0, 'countries' => 0],
        'daily' => [],
        'visitors' => [],
        'top_pages' => [],
        'top_referrers' => [],
        'devices' => [],
        'browsers' => [],
        'countries' => [],
        'activity' => [],
        'generated_at' => date('c'),
    ];

    try {
        $pdo->query('SELECT 1 FROM visitor_sessions LIMIT 1');
        $pdo->query('SELECT 1 FROM visitor_pageviews LIMIT 1');
    } catch (Throwable $e) {
        api_ok($empty);
    }

    $whereSession = '';
    $paramsSession = [];
    if ($start !== null) {
        $whereSession .= ' AND s.first_seen >= ?';
        $paramsSession[] = $start;
    }
    if ($q !== '') {
        $like = '%' . $q . '%';
        $whereSession .= " AND (s.current_page LIKE ? OR s.landing_page LIKE ? OR s.country LIKE ? OR s.city LIKE ? OR s.browser LIKE ? OR s.os LIKE ? OR s.ip_address LIKE ? OR s.referrer_host LIKE ?)";
        $paramsSession = array_merge($paramsSession, [$like, $like, $like, $like, $like, $like, $like, $like]);
    }

    $scalar = static function (string $sql, array $params = []) use ($pdo): int {
        $st = $pdo->prepare($sql);
        $st->execute($params);
        return (int)$st->fetchColumn();
    };

    $summary = [
        'total_visits' => $scalar('SELECT COUNT(*) FROM visitor_sessions s WHERE 1=1' . $whereSession, $paramsSession),
        'unique_visitors' => $scalar('SELECT COUNT(DISTINCT s.visitor_uid) FROM visitor_sessions s WHERE 1=1' . $whereSession, $paramsSession),
        'human_visits' => $scalar('SELECT COUNT(*) FROM visitor_sessions s WHERE s.is_bot = 0' . $whereSession, $paramsSession),
        'bot_visits' => $scalar('SELECT COUNT(*) FROM visitor_sessions s WHERE s.is_bot = 1' . $whereSession, $paramsSession),
        'today_visitors' => $scalar('SELECT COUNT(DISTINCT visitor_uid) FROM visitor_sessions WHERE first_seen >= CURDATE() AND is_bot = 0'),
        'online_now' => $scalar('SELECT COUNT(DISTINCT visitor_uid) FROM visitor_sessions WHERE last_seen >= (NOW() - INTERVAL 5 MINUTE) AND is_bot = 0'),
        'countries' => $scalar("SELECT COUNT(DISTINCT country) FROM visitor_sessions s WHERE s.country IS NOT NULL AND s.country <> '' AND s.is_bot = 0" . $whereSession, $paramsSession),
    ];

    if ($start !== null) {
        $st = $pdo->prepare('SELECT COUNT(*) FROM visitor_pageviews WHERE created_at >= ?');
        $st->execute([$start]);
        $summary['pageviews'] = (int)$st->fetchColumn();
    } else {
        $summary['pageviews'] = (int)$pdo->query('SELECT COUNT(*) FROM visitor_pageviews')->fetchColumn();
    }

    $visitorStmt = $pdo->prepare(
        'SELECT s.id, s.visitor_uid, s.user_id, s.ip_address, s.user_agent, s.device_type, s.browser, s.os,
                s.country, s.region, s.city, s.language, s.timezone, s.screen, s.referrer, s.referrer_host,
                s.landing_page, s.current_page, s.pages_viewed, s.is_bot, s.first_seen, s.last_seen,
                u.full_name AS user_name, u.role AS user_role
         FROM visitor_sessions s LEFT JOIN users u ON u.id = s.user_id
         WHERE 1=1' . $whereSession . '
         ORDER BY s.last_seen DESC LIMIT 120'
    );
    $visitorStmt->execute($paramsSession);
    $visitors = $visitorStmt->fetchAll();

    $pagesByVisitor = [];
    if ($visitors !== []) {
        $ids = array_map(static fn(array $row): int => (int)$row['id'], $visitors);
        $in = implode(',', array_fill(0, count($ids), '?'));
        $pv = $pdo->prepare("SELECT visitor_id, page_path, page_title, created_at FROM visitor_pageviews WHERE visitor_id IN ($in) ORDER BY id DESC");
        $pv->execute($ids);
        foreach ($pv->fetchAll() as $row) {
            $vid = (int)$row['visitor_id'];
            if (!isset($pagesByVisitor[$vid])) {
                $pagesByVisitor[$vid] = [];
            }
            if (count($pagesByVisitor[$vid]) < 5) {
                $pagesByVisitor[$vid][] = ['path' => $row['page_path'], 'title' => $row['page_title'], 'at' => $row['created_at']];
            }
        }
    }
    foreach ($visitors as &$visitor) {
        $visitor['country_name'] = visitor_country_name($visitor['country']);
        $visitor['recent_pages'] = $pagesByVisitor[(int)$visitor['id']] ?? [];
    }
    unset($visitor);

    $rangeWherePv = $start !== null ? ' WHERE pv.created_at >= ?' : '';
    $rangeParamsPv = $start !== null ? [$start] : [];
    $topPagesStmt = $pdo->prepare(
        "SELECT pv.page_path, COUNT(*) AS views, COUNT(DISTINCT pv.visitor_id) AS visitors
         FROM visitor_pageviews pv JOIN visitor_sessions s ON s.id = pv.visitor_id
         WHERE s.is_bot = 0" . ($start !== null ? ' AND pv.created_at >= ?' : '') . "
         GROUP BY pv.page_path ORDER BY views DESC LIMIT 8"
    );
    $topPagesStmt->execute($rangeParamsPv);

    $topRefStmt = $pdo->prepare(
        "SELECT COALESCE(NULLIF(s.referrer_host, ''), 'Direct / none') AS source, COUNT(*) AS visits
         FROM visitor_sessions s WHERE s.is_bot = 0" . $whereSession . "
         GROUP BY source ORDER BY visits DESC LIMIT 8"
    );
    $topRefStmt->execute($paramsSession);

    $devicesStmt = $pdo->prepare(
        'SELECT s.device_type, COUNT(*) AS visits FROM visitor_sessions s WHERE s.is_bot = 0' . $whereSession . ' GROUP BY s.device_type ORDER BY visits DESC'
    );
    $devicesStmt->execute($paramsSession);

    $browsersStmt = $pdo->prepare(
        'SELECT s.browser, COUNT(*) AS visits FROM visitor_sessions s WHERE s.is_bot = 0' . $whereSession . ' GROUP BY s.browser ORDER BY visits DESC LIMIT 6'
    );
    $browsersStmt->execute($paramsSession);

    $countriesStmt = $pdo->prepare(
        "SELECT COALESCE(NULLIF(s.country, ''), '') AS country, COUNT(*) AS visits FROM visitor_sessions s
         WHERE s.is_bot = 0" . $whereSession . " GROUP BY country ORDER BY visits DESC LIMIT 8"
    );
    $countriesStmt->execute($paramsSession);
    $countries = array_map(static function (array $row): array {
        $row['country_name'] = visitor_country_name($row['country']);
        $row['visits'] = (int)$row['visits'];
        return $row;
    }, $countriesStmt->fetchAll());

    $dailyRows = $pdo->query(
        "SELECT DATE(first_seen) AS d, COUNT(*) AS visits, COUNT(DISTINCT visitor_uid) AS visitors
         FROM visitor_sessions WHERE is_bot = 0 AND first_seen >= (CURDATE() - INTERVAL 13 DAY)
         GROUP BY d ORDER BY d"
    )->fetchAll();
    $byDay = [];
    foreach ($dailyRows as $row) {
        $byDay[(string)$row['d']] = ['visits' => (int)$row['visits'], 'visitors' => (int)$row['visitors']];
    }
    $daily = [];
    for ($i = 13; $i >= 0; $i--) {
        $date = date('Y-m-d', strtotime('-' . $i . ' days'));
        $daily[] = [
            'date' => $date,
            'label' => date('M j', strtotime($date)),
            'visits' => $byDay[$date]['visits'] ?? 0,
            'visitors' => $byDay[$date]['visitors'] ?? 0,
        ];
    }

    $activityStmt = $pdo->prepare(
        'SELECT pv.id, pv.page_path, pv.page_title, pv.created_at, s.id AS visitor_id, s.device_type, s.browser, s.os,
                s.country, s.city, s.ip_address, s.is_bot, s.visitor_uid
         FROM visitor_pageviews pv JOIN visitor_sessions s ON s.id = pv.visitor_id
         WHERE 1=1' . ($start !== null ? ' AND pv.created_at >= ?' : '') . '
         ORDER BY pv.id DESC LIMIT 60'
    );
    $activityStmt->execute($rangeParamsPv);
    $activity = array_map(static function (array $row): array {
        $row['country_name'] = visitor_country_name($row['country']);
        $row['visitor_id'] = (int)$row['visitor_id'];
        return $row;
    }, $activityStmt->fetchAll());

    api_ok([
        'installed' => true,
        'range' => ['preset' => $preset, 'from' => $start, 'to' => date('Y-m-d H:i:s')],
        'summary' => $summary,
        'daily' => $daily,
        'visitors' => $visitors,
        'top_pages' => $topPagesStmt->fetchAll(),
        'top_referrers' => $topRefStmt->fetchAll(),
        'devices' => $devicesStmt->fetchAll(),
        'browsers' => $browsersStmt->fetchAll(),
        'countries' => $countries,
        'activity' => $activity,
        'generated_at' => date('c'),
    ]);
}
