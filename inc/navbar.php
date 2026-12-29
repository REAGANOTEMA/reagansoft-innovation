<?php
/**
 * REAGANSOFT INNOVATION - PREMIUM NAVBAR
 * Modern navigation with AI Robot launcher integration
 */

// Get current page
$current_page = $_SERVER['REQUEST_URI'] ?? '/';
$current_page = parse_url($current_page, PHP_URL_PATH);
$current_page = basename($current_page) ?: 'index.php';

// Navigation items
$nav_items = [
    ['url' => 'index.php', 'label' => 'Home', 'icon' => 'home'],
    ['url' => 'about.php', 'label' => 'About', 'icon' => 'info'],
    ['url' => 'services.php', 'label' => 'Services', 'icon' => 'grid'],
    ['url' => 'projects.php', 'label' => 'Projects', 'icon' => 'briefcase'],
    ['url' => 'pricing.php', 'label' => 'Pricing', 'icon' => 'tag'],
    ['url' => 'contact.php', 'label' => 'Contact', 'icon' => 'mail'],
];

// Client portal links (for authenticated users)
$client_nav = [];
if (is_logged_in()) {
    $user = current_user();
    if ($user && $user['role'] === 'client') {
        $client_nav = [
            ['url' => 'client/index.php', 'label' => 'Client Portal', 'icon' => 'user'],
            ['url' => 'client/checkout.php', 'label' => 'Checkout', 'icon' => 'shop'],
        ];
    }
    
    if ($user && ($user['role'] === 'admin' || $user['role'] === 'staff')) {
        $client_nav = [
            ['url' => 'admin/index.php', 'label' => 'Admin', 'icon' => 'shield'],
        ];
    }
}

// Merge main nav with client nav
if (!empty($client_nav)) {
    $nav_items = array_merge($nav_items, $client_nav);
}

// Auth links
$auth_links = [];
if (!is_logged_in()) {
    $auth_links = [
        ['url' => 'login.php', 'label' => 'Login', 'icon' => 'log-in', 'class' => 'nav-auth'],
        ['url' => 'register.php', 'label' => 'Register', 'icon' => 'user-plus', 'class' => 'nav-auth btn btn-primary btn-sm'],
    ];
} else {
    $auth_links = [
        ['url' => 'logout.php', 'label' => 'Logout', 'icon' => 'log-out', 'class' => 'nav-auth'],
    ];
}

// Company info
$company_tagline = settings('company_tagline', 'Innovating today for a smarter tomorrow.');
?>

