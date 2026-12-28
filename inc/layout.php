<?php
/**
 * REAGANSOFT INNOVATION - MAIN LAYOUT FILE
 * Premium design system with AI Robot, 3D Graphics, and Modern Typography
 */

// Start output buffering
ob_start();

// Set default charset
header('Content-Type: text/html; charset=utf-8');
?>
<!DOCTYPE html>
<html lang="en" prefix="og: https://ogp.me/ns#">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover">
    <meta name="HandheldFriendly" content="True">
    <meta name="MobileOptimized" content="320">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    
    <!-- Preconnect to external resources -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link rel="preconnect" href="https://cdn.jsdelivr.net">
    
    <!-- Primary Meta Tags -->
    <title><?= e($title ?? 'Reagansoft Innovation Limited - Professional Software Development in Jinja, Uganda') ?></title>
    <meta name="description" content="<?= e($desc ?? 'Reagansoft Innovation Limited - Expert software development, web design, mobile apps, AI solutions, and digital transformation services in Jinja, Uganda. Founded by Reagan Otema (BSc Software Development, BYU - Idaho).') ?>">
    <meta name="keywords" content="<?= e($keywords ?? 'software development, web design, mobile apps, Jinja, Uganda, Reagansoft Innovation, custom software, school management system, hotel management system, ERP, AI solutions, cybersecurity') ?>">
    <meta name="author" content="Reagansoft Innovation Limited">
    
    <!-- Open Graph / Social Media Meta Tags -->
    <meta property="og:type" content="<?= $og_type ?? 'website' ?>">
    <meta property="og:title" content="<?= e($og_title ?? $title ?? 'Reagansoft Innovation Limited') ?>">
    <meta property="og:description" content="<?= e($og_desc ?? $desc ?? 'Reagansoft Innovation Limited - Expert software development and digital transformation services in Jinja, Uganda.') ?>">
    <meta property="og:url" content="<?= $og_url ?? (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . ($_SERVER['REQUEST_URI'] ?? '') ?>">
    <meta property="og:site_name" content="Reagansoft Innovation Limited">
    <meta property="og:locale" content="en_US">
    
    <!-- Logo and Branding -->
    <meta property="og:image" content="<?= app_url('assets/img/reagansoft-logo.jpg') ?>">
    <meta property="og:image:alt" content="Reagansoft Innovation Limited Logo">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    
    <!-- Business Information -->
    <meta name="business:contact:phone" content="+256 772 514889">
    <meta name="business:contact:email" content="reaganotema@reagansoftinnovation.co.ug">
    <meta name="business:contact:address" content="Jinja, Uganda">
    
    <!-- Theme Color -->
    <meta name="theme-color" content="#062a4a">
    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
    <meta name="apple-mobile-web-app-capable" content="yes">
    
    <!-- Mobile App Icons -->
    <link rel="icon" type="image/png" sizes="16x16" href="<?= app_url('assets/icons/favicon-16x16.png') ?>">
    <link rel="icon" type="image/png" sizes="32x32" href="<?= app_url('assets/icons/favicon-32x32.png') ?>">
    <link rel="icon" type="image/png" sizes="48x48" href="<?= app_url('assets/icons/favicon-48x48.png') ?>">
    <link rel="icon" type="image/png" sizes="180x180" href="<?= app_url('assets/icons/apple-touch-icon.png') ?>">
    <link rel="icon" type="image/png" sizes="192x192" href="<?= app_url('assets/icons/android-chrome-192x192.png') ?>">
    <link rel="icon" type="image/png" sizes="512x512" href="<?= app_url('assets/icons/android-chrome-512x512.png') ?>">
    <link rel="apple-touch-icon" sizes="180x180" href="<?= app_url('assets/icons/apple-touch-icon.png') ?>">
    <link rel="manifest" href="<?= app_url('manifest.json') ?>">
    <link rel="mask-icon" href="<?= app_url('assets/icons/safari-pinned-tab.svg') ?>" color="#00d4aa">
    
    <!-- Canonical URL -->
    <link rel="canonical" href="<?= $canonical ?? (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . $_SERVER['REQUEST_URI'] ?>">
    
    <!-- PWA Manifest -->
    <link rel="manifest" href="<?= app_url('manifest.json') ?>">
    
    <!-- Fonts - Premium Typography -->
    <!-- Sora: Major headlines and display headings -->
    <link rel="preload" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap" as="style" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap"></noscript>
    
    <!-- Inter: Body text, descriptions and interface content -->
    <link rel="preload" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" as="style" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"></noscript>
    
    <!-- IBM Plex Mono: Technical labels and software-related accents -->
    <link rel="preload" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap" as="style" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap"></noscript>
    
    <!-- Three.js for 3D Graphics (loaded asynchronously) -->
    <script>
        // Load Three.js asynchronously
        window.THREE_LOADED = false;
        function loadThreeJS() {
            if (window.THREE_LOADED) return Promise.resolve();
            return new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
                script.onload = () => {
                    window.THREE_LOADED = true;
                    resolve();
                };
                script.onerror = reject;
                script.async = true;
                document.head.appendChild(script);
            });
        }
    </script>
    
    <!-- Main Stylesheet - Premium Design System -->
    <link rel="stylesheet" href="<?= app_url('assets/css/premium-design.css') ?>">
    
    <!-- Favicon -->
    <link rel="icon" type="image/jpg" href="<?= logo_url() ?>">
    
    <!-- No JavaScript fallback -->
    <noscript>
        <style>
            .js-only { display: none !important; }
            .no-js-warning {
                display: block !important;
                position: fixed;
                bottom: 0;
                left: 0;
                right: 0;
                background: #ffcc00;
                color: #000;
                padding: 16px;
                text-align: center;
                z-index: 9999;
            }
        </style>
    </noscript>
    
    <!-- Google Analytics (if enabled) -->
    <?php if (defined('GOOGLE_ANALYTICS_ID') && GOOGLE_ANALYTICS_ID): ?>
        <script async src="https://www.googletagmanager.com/gtag/js?id=<?= e(GOOGLE_ANALYTICS_ID) ?>"></script>
        <script>
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', <?= json_encode(GOOGLE_ANALYTICS_ID) ?>);
        </script>
    <?php endif; ?>
    
    <!-- Custom head content (for child templates) -->
    <?= $head ?? '' ?>
