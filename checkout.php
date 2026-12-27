<?php
require __DIR__ . '/config/config.php';

$loggedIn = is_logged_in();
$user = $loggedIn ? current_user() : null;

// Already signed in but not a client (admin/staff)? Send them to their portal.
if ($loggedIn && !in_array((string)($user['role'] ?? ''), ['client'], true)) {
    redirect(app_url('admin/index.php'));
}

$pdo = db();
$currency = settings('currency');

$service = null;
$serviceId = (int)($_GET['service'] ?? 0);
if ($serviceId > 0) {
    $st = $pdo->prepare("SELECT * FROM services WHERE id = ? AND status = 'active' LIMIT 1");
    $st->execute([$serviceId]);
    $service = $st->fetch() ?: null;
}

// Return-path used when a guest signs in / registers to continue this checkout.
$backUrl = app_url('checkout.php' . ($serviceId > 0 ? '?service=' . $serviceId : ''));
$backPath = (string)parse_url($backUrl, PHP_URL_PATH);
$backQuery = (string)parse_url($backUrl, PHP_URL_QUERY);
$continueTarget = $backPath . ($backQuery !== '' ? '?' . $backQuery : '');
$loginUrl = app_url('login.php?redirect=' . urlencode($continueTarget));
$registerUrl = app_url('register.php?redirect=' . urlencode($continueTarget));

$deposit = deposit_amount();
if ($service && (float)($service['price_min'] ?? 0) > 0) {
    $deposit = first_payment_amount((float)$service['price_min']);
}
$errors = [];
$values = ['title' => '', 'description' => '', 'requirements' => '', 'method' => 'mtn_momo', 'reference' => ''];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();

    if (!$loggedIn) {
        redirect($loginUrl);
    }

    /* ---- Step 3: the client's own payment details ----
     * Rendered inline, on this same page, so the client is never sent
     * away to fill in a form and then hunt their way back to a
     * checkout they had half finished. */
    if ((string)($_POST['action'] ?? '') === 'billing_update') {
        [$errors, $clean] = billing_process_post($pdo, $user);

        if ($errors) {
            // Redraw against the branch they just chose, or the
            // business/individual fields flicker back to the old one.
            $posted = billing_post_fields($_POST);
            foreach (['payer_type', 'company', 'tax_id', 'national_id', 'country', 'city'] as $key) {
                if (array_key_exists($key, $posted)) {
                    $user[$key] = $posted[$key];
                }
            }
        } else {
            flash('success', 'Payment details saved. Complete your 75% first payment below.');
            redirect($backUrl);
        }
    }

    /* ---- Step 4: the deposit itself ----
     * billing_require_complete() is the gate. It is checked here on the
     * server and not merely hidden in the interface, because a form
     * field being absent is not a security control, anyone can post
     * to this endpoint directly. */
    if ((string)($_POST['action'] ?? '') === 'checkout_deposit') {
        billing_require_complete($user, $continueTarget);

        $values = [
            'title'        => trim($_POST['title'] ?? ''),
            'description'  => trim($_POST['description'] ?? ''),
            'requirements' => trim($_POST['requirements'] ?? ''),
            'method'       => $_POST['method'] ?? 'mtn_momo',
            'reference'    => trim($_POST['reference'] ?? ''),
        ];
        if (!in_array($values['method'], ['mtn_momo', 'bank', 'cash', 'other'], true)) {
            $values['method'] = 'mtn_momo';
        }

        if ($values['title'] === '' || mb_strlen($values['title']) > 190) {
            $errors[] = 'Please give your project a short title.';
        }
        if ($values['description'] === '' || mb_strlen($values['description']) > 10000) {
            $errors[] = 'Please briefly describe the work you need (max 10,000 characters).';
        }
        if ($serviceId > 0 && $service === null) {
            $errors[] = 'The chosen program is not available. Please pick another program.';
        }
        if (mb_strlen($values['reference']) > 120) {
            $errors[] = 'The transaction reference is too long.';
        }

        if ($errors) {
            set_errors($errors);
        } else {
            try {
                $pdo->beginTransaction();
                $ref = next_project_ref($pdo);
                $label = $service ? (string)$service['name'] : 'General software project';
                $ins = $pdo->prepare(
                    "INSERT INTO projects (ref_no, client_id, service_id, title, description, requirements, priority, status)
                     VALUES (?,?,?,?,?,?, 'normal', 'NEW')"
                );
                $ins->execute([
                    $ref,
                    (int)$user['id'],
                    $serviceId > 0 ? $serviceId : null,
                    $values['title'],
                    $values['description'],
                    $values['requirements'] !== '' ? $values['requirements'] : null,
                ]);
                $projectId = (int)$pdo->lastInsertId();

                $invoiceId = issue_deposit_invoice($pdo, $projectId, (int)$user['id'], $deposit, $label);
                $pdo->prepare(
                    "INSERT INTO payments (invoice_id, amount, method, reference, status, notes)
                     VALUES (?,?,?,?, 'pending', 'Project deposit, initiated by client')"
                )->execute([$invoiceId, $deposit, $values['method'], $values['reference'] !== '' ? $values['reference'] : null]);

                audit('project_started', 'project', $projectId, 'Client started ' . $label . ' (' . $ref . ') with deposit payment submitted');
                audit('payment_submitted', 'invoice', $invoiceId, 'Client submitted deposit of ' . $deposit . ' ' . $currency . ' for ' . $ref);
                notify((int)$user['id'], 'Project started', 'Your project ' . $ref . ' has been created and your deposit payment is in review. We will confirm it shortly.', 'project', $projectId);
                notify_staff('New project + deposit', $user['full_name'] . ' started "' . $values['title'] . '" (' . $ref . ') and submitted a deposit of ' . money($deposit, $currency) . '.', 'project', $projectId);

                $pdo->commit();
                flash('success', 'Project ' . $ref . ' created. Your 75% first payment has been submitted for confirmation, and we will start as soon as it is verified.');
                clear_old();
                redirect(app_url('client/project.php?id=' . $projectId . '&tab=invoice'));
            } catch (Throwable $e) {
                $pdo->rollBack();
                log_error('checkout: ' . $e->getMessage());
                set_errors(['We could not complete your checkout right now. Please try again shortly.']);
            }
        }
        keep_old(array_keys($values));
    }
}

