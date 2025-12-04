// ----------------------
// Nombres de cache
// ----------------------
const cacheName = "mi-cache-v2";             // Cache principal del sistema de literatura
const dynamicCache = "dynamic-cache-v1";     // Cache para contenido dinámico
const PWA_CACHE = "Literatura-PWA-v1"
// ----------------------
// Archivos a cachear
// ----------------------
const cacheAssets = [
    'index.html',
    'pagina1.html',
    'pagina2.html',
    'pagina3.html',
    'offline.html',
    'styles.css',
    'main.js',
    'logo.png',
    'imagen1.jpg',
    'imagen2.JPG',
    'imagen3.jpg',

    // Archivos PWA esenciales
    './manifest.webmanifest',
    './icons/icon-192.png',
    './icons/icon-256.png',
    './icons/icon-384.png',
    './icons/icon-512.png',
    './icons/maskable-192.png',
    './icons/maskable-512.png',
    './icons/apple-touch-icon-180.png'  

];

// ----------------------
// Instalación del SW
// ----------------------
self.addEventListener('install', (event) => {
    console.log('SW: Instalado');
    event.waitUntil(
        Promise.all([
            caches.open(cacheName).then((cache) => {
                console.log('SW: Cacheando archivos del sistema de literatura...');
                return cache.addAll(cacheAssets);
            }),
            caches.open(PWA_CACHE).then((cache) => {
                console.log('SW: Cacheando archivos esenciales de la PWA...');
                return cache.addAll([
                    './',
                    './index.html',
                    './styles.css',
                    './manifest.webmanifest',
                    './icons/icon-192.png',
                    './icons/icon-384.png',
                    './icons/icon-512.png'
                ]);
            })
        ]).then(() => self.skipWaiting())
        .catch((err) => console.log('Error al cachear archivos.', err))
    );
});

// ----------------------
// Activación del SW
// ----------------------
self.addEventListener('activate', (event) => {
    console.log('SW: Activado');
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cache) => {
                    if (cache !== cacheName && cache !== dynamicCache && cache !== PWA_CACHE) {
                        console.log(`SW: Eliminando cache antigua: ${cache}`);
                        return caches.delete(cache);
                    }
                }).filter(Boolean)
            );
        }).then(() => self.clients.claim())
    );
});

// ----------------------
// Manejo de mensajes
// ----------------------
self.addEventListener('message', (event) => {
    console.log('SW recibió:', event.data);
    if (event.data === 'mostrar-notificacion') {
        self.registration.showNotification('Notificación Local', {
            body: 'Esta es una prueba de notificación push.',
            icon: 'logo.png'
        });
    }
});

// ----------------------
// Fetch con fallback offline
// ----------------------
self.addEventListener('fetch', (event) => {
    if (
        event.request.url.includes('chrome-extension') ||
        event.request.url.includes('favicon.ico')
    ) return;

    event.respondWith(
        fetch(event.request)
        .then((response) => {
            const clone = response.clone();
            caches.open(dynamicCache).then((cache) => cache.put(event.request, clone));
            return response;
        })
        .catch(() => {
            return caches.match(event.request).then((response) => {
                if (response) {
                    console.log('SW: Recurso desde la cache', event.request.url);
                    return response;
                } else {
                    console.warn('SW: Mostrar página offline.');
                    return caches.match('offline.html').then((offlineResponse) => {
                        return offlineResponse || new Response('<h1>Offline</h1><p>No hay conexión a internet.</p>', {
                            headers: { 'Content-Type': 'text/html' }
                        });
                    });
                }
            });
        })
    );
});
