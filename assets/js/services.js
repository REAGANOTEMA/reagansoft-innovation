// REAGANSOFT INNOVATION - SERVICES PAGE JAVASCRIPT

document.addEventListener('DOMContentLoaded', function() {
    // Get site URL from data attribute or global
    const SITE_URL = window.SITE_URL || '';
    
    // Hero Slideshow
    const slides = document.querySelectorAll('.services-hero .slide');
    const indicators = document.querySelectorAll('.services-hero .indicator');
    const counter = document.getElementById('slide-counter');
    const prevBtn = document.querySelector('.services-hero .prev-slide');
    const nextBtn = document.querySelector('.services-hero .next-slide');
    
    let currentSlide = 0;
    const totalSlides = slides.length;
    
    function showSlide(index) {
        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === index);
        });
        indicators.forEach((indicator, i) => {
            indicator.classList.toggle('active', i === index);
        });
        if (counter) {
            counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
        }
        currentSlide = index;
    }
    
    function nextSlide() {
        currentSlide = (currentSlide + 1) % totalSlides;
        showSlide(currentSlide);
    }
    
    function prevSlide() {
        currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
        showSlide(currentSlide);
    }
    
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    
    indicators.forEach((indicator, i) => {
        indicator.addEventListener('click', () => showSlide(i));
    });
    
    // Auto-advance slideshow
    setInterval(nextSlide, 5000);
    
    // Scroll Animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.animate-in, .animate-fade-in').forEach(el => {
        observer.observe(el);
    });
    
    // Service Detail Modal
    const modal = document.getElementById('service-modal');
    const modalContent = document.getElementById('modal-service-content');
    const pricingModal = document.getElementById('pricing-detail-modal');
    const closeBtns = document.querySelectorAll('.modal-close');
    const seePricingDetail = document.querySelector('.see-pricing-detail');
    
    // Get services data from PHP
    const servicesData = window.servicesData || [];
    
    function openServiceModal(serviceId) {
        const service = servicesData.find(s => s.id === serviceId);
        if (!service) return;
        
        const priceText = service.price_min !== null && service.price_max !== null ?
            `UGX ${formatNumber(service.price_min)} – ${formatNumber(service.price_max)}` :
            (service.price_min !== null ? `From UGX ${formatNumber(service.price_min)}` : 'Contact for a quote');
        
        const featuresHtml = service.features.map(f => `<li>${escapeHtml(f)}</li>`).join('');
        
        const modalHtml = `
            <h2>${escapeHtml(service.name)}</h2>
            <div class="category">${escapeHtml(service.category)}</div>
            <div class="modal-image">
                <img src="${SITE_URL}/${service.image}" alt="${escapeHtml(service.image_alt)}" loading="lazy">
            </div>
            <p class="description">${escapeHtml(service.description)}</p>
            <div class="pricing-section">
                <div class="price-info">
                    <span class="price-label">Starting Price</span>
                    <span class="price-value">${priceText}</span>
                </div>
                <div class="price-info">
                    <span class="price-label">Delivery Time</span>
                    <span class="price-value">${service.delivery_days} days</span>
                </div>
                <div class="price-info">
                    <span class="price-label">USD Reference</span>
                    <span class="price-value" style="font-size: 1rem;">${escapeHtml(service.usd_approx)}</span>
                </div>
            </div>
            <div class="features-list">
                <h4>Key Features</h4>
                <ul>${featuresHtml}</ul>
            </div>
            <div class="actions">
                <a href="${SITE_URL}/contact?service=${service.id}" class="btn btn-primary">Get a Quote</a>
                <button class="btn btn-secondary modal-close-btn">Close</button>
            </div>
        `;
        
        if (modalContent) {
            modalContent.innerHTML = modalHtml;
        }
        
        if (modal) {
            modal.classList.add('active');
        }
        document.body.style.overflow = 'hidden';
    }
    
    function closeModal() {
        if (modal) modal.classList.remove('active');
        if (pricingModal) pricingModal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    // Event delegation for service cards
    document.addEventListener('click', function(e) {
        const detailsLink = e.target.closest('.details-link');
        if (detailsLink) {
            e.preventDefault();
            const serviceId = parseInt(detailsLink.dataset.serviceId);
            openServiceModal(serviceId);
        }
        
        const serviceCard = e.target.closest('.service-card');
        if (serviceCard && !e.target.closest('.details-link')) {
            const serviceId = parseInt(serviceCard.dataset.serviceId);
            openServiceModal(serviceId);
        }
        
        // Close modal on button click
        const closeModalBtn = e.target.closest('.modal-close-btn');
        if (closeModalBtn) {
            closeModal();
        }
    });
    
    // Close on backdrop click
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) closeModal();
        });
    }
    
    if (pricingModal) {
        pricingModal.addEventListener('click', function(e) {
            if (e.target === pricingModal) closeModal();
        });
    }
    
    // Close on escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeModal();
    });
    
    // Close buttons
    closeBtns.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });
    
    // Pricing detail modal
    if (seePricingDetail) {
        seePricingDetail.addEventListener('click', function(e) {
            e.preventDefault();
            if (pricingModal) {
                pricingModal.classList.add('active');
            }
            document.body.style.overflow = 'hidden';
        });
    }
    
    // Search and Sort
    const searchInput = document.getElementById('service-search');
    const sortSelect = document.getElementById('service-sort');
    const resultsCount = document.getElementById('results-count');
    
    function updateServices() {
        const search = (searchInput ? searchInput.value : '').toLowerCase();
        const sort = sortSelect ? sortSelect.value : 'recommended';
        
        let filtered = servicesData.filter(service => {
            return service.name.toLowerCase().includes(search) ||
                   service.description.toLowerCase().includes(search) ||
                   service.category.toLowerCase().includes(search) ||
                   service.features.join(' ').toLowerCase().includes(search);
        });
        
        switch (sort) {
            case 'price_low':
                filtered.sort((a, b) => (a.price_min || Infinity) - (b.price_min || Infinity));
                break;
            case 'price_high':
                filtered.sort((a, b) => (b.price_min || 0) - (a.price_min || 0));
                break;
            case 'delivery_short':
                filtered.sort((a, b) => a.delivery_days - b.delivery_days);
                break;
            case 'delivery_long':
                filtered.sort((a, b) => b.delivery_days - a.delivery_days);
                break;
            case 'alpha':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
            default:
                filtered.sort((a, b) => a.sort_order - b.sort_order);
        }
        
        if (resultsCount) {
            resultsCount.textContent = filtered.length;
        }
        
        // Update URL without reload
        const params = new URLSearchParams();
        if (search) params.set('search', search);
        if (sort !== 'recommended') params.set('sort', sort);
        window.history.replaceState({}, '', `?${params.toString()}`);
    }
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce(updateServices, 300));
    }
    if (sortSelect) {
        sortSelect.addEventListener('change', updateServices);
    }
    
    // Helper functions
    function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
});
