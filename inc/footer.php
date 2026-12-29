<?php
/**
 * REAGANSOFT INNOVATION - PREMIUM FOOTER
 * Complete international software-company footer design
 */

// Get company information
$company_tagline = settings('company_tagline', 'Innovating today for a smarter tomorrow.');
$company_address = settings('company_address', 'Jinja, Uganda');
$company_phone = settings('company_phone', '+256 772 514889');
$company_whatsapp = settings('company_whatsapp', $company_phone);
$company_email = settings('company_email', 'reaganotema@reagansoftinnovation.co.ug');

// Get projects delivered count
$projects_delivered = max(0, (int)settings('projects_delivered_count', '100'));

// Navigation links
$main_nav = [
    ['url' => 'index.php', 'label' => 'Home', 'icon' => 'home'],
    ['url' => 'about.php', 'label' => 'About Us', 'icon' => 'info'],
    ['url' => 'services.php', 'label' => 'Services', 'icon' => 'grid'],
    ['url' => 'projects.php', 'label' => 'Projects', 'icon' => 'briefcase'],
    ['url' => 'pricing.php', 'label' => 'Pricing', 'icon' => 'tag'],
    ['url' => 'contact.php', 'label' => 'Contact', 'icon' => 'mail'],
];

// Service links
$service_links = [
    ['url' => 'services.php#custom-software-systems', 'label' => 'Custom Software Systems'],
    ['url' => 'services.php#website-design-development', 'label' => 'Website Design & Development'],
    ['url' => 'services.php#mobile-app-development', 'label' => 'Mobile App Development'],
    ['url' => 'services.php#school-management-systems', 'label' => 'School Management Systems'],
    ['url' => 'services.php#hotel-management-systems', 'label' => 'Hotel Management Systems'],
    ['url' => 'services.php#business-erp-automation', 'label' => 'Business ERP & Automation'],
    ['url' => 'services.php#church-management-platforms', 'label' => 'Church Management Platforms'],
    ['url' => 'services.php#ai-software-automation', 'label' => 'AI Software & Automation'],
    ['url' => 'services.php#cybersecurity-solutions', 'label' => 'Cybersecurity Solutions'],
    ['url' => 'services.php#lost-phone-tracking', 'label' => 'Lost Phone Tracking'],
    ['url' => 'services.php#developer-training', 'label' => 'Developer Training'],
];

// Social media links
$social_links = [
    ['url' => 'https://facebook.com/reagansoftinnovation', 'icon' => 'facebook', 'label' => 'Facebook'],
    ['url' => 'https://twitter.com/reagansoft', 'icon' => 'twitter', 'label' => 'Twitter'],
    ['url' => 'https://linkedin.com/company/reagansoft-innovation', 'icon' => 'linkedin', 'label' => 'LinkedIn'],
    ['url' => 'https://instagram.com/reagansoftinnovation', 'icon' => 'instagram', 'label' => 'Instagram'],
    ['url' => 'https://wa.me/' . preg_replace('/\D+/', '', $company_whatsapp), 'icon' => 'whatsapp', 'label' => 'WhatsApp'],
];

// Get current year
$current_year = date('Y');
?>

