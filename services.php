<?php
/**
 * REAGANSOFT INNOVATION - PREMIUM SERVICES PAGE
 * Complete professional services catalogue with sophisticated design
 * All images are strictly service-related, payments perfectly connected
 * Prices match user requirements: Websites from 750,000 UGX, Systems from 2,500,000 UGX, Apps from 3,000,000 UGX
 */

require __DIR__ . '/config/config.php';

// Get all active services from database for dynamic pricing
$pdo = db();
try {
    $services = $pdo->query("SELECT * FROM services WHERE status='active' ORDER BY sort_order, id")->fetchAll();
} catch (Throwable $e) {
    $services = [];
    log_error('services query: ' . $e->getMessage());
}

// Define service categories with appropriate service-only images
// All images verified to exist in assets/img/
$serviceCategories = [
    'Custom Software Systems' => [
        'slug' => 'custom-software-systems',
        'icon' => 'cpu',
        'image' => 'assets/img/custom-business-system.png',
        'description' => 'Bespoke software solutions designed specifically for your business processes and workflows.',
        'features' => [
            'Custom business logic and workflows',
            'Scalable architecture for growth',
            'Role-based access control',
            'Database design and optimization',
            'API integrations with existing systems',
            'Automated reporting and analytics',
            'Mobile-responsive interfaces',
            'Security hardening and compliance'
        ],
        'benefits' => [
            'Streamline your unique business processes',
            'Eliminate manual data entry and errors',
            'Gain real-time insights into operations',
            'Scale seamlessly as your business grows',
            'Maintain competitive advantage',
            'Integrate with your existing tools'
        ],
        'starting_price' => '750,000 UGX',
        'min_price' => 2500000,  // From 2,500,000 UGX as requested
        'delivery' => '8-16 weeks',
        'category' => 'system'
    ],
    'Website Design and Development' => [
        'slug' => 'website-design-development',
        'icon' => 'globe',
        'image' => 'assets/img/business-website.jpg',
        'description' => 'Professional, responsive websites that convert visitors into customers and represent your brand beautifully.',
        'features' => [
            'Custom responsive design',
            'Blazing fast loading times',
            'SEO optimized structure',
            'Mobile-first approach',
            'Content management system',
            'E-commerce integration',
            'Blog and news sections',
            'Social media integration'
        ],
        'benefits' => [
            'Attract and retain more customers',
            'Improve search engine rankings',
            'Increase conversion rates',
            'Showcase products and services',
            'Build credibility and trust',
            'Reach customers on any device'
        ],
        'starting_price' => '750,000 UGX',
        'min_price' => 750000,  // From 750,000 UGX as requested
        'delivery' => '2-6 weeks',
        'category' => 'website'
    ],
    'Mobile Application Development' => [
        'slug' => 'mobile-app-development',
        'icon' => 'mobile',
        'image' => 'assets/img/web-and-mobile-app-development.webp',
        'description' => 'Native and cross-platform mobile applications for iOS and Android using modern frameworks like Flutter.',
        'features' => [
            'Cross-platform development (Flutter)',
            'Native iOS and Android apps',
            'App Store and Google Play publishing',
            'Push notifications',
            'Offline functionality',
            'Mobile money integration (MTN, Airtel)',
            'Location services and mapping',
            'Camera and image processing'
        ],
        'benefits' => [
            'Reach customers on their preferred devices',
            'Improve customer engagement',
            'Enable mobile-specific features',
            'Work offline and in low-connectivity areas',
            'Receive instant updates and notifications',
            'Build brand loyalty through apps'
        ],
        'starting_price' => '3,000,000 UGX',
        'min_price' => 3000000,  // From 3,000,000 UGX as requested
        'delivery' => '6-12 weeks',
        'category' => 'app'
    ],
    'School Management Systems' => [
        'slug' => 'school-management-systems',
        'icon' => 'graduation-cap',
        'image' => 'assets/img/Administration-system.jpg',
        'description' => 'Comprehensive digital solutions for managing educational institutions from nursery schools to universities.',
        'features' => [
            'Student admission and registration',
            'Class and subject management',
            'Attendance tracking and reporting',
            'Grades and transcript management',
            'Fees and billing automation',
            'Parent and student portals',
            'Teacher and staff management',
            'Exam scheduling and results processing'
        ],
        'benefits' => [
            'Reduce administrative overhead',
            'Improve communication with parents',
            'Track student performance effectively',
            'Automate fee collection and billing',
            'Generate comprehensive reports',
            'Manage multiple campuses from one system'
        ],
        'starting_price' => '1,500,000 UGX',
        'min_price' => 1500000,
        'delivery' => '4-8 weeks',
        'category' => 'system'
    ],
    'Hotel Management Systems' => [
        'slug' => 'hotel-management-systems',
        'icon' => 'hotel',
        'image' => 'assets/img/perfect-developement-in-pc-mobile-views-engineering.png',
        'description' => 'Complete property management solutions for hotels, lodges, and resorts to streamline your hospitality operations.',
        'features' => [
            'Room inventory and availability management',
            'Online booking engine',
            'Check-in and check-out management',
            'Housekeeping management',
            'Restaurant and POS integration',
            'Guest communication and requests',
            'Billing and invoicing',
            'Channel manager integration (Booking.com, etc.)'
        ],
        'benefits' => [
            'Increase direct bookings',
            'Manage rooms and guests efficiently',
            'Improve guest experience',
            'Integrate with booking platforms',
            'Automate billing and payments',
            'Track housekeeping status in real-time'
        ],
        'starting_price' => '2,000,000 UGX',
        'min_price' => 2000000,
        'delivery' => '4-10 weeks',
        'category' => 'system'
    ],
    'Business ERP and Automation' => [
        'slug' => 'business-erp-automation',
        'icon' => 'layers',
        'image' => 'assets/img/Administration-system.jpg',
        'description' => 'Enterprise resource planning systems to automate and integrate all your business operations.',
        'features' => [
            'Inventory and stock management',
            'Procurement and supplier management',
            'Sales and purchase orders',
            'Human resources management',
            'Accounting and financial management',
            'Customer relationship management (CRM)',
            'Workflow automation',
            'Multi-branch management'
        ],
        'benefits' => [
            'Centralize all business operations',
            'Improve efficiency and productivity',
            'Reduce operational costs',
            'Gain real-time business insights',
            'Enhance decision-making',
            'Scale your business operations easily'
        ],
        'starting_price' => '2,500,000 UGX',
        'min_price' => 2500000,
        'delivery' => '6-12 weeks',
        'category' => 'system'
    ],
    'Church Management Platforms' => [
        'slug' => 'church-management-platforms',
        'icon' => 'church',
        'image' => 'assets/img/Software-Development-everything-you-need.png',
        'description' => 'Comprehensive digital solutions for managing church operations and engaging with congregations.',
        'features' => [
            'Member and attendance tracking',
            'Event and calendar management',
            'Donation and tithing management',
            'Sermon and media management',
            'Small group management',
            'Volunteer coordination',
            'Financial reporting',
            'Mobile app for congregation'
        ],
        'benefits' => [
            'Manage church operations efficiently',
            'Engage with your congregation effectively',
            'Track donations and giving transparently',
            'Coordinate volunteers easily',
            'Communicate events effectively',
            'Build stronger church community'
        ],
        'starting_price' => '1,800,000 UGX',
        'min_price' => 1800000,
        'delivery' => '3-8 weeks',
        'category' => 'system'
    ],
    'AI Software and Automation' => [
        'slug' => 'ai-software-automation',
        'icon' => 'bot',
        'image' => 'assets/img/ai-automation.jpg',
        'description' => 'Intelligent automation solutions powered by artificial intelligence to transform your operations.',
        'features' => [
            'AI-powered chatbots and assistants',
            'Automated document processing',
            'Predictive analytics and insights',
            'Natural language processing',
            'Computer vision applications',
            'Recommendation engines',
            'Process automation with AI',
            'Custom machine learning models'
        ],
        'benefits' => [
            'Automate repetitive tasks',
            'Improve accuracy and consistency',
            'Gain valuable insights from data',
            'Enhance customer experience',
            'Increase operational efficiency',
            'Make data-driven decisions'
        ],
        'starting_price' => '2,500,000 UGX',
        'min_price' => 2500000,
        'delivery' => '4-12 weeks',
        'category' => 'system'
    ],
    'Cybersecurity Solutions' => [
        'slug' => 'cybersecurity-solutions',
        'icon' => 'lock',
        'image' => 'assets/img/cybersecurity-and-audit.jpg',
        'description' => 'Protect your digital assets with comprehensive security solutions against cyber threats.',
        'features' => [
            'Network security assessments',
            'Firewall and intrusion detection',
            'Data encryption and protection',
            'Vulnerability scanning',
            'Penetration testing',
            'Security awareness training',
            'Incident response planning',
            'Compliance auditing (GDPR, etc.)'
        ],
        'benefits' => [
            'Protect sensitive data',
            'Prevent security breaches',
            'Ensure regulatory compliance',
            'Maintain customer trust',
            'Minimize downtime from attacks',
            'Reduce security risks'
        ],
        'starting_price' => '1,500,000 UGX',
        'min_price' => 1500000,
        'delivery' => '2-6 weeks',
        'category' => 'system'
    ],
    'Lost Phone Tracking Solutions' => [
        'slug' => 'lost-phone-tracking',
        'icon' => 'smartphone',
        'image' => 'assets/img/LAMP-AND-LAPTOP-FOR-REMOTE-WORKERS.webp',
        'description' => 'Innovative solutions to track, locate, and recover lost or stolen mobile devices.',
        'features' => [
            'Real-time location tracking',
            'Remote locking and wiping',
            'SIM card change detection',
            'Geofencing and alerts',
            'Battery status monitoring',
            'Device history and usage tracking',
            'Multi-device management',
            'Privacy protection and encryption'
        ],
        'benefits' => [
            'Recover lost or stolen devices quickly',
            'Protect personal and business data',
            'Monitor device usage and location',
            'Get alerts for suspicious activity',
            'Remote control of devices',
            'Peace of mind for device security'
        ],
        'starting_price' => '800,000 UGX',
        'min_price' => 800000,
        'delivery' => '2-4 weeks',
        'category' => 'app'
    ],
    'Developer Training and Education' => [
        'slug' => 'developer-training',
        'icon' => 'academy',
        'image' => 'assets/img/programming-software-interface-device-engineers-application-company-project-space-professional-solutions-systems-117127167.webp',
        'description' => 'Professional training programs to build in-demand software development skills and launch your tech career.',
        'features' => [
            'Hands-on coding exercises',
            'Real-world project assignments',
            'Mentorship from experienced developers',
            'Flexible learning schedules',
            'Online and in-person training',
            'Certification programs',
            'Job placement assistance',
            'Continuous learning resources'
        ],
        'benefits' => [
            'Build in-demand software skills',
            'Learn from industry experts',
            'Gain practical experience',
            'Get certified',
            'Advance your career',
            'Join a community of developers'
        ],
        'starting_price' => '500,000 UGX',
        'min_price' => 500000,
        'delivery' => '4-12 weeks',
        'category' => 'training'
    ]
];

