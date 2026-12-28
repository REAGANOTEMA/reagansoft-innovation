<?php
/**
 * Reagansoft Innovation Limited, shared helpers.
 * Loaded from config/config.php.
 */

/* ------------------------------------------------------------------
 * Settings
 * ------------------------------------------------------------------ */
function settings(?string $key = null, ?string $default = ''): string {
    static $cache = null;
    if ($cache === null) {
        $cache = [
            'company_name' => APP_NAME,
            'company_phone' => '+256772514889',
            'company_phone_alt' => '+256730314979',
            'company_whatsapp' => '+256772514889',
            'payment_mtn_number' => '+256772514889',
            'currency' => 'UGX',
            'projects_delivered_count' => '100',
        ];
        try {
            $rows = db()->query('SELECT setting_key, setting_value FROM settings')->fetchAll();
            foreach ($rows as $r) {
                $cache[$r['setting_key']] = (string)$r['setting_value'];
            }
        } catch (Throwable $e) {
            log_error('settings() fallback: ' . $e->getMessage());
        }
    }
    if ($key === null) {
        return '';
    }
    return $cache[$key] ?? $default;
}

/* ------------------------------------------------------------------
 * Formatting
 * ------------------------------------------------------------------ */
function money(mixed $amount, string $currency = 'UGX'): string {
    $amount = (float)$amount;
    if ($currency !== '') {
        return $currency . ' ' . number_format($amount, 0);
    }
    return number_format($amount, 0);
}

/**
 * Approximate USD conversion for public pricing. The rate is stored in
 * settings (`usd_rate`, UGX per USD) so it can be updated without a
 * deployment; 3,800 is the documented launch rate.
 */
function usd_rate(): float {
    static $rate = null;
    if ($rate === null) {
        $rate = (float)settings('usd_rate', '3800');
        if ($rate <= 0) { $rate = 3800.0; }
    }
    return $rate;
}

function money_usd(mixed $ugx): string {
    return '$' . number_format((float)$ugx / usd_rate(), 0);
}

/** "UGX 5,000,000 (approx. $1,316)", used wherever a public price is shown. */
function money_both(mixed $amount, string $currency = 'UGX'): string {
    if (strtoupper($currency) !== 'UGX') {
        return money($amount, $currency);
    }
    return money($amount, $currency) . ' (approx. ' . money_usd($amount) . ')';
}

function price_range(mixed $min, mixed $max, string $currency = 'UGX'): string {
    $min = (float)$min;
    $max = (float)$max;
    if ($max > 0 && $max > $min) {
        return ltrim(money($min, $currency), $currency . ' ') . ' - ' . money($max, $currency);
    }
    return money($min, $currency);
}

/* ------------------------------------------------------------------
 * Authoritative service pricing architecture.
 * These two ranges are the company's official pricing buckets. Every
 * price shown in the UI comes from this model (or the services table).
 * ------------------------------------------------------------------ */
const PRICE_WEBSITE_MIN = 750000;        // professional websites & ecommerce - From 750,000 UGX
const PRICE_WEBSITE_MAX = 12000000;      // professional websites & ecommerce - Up to 12M UGX

const PRICE_APP_MIN     = 3000000;       // web & mobile apps, published ready - From 3,000,000 UGX
const PRICE_APP_MAX     = 55000000;      // web & mobile apps, published ready - Up to 55M UGX

const PRICE_RECEIPT_MIN = 1500000;       // automatic receipt & billing systems - From 1,500,000 UGX
const PRICE_RECEIPT_MAX = 45000000;      // automatic receipt & billing systems - Up to 45M UGX

const PRICE_SYSTEM_MIN  = 2500000;       // custom business systems & software (management systems) - From 2,500,000 UGX
const PRICE_SYSTEM_MAX  = 55000000;      // custom business systems & software (management systems) - Up to 55M UGX

function money_compact(float $amount): string {
    $abs = abs($amount);
    if ($abs >= 1000000) return rtrim(rtrim(number_format($amount / 1000000, 1), '0'), '.') . 'M';
    if ($abs >= 1000)    return rtrim(rtrim(number_format($amount / 1000, 1), '0'), '.') . 'K';
    return number_format($amount, 0);
}

function pricing_type_label(string $type): string {
    return [
        'range'             => 'Range',
        'starting_from'     => 'Starting from',
        'contact_for_quote' => 'Contact for a quote',
    ][$type] ?? 'Starting from';
}

/**
 * Full, readable price for a service row, driven by the services table:
 *  range            -> "UGX 500,000 - UGX 10,000,000"
 *  starting_from    -> "From UGX 250,000"
 *  contact_for_quote -> "Contact for a quote"
 */
function service_price_display(array $s, string $currency = ''): string {
    $currency = $currency !== '' ? $currency : settings('currency');
    $type = (string)($s['pricing_type'] ?? 'starting_from');
    $min = (float)($s['price_min'] ?? 0);
    $max = (float)($s['price_max'] ?? 0);
    if ($type === 'contact_for_quote') return 'Contact for a quote';
    if ($type === 'range') {
        return $max > $min
            ? money($min, $currency) . ' - ' . money($max, $currency) . ' (approx. ' . money_usd($min) . ' - ' . money_usd($max) . ')'
            : money_both($min, $currency);
    }
    return 'From ' . money_both($min, $currency);
}

/**
 * Compact, short price for tight spaces (chips, selects, small cards):
 *  range -> "UGX 3M - 10M (approx. $789 - $2,632)"
 *  starting_from -> "From UGX 5M (approx. $1,316)"
 */
