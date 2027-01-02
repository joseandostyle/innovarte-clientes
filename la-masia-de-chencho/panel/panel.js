/* Panel de Innovarte: lo que llega por la web y todo lo que se puede cambiar de ella. Se monta solo a partir de
   web/datos.js: cada colección es una pestaña y la petición lleva sus propios estados. */
'use strict';
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const BASE = window.DATOS, SLUG = BASE.slug, FOTOS = Object.keys(window.FOTOS || {}), copia = x => JSON.parse(JSON.stringify(x));
const rutaFoto = id => /[/.]/.test(id || '') ? '../' + id : '../web/fotos/' + id + '.webp';
const mayus = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
// En la carpeta de trabajo, la web tiene otro nombre: el enlace de arriba lo lleva escrito. Publicada, siempre es «../».
if (/^https?:$/.test(location.protocol) && /\/panel\/(index\.html)?$/.test(location.pathname) && !/-panel-/.test(location.pathname)) $('#ver-web').href = '../';

// pedir reseñas va siempre dentro del panel: el mensaje, el enlace a su ficha de Google y el código para el mostrador
BASE.resenas = Object.assign({ enlace: '', mensaje: 'Hola, {nombre}. Gracias por contar con nosotros. ¿Nos cuenta en Google qué tal ha ido? Es un minuto y nos ayuda mucho:\n{enlace}' }, BASE.resenas);
let D = copia(BASE);
try { const c = JSON.parse(localStorage.getItem(SLUG + '-datos') || 'null'); if (c) for (const k in c) D[k] = k === 'colecciones' ? Object.assign({}, D[k], c[k]) : c[k]; } catch (e) { /* sin cambios guardados */ }
let guardado = JSON.stringify(D);
const sucio = () => { const s = JSON.stringify(D) !== guardado; $('#guardar').disabled = !s; $('#deshacer').disabled = !s; $('#estado-guardado').textContent = s ? 'Hay cambios sin guardar' : 'Todo guardado'; };
function avisar(t) { const x = $('#toast'); x.textContent = t; x.hidden = false; clearTimeout(avisar.t); avisar.t = setTimeout(() => { x.hidden = true; }, 2400); }
$('#guardar').onclick = () => {
  const c = {}; for (const k in D) if (JSON.stringify(D[k]) !== JSON.stringify(BASE[k])) c[k] = D[k];
  try { if (Object.keys(c).length) localStorage.setItem(SLUG + '-datos', JSON.stringify(c)); else localStorage.removeItem(SLUG + '-datos'); guardado = JSON.stringify(D); sucio(); avisar('Guardado. Ya se ve en la web.'); } catch (e) { avisar('No se ha podido guardar'); }
};
$('#deshacer').onclick = () => { D = JSON.parse(guardado); pintar(); sucio(); };
addEventListener('beforeunload', e => { if (JSON.stringify(D) !== guardado) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- lo que llega ---------- */
const PET = Object.assign({ uno: 'petición', titulo: 'Peticiones', estados: [['nueva', 'Nueva'], ['contactada', 'Contactada'], ['cerrada', 'Cerrada'], ['perdida', 'Perdida']], ejemplos: [] }, BASE.peticion || {});
const COLOR = ['var(--marca)', '#8A5200', '#2F5D8A', '#22683F', '#666'], colorDe = id => { const i = PET.estados.findIndex(e => e[0] === id); return i === 0 ? 'background:var(--marca);color:var(--sobre-marca)' : 'background:' + (i === PET.estados.length - 1 && i > 1 ? COLOR[4] : COLOR[Math.min(i, 3)] || COLOR[4]); };
const leerP = () => { try { return JSON.parse(localStorage.getItem(SLUG + '-peticiones') || '[]'); } catch (e) { return []; } };
const guardarP = l => { try { localStorage.setItem(SLUG + '-peticiones', JSON.stringify(l)); } catch (e) { avisar('No queda sitio en este navegador'); } };
let filtro = 'todas';
const ejemplo = (p, i, ahora) => Object.assign({ id: ahora - i, fecha: new Date(ahora - i * 864e5 * 1.5).toISOString(), estado: PET.estados[Math.min(i, PET.estados.length - 1)][0], origen: 'ejemplo', foto: '', campos: {} }, p);

/* ---------- código QR (modo byte, corrección media, hasta 412 letras), sin nada de fuera: devuelve la cuadrícula de unos y ceros ---------- */
function codigoQr(texto, fija) {
  const dat = [...new TextEncoder().encode(texto)], ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24], BLO = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10];
  const crudos = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const a = Math.floor(v / 7) + 2; r -= (25 * a - 10) * a - 55; if (v > 6) r -= 36; } return r; }, caben = v => (Math.floor(crudos(v) / 8) - ECC[v] * BLO[v]) * 8;
  let v = 1; while (v < 16 && 4 + (v < 10 ? 8 : 16) + dat.length * 8 > caben(v)) v++; if (v > 15) return null;
  const bits = [], pon = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >>> i & 1); }; pon(4, 4); pon(dat.length, v < 10 ? 8 : 16); dat.forEach(b => pon(b, 8)); pon(0, Math.min(4, caben(v) - bits.length)); while (bits.length % 8) bits.push(0); for (let p = 236; bits.length < caben(v); p ^= 253) pon(p, 8);
  const by = []; for (let i = 0; i < bits.length; i += 8) by.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  // corrección de errores (Reed-Solomon) y bloques entrelazados
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = z << 1 ^ (z >>> 7) * 0x11D; z ^= (y >>> i & 1) * x; } return z; }, n = ECC[v], div = Array(n).fill(0); div[n - 1] = 1;
  for (let i = 0, r = 1; i < n; i++) { for (let j = 0; j < n; j++) { div[j] = mul(div[j], r); if (j + 1 < n) div[j] ^= div[j + 1]; } r = mul(r, 2); }
  const resto = d => { const r = Array(n).fill(0); for (const b of d) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); } return r; };
  const tot = Math.floor(crudos(v) / 8), nb = BLO[v], cortos = nb - tot % nb, largo = Math.floor(tot / nb), B = [], fin = [];
  for (let i = 0, k = 0; i < nb; i++) { const d = by.slice(k, k += largo - n + (i < cortos ? 0 : 1)), e = resto(d); if (i < cortos) d.push(null); B.push(d.concat(e)); }
  for (let i = 0; i < B[0].length; i++) for (const b of B) if (b[i] !== null) fin.push(b[i]);
  // cuadrícula: lo fijo primero
  const T = 17 + 4 * v, M = Array.from({ length: T }, () => Array(T).fill(0)), F = M.map(f => f.slice()), f = (x, y, o) => { M[y][x] = o ? 1 : 0; F[y][x] = 1; };
  for (let i = 0; i < T; i++) { f(6, i, i % 2 === 0); f(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [T - 4, 3], [3, T - 4]]) for (let dy = -4; dy < 5; dy++) for (let dx = -4; dx < 5; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)), x = cx + dx, y = cy + dy; if (x >= 0 && x < T && y >= 0 && y < T) f(x, y, d !== 2 && d !== 4); }
  if (v > 1) { const a = Math.floor(v / 7) + 2, pa = Math.ceil((v * 4 + 4) / (a * 2 - 2)) * 2, P = [6]; for (let p = T - 7; P.length < a; p -= pa) P.splice(1, 0, p); P.forEach((x, i) => P.forEach((y, j) => { if ((!i && !j) || (!i && j === a - 1) || (i === a - 1 && !j)) return; for (let dy = -2; dy < 3; dy++) for (let dx = -2; dx < 3; dx++) f(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); })); }
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1F25; const b = v << 12 | r; for (let i = 0; i < 18; i++) { const a = T - 11 + i % 3, c = Math.floor(i / 3); f(a, c, b >>> i & 1); f(c, a, b >>> i & 1); } }
  const formato = m => { let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const b = (m << 10 | r) ^ 0x5412, q = i => b >>> i & 1; for (let i = 0; i < 6; i++) f(8, i, q(i)); f(8, 7, q(6)); f(8, 8, q(7)); f(7, 8, q(8)); for (let i = 9; i < 15; i++) f(14 - i, 8, q(i)); for (let i = 0; i < 8; i++) f(T - 1 - i, 8, q(i)); for (let i = 8; i < 15; i++) f(8, T - 15 + i, q(i)); f(8, T - 8, 1); };
  formato(0); let k = 0; for (let d = T - 1; d > 0; d -= 2) { if (d === 6) d = 5; for (let s = 0; s < T; s++) for (let j = 0; j < 2; j++) { const x = d - j, y = (d + 1 & 2) === 0 ? T - 1 - s : s; if (!F[y][x] && k < fin.length * 8) { M[y][x] = fin[k >>> 3] >>> 7 - (k & 7) & 1; k++; } } }
  // la máscara que mejor se lee
  const MAS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const tapar = m => { for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) if (!F[y][x] && MAS[m](x, y) === 0) M[y][x] ^= 1; };
  const nota = () => { let p = 0, negros = 0; for (const G of [M, M[0].map((_, x) => M.map(r => r[x]))]) for (const r of G) { const s = r.join(''); for (const t of s.match(/0{5,}|1{5,}/g) || []) p += t.length - 2; for (let i = 0; (i = s.indexOf('1011101', i)) >= 0; i++) if (s.slice(Math.max(0, i - 4), i) === '0000' || s.slice(i + 7, i + 11) === '0000') p += 40; } for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) { negros += M[y][x]; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) p += 3; } return p + Math.floor(Math.abs(negros * 20 - T * T * 10) / (T * T)) * 10; };
  let mejor = fija ?? -1; if (mejor < 0) { let menos = Infinity; for (let m = 0; m < 8; m++) { formato(m); tapar(m); const q = nota(); if (q < menos) { menos = q; mejor = m; } tapar(m); } }
  formato(mejor); tapar(mejor); return M;
}