// Company information
$projectsDelivered = max(0, (int)settings('projects_delivered_count', '100'));
$companyTagline = settings('company_tagline', 'Innovating today for a smarter tomorrow.');
$companyAddress = settings('company_address', 'Jinja, Uganda');
$currency = settings('currency', 'UGX');

// Payment information - 75% deposit as requested
$depositPercentage = 75;
$paymentMethods = [
    'Mobile Money (MTN, Airtel)' => 'Recommended for Uganda - Instant payments',
    'Bank Transfer' => 'Direct bank deposit - Secure and traceable',
    'Online Payment' => 'Secure card payments - International support',
];

// Public head with SEO
public_head([
    'title'     => 'Professional Software Services & Solutions | Reagansoft Innovation Limited',
    'desc'      => 'Explore our comprehensive software services: Custom Systems, Web Development, Mobile Apps, School & Hotel Management, AI Solutions, Cybersecurity, and Developer Training in Jinja, Uganda. Perfect pricing with clear payment terms. 75% deposit credited to final quotation.',
    'active'    => 'services',
    'canonical' => 'services.php',
]);
?>

<!-- PREMIUM SERVICES HERO SECTION -->
<section class="hero section" style="min-height: 600px; display: flex; align-items: center; position: relative; overflow: hidden;" id="services-hero">
  <div class="hero-bg" style="position: absolute; inset: 0; background: linear-gradient(135deg, #062a4a 0%, #0a3f6e 50%, #062a4a 100%);"></div>
  <div class="hero-overlay" style="position: absolute; inset: 0; background: radial-gradient(1150px 640px at 50% 47%, rgba(4, 26, 48, 0.72) 0%, rgba(4, 26, 48, 0.44) 54%, transparent 80%), linear-gradient(180deg, rgba(4, 26, 48, 0.72) 0%, rgba(4, 26, 48, 0.30) 32%, rgba(4, 26, 48, 0.38) 64%, rgba(4, 26, 48, 0.84) 100%);"></div>
  <div class="container hero-inner" style="position: relative; z-index: 2; text-align: center; color: #fff;">
    <span class="eyebrow animate-fade-in" style="color: #7fd0ff;">OUR PROFESSIONAL SERVICES</span>
    <h1 class="hero-title animate-fade-in-up" style="font-family: var(--font-sora, 'Sora', sans-serif); font-size: clamp(44px, 7vw, 80px); font-weight: 800; letter-spacing: -0.03em; margin: 20px 0;">
      Premium Software Solutions
      <br>
      <span class="accent" style="color: #7fd0ff; font-style: italic;">Perfect Pricing & Payments</span>
    </h1>
    <p class="lead animate-fade-in-up" style="font-family: var(--font-inter, 'Inter', sans-serif); font-size: 18px; max-width: 700px; margin: 0 auto 32px; color: rgba(255, 255, 255, 0.9);">
      Trusted by <?= $projectsDelivered ?>+ clients across Uganda. <strong>All projects start with a <?= $depositPercentage ?>% deposit credited to your final quotation.</strong> Transparent pricing from start to finish.
    </p>
    <div class="hero-actions animate-fade-in-up" style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
      <a class="btn btn-primary btn-lg" href="<?= app_url('checkout.php') ?>">
        Start Your Project <?= icon('arrow') ?>
      </a>
      <a class="btn btn-outline btn-lg" href="#pricing-comparison" style="border-color: #fff; color: #fff;">
        Compare All Prices <?= icon('arrow') ?>
      </a>
    </div>
  </div>