function service_price_short(array $s, string $currency = ''): string {
    $currency = $currency !== '' ? $currency : settings('currency');
    $type = (string)($s['pricing_type'] ?? 'starting_from');
    $min = (float)($s['price_min'] ?? 0);
    $max = (float)($s['price_max'] ?? 0);
    if ($type === 'contact_for_quote') return 'Contact for a quote';
    if ($type === 'range') {
        return $max > $min
            ? $currency . ' ' . money_compact($min) . ' - ' . money_compact($max) . ' (approx. ' . money_usd($min) . ' - ' . money_usd($max) . ')'
            : $currency . ' ' . money_compact($min) . ' (approx. ' . money_usd($min) . ')';
    }
    return 'From ' . $currency . ' ' . money_compact($min) . ' (approx. ' . money_usd($min) . ')';
}

/**
 * Resolves a service id from its slug.
 *
 * Slugs are used instead of hardcoded ids on purpose. The home page once
 * carried a literal ['apps' => 8, 'receipts' => 9] map, which silently
 * rotted when the services table was re-seeded: id 8 had become
 * "Graphic & Branding Design" and id 9 "Website Maintenance", so the
 * "Receipt & Billing Automation" slide was linking a visitor to a
 * maintenance plan. Slugs are UNIQUE and survive re-seeding.
 *
 * @return int 0 when the slug is unknown, inactive, or the DB is down
 */
function service_id_by_slug(string $slug): int {
    static $cache = [];
    if (isset($cache[$slug])) {
        return $cache[$slug];
    }
    try {
        $st = db()->prepare("SELECT id FROM services WHERE slug = ? AND status = 'active' LIMIT 1");
        $st->execute([$slug]);
        $id = (int)($st->fetchColumn() ?: 0);
    } catch (Throwable $e) {
        log_error('service_id_by_slug(' . $slug . '): ' . $e->getMessage());
        $id = 0;
    }
    return $cache[$slug] = $id;
}

function fmt_date(?string $date, string $format = 'd M Y'): string {
    if (!$date) {
        return '-';
    }
    $ts = strtotime($date);
    return $ts ? date($format, $ts) : '-';
}

function time_ago(?string $datetime): string {
    if (!$datetime) {
        return '-';
    }
    $ts = strtotime($datetime);
    $diff = time() - $ts;
    if ($diff < 60) return 'just now';
    if ($diff < 3600) return intdiv($diff, 60) . ' min ago';
    if ($diff < 86400) return intdiv($diff, 3600) . ' hr ago';
    if ($diff < 604800) return intdiv($diff, 86400) . ' day' . (intdiv($diff, 86400) === 1 ? '' : 's') . ' ago';
    return date('d M Y', $ts);
}

function truncate(string $text, int $length = 90): string {
    return mb_strimwidth($text, 0, $length, '...');
}

/* ------------------------------------------------------------------
 * Schema introspection
 * ------------------------------------------------------------------
 * True when a column is present on a table.
 *
 * Used by the public pages to stay readable on an older install that
 * predates a column. A column added to the schema after the site went
 * live does NOT exist on the table that is already there unless the
 * dump was re-imported or the column was added manually. Rather than
 * have the Work page query a column the database does not have, which
 * would throw, be swallowed by the page's own try/catch and leave the
 * gallery mysteriously empty, the page asks first and builds its
 * query from the answer.
 *
 * The answer is cached per request, because a page never needs to ask
 * about the same table twice.
 * ------------------------------------------------------------------ */
function db_has_column(string $table, string $column): bool {
    static $known = [];
    $key = $table . '.' . $column;
    if (isset($known[$key])) {
        return $known[$key];
    }
    try {
        $st = db()->prepare(
            'SELECT 1 FROM information_schema.COLUMNS
             WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1'
        );
        $st->execute([$table, $column]);
        return $known[$key] = $st->fetchColumn() !== false;
    } catch (Throwable $e) {
        // Some shared hosts refuse information_schema outright. Answering
        // false keeps the page on the older, narrower query rather than
        // taking it down.
        return $known[$key] = false;
    }
}

/* ------------------------------------------------------------------
 * Project reference numbers  (RSI-2026-00001)
 * ------------------------------------------------------------------ */
function next_project_ref(PDO $pdo): string {
    $year = date('Y');
    $pdo->exec("SET @row := 0");
    $st = $pdo->prepare(
        "SELECT COALESCE(MAX(CAST(SUBSTRING_INDEX(ref_no,'-',-1) AS UNSIGNED)),0) + 1 AS n
         FROM projects WHERE ref_no LIKE :prefix"
    );
    $prefix = 'RSI-' . $year . '-';
    $st->execute([':prefix' => $prefix . '%']);
    $next = (int)$st->fetch()['n'];
    return $prefix . str_pad((string)$next, 5, '0', STR_PAD_LEFT);
}

function next_doc_no(PDO $pdo, string $table, string $column, string $prefix): string {
    $st = $pdo->prepare("SELECT COUNT(*) + 1 AS n FROM `" . $table . "` WHERE `" . $column . "` LIKE :pfx");
    $pfx = $prefix . '%';
    $st->execute([':pfx' => $pfx]);
    return $prefix . str_pad((string)(int)$st->fetch()['n'], 4, '0', STR_PAD_LEFT);
}

/* ------------------------------------------------------------------
 * Project deposit / first payment.
 *
 * The first payment is always three quarters (75%) of the original
 * project price:
 *   - the approved quotation total, or
 *   - the project budget when no quotation has been approved yet.
 *
 * Before a price exists (a brand-new request), the configured booking
 * amount is used, or 75% of the selected service's starting price.
 * ------------------------------------------------------------------ */
const DEPOSIT_DEFAULT = 1000000;
const FIRST_PAYMENT_PERCENT = 75;

function deposit_amount(): float {
    $v = (float)settings('project_deposit', (string)DEPOSIT_DEFAULT);
    return $v > 0 ? $v : DEPOSIT_DEFAULT;
}

/**
 * The first payment for a known original price (75% of it). Falls back
 * to the configured booking amount while the project has not been priced.
 */