<!-- PREMIUM FOOTER -->
<footer class="footer" role="contentinfo">
    <div class="footer-inner">
        <!-- Footer Grid -->
        <div class="footer-grid">
            <!-- Brand Section -->
            <div class="footer-brand-col">
                <a class="footer-brand" href="<?= app_url('index.php') ?>" aria-label="Reagansoft Innovation Limited Home">
                    <img src="<?= logo_url('real', true) ?>" alt="Reagansoft Innovation Limited Logo" class="logo" loading="lazy" decoding="async">
                    <span class="tagline"><?= e($company_tagline) ?></span>
                    <span class="tagline brand-location">Jinja, Uganda</span>
                </a>
                <p class="footer-brand-description">
                    We turn ideas and everyday business processes into practical digital products. 
                    Based in <?= e($company_address) ?>, serving clients across Uganda and beyond.
                </p>
                <div class="footer-social" aria-label="Social media">
                    <?php foreach ($social_links as $item): ?>
                        <a href="<?= e($item['url']) ?>" target="_blank" rel="noopener noreferrer" aria-label="<?= e($item['label']) ?>">
                            <?= e($item['label']) ?>
                        </a>
                    <?php endforeach; ?>
                </div>
                <div class="footer-stats">
                    <div class="footer-stat">
                        <span class="stat-number"><?= number_format($projects_delivered) ?>+</span>
                        <span class="stat-label">Projects Delivered</span>
                    </div>
                </div>
                <div class="footer-ai-cta js-only">
                    <button 
                        type="button" 
                        class="btn btn-light btn-sm" 
                        onclick="if (typeof AIRobot !== 'undefined') AIRobot.open()"
                        style="font-size: 0.875rem;"
                    >
                        <?= icon('bot') ?> Chat with AI Assistant
                    </button>
                </div>
            </div>
            
            <!-- Website Navigation -->
            <div class="footer-col">
                <h4 class="footer-col-title">Website</h4>
                <ul class="footer-links" role="menu">
                    <?php foreach ($main_nav as $item): 
                        $url = app_url($item['url']);
                    ?>
                        <li role="none">
                            <a href="<?= e($url) ?>" role="menuitem"><?= icon($item['icon']) ?> <?= e($item['label']) ?></a>
                        </li>
                    <?php endforeach; ?>
                </ul>
            </div>
            
            <!-- Services -->
            <div class="footer-col">
                <h4 class="footer-col-title">Services</h4>
                <ul class="footer-links" role="menu">
                    <?php foreach (array_slice($service_links, 0, 6) as $item): 
                        $url = app_url($item['url']);
                    ?>
                        <li role="none">
                            <a href="<?= e($url) ?>" role="menuitem"><?= e($item['label']) ?></a>
                        </li>
                    <?php endforeach; ?>
                    <li role="none">
                        <a href="<?= app_url('services.php') ?>" role="menuitem">
                            <?= icon('arrow-right') ?> View All Services
                        </a>
                    </li>
                </ul>
            </div>
            
            <!-- Contact & Legal -->
            <div class="footer-col">
                <h4 class="footer-col-title">Contact</h4>
                <div class="footer-contact">
                    <div class="footer-contact-item">
                        <?= icon('phone') ?>
                        <a href="tel:<?= e(str_replace([' ', '+'], '', $company_phone)) ?>">
                            <?= e($company_phone) ?>
                        </a>
                    </div>
                    <div class="footer-contact-item">
                        <?= icon('mail') ?>
                        <a href="mailto:<?= e($company_email) ?>">
                            <?= e($company_email) ?>
                        </a>
                    </div>
                    <div class="footer-contact-item">
                        <?= icon('pin') ?>
                        <span><?= e($company_address) ?></span>
                    </div>
                </div>
                
                <h4 class="footer-col-title" style="margin-top: 24px;">Legal</h4>
                <ul class="footer-links" role="menu">
                    <li role="none">
                        <a href="<?= app_url('privacy.php') ?>" role="menuitem">Privacy Policy</a>
                    </li>
                    <li role="none">
                        <a href="<?= app_url('terms.php') ?>" role="menuitem">Terms & Conditions</a>
                    </li>
                </ul>
            </div>
        </div>
        
        <!-- Footer Bottom -->
        <div class="footer-bottom">
            <div class="footer-copyright">
                <span>&copy; <?= e($current_year) ?> <a href="<?= app_url('index.php') ?>">Reagansoft Innovation Limited</a>. All rights reserved.</span>
            </div>
            <div class="footer-legal">
                <a href="<?= app_url('privacy-policy.php') ?>">Privacy Policy</a>
                <a href="<?= app_url('terms-conditions.php') ?>">Terms of Service</a>
            </div>
        </div>
    </div>
</footer>

