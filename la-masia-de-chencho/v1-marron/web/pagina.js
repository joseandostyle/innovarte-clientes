/* La Masía de Chencho: lo propio de esta página */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, raton = matchMedia('(hover: hover) and (pointer: fine)').matches;
const D = window.DATOS, html = document.documentElement; html.classList.add('js');
const crea = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const seg = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const llano = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const filas = k => (window.MOTOR && MOTOR.fichas ? MOTOR.fichas(k) : D.colecciones[k].filas);
const enlaces = r => { $$('[data-reservar]', r).forEach(a => { a.href = D.empresa.reservas; a.target = '_blank'; a.rel = 'noopener'; }); $$('[data-red]', r).forEach(a => { a.href = D.empresa[a.dataset.red]; a.target = '_blank'; a.rel = 'noopener'; }); };

/* ---------- la bodega: qué vino va con qué ---------- */
const CON = [
  ['marisco', 'Marisco o arroz de mar', /marisc|gamba|bogavante|sepia|calamar|chipiron|pulpo|fideua|langost|berberech|quisquilla|arroz de mar|negro|negra|almeja|mejillon|cigala|paella/],
  ['pescado', 'Pescado', /pescado|bacalao|rape|merluza|cogote|gallo|san pedro|lubina|dorada|cebolla/],
  ['carne', 'Carne o arroz de carne', /rabo|toro|pichon|costra|carne|cordero|ternera|tartar de carne|steak|caza|pato|conejo|costilla/],
  ['setas', 'Setas', /seta|boletus|trufa|hongo|champi/],
  ['brasa', 'A la brasa', /brasa|chuleta|chuleton|entrecot|solomillo|wagyu|vaca|pluma|parrilla|iberic/],
  ['atun', 'Atún rojo', /atun/],
  ['aperitivo', 'Para picar', /picar|aperitivo|croqueta|\bostras?\b|caviar|jamon|anchoa|hueva|cecina|entrante|entrada|foie|queso curado|molleja|almendra|tapas|bondiola|lomito/],
  ['verdura', 'Verdura', /verdura|tempura|alcachofa|pimiento|ensalada|vegetarian|vegan|tomate/],
  ['postre', 'Postre', /postre|\btartas?\b|torrija|flan|chocolate|dulce|helado|turron|queso/]];
const NOMBRE = Object.fromEntries(CON.map(c => [c[0], c[1]]));
function entender(t) { t = llano(t); if (!t.trim()) return null; if (/steak|tartar de carne/.test(t)) return 'carne'; if (/\btartas?\b|torrija|flan|postre|helado|chocolate/.test(t)) return 'postre'; if (/ajo blanco|salpicon/.test(t)) return 'marisco'; if (/atun/.test(t)) return 'atun'; if (/rabo|toro|pichon/.test(t)) return 'carne';
  if (/pluma|chuleta|entrecot|solomillo|wagyu/.test(t) && !/cecina/.test(t)) return 'brasa'; if (/molleja|croqueta|cecina|anchoa|hueva|bondiola/.test(t)) return 'aperitivo'; if (/alcachofa/.test(t)) return 'verdura';
  const c = CON.find(c => c[2].test(t)); return c ? c[0] : null; }
const euros = p => parseFloat(String(p).replace(/\./g, '').replace(',', '.')) || 0;
function proponer(con, tope, n) {
  const van = filas('vinos').filter(v => (v.con || []).includes(con) && (con === 'aperitivo' || !(n > 2) || v.familia !== 'Generosos y de licor')), pos = v => v.con.indexOf(con);
  const dentro = van.filter(v => euros(v.precio) <= tope).sort((a, b) => pos(a) - pos(b) || (tope > 60 ? euros(b.precio) - euros(a.precio) : euros(a.precio) - euros(b.precio)));
  const r = []; for (const v of dentro) if (r.length < 3 && !r.some(x => x.familia === v.familia && r.filter(y => y.familia === v.familia).length > (/carne|brasa|setas/.test(con) ? 2 : 1))) r.push(v);
  for (const v of dentro) if (r.length < 3 && !r.includes(v)) r.push(v);
  return r; }
const ficha = v => `<a class="v1" href="#/vinos/${seg(v.id)}"><b>${seg(v.nombre)}</b><span>${seg([v.uva, v.zona].filter(Boolean).join(', '))}</span><span>${seg(v.corto)}</span><span class="pr">${seg(v.precio)}${v.copa ? `<br><span style="font-weight:500;font-size:16px">${seg(v.copa)}</span>` : ''}</span></a>`;
window.BODEGA = { entender, proponer };

