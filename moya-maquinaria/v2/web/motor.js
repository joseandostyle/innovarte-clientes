/* Motor de las webs de Innovarte. Pone los datos de web/datos.js en la página (con los cambios del panel encima) y hace
   que funcionen las fichas, el asistente, los formularios, el horario, el comparador… El diseño es de cada web:
   aquí no hay estilos, solo comportamiento. Guía: herramientas/maquina-de-propuestas/kit/GUIA-WEB.md */
(function () {
'use strict';
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const B = window.DATOS || {}, FOTOS = window.FOTOS || {}, SLUG = B.slug || 'web';
const copia = x => JSON.parse(JSON.stringify(x));
const D = copia(B), I = B.interfaz || {}, RAIZ = B.raiz || ''; // I y RAIZ: solo en las versiones en otro idioma (kit/idiomas.mjs)
const tx = (k, es) => I[k] === undefined ? es : I[k], re = (k, es) => I.re && I.re[k] ? new RegExp(I.re[k]) : es;
try { const c = JSON.parse(localStorage.getItem(SLUG + '-datos') || 'null');
  if (c && B.interfaz) { for (const k in c.colecciones || {}) ((D.colecciones[k] || {}).filas || []).forEach(f => { const o = (c.colecciones[k].filas || []).find(x => x.id === f.id); if (o) { f.oculto = o.oculto; if (/^[\d.,\s€]*$/.test(o.precio || '')) f.precio = o.precio; } }); }
  else if (c) for (const k in c) D[k] = k === 'colecciones' ? Object.assign({}, D[k], c[k]) : c[k]; } catch (e) { /* sin cambios del panel */ }
const E = D.empresa || (D.empresa = {}), COL = D.colecciones || (D.colecciones = {});
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
const llano = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const fichasDe = c => ((COL[c] || {}).filas || []).filter(f => f.oculto !== true);

/* ---------- valores ---------- */
const paso = (o, r) => r.split('.').reduce((x, k) => x == null ? x : x[k], o);
function valor(ruta, item) {
  ruta = ruta.trim(); if (ruta === '.') return item;
  if (item && typeof item === 'object') { const v = paso(item, ruta); if (v !== undefined) return v; }
  if (/^[a-z0-9_-]+$/i.test(ruta) && COL[ruta]) return fichasDe(ruta);
  return paso(D, ruta);
}
const hay = v => Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && v !== '' && v !== false;
const rellenar = (t, item) => t.replace(/\{([^}]+)\}/g, (m, r) => { const v = valor(r, item); return v == null ? '' : v; });
const telefono = t => { const n = String(t || '').replace(/\D/g, ''); return n ? 'tel:+' + (n.length === 9 ? '34' + n : n) : ''; };
const enlaceWa = t => { let n = String(E.whatsapp || '').replace(/\D/g, ''); if (n.length === 9) n = '34' + n; return n ? 'https://wa.me/' + n + (t ? '?text=' + encodeURIComponent(t) : '') : ''; };
const enlaceMapa = () => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(E.mapa || [E.nombre, E.direccion, E.cp].filter(Boolean).join(', '));
const rutaFoto = id => /[/.]/.test(id) ? id : RAIZ + 'web/fotos/' + id + '.webp';
const foto = (id, alt, extra) => { const m = FOTOS[id] || []; return '<img src="' + esc(rutaFoto(id)) + '" alt="' + esc(alt || '') + '"' + (m[0] ? ' width="' + m[0] + '" height="' + m[1] + '"' : '') + ' ' + (extra || 'loading="lazy" decoding="async"') + '>'; };

/* ---------- pintar: data-si, data-lista, data-campo, data-parrafos, data-foto, data-attr ---------- */
function pintar(raiz, item) {
  // primero lo que se quita, para no trabajar de más
  $$('[data-si]', raiz).forEach(n => { if (n.isConnected || raiz.contains(n)) { const r = n.dataset.si, no = r[0] === '!'; if (hay(valor(no ? r.slice(1) : r, item)) === no) n.remove(); else n.removeAttribute('data-si'); } });
  $$('template[data-lista]', raiz).forEach(t => {
    if (!raiz.contains(t)) return;
    let l = valor(t.dataset.lista, item) || []; if (!Array.isArray(l)) l = [l];
    if (t.dataset.filtro) { const [k, v] = t.dataset.filtro.split('='); l = l.filter(x => v === undefined ? hay(x[k]) : String(x[k]) === v); }
    if (t.dataset.menos !== undefined && item) l = l.filter(x => x !== item && x.id !== item.id);
    if (t.dataset.max) l = l.slice(0, +t.dataset.max);
    const col = Object.keys(COL).find(c => c === t.dataset.lista);
    const trozo = document.createDocumentFragment();
    l.forEach((x, i) => {
      const f = t.content.cloneNode(true), caja = document.createElement('div'); caja.append(f);
      const it = x && typeof x === 'object' ? Object.assign({ n: i + 1, nn: String(i + 1).padStart(2, '0') }, x) : x;
      if (col && it && it.id) { caja.firstElementChild && (caja.firstElementChild.dataset.id = it.id); if (it.familia && caja.firstElementChild) caja.firstElementChild.dataset.familia = it.familia; $$('[data-ir]', caja).forEach(a => { a.href = '#/' + col + '/' + it.id; a.removeAttribute('data-ir'); }); }
      pintar(caja, it);
      if (typeof x === 'string' && item && item.nombre) $$('img', caja).forEach(im => { if (!im.alt) im.alt = item.nombre + (l.length > 1 ? tx('foto', ', foto ') + (i + 1) : ''); });
      trozo.append(...caja.childNodes);
    });
    t.after(trozo); t.remove();
  });
  $$('[data-campo]', raiz).forEach(n => { const v = valor(n.dataset.campo, item); if (v !== undefined && v !== null) n.textContent = Array.isArray(v) ? v.join(', ') : v; n.removeAttribute('data-campo'); });
  $$('[data-parrafos]', raiz).forEach(n => { const v = valor(n.dataset.parrafos, item); if (v) n.innerHTML = String(v).split(/\n+/).map(p => '<p>' + esc(p) + '</p>').join(''); n.removeAttribute('data-parrafos'); });
  $$('[data-foto]', raiz).forEach(n => { const v = valor(n.dataset.foto, item), id = (Array.isArray(v) ? v[0] : v) || (FOTOS[n.dataset.foto] ? n.dataset.foto : ''); if (!id) { if (!n.getAttribute('src')) n.remove(); return; } const m = FOTOS[id] || []; n.src = rutaFoto(id); if (m[0]) { n.width = m[0]; n.height = m[1]; } if (!n.getAttribute('alt')) n.alt = item && (item.alt || item.titulo || item.nombre) || ''; n.removeAttribute('data-foto'); });
  $$('[data-attr]', raiz).forEach(n => { n.dataset.attr.split(';').forEach(p => { const i = p.indexOf('='); if (i < 0) return; const a = p.slice(0, i).trim(), r = p.slice(i + 1).trim(), v = r.includes('{') ? rellenar(r, item) : valor(r, item); if (hay(v) && !/^on/i.test(a) && !/^\s*javascript:/i.test(v)) n.setAttribute(a, v); }); n.removeAttribute('data-attr'); });
  $$('[data-llamar]', raiz).forEach(n => { const h = telefono(n.dataset.llamar && valor(n.dataset.llamar, item) || E.telefono); if (h) n.href = h; else n.hidden = true; });
  $$('[data-whatsapp]', raiz).forEach(n => { const h = enlaceWa(rellenar(n.dataset.whatsapp, item)); if (h) { n.href = h; n.target = '_blank'; n.rel = 'noopener'; } else n.hidden = true; });
  $$('[data-correo]', raiz).forEach(n => { if (E.correo) { n.href = 'mailto:' + E.correo; if (!n.textContent.trim()) n.textContent = E.correo; } else n.hidden = true; });
  $$('[data-mapa]', raiz).forEach(n => { n.href = enlaceMapa(); n.target = '_blank'; n.rel = 'noopener'; });
  $$('[data-resena]', raiz).forEach(n => { n.href = (D.resenas || {}).enlace || enlaceMapa(); n.target = '_blank'; n.rel = 'noopener'; });
  $$('select[data-opciones]', raiz).forEach(s => { const l = valor(s.dataset.opciones, item) || []; s.insertAdjacentHTML('beforeend', l.map(x => { const t = typeof x === 'object' ? x.nombre || x.titulo : x; return '<option>' + esc(t) + '</option>'; }).join('')); s.removeAttribute('data-opciones'); });
  $$('[data-abierto]', raiz).forEach(ponHorario);
  $$('[data-comparar]', raiz).forEach(comparar);
  $$('[data-galeria]', raiz).forEach(galeria);
  aparecer(raiz);
}

/* ---------- abierto ahora (hora de España) ---------- */
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const hm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
function horario(ahora = new Date()) {
  const T = E.tramos; if (!T || !Object.keys(T).length) return null;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(ahora).map(x => [x.type, x.value]));
  const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), m = (+p.hour % 24) * 60 + +p.minute;
  for (const [a, b] of T[d] || []) if (m >= a && m < b) return { abierto: true, texto: 'Abierto ahora, hasta las ' + hm(b % 1440) };
  for (const [a, b] of T[(d + 6) % 7] || []) if (b > 1440 && m < b - 1440) return { abierto: true, texto: 'Abierto ahora, hasta las ' + hm(b - 1440) };
  for (let k = 0; k < 8; k++) { const l = (T[(d + k) % 7] || []).filter(([a]) => k > 0 || a > m); if (l.length) return { abierto: false, texto: 'Cerrado ahora. Abre ' + (k === 0 ? 'hoy' : k === 1 ? 'mañana' : 'el ' + DIA[(d + k) % 7]) + ' a las ' + hm(l[0][0]) }; }
  return null;
}
function ponHorario(n) { const h = horario(); if (!h) { n.hidden = true; return; } const t = $('[data-abierto-texto]', n) || n; t.textContent = h.texto; n.dataset.estado = h.abierto ? 'abierto' : 'cerrado'; }