public_head([
    'title'     => 'Start Your Project | Reagansoft Innovation Limited',
    'desc'      => 'Choose a program, start with 75% of the quoted price and get your software built by Reagansoft Innovation Limited in Jinja, Uganda.',
    'active'    => 'checkout',
    'robots'    => false,
]);
?>
<section class="page-hero checkout-hero pi-grid">
  <div class="container">
    <div class="pi-copy">
      <span class="eyebrow">Checkout · <?= e($service['name'] ?? 'Your project') ?></span>
      <h1>Start your project with 75% of the quoted price.</h1>
      <p class="lead">Your first payment is <strong style="color:var(--navy)">75% of the real project price</strong>, credited in full against your written quotation. For <?= e($service['name'] ?? 'your project') ?> that starts at <strong style="color:var(--navy)"><?= money($deposit, $currency) ?></strong>. The remaining 25% is due only after you approve the quoted scope.</p>
    </div>
    <?= page_image('assets/img/system-intergration-and-payment.jpg', 6, 'First payment credited against your written quotation'); ?>
  </div>
</section>

<section class="section">
  <div class="container">

    <?php $detailsDone = $loggedIn && billing_complete($user); ?>
    <div class="checkout-steps" aria-label="Checkout progress">
      <div class="cs-step done"><span class="cs-dot"><?= icon('check') ?></span><div><b>Program chosen</b><small><?= e($service['name'] ?? 'Your project') ?></small></div></div>
      <div class="cs-line"></div>
      <?php if ($loggedIn): ?>
        <div class="cs-step done"><span class="cs-dot"><?= icon('check') ?></span><div><b>Account ready</b><small><?= e(mb_substr($user['full_name'], 0, 20)) ?></small></div></div>
        <div class="cs-line"></div>
        <?php if ($detailsDone): ?>
          <div class="cs-step done"><span class="cs-dot"><?= icon('check') ?></span><div><b>Your details</b><small>Ready to pay</small></div></div>
          <div class="cs-line"></div>
          <div class="cs-step current"><span class="cs-dot"><?= icon('money') ?></span><div><b>Pay 75% first payment</b><small><?= money($deposit, $currency) ?></small></div></div>
        <?php else: ?>
          <div class="cs-step current"><span class="cs-dot"><?= icon('user') ?></span><div><b>Your details</b><small>Needed before you can pay</small></div></div>
          <div class="cs-line"></div>
          <div class="cs-step next"><span class="cs-dot"><?= icon('money') ?></span><div><b>Pay 75% first payment</b><small><?= money($deposit, $currency) ?></small></div></div>
        <?php endif; ?>
      <?php else: ?>
        <div class="cs-step current"><span class="cs-dot"><?= icon('user') ?></span><div><b>Sign in / register</b><small>Create a free client account</small></div></div>
        <div class="cs-line"></div>
        <div class="cs-step next"><span class="cs-dot"><?= icon('name') ?></span><div><b>Your details</b><small>Who is paying</small></div></div>
        <div class="cs-line"></div>
        <div class="cs-step next"><span class="cs-dot"><?= icon('money') ?></span><div><b>Pay 75% first payment</b><small><?= money($deposit, $currency) ?></small></div></div>
      <?php endif; ?>
    </div>

    <?php render_alerts(); ?>

    <div class="checkout-grid">
      <div class="checkout-col">

        <?php if ($service): $features = array_filter(array_map('trim', preg_split('/\r?\n/', (string)$service['features']))); ?>
          <section class="program-card">
            <div class="pc-head">
              <span class="svc-icon"><?= icon($service['icon']) ?></span>
              <div>
                <h3><?= e($service['name']) ?></h3>
                <?php $srvNote = trim((string)$service['price_note']); ?>
                <?php if ($srvNote !== ''): ?><p class="pc-note"><?= e($srvNote) ?></p><?php endif; ?>
              </div>
            </div>
            <p class="pc-desc"><?= e(truncate($service['description'], 220)) ?></p>
            <div class="pc-meta">
              <span><?= icon('money') ?> <?= e(service_price_display($service, $currency)) ?></span>
              <?php if ($service['delivery_days']): ?>
                <span><?= icon('clock') ?> <?= (int)$service['delivery_days'] ?>+ day<?= (int)$service['delivery_days'] === 1 ? '' : 's' ?></span>
              <?php endif; ?>
            </div>
            <?php if ($features): ?>
              <ul class="feature-list pc-features">
                <?php foreach (array_slice($features, 0, 5) as $f): ?><li><span class="fcheck"><?= icon('check') ?></span><?= e($f) ?></li><?php endforeach; ?>
              </ul>
            <?php endif; ?>
          </section>
        <?php else: ?>
          <section class="program-card">
            <div class="pc-head">
              <span class="svc-icon"><?= icon('code-s') ?></span>
              <div>
                <h3>Custom software project</h3>
                <p class="pc-note">Tell us what you want to build</p>
              </div>
            </div>
            <p class="pc-desc">Start a general software project. After your 75% first payment you will be guided through the requirements so our team can prepare an accurate quotation.</p>
          </section>
        <?php endif; ?>

        <section class="deposit-box">
          <div class="db-amount">
            <span class="db-label">First payment <small>(75% of the quoted price, credited to your quote)</small></span>
            <strong data-deposit="<?= (float)$deposit ?>"><?= money($deposit, $currency) ?></strong>
          </div>
          <p class="db-note"><?= icon('lock') ?> This is not an extra cost. It is 75% of the real project price and is applied in full. The remaining 25% is fixed in a written quotation you approve before development begins.</p>
        </section>

        <?php $payHtml = payment_instructions_html(); ?>
        <?php if ($payHtml !== ''): ?>
          <section class="panel pay-panel">
            <div class="panel-head"><h3><?= icon('money') ?> How to pay your first payment</h3></div>
            <?= $payHtml ?>
            <p class="small muted mb-0">After sending the amount, come back and complete the form with your transaction reference so our team can confirm it quickly.</p>
          </section>
        <?php endif; ?>

      </div>

      <div class="checkout-col">
        <?php if (!$loggedIn): ?>
          <section class="panel checkout-auth">
            <div class="panel-head"><h3><?= icon('user') ?> One more step: sign in</h3></div>
            <p>You chose <strong><?= e($service['name'] ?? 'a custom software project') ?></strong>. To submit your 75% first payment and start your project, sign back in or create a free client account, it only takes a minute.</p>
            <a class="btn btn-primary btn-block" href="<?= e($loginUrl) ?>"><?= icon('lock') ?> Sign in &amp; continue</a>
            <a class="btn btn-outline btn-block" href="<?= e($registerUrl) ?>"><?= icon('plus') ?> Create a client account</a>
            <p class="small muted center mt-2 mb-0">You will land back on this exact step, ready to pay your <strong><?= money($deposit, $currency) ?></strong> first payment.</p>
          </section>
        <?php elseif (!$detailsDone): ?>
        <section class="panel checkout-form billing-step-panel">
          <div class="panel-head"><h3><?= icon('name') ?> Step 3, confirm your payment details</h3></div>
          <p class="small muted">We cannot take your first payment until we know who is paying. This takes about a minute, it is asked once, and you will come straight back here to finish payment.</p>
          <?php
          billing_form_html(
              $user,
              $errors,
              'Save and continue to my first payment',
              $continueTarget
          );
          ?>
        </section>
        <?php else: ?>
        <section class="panel checkout-form">
          <div class="panel-head"><h3><?= icon('send') ?> Step 4, submit 75% first payment &amp; start</h3></div>
          <?php billing_summary_html($user); ?>
          <form method="post" novalidate>
            <?= csrf_field() ?>
            <input type="hidden" name="action" value="checkout_deposit">
            <div class="field"><label for="cs_title">Project title <span class="req">*</span></label><input class="input" id="cs_title" name="title" maxlength="190" required placeholder="e.g. Company website, school system, online store" value="<?= old('title', $values['title']) ?>"></div>
            <div class="field"><label for="cs_description">Briefly describe the work <span class="req">*</span></label><textarea class="textarea" id="cs_description" name="description" required maxlength="10000" rows="5" placeholder="What do you need built? Who uses it? Which pages/modules matter most?"><?= old('description', $values['description']) ?></textarea></div>
            <div class="field"><label for="cs_requirements">Detailed requirements <span class="muted">(optional)</span></label><textarea class="textarea" id="cs_requirements" name="requirements" maxlength="10000" rows="3" style="min-height:80px" placeholder="Platforms, integrations, content you already have, references…"><?= old('requirements', $values['requirements']) ?></textarea></div>

            <div class="field">
              <label for="cs_method">Payment method <span class="req">*</span></label>
              <select class="select" id="cs_method" name="method" required>
                <?php foreach (['mtn_momo' => 'MTN Mobile Money', 'bank' => 'Bank transfer', 'cash' => 'Cash', 'other' => 'Other'] as $k => $v): ?>
                  <option value="<?= $k ?>" <?= old('method', $values['method']) === $k ? 'selected' : '' ?>><?= $v ?></option>
                <?php endforeach; ?>
              </select>
            </div>
            <div class="field"><label for="cs_reference">Transaction reference <span class="req">*</span></label><input class="input" id="cs_reference" name="reference" maxlength="120" required placeholder="e.g. MoMo reference / sender name" value="<?= old('reference', $values['reference']) ?>"><div class="form-note">The number or reference you sent the deposit with.</div></div>

            <div class="checkout-total">
              <span>First payment (75% of quoted price)</span>
              <strong><?= money($deposit, $currency) ?></strong>
            </div>

            <button class="btn btn-primary btn-block" type="submit"><?= icon('lock') ?> Pay 75% &amp; start project</button>
            <p class="small muted center mt-2 mb-0">By starting you agree to our <a href="<?= app_url('terms.php') ?>" target="_blank" rel="noopener">Terms &amp; Conditions</a>.</p>
          </form>
        </section>
        <?php endif; ?>
      </div>
    </div>

  </div>
</section>
<?php public_footer(); ?>