function first_payment_amount(?float $originalPrice): float {
    if ($originalPrice !== null && $originalPrice > 0) {
        return round($originalPrice * (FIRST_PAYMENT_PERCENT / 100), 2);
    }
    return deposit_amount();
}

/**
 * Resolve the original price for a project: the latest accepted
 * quotation, then any quotation, then the project budget.
 */
function project_original_price(PDO $pdo, int $projectId): ?float {
    $st = $pdo->prepare("SELECT total FROM quotations WHERE project_id = ? AND status = 'accepted' ORDER BY id DESC LIMIT 1");
    $st->execute([$projectId]);
    $total = $st->fetchColumn();
    if ($total !== false && (float)$total > 0) {
        return (float)$total;
    }

    $st = $pdo->prepare('SELECT total FROM quotations WHERE project_id = ? ORDER BY id DESC LIMIT 1');
    $st->execute([$projectId]);
    $total = $st->fetchColumn();
    if ($total !== false && (float)$total > 0) {
        return (float)$total;
    }

    $st = $pdo->prepare('SELECT budget FROM projects WHERE id = ?');
    $st->execute([$projectId]);
    $budget = $st->fetchColumn();
    if ($budget !== false && (float)$budget > 0) {
        return (float)$budget;
    }

    return null;
}

/**
 * Create or re-price a project's deposit invoice so the first payment is
 * 75% of the original price. Invoices that already have a payment
 * (pending or confirmed) are never changed, so submitted receipts stay
 * valid. Returns the deposit invoice id, or null when no price exists.
 */
function sync_first_payment_invoice(PDO $pdo, int $projectId, int $clientId, ?float $originalPrice = null, string $label = ''): ?int {
    $price = ($originalPrice !== null && $originalPrice > 0)
        ? $originalPrice
        : project_original_price($pdo, $projectId);

    if ($price === null || $price <= 0) {
        return null;
    }

    $target = first_payment_amount($price);
    $existing = deposit_invoice_for($pdo, $projectId);

    if ($existing === null) {
        return issue_deposit_invoice($pdo, $projectId, $clientId, $target, $label);
    }

    $invId = (int)$existing['id'];

    // Never rewrite a closed invoice.
    if (in_array((string)$existing['status'], ['paid', 'cancelled'], true)) {
        return $invId;
    }

    // The invoice total must always cover money already received or
    // promised, so a booking deposit submitted at checkout is never lost.
    $pst = $pdo->prepare("SELECT COALESCE(SUM(amount), 0) FROM payments WHERE invoice_id = ? AND status = 'pending'");
    $pst->execute([$invId]);
    $pending = (float)$pst->fetchColumn();
    $paid = (float)$existing['amount_paid'];
    $target = max($target, $paid + $pending);

    if (abs((float)$existing['total'] - $target) < 0.01) {
        return $invId;
    }

    $due = max(1, (int)settings('invoices_due_days', '14'));
    $note = 'First payment, ' . FIRST_PAYMENT_PERCENT . '% of the project price'
        . ($label !== '' ? ' (approx. ' . trim($label) . ')' : '') . '. The balance is due on delivery.';
    $status = $paid >= $target ? 'paid' : ($paid > 0 ? 'partially_paid' : 'sent');

    $pdo->prepare(
        "UPDATE invoices
            SET subtotal = ?, total = ?, due_date = DATE_ADD(CURDATE(), INTERVAL ? DAY), notes = ?, status = ?
          WHERE id = ?"
    )->execute([$target, $target, $due, $note, $status, $invId]);

    $pdo->prepare('DELETE FROM invoice_items WHERE invoice_id = ?')->execute([$invId]);
    $pdo->prepare('INSERT INTO invoice_items (invoice_id, description, quantity, unit_price) VALUES (?,?,1,?)')
        ->execute([$invId, 'First payment (' . FIRST_PAYMENT_PERCENT . '%), ' . ($label !== '' ? trim($label) : 'project price'), $target]);

    audit('first_payment_priced', 'invoices', $invId, 'First payment set to ' . money($target, settings('currency')) . ' (approx. ' . FIRST_PAYMENT_PERCENT . '% of ' . money($price, settings('currency')) . ')');

    return $invId;
}

/**
 * Creates the project-registration deposit invoice (marked is_deposit)
 * plus its single line item. Returns the new invoice id.
 * Must be called inside a transaction.
 */
function issue_deposit_invoice(PDO $pdo, int $projectId, int $clientId, float $amount, string $label = ''): int {
    if ($amount <= 0) {
        throw new InvalidArgumentException('Deposit amount must be greater than zero.');
    }
    $due   = max(1, (int)settings('invoices_due_days', '14'));
    $no    = next_doc_no($pdo, 'invoices', 'invoice_no', 'INV-' . date('Y') . '-');
    $desc  = trim($label) !== '' ? 'Project registration & deposit, ' . trim($label) : 'Project registration & initial deposit';
    $ins = $pdo->prepare(
        "INSERT INTO invoices (invoice_no, project_id, client_id, due_date, subtotal, discount, tax_percent, total, amount_paid, status, is_deposit, notes)
         VALUES (?,?,?,DATE_ADD(CURDATE(), INTERVAL ? DAY),?,0,0,?,0,'sent',1,?)"
    );
    $ins->execute([$no, $projectId, $clientId, $due, $amount, $amount, 'Project deposit. Secures your project and begins the review.']);
    $invId = (int)$pdo->lastInsertId();
    $pdo->prepare('INSERT INTO invoice_items (invoice_id, description, quantity, unit_price) VALUES (?,?,1,?)')
        ->execute([$invId, $desc, $amount]);
    return $invId;
}

/** Returns the deposit invoice for a project, or null if none exists. */
function deposit_invoice_for(PDO $pdo, int $projectId): ?array {
    $st = $pdo->prepare('SELECT * FROM invoices WHERE project_id = ? AND is_deposit = 1 ORDER BY id DESC LIMIT 1');
    $st->execute([$projectId]);
    $inv = $st->fetch();
    return $inv ?: null;
}