/* ---------- comparador antes y después ---------- */
function comparar(c) {
  if (c.dataset.listo) return; c.dataset.listo = '1';
  let r = $('input[type=range]', c); if (!r) { r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = c.dataset.comparar || 50; c.append(r); }
  if (!r.getAttribute('aria-label')) r.setAttribute('aria-label', 'Mover entre antes y después');
  const f = () => c.style.setProperty('--corte', r.value + '%'); r.addEventListener('input', f); f();
}

/* ---------- galería: [data-galeria] con botones o imágenes; se ve a pantalla completa ---------- */
function galeria(g) {
  if (g.dataset.listo) return; g.dataset.listo = '1';
  const ims = $$('img', g); ims.forEach((im, i) => { const b = im.closest('button,a') || im; if (b === im) { im.tabIndex = 0; im.setAttribute('role', 'button'); } b.addEventListener('click', e => { e.preventDefault(); ampliar(ims, i); }); b.addEventListener('keydown', e => { if (b === im && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); ampliar(ims, i); } }); });
}
function ampliar(ims, i) {
  const d = document.createElement('dialog'); d.className = 'm-ampliar'; d.setAttribute('aria-label', tx('ampliada', 'Foto ampliada'));
  d.innerHTML = '<img alt=""><p></p><button type="button" data-x aria-label="' + tx('cerrar', 'Cerrar') + '">×</button>' + (ims.length > 1 ? '<button type="button" data-a aria-label="' + tx('anterior', 'Anterior') + '">‹</button><button type="button" data-s aria-label="' + tx('siguiente', 'Siguiente') + '">›</button>' : '');
  const ver = () => { const o = ims[i]; $('img', d).src = o.currentSrc || o.src; $('img', d).alt = o.alt; $('p', d).textContent = o.alt; };
  const mover = n => { i = (i + n + ims.length) % ims.length; ver(); };
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-x]')) d.close(); else if (e.target.closest('[data-a]')) mover(-1); else if (e.target.closest('[data-s]')) mover(1); });
  d.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') mover(-1); if (e.key === 'ArrowRight') mover(1); });
  let x0 = null; d.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); d.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50 && ims.length > 1) mover(dx > 0 ? -1 : 1); });
  d.addEventListener('close', () => d.remove()); document.body.append(d); ver(); d.showModal();
}