<!-- PREMIUM NAVBAR -->
<nav class="navbar" role="navigation" aria-label="Main Navigation">
    <div class="navbar-inner">
        <!-- Logo and Brand -->
        <a class="navbar-brand" href="<?= app_url('index.php') ?>" aria-label="Reagansoft Innovation Limited Home">
            <img src="<?= logo_url('real') ?>" alt="Reagansoft Innovation Limited Logo" class="logo" loading="lazy" decoding="async">
            <span class="mobile-brand-text">
                <span class="tagline"><?= e($company_tagline) ?></span>
                <span class="tagline brand-location">Jinja, Uganda</span>
            </span>
        </a>
        
        <!-- Desktop Navigation -->
        <ul class="navbar-nav" role="menubar">
            <?php foreach ($nav_items as $index => $item): 
                $is_active = ($current_page === $item['url'] || 
                           (strpos($current_page, '?') !== false && strstr($current_page, $item['url'], true) === $item['url']));
                $url = app_url($item['url']);
                $class = 'nav-link' . ($is_active ? ' active' : '') . ($item['class'] ?? '');
                $aria = $is_active ? 'aria-current="page"' : '';
                
                // Check if this is a client/admin link
                $is_client_link = isset($item['url']) && (strpos($item['url'], 'client/') === 0 || strpos($item['url'], 'admin/') === 0);
                
                // Only show auth-required links to logged-in users
                if ($is_client_link && !is_logged_in()) {
                    continue;
                }
                
                // Skip client/admin links in mobile view (will be in dropdown)
                if ($is_client_link && isset($item['mobile']) && $item['mobile'] === false) {
                    continue;
                }
            ?>
                <li role="none">
                    <a href="<?= e($url) ?>" class="<?= e($class) ?>" <?= $aria ?> role="menuitem">
                        <?= icon($item['icon']) ?> <span><?= e($item['label']) ?></span>
                    </a>
                </li>
            <?php endforeach; ?>
            
            <!-- Authentication Links -->
            <?php foreach ($auth_links as $item): 
                $url = app_url($item['url']);
                $class = 'nav-link ' . ($item['class'] ?? '');
            ?>
                <li role="none">
                    <a href="<?= e($url) ?>" class="<?= e($class) ?>" role="menuitem">
                        <?= icon($item['icon']) ?> <span><?= e($item['label']) ?></span>
                    </a>
                </li>
            <?php endforeach; ?>
            
            <!-- AI Robot Launcher Button -->
            <li role="none" class="js-only">
                <button 
                    type="button" 
                    class="nav-link ai-nav-launcher" 
                    onclick="if (typeof AIRobot !== 'undefined') AIRobot.toggle()"
                    title="AI Assistant"
                    role="menuitem"
                    aria-label="Open AI Assistant"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M12 2a7 7 0 0 0-7 7c0 6 7 13 7 13s7-7 7-13a7 7 0 0 0-7-7z"/>
                        <circle cx="12" cy="9" r="2.5"/>
                        <path d="M12 1v4"/>
                        <path d="M12 17v4"/>
                        <path d="M8 11h8"/>
                    </svg>
                    <span>AI</span>
                </button>
            </li>
        </ul>
        
        <!-- Mobile Menu Toggle -->
        <button class="navbar-toggle" aria-label="Toggle navigation" aria-expanded="false" aria-controls="mobile-menu">
            <span class="bar"></span>
            <span class="bar"></span>
            <span class="bar"></span>
        </button>
    </div>
    
    <!-- Mobile Navigation Menu -->
    <div class="navbar-collapse" id="mobile-menu" role="menu">
        <div class="mobile-nav-header">
            <a class="navbar-brand" href="<?= app_url('index.php') ?>" aria-label="Reagansoft Innovation Limited Home">
                <img src="<?= logo_url('real') ?>" alt="Reagansoft Innovation Limited" class="logo" loading="lazy">
                <div class="mobile-brand-text">
                    <span class="tagline text-sm"><?= e($company_tagline) ?></span>
                    <span class="tagline brand-location">Jinja, Uganda</span>
                </div>
            </a>
        </div>
        
        <ul class="mobile-nav-list" role="menubar">
            <?php foreach ($nav_items as $index => $item): 
                $is_active = ($current_page === $item['url'] || 
                           (strpos($current_page, '?') !== false && strstr($current_page, $item['url'], true) === $item['url']));
                $url = app_url($item['url']);
                $class = ($is_active ? 'active' : '');
                $aria = $is_active ? 'aria-current="page"' : '';
                
                // Check if this is a client/admin link
                $is_client_link = isset($item['url']) && (strpos($item['url'], 'client/') === 0 || strpos($item['url'], 'admin/') === 0);
                
                // Only show auth-required links to logged-in users
                if ($is_client_link && !is_logged_in()) {
                    continue;
                }
            ?>
                <li role="none">
                    <a href="<?= e($url) ?>" class="mobile-nav-link <?= e($class) ?>" <?= $aria ?> role="menuitem">
                        <?= icon($item['icon']) ?> <span><?= e($item['label']) ?></span>
                    </a>
                </li>
            <?php endforeach; ?>
            
            <!-- Mobile Auth Links -->
            <?php foreach ($auth_links as $item): 
                $url = app_url($item['url']);
                $class = 'mobile-nav-link ' . ($item['class'] ?? '');
            ?>
                <li role="none">
                    <a href="<?= e($url) ?>" class="<?= e($class) ?>" role="menuitem">
                        <?= icon($item['icon']) ?> <span><?= e($item['label']) ?></span>
                    </a>
                </li>
            <?php endforeach; ?>
            
            <!-- Mobile AI Robot Button -->
            <li role="none" class="js-only">
                <button 
                    type="button" 
                    class="mobile-nav-link ai-nav-launcher" 
                    onclick="if (typeof AIRobot !== 'undefined') AIRobot.toggle()"
                    title="AI Assistant"
                    role="menuitem"
                    aria-label="Open AI Assistant"
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M12 2a7 7 0 0 0-7 7c0 6 7 13 7 13s7-7 7-13a7 7 0 0 0-7-7z"/>
                        <circle cx="12" cy="9" r="2.5"/>
                        <path d="M12 1v4"/>
                        <path d="M12 17v4"/>
                        <path d="M8 11h8"/>
                    </svg>
                    <span>AI Assistant</span>
                </button>
            </li>
            
            <!-- Contact Info in Mobile Menu -->
            <li role="none" class="mobile-contact-info">
                <div class="mobile-contact">
                    <span class="text-sm text-muted">Contact Us</span>
                    <div class="mobile-contact-items">
                        <a href="tel:+256772514889" class="mobile-contact-item">
                            <?= icon('phone') ?> +256 772 514889
                        </a>
                        <a href="mailto:reaganotema@reagansoftinnovation.co.ug" class="mobile-contact-item">
                            <?= icon('mail') ?> reaganotema@reagansoftinnovation.co.ug
                        </a>
                        <span class="mobile-contact-item">
                            <?= icon('pin') ?> Jinja, Uganda
                        </span>
                    </div>
                </div>
            </li>
        </ul>
    </div>
