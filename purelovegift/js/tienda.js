/* Navegación, sobre animado, carrito, dedicatoria en imagen y ayuda. */
(() => {
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const main = $('#contenido'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
const S = PLG.secciones;

/* ---------- El sobre que se abre ---------- */
const espera = ms => new Promise(r => setTimeout(r, ms));
const DENTRO = 'translate(0,74%) rotate(0deg)', FUERA = 'translate(0,0) rotate(-1.5deg)';
const sube = (h, ms) => h.animate([{ transform: DENTRO }, { transform: FUERA }], { duration: ms, easing: 'cubic-bezier(.2,.95,.3,1.06)' });
const abre = async s => {
  if (s.dataset.visto) return; s.dataset.visto = 1;
  if (quieto.matches) { s.classList.add('abierto'); return; }
  const hoja = $('[data-hoja]', s), postal = $('[data-postal]', s), foto = postal && $('img', postal);
  await Promise.race([Promise.all([document.fonts.ready, foto ? foto.decode().catch(() => 0) : 0]), espera(1500)]);
  await espera(300); if (!s.isConnected) return;
  $('[data-sello]', s).animate([{ transform: 'translate(-50%,-50%) scale(1)' }, { transform: 'translate(-50%,-50%) scale(1.25)', offset: .4 }, { transform: 'translate(-50%,-50%) scale(.4)', opacity: 0 }], { duration: 300, fill: 'forwards' });
  await espera(210);
  const sol = $('[data-solapa]', s), giro = sol.animate([{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], { duration: 520, easing: 'cubic-bezier(.45,0,.2,1)' });
  setTimeout(() => sol.classList.add('detras'), 250);
  await giro.finished.catch(() => 0); s.classList.add('abierto');
  if (postal) postal.animate([{ transform: 'translate(20%,120%) rotate(0deg)' }, { transform: 'translate(0,0) rotate(-6deg)' }], { duration: 720, easing: 'cubic-bezier(.2,.95,.3,1.05)' });
  sube(hoja, 860);
};
let turno = 0;
const cambiaCarta = async (s, c, texto) => {
  const h = $('[data-hoja]', s), mio = ++turno;
  const pon = () => { $('.carta-para', h).textContent = c.para; $('.carta-texto', h).textContent = texto || c.texto || c.ejemplo; };
  const f = s.closest('[data-tinte]');
  f.style.setProperty('--fondo', c.fondo); f.style.setProperty('--tinta', c.tinta); tema();
  if (quieto.matches || !s.classList.contains('abierto')) return pon();
  h.getAnimations().forEach(a => a.cancel());
  const baja = h.animate([{ transform: FUERA }, { transform: DENTRO }], { duration: 240, easing: 'cubic-bezier(.5,0,.7,1)', fill: 'forwards' });
  await baja.finished.catch(() => 0); if (mio !== turno) return;
  pon(); baja.cancel(); sube(h, 620);
};
/* la portada tiñe la cabecera con el color de la dedicatoria */
const tema = () => { const f = $('.hero[data-tinte]', main), r = document.documentElement.style, v = n => f.style.getPropertyValue(n);
  $('meta[name=theme-color]').content = f ? v('--fondo') : '#FFF7F8'; r.setProperty('--cab', f ? v('--fondo') : '#FFF7F8'); r.setProperty('--cab-tinta', f ? v('--tinta') : '#8E0B1E'); };

/* ---------- Rutas: cada página con su dirección, atrás y adelante ---------- */
const posicion = {}; let ruta = null, porEnlace = false;
history.scrollRestoration = 'manual';
addEventListener('scroll', () => { if (ruta !== null) posicion[ruta] = scrollY; }, { passive: true });
document.addEventListener('click', e => { if (e.target.closest('a[href^="#/"]')) porEnlace = true; });
const portada = () => S.portada() + S.destacado() + S.situaciones() + S.cartas() + S.jabon() + S.catalogo(false) + S.cierre();
function va() {
  const h = location.hash; if (h && !h.startsWith('#/')) return;
  const nueva = h || '#/', [, a = '', b, c] = nueva.split('/'); let html, titulo;
  ruta = null;
  const p = a === 'regalo' && PLG.producto(b);
  if (p) { html = S.ficha(p, c); titulo = p.nombre; }
  else if (a === 'regalos') { html = S.catalogo(true); titulo = 'Todos los regalos'; }
  else if (PLG.paginas[a]) { html = S.pagina(a); titulo = PLG.paginas[a][0]; }
  else if (a === '' || a === 'cartas') html = portada();
  else { html = '<article class="ancho pagina"><h1>Esta página no existe</h1><p>Como la última vez que dijiste «ya lo recojo yo».</p><a class="boton" href="#/">Volver al inicio</a></article>'; titulo = 'No encontrada'; }
  main.innerHTML = html;
  document.title = titulo ? titulo + ' | Pure Love Gift' : 'Regalos de pareja con humor y dedicatoria | Pure Love Gift';
  document.body.dataset.pagina = p ? 'ficha' : a || 'inicio';
  tema();
  const y = porEnlace || !(nueva in posicion) ? (a === 'cartas' && $('#cartas') ? $('#cartas').offsetTop - 60 : 0) : posicion[nueva];
  scrollTo({ top: y, behavior: 'instant' }); if (porEnlace) main.focus({ preventScroll: true });
  porEnlace = false; ruta = nueva;
  miraSobres();
  vigila(); if ($('.carrito').open) cierraCarrito();
  $('.ayuda').hidden = true; $('[data-ayuda]').setAttribute('aria-expanded', 'false');
}
addEventListener('hashchange', va);

/* cada sobre se abre cuando se ve */
let ojos; const miraSobres = () => { ojos?.disconnect(); ojos = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { abre(x.target); ojos.unobserve(x.target); } }), { threshold: .45 }); $$('[data-sobre]', main).forEach(x => ojos.observe(x)); };

/* La ayuda flotante se esconde mientras se ve la portada o el botón de comprar */
let ojo; const vigila = () => { ojo?.disconnect(); const o = $('.hero', main) || $('.comprar', main); document.body.classList.toggle('tapa', !!o);
  if (o) { ojo = new IntersectionObserver(([x]) => document.body.classList.toggle('tapa', x.isIntersecting)); ojo.observe(o); } };

/* ---------- Dentro de la página ---------- */
let sigue = 0;
main.addEventListener('click', e => { if (e.target.closest('[data-otra]')) cambiaCarta($('.hero [data-sobre]'), PLG.cartas[++sigue % PLG.cartas.length]); });
main.addEventListener('input', e => {
  const t = e.target, f = t.form; if (!f) return;
  if (t.name === 'carta') { const c = PLG.carta(t.value), prop = c.id === 'propia'; $('[data-propia]', f).hidden = !prop; cambiaCarta($('[data-sobre]', f), c, prop ? f.elements.texto.value.trim() : ''); }
  if (t.name === 'texto') { $('[data-cuenta]', f).textContent = t.value.length; $('.carta-texto', f).textContent = t.value.trim() || PLG.cartaPropia.ejemplo; t.removeAttribute('aria-invalid'); }
  if (t.name === 'variante') { const p = PLG.producto(f.dataset.comprar), v = p.variantes[t.value]; cambiaFoto($('.ficha-vista', f), v, v.alt || p.alt); if (v.precio) $('[data-precio]', f).textContent = PLG.euros(v.precio); }
});
/* la foto nueva se carga antes y se funde encima: sin parpadeo */
const cambiaFoto = async (caja, v, alt) => {
  const foto = $('.foto', caja), n = new Image(1000, 1000); n.src = v.img; n.alt = alt; foto.dataset.va = v.img;
  try { await n.decode(); } catch { return; } if (foto.dataset.va !== v.img) return;
  const vieja = $$('img', foto); n.className = 'encima'; foto.append(n); caja.closest('.ficha').style.setProperty('--color', v.color); foto.style.setProperty('--color', v.color);
  if (!quieto.matches) await n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }).finished.catch(() => 0);
  vieja.forEach(x => x.remove()); n.className = '';
};