function bodega() {
  const est = { con: 'carne', plato: 'Arroz de rabo de toro', n: 4, tope: 40 }, ops = $('#ops'), gasto = $('#gasto'), res = $('#res'), en = $('#entiende'), inp = $('#plato');
  CON.forEach(c => ops.append(crea(`<button type="button" class="et" data-c="${c[0]}">${c[1]}</button>`)));
  [[40, 'Hasta 40 €'], [60, 'Hasta 60 €'], [1e4, 'Sin límite']].forEach(g => gasto.append(crea(`<button type="button" class="et" data-g="${g[0]}">${g[1]}</button>`)));
  const pinta = () => {
    $$('.et', ops).forEach(b => b.setAttribute('aria-pressed', b.dataset.c === est.con)); $$('.et', gasto).forEach(b => b.setAttribute('aria-pressed', +b.dataset.g === est.tope)); $('#cuantos').textContent = est.n;
    const v = proponer(est.con, est.tope, est.n), bot = Math.max(1, Math.ceil(est.n / 3));
    const cu = est.con === 'postre' ? 'Para el postre, casi todos se sirven por copas.' : est.n < 3 ? 'Para ' + (est.n === 1 ? 'uno' : 'dos') + ', una botella o unas copas.' : `Para ${est.n}, calcule ${bot} botellas, a dos copas por persona.`;
    res.innerHTML = `<p class="cu">${cu}</p>` + v.map(x => `<a href="#/vinos/${seg(x.id)}"><b>${seg(x.nombre)}</b><span class="pr">${seg(x.precio)}</span><span class="m">${seg(x.corto)}${/750/.test(x.formato) ? '' : ' ' + seg(x.formato) + '.'}${x.copa ? ' ' + seg(x.copa) + '.' : ''}</span></a>`).join('') + (v.length < 3 ? '<p class="m">Con ese gasto no hay más en la muestra. Suba un poco y salen otros.</p>' : '') + `<p class="av">${seg(D.textos.bodega_aviso)}</p>`; };
  ops.addEventListener('click', e => { const b = e.target.closest('.et'); if (!b) return; est.con = b.dataset.c; inp.value = ''; en.textContent = ''; pinta(); });
  gasto.addEventListener('click', e => { const b = e.target.closest('.et'); if (!b) return; est.tope = +b.dataset.g; pinta(); });
  $('#menos').onclick = () => { est.n = Math.max(1, est.n - 1); pinta(); }; $('#mas').onclick = () => { est.n = Math.min(30, est.n + 1); pinta(); };
  inp.addEventListener('input', () => { const c = entender(inp.value); if (c) { est.con = c; en.textContent = 'Buscamos para: ' + NOMBRE[c].toLowerCase() + '.'; pinta(); } else en.textContent = inp.value.trim().length > 3 ? 'Ese plato no lo reconocemos. Elija el tipo aquí debajo.' : ''; });
  pinta();
}
/* ---------- cabecera del color del tramo que tiene debajo ---------- */
const claro = c => c === '#F8F4F0' || c === '#EAE1DA';
function cabecera() {
  const cab = $('#cab'), flot = $('#flot'), rot = $('#rotulo'); let ult = '', pend = false;
  const g = () => { pend = false; const y = cab.offsetHeight - 2; let f = '#75675F'; for (const s of $$('[data-fondo]')) { const r = s.getBoundingClientRect(); if (r.height && r.top <= y && r.bottom > y) f = s.dataset.fondo; }
    if (f !== ult) { ult = f; const cl = claro(f); cab.classList.toggle('clara', cl); cab.style.setProperty('--fondo', f); cab.style.setProperty('--sobre', cl ? '#2D2420' : '#F8F4F0'); cab.style.setProperty('--res', cl ? '#75675F' : '#E8D2BE'); cab.style.setProperty('--sres', cl ? '#fff' : '#2D2420'); }
    const p = $('#portada').getBoundingClientRect(); cab.classList.toggle('con-marca', !p.height || p.bottom < innerHeight * .35);
    const tapa = [rot, $('#pedir'), $('#bodega')].some(s => { const q = s.getBoundingClientRect(); return q.height > 0 && q.top < innerHeight * .8 && q.bottom > innerHeight * .7 && (innerWidth < 821); }); flot.classList.toggle('no', tapa); };
  const pide = () => { if (!pend) { pend = true; requestAnimationFrame(g); } };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); document.addEventListener('motor:pagina', pide); addEventListener('hashchange', () => setTimeout(pide, 60)); g();
}

