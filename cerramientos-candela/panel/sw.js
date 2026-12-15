// Lo que convierte el panel en app: se instala, abre aunque falle internet y enseña los avisos.
// Siempre pide primero a la red; la copia guardada solo se usa sin conexión.
const VERSION = 'candela-panel-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('candela-panel-') && k !== VERSION).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const p = e.request;
  if (p.method !== 'GET' || new URL(p.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    try {
      const r = await fetch(p);
      if (r.ok && r.type === 'basic') { const copia = r.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(p, copia)).catch(() => {})); }
      return r;
    } catch (fallo) {
      const c = await caches.open(VERSION);
      const g = await c.match(p, { ignoreSearch: true }) || (p.mode === 'navigate' ? await c.match(self.registration.scope) : null);
      if (g) return g;
      throw fallo;
    }
  })());
});
// Al tocar un aviso se abre el panel por las peticiones.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL('#presupuestos', self.registration.scope).href;
  e.waitUntil((async () => {
    const vs = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(v => v.url.startsWith(self.registration.scope));
    if (vs.length) { await vs[0].focus(); vs[0].postMessage('presupuestos'); return; }
    await self.clients.openWindow(url);
  })());
});