/** True when the project's deposit has been fully paid. */
function deposit_paid(PDO $pdo, int $projectId): bool {
    $inv = deposit_invoice_for($pdo, $projectId);
    return $inv === null || (float)$inv['amount_paid'] >= (float)$inv['total'];
}

/** Deposit-orientated message shown to the client while unpaid. */
function deposit_balance(PDO $pdo, int $projectId): float {
    $inv = deposit_invoice_for($pdo, $projectId);
    if ($inv === null) return 0.0;
    return max(0.0, (float)$inv['total'] - (float)$inv['amount_paid']);
}

/* ------------------------------------------------------------------
 * Project status
 * ------------------------------------------------------------------ */
function project_statuses(): array {
    return ['NEW', 'REVIEWING', 'QUOTATION', 'APPROVED', 'IN_PROGRESS', 'WAITING_FOR_CLIENT', 'TESTING', 'COMPLETED', 'CANCELLED'];
}

function project_priority_labels(): array {
    return ['low' => 'Low', 'normal' => 'Normal', 'high' => 'High', 'urgent' => 'Urgent'];
}

function status_badge(string $status): string {
    $class = [
        'NEW' => 'blue', 'REVIEWING' => 'sky', 'QUOTATION' => 'violet',
        'APPROVED' => 'cyan', 'IN_PROGRESS' => 'blue', 'WAITING_FOR_CLIENT' => 'amber',
        'TESTING' => 'violet', 'COMPLETED' => 'green', 'CANCELLED' => 'red',
        'TODO' => 'gray', 'REVIEW' => 'violet',
        'draft' => 'gray', 'sent' => 'blue', 'accepted' => 'green', 'rejected' => 'red', 'expired' => 'amber', 'cancelled' => 'red',
        'paid' => 'green', 'partially_paid' => 'amber', 'overdue' => 'red',
        'active' => 'green', 'inactive' => 'red',
        'read' => 'gray', 'unread' => 'blue',
    ];
    $label = ucwords(str_replace('_', ' ', strtolower((string)$status)));
    return '<span class="badge ' . ($class[$status] ?? 'gray') . '">' . e($label) . '</span>';
}

function priority_badge(string $priority): string {
    $map = ['low' => 'gray', 'normal' => 'sky', 'medium' => 'sky', 'high' => 'amber', 'urgent' => 'red'];
    return '<span class="badge ' . ($map[$priority] ?? 'gray') . '">' . e(ucfirst($priority)) . '</span>';
}

/* ------------------------------------------------------------------
 * Notifications
 * ------------------------------------------------------------------ */
function notify(int $userId, string $title, string $message, string $type = 'info', ?int $projectId = null): void {
    db()->prepare(
        'INSERT INTO notifications (user_id, title, message, type, related_project_id) VALUES (?,?,?,?,?)'
    )->execute([$userId, $title, $message, $type, $projectId]);
}

function notify_staff(string $title, string $message, string $type = 'info', ?int $projectId = null): void {
    try {
        $rows = db()->query("SELECT id FROM users WHERE role IN ('admin','staff') AND active = 1")->fetchAll();
        $st = db()->prepare('INSERT INTO notifications (user_id, title, message, type, related_project_id) VALUES (?,?,?,?,?)');
        foreach ($rows as $r) {
            $st->execute([(int)$r['id'], $title, $message, $type, $projectId]);
        }
    } catch (Throwable $e) {
        log_error('notify_staff: ' . $e->getMessage());
    }
}

function unread_notifications(?int $userId = null): int {
    $uid = $userId ?? (int)(current_user()['id'] ?? 0);
    if (!$uid) return 0;
    $st = db()->prepare('SELECT COUNT(*) c FROM notifications WHERE user_id = ? AND is_read = 0');
    $st->execute([$uid]);
    return (int)$st->fetch()['c'];
}

/* ------------------------------------------------------------------
 * Audit log
 * ------------------------------------------------------------------ */
function audit(string $action, ?string $entityType = null, ?int $entityId = null, ?string $details = null): void {
    try {
        db()->prepare(
            'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, ip_address) VALUES (?,?,?,?,?,?)'
        )->execute([
            (int)(current_user()['id'] ?? 0) ?: null,
            $action,
            $entityType,
            $entityId,
            $details,
            $_SERVER['REMOTE_ADDR'] ?? null,
        ]);
    } catch (Throwable $e) {
        log_error('audit() failed: ' . $e->getMessage());
    }
}

/* ------------------------------------------------------------------
 * Secure file uploads
 * ------------------------------------------------------------------ */
const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'png', 'jpg', 'jpeg', 'gif', 'webp', 'zip'];
const ALLOWED_MIME_GROUPS = [
    'pdf'  => ['application/pdf'],
    'doc'  => ['application/msword'],
    'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    'xls'  => ['application/vnd.ms-excel'],
    'xlsx' => ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    'ppt'  => ['application/vnd.ms-powerpoint'],
    'pptx' => ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
    'txt'  => ['text/plain'],
    'csv'  => ['text/csv', 'text/plain', 'application/csv', 'application/vnd.ms-excel'],
    'png'  => ['image/png'],
    'jpg'  => ['image/jpeg'],
    'jpeg' => ['image/jpeg'],
    'gif'  => ['image/gif'],
    'webp' => ['image/webp'],
    'zip'  => ['application/zip', 'application/x-zip-compressed'],
];

