<?php
/**
 * REAGANSOFT INNOVATION - COMPLETE PREMIUM SERVICES PAGE
 * Cinematic video-like experience | 3D technology graphics | 14 services | Interactive pricing
 */
require __DIR__ . '/config/config.php';

$pdo = db();
try {
    $dbServices = $pdo->query("SELECT * FROM services WHERE status='active' ORDER BY sort_order, id")->fetchAll();
} catch (Throwable $e) {
    $dbServices = [];
}

// Slideshow images - Using actual images from project
$slideshowImages = [
    ['src' => 'assets/img/Technology-graphics.jpg', 'alt' => 'Reagansoft engineering stack and infrastructure', 'title' => 'Technology Graphics'],
    ['src' => 'assets/img/our-staff-in-field-work-in-mbarara.jpeg', 'alt' => 'Reagansoft team member at Mbarara Central Market during field visit', 'title' => 'Field Visit'],
    ['src' => 'assets/img/reagansoft-staffs.jpeg', 'alt' => 'Reagansoft Innovation team at the Jinja studio', 'title' => 'Jinja Studio'],
    ['src' => 'assets/img/LAMP-AND-LAPTOP-FOR-REMOTE-WORKERS.webp', 'alt' => 'Lamp and laptop arranged for focused remote software development', 'title' => 'Remote Work Setup']
];

$studioReelImage = 'assets/img/reagansoft-staffs.jpeg';

$pageTitle = 'Services - Professional Software Development | Reagansoft Innovation';
$pageDescription = 'Explore our 14 professional software development services. From websites to custom business systems, mobile apps to AI solutions.';

// Use the user's specified 14 services as primary
// Try database first, but validate it has the required services
$requiredServiceIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];

