/* CHIN - Reglamento: permite abrir la web sin internet (por ejemplo, en la mesa).
   Guarda en el dispositivo la página, sus estilos y script, las tipografías, los íconos y el PDF.
   Con internet siempre se pide la versión nueva; la copia guardada solo se usa si no hay conexión. */
const CACHE = 'chin-sin-internet';
/* Archivos fijos. styles.css, los .js (con su ?v=) y Google Fonts los informa comun.js */
const BASE = ['./', 'marcador.html', 'Icon.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'manifest.webmanifest', 'CHIN-Reglamento-Oficial.pdf'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(BASE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

/* Guarda una respuesta; de los archivos propios se borra antes la versión anterior (otro ?v=) */
async function store(request, response) {
  const cache = await caches.open(CACHE);
  const url = new URL(request.url || request, location.href);
  if (url.origin === location.origin) await cache.delete(url.href, { ignoreSearch: true });
  await cache.put(url.href, response);
}
async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url);
  await store(url, response.clone());
  return response;
}

/* La página envía la lista de lo que usa; de cada hoja de Google Fonts se guardan también las letras */
self.addEventListener('message', e => {
  e.waitUntil((async () => {
    for (const url of e.data) {
      const response = await download(url);
      if (!url.startsWith('https://fonts.googleapis.com/')) continue;
      const fonts = (await response.text()).match(/https:\/\/fonts\.gstatic\.com\/[^)]+/g) || [];
      await Promise.all(fonts.map(download));
    }
    e.source?.postMessage('guardado');
  })().catch(() => {}));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const saved = () => caches.match(e.request.url, { ignoreVary: true })
    .then(hit => hit || (e.request.mode === 'navigate' ? caches.match(new URL('./', location.href).href) : undefined));

  /* Las letras de Google no cambian: primero la copia guardada */
  if (url.hostname === 'fonts.gstatic.com') {
    e.respondWith(saved().then(hit => hit || fetch(e.request)));
    return;
  }
  if (url.origin !== location.origin && url.hostname !== 'fonts.googleapis.com') return;
  /* Lo demás: primero internet; si falla o tarda más de 4 segundos, la copia guardada */
  e.respondWith((async () => {
    const network = fetch(e.request).then(response => {
      if (response.ok && response.status === 200) {
        const saving = store(e.request, response.clone());
        /* Si ya se respondió con la copia (internet lento) el evento puede estar cerrado: se guarda igual */
        try { e.waitUntil(saving); } catch (error) {}
      }
      return response;
    });
    const slow = new Promise(resolve => setTimeout(resolve, 4000));
    const first = await Promise.race([network.catch(() => null), slow]);
    return first || await saved() || network;
  })());
});
