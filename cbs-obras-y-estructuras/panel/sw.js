// Lo que convierte el panel en app: se instala, abre aunque falle internet y enseña los avisos.
// Siempre pide primero a la red; la copia guardada solo se usa sin conexión.
const NOMBRE = 'cbs-obras-y-estructuras-panel-', VERSION = NOMBRE + '1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(NOMBRE) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const p = e.request; if (p.method !== 'GET' || new URL(p.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try { const r = await fetch(p); if (r.ok && r.type === 'basic') { const c = r.clone(); e.waitUntil(caches.open(VERSION).then(k => k.put(p, c)).catch(() => {})); } return r; }
    catch (fallo) { const c = await caches.open(VERSION), g = await c.match(p, { ignoreSearch: true }) || (p.mode === 'navigate' ? await c.match(self.registration.scope) : null); if (g) return g; throw fallo; }
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = new URL('#peticiones', self.registration.scope).href;
  e.waitUntil((async () => { const v = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(x => x.url.startsWith(self.registration.scope)); if (v.length) { await v[0].focus(); v[0].postMessage('peticiones'); return; } await self.clients.openWindow(url); })());
});