<!-- Social Media Floating Icons (Optional) -->
<style>
    /* Footer Brand Column */
    .footer-brand-col {
        grid-column: 1;
    }
    
    .footer-brand {
        display: grid;
        grid-template-columns: minmax(0, 76px) minmax(0, 1fr);
        grid-template-rows: auto auto;
        align-items: center;
        column-gap: 14px;
        row-gap: 4px;
        margin-bottom: 20px;
    }
    
    .footer-brand .logo {
        grid-column: 1;
        grid-row: 1 / span 2;
        height: 56px;
        width: auto;
        max-width: 76px;
        object-fit: contain;
    }
    
    .footer-brand .brand-text {
        font-family: var(--font-sora);
        font-size: 1.375rem;
        font-weight: 800;
        color: var(--text-inverse);
        letter-spacing: -0.02em;
        line-height: 1.3;
    }
    
    .footer-brand .tagline {
        grid-column: 2;
        font-family: var(--font-inter);
        font-size: 0.9375rem;
        font-style: normal;
        color: var(--blue-light);
        line-height: 1.35;
    }

    .footer-brand .brand-location {
        font-size: 0.625rem;
        letter-spacing: 0.12em;
        text-transform: uppercase;
    }

    .footer-social {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: 0 0 20px;
    }

    .footer-social a {
        display: inline-flex;
        min-height: 40px;
        align-items: center;
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 999px;
        padding: 8px 12px;
        color: var(--text-inverse-muted);
        font-size: 0.75rem;
        text-decoration: none;
    }

    .footer-social a:hover {
        border-color: var(--blue-light);
        color: var(--text-inverse);
    }
    
    .footer-brand-description {
        font-family: var(--font-inter);
        font-size: 0.9375rem;
        line-height: 1.7;
        color: var(--text-inverse-muted);
        max-width: 400px;
        margin-bottom: 24px;
    }
    
    .footer-stats {
        display: flex;
        gap: 32px;
        margin-bottom: 24px;
    }
    
    .footer-stat {
        display: flex;
        flex-direction: column;
    }
    
    .stat-number {
        font-family: var(--font-sora);
        font-size: 2rem;
        font-weight: 800;
        color: var(--text-inverse);
        letter-spacing: -0.02em;
    }
    
    .stat-label {
        font-family: var(--font-inter);
        font-size: 0.875rem;
        color: var(--text-inverse-muted);
    }
    
    /* Footer Column */
    .footer-col {
        display: flex;
        flex-direction: column;
    }
    
    .footer-col-title {
        font-family: var(--font-sora);
        font-size: 1rem;
        font-weight: 700;
        color: var(--text-inverse);
        margin-bottom: 20px;
        letter-spacing: 0.5px;
        text-transform: uppercase;
    }
    
    .footer-links {
        list-style: none;
        display: flex;
        flex-direction: column;
        gap: 12px;
    }
    
    .footer-links li {
        position: relative;
    }
    
    .footer-links a {
        font-family: var(--font-inter);
        font-size: 0.9375rem;
        color: var(--text-inverse-muted);
        transition: color var(--transition);
        display: inline-flex;
        align-items: center;
        gap: 8px;
        text-decoration: none;
    }
    
    .footer-links a:hover {
        color: var(--primary);
    }
    
    .footer-links a svg {
        width: 16px;
        height: 16px;
        opacity: 0.7;
        transition: opacity var(--transition);
    }
    
    .footer-links a:hover svg {
        opacity: 1;
    }
    
    /* Footer Contact */
    .footer-contact {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }
    
    .footer-contact-item {
        display: flex;
        align-items: center;
        gap: 12px;
        font-size: 0.9375rem;
        line-height: 1.5;
        color: var(--text-inverse-muted);
    }
    
    .footer-contact-item svg {
        width: 18px;
        height: 18px;
        opacity: 0.7;
        transition: opacity var(--transition);
    }
    
    .footer-contact-item a {
        color: inherit;
        text-decoration: none;
        transition: color var(--transition);
    }
    
    .footer-contact-item a:hover {
        color: var(--primary);
    }
    
    /* Footer AI CTA */
    .footer-ai-cta {
        margin-top: 20px;
    }
    
    .footer-ai-cta .btn {
        width: 100%;
        justify-content: center;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: var(--text-inverse);
    }
    
    .footer-ai-cta .btn:hover {
        background: var(--primary);
        border-color: var(--primary);
        color: var(--navy);
    }
    
    /* Footer Bottom */
    .footer-bottom {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 40px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .footer-copyright {
        font-family: var(--font-inter);
        font-size: 0.875rem;
        color: var(--text-inverse-muted);
    }
    
    .footer-copyright a {
        color: var(--text-inverse-muted);
        transition: color var(--transition);
    }
    
    .footer-copyright a:hover {
        color: var(--primary);
    }
    
    .footer-legal {
        display: flex;
        gap: 24px;
    }
    
    .footer-legal a {
        font-family: var(--font-inter);
        font-size: 0.875rem;
        color: var(--text-inverse-muted);
        transition: color var(--transition);
        text-decoration: none;
    }
    
    .footer-legal a:hover {
        color: var(--primary);
    }
    
    /* Responsive adjustments */
    @media (max-width: 992px) {
        .footer-grid {
            grid-template-columns: 1fr 1fr;
            gap: 40px;
        }
        
        .footer-brand-col {
            grid-column: 1 / -1;
            text-align: center;
        }
        
        .footer-brand {
            align-items: center;
        }
        
        .footer-brand .logo {
            height: 48px;
        }
        
        .footer-brand-description {
            margin: 0 auto 24px;
            max-width: 100%;
        }
        
        .footer-stats {
            justify-content: center;
            margin-bottom: 24px;
        }
        
        .footer-ai-cta {
            display: none;
        }
    }
    
    @media (max-width: 768px) {
        .footer-grid {
            grid-template-columns: 1fr;
            gap: 40px;
        }
        
        .footer-col {
            text-align: center;
        }
        
        .footer-col-title {
            margin-bottom: 16px;
        }
        
        .footer-links {
            align-items: center;
        }
        
        .footer-contact {
            align-items: center;
        }
        
        .footer-contact-item {
            justify-content: center;
        }
        
        .footer-bottom {
            flex-direction: column;
            gap: 20px;
            text-align: center;
        }
        
        .footer-legal {
            justify-content: center;
            flex-wrap: wrap;
        }
        
        .footer-stats {
            flex-direction: column;
            gap: 16px;
        }
        
        .stat-number {
            font-size: 1.5rem;
        }
    }
    
    /* Footer AI CTA on larger screens */
    @media (min-width: 1200px) {
        .footer-ai-cta {
            display: block;
        }
    }
</style>