// Get services from database or use fallback
if (!empty($dbServices)) {
    // Check if database has the required 14 services with correct IDs
    $dbServiceIds = array_map(fn($s) => (int)$s['id'], $dbServices);
    $hasAllRequired = true;
    foreach ($requiredServiceIds as $id) {
        if (!in_array($id, $dbServiceIds)) {
            $hasAllRequired = false;
            break;
        }
    }
    
    if ($hasAllRequired && count($dbServices) === 14) {
        // Database has the correct 14 services
        $serviceImages = [
            1 => ['image' => 'assets/img/business-website.jpg', 'category' => 'Web Development', 'image_alt' => 'Business website development'],
            2 => ['image' => 'assets/img/e-comerce-development.jpg', 'category' => 'Ecommerce', 'image_alt' => 'Ecommerce development'],
            3 => ['image' => 'assets/img/custom-business-system.png', 'category' => 'Enterprise Systems', 'image_alt' => 'Custom business systems'],
            4 => ['image' => 'assets/img/Software-Development-everything-you-need.png', 'category' => 'Custom Software', 'image_alt' => 'Software development'],
            5 => ['image' => 'assets/img/web-and-mobile-app-development.webp', 'category' => 'Mobile & Web', 'image_alt' => 'Web & Mobile App Development'],
            6 => ['image' => 'assets/img/reciepts-and-billing-automation.webp', 'category' => 'Finance & Billing', 'image_alt' => 'Receipt & Billing Automation'],
            7 => ['image' => 'assets/img/Administration-system.jpg', 'category' => 'Custom Solutions', 'image_alt' => 'Custom Digital Solutions'],
            8 => ['image' => 'assets/img/branding-and-visual-identity-design.jpg', 'category' => 'Design', 'image_alt' => 'Graphic & Branding Design'],
            9 => ['image' => 'assets/img/software-developer-services.jpg', 'category' => 'Maintenance', 'image_alt' => 'Website Maintenance'],
            10 => ['image' => 'assets/img/video-game-development.webp', 'category' => 'Games', 'image_alt' => 'Video Game Development'],
            11 => ['image' => 'assets/img/digital-books-and-publication.webp', 'category' => 'Publishing', 'image_alt' => 'Digital Books & Publications'],
            12 => ['image' => 'assets/img/AI-chatbots-for-customer-service.jpg', 'category' => 'AI & Automation', 'image_alt' => 'Chatbots & Smart Automation'],
            13 => ['image' => 'assets/img/system-intergration-and-payment.jpg', 'category' => 'Integration', 'image_alt' => 'System Integration & Payments'],
            14 => ['image' => 'assets/img/cybersecurity-and-audit.jpg', 'category' => 'Security', 'image_alt' => 'Cybersecurity & Audits'],
        ];
        
        $usdApprox = [
            1 => '$211 – $3,158',
            2 => '$316 – $4,737',
            3 => '$5,789 – $14,474',
            4 => '$3,947 – $11,842',
            5 => 'From $3,158',
            6 => '$921 – $2,368',
            7 => 'Contact for quote',
            8 => 'From $92',
            9 => 'From $47',
            10 => 'From $3,684',
            11 => 'From $316',
            12 => '$1,579 – $4,211',
            13 => '$1,053 – $4,737',
            14 => 'From $368',
        ];
        
        $services = array_map(function($s) use ($serviceImages, $usdApprox) {
            $id = (int)$s['id'];
            $mapped = $serviceImages[$id] ?? ['image' => 'assets/img/Technology-graphics.jpg', 'category' => 'General', 'image_alt' => $s['name']];
            
            // Clean up features (replace Windows line endings)
            $features = $s['features'] ?? '';
            $features = str_replace("\r\n", "\n", $features);
            $features = str_replace("\r", "\n", $features);
            $featuresArray = explode("\n", $features);
            
            return [
                'id' => $id,
                'name' => $s['name'],
                'category' => $mapped['category'],
                'description' => $s['description'],
                'features' => array_filter($featuresArray, fn($f) => !empty(trim($f))),
                'delivery_days' => (int)($s['delivery_days'] ?? 14),
                'price_min' => (float)($s['price_min'] ?? 0),
                'price_max' => $s['price_max'] !== null ? (float)$s['price_max'] : null,
                'price_note' => $s['price_note'] ?? '',
                'currency' => $s['currency'] ?? 'UGX',
                'image' => $mapped['image'],
                'image_alt' => $mapped['image_alt'],
                'usd_approx' => $usdApprox[$id] ?? '',
                'sort_order' => (int)($s['sort_order'] ?? $id)
            ];
        }, $dbServices);
    } else {
        // Use fallback data
        $services = require __DIR__ . '/data/services-data.php';
    }
} else {
    // Use fallback data
    $services = require __DIR__ . '/data/services-data.php';
}

// Sort services by sort_order
usort($services, fn($a, $b) => $a['sort_order'] <=> $b['sort_order']);

// Handle search and sort
$searchQuery = $_GET['search'] ?? '';
$sortBy = $_GET['sort'] ?? 'recommended';

// Filter services based on search
$filteredServices = array_filter($services, function($service) use ($searchQuery) {
    if (empty($searchQuery)) return true;
    $query = strtolower($searchQuery);
    return str_contains(strtolower($service['name']), $query) ||
           str_contains(strtolower($service['description']), $query) ||
           str_contains(strtolower($service['category']), $query) ||
           str_contains(strtolower(implode(' ', $service['features'])), $query);
});

// Sort services
switch ($sortBy) {
    case 'price_low':
        usort($filteredServices, fn($a, $b) => ($a['price_min'] ?? PHP_FLOAT_MAX) <=> ($b['price_min'] ?? PHP_FLOAT_MAX));
        break;
    case 'price_high':
        usort($filteredServices, fn($a, $b) => ($b['price_min'] ?? 0) <=> ($a['price_min'] ?? 0));
        break;
    case 'delivery_short':
        usort($filteredServices, fn($a, $b) => $a['delivery_days'] <=> $b['delivery_days']);
        break;
    case 'delivery_long':
        usort($filteredServices, fn($a, $b) => $b['delivery_days'] <=> $a['delivery_days']);
        break;
    case 'alpha':
        usort($filteredServices, fn($a, $b) => strcmp($a['name'], $b['name']));
        break;
    default:
        usort($filteredServices, fn($a, $b) => $a['sort_order'] <=> $b['sort_order']);
}