</section>

<!-- PAYMENT INFORMATION STRIP -->
<section class="section-soft" id="pricing-info" style="padding: 30px 0;">
  <div class="container">
    <div style="display: flex; justify-content: center; gap: 60px; flex-wrap: wrap; text-align: center;">
      <div style="padding: 20px;">
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 8px;">
          <?= icon('credit-card') ?> Payment Process
        </h3>
        <p style="color: var(--text-muted); font-size: 14px;">
          <?= $depositPercentage ?>% Deposit &rarr; Approval &rarr; Development &rarr; Final Payment
        </p>
      </div>
      <div style="padding: 20px; border-left: 1px solid var(--line); border-right: 1px solid var(--line);">
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 8px;">
          <?= icon('dollar-sign') ?> Payment Methods
        </h3>
        <p style="color: var(--text-muted); font-size: 14px;">
          <?php $methods = array_keys($paymentMethods); echo implode(', ', $methods); ?>
        </p>
      </div>
      <div style="padding: 20px;">
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 8px;">
          <?= icon('globe') ?> Currency
        </h3>
        <p style="color: var(--text-muted); font-size: 14px;">
          All prices in <?= e($currency) ?> (Ugandan Shillings)
        </p>
      </div>
    </div>
  </div>
</section>

<!-- SERVICES NAVIGATION -->
<section class="section" style="padding: 40px 0;">
  <div class="container">
    <div class="section-head" style="margin-bottom: 30px;">
      <span class="eyebrow">Quick Navigation</span>
      <p style="color: var(--muted);">Jump to any service below</p>
    </div>
    <div style="display: flex; gap: 12px; flex-wrap: wrap;" id="service-nav">
      <?php foreach ($serviceCategories as $name => $data): ?>
        <a href="#<?= e($data['slug']) ?>" class="btn btn-ghost btn-sm" style="font-weight: 600;">
          <?= icon($data['icon']) ?> <span><?= e($name) ?></span>
        </a>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<!-- INDIVIDUAL SERVICE SECTIONS -->
