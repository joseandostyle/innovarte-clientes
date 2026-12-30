/* Comercial Persianera: lo propio de esta web (la puerta, la tarima, la persiana, la cinta, las tres puertas y «Míralo en tu casa») */
// si se entra directamente en una sección o una ficha, el motor la abre antes de «motor:listo»: se guarda para pintarla después
let abierta = null; document.addEventListener('motor:pagina', e => { abierta = e; });
// el nombre del archivo elegido, junto al botón «Añadir foto»
document.addEventListener('change', e => { const s = e.target.closest('.sube'); if (s) { const f = e.target.files[0]; s.querySelector('b').textContent = f ? 'Cambiar foto' : 'Añadir foto'; s.querySelector('small').textContent = f ? f.name : ''; } });
document.addEventListener('motor:listo', () => {
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const D = window.DATOS, html = document.documentElement, anim = html.classList.contains('anim') && !!window.gsap && !!window.ScrollTrigger;
  if (!anim) html.classList.remove('anim');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const llano = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const sec = () => MOTOR.fichas('secciones'), prod = () => MOTOR.fichas('productos');
  const idSec = f => (sec().find(s => s.nombre === f) || {}).id;
  const src = f => (/^(data:|https?:|blob:)/.test(f) ? f : 'web/fotos/' + f + '.webp'), med = f => ((window.FOTOS || {})[f] || [900, 1200]);
  const foto = (f, alt) => `<img src="${esc(src(f))}" alt="${esc(alt)}" width="${med(f)[0]}" height="${med(f)[1]}" loading="lazy">`;
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), tr = (p, a, b) => lim((p - a) / (b - a));

  /* blanco o azul: cambia la clase de la página y el decorado; se recuerda en ese navegador */
  const deco = () => 'web/decorado/' + (html.classList.contains('blanco') ? 'blanco/' : ''), VAR = /web\/decorado\/(blanco\/)?(?=(estanteria|hoja|cierre|tarima|abre)[-.])/;
  const tono = () => {
    const b = html.classList.contains('blanco');
    $$('img[src*="web/decorado/"],source[srcset*="web/decorado/"]').forEach(m => { const k = m.tagName === 'SOURCE' ? 'srcset' : 'src', v = m.getAttribute(k), n = v.replace(VAR, deco()); if (n !== v) m.setAttribute(k, n); });
    $$('[data-tono]').forEach(x => { $('b', x).textContent = b ? 'azul' : 'blanco'; x.setAttribute('aria-label', 'Ver la web en ' + (b ? 'azul' : 'blanco')); });
    $('meta[name=theme-color]').content = b ? '#ffffff' : '#004878';
  };
  $$('[data-tono]').forEach(x => x.addEventListener('click', () => { html.classList.toggle('blanco'); try { localStorage.setItem('persianera-color', html.classList.contains('blanco') ? 'blanco' : 'azul'); } catch (e) {} tono(); document.dispatchEvent(new Event('tono')); }));
  tono();

  /* cabecera */
  const cab = $('.cab'), pinta = () => cab.classList.toggle('baja', html.classList.contains('dentro') || scrollY > innerHeight * .7 || !!$('[data-paginas]:not([hidden])'));
  addEventListener('scroll', pinta, { passive: true }); pinta();
  const red = (k, u) => $$(`[data-red=${k}]`).forEach(a => { if (u) a.href = u; else a.hidden = true; });
  red('instagram', D.empresa.instagram); red('facebook', D.empresa.facebook);

  /* escaparate */
  const T = $('#tarima'), N = $('.nombres'), caja = $('.escaparate'), ORD = sec();
  ORD.forEach((s, i) => {
    T.insertAdjacentHTML('beforeend', `<img src="${deco()}tarima-${s.id}.webp" alt="${i ? '' : esc(s.nombre + ' sobre una tarima azul')}" width="1600" height="960" ${i ? 'loading="lazy"' : ''}>`);
    N.insertAdjacentHTML('beforeend', `<button role="tab" aria-selected="false">${esc(s.nombre)}</button>`);
  });
  let turno = 0, reloj = 0, tocada = false, aLaVista = false;
  const pon = i => {
    turno = (i + ORD.length) % ORD.length; const s = ORD[turno];
    $$('img', T).forEach((m, k) => { m.classList.toggle('on', k === turno); if (k === turno) { m.loading = 'eager'; m.alt = s.nombre + ' sobre una tarima azul'; } else m.alt = ''; });
    const sig = $$('img', T)[(turno + 1) % ORD.length]; if (aLaVista && sig) sig.loading = 'eager';
    $$('button', N).forEach((b, k) => { b.setAttribute('aria-selected', k === turno); b.tabIndex = k === turno ? 0 : -1; });
    $('#esc-n').textContent = s.nombre; $('#esc-d').textContent = s.dato || ''; const b = $('#esc-b'); b.href = '#/secciones/' + s.id; b.textContent = 'Ver ' + s.nombre.toLowerCase();
  };
  const para = () => { tocada = true; clearInterval(reloj); caja.classList.remove('sola'); };
  const corre = () => { clearInterval(reloj); if (tocada || !anim || !aLaVista || caja.classList.contains('pausa')) { if (!caja.classList.contains('pausa')) caja.classList.remove('sola'); return; } caja.classList.add('sola'); reloj = setInterval(() => pon(turno + 1), 6000); };
  pon(0);
  $$('button', N).forEach((b, k) => b.addEventListener('click', () => { para(); pon(k); }));
  N.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); para(); pon(turno + d); $$('button', N)[turno].focus(); } });
  let x0 = null; T.addEventListener('pointerdown', e => { x0 = e.clientX; }); addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 40) { para(); pon(turno + (e.clientX < x0 ? 1 : -1)); } x0 = null; }); addEventListener('pointercancel', () => { x0 = null; });
  T.addEventListener('dragstart', e => e.preventDefault());
  if (matchMedia('(hover:hover)').matches) { caja.addEventListener('pointerenter', () => { caja.classList.add('pausa'); clearInterval(reloj); }); caja.addEventListener('pointerleave', () => { caja.classList.remove('pausa'); caja.classList.remove('sola'); void caja.offsetWidth; corre(); }); }
  new IntersectionObserver(e => { aLaVista = e[0].isIntersecting; corre(); }, { threshold: .35 }).observe(T);

  /* la persiana: 0 a media altura, 1 bajada */
  const ven = $('#ventana'), cu = $('#cuerda'), mo = $('#mover'), est = { q: 0 };
  const persiana = q => {
    est.q = lim(q); const c = 43.5 + est.q * 40.5; ven.style.setProperty('--q', est.q);
    $$('.baja', ven).forEach(m => { m.style.clipPath = `inset(0 0 ${100 - c}% 0)`; }); $('.noche', ven).style.opacity = Math.pow(est.q, 1.4);
    const b = est.q > .5; mo.textContent = b ? 'Subir la persiana' : 'Bajar la persiana'; mo.setAttribute('aria-pressed', b);
  };
  const lleva = q => { if (!anim) return persiana(q); gsap.to(est, { q, duration: 1.5, ease: 'power2.inOut', overwrite: true, onUpdate: () => persiana(est.q) }); };
  persiana(0); mo.addEventListener('click', () => lleva(est.q > .5 ? 0 : 1));
  let y0 = null, q0 = 0, movio = false;
  cu.addEventListener('pointerdown', e => { if (window.gsap) gsap.killTweensOf(est); y0 = e.clientY; q0 = est.q; movio = false; cu.setPointerCapture(e.pointerId); });
  cu.addEventListener('pointermove', e => { if (y0 === null) return; const d = e.clientY - y0; if (Math.abs(d) > 5) movio = true; if (movio) persiana(q0 + d / (ven.clientHeight * .38)); });
  ['pointerup', 'pointercancel'].forEach(t => cu.addEventListener(t, () => { y0 = null; }));
  cu.addEventListener('click', () => { if (!movio) lleva(est.q > .5 ? 0 : 1); movio = false; });

  /* los modelos en la balda */
  const F = $('#fila');
  F.innerHTML = prod().filter(p => p.grupo === 'Puertas de paso').map(p => { const k = p.foto.replace(/^puerta-/, ''), hecha = /^puerta-(lv|lvh|lh|lisa|provenzal|4rh|4rh-blanco|4rh-4-cristales|dos-cuadros|cristalera|corredera-doble|sistema-corredero)$/.test(p.foto), an = { 'corredera-doble': 568, 'sistema-corredero': 583, cristalera: 339, lisa: 401, lh: 347, '4rh': 384, '4rh-4-cristales': 360 }[k] || 389;
    return `<a href="#/productos/${esc(p.id)}">${hecha ? `<img src="web/decorado/balda-${k}.webp" alt="${esc(p.nombre)}" width="${an}" height="900" loading="lazy">` : foto(p.foto, p.nombre)}<span>${esc(p.nombre)}<small>Ver la ficha</small></span></a>`; }).join('');
  $$('[data-mueve]').forEach(b => b.addEventListener('click', () => F.scrollBy({ left: b.dataset.mueve * innerWidth * .6, behavior: anim ? 'smooth' : 'auto' })));

  /* míralo en tu casa */
  const PU = [['lv', 'LV'], ['lvh', 'LVH'], ['provenzal', 'Provenzal'], ['dos-cuadros', 'Dos Cuadros'], ['lisa', 'Lisa'], ['lh', 'LH']], SU = [['fado-brisa', 'Fado Brisa'], ['kalas-pardo', 'Kalas Pardo'], ['wexford-tostado', 'Wexford Tostado']];
  const op = (l, n, ruta, w, h) => l.map(([id, t], i) => `<label><input type="radio" name="${n}" value="${id}" ${i ? '' : 'checked'}><img src="${ruta(id)}" alt="" width="${w}" height="${h}" loading="lazy"><span>${t}</span></label>`).join('');
  $('#op-p').innerHTML = op(PU, 'ver-p', i => `web/decorado/casa-puerta-${i}.webp`, 580, 1330); $('#op-s').innerHTML = op(SU, 'ver-s', i => `web/fotos/suelo-${i}.webp`, 1200, 1600);
  const sal = $('#salon'), nom = (l, v) => l.find(x => x[0] === v)[1];
  const funde = async (cl, url) => { const v = $('.' + cl, sal); if (v.getAttribute('src') === url) return; const n = v.cloneNode(); n.src = url; n.loading = 'eager'; try { await n.decode(); } catch (e) { return; } if (n.dataset.v !== undefined) return; v.after(n); if (anim) { v.classList.remove(cl); v.style.cssText = getPos(cl); await n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }).finished; } v.remove(); };
  const getPos = cl => cl === 'cuarto' ? 'position:absolute;inset:0' : 'position:absolute;left:28.17%;top:10.94%;width:24.17%;height:74.2%';
  let cola = Promise.resolve();
  const casa = () => {
    const p = $('[name=ver-p]:checked').value, s = $('[name=ver-s]:checked').value, t = `Puerta ${nom(PU, p)} y suelo ${nom(SU, s)}`;
    $('#casa-n').textContent = t; $('#casa-form [name=puerta]').value = 'Puerta ' + nom(PU, p); $('#casa-form [name=suelo]').value = 'Suelo ' + nom(SU, s);
    $('#casa-wa').href = 'https://wa.me/' + D.empresa.whatsapp + '?text=' + encodeURIComponent(`Hola, me gusta esta combinación para mi casa: puerta ${nom(PU, p)} y suelo ${nom(SU, s)}.`);
    antes(false); cola = cola.then(() => Promise.all([funde('cuarto', `web/decorado/casa-suelo-${s}.webp`), funde('hoj', `web/decorado/casa-puerta-${p}.webp`)]));
  };
  const va = $('#ver-antes'), antes = v => { $('.antes', sal).classList.toggle('on', v); va.setAttribute('aria-pressed', v); va.textContent = v ? 'Ver con lo elegido' : 'Ver cómo estaba'; };
  va.addEventListener('click', () => antes(va.getAttribute('aria-pressed') !== 'true')); $$('#op-p input,#op-s input').forEach(i => i.addEventListener('change', casa)); casa();
  $('#casa-foto').addEventListener('click', e => { const f = $('#casa-form'); f.hidden = !f.hidden; e.currentTarget.setAttribute('aria-expanded', !f.hidden); if (!f.hidden) { f.scrollIntoView({ block: 'nearest', behavior: anim ? 'smooth' : 'auto' }); if (anim) ScrollTrigger.refresh(); } });

  /* servicios */
  const IC = ['<path d="M8 40V12h32v28zM8 22h14V12M22 40V30h18"/>', '<path d="M6 30h36v8H6zM14 30V18h20v12"/><circle cx="24" cy="18" r="8"/><path d="M24 10v3M32 18h-3M16 18h3"/>', '<path d="M12 42V6h24v36M8 42h32M18 42V12h12v30"/><path d="M27 27v2"/>', '<path d="M6 34h36v8H6zM20 6h8v10h-8zM24 16v14M21 20l6 3M21 25l6 3"/>', '<path d="M4 12h24v22H4zM28 20h9l7 8v6H28z"/><circle cx="13" cy="36" r="4"/><circle cx="36" cy="36" r="4"/>'];
  $('#cajas').innerHTML = (D.servicios || []).map((s, i) => `<li><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${IC[i % IC.length]}</svg><b>${esc(s.nombre)}</b><span>${esc(s.texto)}</span></li>`).join('');

  /* páginas de dentro */
  const tarjeta = p => `<a href="#/productos/${esc(p.id)}"><div class="marco"><div class="f">${foto(p.foto, p.nombre)}</div></div><b>${esc(p.nombre)}</b><span>${esc(p.corto)}</span>${p.precio ? `<span><strong>${esc(p.precio)}</strong></span>` : ''}</a>`;
  const dentro = e => {
    pinta(); if (lenis) { lenis.resize(); lenis.scrollTo(0, { immediate: true, force: true }); }
    const z = $('[data-paginas]'), { coleccion: c, item: f } = e.detail || {};
    if (c === 'secciones' && f) { const l = prod().filter(p => p.familia === f.nombre); $('[data-grupos]', z).innerHTML = [...new Set(l.map(p => p.grupo))].map(g => `<section><h2>${esc(g === f.nombre ? 'Todos los productos' : g)}</h2><div class="tarj">${l.filter(p => p.grupo === g).map(tarjeta).join('')}</div></section>`).join(''); }
    if (c === 'productos' && f) {
      const id = idSec(f.familia); if (id) $('[data-miga]', z).href = '#/secciones/' + id;
      const a = (f.acabados || []).filter(Boolean); if (a.length) { const s = $('[data-acabados]', z); s.hidden = false; $('.acab', s).innerHTML = a.map(x => { const [n, i] = x.split('|'); return `<figure>${i ? foto(i.trim(), n) : ''}<span>${esc(n)}</span></figure>`; }).join(''); }
      const t = prod().filter(p => p.familia === f.familia && p.id !== f.id), k = t.filter(p => p.grupo === f.grupo), i0 = prod().filter(p => p.grupo === f.grupo).findIndex(p => p.id === f.id), gira = k.slice(i0).concat(k.slice(0, i0)); $('[data-otros]', z).innerHTML = gira.concat(t.filter(p => p.grupo !== f.grupo)).slice(0, 4).map(tarjeta).join('');
    }
    if (c === 'preguntas') $('#pregs').innerHTML = D.preguntas.map(q => `<details><summary>${esc(q.p)}</summary><p>${esc(q.r).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')}</p></details>`).join('');
  };
  document.addEventListener('motor:pagina', dentro);
  document.addEventListener('motor:inicio', () => { pinta(); if (lenis) lenis.resize(); dibuja(); if (anim) { ScrollTrigger.refresh(); mide(); cinta(); } });

  /* buscador */
  const B = $('#busca'), bq = $('#busca-q'), br = $('#busca-r'), SIN = { parquet: 'suelo', parque: 'suelo', tarima: 'suelo', manivela: 'manilla', tirador: 'manillones', estor: 'estores', horno: 'electrodomesticos', nevera: 'electrodomesticos', campana: 'electrodomesticos', grifo: 'fregaderos', pila: 'fregadero', tornillo: 'tornill', tuerca: 'tornill', corredera: 'corred', correderas: 'corred', cristal: 'cristal', granero: 'corredero', dm: 'mdf', okumen: 'contrachapado', vinilico: 'vinilo', armario: 'armario', closet: 'vestidor', mostrador: 'encimera' };
  // «4-RH», «4 rh» y «4RH» son lo mismo: se compara también sin espacios ni guiones
  const junto = s => llano(s).replace(/[^a-z0-9ñ]/g, '');
  const palabras = t => llano(t).split(/\s+/).map(junto).filter(w => w && !/^(de|para|la|el|los|las|una|un|con|en)$/.test(w)).reduce((l, w) => { const u = l[l.length - 1]; if (u && ((/^\d+$/.test(u) && /^[a-z]{1,3}$/.test(w)) || (/^[a-z]{1,3}$/.test(u) && /^\d+$/.test(w)))) l[l.length - 1] = u + w; else l.push(w); return l; }, []);
  const busca = () => {
    const q = palabras(bq.value).filter(w => w.length > 1).map(w => SIN[w] || SIN[w.replace(/s$/, '')] || SIN[w.replace(/es$/, '')] || (w.length > 4 ? w.replace(/(es|os|as|s|o|a)$/, '') : w));
    const todo = prod().map(p => { const a = llano(p.nombre), b = llano([p.grupo, p.corto, (p.acabados || []).map(x => x.split('|')[0]).join(' '), (p.incluye || []).join(' '), p.familia].join(' ')), aj = junto(p.nombre), bj = [p.grupo, ...(p.acabados || []).map(x => x.split('|')[0])].map(junto).join(' '); let n = 0; for (const w of q) { const j = /\d/.test(w) || w.length > 4; if (a.includes(w) || (j && aj.includes(w))) n += 5; else if (b.includes(w) || (j && bj.includes(w))) n += 2; else return null; } return { p, n }; }).filter(Boolean).sort((a, b) => b.n - a.n);
    const l = q.length ? todo.slice(0, 14).map(x => x.p) : [];
    br.innerHTML = l.length ? l.map(p => `<li><a href="#/productos/${esc(p.id)}">${foto(p.foto, '')}<span><b>${esc(p.nombre)}</b><small>${esc(p.corto)}</small></span></a></li>`).join('') : q.length ? `<li class="no">No aparece en la web, pero puede que lo tengamos: hay 10.000 referencias en stock.<br><a href="https://wa.me/${esc(D.empresa.whatsapp)}?text=${encodeURIComponent('Hola, busco: ' + bq.value)}" target="_blank" rel="noopener">Preguntar por WhatsApp</a></li>` : sec().map(s => `<li><a href="#/secciones/${esc(s.id)}">${foto(s.foto, '')}<span><b>${esc(s.nombre)}</b><small>${esc(s.corto)}</small></span></a></li>`).join('');
  };
  $$('[data-buscar]').forEach(b => b.addEventListener('click', () => { bq.value = ''; busca(); B.showModal(); bq.focus(); })); bq.addEventListener('input', busca);
  bq.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); const a = $('a', br); if (a) a.click(); } });
  B.addEventListener('click', e => { if (e.target === B || e.target.closest('a')) B.close(); });

  /* ---------- desde aquí, solo con movimiento ---------- */
  let lenis = null, mide = () => {};
  if (abierta) dentro(abierta);
  /* la cinta: los cruces se dibujan a medida del ancho */
  const cruces = $$('.cruce').map(s => ({ s, a: s.dataset.de, b: s.dataset.a }));
  const dibuja = () => cruces.forEach((c, i) => {
    const w = c.s.clientWidth, h = c.s.clientHeight, st = getComputedStyle(html), cx = parseFloat(st.getPropertyValue('--cx')), g = parseFloat(st.getPropertyValue('--ct')), X = k => k === 'i' ? cx : k === 'd' ? w - cx : -20, xa = X(c.a), xb = X(c.b), s = Math.sign(xb - xa), R = Math.min(130, w * .22);
    const d = c.a === 'f' ? `M${xa} ${h * .2} C${w * .35} ${h * .12} ${w * .6} ${h * .2} ${w * .8} ${h * .34} S${xb} ${h * .7} ${xb} ${h}` : `M${xa} 0 C${xa} ${h * .34} ${xa + s * R * .3} ${h * .4} ${xa + s * R} ${h * .43} L${xb - s * R} ${h * .57} C${xb - s * R * .3} ${h * .6} ${xb} ${h * .66} ${xb} ${h}`;
    c.s.setAttribute('viewBox', `0 0 ${w} ${h}`);
    c.s.innerHTML = `<defs><mask id="mc${i}" maskUnits="userSpaceOnUse" x="-30" y="-10" width="${w + 60}" height="${h + 30}"><path class="mk" d="${d}" fill="none" stroke="#fff" stroke-width="${g + 14}"/></mask></defs><g mask="url(#mc${i})" fill="none"><path d="${d}" stroke="#00182a" stroke-opacity=".3" stroke-width="${g}" transform="translate(3 7)"/><path d="${d}" stroke="#B99C1F" stroke-width="${g}"/><path d="${d}" stroke="#EAD152" stroke-width="${g * .74}"/><path d="${d}" stroke="#D0B434" stroke-width="${g * .12}"/><path d="${d}" stroke="#000" stroke-opacity=".09" stroke-width="${g}" stroke-dasharray="1 4"/></g>`;
    c.m = $('.mk', c.s); c.L = c.m.getTotalLength(); c.m.style.strokeDasharray = c.L + " " + (c.L + 40); c.m.style.strokeDashoffset = 0;
  });
  dibuja(); let anchoAnt = innerWidth; addEventListener('resize', () => { if (innerWidth !== anchoAnt) { anchoAnt = innerWidth; dibuja(); if (anim) cinta(); } });
  const tiras = $$('.tira'), fin = $('.tira.fin'), tirador = document.createElement('i'); tirador.className = 'tirador'; tirador.setAttribute('aria-hidden', 'true'); fin.parentElement.append(tirador);
  const cinta = () => {
    const y = innerHeight * .74;
    tiras.forEach(t => { const r = t.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const v = lim((y - r.top) / r.height, 0, t === fin ? .82 : 1); t.style.setProperty('--v', v * 100 + '%'); if (t === fin) { tirador.style.cssText = `top:${v * r.height - 4}px;opacity:${v > 0 ? 1 : 0}`; } });
    cruces.forEach(c => { const r = c.s.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 300 || !c.m) return; c.m.style.strokeDashoffset = c.L * (1 - lim((y - r.top) / r.height)) + (y <= r.top ? 1 : 0); });
  };
  if (!anim) { tirador.style.cssText = 'top:82%'; fin.style.setProperty('--v', '82%'); $$('.pieza').forEach(p => { const i = new Image(700, 714); i.className = 'quieta'; i.loading = 'lazy'; i.alt = 'Puerta abierta'; i.src = `${deco()}abre-${p.dataset.p}-10.webp`; $('canvas', p).replaceWith(i); }); return; }

  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && window.Lenis) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); B.addEventListener('close', () => lenis.start()); $$('[data-buscar]').forEach(b => b.addEventListener('click', () => lenis.stop())); }
  addEventListener('scroll', cinta, { passive: true }); cinta();

  /* la animación va sola; con los números se salta de una parte a otra, también hacia atrás */
  const jugador = ({ sec, sitio, luego, partes, mueve }) => {
    const tramos = [], ini = [], rep = []; let total = 0, T = 0, sigue = true, visto = false, estado = '';
    partes.forEach(p => { ini.push(total); [[p.a, p.h, p.entra], [p.h, p.h, p.para], [p.h, p.b, p.sale]].forEach(([de, a, d], j) => { if (j === 1) rep.push(total); if (d) { tramos.push({ de, a, t0: total, d }); total += d; } }); });
    const ult = partes.length - 1; total = rep[ult];
    const valor = x => { const s = tramos.filter(s => x >= s.t0 && s.t0 < total).pop() || tramos[0]; return s.de + (s.a - s.de) * lim((x - s.t0) / s.d); }, parte = x => ini.reduce((k, v, i) => (x >= v - .001 ? i : k), 0);
    const c = document.createElement('div'); c.className = 'ctl'; c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'Partes de la animación');
    c.innerHTML = `<button type="button" class="marcha"></button><ol>${partes.map((p, i) => `<li><button type="button" aria-label="${i + 1}, ${p.nombre}"><span>${i + 1}<b> ${p.nombre}</b></span><i></i></button></li>`).join('')}</ol><button type="button" class="pasa">Saltar</button>`;
    sitio.append(c);
    const m = $('.marcha', c), nums = $$('li button', c), DIB = { pausa: ['Pausar', 'M3 2h4v12H3zM9 2h4v12H9z'], play: ['Seguir', 'M4 2l10 6-10 6z'], otra: ['Ver otra vez', 'M8 2a6 6 0 1 0 6 6h-2a4 4 0 1 1-4-4v3l5-4-5-4z'] };
    const pone = () => {
      mueve(valor(T)); const k = parte(T), e = T >= total ? 'otra' : sigue ? 'pausa' : 'play';
      nums.forEach((b, i) => { $('i', b).style.setProperty('--v', i < k ? 1 : i > k ? 0 : lim((T - ini[i]) / Math.max(.1, (i === ult ? total : ini[i + 1]) - ini[i]))); if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (e !== estado) { estado = e; m.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${DIB[e][1]}"/></svg>`; m.setAttribute('aria-label', DIB[e][0]); }
    };
    m.addEventListener('click', () => { if (T >= total) { T = 0; sigue = true; } else sigue = !sigue; pone(); });
    nums.forEach((b, i) => b.addEventListener('click', () => { if (T >= total) sigue = true; T = sigue ? ini[i] : rep[i]; pone(); }));
    $('.pasa', c).addEventListener('click', () => { T = total; pone(); const s = $(luego); if (lenis) lenis.scrollTo(s); else s.scrollIntoView({ behavior: 'smooth' }); });
    new IntersectionObserver(l => { visto = l[l.length - 1].intersectionRatio >= .55; }, { threshold: [0, .55, .8] }).observe(sec);
    gsap.ticker.add((t, ms) => { if (!visto || !sigue || T >= total || B.open) return; T = Math.min(total, T + Math.min(ms, 80) / 1000); pone(); });
    pone();
  };

  /* 1 y 2: la puerta se abre y se cruza */
  const E = $('.escena'), H = $('.hueco:not(.resplandor-caja)'), S = $('.sala'), P = $('.panel'), hi = $('.hoja.i'), hd = $('.hoja.d'), fr = $('.sala-frase'), res = $('.resplandor'), lisas = $$('.lisa'), g = { s: 1 };
  let zoom = 2.6, av = 0;
  mide = () => { const w = H.offsetWidth, h = H.offsetHeight, V = $('.visor'), vw = V.clientWidth, vh = V.clientHeight; zoom = Math.max(vh / (h * .912), Math.min(vw, 1650) / (w * .912)) * 1.01; S.style.width = w * zoom + 'px'; S.style.height = h * zoom + 'px'; S.style.objectPosition = vw < vh ? '60% 50%' : '50% 50%'; entra(av); };
  const entra = p => {
    av = p; const t = tr(p, .015, .09), a = tr(p, .07, .44), z = tr(p, .2, .76), A = (1 - Math.pow(1 - a, 2)) * 112, zs = z * z * (3 - 2 * z), k = 1 / (1 - zs * (1 - 1 / zoom));
    P.style.opacity = 1 - t; P.style.pointerEvents = t >= 1 ? 'none' : ''; $('.btn', P).tabIndex = t >= 1 ? -1 : 0; P.style.transform = `translateY(${-14 * t}px)`; lisas.forEach(l => { l.style.opacity = 1 - tr(p, .03, .08); });
    hi.style.transform = `rotateY(${-A}deg)`; hd.style.transform = `rotateY(${A}deg)`; res.style.opacity = tr(p, .07, .16) * (1 - tr(p, .5, .7));
    E.style.transform = `scale(${k})`; E.style.visibility = p > .97 && innerWidth <= 1650 ? 'hidden' : ''; S.style.transform = `translate(-50%,-50%) scale(${k / zoom})`;
    fr.style.opacity = tr(p, .72, .8); fr.style.transform = `translateY(${(1 - tr(p, .72, .8)) * 24}px)`;
  };
  mide(); addEventListener('resize', () => mide());
  jugador({ sec: $('.entrada'), sitio: $('.visor'), luego: '#productos', mueve: p => { entra(p); const d = p > .3; if (d !== html.classList.contains('dentro')) { html.classList.toggle('dentro', d); pinta(); } }, partes: [
    { nombre: 'El almacén', a: 0, h: 0, b: 0, entra: .01, para: 3, sale: 0 },
    { nombre: 'Se abre', a: 0, h: .4, b: .4, entra: 2.8, para: .7, sale: 0 },
    { nombre: 'La exposición', a: .4, h: 1, b: 1, entra: 3.4, para: 0, sale: 0 }] });

  /* 5: tres puertas que se abren */
  const TOT = 16, PZ = $$('.pieza').map((el, i) => ({ el, c: $('canvas', el).getContext('2d'), im: [], g: $('.gigante', el), b: $$('.brillo')[i], t: $('.txt', el), f: -1 }));
  const carga = z => { if (z.im.length) return; for (let i = 0; i < TOT; i++) { const m = new Image(); m.src = `${deco()}abre-${z.el.dataset.p}-${String(i).padStart(2, '0')}.webp`; m.onload = () => { z.f = -1; piezas(pv); }; z.im.push(m); } };
  const cuadro = (z, f) => { f = Math.round(f * 12) / 12; if (f === z.f) return; const a = Math.floor(f), r = f - a, A = z.im[a], Z = z.im[Math.min(TOT - 1, a + 1)]; if (!A || !A.complete || !A.naturalWidth) return; z.f = f; z.c.clearRect(0, 0, 700, 714); z.c.globalAlpha = 1; z.c.drawImage(A, 0, 0, 700, 714); if (r > .02 && Z && Z.complete && Z.naturalWidth) { z.c.globalAlpha = r; z.c.drawImage(Z, 0, 0, 700, 714); z.c.globalAlpha = 1; } };
  let pv = 0;
  document.addEventListener('tono', () => { PZ.forEach(z => { if (z.im.length) { z.im = []; z.f = -1; carga(z); } }); piezas(pv); });
  const piezas = p => { pv = p; PZ.forEach((z, i) => {
    const t = p * 3 - i, en = i ? tr(t, -.04, .06) : 1, sa = i < 2 ? tr(t, .87, .97) : 0, o = Math.min(en, 1 - sa); z.el.style.opacity = o; z.el.style.visibility = o > 0 ? 'visible' : 'hidden'; z.b.style.opacity = o * (html.classList.contains('blanco') ? .16 : 1); if (o <= 0) return;
    cuadro(z, tr(t, .1, .78) * (TOT - 1)); z.t.style.transform = `translateY(${(1 - en) * 40 - sa * 40}px)`; const w = z.g.offsetWidth; z.g.style.transform = `translateX(${innerWidth * .62 - lim(t, -.1, 1.1) * (w * .55 + innerWidth * .34)}px)`; }); };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { PZ.forEach(carga); o.disconnect(); } }, { rootMargin: '1800px' }).observe($('.piezas'));
  jugador({ sec: $('.piezas'), sitio: $('.piezas .fija'), luego: '#modelos', mueve: piezas, partes: ['LV', 'Provenzal', 'LH'].map((nombre, i) => ({ nombre, a: i / 3, h: (i + .8) / 3, b: (i + .999) / 3, entra: 3.4, para: 1.8, sale: .8 })) });

  /* entradas cortas */
  $$('.cuatro a,.cajas li,.visita figure,.persi .txt>*,.casa .cabeza').forEach((el, i) => { const n = [...el.parentElement.children].indexOf(el); gsap.from(el, { y: 44, duration: .7, delay: n * .07, ease: 'power3.out', clearProps: 'transform', scrollTrigger: { trigger: el.parentElement, start: 'top 86%', once: true } }); });
  document.fonts && document.fonts.ready.then(() => { ScrollTrigger.refresh(); mide(); });
});