/* ---------- tiza, rótulo, notas, fotos ---------- */
const TZ = raton || innerWidth > 820 ? [[13, 15, 15], [71, 11, 19], [27, 62, 11], [66, 66, 15], [88, 40, 9]] : [[5, 13, 27], [70, 9, 26], [3, 52, 21], [76, 54, 20], [44, 2, 13]];
const JUEGOS = [['arroz', 'gamba', 'pez', 'cebolla', 'arroz'], ['gamba', 'pez', 'aceituna', 'arco', 'rama'], ['llama', 'seta', 'rama', 'llama', 'aceituna']];
function escena() {
  const caja = $('#tizas'); TZ.forEach((p, i) => { const d = crea(`<div class="tz" style="left:${p[0]}%;top:${p[1]}%;--t:${p[2]}vw"></div>`); JUEGOS.forEach((j, n) => d.append(crea(`<img src="web/deco/tiza-${j[i]}.webp" alt="" width="420" height="420" class="${n ? '' : 'v'}">`))); caja.append(d); });
  const gr = $('#tizag'), as = $$('.arroces .lis a'); filas('arroces').forEach((a, i) => gr.append(crea(`<img src="web/deco/tiza-${a.tiza}.webp" alt="" width="420" height="420" class="${i ? '' : 'on'}" loading="lazy">`)));
  const activa = i => { as.forEach((a, n) => a.classList.toggle('on', n === i)); $$('img', gr).forEach((m, n) => m.classList.toggle('on', n === i)); }; activa(0);
  as.forEach((a, i) => { if (raton) a.addEventListener('pointerenter', () => activa(i)); a.addEventListener('focus', () => activa(i)); });
  if (quieto || !window.gsap) return;
  const pon = (l, n) => l.forEach((m, i) => m.classList.toggle('v', i === n));
  const ti = $$('#tizai img'); ScrollTrigger.create({ trigger: '#portada', start: 'top top', end: 'bottom top', onUpdate: s => pon(ti, Math.min(2, Math.floor(s.progress * 4.2))) });
  if (raton) { let n = 0; $('.gigante').addEventListener('pointerenter', () => { n = (n + 1) % 3; pon(ti, n); }); }
  const tira = $('#tira'); gsap.fromTo(tira, { x: () => innerWidth * .62 }, { x: () => innerWidth * .96 - tira.offsetWidth, ease: 'none', scrollTrigger: { trigger: '#rotulo', start: 'top 85%', end: 'bottom 60%', scrub: .5, invalidateOnRefresh: true } });
  const tz = $$('.tz', caja); ScrollTrigger.create({ trigger: '#rotulo', start: 'top 60%', end: 'bottom bottom', onUpdate: s => { const n = Math.min(2, Math.floor(s.progress * 3)); tz.forEach(d => pon($$('img', d), n)); } });
  tz.forEach((d, i) => gsap.fromTo(d, { y: 90 + i * 34, rotation: i % 2 ? 16 : -18 }, { y: -90 - i * 26, rotation: i % 2 ? -14 : 14, ease: 'none', scrollTrigger: { trigger: '#rotulo', start: 'top bottom', end: 'bottom top', scrub: .6 } }));
  as.forEach((a, i) => ScrollTrigger.create({ trigger: a, start: 'top 58%', end: 'bottom 58%', onToggle: s => s.isActive && activa(i) }));
  $$('.traza').forEach(t => gsap.fromTo(t, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: t.closest('.sub'), start: 'top 82%', end: 'top 42%', scrub: .4 } }));
  $$('.escribe').forEach(t => gsap.fromTo(t, { clipPath: 'inset(-20% 100% -20% 0%)' }, { clipPath: 'inset(-20% -8% -20% 0%)', ease: 'none', scrollTrigger: { trigger: t, start: 'top 88%', end: 'top 52%', scrub: .4 } }));
  $$('.lenta').forEach(m => gsap.fromTo(m, { yPercent: 0 }, { yPercent: -10.7, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));
  $$('.venga .d img,.casa .chica img').forEach(m => gsap.fromTo(m, { y: 46 }, { y: -26, ease: 'none', scrollTrigger: { trigger: m.parentElement, start: 'top bottom', end: 'bottom top', scrub: .5 } }));
  gsap.fromTo('.fin', { xPercent: 7 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.fin', start: 'top bottom', end: 'bottom bottom', scrub: .5 } });
}

/* ---------- fichas ---------- */
document.addEventListener('motor:pagina', e => { const p = $('[data-paginas]'); enlaces(p); const v = $('[data-vinos-de]', p), it = e.detail && e.detail.item;
  if (v && it) v.innerHTML = proponer(entender(it.nombre) || it.plato || ({ Carnes: 'carne', Pescados: 'pescado', Postres: 'postre' }[it.familia]) || 'aperitivo', 40, 4).map(ficha).join('');
  const s = $('#secc', p); if (s) { const f = filas('carta'), g = {}; g['Arroces'] = filas('arroces'); f.forEach(x => (g[x.familia] = g[x.familia] || []).push(x));
    s.innerHTML = ['Para compartir', 'Entradas individuales', 'Arroces', 'Carnes', 'Pescados', 'Postres'].filter(k => g[k]).map(k => `<section><h2>${k}</h2>${g[k].map(x => `<p class="pl"><span><a href="#/${k === 'Arroces' ? 'arroces' : 'carta'}/${seg(x.id)}">${seg(x.nombre)}</a></span><b>${seg(x.precio)}</b></p>`).join('')}</section>`).join(''); } });
/* el motor habla de tú en tres frases: aquí, de usted */
const USTED = { '¡Hola! ¿Qué necesitas saber?': 'Buenas. ¿Qué necesita saber?', 'A ti. Si te queda alguna duda, aquí estamos.': 'A usted. Si le queda alguna duda, aquí estamos.', 'Dinos tu nombre.': 'Escriba su nombre.', 'Marca la casilla para que podamos contestarte.': 'Marque la casilla para que puedan contestarle.', 'Te falta rellenar esto.': 'Falta rellenar esto.', 'Web de demostración: esto no se ha enviado a nadie. Así os llegaría al panel.': 'Web de demostración: esto no se ha enviado a nadie. Así le llegaría a la casa, en su panel.' };
const deUsted = n => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); let x; while ((x = w.nextNode())) { const k = x.nodeValue.trim(); if (USTED[k]) x.nodeValue = USTED[k]; } };
new MutationObserver(m => m.forEach(k => { const e = k.type === 'characterData' ? k.target.parentElement : k.target; if (e && e.nodeType === 1 && e.closest('form,#pedir,[class^="m-"]')) deUsted(e); })).observe(document.body, { childList: true, subtree: true, characterData: true });
/* el asistente del motor busca trozos de palabra: aquí se afina «persona» y los vinos, que van por palabra entera */
function contestar(t) {
  const q = llano(t);
  if (/hablar con|con alguien|con una persona|atienda una persona/.test(q)) return MOTOR.responder('hablar con');
  if (/alerg|celiac|gluten|intoleran|lactosa/.test(q)) return MOTOR.responder('alergia'); // la alergia manda sobre lo demás
  if (/\bcurii\b/.test(q)) return MOTOR.responder('curii'); // su nombre lleva «noche», que es palabra del horario
  let s = q.replace(/\bpersona\w*/g, 'gente'), r = MOTOR.responder(s);
  for (let i = 0; i < 6; i++) {
    const m = r.match(/#\/vinos\/([^"]+)/), v = m && filas('vinos').find(x => String(x.id) === m[1]); if (!v) break;
    const n = llano(v.nombre).split(/[^a-z0-9]+/).filter(w => w.length > 3), p = s.split(/[^a-z0-9]+/).filter(w => w.length > 2); if (p.some(w => n.includes(w))) break;
    const malas = p.filter(w => n.some(k => w.startsWith(k) || k.startsWith(w))); if (!malas.length) break;
    s = p.filter(w => !malas.includes(w)).join(' '); r = MOTOR.responder(s);
  }
  return s !== q && /\bpersonas\b/.test(q) && /^Eso es mejor que lo confirme/.test(r) ? MOTOR.responder('grupo') : r;
}
document.addEventListener('submit', e => { const c = e.target.closest('.m-chat'); if (!c) return; e.preventDefault(); e.stopPropagation();
  const i = $('input', e.target), t = i.value.trim(), M = $('.m-mensajes', c); if (!t) return; i.value = '';
  const pon = (k, f) => { const d = document.createElement('div'); d.className = k; f(d); M.append(d); M.scrollTop = M.scrollHeight; };
  pon('m-yo', d => { d.textContent = t; }); setTimeout(() => pon('m-el', d => { d.innerHTML = contestar(t); }), quieto ? 0 : 380); }, true);
window.BODEGA.contestar = contestar;
let hecho = false;
const empieza = () => { if (hecho) return; hecho = true; enlaces(document); bodega(); cabecera(); if (window.gsap) gsap.registerPlugin(ScrollTrigger); escena();
  if (raton && !quieto && window.Lenis) { const l = new Lenis({ lerp: .11 }); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => l.raf(t * 1000)); window.__lenis = l; }
  const letras = Promise.all(['900 100px Epilogue', '800 74px Epilogue', "400 200px 'Reenie Beanie'"].map(f => document.fonts.load(f))); Promise.race([letras, new Promise(r => setTimeout(r, 2500))]).then(() => { if (window.ScrollTrigger) ScrollTrigger.refresh(); }); };
document.addEventListener('motor:listo', empieza); if (html.classList.contains('listo')) empieza();
let antes = false; addEventListener('hashchange', () => { const f = location.hash.startsWith('#/'); if (antes && !f && window.ScrollTrigger) setTimeout(() => ScrollTrigger.refresh(), 80); antes = f; });
})();