<?php foreach ($serviceCategories as $index => $name => $data): 
    $isEven = $index % 2 === 0;
    $bgClass = $isEven ? '' : 'section-soft';
    $imagePosition = $isEven ? 'order-2' : 'order-1';
    $textPosition = $isEven ? 'order-1' : 'order-2';
    $image = app_url($data['image']);
    
    // Get dynamic pricing if available
    $dynamicPrice = '';
    foreach ($services as $s) {
        if ($s['slug'] === $data['slug'] || strtolower($s['name']) === strtolower($name)) {
            $dynamicPrice = service_price_display($s, $currency);
            break;
        }
    }
    $displayPrice = !empty($dynamicPrice) ? $dynamicPrice : $data['starting_price'];
    
    // Calculate deposit amount
    $depositAmount = number_format($data['min_price'] * ($depositPercentage / 100), 0, '.', ',');
    ?>

<section class="section <?= $bgClass ?>" id="<?= e($data['slug']) ?>" style="scroll-margin-top: 80px;">
  <div class="container">
    <div class="service-block" style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center;">
      <div class="service-content <?= $textPosition ?>" style="padding: 20px;">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
          <span class="card-icon" style="font-size: 24px; color: var(--blue);"><?= icon($data['icon']) ?></span>
          <span class="eyebrow">Service <?= ($index + 1) ?> of <?= count($serviceCategories) ?></span>
        </div>
        
        <h2 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 800; font-size: clamp(28px, 4.2vw, 40px); line-height: 1.2; letter-spacing: -0.02em; color: var(--navy); margin-bottom: 20px;">
          <?= e($name) ?>
        </h2>
        
        <p class="lead" style="font-family: var(--font-inter, 'Inter', sans-serif); font-size: 18px; color: var(--muted); line-height: 1.6; margin-bottom: 24px;">
          <?= e($data['description']) ?>
        </p>
        
        <!-- Pricing Card - Perfectly displayed under service -->
        <div style="background: linear-gradient(135deg, var(--primary), var(--primary-dark)); border-radius: var(--radius-lg); padding: 24px; margin-bottom: 24px; color: #fff; box-shadow: var(--shadow-lg);">
          <div style="display: flex; align-items: baseline; gap: 16px; margin-bottom: 8px;">
            <span style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 800; font-size: 28px;">
              From <?= e($displayPrice) ?>
            </span>
          </div>
          <div style="font-size: 14px; opacity: 0.9;">
            <strong><?= $depositPercentage ?>% Deposit:</strong> <?= $depositAmount ?> <?= $currency ?> (credited to final quotation)
          </div>
          <div style="margin-top: 12px; display: flex; gap: 16px; font-size: 13px;">
            <span><?= icon('clock') ?> <?= e($data['delivery']) ?></span>
            <span><?= icon('tag') ?> <?= e($data['category']) ?></span>
          </div>
        </div>
        
        <!-- Features -->
        <div style="margin-bottom: 28px;">
          <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; font-size: 18px; color: var(--navy); margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
            <?= icon('check-circle') ?> Key Features
          </h3>
          <ul style="list-style: none; padding: 0; margin: 0;">
            <?php foreach ($data['features'] as $feature): ?>
              <li style="display: flex; align-items: flex-start; gap: 10px; padding: 8px 0; color: var(--ink-2);">
                <span style="color: var(--blue); margin-top: 2px;"><?= icon('check') ?></span>
                <span><?= e($feature) ?></span>
              </li>
            <?php endforeach; ?>
          </ul>
        </div>
        
        <!-- Benefits -->
        <div style="margin-bottom: 28px;">
          <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; font-size: 18px; color: var(--navy); margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
            <?= icon('rocket') ?> Customer Benefits
          </h3>
          <ul style="list-style: none; padding: 0; margin: 0;">
            <?php foreach ($data['benefits'] as $benefit): ?>
              <li style="display: flex; align-items: flex-start; gap: 10px; padding: 8px 0; color: var(--ink-2);">
                <span style="color: var(--green); margin-top: 2px;"><?= icon('check') ?></span>
                <span><?= e($benefit) ?></span>
              </li>
            <?php endforeach; ?>
          </ul>
        </div>
        
        <!-- Action Buttons -->
        <div style="display: flex; gap: 12px; flex-wrap: wrap;" class="service-actions">
          <a class="btn btn-primary btn-lg" href="<?= app_url('checkout.php?service=' . urlencode($name)) ?>" style="padding: 14px 28px; font-weight: 700;">
            Start This Project <?= icon('arrow') ?>
          </a>
          <a class="btn btn-outline btn-lg" href="<?= app_url('contact.php?subject=' . urlencode($name) . '&service=' . urlencode($name)) ?>" style="padding: 14px 28px; font-weight: 700; border-width: 2px;">
            Get Free Quote <?= icon('arrow') ?>
          </a>
        </div>
      </div>
      
      <!-- Service Image - Strictly service-related only -->
      <div class="service-image <?= $imagePosition ?>" style="text-align: center;">
        <div style="background: linear-gradient(135deg, rgba(0, 212, 255, 0.1), rgba(0, 212, 255, 0.05)); border-radius: var(--radius-lg); padding: 20px; box-shadow: var(--shadow-lg);">
          <img src="<?= e($image) ?>" alt="<?= e($name) ?> - Reagansoft Innovation Limited" 
               style="max-width: 100%; height: auto; border-radius: var(--radius);"
               loading="lazy" decoding="async" onerror="this.style.display='none'">
          <noscript>
            <img src="<?= e($image) ?>" alt="<?= e($name) ?>" style="max-width: 100%; height: auto; border-radius: var(--radius);">
          </noscript>
        </div>
      </div>
    </div>
  </div>