function upload_file(array $file): array {
    // Returns ['ok' => bool, 'error' => string, 'path' => rel, 'name' => original, 'stored' => stored, 'mime' => string, 'size' => int]
    if ($file['error'] === UPLOAD_ERR_NO_FILE) {
        return ['ok' => false, 'error' => 'No file selected.'];
    }
    if ($file['error'] !== UPLOAD_ERR_OK) {
        return ['ok' => false, 'error' => 'The file could not be uploaded (error code ' . $file['error'] . ').'];
    }
    if ((int)$file['size'] > MAX_UPLOAD_BYTES) {
        return ['ok' => false, 'error' => 'File is too large. Maximum allowed is ' . (MAX_UPLOAD_BYTES / 1048576) . ' MB.'];
    }
    if ((int)$file['size'] === 0) {
        return ['ok' => false, 'error' => 'The file is empty.'];
    }

    $original = basename((string)$file['name']);
    $ext = strtolower(pathinfo($original, PATHINFO_EXTENSION));
    if ($original === '' || $ext === '' || !in_array($ext, ALLOWED_EXTENSIONS, true)) {
        return ['ok' => false, 'error' => 'File type not allowed. Allowed: ' . implode(', ', ALLOWED_EXTENSIONS) . '.'];
    }

    $mime = '';
    if (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $detected = $finfo ? finfo_file($finfo, $file['tmp_name']) : '';
        if ($finfo) finfo_close($finfo);
        if ($detected) $mime = $detected;
    }

    $allowedMimes = ALLOWED_MIME_GROUPS[$ext] ?? [];
    if ($mime !== '' && $allowedMimes && !in_array($mime, $allowedMimes, true)) {
        return ['ok' => false, 'error' => 'File content does not match its extension.'];
    }

    // Prevent script/file uploads regardless of extension.
    $blocked = ['php', 'php3', 'php4', 'php5', 'phtml', 'phar', 'cgi', 'pl', 'py', 'asp', 'aspx', 'jsp', 'sh', 'htaccess'];
    if (in_array($ext, $blocked, true)) {
        return ['ok' => false, 'error' => 'This file type is not allowed for security reasons.'];
    }

    $year = date('Y');
    $subdir = 'files/' . $year;
    $dir = UPLOAD_DIR . $subdir;
    if (!is_dir($dir) && !mkdir($dir, 0775, true)) {
        return ['ok' => false, 'error' => 'Could not create the upload directory.'];
    }

    $stored = bin2hex(random_bytes(16)) . '.' . $ext;
    if (!move_uploaded_file($file['tmp_name'], $dir . '/' . $stored)) {
        return ['ok' => false, 'error' => 'The file could not be stored. Please try again.'];
    }

    return [
        'ok'      => true,
        'error'   => '',
        'path'    => $subdir . '/' . $stored,
        'name'    => $original,
        'stored'  => $stored,
        'mime'    => $mime ?: 'application/octet-stream',
        'size'    => (int)$file['size'],
    ];
}

/**
 * Validates an uploaded image, crops it (avatars) or fits it (branding),
 * and stores the result as a PNG under uploads/<subdir>/<year>/.
 * Falls back to storing the validated original when GD is unavailable.
 */
function upload_image(array $file, string $subdir = 'avatars', int $max = 512, bool $square = true): array
{
    $fail = static fn(string $message): array => [
        'ok' => false, 'error' => $message, 'path' => '', 'url' => '', 'mime' => '', 'size' => 0,
    ];

    if (!isset($file['error']) || is_array($file['error'])) {
        return $fail('No image was selected.');
    }
    if ((int)$file['error'] === UPLOAD_ERR_NO_FILE) {
        return $fail('No image was selected.');
    }
    if ((int)$file['error'] !== UPLOAD_ERR_OK) {
        return $fail('The image could not be uploaded (error code ' . (int)$file['error'] . ').');
    }
    if ((int)$file['size'] <= 0) {
        return $fail('The image file is empty.');
    }
    if ((int)$file['size'] > MAX_UPLOAD_BYTES) {
        return $fail('Image is too large. Maximum allowed is ' . (MAX_UPLOAD_BYTES / 1048576) . ' MB.');
    }

    $info = @getimagesize((string)$file['tmp_name']);
    if ($info === false || (int)$info[0] < 1 || (int)$info[1] < 1) {
        return $fail('That file is not a valid image. Use PNG, JPG, GIF or WebP.');
    }
    $width = (int)$info[0];
    $height = (int)$info[1];
    $type = (int)$info[2];

    $types = [
        IMAGETYPE_JPEG => ['jpg', 'image/jpeg', 'imagecreatefromjpeg'],
        IMAGETYPE_PNG  => ['png', 'image/png', 'imagecreatefrompng'],
        IMAGETYPE_GIF  => ['gif', 'image/gif', 'imagecreatefromgif'],
        IMAGETYPE_WEBP => ['webp', 'image/webp', 'imagecreatefromwebp'],
    ];
    if (!isset($types[$type])) {
        return $fail('That image type is not supported. Use PNG, JPG, GIF or WebP.');
    }

    $safeSubdir = preg_replace('/[^a-z0-9_-]/i', '', $subdir);
    if ($safeSubdir === '') {
        $safeSubdir = 'avatars';
    }
    $year = date('Y');
    $dir = UPLOAD_DIR . $safeSubdir . '/' . $year;
    if (!is_dir($dir) && !mkdir($dir, 0775, true) && !is_dir($dir)) {
        return $fail('Could not create the upload directory.');
    }

    $canProcess = function_exists('imagecreatetruecolor')
        && function_exists('imagecopyresampled')
        && function_exists($types[$type][2]);
    $ext = $canProcess ? 'png' : $types[$type][0];
    $mime = $canProcess ? 'image/png' : $types[$type][1];

    $stored = bin2hex(random_bytes(16)) . '.' . $ext;
    $dest = $dir . '/' . $stored;
    $processed = false;

    if ($canProcess) {
        $src = @$types[$type][2]((string)$file['tmp_name']);
        if ($src !== false && $src !== null) {
            if ($square) {
                $side = min($width, $height);
                $sourceX = (int)(($width - $side) / 2);
                $sourceY = (int)(($height - $side) / 2);
                $outSize = max(16, min($max, $side));
                $dst = imagecreatetruecolor($outSize, $outSize);
                imagealphablending($dst, false);
                imagesavealpha($dst, true);
                imagefilledrectangle($dst, 0, 0, $outSize, $outSize, imagecolorallocatealpha($dst, 0, 0, 0, 127));
                $processed = imagecopyresampled($dst, $src, 0, 0, $sourceX, $sourceY, $outSize, $outSize, $side, $side);
            } else {
                $scale = min(1, $max / max($width, $height));
                $outW = max(1, (int)round($width * $scale));
                $outH = max(1, (int)round($height * $scale));
                $dst = imagecreatetruecolor($outW, $outH);
                imagealphablending($dst, false);
                imagesavealpha($dst, true);
                imagefilledrectangle($dst, 0, 0, $outW, $outH, imagecolorallocatealpha($dst, 0, 0, 0, 127));
                $processed = imagecopyresampled($dst, $src, 0, 0, 0, 0, $outW, $outH, $width, $height);
            }
            if ($processed) {
                $processed = imagepng($dst, $dest, 7);
            }
            imagedestroy($dst);
            imagedestroy($src);
        }
    }

    if (!$processed) {
        // Processing failed (or GD is unavailable): keep the validated
        // original bytes, but make sure the extension/mime still match.
        if ($ext === 'png' && $types[$type][0] !== 'png') {
            @unlink($dest);
            $ext = $types[$type][0];
            $mime = $types[$type][1];
            $stored = preg_replace('/\.png$/', '', $stored) . '.' . $ext;
            $dest = $dir . '/' . $stored;
        }
        if (!move_uploaded_file((string)$file['tmp_name'], $dest)) {
            return $fail('The image could not be stored. Please try again.');
        }
    }

    $rel = $safeSubdir . '/' . $year . '/' . $stored;
    return [
        'ok'    => true,
        'error' => '',
        'path'  => $rel,
        'url'   => app_url('uploads/' . $rel),
        'mime'  => $mime,
        'size'  => (int)(@filesize($dest) ?: 0),
    ];
}