/* ---------- aparecer al bajar ---------- */
let ojo = null;
function aparecer(raiz) {
  const l = $$('[data-aparece]:not(.visto)', raiz); if (!l.length) return;
  if (reducido || !('IntersectionObserver' in window)) return l.forEach(n => n.classList.add('visto'));
  if (!ojo) ojo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  l.forEach(n => ojo.observe(n));
}

/* ---------- páginas propias: #/productos/cortinas  ·  #/aviso-legal ---------- */
const PLANT = {}; $$('template[data-pagina]').forEach(t => { PLANT[t.dataset.pagina] = t; });
const tituloIni = document.title; let altura = 0, enPagina = false, primera = true;
function irA() {
  const h = decodeURIComponent(location.hash), inicio = $('[data-inicio]'), zona = $('[data-paginas]');
  cerrarMenus();
  const m = h.match(/^#\/([a-z0-9-]+)(?:\/([^/?]+))?/i), item = m && m[2] && fichasDe(m[1]).find(f => f.id === m[2]), t = m && PLANT[m[1]];
  if (m && zona && t && (item || !m[2])) {
    if (!enPagina) altura = scrollY;
    enPagina = true; zona.replaceChildren(t.content.cloneNode(true)); pintar(zona, item || undefined); zona.hidden = false; if (inicio) inicio.hidden = true;
    document.title = (item ? item.nombre || item.titulo : (($('h1', zona) || {}).textContent || '').replace(/\*/g, '')) + ' · ' + (E.nombre || '');
    formularios(zona); scrollTo(0, 0); const h1 = $('h1', zona); if (h1 && !primera) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
    document.dispatchEvent(new CustomEvent('motor:pagina', { detail: { coleccion: m[1], item } }));
  } else {
    const volvia = enPagina; enPagina = false; if (zona) { zona.hidden = true; zona.replaceChildren(); } if (inicio) inicio.hidden = false; document.title = tituloIni;
    const d = h.length > 1 && !h.startsWith('#/') && document.getElementById(h.slice(1));
    if (d) d.scrollIntoView({ behavior: volvia || primera || reducido ? 'auto' : 'smooth' }); else if (volvia) scrollTo(0, altura);
    if (volvia) document.dispatchEvent(new CustomEvent('motor:inicio'));
  }
  primera = false;
}

/* ---------- menús, aviso de arriba y botones flotantes ---------- */
function cerrarMenus() { $$('[data-menu-abrir][aria-expanded="true"]').forEach(b => { b.setAttribute('aria-expanded', 'false'); const m = document.getElementById(b.getAttribute('aria-controls')); if (m) m.hidden = true; }); document.documentElement.classList.remove('menu-abierto'); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-menu-abrir]');
  if (b) { const m = document.getElementById(b.getAttribute('aria-controls')), ab = b.getAttribute('aria-expanded') === 'true'; cerrarMenus(); if (!ab && m) { m.hidden = false; b.setAttribute('aria-expanded', 'true'); document.documentElement.classList.add('menu-abierto'); } return; }
  const a = e.target.closest('a[href^="#"]');
  if (a) { if (a.getAttribute('href') === location.hash) irA(); else if (a.closest('[hidden],[data-menu]')) cerrarMenus(); }
  else if (!e.target.closest('[data-menu]')) cerrarMenus();
  if (e.target.closest('[data-aviso-cerrar]')) { const x = $('[data-aviso]'); if (x) x.hidden = true; try { sessionStorage.setItem(SLUG + '-aviso', D.aviso.texto); } catch (f) { /* da igual */ } }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const b = $('[data-menu-abrir][aria-expanded="true"]'); if (b) { cerrarMenus(); b.focus(); } } });