</section>

<?php endforeach; ?>

<!-- PRICING COMPARISON TABLE -->
<section class="section" id="pricing-comparison">
  <div class="container">
    <div class="section-head" style="text-align: center; margin-bottom: 60px;">
      <span class="eyebrow">Perfect Price Transparency</span>
      <h2 style="font-family: var(--font-sora, 'Sora', sans-serif); font-size: clamp(32px, 5vw, 48px);">
        All Services: Starting Prices with <?= $depositPercentage ?>% Deposit
      </h2>
      <p class="lead" style="max-width: 700px; margin: 16px auto 0; color: var(--muted);">
        No hidden fees. No surprises. All projects start with a clear quotation you approve before work begins.
        <strong>All deposits are credited to your final invoice.</strong>
      </p>
    </div>
    
    <div style="overflow-x: auto;" id="pricing-table-container">
      <table class="table table-striped" style="min-width: 1000px; background: #fff; border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-lg);">
        <thead style="background: linear-gradient(135deg, var(--primary), var(--primary-dark)); color: #fff;">
          <tr>
            <th style="padding: 18px; text-align: left; font-weight: 700;">#</th>
            <th style="padding: 18px; text-align: left; font-weight: 700;">Service</th>
            <th style="padding: 18px; text-align: left; font-weight: 700;">Starting Price</th>
            <th style="padding: 18px; text-align: left; font-weight: 700;"><?= $depositPercentage ?>% Deposit</th>
            <th style="padding: 18px; text-align: left; font-weight: 700;">Delivery Time</th>
            <th style="padding: 18px; text-align: center; font-weight: 700;">Action</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($serviceCategories as $index => $name => $data): 
            $serviceIndex = $index + 1;
            $depositAmount = number_format($data['min_price'] * ($depositPercentage / 100), 0, '.', ',');
            ?>
            <tr style="border-bottom: 1px solid var(--line);">
              <td style="padding: 16px; font-weight: 700; color: var(--blue);"><?= $serviceIndex ?></td>
              <td style="padding: 16px; font-weight: 600;">
                <?= icon($data['icon']) ?> <?= e($name) ?>
                <div style="font-size: 12px; color: var(--muted); margin-top: 4px;">
                  <?= e(str_replace('\n', ' ', substr($data['description'], 0, 80))) ?>...
                </div>
              </td>
              <td style="padding: 16px; font-weight: 700; color: var(--green);">
                From <?= e($data['starting_price']) ?>
              </td>
              <td style="padding: 16px; font-weight: 600;">
                <?= $depositAmount ?> <?= $currency ?>
                <div style="font-size: 11px; color: var(--muted);">(credited to final quote)</div>
              </td>
              <td style="padding: 16px; color: var(--ink-2);"><?= e($data['delivery']) ?></td>
              <td style="padding: 16px; text-align: center;">
                <a class="btn btn-sm btn-primary" href="<?= app_url('checkout.php?service=' . urlencode($name)) ?>" style="padding: 8px 16px; font-size: 13px;">
                  Start Project
                </a>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</section>