/* ---------- pedir reseñas ---------- */
const PERDIDA = /perd|cancel|descart|rechaz|anul/i, TERMINADA = (PET.estados.filter(e => !PERDIDA.test(e[0] + e[1])).at(-1) || [''])[0]; // la última que no sea «perdido» es la de trabajo hecho
const enlaceResena = () => (D.resenas.enlace || '').trim() || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(D.empresa.mapa || [D.empresa.nombre, D.empresa.direccion, D.empresa.cp].filter(Boolean).join(', '));
const mensajeResena = p => String(D.resenas.mensaje).replace(/\{nombre\}/g, () => String(p.nombre || '').replace(/^Ejemplo:\s*/i, '').split(' ')[0]).replace(/\{enlace\}/g, enlaceResena);
const waResena = p => { const n = String(p.telefono || '').replace(/\D/g, ''); return 'https://wa.me/' + (p.origen === 'ejemplo' ? '' : (n.length === 9 ? '34' : '') + n) + '?text=' + encodeURIComponent(mensajeResena(p)); }; // a los de ejemplo no se les escribe: WhatsApp deja elegir a quién
const botonResena = p => '<a class="btn peq" data-resena="' + p.id + '" href="' + esc(waResena(p)) + '" target="_blank" rel="noopener">' + (p.resena ? 'Pedirla otra vez' : 'Pedir reseña') + '</a>';
document.addEventListener('click', e => { const b = e.target.closest('[data-resena]'); if (!b) return; const l = leerP(), p = l.find(x => x.id == b.dataset.resena); if (!p) return; p.resena = new Date().toISOString(); guardarP(l); setTimeout(pintar, 60); });
const dibujoQr = m => { const T = m.length + 8; let c = ''; m.forEach((r, y) => r.forEach((o, x) => { if (o) c += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z'; })); return '<svg viewBox="0 0 ' + T + ' ' + T + '" role="img" aria-label="Código QR que abre vuestra ficha de Google" shape-rendering="crispEdges"><rect width="' + T + '" height="' + T + '" fill="#fff"/><path d="' + c + '" fill="#111"/></svg>'; };
function cartelResenas() { // una hoja A5 lista para imprimir
  const m = codigoQr(enlaceResena()); if (!m) return avisar('Ese enlace es demasiado largo para un código');
  const W = 1240, H = 1748, l = document.createElement('canvas'), x = l.getContext('2d'), marca = getComputedStyle(document.documentElement).getPropertyValue('--marca').trim(), T = getComputedStyle($('#zona h1')).fontFamily, C = getComputedStyle(document.body).fontFamily; l.width = W; l.height = H;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = marca; x.fillRect(0, 0, W, 34); x.textAlign = 'center'; x.fillStyle = '#111';
  const linea = (t, y, alto, letra, peso) => { let a = alto; do { x.font = peso + ' ' + a + 'px ' + letra; a -= 4; } while (x.measureText(t).width > W - 160 && a > 20); x.fillText(t, W / 2, y); };
  linea('¿Qué tal ha ido?', 250, 124, T, 800); linea('Cuéntelo en Google: es un minuto.', 350, 54, C, 400);
  const k = Math.floor(940 / m.length), x0 = Math.round((W - k * m.length) / 2); m.forEach((r, j) => r.forEach((o, i) => { if (o) x.fillRect(x0 + i * k, 470 + j * k, k, k); }));
  linea('Apunte con la cámara del móvil', 1530, 48, C, 400); linea(D.empresa.nombre || '', 1650, 70, T, 700);
  const a = document.createElement('a'); a.download = SLUG + '-cartel-resenas.png'; a.href = l.toDataURL('image/png'); a.click(); avisar('Cartel descargado');
}
function pintarResenas(z) {
  const l = leerP().filter(p => p.estado === TERMINADA && (p.telefono || p.origen === 'ejemplo')), est = (PET.estados.find(e => e[0] === TERMINADA) || ['', ''])[1], m = codigoQr(enlaceResena());
  z.innerHTML = '<h1>Pedir reseñas</h1><p class="ayuda">Se manda por WhatsApp con un toque, cuando el cliente ya ha quedado contento. Las que entran se quedan en vuestra ficha de Google.</p>' +
    '<div class="tarjeta"><h3>A quién pedírsela</h3>' + (l.length ? l.map(p => '<div class="fila-resena"><div><b>' + esc(p.nombre || 'Sin nombre') + '</b><span>' + esc(p.asunto || '') + (p.resena ? ' · pedida el ' + esc(new Date(p.resena).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })) : '') + '</span></div>' + botonResena(p) + '</div>').join('') : '<p class="ayuda">Aquí sale cada ' + esc(PET.uno) + ' que marquéis como «' + esc(est) + '».</p>') + '</div>' +
    '<div class="tarjeta"><h3>El mensaje</h3>' + campo('{nombre} y {enlace} se rellenan solos', 'resenas.mensaje', 'area') + campo('Enlace para dejar la reseña', 'resenas.enlace', 'url') + '<p class="ayuda">Vacío, abre vuestra ficha en Google Maps.</p></div>' +
    (m ? '<div class="tarjeta caja-qr">' + dibujoQr(m) + '<div><h3>Para la entrada o para dejar con la cuenta</h3><p class="ayuda">Al apuntar con el móvil se abre vuestra ficha de Google.</p><div class="fila-acc"><button class="btn btn-g" type="button" id="cartel">Descargar el cartel</button></div></div></div>' : '') +
    '<p class="aviso-demo">Demostración: el enlace abre vuestra ficha. En la web de verdad ponemos el que abre directamente la ventana de escribir la reseña.</p>';
  const c = $('#cartel', z); if (c) c.onclick = cartelResenas; const e = $('[data-r="resenas.enlace"]', z); if (e) e.onchange = pintar;
}

/* ---------- app y avisos: en la demostración saltan en este mismo aparato ---------- */
const esIphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const esApp = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let instalar = null, sw = null;
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  sw = navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).catch(() => null);
  navigator.serviceWorker.addEventListener('message', e => { if (e.data === 'peticiones') { actual = 'peticiones'; filtro = 'todas'; pintar(); scrollTo(0, 0); } });
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalar = e; repintarApp(); });
addEventListener('appinstalled', () => { instalar = null; avisar('Ya tienes el panel como app'); repintarApp(); });
const repintarApp = () => { const c = $('#caja-app'); if (c) c.innerHTML = cajaApp(); };
const avisosPuestos = () => { try { return 'Notification' in window && Notification.permission === 'granted' && localStorage.getItem(SLUG + '-avisos') === '1'; } catch (e) { return false; } };
function cajaApp() {
  const app = esApp(), puede = 'Notification' in window && !!sw;
  const p1 = app ? '<p class="app-ok">Ya lo estás usando como app.</p>'
    : instalar ? '<p>Se queda en la pantalla de inicio con vuestro icono, como cualquier otra app.</p><div class="fila-acc"><button class="btn btn-g" type="button" data-app="instalar">Instalar la app</button></div>'
    : esIphone ? '<ol class="app-pasos"><li>Abre esta página en Safari.</li><li>Toca <b>Compartir</b> y luego <b>Añadir a pantalla de inicio</b>.</li><li>Ábrela desde su icono.</li></ol>'
    : '<ol class="app-pasos"><li>Abre esta página en Chrome.</li><li>En el menú <b>⋮</b>, toca <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</li></ol>';
  const p2 = !puede ? (esIphone && !app ? '<p>En el iPhone se activan desde la app: primero añádela a la pantalla de inicio y ábrela desde su icono.</p>' : '<p>Este navegador no admite avisos. Prueba con Chrome.</p>')
    : Notification.permission === 'denied' ? '<p>Los avisos están bloqueados. Permítelos en los ajustes del móvil o del navegador y vuelve aquí.</p>'
    : avisosPuestos() ? '<p class="app-ok">Activados en este aparato.</p><div class="fila-acc"><button class="btn" type="button" data-app="probar">Probar un aviso</button><button class="btn" type="button" data-app="quitar">Desactivar</button></div>'
    : '<p>El móvil os avisa cuando entra algo por la web. Cada persona decide si los quiere en el suyo.</p><div class="fila-acc"><button class="btn btn-g" type="button" data-app="activar">Activar los avisos</button></div>';
  return '<div class="app-fila"><img src="iconos/icono-192.png" alt=""><div><h2>El panel, como app en el móvil</h2>' + p1 + '</div></div><div class="corte"></div><div class="app-fila"><span></span><div><h2>Avisos en el móvil</h2>' + p2 + '</div></div>';
}
async function avisoMovil(titulo, cuerpo, tag) { const r = await sw; if (!r) throw new Error('sin avisos'); return r.showNotification(titulo, { body: cuerpo, icon: new URL('iconos/icono-192.png', location.href).href, badge: new URL('iconos/insignia-96.png', location.href).href, lang: 'es', tag }); }
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-app]'); if (!b) return; const q = b.dataset.app;
  try {
    if (q === 'instalar' && instalar) { const i = instalar; instalar = null; i.prompt(); await i.userChoice; }
    if (q === 'activar') { if (await Notification.requestPermission() === 'granted') { localStorage.setItem(SLUG + '-avisos', '1'); await avisoMovil('Avisos activados', 'Así os llegará cada ' + PET.uno + '.', SLUG + '-si'); } else avisar('Sin tu permiso no se pueden activar'); }
    if (q === 'quitar') { localStorage.removeItem(SLUG + '-avisos'); avisar('Avisos desactivados aquí'); }
    if (q === 'probar') { const p = ejemplo(PET.ejemplos[Math.floor(Math.random() * PET.ejemplos.length)] || { nombre: 'Ejemplo', telefono: '600 000 000' }, 0, Date.now()); p.estado = PET.estados[0][0]; guardarP([p, ...leerP()]); pintar(); await avisoMovil('Nueva ' + PET.uno, [p.nombre, p.asunto].filter(Boolean).join(' · '), SLUG + p.id); }
  } catch (x) { avisar('No se ha podido. Recarga la página y prueba otra vez.'); }
  repintarApp();
});

