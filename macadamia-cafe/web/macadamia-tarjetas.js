/* Tarjeta «Cliente Cremoso» de Macadamia: lo comparten la web y el panel.
   Demostración: las tarjetas se guardan en este navegador (localStorage).
   En la versión de verdad viven en una base de datos y el cliente entra con un código por SMS.

   Cómo se sella (lo más sencillo):
   - al pulsar «Recogido» en el panel, si ese teléfono tiene tarjeta, el sello se pone solo;
   - en el mostrador, el cliente enseña su código de 4 letras y la tienda lo teclea en el panel. */
(function () {
  const K = 'macadamia-tarjetas', KS = 'macadamia-sesion';
  const LETRAS = 'ACDEFGHJKLMNPRTUVWXYZ'; // solo letras, sin las que se confunden (O, I, B, S, Q)
  const conf = () => (window.MACA_BASE && window.MACA_BASE.tarjeta) || { nombre: 'Cliente Cremoso', sellos: 10, premio: '' };
  const tel = t => { let s = String(t || '').replace(/[^\d+]/g, ''); if (s.startsWith('+34')) s = s.slice(3); if (s.startsWith('0034')) s = s.slice(4); return s.replace(/\D/g, ''); };
  const leer = () => { try { return JSON.parse(localStorage.getItem(K) || '{}'); } catch (e) { return {}; } };
  const guardar = o => localStorage.setItem(K, JSON.stringify(o));
  const nuevoCodigo = todas => { const usados = new Set(Object.values(todas).map(t => t.codigo)); let c; do { c = Array.from({ length: 4 }, () => LETRAS[Math.floor(Math.random() * LETRAS.length)]).join(''); } while (usados.has(c)); return c; };
  const ahora = () => new Date().toISOString();

  function crear(nombre, telefono) {
    const t = tel(telefono), todas = leer();
    if (!todas[t]) todas[t] = { nombre: String(nombre || '').trim(), telefono: t, codigo: nuevoCodigo(todas), sellos: 0, regalos: 0, creada: ahora(), historial: [] };
    else if (nombre && !todas[t].nombre) todas[t].nombre = String(nombre).trim();
    guardar(todas); return todas[t];
  }
  const de = telefono => leer()[tel(telefono)] || null;
  const porCodigo = c => { const q = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return Object.values(leer()).find(t => t.codigo === q) || null; };
  /* busca por código (4 letras) o por teléfono (9 cifras) */
  const buscar = q => { const s = String(q || '').trim(); return /^\+?[\d\s]{9,}$/.test(s) ? de(s) : porCodigo(s); };

  function cambiar(telefono, fn) { const todas = leer(), t = todas[tel(telefono)]; if (!t) return null; fn(t); guardar(todas); return t; }
  /* un sello más; si ya está llena no suma (primero se da el regalo) */
  const sellar = (telefono, como) => cambiar(telefono, t => { if (t.sellos >= conf().sellos) return; t.sellos++; t.historial.unshift({ f: ahora(), tipo: 'sello', como }); });
  const quitarSello = (telefono, como) => cambiar(telefono, t => { if (t.sellos <= 0) return; t.sellos--; t.historial.unshift({ f: ahora(), tipo: 'quitado', como }); });
  const canjear = telefono => cambiar(telefono, t => { if (t.sellos < conf().sellos) return; t.sellos = 0; t.regalos++; t.historial.unshift({ f: ahora(), tipo: 'regalo', como: 'Regalo entregado' }); });

  /* sesión en la web (en la de verdad, tras el código por SMS) */
  const sesion = () => { const t = localStorage.getItem(KS); return t ? de(t) : null; };
  const entrar = telefono => localStorage.setItem(KS, tel(telefono));
  const salir = () => localStorage.removeItem(KS);

  window.MACA_TARJETAS = { conf, tel, leer, crear, de, porCodigo, buscar, sellar, quitarSello, canjear, sesion, entrar, salir, CLAVE: K, CLAVE_SESION: KS };
})();