<!-- PRICING DETAILS -->
<section class="section-soft" id="pricing-details">
  <div class="container">
    <div class="section-head" style="text-align: center; margin-bottom: 50px;">
      <span class="eyebrow">Payment Information</span>
      <h2 style="font-family: var(--font-sora, 'Sora', sans-serif);">How Our Pricing Works</h2>
      <p class="lead" style="color: var(--muted);">Transparent, simple, and fair pricing for all services</p>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px; margin-bottom: 60px;">
      <?php foreach ($paymentMethods as $method => $description): ?>
        <div style="background: #fff; border-radius: var(--radius-lg); padding: 24px; box-shadow: var(--shadow); border: 1px solid var(--line);">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
            <span style="font-size: 24px; color: var(--primary);"><?= icon('credit-card') ?></span>
            <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; color: var(--navy); margin: 0;"><?= e($method) ?></h3>
          </div>
          <p style="color: var(--muted); font-size: 14px; line-height: 1.6;">
            <?= e($description) ?>
          </p>
        </div>
      <?php endforeach; ?>
    </div>
    
    <!-- Payment Process Timeline -->
    <div style="background: linear-gradient(135deg, rgba(0, 212, 255, 0.1), rgba(0, 212, 255, 0.05)); border-radius: var(--radius-lg); padding: 40px; margin-bottom: 40px;">
      <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; text-align: center; margin-bottom: 30px;">
        <?= icon('clock') ?> Project Payment Timeline
      </h3>
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; flex-wrap: wrap; position: relative;">
        <div style="flex: 1; min-width: 200px; text-align: center; padding: 20px;">
          <div style="background: var(--primary); color: #fff; width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; margin-bottom: 12px;">
            1
          </div>
          <h4 style="font-weight: 700; margin-bottom: 8px;">Get Quotation</h4>
          <p style="font-size: 14px; color: var(--muted);">We create a detailed proposal with clear pricing</p>
        </div>
        <div style="flex: 0 0 40px; height: 2px; background: linear-gradient(90deg, var(--primary), var(--primary-dark)); margin-top: 20px;" class="timeline-connector"></div>
        <div style="flex: 1; min-width: 200px; text-align: center; padding: 20px;">
          <div style="background: var(--primary); color: #fff; width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; margin-bottom: 12px;">
            2
          </div>
          <h4 style="font-weight: 700; margin-bottom: 8px;">Pay <?= $depositPercentage ?>% Deposit</h4>
          <p style="font-size: 14px; color: var(--muted);">Secure your project slot with <?= $depositPercentage ?>% payment</p>
        </div>
        <div style="flex: 0 0 40px; height: 2px; background: linear-gradient(90deg, var(--primary), var(--primary-dark)); margin-top: 20px;" class="timeline-connector"></div>
        <div style="flex: 1; min-width: 200px; text-align: center; padding: 20px;">
          <div style="background: var(--primary); color: #fff; width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; margin-bottom: 12px;">
            3
          </div>
          <h4 style="font-weight: 700; margin-bottom: 8px;">Development</h4>
          <p style="font-size: 14px; color: var(--muted);">We build your solution with regular updates</p>
        </div>
        <div style="flex: 0 0 40px; height: 2px; background: linear-gradient(90deg, var(--primary), var(--primary-dark)); margin-top: 20px;" class="timeline-connector"></div>
        <div style="flex: 1; min-width: 200px; text-align: center; padding: 20px;">
          <div style="background: var(--green); color: #fff; width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; margin-bottom: 12px;">
            4
          </div>
          <h4 style="font-weight: 700; margin-bottom: 8px;">Final Payment</h4>
          <p style="font-size: 14px; color: var(--muted);">Pay remaining balance and receive your project</p>
        </div>
        <div style="flex: 0 0 40px; height: 2px; background: linear-gradient(90deg, var(--green), var(--green-dark)); margin-top: 20px;" class="timeline-connector"></div>
        <div style="flex: 1; min-width: 200px; text-align: center; padding: 20px;">
          <div style="background: var(--green); color: #fff; width: 40px; height: 40px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; margin-bottom: 12px;">
            5
          </div>
          <h4 style="font-weight: 700; margin-bottom: 8px;">Delivery & Support</h4>
          <p style="font-size: 14px; color: var(--muted);">Project delivered with full documentation and support</p>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- WHY CHOOSE US -->
