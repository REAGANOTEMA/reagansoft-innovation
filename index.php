<?php
/*
 * The public experience is the React application built into /app.
 *
 * On a correctly configured Apache/LiteSpeed host the root .htaccess
 * rewrites the site root to spa.php before this file runs. Some shared
 * hosts ignore .htaccess or upload it late, so this fallback makes the
 * root behave identically either way: if the build exists, serve it.
 * The original server-rendered homepage is still available at
 * index.php?legacy=1 and through every *.php page.
 */
$spaBuild = __DIR__ . '/app/index.html';
if (is_file($spaBuild) && !isset($_GET['legacy'])) {
    require __DIR__ . '/spa.php';
    exit;
}

require __DIR__ . '/config/config.php';

$pdo = db();
try {
    $services = $pdo->query("SELECT * FROM services WHERE status='active' ORDER BY sort_order, id")->fetchAll();
} catch (Throwable $e) {
    $services = [];
    log_error('home services query: ' . $e->getMessage());
}

$completed = 0;
try {
    $s = $pdo->query("SELECT COUNT(*) c FROM projects WHERE status='COMPLETED'")->fetch();
    $completed = (int)$s['c'];
} catch (Throwable $e) { /* not installed yet */ }

$bandService = [
    'websites' => service_id_by_slug('business-website'),
    'receipts' => service_id_by_slug('receipt-billing'),
    'apps'     => service_id_by_slug('web-mobile-apps'),
    'systems'  => service_id_by_slug('business-systems'),
];

public_head([
    'title'     => 'Software Development & Digital Solutions in Jinja, Uganda',
    'desc'      => 'Reagansoft Innovation Limited builds professional websites, business systems, ecommerce and custom software in Jinja, Uganda. Start your project through our secure client portal.',
    'active'    => 'home',
    'canonical' => 'index.php',
]);
?>
<section class="hero" id="home">
  <h1 class="visually-hidden">Reagansoft Innovation Limited &mdash; software development and digital solutions in Jinja, Uganda</h1>
  <div class="hero-slider" id="heroSlider" role="region" aria-roledescription="carousel" aria-label="What we build for you">
    <div class="hero-slides">
      <?php
      /* One slide per hero image, in image order. Each entry is:
         [image, chip label, heading before the accent, accented words,
          supporting line, service slug ('' = general checkout),
          secondary link label, secondary link] */
      $heroSlides = [
          ['assets/img/hero1.webp', 'Web Development', 'Websites that ', 'earn their keep', 'A fast, secure website built around your business, designed to look right on every screen and still working properly years after launch.', 'business-website', 'View web pricing', 'pricing.php'],
          ['assets/img/hero2.webp', 'Custom Business Systems', 'Systems built around ', 'how you work', 'Client portals, management systems, dashboards and workflow automation, scoped module by module and approved by you before we write a line of code.', 'business-systems', 'See our services', 'services.php'],
          ['assets/img/hero3.webp', 'Web & Mobile Apps', 'One app, ', 'every screen', 'Business apps delivered for the browser, Android and iOS together, prepared and published to the App Store and Google Play.', 'web-mobile-apps', 'View app pricing', 'pricing.php'],
          ['assets/img/hero4.webp', 'Receipt & Billing Automation', 'Receipts that ', 'issue themselves', 'Your shop, school or clinic sends a professional receipt the moment a client pays, with every payment recorded and easy to find again.', 'receipt-billing', 'See how billing works', 'process.php'],
          ['assets/img/hero5.webp', 'Ecommerce', 'Online stores that ', 'actually sell', 'Product catalogues, cart, checkout and mobile money payment flows, designed to turn visitors into paying customers.', 'ecommerce', 'View store pricing', 'pricing.php'],
          ['assets/img/hero6.webp', '75% First Payment', 'Start with ', '75% of the quote', 'Your first payment is credited in full against your written quotation. The remaining 25% is due at handover, with no hidden charges.', '', 'How a project runs', 'process.php'],
      ];
      ?>
      <?php foreach ($heroSlides as $si => $hs):
          [$hImg, $hTag, $hPre, $hAccent, $hLead, $hSlug, $hAlt, $hAltUrl] = $hs;
          $hSvc = $hSlug !== '' ? service_id_by_slug($hSlug) : 0; ?>
        <div class="hero-slide<?= $si === 0 ? ' s-active' : '' ?>" data-slide data-label="<?= e($hTag) ?>">
          <img class="hero-bg" src="<?= app_url($hImg) ?>" width="1200" height="675"
               alt="<?= e($hTag) ?> &mdash; Reagansoft Innovation Limited, digital solutions in Jinja, Uganda"
               loading="<?= $si === 0 ? 'eager' : 'lazy' ?>" fetchpriority="<?= $si === 0 ? 'high' : 'auto' ?>" decoding="<?= $si === 0 ? 'sync' : 'async' ?>">
          <div class="hero-overlay" aria-hidden="true"></div>
          <div class="hero-grain" aria-hidden="true"></div>
          <div class="container hero-inner">
            <span class="hero-tag"><span class="dot" aria-hidden="true"></span><?= e($hTag) ?></span>
            <h2 class="hero-title"><?= e($hPre) ?><span class="accent"><?= e($hAccent) ?></span></h2>
            <p class="lead"><?= e($hLead) ?></p>
            <div class="hero-actions">
              <a class="btn btn-primary btn-lg" href="<?= app_url('checkout.php' . ($hSvc > 0 ? '?service=' . (int)$hSvc : '')) ?>">Get Started <?= icon('arrow') ?></a>
              <a class="btn btn-ghost btn-lg" href="<?= app_url($hAltUrl) ?>"><?= e($hAlt) ?></a>
            </div>
          </div>
        </div>
      <?php endforeach; ?>
    </div>
    <button class="hero-arrow hero-prev" type="button" data-prev aria-label="Previous slide"><?= icon('prev') ?></button>
    <button class="hero-arrow hero-next" type="button" data-next aria-label="Next slide"><?= icon('next') ?></button>
    <div class="hero-dots" data-dots aria-label="Choose a slide to view"></div>
    <div class="hero-progress" data-progress aria-hidden="true"></div>
    <p class="visually-hidden" aria-live="polite" data-live></p>
  </div>
