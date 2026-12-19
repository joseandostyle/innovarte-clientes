/* Tarjeta «Cliente Cremoso» de Macadamia: lo comparten la web y el panel.
   Demostración: las tarjetas se guardan en este navegador (localStorage).
   En la versión de verdad viven en la base de datos de su web, en su propia cuenta de Cloudflare.

   Alta con la menor fricción (Jose, 19/12/2026): nombre, correo y contraseña. Sin verificar el correo,
   sin teléfono, sin SMS ni correos automáticos. Una cuenta falsa no gana nada: los sellos los pone la tienda.
   Si alguien olvida la contraseña, la tienda le pone una nueva desde el panel.
   (En la de verdad, la contraseña se guarda cifrada.)

   Cómo se sella (lo más sencillo):
   - al pulsar «Recogido» en el panel, si el pedido se hizo con la tarjeta abierta, el sello se pone solo;
   - en el mostrador, el cliente enseña su código de 4 letras y la tienda lo teclea en el panel. */
(function () {
  const K = 'macadamia-tarjetas', KS = 'macadamia-sesion';
  const LETRAS = 'ACDEFGHJKLMNPRTUVWXYZ'; // solo letras, sin las que se confunden (O, I, B, S, Q)
  const conf = () => (window.MACA_BASE && window.MACA_BASE.tarjeta) || { nombre: 'Cliente Cremoso', sellos: 10, premio: '' };
  const correo = c => String(c || '').trim().toLowerCase();
  /* las tarjetas de pruebas antiguas (por teléfono, sin correo) se descartan */
  const leer = () => { try { const o = JSON.parse(localStorage.getItem(K) || '{}'); for (const k in o) if (!o[k] || !o[k].correo) delete o[k]; return o; } catch (e) { return {}; } };
  const guardar = o => localStorage.setItem(K, JSON.stringify(o));
  const nuevoCodigo = todas => { const usados = new Set(Object.values(todas).map(t => t.codigo)); let c; do { c = Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join(''); } while (usados.has(c)); return c; };
  const ahora = () => new Date().toISOString();

  /* crea la tarjeta; si ese correo ya tiene una, null */
  function crear(nombre, email, clave) {
    const c = correo(email), todas = leer();
    if (todas[c]) return null;
    todas[c] = { nombre: String(nombre || '').trim(), correo: c, clave: String(clave), codigo: nuevoCodigo(todas), sellos: 0, regalos: 0, creada: ahora(), historial: [] };
    guardar(todas); return todas[c];
  }
  /* volver a entrar: correo + contraseña */
  const comprobar = (email, clave) => { const t = leer()[correo(email)]; return t && t.clave === String(clave) ? t : null; };
  const de = email => (email ? leer()[correo(email)] : null) || null;
  const porCodigo = c => { const q = String(c || '').toUpperCase().replace(/[^A-Z]/g, ''); return Object.values(leer()).find(t => t.codigo === q) || null; };
  /* busca por código (4 letras) o por correo */
  const buscar = q => { const s = String(q || '').trim(); return s.includes('@') ? de(s) : porCodigo(s); };

  function cambiar(email, fn) { const todas = leer(), t = todas[correo(email)]; if (!t) return null; fn(t); guardar(todas); return t; }
  /* un sello más; si ya está llena no suma (primero se da el regalo) */
  const sellar = (email, como) => cambiar(email, t => { if (t.sellos >= conf().sellos) return; t.sellos++; t.historial.unshift({ f: ahora(), tipo: 'sello', como }); });
  const quitarSello = (email, como) => cambiar(email, t => { if (t.sellos <= 0) return; t.sellos--; t.historial.unshift({ f: ahora(), tipo: 'quitado', como }); });
  const canjear = email => cambiar(email, t => { if (t.sellos < conf().sellos) return; t.sellos = 0; t.regalos++; t.historial.unshift({ f: ahora(), tipo: 'regalo', como: 'Regalo entregado' }); });
  const nuevaClave = (email, clave) => cambiar(email, t => { t.clave = String(clave); });

  /* sesión en la web: se queda abierta en ese móvil */
  const sesion = () => de(localStorage.getItem(KS));
  const entrar = email => localStorage.setItem(KS, correo(email));
  const salir = () => localStorage.removeItem(KS);

  window.MACA_TARJETAS = { conf, correo, leer, crear, comprobar, de, porCodigo, buscar, sellar, quitarSello, canjear, nuevaClave, sesion, entrar, salir, CLAVE: K, CLAVE_SESION: KS };
})();