/* ---------- Carrito (solo en este navegador) ---------- */
const CLAVE = 'plg-carrito-v1'; let cesta = [];
try { cesta = JSON.parse(localStorage.getItem(CLAVE)) || []; if (!Array.isArray(cesta)) cesta = []; } catch { cesta = []; }
cesta = cesta.filter(l => PLG.producto(l.id) && l.n > 0);
const precioDe = l => { const p = PLG.producto(l.id); return p.variantes?.[l.variante]?.precio || p.precio; };
const fotoDe = l => { const p = PLG.producto(l.id); return p.variantes?.[l.variante]?.img || p.img || (p.piezas && PLG.producto(p.piezas[0])?.img) || ''; };
const guarda = () => { try { localStorage.setItem(CLAVE, JSON.stringify(cesta)); } catch { /* navegación privada */ } };
function pintaCarrito() {
  const n = cesta.reduce((s, l) => s + l.n, 0), total = cesta.reduce((s, l) => s + Math.round(precioDe(l) * 100) * l.n, 0) / 100, b = $('[data-total-piezas]');
  b.textContent = n; b.hidden = !n; $('[data-abrir-carrito]').setAttribute('aria-label', n ? `Abrir el carrito, ${n} ${n === 1 ? 'artículo' : 'artículos'}` : 'Abrir el carrito');
  $('[data-lista]').innerHTML = cesta.length ? `<ul>${cesta.map((l, i) => { const p = PLG.producto(l.id); const foto = fotoDe(l); return `
    <li><a class="mini" href="#/regalo/${p.id}" style="background:${p.color || '#F3B9C7'}" tabindex="-1" aria-hidden="true">${foto ? `<img src="${foto}" alt="" width="80" height="80">` : PLG.corazon}</a>
    <div><h3><a href="#/regalo/${p.id}">${PLG.esc(p.nombre)}</a></h3>${l.nota.map(x => `<p>${PLG.esc(x)}</p>`).join('')}
      <div class="cuantos"><button type="button" data-mas="-1" data-i="${i}" aria-label="Quitar uno de ${PLG.esc(p.nombre)}"><svg viewBox="0 0 20 20"><path d="M5 10h10"/></svg></button><span>${l.n}</span><button type="button" data-mas="1" data-i="${i}" aria-label="Añadir otro de ${PLG.esc(p.nombre)}"><svg viewBox="0 0 20 20"><path d="M5 10h10M10 5v10"/></svg></button></div></div>
    <strong>${PLG.euros(precioDe(l) * l.n)}</strong></li>`; }).join('')}</ul>`
    : `<div class="vacio"><p>Aquí no hay nada. Como en la nevera la noche del 13 de febrero.</p><a class="boton" href="#/regalos">Ver los regalos</a></div>`;
  $('[data-pie-carrito]').innerHTML = cesta.length ? `<p class="suma"><span>Total sin envío</span><strong>${PLG.euros(total)}</strong></p><button type="button" class="boton" data-pagar>Ir a pagar</button><p class="nota" data-nota-pago>El envío se verá antes de pagar.</p>` : '';
}
const abreCarrito = () => { pintaCarrito(); const d = $('.carrito'); if (!d.open) d.showModal(); };
const cierraCarrito = () => $('.carrito').close();
$('[data-abrir-carrito]').onclick = abreCarrito;
$('.carrito').addEventListener('click', e => {
  if (e.target === e.currentTarget || e.target.closest('[data-cerrar]') || e.target.closest('a')) return cierraCarrito();
  const m = e.target.closest('[data-mas]'); if (m) { const i = +m.dataset.i, d = m.dataset.mas; cesta[i].n += +d; if (cesta[i].n < 1) cesta.splice(i, 1); guarda(); pintaCarrito(); ($(`[data-i="${i}"][data-mas="${d}"]`) || $('.cerrar')).focus(); }
  if (e.target.closest('[data-pagar]')) { $('[data-nota-pago]').innerHTML = '<b>Esto es una maqueta.</b> Aquí se abrirá el pago seguro de la tienda. No se ha cobrado ni enviado nada.' + (cesta.some(l => l.carta) ? '<br>Después del pago podrás guardar tu dedicatoria. Pruébalo:' + cesta.map((l, i) => l.carta ? `<button type="button" class="boton hueco" data-guardar="${i}">Guardar «${PLG.esc(PLG.carta(l.carta).para)}»</button>` : '').join('') : ''); }
  const g = e.target.closest('[data-guardar]'); if (g) guardaImagen(cesta[g.dataset.guardar]);
});
main.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, p = PLG.producto(f.dataset.comprar); if (!p) return;
  const d = Object.fromEntries(new FormData(f)), l = { id: p.id, n: 1, nota: [] };
  if (d.variante) { l.variante = +d.variante; l.nota.push(p.variantes[d.variante].nombre); }
  if (d.elegido) l.nota.push(p.elegir.nombre + ': ' + d.elegido);
  if (d.carta) { const c = PLG.carta(d.carta);
    if (c.id === 'propia') { if (!d.texto.trim()) { const t = f.elements.texto; t.setAttribute('aria-invalid', 'true'); t.focus(); return avisa('Escribe tu dedicatoria o elige una de las nuestras.'); } l.texto = d.texto.trim(); l.nota.push('Tu dedicatoria digital: «' + l.texto + '»'); }
    else l.nota.push('Dedicatoria digital: ' + PLG.minus(c.para)); l.carta = c.id; }
  const igual = cesta.find(x => x.id === l.id && x.nota.join() === l.nota.join()); igual ? igual.n++ : cesta.push(l);
  guarda(); abreCarrito();
});
let reloj; const avisa = t => { const a = $('.aviso'); a.textContent = t; a.classList.add('ve'); clearTimeout(reloj); reloj = setTimeout(() => a.classList.remove('ve'), 3200); };