</section>

<section class="hero-band" id="overview">
  <div class="container">
    <div class="hero-pricing">
      <div class="hero-price-item">
        <span class="hp-label">Web Development</span>
        <span class="hp-value">From <?= money_both(PRICE_WEBSITE_MIN, settings('currency')) ?></span>
        <span class="hp-sub">Professional websites &amp; online stores</span>
      </div>
      <div class="hero-price-item">
        <span class="hp-label">Business Systems</span>
        <span class="hp-value">From <?= money_both(PRICE_SYSTEM_MIN, settings('currency')) ?></span>
        <span class="hp-sub">Custom systems &amp; software</span>
      </div>
    </div>
    <div class="hero-trust">
      <span><span class="tick"><?= icon('check') ?></span> Trusted by <b>100+</b> clients across Uganda & beyond</span>
      <?php $projectsDelivered = max(0, (int)settings('projects_delivered_count', '100')); ?>
      <span><span class="tick"><?= icon('check') ?></span> <b><?= $projectsDelivered ?>+</b> projects delivered successfully</span>
      <span><span class="tick"><?= icon('check') ?></span> Clear pricing, written quotes before work begins</span>
      <span><span class="tick"><?= icon('check') ?></span> Track every step in your secure client portal</span>
    </div>
    <div class="hero-byline">
      <img src="<?= app_url('assets/img/director-in-gown-gradustion-in-idaho-usa-at-byu-university-image-with-bachelor-of-science-in-software-development.jpeg') ?>" alt="Reagan Otema, founder" width="40" height="40" loading="eager" fetchpriority="high" style="object-fit:cover;object-position:top;">
      <span>Built by <b>Reagan Otema</b>, founder in Jinja, Uganda  -  BSc Software Development (BYU - Idaho)</span>
    </div>
    <p class="hero-motto"><?= icon('rocket') ?> <?= e(settings('company_tagline', 'Innovating today for a smarter tomorrow.')) ?></p>
  </div>
</section>

