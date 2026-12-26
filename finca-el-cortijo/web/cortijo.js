/* Movimiento y montaje de Finca El Cortijo. Sin este archivo la página se ve entera y quieta. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raiz = document.documentElement; raiz.classList.add('quieta');
  let hecho = false;
  const arranca = () => { if (hecho) return; hecho = true; montaje(); observa(); if (!window.gsap || matchMedia('(prefers-reduced-motion:reduce)').matches || (window.MOTOR && MOTOR.reducido)) return; (document.fonts ? document.fonts.ready : Promise.resolve()).then(mueve); };
  document.addEventListener('motor:listo', arranca);
  if (window.MOTOR && MOTOR.datos) setTimeout(arranca, 300);

  /* si antes se pulsó un ancla (#visita), al volver de una ficha se vuelve a la tarjeta y no al ancla */
  document.addEventListener('click', (e) => { const l = e.target.closest('a[href^="#/"]'); if (l && location.hash && !location.hash.startsWith('#/')) history.replaceState(history.state, '', location.pathname + location.search); }, true);

  /* parte un texto en palabras; con caja, para que suban desde abajo */
  function palabras(el, caja) {
    const out = [];
    const va = (n) => { [...n.childNodes].forEach((c) => {
      if (c.nodeType === 3) { const f = document.createDocumentFragment();
        c.textContent.split(/([ \n\t]+)/).forEach((p) => { if (!p.trim()) { if (p) f.append(' '); return; }
          const s = document.createElement('span'); if (caja) { s.className = 'pal'; const i = document.createElement('i'); i.textContent = p; s.append(i); out.push(i); } else { s.textContent = p; s.style.display = 'inline'; out.push(s); } f.append(s); });
        c.replaceWith(f); } else if (c.nodeType === 1) va(c); }); };
    va(el); return out;
  }

  /* color del menú según lo que hay debajo, y botones flotantes */
  function observa() {
    const enInicio = () => !$('[data-inicio]').hidden && $('[data-inicio]').offsetParent !== null;
    const mira = () => {
      let t = 'cal';
      if (enInicio()) { const P = $('#puerta').getBoundingClientRect();
        if (P.top <= 40 && P.bottom > 40) t = (raiz.classList.contains('quieta') || +(raiz.dataset.p || 0) < .815) ? 'osc' : 'cal';
        else { const s = $$('[data-t]').find((e) => { const b = e.getBoundingClientRect(); return b.height && b.top <= 40 && b.bottom > 40; }); if (s) t = s.dataset.t; } }
      else { const b = $('.pie').getBoundingClientRect(); if (b.top <= 40) t = 'teja'; }
      if (document.body.dataset.tema !== t) document.body.dataset.tema = t;
      let oc = false;
      if (enInicio()) { const v = $('#visita').getBoundingClientRect(), m = $('.mandos').getBoundingClientRect(), h = innerHeight; oc = t === 'portada' && scrollY < h * .7 || (v.top < h * .7 && v.bottom > h * .3) || (m.top < h - 60 && m.bottom > h * .45) || (t === 'osc' && $('#puerta').getBoundingClientRect().top <= 0 && $('#puerta').getBoundingClientRect().bottom > h); }
      if ($('.pie').getBoundingClientRect().top < innerHeight * .72) oc = true;
      document.body.classList.toggle('oculta', oc);
    };
    let pend = false; const pide = () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; mira(); }); } };
    addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); document.addEventListener('motor:pagina', () => setTimeout(pide, 60)); addEventListener('hashchange', () => setTimeout(pide, 80)); mira();
  }

  /* vuestro montaje: el mantel se pinta sobre la foto real */
  function montaje() {
    const caja = $('.vista'); if (!caja) return;
    const T = { teja: '#C06C50', salvia: '#A3B496', lino: '#E6D8BC', azul: '#809CBA' };
    const N = { interior: 'en el interior', arboles: 'bajo los árboles', noche: 'en el jardín, de noche', piscina: 'junto a la piscina' };
    const est = { sitio: 'interior', mantel: 'foto', flores: 'blancas' }, mem = {}; let turno = 0;
    const carga = (u) => mem[u] || (mem[u] = new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = no; i.src = u; }));
    const nuevo = () => { const c = document.createElement('canvas'); c.width = 1500; c.height = 1000; return c; };
    async function pinta() {
      const n = ++turno, e = { ...est };
      try {
        const f = await carga(`web/ia/${e.sitio}.webp`), m = e.mantel === 'foto' ? null : await carga(`web/ia/${e.sitio}-mantel.webp`);
        if (n !== turno) return;
        const c = nuevo(), x = c.getContext('2d'); c.dataset.s = e.sitio; x.drawImage(f, 0, 0, 1500, 1000);
        if (m) { const d = nuevo(), y = d.getContext('2d'); y.drawImage(m, 0, 0); y.globalCompositeOperation = 'multiply'; y.fillStyle = T[e.mantel]; y.fillRect(0, 0, 1500, 1000); y.globalCompositeOperation = 'destination-in'; y.drawImage(m, 0, 0); x.drawImage(d, 0, 0); }
        const viejos = $$('canvas', caja); c.style.opacity = 0; caja.append(c); c.offsetWidth; c.style.opacity = 1; setTimeout(() => viejos.forEach((v) => v.remove()), 650);
      } catch (_) { /* se queda la foto que había */ }
    }
    const apunta = () => { const t = `${N[est.sitio]}, ${est.mantel === 'foto' ? 'con el mantel de la foto' : 'mantel ' + est.mantel}, ${est.flores === 'solo verde' ? 'solo verde' : 'flores ' + est.flores}`;
      const i = $('[name=Montaje]'), r = $('[data-resumen]'); if (i) i.value = t[0].toUpperCase() + t.slice(1); if (r) { r.hidden = false; r.textContent = `Vuestro montaje: ${t}.`; } };
    $$('.ops').forEach((o) => o.addEventListener('click', (ev) => { const b = ev.target.closest('button'); if (!b) return; caja.dataset.tocado = 1; $$('button', o).forEach((q) => q.setAttribute('aria-pressed', q === b)); est[o.dataset.op] = b.value; if (o.dataset.op !== 'flores') pinta(); apunta(); }));
    $('[data-llevar]').addEventListener('click', apunta);
    /* al llegar, enseña solo una vez lo que hace */
    caja.addEventListener('ensena', () => { if (!caja.dataset.tocado) { const t = $('[data-op=mantel] [value=teja]'); $$('[data-op=mantel] button').forEach((q) => q.setAttribute('aria-pressed', q === t)); est.mantel = 'teja'; pinta(); } });
    new IntersectionObserver((q, o) => { if (q[0].isIntersecting) { o.disconnect(); ['interior', 'arboles', 'noche', 'piscina'].forEach((s) => { carga(`web/ia/${s}.webp`).catch(() => {}); carga(`web/ia/${s}-mantel.webp`).catch(() => {}); }); } }, { rootMargin: '120%' }).observe(caja);
  }

  function mueve() {
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    raiz.classList.remove('quieta'); raiz.classList.add('anda');
    const ancho = matchMedia('(min-width:901px)').matches;
    if (matchMedia('(hover:hover) and (pointer:fine)').matches && window.Lenis) { const l = new Lenis({ lerp: .12, anchors: false }); window.LENIS = l; l.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    const S = (trigger, start, end, mas) => ({ trigger, start, end, scrub: true, invalidateOnRefresh: true, ...mas });

    gsap.fromTo('.cielo img', { scale: 1.09 }, { scale: 1, duration: 7, ease: 'power1.out' });
    gsap.from('.portada h1 span', { yPercent: 26, duration: 1.1, stagger: .12, ease: 'power3.out' });
    gsap.to('.noche', { opacity: .86, ease: 'none', scrollTrigger: S('.portada', 'top top', 'bottom 25%') });

    $$('[data-enciende]').forEach((e) => gsap.fromTo(palabras(e), { opacity: .16 }, { opacity: 1, stagger: .12, duration: .5, ease: 'none', scrollTrigger: S(e, 'top 86%', 'bottom 56%') }));
    $$('[data-sube]').forEach((e) => gsap.from(palabras(e, true), { yPercent: 118, rotate: 5, duration: .95, stagger: .07, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 90%' } }));
    $$('[data-lineas]').forEach((e) => gsap.from(palabras(e, true), { yPercent: 118, duration: .7, stagger: .012, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 84%' } }));

    $$('[data-crece]').forEach((e) => { const r = ancho ? 15 : 7, k = ancho ? 130 : 46;
      gsap.fromTo(e, { clipPath: `inset(0% ${r}% 0% ${r}% round ${k}px ${k}px 0px 0px)` }, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'none', scrollTrigger: S(e.closest('.montaje') || e, 'top 96%', ancho ? 'top top' : 'top 24%') }); });
    gsap.to('.crece img', { opacity: .3, ease: 'none', scrollTrigger: S('.crece', 'bottom 60%', 'bottom top') });
    ScrollTrigger.create({ trigger: '.montaje', start: ancho ? 'top 8%' : 'top 30%', once: true, onEnter: () => $('.vista').dispatchEvent(new Event('ensena')) });
    $$('[data-endereza]').forEach((e) => { const i = $('img', e); gsap.fromTo(i, { clipPath: `inset(0% 0% 0% 0% round ${ancho ? 110 : 60}px ${ancho ? 110 : 60}px 0px 0px)` }, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'none', scrollTrigger: S(e, 'top 92%', 'top 34%') }); gsap.fromTo(i, { opacity: 1 }, { opacity: .4, ease: 'none', immediateRender: false, scrollTrigger: S(e, 'bottom 35%', 'bottom top') }); });
    $$('[data-apaga]').forEach((e) => { const v = $('.v', e), i = $('img', e);
      gsap.fromTo(v, { clipPath: 'inset(22% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: S(e, 'top bottom', 'top 62%') });
      gsap.fromTo(i, { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: S(e, 'top bottom', 'top 30%') });
      gsap.fromTo(e, { opacity: 1 }, { opacity: .3, ease: 'none', immediateRender: false, scrollTrigger: S(e, 'bottom 34%', 'bottom top') }); });

    puerta(ancho);

    if (ancho) gsap.from('.tarjeta', { y: (i) => 70 + i * 90, ease: 'none', scrollTrigger: S('.tarjetas', 'top bottom', 'top 34%') });
    $$('.tarjeta').forEach((t) => gsap.fromTo($$('svg path', t), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', stagger: .25, scrollTrigger: S(t, 'top 82%', 'top 28%') }));
    gsap.fromTo('.tira', { x: () => -innerWidth * .04 }, { x: () => -Math.min($('.tira').offsetWidth - innerWidth, innerWidth * (ancho ? .75 : 1.5)), ease: 'none', scrollTrigger: S('.opis', 'top bottom', 'bottom top') });
    const sobra = () => Math.max(0, $('.cartas').offsetWidth - $('.opis').clientWidth);
    gsap.fromTo('.cartas', { x: () => (ancho ? innerWidth * .22 : 0) }, { x: () => (ancho ? innerWidth * .02 - sobra() : -sobra()), ease: 'none', scrollTrigger: S('.cartas', ancho ? 'top bottom' : 'top 62%', ancho ? 'top 12%' : 'top 8%') });
    gsap.fromTo('.rotulo', { x: () => innerWidth * .04 }, { x: () => innerWidth * .96 - $('.rotulo').offsetWidth, ease: 'none', scrollTrigger: { trigger: '.pie', start: 'top bottom', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true } });

    ScrollTrigger.refresh();
    const otra = () => setTimeout(() => ScrollTrigger.refresh(), 120);
    document.addEventListener('motor:pagina', otra); addEventListener('hashchange', otra); addEventListener('load', otra);
  }

  /* cruzar el portón */
  function puerta(ancho) {
    const P = $('#puerta'), E = $('.escena'), svg = $('.porton'), obra = $('.obra'), izq = $('.izq', svg), der = $('.der', svg), luz = $$('.luz,.llama', svg), marco = $('.marco', svg);
    svg.removeAttribute('viewBox');
    const pal = palabras($('.grande', E), true);
    const cosas = $$('.cosa').filter((c) => getComputedStyle(c).display !== 'none').map((c) => ({ c, d: (ancho ? c.dataset.d : c.dataset.m).split(',').map(Number) }));
    const lim = (v) => Math.min(1, Math.max(0, v)), tr = (p, a, b) => lim((p - a) / (b - a)), sua = (v) => v * v * (3 - 2 * v);
    const paso = ancho ? .056 : .07, dura = .33;
    function dibuja(p) {
      const w = E.clientWidth, h = E.clientHeight; if (!w || !h) return; const base = Math.min(w / 1500, h / 1000), fin = Math.max(w / 400, h / 560);
      const s0 = base * (ancho ? .30 : .55), s1 = ancho ? base * .98 : base * 1.35;
      const s = p < .68 ? s0 * Math.pow(s1 / s0, tr(p, .03, .68)) : s1 * Math.pow(fin / s1, Math.pow(tr(p, .68, .875), 1.3));
      obra.setAttribute('transform', `translate(${w / 2} ${h / 2}) scale(${s}) translate(-770 -895)`);
      obra.style.opacity = tr(p, 0, .12);
      const a = 1 - .93 * sua(tr(p, .67, .81));
      izq.setAttribute('transform', `translate(520 0) scale(${a} 1) translate(-520 0)`); der.setAttribute('transform', `translate(1020 0) scale(${a} 1) translate(-1020 0)`);
      const L = tr(p, .34, .52); luz.forEach((e) => { e.style.opacity = L; });
      marco.style.opacity = 1 - tr(p, .8, .87);
      pal.forEach((e, i) => { const en = sua(tr(p, .0 + i * .012, .06 + i * .012)), sa = sua(tr(p, .6 + i * .009, .66 + i * .009)); e.style.transform = `translateY(${(1 - en) * 120 - sa * 125}%)`; });
      cosas.forEach(({ c, d }, i) => { const q = tr(p, .015 + i * paso, .015 + i * paso + dura), f = Math.pow(q, 1.9), r = .16 + 1.75 * f, k = .1 + 1.12 * f;
        c.style.opacity = q <= 0 || q >= 1 ? 0 : lim(q * 5); c.style.zIndex = q > .55 ? 4 : 2;
        c.style.transform = `translate(-50%,-50%) translate(${d[0] * r * w / 2}px,${d[1] * r * h / 2}px) scale(${k}) rotate(${(d[0] * 9 * (q - .4)).toFixed(2)}deg)`; });
      raiz.dataset.p = p.toFixed(3);
    }
    const o = { p: 0 };
    gsap.to(o, { p: 1, ease: 'none', onUpdate: () => dibuja(o.p), scrollTrigger: { trigger: P, start: 'top 72%', end: 'bottom bottom', scrub: ancho ? .35 : .2, invalidateOnRefresh: true, onRefresh: () => dibuja(o.p) } });
    dibuja(0);
  }
})();