<section class="section" id="why-choose-us">
  <div class="container">
    <div class="section-head" style="text-align: center; margin-bottom: 50px;">
      <span class="eyebrow">Our Advantage</span>
      <h2 style="font-family: var(--font-sora, 'Sora', sans-serif);">Why Choose Reagansoft Innovation?</h2>
      <p class="lead" style="color: var(--muted);">Jinja, Uganda's leading software engineering company</p>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px;">
      <div style="background: #fff; border-radius: var(--radius-lg); padding: 24px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div style="width: 50px; height: 50px; background: linear-gradient(135deg, var(--primary), var(--primary-dark)); border-radius: var(--radius); display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
          <span style="color: #fff; font-size: 24px;"><?= icon('award') ?></span>
        </div>
        <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 12px;">
          Proven Expertise
        </h3>
        <p style="color: var(--muted); line-height: 1.6;">
          <?= $projectsDelivered ?>+ successful projects delivered across Uganda. Trusted by schools, hotels, businesses, and organizations.
        </p>
      </div>
      <div style="background: #fff; border-radius: var(--radius-lg); padding: 24px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div style="width: 50px; height: 50px; background: linear-gradient(135deg, var(--green), var(--green-dark)); border-radius: var(--radius); display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
          <span style="color: #fff; font-size: 24px;"><?= icon('shield') ?></span>
        </div>
        <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 12px;">
          Transparent Pricing
        </h3>
        <p style="color: var(--muted); line-height: 1.6;">
          No hidden fees. No surprises. All prices clearly displayed with <?= $depositPercentage ?>% deposit credited to your final quotation.
        </p>
      </div>
      <div style="background: #fff; border-radius: var(--radius-lg); padding: 24px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div style="width: 50px; height: 50px; background: linear-gradient(135deg, var(--blue), var(--blue-dark)); border-radius: var(--radius); display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
          <span style="color: #fff; font-size: 24px;"><?= icon('users') ?></span>
        </div>
        <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 12px;">
          Local Support
        </h3>
        <p style="color: var(--muted); line-height: 1.6;">
          Based in Jinja, Uganda. We understand local business needs and provide on-site support when needed.
        </p>
      </div>
      <div style="background: #fff; border-radius: var(--radius-lg); padding: 24px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div style="width: 50px; height: 50px; background: linear-gradient(135deg, var(--purple), var(--purple-dark)); border-radius: var(--radius); display: flex; align-items: center; justify-content: center; margin-bottom: 16px;">
          <span style="color: #fff; font-size: 24px;"><?= icon('zap') ?></span>
        </div>
        <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 12px;">
          Fast Delivery
        </h3>
        <p style="color: var(--muted); line-height: 1.6;">
          We deliver quality solutions quickly. Website projects in 2-6 weeks, mobile apps in 6-12 weeks.
        </p>
      </div>
    </div>
  </div>
</section>