/** Remove a previously stored avatar or branding image, never anything outside uploads/. */
function delete_upload(?string $rel): void
{
    $rel = str_replace('\\', '/', trim((string)$rel));
    if ($rel === '' || str_contains($rel, '..') || !preg_match('#^(avatars|branding)/#', $rel)) {
        return;
    }
    $root = realpath(UPLOAD_DIR);
    $abs = realpath(UPLOAD_DIR . $rel);
    if ($root === false || $abs === false || !str_starts_with($abs, $root)) {
        return;
    }
    if (is_file($abs)) {
        @unlink($abs);
    }
}

/** Public URL for a stored avatar path, or '' when the user has no photo. */
function avatar_url(?string $path): string
{
    $path = str_replace('\\', '/', trim((string)$path));
    if ($path === '') {
        return '';
    }
    if (preg_match('#^https?://#i', $path)) {
        return $path;
    }
    return app_url('uploads/' . ltrim($path, '/'));
}

/**
 * Brand logo URL, settings-driven with the shipped asset as fallback.
 * Variants: new (mark) / real (full company mark); dark for dark surfaces.
 */
function logo_url(string $variant = 'new', bool $dark = false): string
{
    $variant = $variant === 'real' ? 'real' : 'new';
    $key = $variant === 'real'
        ? ($dark ? 'logo_real_dark' : 'logo_real')
        : ($dark ? 'logo_mark_dark' : 'logo_mark');
    $custom = trim(settings($key, ''));
    $basePath = rsi_base_path();
    if ($custom !== '') {
        if (preg_match('#^https?://#i', $custom)) {
            return $custom;
        }
        return $basePath . '/uploads/' . ltrim(str_replace('\\', '/', $custom), '/');
    }
    $file = $variant === 'real'
        ? ($dark ? 'rsi-logo-white.png' : 'rsi-logo.png')
        : ($dark ? 'rsi-mark-white.png' : 'rsi-mark.png');
    return $basePath . '/assets/img/' . $file;
}

/** Keep the file size formatting next to the upload helpers. */
function pretty_size(int $bytes): string {
    if ($bytes >= 1048576) return number_format($bytes / 1048576, 1) . ' MB';
    if ($bytes >= 1024) return number_format($bytes / 1024, 0) . ' KB';
    return $bytes . ' B';
}

function user_can_access_project(array $project): bool {
    $role = user_role();
    if (in_array($role, ['admin', 'staff'], true)) return true;
    return (int)$project['client_id'] === (int)(current_user()['id'] ?? 0);
}

/* ------------------------------------------------------------------
 * Pagination helper
 * ------------------------------------------------------------------ */
function paginate(int $total, int $perPage, int $page): array {
    $totalPages = max(1, (int)ceil($total / max(1, $perPage)));
    $page = max(1, min($totalPages, $page));
    $offset = ($page - 1) * $perPage;
    return ['totalPages' => $totalPages, 'page' => $page, 'offset' => $offset];
}

function pagination_links(int $totalPages, int $page, string $baseQuery): void {
    if ($totalPages <= 1) return;
    $sep = $baseQuery === '' ? '?' : '&';
    echo '<nav class="pagination" aria-label="Pagination">';
    for ($i = 1; $i <= $totalPages; $i++) {
        $cls = $i === $page ? 'page-link current' : 'page-link';
        echo '<a class="' . $cls . '" href="' . e($baseQuery . $sep . 'page=' . $i) . '">' . $i . '</a>';
    }
    echo '</nav>';
}

/* ------------------------------------------------------------------
 * Project lifecycle milestones (shared by client & admin views)
 * ------------------------------------------------------------------ */
function project_milestones(): array {
    return [
        'Request Submitted',
        'Requirement Review',
        'Quotation',
        'Approval',
        'Development',
        'Testing',
        'Delivery',
    ];
}

