/* Cocinas Sureste: titulares, la isla atada al scroll, la vía de lado, las cocinas y la función con IA */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)], H = document.documentElement;
  let hecho = false;
  const MOV = H.classList.contains('mov'), ANCHO = H.classList.contains('ancho');
  const lim = (v, a, b) => Math.min(b, Math.max(a, v));
  // Rosa de los vientos del mando, con el sureste encendido
  const pico = (a, l, c) => { const r = a * Math.PI / 180, w = 4.2, x = Math.sin(r), y = -Math.cos(r); return `<path fill="${c}" d="M${22 + x * l} ${22 + y * l}L${22 + y * w} ${22 - x * w}L${22 - y * w} ${22 + x * w}Z"/>`; };
  const rosa = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44">${[45, 225, 315].map((a) => pico(a, 13, '#C7C5C1')).join('')}${[0, 90, 180, 270].map((a) => pico(a, 19, '#fff')).join('')}${pico(135, 17, '#FFC98A')}<circle cx="22" cy="22" r="3.4" fill="#1C1310"/><circle cx="33.600" cy="33.600" r="3" fill="#FFC98A"/></svg>`;
  H.style.setProperty('--rosa', `url("data:image/svg+xml,${encodeURIComponent(rosa)}")`);

  // Titular escalonado: una línea por renglón y, si se anima, letra a letra
  function escalona(h) {
    if (h.dataset.ya) return; const t = h.textContent.trim(); if (!t) return; h.dataset.ya = 1;
    let l = t.split('\n').map((x) => x.trim()).filter(Boolean); if (l.length < 2) { const p = t.split(/\s+/); if (p.length > 2) { const n = Math.ceil(p.length / 3); l = [p.slice(0, n), p.slice(n, 2 * n), p.slice(2 * n)].filter((x) => x.length).map((x) => x.join(' ')); } }
    const gig = h.classList.contains('gig'); h.textContent = '';
    const v = document.createElement('span'); v.className = 'm-oculto'; v.textContent = l.join(' '); v.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'; h.append(v);
    l.forEach((x, i) => { const s = document.createElement('span'); s.className = 'ln'; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i);
      x.split(' ').forEach((p, j) => { if (j) s.append(' '); const w = document.createElement('span'); w.className = 'pl'; [...p].forEach((c, k) => { const e = document.createElement('span'); e.className = 'lt' + (gig && !i && !j && !k ? ' cap' : ''); e.textContent = c; w.append(e); }); s.append(w); }); h.append(s); });
  }
  const DE = { opacity: 0, yPercent: 34, rotation: -9, filter: 'blur(7px)' }, A = { opacity: 1, yPercent: 0, rotation: 0, filter: 'blur(0px)' };

  // ---------- la isla ----------
  const hhmm = (h) => { const m = Math.round(h * 60); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  // Dónde está la cámara en cada parada: ordenador y móvil
  const C = ANCHO ? {
    hero: { az: -32, el: 9, d: 8.2, x: 0, y: .55, z: 0, ox: .225, oy: .145, sala: 1, cajon: 0 },
    p1: { az: -47, el: 24, d: 3.3, x: -1.45, y: .62, z: .53, ox: .15, oy: 0, sala: 0, cajon: 0 },
    p2: { az: -26, el: 25, d: 3.0, x: -1.45, y: .56, z: .53, ox: .09, oy: 0, sala: 0, cajon: 1 },
    p3: { az: -34, el: 5, d: 2.5, x: -1.45, y: .36, z: .53, ox: .11, oy: 0, sala: 0, cajon: 0 },
    pa: { az: 27, el: 11, d: 8.3, x: 0, y: .5, z: 0, ox: -.245, oy: .06, sala: 0, cajon: 0 }
  } : {
    hero: { az: -44, el: 11, d: 10.4, x: 0, y: .6, z: 0, ox: .02, oy: -.17, sala: 1, cajon: 0 },
    p1: { az: -47, el: 22, d: 5.2, x: -1.05, y: .6, z: .4, ox: .0, oy: -.2, sala: 0, cajon: 0 },
    p2: { az: -24, el: 26, d: 4.9, x: -.8, y: .55, z: .6, ox: 0, oy: -.2, sala: 0, cajon: 1 },
    p3: { az: -46, el: 8, d: 4.6, x: -.9, y: .4, z: .5, ox: 0, oy: -.18, sala: 0, cajon: 0 },
    pa: { az: 42, el: 13, d: 13, x: 0, y: .5, z: 0, ox: 0, oy: -.13, sala: 0, cajon: 0 }
  };
  const CERCA = ANCHO ? { encimera: { az: 40, el: 24, d: 4.6, x: .9, y: .8, z: .3, ox: -.25, cajon: 0 }, frente: { az: 6, el: 22, d: 4.2, x: -.8, y: .55, z: .5, ox: -.25, cajon: 1 }, luz: { az: -26, el: 8, d: 4, x: -.7, y: .3, z: .5, ox: -.25, cajon: 0 } }
    : { encimera: { az: 40, el: 24, d: 6.6, x: .9, y: .8, z: .3, cajon: 0 }, frente: { az: 6, el: 22, d: 6, x: -.8, y: .55, z: .5, cajon: 1 }, luz: { az: -30, el: 9, d: 5.6, x: -.7, y: .3, z: .5, cajon: 0 } };
  let isla = null, pide = 0, enPartes = false, hMano = null, toma = null;
  const est = Object.assign({ hora: MOV ? 18 : 22 }, C.hero), mezcla = { k: 0 };
  let cerca = null;
  function pinta() { pide = 0; if (!isla) return;
    const e = isla.e; Object.assign(e, est); e.fov = ANCHO ? 26 : 30; e.expo = enPartes ? 1.3 : 1;
    if (enPartes && hMano != null) e.hora = hMano;
    if (cerca && mezcla.k > 0) for (const k in cerca) e[k] = est[k] + (cerca[k] - est[k]) * mezcla.k;
    isla.pinta(); $('#hora').textContent = hhmm(e.hora);
    if (enPartes) $$('.punto').forEach((b) => { const [x, y] = isla.pantalla(isla.puntos[b.dataset.p]); b.style.transform = `translate(${x}px,${y}px)`; });
  }
  const repinta = () => { if (!pide) pide = requestAnimationFrame(pinta); };
  function quitaCerca() { if (!cerca) return; $$('.punto').forEach((b) => b.setAttribute('aria-pressed', 'false')); gsap.to(mezcla, { k: 0, duration: .7, ease: 'power2.inOut', onUpdate: repinta, onComplete() { cerca = null; } }); $('#partes-tx').textContent = MOTOR.datos.textos.partes; }

  function escenaMov() {
    const S = $('.escena'), partes = $('#partes');
    $$('.par').forEach((p) => gsap.set($$('.lt', p), DE)); $$('.par .tx,.par .mandos,.par .btns,.par .dia,.par .lab,.par .num,.par .npie').forEach((n) => gsap.set(n, { opacity: 0, y: 14 }));
    const T = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: S, start: 'top top', end: () => '+=' + (S.offsetHeight - 2 * innerHeight + innerHeight * .15), scrub: ANCHO ? .5 : .25, invalidateOnRefresh: true }, onUpdate() { const t = T.time(), on = t > 12.6; if (on !== enPartes) { enPartes = on; partes.classList.toggle('on', on); if (!on) { hMano = null; $('#dia').value = 22; cerca = null; mezcla.k = 0; $$('.punto').forEach((b) => b.setAttribute('aria-pressed', 'false')); } } repinta(); } });
    T.to(est, { hora: 22, duration: 3 }, 0)
      .to('#hero h1 .lt', { opacity: 0, yPercent: -30, rotation: 8, filter: 'blur(7px)', stagger: .02, duration: .5 }, 2.7).to('#hero .baja', { opacity: 0, duration: .4 }, 2.7).set('#hero', { visibility: 'hidden' }, 3.6)
      .to(est, { sala: 0, duration: 1 }, 2.9).to('#velo', { opacity: ANCHO ? .3 : .9, duration: 1 }, 2.9);
    const mueve = (k, t, d) => { const o = Object.assign({}, C[k]); delete o.sala; T.to(est, Object.assign(o, { duration: d, ease: 'power1.inOut' }), t); };
    const entra = (s, t) => T.set(s, { visibility: 'visible' }, t).to(s + ' .lt', Object.assign({ stagger: .018, duration: .4, ease: 'power2.out' }, A), t).to($$(s + ' .tx,' + s + ' .mandos,' + s + ' .btns,' + s + ' .dia,' + s + ' .lab,' + s + ' .num,' + s + ' .npie'), { opacity: 1, y: 0, stagger: .05, duration: .4 }, t + .2);
    const sale = (s, t) => T.to(s + ' .lt', { opacity: 0, yPercent: -30, filter: 'blur(7px)', stagger: .008, duration: .3 }, t).to($$(s + ' .tx,' + s + ' .lab,' + s + ' .num,' + s + ' .npie'), { opacity: 0, duration: .3 }, t).set(s, { visibility: 'hidden' }, t + .62);
    mueve('p1', 3, 1.7); entra('.p1', 4.3); sale('.p1', 6);
    mueve('p2', 6, 1.6); entra('.p2', 7.3); sale('.p2', 9);
    mueve('p3', 9, 1.5); entra('.p3', 10); sale('.p3', 11.5);
    mueve('pa', 11.5, 1.5); entra('.partes', 12.4); T.to({}, { duration: 2.6 }, 13.4);
    $('#dia').addEventListener('input', (ev) => { hMano = +ev.target.value; repinta(); });
    const TX = { encimera: 'La encimera. Una pieza que dobla en los dos costados. En KRION no hay juntas a la vista.', frente: 'Los cajones. Sin tirador y con la veta seguida. Guías y bisagras de Blum y Grass.', luz: 'El zócalo. Va metido hacia dentro para que quepan los pies y se esconda la luz.' };
    $$('.punto').forEach((b) => b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') === 'true') return quitaCerca(); $$('.punto').forEach((x) => x.setAttribute('aria-pressed', x === b)); $('#partes-tx').textContent = TX[b.dataset.p]; const de = cerca && mezcla.k > 0 ? Object.fromEntries(Object.keys(CERCA[b.dataset.p]).map((k) => [k, isla ? isla.e[k] : est[k]])) : null; const a = CERCA[b.dataset.p];
      if (de) { cerca = de; mezcla.k = 1; gsap.to(de, Object.assign({}, a, { duration: .9, ease: 'power2.inOut', onUpdate: repinta })); } else { cerca = Object.assign({}, a); gsap.to(mezcla, { k: 1, duration: .9, ease: 'power2.inOut', onUpdate: repinta }); } }));
  }

  // ---------- frente y encimera: la isla y la función con IA van a la vez ----------
  const NOM = { nogal: 'Nogal', roble: 'Roble', azul: 'Azul', blanco: 'Blanco', clara: 'Clara', oscura: 'Oscura' }, el = { frente: 'nogal', encimera: 'clara' };
  const EJ = { nogal: 'clara', roble: 'clara', azul: 'clara', blanco: 'oscura' };
  let turno = 0;
  async function elige(q, v, dePersona) {
    el[q] = v; $$(`[data-que="${q}"] button`).forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
    if (isla && dePersona) isla[q](v);
    const f = el.frente, n = ++turno, im = $('#ia-des'), nu = new Image(); nu.src = 'web/ia/' + f + '.webp';
    $('#ia-nota').textContent = `Ejemplo hecho con IA: frente ${NOM[f].toLowerCase()} y encimera ${EJ[f]}.` + (EJ[f] !== el.encimera ? ` La encimera ${el.encimera} que habéis elegido la anotamos en vuestra petición.` : '') + ' También cambian la pared, el suelo y el horno. Simulación orientativa: la medida y los acabados se cierran en la tienda.';
    if (dePersona) { $('#h-f').disabled = $('#h-e').disabled = false; $('#h-f').value = NOM[f]; $('#h-e').value = NOM[el.encimera]; const g = $('#eleg'); g.hidden = false; g.textContent = `Va con lo que habéis elegido: frente ${NOM[f].toLowerCase()} y encimera ${el.encimera}.`; }
    if (!dePersona) return; try { await nu.decode(); } catch (e) { return; } if (n === turno) { im.src = nu.src; im.alt = `La misma cocina con frentes de ${NOM[f].toLowerCase()}`; }
  }

  // ---------- el asistente habla de vosotros, como el resto de la web ----------
  function deVosotros() {
    const c = $('#m-chat'); if (!c) return;
    const V = [['te lo confirme', 'os lo confirme'], ['llámanos', 'llamadnos'], ['Llámanos', 'Llamadnos'], ['escríbenos', 'escribidnos'], ['Escríbenos', 'Escribidnos'], ['necesitas saber', 'necesitáis saber'], ['A ti. Si te queda', 'A vosotros. Si os queda']];
    const i = $('input', c); i.placeholder = 'Escribid vuestra pregunta'; i.setAttribute('aria-label', 'Vuestra pregunta');
    new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((d) => { if (!d.classList || !d.classList.contains('m-el')) return; d.childNodes.forEach((n) => { if (n.nodeType === 3) n.data = V.reduce((s, [a, b]) => s.replace(a, b), n.data); }); }))).observe($('.m-mensajes', c), { childList: true });
  }

  // ---------- las cocinas montadas ----------
  let ci = 0;
  function cocina(i, inicio) {
    const L = MOTOR.fichas('obras'), n = L.length; ci = (i + n) % n; const o = L[ci], m = $('#marco'), im = new Image(), t = $('#c-t');
    const F = window.FOTOS[o.foto] || [640, 640]; im.width = F[0]; im.height = F[1]; im.src = 'web/fotos/' + o.foto + '.webp'; im.alt = o.nombre.replace(/\n/g, ' ');
    m.href = $('#c-e').href = '#/obras/' + o.id; $('#c-n').textContent = String(ci + 1).padStart(2, '0') + ' de ' + String(n).padStart(2, '0');
    $$('#min button').forEach((b, k) => b.setAttribute('aria-pressed', k === ci)); $('#c-p').textContent = o.corto;
    t.textContent = o.nombre; delete t.dataset.ya; escalona(t);
    const pon = () => { if (L[ci] !== o) return; const v = $$('img', m); if (inicio || !MOV) { v.forEach((x) => x.remove()); m.append(im); return; } im.style.opacity = 0; m.append(im); im.getBoundingClientRect(); im.style.opacity = 1; v.forEach((x) => { x.style.opacity = 0; setTimeout(() => x.remove(), 480); }); };
    if (inicio) pon(); else im.decode().then(pon, pon);
    if (MOV && !inicio) { gsap.fromTo($$('.lt', t), DE, Object.assign({ stagger: .014, duration: .5, ease: 'power3.out' }, A)); gsap.fromTo('#c-p', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .5, delay: .12 }); }
  }

  function dePagina() {
    // de lado
    const L = $('#lado'), tren = $('#tren');
    if (MOV && ANCHO) {
      const rec = () => Math.max(0, tren.scrollWidth - innerWidth), alto = () => { L.style.height = rec() + innerHeight * 1.35 + 'px'; };
      alto(); ScrollTrigger.addEventListener('refreshInit', alto);
      const tw = gsap.to(tren, { x: () => -rec(), ease: 'none', scrollTrigger: { trigger: L, start: 'top top', end: () => '+=' + rec(), scrub: .4, invalidateOnRefresh: true } });
      gsap.from('#pasa .lt', Object.assign({ stagger: .05, ease: 'power2.out' }, DE, { scrollTrigger: { trigger: '#pasa', containerAnimation: tw, start: 'left 88%', end: 'left 30%', scrub: true } }));
      // los enlaces a algo que está dentro de la vía
      window.irEnVia = (id) => { const n = $('#' + id); const x = id === 'modelos' ? 0 : Math.min(rec(), n.offsetLeft); return L.getBoundingClientRect().top + scrollY + x; };
    } else if (MOV) gsap.from('#pasa .lt', Object.assign({ stagger: .05, ease: 'power2.out' }, DE, { scrollTrigger: { trigger: '#pasa', start: 'top 90%', end: 'top 45%', scrub: true } }));
    $$('.solo-m button').forEach((b) => b.onclick = () => $('#fichas').scrollBy({ left: +b.dataset.mv * innerWidth * .86, behavior: MOV ? 'smooth' : 'auto' }));
    if (!MOV) return;
    $$('.anima').forEach((h) => gsap.fromTo($$('.lt', h), DE, Object.assign({ stagger: .03, ease: 'power2.out', scrollTrigger: { trigger: h, start: 'top 94%', end: ANCHO ? 'top 48%' : 'top 62%', scrub: .4 } }, A)));
    $$('[data-sube]').forEach((n) => gsap.fromTo(n, { y: -n.dataset.sube * (ANCHO ? 1 : .35) }, { y: +n.dataset.sube * (ANCHO ? 1 : .35), ease: 'none', scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: .3 } }));
    gsap.to('#sello-tx', { rotation: 160, svgOrigin: '84 84', ease: 'none', scrollTrigger: { trigger: '#sello', start: 'top bottom', end: 'bottom top', scrub: .5 } });
    gsap.fromTo('.krion .gran img', { scale: 1.08 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.krion .gran', start: 'top bottom', end: 'bottom bottom', scrub: .3 } });
    gsap.fromTo('#expo-n', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: '#expo', start: ANCHO ? 'top 45%' : 'top 60%', end: ANCHO ? 'top -12%' : 'top 12%', scrub: .3 } });
  }

  function tono() { const y = 40, c = $$('[data-tono]').some((s) => { const r = s.getBoundingClientRect(); return r.height && r.top <= y && r.bottom > y; }) || !$('[data-paginas]').hidden; H.classList.toggle('claro', c); H.classList.toggle('bajo', $('[data-inicio]').hidden || $('.escena').getBoundingClientRect().bottom < 60); }

  function arranca() {
    if (hecho) return; hecho = true;
    $$('main .esc').forEach(escalona);
    const D = MOTOR.datos; $('#faq').innerHTML = (D.preguntas || []).map((q) => `<details><summary>${MOTOR.esc(q.p)}</summary><p>${MOTOR.esc(q.r).replace(/\[([^\]]+)\]\((#[^)]*)\)/g, '<a href="$2">$1</a>')}</p></details>`).join('');
    const L = MOTOR.fichas('obras'); $('#min').innerHTML = L.map((o, i) => `<button type="button" aria-label="Ver: ${MOTOR.esc(o.nombre.replace(/\n/g, ' '))}" aria-pressed="false"><img src="web/fotos/${MOTOR.esc(o.foto)}.webp" alt="" width="76" height="76" loading="lazy"></button>`).join('');
    $$('#min button').forEach((b, i) => b.onclick = () => cocina(i)); $$('[data-c]').forEach((b) => b.onclick = () => cocina(ci + +b.dataset.c)); cocina(0, true);
    let x0 = null; const m = $('#marco'); m.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true }); m.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 45) { e.preventDefault(); cocina(ci + (d < 0 ? 1 : -1)); } });
    $$('[data-que] button').forEach((b) => b.addEventListener('click', () => elige(b.parentElement.dataset.que, b.dataset.v, true))); elige('frente', 'nogal');
    $('#subir').addEventListener('click', () => setTimeout(() => { const f = $('#pedir [type=file]'); if (f) f.click(); }, 60));
    // cookies: la maqueta no mide nada, así que el aviso solo se abre desde el pie
    const g = $('#galle'); let dicho = null; try { dicho = localStorage.getItem('cs-cookies'); } catch (e) { /* sin guardar */ }
    $$('[data-g]').forEach((b) => b.onclick = () => { dicho = b.dataset.g; try { localStorage.setItem('cs-cookies', dicho); } catch (e) { /* sin guardar */ } g.hidden = true; }); $('#ver-galle').onclick = () => { g.hidden = false; $('button', g).focus(); };

    let lenis = null;
    if (MOV) {
      gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
      if (matchMedia('(hover:hover) and (pointer:fine)').matches) { lenis = new Lenis({ lerp: .12 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
      escenaMov();
    }
    dePagina();
    deVosotros();
    const F = $('[data-flotantes]'), pies = $('#pedir'), alBajar = () => { tono(); const enIni = !$('[data-inicio]').hidden, r = pies.getBoundingClientRect(); const esc = enIni && $('.escena').getBoundingClientRect().bottom > innerHeight * 1.2; F.classList.toggle('oculto', esc || (enIni && r.height && r.top < innerHeight * .75 && r.bottom > 0)); };
    addEventListener('scroll', alBajar, { passive: true }); alBajar();
    // Enlaces a la vía de lado y a la escena
    document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1); if ((id === 'modelos' || id === 'cocinas') && window.irEnVia && !$('[data-inicio]').hidden) { e.preventDefault(); const y = window.irEnVia(id); history.replaceState(null, '', '#' + id); const me = $('#menu'); if (me && !me.hidden) $('[data-cerrar]', me).click(); if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: 'smooth' }); } });
    document.addEventListener('motor:pagina', () => { tono(); alBajar(); });
    document.addEventListener('motor:inicio', () => { if (MOV) { ScrollTrigger.refresh(); const id = location.hash.slice(1); if (window.irEnVia && (id === 'modelos' || id === 'cocinas')) requestAnimationFrame(() => scrollTo({ top: window.irEnVia(id), behavior: 'instant' })); } alBajar(); if (isla) isla.medir(); repinta(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (MOV) ScrollTrigger.refresh(); });
    addEventListener('load', () => { if (MOV) ScrollTrigger.refresh(); });

    // la isla, si el navegador puede
    let gl = false; try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { gl = false; }
    if (gl && window.crearIsla) crearIsla($('#lienzo'), { fondo: '#1c1310', dpr: ANCHO ? 1.75 : 2 }).then((i) => { isla = i; window.LA_ISLA = i; H.classList.add('con3d'); pinta(); let w = innerWidth; addEventListener('resize', () => { if (!ANCHO && innerWidth === w) return; w = innerWidth; i.medir(); repinta(); }); }).catch(() => { $('#lienzo').hidden = true; });
    else $('#lienzo').hidden = true;
  }
  if (window.MOTOR && document.readyState !== 'loading') arranca(); else document.addEventListener('motor:listo', arranca);
  document.addEventListener('motor:listo', arranca);
})();