/* ---------- La dedicatoria como imagen (se hace en el propio navegador) ---------- */
async function guardaImagen(l) {
  const c = PLG.carta(l.carta), cv = document.createElement('canvas'), x = cv.getContext('2d'), W = 1080, H = 1350; cv.width = W; cv.height = H;
  await Promise.all([document.fonts.load('80px Shrikhand'), document.fonts.load('60px Averia')]);
  x.fillStyle = c.fondo; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2, H / 2); x.rotate(-.02); x.shadowColor = 'rgba(58,15,30,.35)'; x.shadowBlur = 60; x.shadowOffsetY = 30;
  x.fillStyle = '#FFFDFC'; x.fillRect(-420, -500, 840, 1000); x.restore(); x.save(); x.translate(W / 2, H / 2); x.rotate(-.02); x.fillStyle = '#7E0A1C';
  const parte = (t, fuente, ancho) => { x.font = fuente; const r = ['']; for (const p of t.split(/\s+/)) { const s = (r[r.length - 1] + ' ' + p).trim(); if (x.measureText(s).width > ancho && r[r.length - 1]) r.push(p); else r[r.length - 1] = s; } return r; };
  const t = l.texto || c.texto, cuerpo = t.length < 60 ? 84 : 66, titulo = parte(c.para, '88px Shrikhand', 690), lineas = parte(t, cuerpo + 'px Averia', 690);
  let y = -(titulo.length * 94 + 40 + lineas.length * cuerpo * 1.34) / 2 + 40;
  x.font = '88px Shrikhand'; for (const r of titulo) { x.fillText(r, -345, y); y += 94; } y += 40;
  x.font = cuerpo + 'px Averia'; for (const r of lineas) { x.fillText(r, -345, y); y += cuerpo * 1.34; }
  x.fillStyle = '#B80F27'; x.translate(275, 390); x.scale(2.4, 2.4); x.fill(new Path2D(PLG.corazon.match(/ d="([^"]+)/)[1]));
  x.restore(); const a = document.createElement('a'); a.download = 'dedicatoria.png'; a.href = cv.toDataURL('image/png'); a.click();
}