</head>

<body class="font-sans antialiased">
    <!-- Skip Link for Accessibility -->
    <a href="#main-content" class="skip-link">Skip to main content</a>
    
    <!-- No JavaScript Warning -->
    <div class="no-js-warning" style="display: none;">
        <strong>JavaScript is disabled in your browser.</strong> Some features of this website may not work properly. Please enable JavaScript for the best experience.
    </div>
    
    <!-- AI Robot Assistant Launcher -->
    <div id="ai-robot-launcher-container"></div>
    
    <!-- Main Navigation -->
    <?php require __DIR__ . '/navbar.php'; ?>
    
    <!-- Main Content -->
    <main id="main-content" class="main-content">
        <?= $content ?? '' ?>
    </main>
    
    <!-- Footer -->
    <?php require __DIR__ . '/footer.php'; ?>
    
    <!-- AI Robot Assistant Script -->
    <script src="<?= app_url('assets/js/ai-robot.js') ?>"></script>
    
    <!-- Main Application Script -->
    <script>
        // Initialize application when DOM is ready
        document.addEventListener('DOMContentLoaded', function() {
            // Remove no-JS warning
            const noJSWarning = document.querySelector('.no-js-warning');
            if (noJSWarning) {
                noJSWarning.style.display = 'none';
            }
            
            // Initialize AI Robot
            if (typeof initAIRobot === 'function') {
                initAIRobot();
            }
            
            // Initialize scroll-triggered animations
            initScrollAnimations();
            
            // Initialize Three.js robot if needed
            if (typeof create3DRobot === 'function') {
                loadThreeJS().catch(() => {
                    console.warn('Three.js failed to load. Using fallback.');
                });
            }
        });
        
        // Scroll-triggered animations
        function initScrollAnimations() {
            const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                        // Optional: unobserve after animation
                        // observer.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.1,
                rootMargin: '0px 0px -20px 0px'
            });
            
            reveals.forEach(reveal => observer.observe(reveal));
        }
        
        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                const target = document.querySelector(targetId);
                
                if (target && targetId !== '#') {
                    e.preventDefault();
                    const headerOffset = 80;
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    
                    window.scrollTo({
                        top: offsetPosition,
                        behavior: 'smooth'
                    });
                    
                    // Close mobile menu if open
                    const navbarToggle = document.querySelector('.navbar-toggle');
                    const navbarCollapse = document.querySelector('.navbar-collapse');
                    if (navbarToggle && navbarCollapse) {
                        navbarToggle.classList.remove('active');
                        navbarCollapse.classList.remove('active');
                    }
                }
            });
        });
        
        // Navbar scroll effect
        window.addEventListener('scroll', function() {
            const navbar = document.querySelector('.navbar');
            if (navbar) {
                if (window.scrollY > 50) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
            }
        });
        
        // Mobile menu toggle
        document.addEventListener('DOMContentLoaded', function() {
            const navbarToggle = document.querySelector('.navbar-toggle');
            const navbarCollapse = document.querySelector('.navbar-collapse');
            
            if (navbarToggle && navbarCollapse) {
                navbarToggle.addEventListener('click', function() {
                    this.classList.toggle('active');
                    navbarCollapse.classList.toggle('active');
                });
                
                // Close menu when clicking outside
                document.addEventListener('click', function(e) {
                    if (!navbarToggle.contains(e.target) && !navbarCollapse.contains(e.target)) {
                        navbarToggle.classList.remove('active');
                        navbarCollapse.classList.remove('active');
                    }
                });
            }
        });
    </script>
    
    <!-- Page-specific scripts -->
    <?= $scripts ?? '' ?>
</body>
</html>
<?php
// Flush output buffer
$content = ob_get_clean();
echo $content;