/* ---------- pestañas ---------- */
const COLS = Object.entries(BASE.colecciones || {});
const PEST = [['peticiones', mayus(PET.titulo)], ['resenas', 'Pedir reseñas'], ...COLS.map(([id, c]) => ['c-' + id, mayus(c.nombre || id)]), D.portada && ['portada', 'Portada'], D.textos && Object.keys(D.textos).length && ['textos', 'Textos'], (BASE.opiniones || []).length && ['opiniones', 'Opiniones'], (BASE.preguntas || []).length && ['preguntas', 'Preguntas y asistente'], ['empresa', 'Contacto y horario'], (BASE.confianza || []).length && ['confianza', 'Datos destacados'], D.aviso && ['aviso', 'Aviso de arriba'], ['app', 'App y avisos']].filter(Boolean);
let actual = PEST.some(p => p[0] === location.hash.slice(1)) ? location.hash.slice(1) : 'peticiones';
function pintarPestanas() { const n = leerP().filter(p => p.estado === PET.estados[0][0]).length; $('#pestanas').innerHTML = PEST.map(([id, t]) => '<button type="button" data-id="' + id + '" aria-current="' + (id === actual) + '">' + esc(t) + (id === 'peticiones' && n ? '<small>' + n + '</small>' : '') + '</button>').join(''); const a = $('#pestanas [aria-current="true"]'); if (a && innerWidth < 900) a.scrollIntoView({ inline: 'center', block: 'nearest' }); }
$('#pestanas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; actual = b.dataset.id; history.replaceState(null, '', '#' + actual); pintar(); scrollTo(0, 0); });

/* ---------- campos ligados a los datos por su ruta ---------- */
const leer = r => r.split('.').reduce((o, k) => o == null ? o : o[k], D);
function poner(r, v) { const k = r.split('.'), u = k.pop(); let o = D; for (const x of k) { if (o[x] == null) o[x] = {}; o = o[x]; } o[u] = v; sucio(); }
function campo(et, r, tipo) {
  const v = leer(r);
  if (tipo === 'area') return '<label class="campo">' + esc(et) + '<textarea data-r="' + r + '">' + esc(v) + '</textarea></label>';
  if (tipo === 'lista') return '<label class="campo">' + esc(et) + ' (uno por línea)<textarea data-r="' + r + '" data-lineas="1">' + esc((v || []).join('\n')) + '</textarea></label>';
  if (tipo === 'si') return '<label class="marcar"><input type="checkbox" data-r="' + r + '"' + (v ? ' checked' : '') + '>' + esc(et) + '</label>';
  return '<label class="campo">' + esc(et) + '<input type="' + (tipo || 'text') + '" data-r="' + r + '" value="' + esc(v) + '"></label>';
}
document.addEventListener('input', e => { const r = e.target.dataset.r; if (!r) return; let v = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (e.target.dataset.lineas) v = v.split('\n').map(s => s.trim()).filter(Boolean); poner(r, v); });
const mover = (r, i, n) => '<div class="mover"><button type="button" class="btn peq" data-acc="subir" data-r="' + r + '" data-i="' + i + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Subir">↑</button><button type="button" class="btn peq" data-acc="bajar" data-r="' + r + '" data-i="' + i + '"' + (i === n - 1 ? ' disabled' : '') + ' aria-label="Bajar">↓</button><button type="button" class="btn peq" data-acc="quitar" data-r="' + r + '" data-i="' + i + '">Quitar</button></div>';
const anadir = (r, nuevo, t) => '<div class="fila-acc"><button class="btn" type="button" data-acc="anadir" data-r="' + r + '" data-nuevo="' + esc(JSON.stringify(nuevo)) + '">' + t + '</button></div>';
let abiertas = new Set();
document.addEventListener('click', e => {
  const b = e.target.closest('[data-acc]'); if (!b) return; e.preventDefault(); const { acc, r } = b.dataset, i = +b.dataset.i; let l = leer(r);
  if (acc === 'subir' && i > 0) [l[i - 1], l[i]] = [l[i], l[i - 1]];
  else if (acc === 'bajar' && i < l.length - 1) [l[i + 1], l[i]] = [l[i], l[i + 1]];
  else if (acc === 'quitar') { if (!confirm('¿Lo quitamos de la web?')) return; l.splice(i, 1); }
  else if (acc === 'anadir') { const n = JSON.parse(b.dataset.nuevo); if ('id' in n) { n.id = 'nuevo-' + Date.now().toString(36); abiertas.add(n.id); } l.push(n); }
  else if (acc === 'foto') { const f = b.dataset.f; if (!Array.isArray(l)) { poner(r, []); l = leer(r); } const k = l.indexOf(f); if (k >= 0) { if (l.length > 1) l.splice(k, 1); } else l.push(f); const p = leer(r.replace(/\.fotos$/, '')); if (p && 'foto' in p) p.foto = l[0]; }
  else if (acc === 'unafoto') poner(r, b.dataset.f);
  sucio(); pintar();
});
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details.ficha')) { if (d.open) abiertas.add(d.dataset.id); else abiertas.delete(d.dataset.id); } }, true);

/* ---------- pintar ---------- */
const fechaCorta = d => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }) + ', ' + d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
function pintarPeticiones(z) {
  const l = leerP(), v = filtro === 'todas' ? l : l.filter(p => p.estado === filtro);
  z.innerHTML = '<h1>' + esc(mayus(PET.titulo)) + '</h1><p class="ayuda">' + esc(PET.ayuda || 'Lo que llega desde la web. Cambia el estado según avanza: así nadie se queda sin respuesta.') + '</p>' +
    '<div class="resumen"><button type="button" data-f="todas" aria-pressed="' + (filtro === 'todas') + '"><b>' + l.length + '</b><span>Todas</span></button>' + PET.estados.map(([id, n]) => '<button type="button" data-f="' + id + '" aria-pressed="' + (filtro === id) + '"><b>' + l.filter(p => p.estado === id).length + '</b><span>' + esc(n) + '</span></button>').join('') + '</div>' +
    (esApp() && avisosPuestos() ? '' : '<div class="tarjeta" id="caja-app">' + cajaApp() + '</div>') +
    (v.length ? v.map(p => {
      const d = new Date(p.fecha), dias = Math.floor((Date.now() - d) / 864e5), tel = String(p.telefono || ''), num = tel.replace(/\D/g, '');
      const filas = [tel && ['Teléfono', '<a href="tel:' + num + '">' + esc(tel) + '</a>'], p.correo && ['Correo', '<a href="mailto:' + esc(p.correo) + '">' + esc(p.correo) + '</a>'], p.asunto && ['Qué pide', esc(p.asunto)], ...Object.entries(p.campos || {}).map(([k, x]) => [k, esc(x)]), p.mensaje && ['Mensaje', esc(p.mensaje)]].filter(Boolean);
      return '<article class="tarjeta peticion"><div><h3>' + esc(p.nombre || 'Sin nombre') + '<span class="estado" style="' + colorDe(p.estado) + '">' + esc((PET.estados.find(x => x[0] === p.estado) || ['', p.estado])[1]) + '</span></h3><p class="meta">' + fechaCorta(d) + (p.estado === PET.estados[0][0] && dias >= 2 ? ' · <span class="tarde">lleva ' + dias + ' días sin contestar</span>' : '') + '</p><dl>' + filas.map(([a, b]) => '<dt>' + esc(a) + '</dt><dd>' + b + '</dd>').join('') + '</dl>' +
        '<label class="campo">Nota interna<textarea data-nota="' + p.id + '" placeholder="Quién la lleva, cuándo se llama…">' + esc(p.nota || '') + '</textarea></label></div><div>' + (p.foto && /^data:image\//.test(p.foto) ? '<img src="' + p.foto + '" alt="Foto que mandó">' : '') +
        '<label class="campo">Estado<select data-estado="' + p.id + '">' + PET.estados.map(([id, n]) => '<option value="' + id + '"' + (p.estado === id ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label><div class="fila-acc">' + (num ? '<a class="btn peq" href="tel:' + num + '">Llamar</a><a class="btn peq" href="https://wa.me/' + (num.length === 9 ? '34' : '') + num + '" target="_blank" rel="noopener">WhatsApp</a>' : '') + (p.estado === TERMINADA ? botonResena(p) : '') + '<button class="btn peq" type="button" data-borrar="' + p.id + '">Borrar</button></div></div></article>';
    }).join('') : '<div class="vacio">' + (l.length ? 'No hay nada en este estado.' : 'Aún no ha llegado nada. Lo que se envíe desde la web aparecerá aquí.' + (PET.ejemplos.length ? '<div class="fila-acc" style="justify-content:center"><button class="btn" type="button" id="ejemplos">Cargar ' + PET.ejemplos.length + ' de ejemplo</button></div>' : '')) + '</div>') +
    '<p class="aviso-demo">Demostración: lo que llega se guarda en este navegador. En la web de verdad entra de todos los clientes, se guarda en vuestra base de datos y os llega un aviso al móvil aunque la app esté cerrada.</p>';
  $$('.resumen button', z).forEach(b => { b.onclick = () => { filtro = b.dataset.f; pintar(); }; });
  const ej = $('#ejemplos'); if (ej) ej.onclick = () => { const a = Date.now(); guardarP(PET.ejemplos.map((p, i) => ejemplo(p, i, a))); pintar(); };
  $$('[data-estado]', z).forEach(s => { s.onchange = () => { const l2 = leerP(), p = l2.find(x => x.id == s.dataset.estado); p.estado = s.value; guardarP(l2); pintar(); avisar('Estado cambiado'); }; });
  $$('[data-nota]', z).forEach(t => { t.onchange = () => { const l2 = leerP(), p = l2.find(x => x.id == t.dataset.nota); p.nota = t.value; guardarP(l2); avisar('Nota guardada'); }; });
  $$('[data-borrar]', z).forEach(b => { b.onclick = () => { if (!confirm('¿Borrar esta petición?')) return; guardarP(leerP().filter(x => x.id != b.dataset.borrar)); pintar(); }; });
}
function pintarColeccion(z, id) {
  const c = D.colecciones[id], r = 'colecciones.' + id + '.filas', campos = c.campos || [['nombre', 'Nombre'], ['corto', 'Frase corta'], ['texto', 'Texto', 'area']], uno = c.uno || 'elemento';
  const vacia = Object.fromEntries([['id', ''], ...campos.map(([k, , t]) => [k, t === 'lista' ? [] : t === 'si' ? false : k === 'nombre' || k === 'titulo' ? mayus(uno) + ' nuevo' : ''])]); if (FOTOS.length) { vacia.foto = FOTOS[0]; vacia.fotos = [FOTOS[0]]; }
  z.innerHTML = '<h1>' + esc(mayus(c.nombre || id)) + '</h1><p class="ayuda">' + esc(c.ayuda || 'Toca uno para cambiarlo. Los cambios se ven en la web al guardar.') + '</p>' +
    c.filas.map((f, i) => '<details class="tarjeta ficha" data-id="' + esc(f.id) + '"' + (abiertas.has(f.id) ? ' open' : '') + '><summary>' + (f.foto ? '<img src="' + esc(rutaFoto(f.foto)) + '" alt="" loading="lazy">' : '') + '<b>' + esc(f.nombre || f.titulo || mayus(uno)) + '</b>' + (f.oculto ? '<span class="estado" style="background:#666">Oculto</span>' : '') + '</summary>' +
      '<div class="cabeza" style="margin-top:12px">' + mover(r, i, c.filas.length) + '</div>' + campos.map(([k, et, t]) => campo(et, r + '.' + i + '.' + k, t)).join('') + campo('No enseñarlo en la web', r + '.' + i + '.oculto', 'si') +
      (FOTOS.length && (f.fotos || f.foto) ? '<p class="campo" style="margin-bottom:0">' + (f.fotos ? 'Fotos (la primera es la principal)' : 'Foto') + '</p><div class="fotos">' + FOTOS.map(x => { const k = f.fotos ? f.fotos.indexOf(x) : f.foto === x ? 0 : -1; return '<button type="button" data-acc="' + (f.fotos ? 'foto' : 'unafoto') + '" data-r="' + r + '.' + i + (f.fotos ? '.fotos' : '.foto') + '" data-f="' + esc(x) + '" aria-pressed="' + (k >= 0) + '" aria-label="Foto ' + esc(x) + '"><img src="' + esc(rutaFoto(x)) + '" alt="" loading="lazy">' + (k >= 0 && f.fotos ? '<span>' + (k + 1) + '</span>' : '') + '</button>'; }).join('') + '</div>' : '') + '</details>').join('') + anadir(r, vacia, 'Añadir ' + esc(uno));
}
const NOMBRES = { titular: 'Titular', frase: 'Frase de debajo', entrada: 'Entrada', texto: 'Texto' };
function pintar() {
  pintarPestanas(); const z = $('#zona');
  if (actual === 'peticiones') return pintarPeticiones(z);
  if (actual === 'resenas') return pintarResenas(z);
  if (actual.startsWith('c-')) return pintarColeccion(z, actual.slice(2));
  const lista = (titulo, ayuda, r, campos, nuevo, t) => { const l = leer(r); z.innerHTML = '<h1>' + titulo + '</h1><p class="ayuda">' + ayuda + '</p>' + l.map((x, i) => '<div class="tarjeta"><div class="cabeza"><h3>' + esc(x[campos[0][0]] && String(x[campos[0][0]]).length < 42 ? x[campos[0][0]] : t + ' ' + (i + 1)) + '</h3>' + mover(r, i, l.length) + '</div>' + campos.map(([k, et, tp]) => campo(et, r + '.' + i + '.' + k, tp)).join('') + '</div>').join('') + anadir(r, nuevo, 'Añadir ' + t.toLowerCase()); };
  if (actual === 'portada') { z.innerHTML = '<h1>Portada</h1><p class="ayuda">Lo primero que se ve. El titular, mejor corto.</p><div class="tarjeta">' + Object.keys(D.portada).filter(k => typeof D.portada[k] === 'string').map(k => campo(NOMBRES[k] || mayus(k.replace(/_/g, ' ')), 'portada.' + k, D.portada[k].length > 60 ? 'area' : 'text')).join('') + '</div>'; return; }
  if (actual === 'textos') { z.innerHTML = '<h1>Textos</h1><p class="ayuda">Los demás textos de la web.</p><div class="tarjeta">' + Object.keys(D.textos).filter(k => typeof D.textos[k] === 'string').map(k => campo(mayus(k.replace(/[_-]/g, ' ')), 'textos.' + k, D.textos[k].length > 60 ? 'area' : 'text')).join('') + '</div>'; return; }
  if (actual === 'opiniones') return lista('Opiniones', 'Copiadas tal cual de Google, con el nombre y la fecha.', 'opiniones', [['texto', 'Lo que dice', 'area'], ['quien', 'Quién'], ['cuando', 'Cuándo']], { texto: '', quien: 'Reseña de Google', cuando: '' }, 'Opinión');
  if (actual === 'preguntas') return lista('Preguntas y asistente', 'Lo que contesta el asistente de la web. Las palabras clave le dicen cuándo usar cada respuesta.', 'preguntas', [['p', 'Pregunta'], ['r', 'Respuesta', 'area'], ['claves', 'Palabras clave', 'lista']], { p: 'Pregunta nueva', r: '', claves: [] }, 'Pregunta');
  if (actual === 'confianza') return lista('Datos destacados', 'La nota de Google y las cifras de la web. Solo datos que se puedan comprobar.', 'confianza', [['cifra', 'Cifra'], ['texto', 'Texto']], { cifra: '', texto: '' }, 'Dato');
  if (actual === 'empresa') { z.innerHTML = '<h1>Contacto y horario</h1><p class="ayuda">Se cambian en toda la web a la vez.</p><div class="tarjeta"><div class="dos">' + campo('Teléfono', 'empresa.telefono', 'tel') + campo('WhatsApp (con 34 delante)', 'empresa.whatsapp', 'tel') + '</div>' + campo('Correo', 'empresa.correo', 'email') + '<div class="dos">' + campo('Dirección', 'empresa.direccion') + campo('Código postal y ciudad', 'empresa.cp') + '</div></div>' + ((D.empresa.horario || []).length ? '<div class="tarjeta"><h3>Horario</h3>' + D.empresa.horario.map((h, i) => '<div class="dos">' + campo('Días', 'empresa.horario.' + i + '.dias') + campo('Horas', 'empresa.horario.' + i + '.horas') + '</div>').join('') + '</div>' : ''); return; }
  if (actual === 'aviso') { z.innerHTML = '<h1>Aviso de arriba</h1><p class="ayuda">Una franja encima de la web para avisar de algo: vacaciones, una feria, una promoción.</p><div class="tarjeta">' + campo('Mostrar el aviso', 'aviso.activo', 'si') + campo('Texto', 'aviso.texto') + campo('Al pulsarlo lleva a (por ejemplo #contacto)', 'aviso.enlace') + '</div>'; return; }
  if (actual === 'app') z.innerHTML = '<h1>App y avisos</h1><p class="ayuda">Lleva el panel en el móvil y entérate en el momento de cada ' + esc(PET.uno) + '.</p><div class="tarjeta" id="caja-app">' + cajaApp() + '</div><p class="aviso-demo">Para probarlo: activa los avisos, abre la web de ejemplo en este mismo aparato y rellena el formulario. En la web de verdad el aviso llega a todos los móviles del equipo que lo tengan activado, venga de donde venga.</p>';
}
pintar(); sucio();
let vistas = localStorage.getItem(SLUG + '-peticiones'); // al volver a la app se repinta solo si ha llegado algo nuevo
document.addEventListener('visibilitychange', () => { const l = localStorage.getItem(SLUG + '-peticiones'); if (!document.hidden && l !== vistas && actual === 'peticiones' && !document.activeElement.matches('textarea')) pintar(); vistas = l; });
addEventListener('storage', e => { if (e.key === SLUG + '-peticiones' && actual === 'peticiones') pintar(); });