function avisoArriba() { const n = $('[data-aviso]'), a = D.aviso || {}; if (!n) return; let visto = ''; try { visto = sessionStorage.getItem(SLUG + '-aviso'); } catch (e) { /* da igual */ } n.hidden = !a.activo || !a.texto || visto === a.texto; const t = $('[data-aviso-texto]', n); if (t) { t.textContent = a.texto || ''; if (t.tagName === 'A') t.href = a.enlace || '#'; } }
// se ven al bajar y se apartan al llegar al pie, que ya lleva el contacto: así no tapan el teléfono ni la dirección
function flotantes() { const f = $('[data-flotantes]'); if (!f) return; const alPie = () => document.documentElement.scrollHeight - innerHeight - scrollY < 90 && !!$('footer a[href^="tel:"],footer a[href*="wa.me"],footer a[href^="mailto:"]'), g = () => { f.classList.toggle('oculto', (scrollY < innerHeight * .45 && !enPagina) || alPie()); }; addEventListener('scroll', g, { passive: true }); addEventListener('resize', g); document.addEventListener('motor:pagina', g); g(); }

/* ---------- filtros: <div data-filtros="productos"></div> crea un botón por familia ---------- */
function filtros() {
  $$('[data-filtros]').forEach(z => { const c = z.dataset.filtros, fam = [...new Set(fichasDe(c).map(f => f.familia).filter(Boolean))]; if (fam.length < 2) { z.hidden = true; return; }
    z.setAttribute('role', 'group'); if (!z.getAttribute('aria-label')) z.setAttribute('aria-label', 'Filtrar');
    z.innerHTML = ['Todo', ...fam].map((f, i) => '<button type="button" aria-pressed="' + (i === 0) + '" data-f="' + (i ? esc(f) : '') + '">' + esc(f) + '</button>').join('');
    z.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $$('button', z).forEach(x => x.setAttribute('aria-pressed', x === b)); $$('[data-familia]', $('[data-inicio]') || document).forEach(n => { if (fichasDe(c).some(f => f.id === n.dataset.id)) n.hidden = !!b.dataset.f && n.dataset.familia !== b.dataset.f; }); }); });
}