function milestone_index(string $status): int {
    $map = [
        'NEW' => 0, 'REVIEWING' => 1, 'QUOTATION' => 2, 'APPROVED' => 3,
        'IN_PROGRESS' => 4, 'WAITING_FOR_CLIENT' => 4,
        'TESTING' => 5, 'COMPLETED' => 6, 'CANCELLED' => -1,
    ];
    return $map[$status] ?? 0;
}

function render_milestones(string $status): void {
    $steps = project_milestones();
    $idx = milestone_index($status);
    echo '<div class="timeline">';
    foreach ($steps as $i => $label) {
        $cls = $idx < 0 ? '' : ($i < $idx ? 'done' : ($i === $idx ? 'current' : ''));
        echo '<div class="tl-item ' . $cls . '"><b>' . e($label) . '</b><span>' . ($i === $idx ? 'Current stage' : '') . '</span></div>';
    }
    echo '</div>';
}

/* ------------------------------------------------------------------
 * Icons (inline SVG, stroke based)
 * ------------------------------------------------------------------ */
function icon(string $name, string $class = ''): string {
    $paths = [
        'globe'     => '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z"/>',
        'cpu'       => '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3M10 10h4v4h-4z"/>',
        'cart'      => '<circle cx="9" cy="20" r="1.6"/><circle cx="17" cy="20" r="1.6"/><path d="M2.5 3h2l2.6 12.4a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.6L20.5 7H6"/>',
        'code-s'    => '<path d="M8.5 7 4 12l4.5 5M15.5 7 20 12l-4.5 5M13 4l-2 16"/>',
        'palette'   => '<circle cx="13.5" cy="6.5" r=".9"/><circle cx="17.5" cy="10" r=".9"/><circle cx="8.5" cy="7.5" r=".9"/><circle cx="6" cy="12" r=".9"/><path d="M12 2a10 10 0 0 0 0 20c1.5 0 2-1 2-2 0-1.5-1.5-2-1.5-3.5S15 13 16.5 13H18a4 4 0 0 0 4-4A10 10 0 0 0 12 2z"/>',
        'shield'    => '<path d="M12 2 4 5v6c0 5 3.4 9 8 11 4.6-2 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>',
        'layers'    => '<path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
        'dashboard' => '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
        'folder'    => '<path d="M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
        'plus'      => '<path d="M12 5v14M5 12h14"/>',
        'chat'      => '<path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 0 1-1-4 8 8 0 0 1 16 0z"/><path d="M8 10h8M8 13h5"/>',
        'bell'      => '<path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6z"/><path d="M10 19a2 2 0 0 0 4 0"/>',
        'user'      => '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
        'users'     => '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5 6.5-5s6.5 1.5 6.5 5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M17.5 15.4c2 .7 4 2 4 4.6"/>',
        'file'      => '<path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v4h4M8 12h8M8 16h6"/>',
        'doc'       => '<path d="M6 2h8l4 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z"/><path d="M14 2v4h4M8 12h8M8 16h8"/>',
        'money'     => '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
        'settings'  => '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5a7 7 0 0 0 0 2.4l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.06-.4.1-.8.1-1.2z"/>',
        'list'      => '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
        'clock'     => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        'check'     => '<path d="m4 12 5 5L20 6"/>',
        'x'         => '<path d="M6 6l12 12M18 6 6 18"/>',
        'search'    => '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
        'phone'     => '<path d="M4 4h4l2 5-2.5 1.5a12 12 0 0 0 6 6L15 14l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 2 6a2 2 0 0 1 2-2z"/>',
        'mail'      => '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
        'pin'       => '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
        'star'      => '<path d="m12 3 2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6L3.3 9.4l6-.9z"/>',
        'rocket'    => '<path d="M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.8-1-.8-4.2-3-3zM14 4c3-1.5 6.5-1 6.5-1s.5 3.5-1 6.5L13 16l-5-5z"/><circle cx="14.5" cy="9.5" r="1.6"/>',
        'eye'       => '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        'lock'      => '<rect x="5" y="10.5" width="14" height="9" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/>',
        'logout'    => '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
        'arrow'     => '<path d="M5 12h14M13 6l6 6-6 6"/>',
        'arrow-l'   => '<path d="M19 12H5M11 6l-6 6 6 6"/>',
        'prev'      => '<path d="M15 5l-7 7 7 7"/>',
        'next'      => '<path d="M9 5l7 7-7 7"/>',
        'calendar'  => '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
        'flag'      => '<path d="M5 21V4M5 5h13l-2.5 4 2.5 4H5"/>',
        'truck'     => '<path d="M2 6h12v9H2zM14 9h4l3 3v3h-7z"/><circle cx="6.5" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/>',
        'chart'     => '<path d="M3 21h18M5 17v-5M10 17V7M15 17v-8M20 17v-3"/>',
        'menu'      => '<path d="M4 6h16M4 12h16M4 18h16"/>',
        'inbox'     => '<path d="M3 5h18v14H3z"/><path d="m3 12 6 3 3-4 3 4 6-3"/>',
        'grid'      => '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        'edit'      => '<path d="M4 20h4L19 9l-4-4L4 16zM13 6l4 4"/>',
        'trash'     => '<path d="M4 6h16M9 6V4h6v2M6 6l1 14h10l1-14M10 10v6M14 10v6"/>',
        'send'      => '<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>',
        'download'  => '<path d="M12 3v11M7 10l5 5 5-5M4 19h16"/>',
        'upload'    => '<path d="M12 16V5M7 10l5-5 5 5M4 19h16"/>',
        'close'     => '<path d="M6 6l12 12M18 6 6 18"/>',
        'mobile'    => '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/>',
        'receipt'   => '<path d="M5 3v18l2-1 2 1 2-1 2 1 2-1 2 1V3l-2 1-2-1-2 1-2-1-2 1z"/><path d="M8.5 9h7M8.5 13h7"/>',
        'gamepad'   => '<path d="M8 5h8a5 5 0 0 1 5 5 5.5 5.5 0 0 1-6 5.5L13.5 14h-3L9 15.5A5.5 5.5 0 0 1 3 10a5 5 0 0 1 5-5z"/><path d="M7 10v3M5.5 11.5h3M16 10.5h.01M18 12.5h.01"/>',
        'book'      => '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
        'link'      => '<path d="M9.1 14.9a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7-7l-1.6 1.6"/><path d="M14.9 9.1a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7 7l1.6-1.6"/>',
        'bot'       => '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 3v2M8.5 12h.01M15.5 12h.01M9 15h6"/>',
    ];
    $path = $paths[$name] ?? $paths['code-s'];
    $cls = $class !== '' ? ' class="' . e($class) . '"' : '';
    return '<svg' . $cls . ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' . $path . '</svg>';
}