// Pagination
$perPage = 14;
$totalServices = count($filteredServices);
$totalPages = ceil($totalServices / $perPage);
$page = max(1, intval($_GET['page'] ?? 1));
$offset = ($page - 1) * $perPage;
$paginatedServices = array_slice($filteredServices, $offset, $perPage);
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="<?= htmlspecialchars($pageDescription) ?>">
    <meta name="keywords" content="software development, website development, mobile apps, custom software, ecommerce, business systems, cybersecurity, Uganda, Jinja">
    <meta name="author" content="Reagansoft Innovation">
    
    <meta property="og:type" content="website">
    <meta property="og:title" content="<?= htmlspecialchars($pageTitle) ?>">
    <meta property="og:description" content="<?= htmlspecialchars($pageDescription) ?>">
    <meta property="og:image" content="<?= SITE_URL ?>/assets/img/Technology-graphics.jpg">
    <meta property="og:url" content="<?= SITE_URL ?>/services">
    
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="<?= htmlspecialchars($pageTitle) ?>">
    <meta name="twitter:description" content="<?= htmlspecialchars($pageDescription) ?>">
    <title><?= htmlspecialchars($pageTitle) ?></title>
    
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@300;400;500;600;700&family=Sora:wght@400;500;600;700&display=swap" rel="stylesheet">
    
    <link rel="icon" type="image/png" sizes="32x32" href="<?= SITE_URL ?>/favicon-32x32.png">
    <link rel="icon" type="image/png" sizes="16x16" href="<?= SITE_URL ?>/favicon-16x16.png">
    <link rel="stylesheet" href="<?= SITE_URL ?>/assets/css/bootstrap.min.css">
    <link rel="stylesheet" href="<?= SITE_URL ?>/assets/css/animate.min.css">
    <link rel="stylesheet" href="<?= SITE_URL ?>/assets/css/style.css">
    <link rel="stylesheet" href="<?= SITE_URL ?>/assets/css/services.css">
    
    <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
    
    <style>
    --primary: #2563eb;
    --primary-dark: #1d4ed8;
    --secondary: #7c3aed;
    --accent: #06b6d4;
    --dark: #0f172a;
    --darker: #020617;
    --gray-50: #f8fafc;
    --gray-100: #f1f5f9;
    --gray-200: #e2e8f0;
    --gray-300: #cbd5e1;
    --gray-400: #94a3b8;
    --gray-500: #64748b;
    --gray-600: #475569;
    --gray-700: #334155;
    --gray-800: #1e293b;
    --gray-900: #0f172a;
    --white: #ffffff;
    --gradient-1: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    --gradient-2: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
    --gradient-3: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    --shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
    --shadow-2xl: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
    --radius-sm: 0.375rem;
    --radius: 0.5rem;
    --radius-lg: 0.75rem;
    --radius-xl: 1rem;
    --radius-2xl: 1.5rem;
    --radius-full: 9999px;
    
    body {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        background-color: #000;
        color: var(--white);
        overflow-x: hidden;
        line-height: 1.6;
    }