<section class="section" id="services-home">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow">What we do</span><h2>Solutions for real businesses, not templates.</h2></div>
      <div>
        <p style="margin-bottom:10px">Pick a service, describe your requirements in the portal, and follow the work from request to delivery.</p>
        <a class="btn btn-ghost btn-sm" href="<?= app_url('services.php') ?>">View all services <?= icon('arrow') ?></a>
      </div>
    </div>
    <div class="cards svc-grid">
      <?php foreach (array_slice($services, 0, 6) as $i => $s): ?>
        <article class="card svc-card accent-<?= ($i % 4) + 1 ?>">
          <div class="svc-top">
            <span class="svc-icon"><?= icon($s['icon']) ?></span>
            <?php if ($s['delivery_days']): ?>
              <span class="svc-days"><?= icon('clock') ?><span><?= (int)$s['delivery_days'] ?> day<?= (int)$s['delivery_days'] === 1 ? '' : 's' ?></span></span>
            <?php endif; ?>
          </div>
          <h3><?= e($s['name']) ?></h3>
          <p><?= e($s['description']) ?></p>
          <div class="svc-price"><?php $srvPrice = service_price_display($s, settings('currency')); $srvNote = trim((string)$s['price_note']); if ($srvNote !== '' && mb_stripos($srvPrice, $srvNote) === false): ?><span class="svc-note"><?= e($srvNote) ?></span><?php endif; ?><strong><?= e($srvPrice) ?></strong></div>
          <a class="svc-btn" href="<?= app_url('checkout.php?service=' . (int)$s['id']) ?>"><span>Choose this program</span><?= icon('arrow') ?></a>
        </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="section section-soft">
  <div class="container">
    <div class="split-banner">
      <div class="split-media"><img src="<?= app_url('assets/img/codes-banner.webp') ?>" alt="Clean code written by the Reagansoft Innovation team"><span class="split-shine" aria-hidden="true"></span></div>
      <div class="split-body">
        <span class="eyebrow">Clean code, on purpose</span>
        <h2>Code that is built to be looked after, not just launched.</h2>
        <p class="muted">Anyone can put up a page. We write systems that stay fast, stay secure and stay easy for you to use, with the database, access control and roles set up properly from the start.</p>
        <ul class="feature-list">
          <li><span class="fcheck"><?= icon('check') ?></span> Secure logins &amp; role based access on every build</li>
          <li><span class="fcheck"><?= icon('check') ?></span> Clean, documented code your next developer can read</li>
          <li><span class="fcheck"><?= icon('check') ?></span> Backups, updates and support after launch</li>
        </ul>
        <a class="btn btn-primary" href="<?= app_url('process.php') ?>">See how a project runs <?= icon('arrow') ?></a>
      </div>
    </div>
  </div>
</section>