/* ------------------------------------------------------------------
 * Simple email abstraction.
 * Returns false when SMTP mail is not configured, it never pretends
 * delivery works. Contact submissions are always stored in the DB.
 * ------------------------------------------------------------------ */
function rs_mail(string $to, string $subject, string $body): bool {
    $from = settings('company_email', '');
    if ($from === '' || (bool)ini_get('smtp_on') === false) {
        return false;
    }
    $headers = 'From: ' . $from . "\r\n" . 'Content-Type: text/plain; charset=UTF-8';
    return @mail($to, $subject, $body, $headers);
}

/* ------------------------------------------------------------------
 * Phone & WhatsApp helpers.
 * ------------------------------------------------------------------
 * Numbers reach us in every shape a Ugandan business types them:
 * "+256772514889", "256772514889", "0772514889", "0772 514 889".
 * wa.me and tel: both need the bare international digits, so every
 * number is normalised once, here.
 *
 * This used to be a plain preg_replace('/\D/'), which produced
 * "https://wa.me/0772514889" the moment anyone saved the WhatsApp
 * field in the local format they actually use. That link is dead:
 * WhatsApp wants the country code and no leading zero.
 * ------------------------------------------------------------------ */

/**
 * Digits only, in full international form with no '+' and no trunk zero.
 * Assumes Uganda (+256) when the country code is missing.
 */
function phone_digits(?string $num): string {
    $d = preg_replace('/\D+/', '', (string)$num);
    if ($d === '') {
        return '';
    }
    if (strpos($d, '256') === 0) {
        return $d;                                   // already +256
    }
    if ($d[0] === '0') {
        $d = substr($d, 1);                          // 0730... -> 730...
    }
    if (strlen($d) === 9) {
        return '256' . $d;                           // bare national number
    }
    return $d;                                      // unknown shape: pass through
}

/**
 * Groups a bare 9-digit national number the way it is written locally.
 * Mobiles (07X/01X) read 0730 314 979; landlines (020) read 020 312 3456.
 */
function phone_national_display(string $nat): string {
    if (strlen($nat) !== 9) {
        return $nat;
    }
    if (strpos($nat, '20') === 0) {
        return '0' . substr($nat, 0, 2) . ' ' . substr($nat, 2, 3) . ' ' . substr($nat, 5, 4);
    }
    return '0' . substr($nat, 0, 3) . ' ' . substr($nat, 3, 3) . ' ' . substr($nat, 6, 3);
}

/** Pretty local format for display: 0730 314 979. */
function phone_display(?string $num, string $fallback = ''): string {
    $d = phone_digits($num);
    if ($d === '') {
        return $fallback;
    }
    $nat = strpos($d, '256') === 0 ? substr($d, 3) : $d;
    return strlen($nat) === 9 ? phone_national_display($nat) : (string)$num;
}

/** International display form: +256 730 314 979. */
function phone_display_intl(?string $num, string $fallback = ''): string {
    $d = phone_digits($num);
    if ($d === '') {
        return $fallback;
    }
    $nat = strpos($d, '256') === 0 ? substr($d, 3) : $d;
    return strlen($nat) === 9 ? '+256 ' . substr(phone_national_display($nat), 1) : (string)$num;
}

/** href for a tap-to-call link, or '' when there is no usable number. */
function phone_tel(?string $num): string {
    $d = phone_digits($num);
    return $d === '' ? '' : 'tel:+' . $d;
}

/**
 * The number behind the WhatsApp button. Kept independent from the
 * payment numbers so WhatsApp, MTN and the call lines can differ.
 */
function whatsapp_number_raw(): string {
    foreach ([settings('company_whatsapp', ''), settings('payment_mtn_number', ''), settings('company_phone', '')] as $candidate) {
        $digits = phone_digits($candidate);
        if ($digits !== '') {
            return $digits;
        }
    }
    return '';
}

/** The number as a visitor should read it (local format). */
function whatsapp_number_display(): string {
    $digits = whatsapp_number_raw();
    return $digits === '' ? '' : phone_display($digits);
}

function whatsapp_url(string $text = ''): string {
    $num = whatsapp_number_raw();
    if ($num === '') {
        return '';
    }
    $url = 'https://wa.me/' . $num;
    if ($text !== '') {
        $url .= '?text=' . urlencode($text);
    }
    return $url;
}

function whatsapp_link(string $label, string $text = '', string $class = '', string $iconClass = ''): string {
    $url = whatsapp_url($text);
    if ($url === '') {
        return '';
    }
    $cls = $class !== '' ? ' class="' . e($class) . '"' : '';
    $ic = $iconClass !== '' ? ' icon="' . e($iconClass) . '"' : '';
    return '<a href="' . e($url) . '" target="_blank" rel="noopener"' . $cls . $ic . '>' . $label . '</a>';
}

// Legacy layout helpers are loaded by legacy PHP pages only; do not include on API/bootstrap requests.
if (!defined('RSI_LEGACY_LAYOUT_LOADED')) { define('RSI_LEGACY_LAYOUT_LOADED', true); }
