/**
 * REAGANSOFT INNOVATION - SERVICE WORKER
 * PWA Service Worker for offline support and caching
 */

const CACHE_NAME = 'rsi-v1';
const ASSETS_TO_CACHE = [
    '/',
    '/index.php',
    '/assets/css/premium-design.css',
    '/assets/js/ai-robot.js',
    '/assets/img/reagansoft-logo.jpg',
    '/assets/img/custom-business-system.png',
    '/assets/img/business-website.jpg',
    '/assets/img/web-and-mobile-app-development.webp',
    '/assets/img/iganga-nursing-school-logo.png',
    '/assets/img/paradise-logo.png',
    '/assets/img/Administration-system.jpg',
    '/assets/img/salem-dominion-logo.png',
    '/assets/img/ai-automation.jpg',
    '/assets/img/cybersecurity-and-audit.jpg',
    '/assets/img/system-intergration-and-payment.jpg',
    '/assets/img/software-developer-classroom.jpg',
    'https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&display=swap',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap',
    'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
];

// Cache static assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(ASSETS_TO_CACHE))
    );
    self.skipWaiting();
});

// Delete old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// Serve from cache when offline
self.addEventListener('fetch', (event) => {
    // Don't cache API requests
    if (event.request.url.includes('/api/') || 
        event.request.url.includes('/admin/') ||
        event.request.url.includes('/client/') ||
        event.request.method !== 'GET') {
        return;
    }
    
    // Try network first, then cache
    event.respondWith(
        fetch(event.request)
            .then((response) => {
                const responseClone = response.clone();
                caches.open(CACHE_NAME)
                    .then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                return response;
            })
            .catch(() => {
                return caches.match(event.request)
                    .then((response) => {
                        return response || caches.match('/offline.php');
                    });
            })
    );
});

// Background sync for form submissions
self.addEventListener('sync', (event) => {
    if (event.tag === 'submit-form') {
        event.waitUntil(
            // Handle form submission sync
            Promise.resolve()
        );
    }
});

// Push notifications
self.addEventListener('push', (event) => {
    const data = event.data?.json();
    
    if (data) {
        self.registration.showNotification(data.title, {
            body: data.body,
            icon: '/assets/icons/android-chrome-192x192.png',
            data: data.url,
            badge: '/assets/icons/badge-72x72.png'
        });
    }
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    
    if (event.notification.data) {
        clients.openWindow(event.notification.data);
    } else {
        clients.openWindow('/');
    }
});
