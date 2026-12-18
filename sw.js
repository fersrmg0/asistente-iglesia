/* Service worker de la app de la iglesia.
   Cambia el número de VERSION cada vez que subas un index.html nuevo. */
const VERSION = 'asistente-v10';
const ARCHIVOS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './maskable-512.png',
  './apple-touch-icon.png',
  './avatar.png',
  './logo-full.png',
  './logo-mark.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Lo de otros sitios (Google Calendar, fuentes, redes) va directo a internet
  if (url.origin !== self.location.origin) return;
  // Audios del video: van directo (el teléfono los pide por partes)
  if (/\.mp3$/i.test(url.pathname)) return;

  // Páginas: primero internet (para tener siempre lo último); sin conexión, la copia guardada
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { const copia = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copia)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Íconos y demás archivos: primero la copia guardada
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      const copia = res.clone();
      caches.open(VERSION).then(c => c.put(req, copia));
      return res;
    }))
  );
});