<section class="section" id="studio-home">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow">Inside the studio</span><h2>Design, engineering and delivery under one roof.</h2></div>
      <p>The screens our clients use are shaped by designers and built by the same engineers who support them after launch.</p>
    </div>
    <div class="studio-grid">
      <figure class="studio-tile studio-tile-lg">
        <img src="<?= app_url('assets/img/programming-software-interface-device-engineers-application-company-project-space-professional-solutions-systems-117127167.webp') ?>"
             alt="Reagansoft Innovation engineers working at modern development workstations"
             width="800" height="533" loading="lazy" decoding="async">
        <figcaption><span>Engineering floor &middot; Jinja</span><b>Where the systems are built and tested.</b></figcaption>
      </figure>
      <figure class="studio-tile">
        <img src="<?= app_url('assets/img/ui-ux-designers-isometric-composition-with-small-people-creating-custom-design-web-site-3d-vector-illustration_1284-68939.webp') ?>"
             alt="UI and UX designers composing a custom website design"
             width="740" height="616" loading="lazy" decoding="async">
        <figcaption><span>Product design</span><b>Interfaces before code.</b></figcaption>
      </figure>
      <figure class="studio-tile">
        <img src="<?= app_url('assets/img/code.jpg') ?>"
             alt="Clean, well-structured application source code on screen"
             width="643" height="360" loading="lazy" decoding="async">
        <figcaption><span>Engineering</span><b>Code you can inherit.</b></figcaption>
      </figure>
      <figure class="studio-tile studio-tile-wide">
        <img src="<?= app_url('assets/img/software-core-mobile-1024x1024.png') ?>"
             alt="Reagansoft mobile application core running on a smartphone"
             width="1024" height="1024" loading="lazy" decoding="async">
        <figcaption><span>Mobile core</span><b>One product, every screen.</b></figcaption>
      </figure>
    </div>
    <div class="studio-band">
      <img src="<?= app_url('assets/img/the-language-we-use.jpg') ?>"
           alt="The programming languages and frameworks used by the Reagansoft Innovation team"
           width="1200" height="720" loading="lazy" decoding="async">
      <div class="studio-band-body">
        <span class="eyebrow" style="color:#7fd0ff">The language we use</span>
        <h3>Readable code, proven stacks.</h3>
        <p>TypeScript, React, PHP 8, MySQL and Flutter &mdash; chosen because they are reliable to run, easy to hire for and simple to maintain long after handover.</p>
        <div class="studio-chips">
          <span>TypeScript</span><span>React</span><span>PHP 8</span><span>MySQL</span><span>Flutter</span><span>REST APIs</span>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow">Why people work with us</span><h2>More than a developer, a partner in the work.</h2></div>
    </div>
    <div class="value-grid">
      <div class="value-card">
        <div class="card-icon"><?= icon('shield') ?></div>
        <h3>No security shortcuts</h3>
        <p>Passwords, logins and client data are protected properly from day one, not bolted on as an afterthought.</p>
      </div>
      <div class="value-card">
        <div class="card-icon"><?= icon('chat') ?></div>
        <h3>You keep tabs on everything</h3>
        <p>Every request, message, task and file lives in one place, so you always know what is happening next.</p>
      </div>
      <div class="value-card">
        <div class="card-icon"><?= icon('pin') ?></div>
        <h3>A real team in your time zone</h3>
        <p>Based in Jinja, working with businesses across Uganda, and reachable by phone and WhatsApp when you need us.</p>
      </div>
      <div class="value-card">
        <div class="card-icon"><?= icon('doc') ?></div>
        <h3>Records you can actually follow</h3>
        <p>Quotations, invoices and project history stay saved and searchable. Nothing disappears into a lost email chain.</p>
      </div>
      <div class="value-card">
        <div class="card-icon"><?= icon('layers') ?></div>
        <h3>Systems that grow with you</h3>
        <p>We build in modular pieces, so your software expands as your business does, without any scrapping or starting over.</p>
      </div>
      <div class="value-card">
        <div class="card-icon"><?= icon('clock') ?></div>
        <h3>Realistic timelines</h3>
        <p>Realistic estimates and early updates if anything changes. We dislike surprise "almost done" emails as much as you do.</p>
      </div>
    </div>
  </div>
</section>

<section class="section section-soft" id="process-home">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow">Simple process</span><h2>From request to delivery.</h2></div>
      <p>Four clear stages. You stay informed at every step.</p>
    </div>
    <div class="steps">
      <div class="step"><span class="step-num">STEP 01</span><h3>Create account</h3><p>Register your name, company, phone and email. It takes less than a minute.</p></div>
      <div class="step"><span class="step-num">STEP 02</span><h3>Choose program &amp; pay</h3><p>Pick the program for your project and secure it with a one time deposit.</p></div>
      <div class="step"><span class="step-num">STEP 03</span><h3>We review &amp; quote</h3><p>Our team reviews the work, agrees scope and sends a professional quotation.</p></div>
      <div class="step"><span class="step-num">STEP 04</span><h3>Track delivery</h3><p>Follow tasks, progress, messages and completion from your dashboard.</p></div>
    </div>
    <p class="center mt-3"><a class="btn btn-dark" href="<?= app_url('process.php') ?>">See the full process <?= icon('arrow') ?></a></p>
  </div>
</section>