/* ---------- Ayuda ---------- */
const caja = $('.ayuda'), btn = $('[data-ayuda]');
const barato = [...PLG.productos].sort((a, b) => a.precio - b.precio)[0];
const datos = { destacado: PLG.estrella, barato, nombre: p => PLG.minus(p.nombre), precio: PLG.precio, mayus: t => t.charAt(0).toUpperCase() + t.slice(1) };
caja.innerHTML = `<h2>¿Qué necesitas saber?</h2><div data-respuesta aria-live="polite"></div><ul>${PLG.ayuda.map((x, i) => `<li><button type="button" data-p="${i}">${x.p}</button></li>`).join('')}</ul><p class="nota">Respuestas automáticas. Para lo demás, <a href="#/contacto">contacto</a>.</p>`;
btn.onclick = () => { caja.hidden = !caja.hidden; btn.setAttribute('aria-expanded', String(!caja.hidden)); };
caja.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { const x = PLG.ayuda[b.dataset.p], a = x.enlace[1].replace('{destacado}', PLG.estrella.id).replace('{barato}', barato.id); $('[data-respuesta]').innerHTML = `<p><b>${x.p}</b></p><p>${PLG.esc(x.r(datos))}</p><a href="${a}">${x.enlace[0]}</a>`; caja.scrollTop = 0; } });
addEventListener('keydown', e => { if (e.key === 'Escape' && !caja.hidden) { caja.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });

pintaCarrito(); va();
})();
