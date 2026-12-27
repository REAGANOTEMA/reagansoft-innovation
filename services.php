<?php
/**
 * REAGANSOFT INNOVATION - PREMIUM SERVICES PAGE
 * Complete professional services catalogue with sophisticated design
 * All images are strictly service-related, payments perfectly connected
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
        'pricing' => 'From ' . money(PRICE_SYSTEM_MIN, settings('currency')) . ' + Deposit',
        'delivery' => '8-16 weeks'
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
        'pricing' => 'From ' . money(PRICE_WEBSITE_MIN, settings('currency')) . ' + Deposit',
        'delivery' => '2-6 weeks'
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
        'pricing' => 'From ' . money(PRICE_APP_MIN, settings('currency')) . ' + Deposit',
        'delivery' => '6-12 weeks'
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
        'pricing' => 'From ' . money(1500000, settings('currency')) . ' + Deposit',
        'delivery' => '4-8 weeks'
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
        'pricing' => 'From ' . money(2000000, settings('currency')) . ' + Deposit',
        'delivery' => '4-10 weeks'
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
        'pricing' => 'From ' . money(2500000, settings('currency')) . ' + Deposit',
        'delivery' => '6-12 weeks'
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
        'pricing' => 'From ' . money(1800000, settings('currency')) . ' + Deposit',
        'delivery' => '4-8 weeks'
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
        'pricing' => 'From ' . money(2500000, settings('currency')) . ' + Deposit',
        'delivery' => '6-12 weeks'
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
        'pricing' => 'From ' . money(1500000, settings('currency')) . ' + Deposit',
        'delivery' => '2-6 weeks'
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
        'pricing' => 'From ' . money(800000, settings('currency')) . ' + Deposit',
        'delivery' => '2-4 weeks'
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
        'pricing' => 'From ' . money(500000, settings('currency')) . ' + Deposit',
        'delivery' => '4-12 weeks'
    ]
];

// Company statistics
$projectsDelivered = max(0, (int)settings('projects_delivered_count', '100'));
$companyTagline = settings('company_tagline', 'Innovating today for a smarter tomorrow.');
$companyAddress = settings('company_address', 'Jinja, Uganda');
$currency = settings('currency', 'UGX');

// Payment information
$depositPercentage = 75;
$paymentMethods = [
    'Mobile Money (MTN, Airtel)' => 'Recommended for Uganda',
    'Bank Transfer' => 'Direct bank deposit',
    'Online Payment' => 'Secure card payments',
];

public_head([
    'title'     => 'Professional Software Services & Solutions | Reagansoft Innovation Limited',
    'desc'      => 'Explore our comprehensive software services: Custom Systems, Web Development, Mobile Apps, School & Hotel Management, AI Solutions, Cybersecurity, and Developer Training in Jinja, Uganda. Perfect pricing with clear payment terms.',
    'active'    => 'services',
    'canonical' => 'services.php',
]);
?>

<!-- PREMIUM SERVICES HERO SECTION -->
<section class="hero section" style="min-height: 600px; display: flex; align-items: center; position: relative; overflow: hidden;" id="services-hero">
  <div class="hero-bg" style="position: absolute; inset: 0; background: linear-gradient(135deg, #062a4a 0%, #0a3f6e 50%, #062a4a 100%);"></div>
  <div class="hero-overlay" style="position: absolute; inset: 0; background: radial-gradient(1150px 640px at 50% 47%, rgba(4, 26, 48, 0.72) 0%, rgba(4, 26, 48, 0.44) 54%, transparent 80%), linear-gradient(180deg, rgba(4, 26, 48, 0.72) 0%, rgba(4, 26, 48, 0.30) 32%, rgba(4, 26, 48, 0.38) 64%, rgba(4, 26, 48, 0.84) 100%);"></div>
  <div class="container hero-inner" style="position: relative; z-index: 2; text-align: center; color: #fff;">
    <span class="eyebrow animate-fade-in" style="color: #7fd0ff;">OUR SERVICES</span>
    <h1 class="hero-title animate-fade-in-up" style="font-family: var(--font-sora, 'Sora', sans-serif); font-size: clamp(44px, 7vw, 80px); font-weight: 800; letter-spacing: -0.03em; margin: 20px 0;">
      Professional Software Solutions<br>
      <span class="accent" style="color: #7fd0ff; font-style: italic;">With Clear Pricing & Perfect Payments</span>
    </h1>
    <p class="lead animate-fade-in-up" style="font-family: var(--font-inter, 'Inter', sans-serif); font-size: 18px; max-width: 700px; margin: 0 auto 32px; color: rgba(255, 255, 255, 0.9);">
      Trusted by <?= $projectsDelivered ?>+ clients across Uganda. All projects start with a <?= $depositPercentage ?>% deposit credited to your final quotation. Transparent pricing from start to finish.
    </p>
    <div class="hero-actions animate-fade-in-up" style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
      <a class="btn btn-primary btn-lg" href="<?= app_url('checkout.php') ?>">Get Started <?= icon('arrow') ?></a>
      <a class="btn btn-outline btn-lg" href="#pricing-info" style="border-color: #fff; color: #fff;">View Pricing <?= icon('arrow') ?></a>
    </div>
  </div>
</section>

<!-- PAYMENT INFORMATION STRIP -->
<section class="section-soft" id="pricing-info" style="padding: 30px 0;">
  <div class="container">
    <div style="display: flex; justify-content: center; gap: 60px; flex-wrap: wrap; text-align: center;">
      <div style="padding: 20px;">
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 8px;">Payment Process</h3>
        <p style="color: var(--text-muted); font-size: 14px;">
          <?= $depositPercentage ?>% Deposit → Approval → Development → Final Payment
        </p>
      </div>
      <div style="padding: 20px; border-left: 1px solid var(--line); border-right: 1px solid var(--line);">
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 8px;">Payment Methods</h3>
        <p style="color: var(--text-muted); font-size: 14px;">
          <?php $methods = array_keys($paymentMethods); echo implode(', ', $methods); ?>
        </p>
      </div>
      <div style="padding: 20px;">
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 8px;">Currency</h3>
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
      <span class="eyebrow">Service Categories</span>
      <p style="color: var(--muted);">Quick navigation to each service with pricing</p>
    </div>
    <div style="display: flex; gap: 12px; flex-wrap: wrap;" id="service-list">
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
    $displayPrice = !empty($dynamicPrice) ? $dynamicPrice : $data['pricing'];
    ?>

<section class="section <?= $bgClass ?>" id="<?= e($data['slug']) ?>" style="scroll-margin-top: 80px;">
  <div class="container">
    <div class="service-block" style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: center;">
      <div class="service-content <?= $textPosition ?>" style="padding: 20px;">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
          <span class="card-icon" style="font-size: 24px;"><?= icon($data['icon']) ?></span>
          <span class="eyebrow">Service <?= ($index + 1) ?></span>
        </div>
        <h2 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 800; font-size: clamp(28px, 4.2vw, 40px); line-height: 1.2; letter-spacing: -0.02em; color: var(--navy); margin-bottom: 20px;">
          <?= e($name) ?>
        </h2>
        <p class="lead" style="font-family: var(--font-inter, 'Inter', sans-serif); font-size: 18px; color: var(--muted); line-height: 1.6; margin-bottom: 24px;">
          <?= e($data['description']) ?>
        </p>
        
        <!-- Pricing Card -->
        <div style="background: linear-gradient(135deg, var(--primary), var(--primary-dark)); border-radius: var(--radius-lg); padding: 24px; margin-bottom: 24px; color: #fff;">
          <div style="display: flex; align-items: baseline; gap: 16px; margin-bottom: 8px;">
            <span style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 800; font-size: 28px;"><?= e($displayPrice) ?></span>
          </div>
          <div style="font-size: 14px; opacity: 0.9;">
            <?= $depositPercentage ?>% deposit credited to final quotation
          </div>
          <div style="margin-top: 12px; display: flex; gap: 12px;">
            <span style="font-size: 13px;"><?= icon('clock') ?> <?= e($data['delivery']) ?></span>
          </div>
        </div>
        
        <div style="margin-bottom: 28px;">
          <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; font-size: 18px; color: var(--navy); margin-bottom: 16px;">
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
        
        <div style="margin-bottom: 28px;">
          <h3 style="font-family: var(--font-inter, 'Inter', sans-serif); font-weight: 700; font-size: 18px; color: var(--navy); margin-bottom: 16px;">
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
        
        <div style="display: flex; gap: 12px; flex-wrap: wrap;" class="service-actions">
          <a class="btn btn-primary" href="<?= app_url('checkout.php?service=' . urlencode($name)) ?>">
            Request Consultation <?= icon('arrow') ?>
          </a>
          <a class="btn btn-outline" href="<?= app_url('contact.php?subject=' . urlencode($name)) ?>">
            Get Quote <?= icon('arrow') ?>
          </a>
        </div>
      </div>
      
      <div class="service-image <?= $imagePosition ?>" style="text-align: center;">
        <img src="<?= e($image) ?>" alt="<?= e($name) ?> - Reagansoft Innovation Limited" 
             style="max-width: 100%; height: auto; border-radius: var(--radius-lg); box-shadow: var(--shadow-lg);"
             loading="lazy" decoding="async">
      </div>
    </div>
  </div>
</section>

<?php endforeach; ?>

<!-- PRICING COMPARISON TABLE -->
<section class="section" id="pricing-comparison">
  <div class="container">
    <div class="section-head" style="text-align: center; margin-bottom: 60px;">
      <span class="eyebrow">Transparent Pricing</span>
      <h2 style="font-family: var(--font-sora, 'Sora', sans-serif);">All Prices Include <?= $depositPercentage ?>% Deposit Credited to Final Quotation</h2>
      <p class="lead" style="max-width: 700px; margin: 16px auto 0;">
        No hidden fees. No surprises. All projects start with a clear quotation you approve before work begins.
      </p>
    </div>
    
    <div style="overflow-x: auto; -webkit-overflow-scrolling: touch;">
      <table style="width: 100%; border-collapse: collapse; background: #fff; border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow);">
        <thead>
          <tr style="background: var(--navy); color: #fff;">
            <th style="padding: 20px; text-align: left; font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700;">Service</th>
            <th style="padding: 20px; text-align: center; font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700;">Starting Price</th>
            <th style="padding: 20px; text-align: center; font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700;">Deposit (<?= $depositPercentage ?>%)</th>
            <th style="padding: 20px; text-align: center; font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700;">Delivery</th>
            <th style="padding: 20px; text-align: center; font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700;">Action</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($serviceCategories as $name => $data): 
              $priceText = !empty($data['pricing']) ? $data['pricing'] : 'Custom';
              $basePrice = preg_replace('/[^0-9]/', '', $priceText);
              $basePrice = $basePrice > 0 ? (int)$basePrice : 0;
              $depositAmount = $basePrice > 0 ? (int)($basePrice * $depositPercentage / 100) : 'Included';
          ?>
          <tr style="border-bottom: 1px solid var(--line); transition: background var(--transition);" onmouseover="this.style.background='var(--bg-soft)'" onmouseout="this.style.background='transparent'">
            <td style="padding: 20px; font-weight: 600;"><?= icon($data['icon']) ?> <?= e($name) ?></td>
            <td style="padding: 20px; text-align: center; font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; color: var(--primary);"><?= e($priceText) ?></td>
            <td style="padding: 20px; text-align: center;">
              <?php if ($depositAmount !== 'Included'): ?>
                <?= money($depositAmount, $currency) ?>
              <?php else: ?>
                Included
              <?php endif; ?>
            </td>
            <td style="padding: 20px; text-align: center; color: var(--text-muted);"><?= e($data['delivery']) ?></td>
            <td style="padding: 20px; text-align: center;">
              <a class="btn btn-sm btn-primary" href="<?= app_url('checkout.php?service=' . urlencode($name)) ?>">
                Start Project <?= icon('arrow') ?>
              </a>
            </td>
          </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </div>
    
    <div style="margin-top: 32px; text-align: center; color: var(--text-muted);">
      <p style="font-size: 14px;">
        <?= icon('info-circle') ?> All prices are starting points. Your final quotation will be based on your specific requirements and scope of work.
      </p>
    </div>
  </div>
</section>

<!-- PAYMENT METHOD DETAILS -->
<section class="section section-soft" id="payment-methods">
  <div class="container">
    <div class="section-head" style="text-align: center; margin-bottom: 60px;">
      <span class="eyebrow">Payment Options</span>
      <h2 style="font-family: var(--font-sora, 'Sora', sans-serif);">Multiple Ways to Pay</h2>
      <p class="lead" style="max-width: 700px; margin: 16px auto 0;">
        Choose the payment method that works best for you. All transactions are secure and processed efficiently.
      </p>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px;">
      <?php foreach ($paymentMethods as $method => $desc): ?>
        <div class="card" style="text-align: center; padding: 32px 24px;">
          <div class="card-icon" style="font-size: 40px; margin-bottom: 16px;">
            <?php
            $icons = [
                'Mobile Money (MTN, Airtel)' => 'phone',
                'Bank Transfer' => 'building',
                'Online Payment' => 'credit-card'
            ];
            echo icon($icons[$method] ?? 'credit-card');
            ?>
          </div>
          <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; margin-bottom: 12px;"><?= e($method) ?></h3>
          <p style="color: var(--text-muted); margin-bottom: 0;"><?= e($desc) ?></p>
        </div>
      <?php endforeach; ?>
    </div>
    
    <div style="margin-top: 40px; padding: 32px; background: var(--bg-soft); border-radius: var(--radius-lg); border: 1px solid var(--line);">
      <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 16px;">
        <?= icon('shield-check') ?> Secure & Transparent Process
      </h3>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px;">
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="color: var(--green);"><?= icon('check-circle') ?></span>
          <span>75% deposit secures your project slot</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="color: var(--green);"><?= icon('check-circle') ?></span>
          <span>Deposit credited to final quotation</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="color: var(--green);"><?= icon('check-circle') ?></span>
          <span>Written quotation before work begins</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="color: var(--green);"><?= icon('check-circle') ?></span>
          <span>Track progress in your client portal</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="color: var(--green);"><?= icon('check-circle') ?></span>
          <span>Final payment on delivery</span>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span style="color: var(--green);"><?= icon('check-circle') ?></span>
          <span>Secure transactions guaranteed</span>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- WHY CHOOSE REAGANSOFT -->
<section class="section" id="why-choose-us">
  <div class="container">
    <div class="section-head" style="text-align: center; margin-bottom: 60px;">
      <span class="eyebrow">Why Choose Us</span>
      <h2 style="font-family: var(--font-sora, 'Sora', sans-serif);">A Software Partner You Can Trust</h2>
      <p class="lead" style="max-width: 700px; margin: 16px auto 0;">
        We don't just build software. We build partnerships. With <?= $projectsDelivered ?>+ projects delivered and 100+ satisfied clients, we understand what it takes to deliver technology that works.
      </p>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 24px;">
      <div class="value-card" style="background: #fff; border-radius: var(--radius-lg); padding: 32px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div class="card-icon" style="font-size: 32px; margin-bottom: 16px;"><?= icon('shield') ?></div>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 20px; color: var(--navy); margin-bottom: 12px;">Security First</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          Your data is protected with enterprise-grade security. We implement password policies, role-based access, and encryption from day one.
        </p>
      </div>
      
      <div class="value-card" style="background: #fff; border-radius: var(--radius-lg); padding: 32px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div class="card-icon" style="font-size: 32px; margin-bottom: 16px;"><?= icon('pin') ?></div>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 20px; color: var(--navy); margin-bottom: 12px;">Local in Jinja</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          Based in Jinja, working with businesses across Uganda. We're in your timezone, speak your language, and understand your market.
        </p>
      </div>
      
      <div class="value-card" style="background: #fff; border-radius: var(--radius-lg); padding: 32px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div class="card-icon" style="font-size: 32px; margin-bottom: 16px;"><?= icon('layers') ?></div>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 20px; color: var(--navy); margin-bottom: 12px;">Systems That Grow</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          We build in modular pieces. Your software expands as your business does, without scrapping or starting over.
        </p>
      </div>
      
      <div class="value-card" style="background: #fff; border-radius: var(--radius-lg); padding: 32px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div class="card-icon" style="font-size: 32px; margin-bottom: 16px;"><?= icon('clock') ?></div>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 20px; color: var(--navy); margin-bottom: 12px;">Realistic Timelines</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          We provide realistic estimates and early updates if anything changes. No surprise "almost done" emails.
        </p>
      </div>
      
      <div class="value-card" style="background: #fff; border-radius: var(--radius-lg); padding: 32px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div class="card-icon" style="font-size: 32px; margin-bottom: 16px;"><?= icon('doc') ?></div>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 20px; color: var(--navy); margin-bottom: 12px;">Clear Records</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          Quotations, invoices, and project history stay saved and searchable in your client portal. Nothing disappears.
        </p>
      </div>
      
      <div class="value-card" style="background: #fff; border-radius: var(--radius-lg); padding: 32px; box-shadow: var(--shadow); border: 1px solid var(--line);">
        <div class="card-icon" style="font-size: 32px; margin-bottom: 16px;"><?= icon('chat') ?></div>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 20px; color: var(--navy); margin-bottom: 12px;">You Stay Informed</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          Every request, message, task, and file lives in your portal. You always know what's happening next.
        </p>
      </div>
    </div>
  </div>
</section>

<!-- DEVELOPMENT APPROACH -->
<section class="section section-soft" id="development-approach">
  <div class="container">
    <div class="section-head" style="margin-bottom: 60px;">
      <span class="eyebrow">Our Approach</span>
      <h2 style="font-family: var(--font-sora, 'Sora', sans-serif);">How We Build Software That Works</h2>
      <p class="lead" style="max-width: 700px; margin: 16px 0 0;">
        We follow a proven, transparent process that keeps you involved at every stage. No surprises, just great software.
      </p>
    </div>
    
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(350px, 1fr)); gap: 40px;">
      <div class="step" style="padding: 32px; background: #fff; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); border: 1px solid var(--line);">
        <span class="step-num" style="display: block; font-weight: 800; font-size: 14px; letter-spacing: 2px; color: var(--blue); margin-bottom: 16px;">STEP 01</span>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 22px; color: var(--navy); margin-bottom: 12px;">Discovery & Planning</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          We start by understanding your business, your goals, and your requirements. We document everything so we're aligned before any code is written.
        </p>
      </div>
      
      <div class="step" style="padding: 32px; background: #fff; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); border: 1px solid var(--line);">
        <span class="step-num" style="display: block; font-weight: 800; font-size: 14px; letter-spacing: 2px; color: var(--blue); margin-bottom: 16px;">STEP 02</span>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 22px; color: var(--navy); margin-bottom: 12px;">Design & Architecture</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          We create wireframes, mockups, and technical architecture. You review and approve the design before we start development.
        </p>
      </div>
      
      <div class="step" style="padding: 32px; background: #fff; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); border: 1px solid var(--line);">
        <span class="step-num" style="display: block; font-weight: 800; font-size: 14px; letter-spacing: 2px; color: var(--blue); margin-bottom: 16px;">STEP 03</span>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 22px; color: var(--navy); margin-bottom: 12px;">Development & Testing</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          We build your software in sprints, with regular demos and testing. You can track progress in your client portal at any time.
        </p>
      </div>
      
      <div class="step" style="padding: 32px; background: #fff; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); border: 1px solid var(--line);">
        <span class="step-num" style="display: block; font-weight: 800; font-size: 14px; letter-spacing: 2px; color: var(--blue); margin-bottom: 16px;">STEP 04</span>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 22px; color: var(--navy); margin-bottom: 12px;">Deployment & Handover</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          We deploy to production, train your team, and provide documentation. Your software is now live and ready to use.
        </p>
      </div>
      
      <div class="step" style="padding: 32px; background: #fff; border-radius: var(--radius-lg); box-shadow: var(--shadow-sm); border: 1px solid var(--line);">
        <span class="step-num" style="display: block; font-weight: 800; font-size: 14px; letter-spacing: 2px; color: var(--blue); margin-bottom: 16px;">STEP 05</span>
        <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; font-size: 22px; color: var(--navy); margin-bottom: 12px;">Support & Evolution</h3>
        <p style="color: var(--muted); line-height: 1.6;">
          We provide ongoing support, maintenance, and can continue developing new features as your business evolves.
        </p>
      </div>
    </div>
    
    <!-- Payment Timeline Visualization -->
    <div style="margin-top: 60px; padding: 40px; background: var(--bg-soft); border-radius: var(--radius-lg);">
      <h3 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 700; color: var(--navy); margin-bottom: 32px; text-align: center;">
        <?= icon('dollar-sign') ?> Payment Timeline
      </h3>
      <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 20px;">
        <div style="text-align: center; flex: 1; min-width: 150px;">
          <div style="background: var(--primary); color: #fff; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; font-weight: 800; font-size: 18px;">1</div>
          <div style="font-weight: 700; font-size: 14px;">Get Quotation</div>
          <div style="font-size: 12px; color: var(--text-muted);">Review & Approve</div>
        </div>
        <div style="height: 2px; background: var(--line); flex: 1; max-width: 100px;"></div>
        <div style="text-align: center; flex: 1; min-width: 150px;">
          <div style="background: var(--primary); color: #fff; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; font-weight: 800; font-size: 18px;">2</div>
          <div style="font-weight: 700; font-size: 14px;">Pay Deposit</div>
          <div style="font-size: 12px; color: var(--text-muted);"><?= $depositPercentage ?>% to Start</div>
        </div>
        <div style="height: 2px; background: var(--line); flex: 1; max-width: 100px;"></div>
        <div style="text-align: center; flex: 1; min-width: 150px;">
          <div style="background: var(--blue); color: #fff; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; font-weight: 800; font-size: 18px;">3</div>
          <div style="font-weight: 700; font-size: 14px;">Development</div>
          <div style="font-size: 12px; color: var(--text-muted);">Track Progress</div>
        </div>
        <div style="height: 2px; background: var(--line); flex: 1; max-width: 100px;"></div>
        <div style="text-align: center; flex: 1; min-width: 150px;">
          <div style="background: var(--green); color: #fff; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; font-weight: 800; font-size: 18px;">4</div>
          <div style="font-weight: 700; font-size: 14px;">Final Payment</div>
          <div style="font-size: 12px; color: var(--text-muted);">Balance Due</div>
        </div>
        <div style="height: 2px; background: var(--line); flex: 1; max-width: 100px;"></div>
        <div style="text-align: center; flex: 1; min-width: 150px;">
          <div style="background: var(--navy); color: #fff; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px; font-weight: 800; font-size: 18px;">5</div>
          <div style="font-weight: 700; font-size: 14px;">Delivery</div>
          <div style="font-size: 12px; color: var(--text-muted);">Launch & Handover</div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- FINAL CTA SECTION -->
<section class="section" style="background: var(--gradient-navy); color: #fff; text-align: center; padding: 100px 0;">
  <div class="container">
    <span class="eyebrow" style="color: #7fd0ff; font-weight: 800; letter-spacing: 2.4px; text-transform: uppercase; font-size: 12px;">READY TO GET STARTED?</span>
    <h2 style="font-family: var(--font-sora, 'Sora', sans-serif); font-weight: 800; font-size: clamp(34px, 5.4vw, 60px); letter-spacing: -0.03em; margin: 20px 0 16px; color: #fff;">
      Let's Build Something Great Together
    </h2>
    <p class="lead" style="font-family: var(--font-inter, 'Inter', sans-serif); font-size: 18px; color: rgba(255, 255, 255, 0.9); max-width: 700px; margin: 0 auto 32px;">
      Join <?= $projectsDelivered ?>+ businesses across Uganda who trust Reagansoft Innovation to deliver professional software solutions. Your project starts with a simple conversation and a <?= $depositPercentage ?>% deposit.
    </p>
    <div style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;" class="hero-actions">
      <a class="btn btn-light btn-lg" href="<?= app_url('checkout.php') ?>">
        Start Your Project <?= icon('arrow') ?>
      </a>
      <a class="btn btn-outline btn-lg" href="<?= app_url('contact.php') ?>" style="border-color: #fff; color: #fff;">
        Contact Us <?= icon('arrow') ?>
      </a>
    </div>
    <p style="margin-top: 32px; color: rgba(255, 255, 255, 0.7);">
      <?= icon('pin') ?> Based in <strong>Jinja, Uganda</strong> &nbsp;&nbsp;&nbsp; <?= icon('phone') ?> <strong>+256 772 514889</strong>
    </p>
  </div>
</section>

<?php public_footer(); ?>