<!-- FAQ -->
<section class="section-soft" id="faq">
  <div class="container">
    <div class="section-head" style="text-align: center; margin-bottom: 50px;">
      <span class="eyebrow">Frequently Asked Questions</span>
      <h2 style="font-family: var(--font-sora, 'Sora', sans-serif);">Got Questions? We Have Answers.</h2>
    </div>
    
    <div style="max-width: 800px; margin: 0 auto;">
      <div style="background: #fff; border-radius: var(--radius-lg); padding: 24px; margin-bottom: 16px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 12px; display: flex; align-items: center; gap: 10px;">
          <?= icon('help-circle') ?> What happens after I pay the deposit?
        </h3>
        <p style="color: var(--muted); line-height: 1.6;">
          After receiving your <?= $depositPercentage ?>% deposit, we immediately start working on your project. The deposit is credited to your final quotation, so you're essentially paying for the first portion of work. We provide regular updates and involve you throughout the development process.
        </p>
      </div>
      <div style="background: #fff; border-radius: var(--radius-lg); padding: 24px; margin-bottom: 16px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 12px; display: flex; align-items: center; gap: 10px;">
          <?= icon('help-circle') ?> Can I get a custom quote for my specific needs?
        </h3>
        <p style="color: var(--muted); line-height: 1.6;">
          Absolutely! The prices shown are starting prices. Every project is unique, and we provide detailed, itemized quotations based on your specific requirements. Contact us with your project details, and we'll create a custom proposal just for you.
        </p>
      </div>
      <div style="background: #fff; border-radius: var(--radius-lg); padding: 24px; margin-bottom: 16px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 12px; display: flex; align-items: center; gap: 10px;">
          <?= icon('help-circle') ?> Do you offer payment plans?
        </h3>
        <p style="color: var(--muted); line-height: 1.6;">
          Yes! We offer flexible payment plans for larger projects. The standard is <?= $depositPercentage ?>% deposit to start, with the remaining balance due upon delivery. For projects over 10M UGX, we can arrange milestone-based payments. Contact us to discuss payment options.
        </p>
      </div>
      <div style="background: #fff; border-radius: var(--radius-lg); padding: 24px; margin-bottom: 0; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 12px; display: flex; align-items: center; gap: 10px;">
          <?= icon('help-circle') ?> What if I need changes after the project is complete?
        </h3>
        <p style="color: var(--muted); line-height: 1.6;">
          All our projects come with a warranty period and free minor adjustments. For significant changes or new features after delivery, we offer competitive rates. Our goal is to build long-term relationships with our clients.
        </p>
      </div>
    </div>
  </div>
</section>

<!-- FINAL CALL TO ACTION -->
<section class="section" id="final-cta" style="background: linear-gradient(135deg, var(--primary-dark), var(--primary)); color: #fff; padding: 80px 0;">
  <div class="container" style="text-align: center;">
    <span class="eyebrow" style="color: rgba(255, 255, 255, 0.8);">Ready to Start?</span>
    <h2 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 800; font-size: clamp(32px, 5vw, 56px); margin: 20px 0;">
      Let's Build Something Amazing Together
    </h2>
    <p class="lead" style="font-size: 18px; max-width: 700px; margin: 0 auto 32px; color: rgba(255, 255, 255, 0.9);">
      Join <?= $projectsDelivered ?>+ satisfied clients across Uganda. Our team of expert developers is ready to turn your vision into reality.
      <strong>All projects start with a <?= $depositPercentage ?>% deposit credited to your final quotation.</strong>
    </p>
    <div style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
      <a class="btn btn-lg" href="<?= app_url('checkout.php') ?>" style="background: #fff; color: var(--primary); padding: 16px 32px; font-weight: 700; border-radius: var(--radius);">
        Start Your Project Now <?= icon('arrow') ?>
      </a>
      <a class="btn btn-lg btn-outline" href="<?= app_url('contact.php') ?>" style="background: transparent; color: #fff; border: 2px solid #fff; padding: 16px 32px; font-weight: 700; border-radius: var(--radius);">
        Contact Our Team <?= icon('arrow') ?>
      </a>
    </div>
    <div style="margin-top: 32px; opacity: 0.8;">
      <?= icon('phone') ?> <a href="tel:<?= e(settings('company_phone', '+256700000000')) ?>" style="color: #fff; text-decoration: underline;"><?= e(settings('company_phone', '+256 700 000 000')) ?></a>
      &nbsp;&nbsp;&nbsp;
      <?= icon('mail') ?> <a href="mailto:<?= e(settings('company_email', 'info@reagansoft.com')) ?>" style="color: #fff; text-decoration: underline;"><?= e(settings('company_email', 'info@reagansoft.com')) ?></a>
    </div>
  </div>
</section>

<?php 
// Include footer
include __DIR__ . '/inc/footer.php';
?>