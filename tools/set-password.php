<?php
/**
 * Owner-only password recovery helper.
 *
 * Usage (CLI only):
 *   php tools/set-password.php <email> [--enable]
 *   RSI_NEW_PASSWORD=... php tools/set-password.php <email> [--enable]
 *
 * Prompts twice for the new password when RSI_NEW_PASSWORD is not set.
 * Never prints the password or hash, and never changes any other account.
 */

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/../config/config.php';

$args = array_slice($argv, 1);
$enable = in_array('--enable', $args, true);
$positional = array_values(array_filter($args, static fn(string $arg): bool => !str_starts_with($arg, '--')));
$email = strtolower(trim($positional[0] ?? ''));

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fwrite(STDERR, "Usage: php tools/set-password.php <email> [--enable]\n");
    exit(2);
}

try {
    $pdo = db();
    $stmt = $pdo->prepare('SELECT id, full_name, email, role, active FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        fwrite(STDERR, "No account found for {$email}.\n");
        exit(1);
    }

    $password = (string)(getenv('RSI_NEW_PASSWORD') ?: '');
    if ($password === '') {
        echo "New password for {$email}: ";
        $first = fgets(STDIN);
        echo "Confirm new password: ";
        $second = fgets(STDIN);
        $first = $first === false ? '' : rtrim($first, "\r\n");
        $second = $second === false ? '' : rtrim($second, "\r\n");
        if ($first !== $second) {
            fwrite(STDERR, "Passwords did not match. Nothing was changed.\n");
            exit(1);
        }
        $password = $first;
    }

    if (strlen($password) < 8) {
        fwrite(STDERR, "Password must be at least 8 characters. Nothing was changed.\n");
        exit(1);
    }

    $sql = 'UPDATE users SET password_hash = ?, failed_logins = 0, locked_until = NULL' . ($enable ? ', active = 1' : '') . ' WHERE id = ?';
    $pdo->beginTransaction();
    $pdo->prepare($sql)->execute([password_hash($password, PASSWORD_DEFAULT), (int)$user['id']]);
    try {
        $pdo->prepare(
            'INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details, ip_address) VALUES (?,?,?,?,?,?)'
        )->execute([null, 'password_reset_cli', 'users', (int)$user['id'], 'Password reset via owner CLI tool', 'cli']);
    } catch (Throwable $ignored) {
        // The password update is the primary operation; an unavailable audit table must not hide success.
    }
    $pdo->commit();

    echo "Password updated for {$user['email']} ({$user['role']}, id {$user['id']}).\n";
    if ((int)$user['active'] !== 1 && !$enable) {
        echo "Note: this account is inactive. Re-run with --enable to reactivate it.\n";
    }
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    fwrite(STDERR, 'Password update failed: ' . $e->getMessage() . "\n");
    exit(1);
}
