/* La Masía de Chencho, versión 2: lo propio de esta página */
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
/* ---------- la carta, por apartados ---------- */
const ORDEN = ['Arroces', 'Para compartir', 'Entradas individuales', 'Carnes', 'Pescados', 'Postres'];
const deApartado = k => k === 'Arroces' ? filas('arroces').map(x => ['arroces', x]) : filas('carta').filter(x => x.familia === k).map(x => ['carta', x]);
const linea = ([c, x]) => `<a class="pl" href="#/${c}/${seg(x.id)}"><span>${seg(x.nombre)}</span><i></i><b>${seg(x.precio)}</b></a>`;
function carta() {
  const t = $('#apartados'), l = $('#platos'), hay = ORDEN.filter(k => deApartado(k).length); hay.forEach(k => t.append(crea(`<button type="button" role="tab" data-k="${seg(k)}">${seg(k)}</button>`)));
  const pon = k => { $$('button', t).forEach(b => b.setAttribute('aria-selected', b.dataset.k === k)); l.innerHTML = deApartado(k).map(linea).join(''); l.classList.remove('entra'); void l.offsetWidth; l.classList.add('entra'); };
  t.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pon(b.dataset.k); });
  t.addEventListener('keydown', e => { const bs = $$('button', t), i = bs.indexOf(document.activeElement); if (i < 0 || !/Arrow(Left|Right)/.test(e.key)) return; e.preventDefault(); const b = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; b.focus(); pon(b.dataset.k); });
  pon('Arroces');
}
/* ---------- lo que costaría la celebración, con sus precios publicados ---------- */
const euro = n => n.toLocaleString('es-ES', { useGrouping: 'always' }) + ' €';
function cuenta() {
  const f = $('#pedir form'), tipo = f.elements.asunto, n = f.elements.invitados, m = f.elements.menu, caja = $('#menuc'), sal = $('#cuenta');
  filas('menus').forEach(x => m.append(crea(`<option value="${parseInt(String(x.precio), 10)}">${seg(x.nombre)}</option>`)));
  const pinta = () => { const boda = /boda/i.test(tipo.value), k = Math.max(0, parseInt(n.value, 10) || 0); caja.hidden = boda || !tipo.value; m.disabled = caja.hidden;
    if (!tipo.value) { sal.innerHTML = '<span>Elija qué celebran y cuántos serán, y aquí sale una idea del precio.</span>'; return; }
    const p = boda ? 130 : +m.value; if (!k) { sal.innerHTML = `<b>${boda ? 'Desde ' : ''}${euro(p)}</b><span>por invitado${boda ? '' : ', IVA incluido'}. Ponga cuántos serán y lo multiplicamos.</span>`; return; }
    sal.innerHTML = `<b>${boda ? 'Desde ' : ''}${euro(p * k)}</b><span>${k} invitados a ${euro(p)}${boda ? ', el precio de partida que publican en Bodas.net. El menú se decide con la casa.' : ', IVA y vinos incluidos.'}</span>${boda && (k < 120 || k > 300) ? '<span>Los banquetes de boda son de 120 a 300 invitados. Con otro número, pregunte a la casa.</span>' : ''}`; };
  [tipo, n, m].forEach(e => { e.addEventListener('input', pinta); e.addEventListener('change', pinta); }); if (!tipo.value && tipo.options.length > 1) { tipo.value = 'Bodas'; if (!n.value) n.value = 120; } pinta(); window.CUENTA = pinta;
}
/* ---------- fichas ---------- */
document.addEventListener('motor:pagina', e => { const p = $('[data-paginas]'); enlaces(p); const v = $('[data-vinos-de]', p), it = e.detail && e.detail.item;
  if (v && it) v.innerHTML = proponer(entender(it.nombre) || it.plato || ({ Carnes: 'carne', Pescados: 'pescado', Postres: 'postre' }[it.familia]) || 'aperitivo', 40, 3).map(ficha).join('');
  const s = $('#secc', p); if (s) s.innerHTML = ORDEN.filter(k => deApartado(k).length).map(k => `<section><h2>${k}</h2>${deApartado(k).map(linea).join('')}</section>`).join('');
  if ($('#ops', p) && !$('#ops', p).children.length) bodega(); });
document.addEventListener('click', e => { const a = e.target.closest('[data-celebra]'); if (a) { const s = $('#pedir select[name=asunto]'); s.value = a.dataset.celebra; if (window.CUENTA) CUENTA(); } });
let hecho = false; const empieza = () => { if (hecho) return; hecho = true; enlaces(document); carta(); cuenta(); };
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
document.addEventListener('motor:listo', empieza); if (html.classList.contains('listo')) empieza();
})();