</style>
</head>
<body class="services-page">
    <!-- Header -->
    <?php include __DIR__ . '/includes/header.php'; ?>

    <main>
        <!-- Services Hero -->
        <section class="services-hero">
            <div class="slideshow">
                <?php foreach ($slideshowImages as $index => $image): ?>
                    <div class="slide <?php echo $index === 0 ? 'active' : ''; ?>" data-index="<?php echo $index; ?>">
                        <img src="<?php echo SITE_URL . '/' . $image['src']; ?>" alt="<?php echo htmlspecialchars($image['alt']); ?>" loading="<?php echo $index < 2 ? 'eager' : 'lazy'; ?>">
                    </div>
                <?php endforeach; ?>
            </div>
            
            <div class="content animate-fade-in">
                <h1>SERVICES</h1>
                <p>Everything you need to run and grow digitally.</p>
                <p>Fourteen focused service lines, delivered by one accountable team. Start with a single website or bring us the whole operation, the standard does not change.</p>
                <div class="cta-buttons animate-in">
                    <a href="#pricing" class="btn btn-primary">View All Services</a>
                    <a href="#contact" class="btn btn-secondary">Get a Quote</a>
                </div>
            </div>
            
            <div class="scene-counter animate-fade-in">
                <span id="slide-counter">01 / 04</span>
            </div>
            
            <div class="nav-arrows">
                <button class="nav-arrow prev-slide" aria-label="Previous slide">
                    <i class="fas fa-chevron-left"></i>
                </button>
                <button class="nav-arrow next-slide" aria-label="Next slide">
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
            
            <div class="indicators animate-fade-in">
                <?php foreach ($slideshowImages as $index => $image): ?>
                    <div class="indicator <?php echo $index === 0 ? 'active' : ''; ?>" data-index="<?php echo $index; ?>"></div>
                <?php endforeach; ?>
            </div>
        </section>

        <!-- Pricing Introduction -->
        <section class="pricing-intro">
            <div class="animate-in">
                <h2>How pricing works</h2>
                <p>Ranges shown are real starting points. After a short discovery call we confirm scope, milestones and a fixed quote.</p>
                <a href="#pricing-detail" class="btn btn-primary see-pricing-detail">See pricing detail</a>
            </div>
        </section>

        <!-- Studio Reel -->
        <section class="studio-reel">
            <div class="image-container">
                <img src="<?php echo SITE_URL . '/' . $studioReelImage; ?>" alt="Reagansoft Innovation team at the Jinja studio" loading="lazy">
            </div>
            <div class="content animate-in">
                <div class="meta">
                    <span>Studio reel</span>
                    <span class="scene-number">03 / 04</span>
                </div>
                <h2>Services</h2>
                <p class="subtitle">The people</p>
                <p>From a single website to the system that runs the whole operation.</p>
                <p>See the kind of work behind each service line: engineering, management systems, integrations and long-term support.</p>
            </div>
        </section>

        <!-- Compare Prices Section -->
        <section class="compare-prices" id="pricing">
            <div class="animate-in">
                <h2>Compare starting prices</h2>
                <p class="subtitle">All prices in Ugandan Shillings.</p>
                <p class="note">Start with a discovery call and receive a fixed quotation.</p>
                
                <div class="search-sort-container">
                    <div class="search-box">
                        <input type="text" id="service-search" placeholder="Search services, e.g. ecommerce, school, branding..." value="<?php echo htmlspecialchars($searchQuery); ?>">
                    </div>
                    <div class="sort-container">
                        <label for="service-sort">Sort:</label>
                        <select id="service-sort">
                            <option value="recommended" <?php echo $sortBy === 'recommended' ? 'selected' : ''; ?>>Recommended</option>
                            <option value="price_low" <?php echo $sortBy === 'price_low' ? 'selected' : ''; ?>>Price: lowest first</option>
                            <option value="price_high" <?php echo $sortBy === 'price_high' ? 'selected' : ''; ?>>Price: highest first</option>
                            <option value="delivery_short" <?php echo $sortBy === 'delivery_short' ? 'selected' : ''; ?>>Delivery: shortest first</option>
                            <option value="delivery_long" <?php echo $sortBy === 'delivery_long' ? 'selected' : ''; ?>>Delivery: longest first</option>
                            <option value="alpha" <?php echo $sortBy === 'alpha' ? 'selected' : ''; ?>>Alphabetical</option>
                        </select>
                    </div>
                </div>
                
                <div class="results-count animate-fade-in">
                    Showing <span id="results-count"><?php echo $totalServices; ?></span> of <?php echo count($services); ?> services
                </div>
                
                <div class="services-grid animate-in">
                    <?php foreach ($paginatedServices as $service): ?>
                        <div class="service-card" data-service-id="<?php echo $service['id']; ?>">
                            <div class="category"><?php echo htmlspecialchars($service['category']); ?></div>
                            <div class="image">
                                <img src="<?php echo SITE_URL . '/' . $service['image']; ?>" alt="<?php echo htmlspecialchars($service['image_alt']); ?>" loading="lazy">
                            </div>
                            <div class="content">
                                <h3><?php echo htmlspecialchars($service['name']); ?></h3>
                                <p><?php echo htmlspecialchars(substr($service['description'], 0, 120)) . (strlen($service['description']) > 120 ? '...' : ''); ?></p>
                                <div class="price">
                                    <span class="price-range">
                                        <?php if ($service['price_min'] !== null && $service['price_max'] !== null): ?>
                                            UGX <?= number_format($service['price_min'], 0) ?> – <?= number_format($service['price_max'], 0) ?>
                                        <?php elseif ($service['price_min'] !== null): ?>
                                            From UGX <?= number_format($service['price_min'], 0) ?>
                                        <?php else: ?>
                                            Contact for a quote
                                        <?php endif; ?>
                                    </span>
                                    <span class="delivery">
                                        <i class="fas fa-clock"></i> <?= $service['delivery_days']; ?> days
                                    </span>
                                </div>
                                <div class="details-btn">
                                    <a href="#" class="details-link" data-service-id="<?php echo $service['id']; ?>">
                                        Details <i class="fas fa-arrow-right"></i>
                                    </a>
                                </div>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
                
                <?php if ($totalPages > 1): ?>
                    <div class="pagination animate-in">
                        <?php if ($page > 1): ?>
                            <a href="?page=<?php echo $page - 1; ?>&search=<?php echo urlencode($searchQuery); ?>&sort=<?php echo $sortBy; ?>" class="prev">&laquo;</a>
                        <?php else: ?>
                            <span class="disabled">&laquo;</span>
                        <?php endif; ?>
                        
                        <?php for ($i = 1; $i <= $totalPages; $i++): ?>
                            <?php if ($i === $page): ?>
                                <span class="active"><?php echo $i; ?></span>
                            <?php else: ?>
                                <a href="?page=<?php echo $i; ?>&search=<?php echo urlencode($searchQuery); ?>&sort=<?php echo $sortBy; ?>"><?php echo $i; ?></a>
                            <?php endif; ?>
                        <?php endfor; ?>
                        
                        <?php if ($page < $totalPages): ?>
                            <a href="?page=<?php echo $page + 1; ?>&search=<?php echo urlencode($searchQuery); ?>&sort=<?php echo $sortBy; ?>" class="next">&raquo;</a>
                        <?php else: ?>
                            <span class="disabled">&raquo;</span>
                        <?php endif; ?>
                    </div>
                <?php endif; ?>
            </div>
        </section>

        <!-- Engineering Stack -->
        <section class="engineering-stack">
            <div class="animate-in">
                <h2>Engineering stack</h2>
                <p class="subtitle">One stack, chosen for the long run.</p>
                <p class="description">
                    We keep the stack deliberately practical: React and TypeScript for the interface, PHP 8 and MySQL for the service layer, and REST APIs where systems need to talk to each other. That makes the work easier to host, easier to hand over and easier for another developer to maintain later.
                </p>
                <p class="statement">
                    We choose tools per project, not by trend. If a simpler stack will run more reliably for your team, we will say so before the quote is written.
                </p>
                
                <div class="tech-grid">
                    <div class="tech-item"><span class="icon">R</span><span>React</span></div>
                    <div class="tech-item"><span class="icon">T</span><span>TypeScript</span></div>
                    <div class="tech-item"><span class="icon">P</span><span>PHP 8</span></div>
                    <div class="tech-item"><span class="icon">M</span><span>MySQL</span></div>
                    <div class="tech-item"><span class="icon">A</span><span>REST APIs</span></div>
                    <div class="tech-item"><span class="icon">D</span><span>Docker</span></div>
                    <div class="tech-item"><span class="icon">L</span><span>Linux</span></div>
                    <div class="tech-item"><span class="icon">G</span><span>Git</span></div>
                </div>
                
                <div class="infrastructure-status">
                    <div style="text-align: center; margin-bottom: 1.5rem;">
                        <p style="color: rgba(255,255,255,0.6); font-size: 0.875rem;">Infrastructure Status Preview (Illustrative)</p>
                    </div>
                    <div class="status-item"><span>API</span><div class="status-dot"></div><span>healthy</span></div>
                    <div class="status-item"><span>DB</span><div class="status-dot"></div><span>healthy</span></div>
                    <div class="status-item"><span>CDN</span><div class="status-dot"></div><span>healthy</span></div>
                </div>
            </div>
        </section>

        <!-- CTA Section -->
        <section class="cta-section animate-in">
            <h2>Ready to start your project?</h2>
            <p>Get in touch with our team to discuss your requirements and receive a detailed proposal.</p>
            <div class="cta-buttons">
                <a href="<?= SITE_URL ?>/contact" class="btn btn-primary">Contact Us</a>
                <a href="#pricing" class="btn btn-secondary">View Services</a>
            </div>
        </section>

        <div class="footer-spacing"></div>
    </main>

    <!-- Service Detail Modal -->
    <div id="service-modal" class="modal">
        <div class="modal-content">
            <button class="modal-close" aria-label="Close modal">&times;</button>
            <div class="modal-body">
                <div id="modal-service-content"></div>
            </div>
        </div>
    </div>

    <!-- Pricing Detail Modal -->
    <div id="pricing-detail-modal" class="modal">
        <div class="modal-content">
            <button class="modal-close" aria-label="Close modal">&times;</button>
            <div class="modal-body">
                <h2>How Pricing Works</h2>
                <div class="category" style="margin-bottom: 1.5rem;">Transparent and Fixed</div>
                <div class="description">
                    <p><strong>Starting Prices:</strong> The ranges shown for each service are real starting points based on typical project scopes. These are not estimates - they're actual baseline prices for standard implementations.</p>
                    <p style="margin-top: 1rem;"><strong>Scope Discovery:</strong> We begin with a discovery call to understand your specific requirements. This helps us identify exactly what needs to be built and how complex the solution needs to be.</p>
                    <p style="margin-top: 1rem;"><strong>Milestones:</strong> For larger projects, we break the work into clear milestones. Each milestone has its own deliverables and timeline, ensuring you can see progress throughout the project.</p>
                    <p style="margin-top: 1rem;"><strong>Fixed Quotation:</strong> After the discovery call, we provide a detailed, fixed-price quotation. This means the price we agree on won't change - you know exactly what you'll pay upfront.</p>
                    <p style="margin-top: 1rem;"><strong>Custom Requirements:</strong> If your project has unique or complex needs, the final price may differ from the starting ranges shown. We'll always discuss this with you before finalizing the quote.</p>
                    <p style="margin-top: 1rem;"><strong>Delivery Timelines:</strong> The delivery times shown are estimates for standard projects. Complex or custom projects may take longer, which will be reflected in your detailed quotation.</p>
                </div>
                <p style="margin-top: 1.5rem; color: rgba(255,255,255,0.6);">
                    All prices are in Ugandan Shillings (UGX). USD equivalents are approximate and for reference only.
                </p>
                <div class="actions" style="margin-top: 2rem;">
                    <button class="btn btn-primary modal-close-btn">Close</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Footer -->
    <?php include __DIR__ . '/includes/footer.php'; ?>

    <!-- Font Awesome -->
    <script src="https://kit.fontawesome.com/a076d05399.js" crossorigin="anonymous"></script>
    
    <!-- JavaScript Libraries -->
    <script src="<?= SITE_URL ?>/assets/js/jquery.min.js"></script>
    <script src="<?= SITE_URL ?>/assets/js/bootstrap.bundle.min.js"></script>
    
    <!-- Services JavaScript -->
    <script>
        // Pass PHP data to JavaScript
        window.servicesData = <?php echo json_encode($services); ?>;
        window.SITE_URL = '<?php echo SITE_URL; ?>';
    </script>
    <script src="<?= SITE_URL ?>/assets/js/services.js"></script>
</body>
</html>