/* ---------- formularios: <form data-peticion="Presupuesto"> ---------- */
const reducirFoto = (archivo, lado = 1100) => new Promise((ok, mal) => { const u = URL.createObjectURL(archivo), i = new Image(); i.onload = () => { const k = Math.min(1, lado / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); }; i.onerror = () => { URL.revokeObjectURL(u); mal(new Error('No se puede leer la foto')); }; i.src = u; });
function guardarPeticion(p) {
  const k = SLUG + '-peticiones'; let l = []; try { l = JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { /* vacía */ }
  p = Object.assign({ id: Date.now(), fecha: new Date().toISOString(), estado: ((D.peticion || {}).estados || [['nueva']])[0][0], origen: 'web' }, p); l.unshift(p);
  try { localStorage.setItem(k, JSON.stringify(l.slice(0, 60))); } catch (e) { p.foto = ''; l[0] = p; try { localStorage.setItem(k, JSON.stringify(l.slice(0, 20))); } catch (f) { /* sin sitio */ } }
  avisarPanel(p); document.dispatchEvent(new CustomEvent('motor:peticion', { detail: p })); return p;
}
async function avisarPanel(p) { // si en este aparato se activaron los avisos del panel, salta como saltaría en el móvil del negocio
  try { if (localStorage.getItem(SLUG + '-avisos') !== '1' || Notification.permission !== 'granted') return; const base = new URL(RAIZ + 'panel/', location.href.split('#')[0].replace(/[^/]*$/, '')), r = await navigator.serviceWorker.getRegistration(base.href); if (r) await r.showNotification('Nueva ' + ((D.peticion || {}).uno || 'petición'), { body: [p.nombre, p.asunto, p.campos && Object.values(p.campos)[0]].filter(Boolean).slice(0, 3).join(' · '), icon: new URL('iconos/icono-192.png', base).href, badge: new URL('iconos/insignia-96.png', base).href, lang: 'es', tag: SLUG + p.id }); } catch (e) { /* sin avisos */ }
}
const MENSAJE = { nombre: 'Dinos tu nombre.', telefono: 'Pon un teléfono de 9 cifras para poder llamarte.', correo: 'Ese correo no parece completo.', acepto: 'Marca la casilla para que podamos contestarte.' }; Object.assign(MENSAJE, I.errores);
function formularios(raiz) {
  $$('form[data-peticion]', raiz).forEach(f => {
    if (f.dataset.listo) return; f.dataset.listo = '1'; f.noValidate = true;
    f.insertAdjacentHTML('beforeend', '<input class="m-trampa" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">');
    let av = $('[data-error]', f); if (!av) { av = document.createElement('p'); av.dataset.error = ''; av.className = 'm-error'; (f.querySelector('[type=submit],button:not([type])') || f.lastElementChild).before(av); } av.setAttribute('role', 'alert');
    f.addEventListener('input', e => { e.target.removeAttribute('aria-invalid'); av.textContent = ''; });
    f.addEventListener('submit', async e => {
      e.preventDefault(); if (f.elements.web && f.elements.web.value) return;
      const campos = [...f.elements].filter(x => x.name && x.name !== 'web' && x.type !== 'submit');
      const mal = campos.find(x => (x.required && (x.type === 'checkbox' ? !x.checked : !x.value.trim())) || (x.value && x.type === 'tel' && x.value.replace(/\D/g, '').length < 9) || (x.value && x.type === 'email' && !/^\S+@\S+\.\S{2,}$/.test(x.value)));
      if (mal) { mal.setAttribute('aria-invalid', 'true'); mal.focus(); av.textContent = MENSAJE[mal.name] || (mal.type === 'tel' ? MENSAJE.telefono : mal.type === 'email' ? MENSAJE.correo : tx('falta', 'Te falta rellenar esto.')); return; }
      const p = { nombre: '', telefono: '', correo: '', asunto: '', mensaje: '', campos: {}, foto: '' };
      for (const x of campos) { if (x.type === 'checkbox' && x.name === 'acepto') continue; if (x.type === 'file') { if (x.files[0]) try { p.foto = await reducirFoto(x.files[0], 900); } catch (g) { /* sin foto */ } continue; } if ((x.type === 'radio' || x.type === 'checkbox') && !x.checked) continue; const v = x.value.trim(); if (!v) continue; if (x.name in p && x.name !== 'campos') p[x.name] = v; else { const et = x.dataset.etiqueta || (x.closest('label') && x.closest('label').childNodes[0].textContent.trim()) || x.name; p.campos[et.replace(/[:*?¿]/g, '').trim() || x.name] = v; } }
      if (!p.asunto) p.asunto = f.dataset.peticion || ''; guardarPeticion(p);
      const g = $('template[data-gracias]', f.parentElement) || $('template[data-gracias]'), c = document.createElement('div'); c.className = 'm-gracias'; c.tabIndex = -1; c.setAttribute('role', 'status');
      if (g) { c.append(g.content.cloneNode(true)); pintar(c, p); } else c.innerHTML = '<h3>Recibido' + (p.nombre ? ', ' + esc(p.nombre.split(' ')[0]) : '') + '.</h3><p>Te contestamos en cuanto lo veamos.</p>';
      c.insertAdjacentHTML('beforeend', '<p class="m-demo">' + tx('demo', 'Web de demostración: esto no se ha enviado a nadie. Así os llegaría al panel.') + '</p>'); f.replaceWith(c); c.focus({ preventScroll: false });
    });
  });
}

/* ---------- asistente: contesta solo con los datos de la web ---------- */
function responder(t) {
  const q = llano(t), tel = E.telefono ? '<a href="' + telefono(E.telefono) + '">' + esc(E.telefono) + '</a>' : '', wa = enlaceWa(), con = [tel && tx('enEl', 'en el ') + tel, wa && tx('por', 'por ') + '<a href="' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp</a>'].filter(Boolean).join(tx('o', ' o '));
  const pal = q.split(/[^a-z0-9ñ]+/).filter(x => x.length > 2);
  if (re('hola', /^(hola|buenas|buenos|hey|ey)\b/).test(q) && pal.length < 3) return tx('hola', '¡Hola! ¿Qué necesitas saber?');
  if (re('gracias', /^(gracias|vale|ok|perfecto|genial)\b/).test(q)) return tx('gracias', 'A ti. Si te queda alguna duda, aquí estamos.');
  if (re('persona', /persona|humano|hablar con|llamar|telefono/).test(q) && con) return con[0].toUpperCase() + con.slice(1) + '.';
  // 1) preguntas preparadas  2) fichas por su nombre: gana la que más palabras acierta
  const punt = (cl, extra) => (cl || []).reduce((s, c) => { const k = llano(c); return s + (k.includes(' ') ? (q.includes(k) ? 3 : 0) : pal.some(p => p === k || (k.length > 3 && (p.startsWith(k) || (p.length > 4 && k.startsWith(p))))) ? 2 : 0); }, 0) + (extra || 0);
  let mejor = null; (D.preguntas || []).forEach(x => { const n = punt(x.claves && x.claves.length ? x.claves : llano(x.p).split(/\W+/).filter(w => w.length > 4)); if (n && (!mejor || n > mejor.n)) mejor = { n, r: esc(x.r).replace(/\[([^\]]+)\]\((#[^)\s]*|https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>') }; });
  for (const c in COL) fichasDe(c).forEach(f => { const n = punt(llano(f.nombre || f.titulo || '').split(/\W+/).filter(w => w.length > 3)); if (n >= 2 && (!mejor || n > mejor.n)) mejor = { n, r: '<b>' + esc(f.nombre || f.titulo) + '.</b> ' + esc(f.corto || '') + (f.precio ? ' ' + esc(f.precio) + '.' : '') + (PLANT[c] ? ' <a href="#/' + c + '/' + esc(f.id) + '">' + tx('ficha', 'Ver la ficha') + '</a>.' : '') }; });
  if (mejor && mejor.n >= 2) return mejor.r;
  if (/horar|abr[ei]|abiert|cierr|cerrad|a que hora|cuando/.test(q) && (E.horario || []).length) { const h = horario(); return (h ? esc(h.texto) + '. ' : '') + 'Horario: ' + E.horario.map(x => esc(x.dias.toLowerCase()) + ', ' + esc(x.horas.toLowerCase())).join('; ') + '.'; }
  if (re('donde', /donde|direcci|llegar|ubicaci|mapa|aparca|parking/).test(q) && E.direccion) return tx('estamos', 'Estamos en ') + esc([E.direccion, E.cp].filter(Boolean).join(', ')) + '. <a href="' + esc(enlaceMapa()) + '" target="_blank" rel="noopener">' + tx('llegar', 'Cómo llegar') + '</a>.';
  if (re('correo', /whats|escrib|mensaje|correo|email|mail/).test(q)) return (con ? con[0].toUpperCase() + con.slice(1) : '') + (E.correo ? (con ? tx('tambien', '. También en ') : tx('porCorreo', 'Por correo, en ')) + '<a href="mailto:' + esc(E.correo) + '">' + esc(E.correo) + '</a>' : '') + '.';
  return tx('nose', 'Eso es mejor que lo confirme una persona') + (con ? ': ' + con : '') + '.';
}
function asistente() {
  const bs = $$('[data-asistente]'); if (!bs.length) return; const A = D.asistente || {};
  const c = document.createElement('div'); c.className = 'm-chat'; c.id = 'm-chat'; c.hidden = true; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', tx('asistenteDe', 'Asistente de ') + (E.nombre || 'la web'));
  c.innerHTML = '<header><span><b>' + esc(A.nombre || 'Asistente') + '</b><small>' + tx('responde', 'Responde con los datos de la web') + '</small></span><button type="button" data-cerrar aria-label="' + tx('cerrarAsistente', 'Cerrar el asistente') + '">×</button></header><div class="m-mensajes" aria-live="polite"></div><div class="m-sugerencias"></div><form><input placeholder="' + tx('pregunta', 'Una pregunta…') + '" autocomplete="off" aria-label="' + tx('preguntaPara', 'Pregunta para el asistente') + '" maxlength="300"><button>' + tx('enviar', 'Enviar') + '</button></form>';
  document.body.append(c); const M = $('.m-mensajes', c), I = $('input', c);
  const decir = (h, yo) => { const d = document.createElement('div'); d.className = yo ? 'm-yo' : 'm-el'; if (yo) d.textContent = h; else d.innerHTML = h; M.append(d); M.scrollTop = M.scrollHeight; };
  const preguntar = t => { t = t.trim(); if (!t) return; decir(t, true); setTimeout(() => decir(responder(t)), reducido ? 0 : 380); };
  let quien = null; const abrir = b => { quien = b; c.hidden = false; bs.forEach(x => x.setAttribute('aria-expanded', 'true')); document.documentElement.classList.add('m-chat-abierto'); if (!M.children.length) { decir(esc(A.saludo || 'Hola. Pregúntame lo que quieras.')); $('.m-sugerencias', c).innerHTML = (A.sugerencias || []).slice(0, 4).map(s => '<button type="button">' + esc(s) + '</button>').join(''); } I.focus({ preventScroll: true }); };
  const cerrar = () => { c.hidden = true; bs.forEach(x => x.setAttribute('aria-expanded', 'false')); document.documentElement.classList.remove('m-chat-abierto'); if (quien) quien.focus({ preventScroll: true }); };
  bs.forEach(b => { b.setAttribute('aria-controls', 'm-chat'); b.setAttribute('aria-expanded', 'false'); b.addEventListener('click', e => { e.preventDefault(); c.hidden ? abrir(b) : cerrar(); }); });
  c.addEventListener('click', e => { if (e.target.closest('[data-cerrar]')) cerrar(); else if (e.target.closest('.m-sugerencias button')) preguntar(e.target.textContent); else if (e.target.closest('.m-mensajes a[href^="#"]') && innerWidth < 760) cerrar(); });
  $('form', c).addEventListener('submit', e => { e.preventDefault(); preguntar(I.value); I.value = ''; }); c.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); cerrar(); } });
}

/* ---------- arranque ---------- */
window.MOTOR = { datos: D, foto, rutaFoto, valor, pintar, horario, responder, reducirFoto, guardarPeticion, ampliar, comparar, enlaceWa, telefono, esc, reducido, fichas: fichasDe };
function arrancar() {
  const html = document.documentElement; html.classList.add('js');
  try { pintar(document.body); avisoArriba(); filtros(); formularios(document); asistente(); flotantes(); addEventListener('hashchange', irA); irA(); setInterval(() => $$('[data-abierto]').forEach(ponHorario), 60000); }
  catch (e) { html.classList.remove('js'); console.error('Motor de la web:', e); } // si algo falla, la página se ve entera igualmente
  html.classList.add('listo'); document.dispatchEvent(new CustomEvent('motor:listo'));
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