</nav>

<!-- Additional CSS for Navbar -->
<style>
    /* Navbar Brand Styling */
    .navbar-brand {
        display: flex;
        align-items: center;
        gap: 12px;
        text-decoration: none;
    }
    
    .navbar-brand .logo {
        height: 40px;
        width: auto;
        object-fit: contain;
    }
    
    .navbar-brand .brand-text {
        font-family: var(--font-sora);
        font-size: 1.25rem;
        font-weight: 800;
        color: var(--text);
        letter-spacing: -0.02em;
    }
    
    .navbar-brand .tagline {
        font-family: var(--font-inter);
        font-size: 0.75rem;
        font-style: italic;
        color: var(--text-muted);
    }
    
    @media (min-width: 768px) {
        .navbar-brand .tagline {
            display: block;
        }
    }
    
    @media (max-width: 767px) {
        .navbar-brand .tagline {
            display: none;
        }

        .navbar > .navbar-inner > .navbar-brand .tagline {
            display: block;
        }

        .navbar > .navbar-inner > .navbar-brand .logo {
            height: 48px;
            max-width: 64px;
        }

        .navbar > .navbar-inner > .navbar-brand .mobile-brand-text {
            min-width: 0;
            max-width: 42vw;
        }

        .navbar > .navbar-inner > .navbar-brand .tagline:not(.brand-location) {
            font-size: clamp(0.6rem, 2.4vw, 0.7rem);
            line-height: 1.25;
        }
    }
    
    /* AI Nav Launcher */
    .ai-nav-launcher {
        display: flex;
        align-items: center;
        gap: 6px;
        font-weight: 600;
        color: var(--primary);
    }
    
    .ai-nav-launcher:hover {
        color: var(--primary-dark);
        background: rgba(0, 212, 170, 0.1);
    }
    
    /* Mobile Navbar */
    .mobile-nav-header {
        padding: 16px 20px;
        border-bottom: 1px solid var(--line);
    }
    
    .mobile-nav-header .navbar-brand {
        gap: 12px;
    }
    
    .mobile-nav-header .logo {
        height: 44px;
    }
    
    .mobile-brand-text {
        display: flex;
        flex-direction: column;
    }

    .mobile-nav-header .tagline {
        display: block;
        line-height: 1.35;
    }

    .navbar-brand .brand-location {
        margin-top: 2px;
        font-size: 0.6875rem;
        font-style: normal;
        text-transform: uppercase;
        letter-spacing: 0.12em;
    }
    
    .mobile-brand-text .brand-text {
        font-size: 1.125rem;
    }
    
    .mobile-nav-list {
        list-style: none;
        padding: 0;
        margin: 0;
    }
    
    .mobile-nav-link {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 14px 20px;
        font-family: var(--font-inter);
        font-size: 0.9375rem;
        font-weight: 600;
        color: var(--text);
        text-decoration: none;
        border-bottom: 1px solid var(--line);
        transition: all var(--transition);
    }
    
    .mobile-nav-link:last-child {
        border-bottom: none;
    }
    
    .mobile-nav-link:hover {
        background: var(--bg-soft);
        color: var(--primary);
    }
    
    .mobile-nav-link.active {
        background: rgba(0, 212, 170, 0.1);
        color: var(--primary);
        border-left: 4px solid var(--primary);
    }
    
    /* Mobile Contact Info */
    .mobile-contact-info {
        padding: 16px 20px;
    }
    
    .mobile-contact {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }
    
    .mobile-contact .text-sm {
        font-size: 0.875rem;
    }
    
    .mobile-contact-items {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }
    
    .mobile-contact-item {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 0.875rem;
        color: var(--text-2);
        padding: 8px 12px;
        background: var(--bg-soft);
        border-radius: var(--radius);
        transition: all var(--transition);
    }
    
    .mobile-contact-item:hover {
        background: var(--bg-2);
    }
    
    .mobile-contact-item a {
        color: inherit;
        text-decoration: none;
    }
    
    /* Navbar Toggle Styling */
    .navbar-toggle {
        display: none;
        flex-direction: column;
        gap: 5px;
        padding: 8px;
        background: transparent;
        border: none;
        cursor: pointer;
        z-index: 1001;
    }
    
    .navbar-toggle .bar {
        width: 24px;
        height: 2px;
        background: var(--text);
        border-radius: 2px;
        transition: all var(--transition);
    }
    
    .navbar-toggle.active .bar:nth-child(1) {
        transform: translateY(6px) rotate(45deg);
    }
    
    .navbar-toggle.active .bar:nth-child(2) {
        opacity: 0;
    }
    
    .navbar-toggle.active .bar:nth-child(3) {
        transform: translateY(-6px) rotate(-45deg);
    }
    
    @media (max-width: 991px) {
        .navbar-toggle {
            display: flex;
        }
        
        .navbar-nav {
            display: none;
        }
        
        .navbar-collapse {
            position: fixed;
            top: var(--header-height);
            left: 0;
            right: 0;
            background: rgba(255, 255, 255, 0.98);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            padding: 0;
            box-shadow: var(--shadow-xl);
            transform: translateY(-100%);
            opacity: 0;
            visibility: hidden;
            transition: all var(--transition);
            z-index: 999;
            max-height: 80vh;
            overflow-y: auto;
        }
        
        .navbar-collapse.active {
            transform: translateY(0);
            opacity: 1;
            visibility: visible;
        }
        
        .navbar.scrolled .navbar-collapse {
            top: var(--header-height);
        }
    }
    
    /* Scrolled Navbar */
    .navbar.scrolled {
        height: var(--header-height);
        box-shadow: var(--shadow);
    }
    
    /* Mobile navbar adjustments */
    @media (max-width: 767px) {
        .navbar-inner {
            padding: 0 16px;
        }
        
        .navbar.scrolled {
            height: var(--header-height-mobile);
        }
        
        .navbar-toggle {
            padding: 6px;
        }
        
        .navbar-collapse {
            top: var(--header-height-mobile);
        }
        
        .navbar.scrolled .navbar-collapse {
            top: var(--header-height-mobile);
        }
    }
</style>