<section class="section" id="pricing-home">
  <div class="container">
    <div class="section-head">
      <div><span class="eyebrow">Transparent pricing</span><h2>Clear ranges. No surprises.</h2></div>
      <p>Projects are secured with a fixed one time deposit of <?= money_both(deposit_amount(), settings('currency')) ?>, credited against your final quotation. As a custom studio we never promise a fixed price before reviewing your requirements. A written quotation is always approved by you first.</p>
    </div>
    <div class="pricing-band">
      <div class="pband-card">
        <span class="card-icon"><?= icon('globe') ?></span>
        <h3>Professional Websites</h3>
        <p>Company websites, online stores and web platforms, scoped by pages, design, features and integrations.</p>
        <div class="pband-amount">From <?= money_both(PRICE_WEBSITE_MIN, settings('currency')) ?></div>
        <a class="btn btn-primary" href="<?= app_url('checkout.php?service=' . (int)$bandService['websites']) ?>">Choose this program <?= icon('arrow') ?></a>
      </div>
      <div class="pband-card">
        <span class="card-icon"><?= icon('receipt') ?></span>
        <h3>Receipt &amp; Billing Automation</h3>
        <p>Automatic receipt and invoice generation, payment records and simple accounting for shops, schools and service businesses.</p>
        <div class="pband-amount"><?= money(PRICE_RECEIPT_MIN, settings('currency')) ?><span>-</span><?= money(PRICE_RECEIPT_MAX, settings('currency')) ?></div>
        <a class="btn btn-primary" href="<?= app_url('checkout.php?service=' . (int)$bandService['receipts']) ?>">Choose this program <?= icon('arrow') ?></a>
      </div>
      <div class="pband-card">
        <span class="card-icon"><?= icon('mobile') ?></span>
        <h3>Web &amp; Mobile Apps</h3>
        <p>Business apps for phone and browser, prepared and published for the Apple App Store and Google Play.</p>
        <div class="pband-amount">From <?= money(PRICE_APP_MIN, settings('currency')) ?></div>
        <a class="btn btn-primary" href="<?= app_url('checkout.php?service=' . (int)$bandService['apps']) ?>">Choose this program <?= icon('arrow') ?></a>
      </div>
      <div class="pband-card alt">
        <span class="card-icon"><?= icon('cpu') ?></span>
        <h3>Custom Business Systems</h3>
        <p>Portals, management systems, dashboards and automation for schools, hospitals, NGOs and companies, scoped by modules, roles and workflows.</p>
        <div class="pband-amount">From <?= money_both(PRICE_SYSTEM_MIN, settings('currency')) ?></div>
        <a class="btn btn-light" href="<?= app_url('checkout.php?service=' . (int)$bandService['systems']) ?>">Choose this program <?= icon('arrow') ?></a>
      </div>
    </div>
  </div>
</section>

<section class="section section-soft" id="about-home">
  <div class="container">
    <div class="about-grid">
      <div>
        <span class="eyebrow">About Reagansoft Innovation</span>
        <h2>Built in Jinja. Designed for real businesses.</h2>
        <p class="lead mb-2"><?= e(settings('company_about', 'We help organisations turn ideas and everyday business processes into practical digital products.')) ?></p>
        <p class="muted">We keep things simple: you always see what was requested, what is being worked on, what has been completed and what comes next, all from your own portal.</p>
        <div class="hero-actions mt-3">
          <a class="btn btn-primary" href="<?= app_url('about.php') ?>">More about us</a>
          <a class="btn btn-ghost" href="<?= app_url('portfolio.php') ?>">Our work</a>
        </div>
      </div>
      <div class="founder-stack">
        <div class="founder-card">
          <div class="founder-photo">
            <img src="<?= app_url('assets/img/director-in-gown-gradustion-in-idaho-usa-at-byu-university-image-with-bachelor-of-science-in-software-development.jpeg') ?>" alt="Reagan Otema, founder of Reagansoft Innovation  -  Bachelor of Science in Software Development graduate">
          </div>
          <div class="founder-info">
            <span class="founder-role">Founder &amp; Lead Developer</span>
            <h3>Reagan Otema</h3>
            <p>Reagan (BSc Software Development, BYU - Idaho) leads design and development on every project  -  built to be secure, maintainable, and supported long after launch.</p>
            <div class="founder-brand">
              <img src="<?= e(logo_url('real', true)) ?>" alt="Reagansoft Innovation Limited" width="180" height="124">
            </div>
            <div class="founder-contact">
              <span><?= icon('phone') ?><?= e(settings('company_phone', '+256772514889')) ?><?php $phoneAltHome = settings('company_phone_alt', ''); ?><?= $phoneAltHome !== '' ? ' · ' . e($phoneAltHome) : '' ?></span>
              <span><?= icon('pin') ?><?= e(settings('company_address', 'Jinja, Uganda')) ?></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="cta">
      <div>
        <span class="eyebrow">Let's build</span>
        <h2>Have a project in mind?</h2>
        <p>Create an account, choose your program and secure it with a one time deposit. We will review it and respond with a clear plan and quotation.</p>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <a class="btn btn-light" href="<?= app_url('checkout.php') ?>">Start a project &amp; pay deposit</a>
        <a class="btn btn-outline" href="<?= app_url('contact.php') ?>">Contact us</a>
      </div>
    </div>
  </div>
</section>
<?php public_footer(); ?>

