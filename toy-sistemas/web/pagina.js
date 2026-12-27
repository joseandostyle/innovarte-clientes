/* Lo propio de la web de Toy Sistemas: la puerta que se abre, los acabados y las obras. */
(function () {
  const $ = (s, d) => (d || document).querySelector(s), $$ = (s, d) => [...(d || document).querySelectorAll(s)];
  const foto = n => 'web/fotos/' + n + '.webp', movil = matchMedia('(max-width:820px)');
  let hecho = false;
  const empezar = () => { if (hecho) return; hecho = true; inicio(); };
  if (window.MOTOR && MOTOR.listo) empezar(); else document.addEventListener('motor:listo', empezar);
  document.addEventListener('DOMContentLoaded', () => setTimeout(empezar, 1200));

  function inicio() {
    const quieto = MOTOR.reducido || !window.gsap;
    document.documentElement.classList.toggle('quieto', !!quieto);
    // titulares: primera frase en blanco, segunda en gris, palabra a palabra
    const palabras = t => t.split(' ').map(p => '<span class="w">' + p.replace(/</g, '&lt;') + '</span>').join(' ');
    $$('[data-dos]').forEach(h => {
      const t = h.textContent.trim(), i = t.indexOf('. ');
      h.setAttribute('aria-label', t); h.classList.add('dos');
      h.innerHTML = i < 0 ? '<span aria-hidden="true">' + palabras(t) + '</span>' : '<span aria-hidden="true">' + palabras(t.slice(0, i + 1)) + '</span> <span class="g" aria-hidden="true">' + palabras(t.slice(i + 2)) + '</span>';
    });
    usted(); volver(); menu(); const sec = secuencia(quieto); acabados(); obras(); fachada(); flotantes();
    if (!quieto) movimiento(sec);
  }

  /* El motor de serie tutea y no se toca: sus avisos y las respuestas del asistente pasan a usted aquí */
  function usted() {
    const T = [['Dinos tu nombre', 'Díganos su nombre'], ['Pon un teléfono de 9 cifras para poder llamarte', 'Ponga un teléfono de 9 cifras para poder llamarle'], ['Marca la casilla para que podamos contestarte', 'Marque la casilla para que podamos contestarle'],
      ['Te falta rellenar esto', 'Le falta rellenar esto'], ['Te contestamos en cuanto', 'Le contestamos en cuanto'], ['Así os llegaría', 'Así les llegaría'], ['¿Qué necesitas saber?', '¿Qué necesita saber?'], ['A ti. Si te queda', 'A usted. Si le queda'],
      ['Llámanos', 'Llámenos'], ['llámanos', 'llámenos'], ['Escríbenos', 'Escríbanos'], ['escríbenos', 'escríbanos'], ['que te lo confirme', 'que se lo confirme']];
    const donde = '.m-el,.m-gracias,[data-error]';
    const nodo = n => { let t = n.data; T.forEach(([a, b]) => { t = t.replace(a, b); }); if (t !== n.data) n.data = t; };
    const mira = n => {
      if (n.nodeType === 3) { if (n.parentElement && n.parentElement.closest(donde)) nodo(n); return; }
      if (n.nodeType !== 1 || !n.closest(donde)) return;
      const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); while (w.nextNode()) nodo(w.currentNode);
    };
    new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(mira))).observe(document.body, { childList: true, subtree: true });
    const i = $('.m-chat input'); if (i) { i.placeholder = 'Escriba su pregunta'; i.setAttribute('aria-label', 'Su pregunta'); }
  }

  /* Al volver con «atrás» desde una ficha, al mismo punto donde se estaba. Y los filtros de la página de obras */
  function volver() {
    let y = null, atras = false;
    const sube = p => scrollTo({ top: p, behavior: 'instant' });
    document.addEventListener('click', e => { if (e.target.closest('a[href^="#/"]') && !$('[data-inicio]').hidden) y = scrollY; }, true);
    addEventListener('popstate', () => { atras = true; setTimeout(() => { atras = false; }, 300); });
    document.addEventListener('motor:inicio', () => { if (!atras || y === null) return; const p = y; sube(p); setTimeout(() => sube(p), 180); });
    const filtros = () => {
      const c = $('[data-paginas] .filt'); if (!c || c.children.length) return;
      const l = MOTOR.fichas('obras'), f = ['Todas', ...new Set(l.map(o => o.familia))], b = $$('[data-paginas] .muro > button');
      c.innerHTML = f.map((n, i) => `<button aria-pressed="${!i}">${n}</button>`).join('');
      c.addEventListener('click', e => { const q = e.target.closest('button'); if (!q) return; $$('button', c).forEach(x => x.setAttribute('aria-pressed', x === q)); b.forEach((x, i) => { x.hidden = q.textContent !== 'Todas' && l[i].familia !== q.textContent; }); });
    };
    document.addEventListener('motor:pagina', filtros); filtros();
  }

  function menu() {
    const m = $('#menu'), v = $('#velo'), b = $('[data-menu-abrir]');
    new MutationObserver(() => { v.hidden = m.hidden; }).observe(m, { attributes: true, attributeFilter: ['hidden'] });
    const cerrar = () => { if (!m.hidden) b.click(); };
    $('#cerrar').addEventListener('click', () => { cerrar(); b.focus(); }); v.addEventListener('click', cerrar);
  }

  /* 60 imágenes en ordenador y 48 en móvil */
  function secuencia(quieto) {
    const c = $('#sec'), x = c.getContext('2d'), mv = movil.matches, n = mv ? 48 : 60, pre = mv ? 'm' : 'a', im = [];
    c.width = mv ? 720 : 1080; c.height = mv ? 660 : 910;
    let ult = -1, quiere = quieto ? n - 1 : 0;
    const pinta = () => {
      let k = -1; for (let d = 0; d < n && k < 0; d++) { if (im[quiere - d] && im[quiere - d].ok) k = quiere - d; else if (im[quiere + d] && im[quiere + d].ok) k = quiere + d; }
      if (k < 0 || k === ult) return; ult = k; x.clearRect(0, 0, c.width, c.height); x.drawImage(im[k], 0, 0);
    };
    const carga = i => new Promise(r => { if (im[i]) return r(); const g = im[i] = new Image(); g.onload = () => { g.ok = true; pinta(); r(); }; g.onerror = r; g.src = 'web/puerta/' + pre + '-' + String(i).padStart(2, '0') + '.webp'; });
    carga(quiere).then(async () => { if (quieto) return; const o = []; for (const p of [8, 4, 2, 1]) for (let i = 0; i < n; i += p) if (!o.includes(i)) o.push(i); o.push(n - 1); for (let i = 0; i < o.length; i += 5) await Promise.all(o.slice(i, i + 5).map(carga)); });
    return t => { quiere = Math.round(Math.max(0, Math.min(1, t)) * (n - 1)); pinta(); };
  }

  function acabados() {
    const c = $('#pinta'), x = c.getContext('2d'), W = c.width, H = c.height, cache = {};
    const PAN = [['madera', 'Imitación madera'], ['acanalado', 'Acanalado'], ['unicanal', 'Unicanal'], ['liso', 'Liso'], ['gofrado', 'Gofrado']];
    const MAD = [{ id: 'madera', nombre: 'Tono oscuro', tono: '#8A5530' }, { id: 'madera2', nombre: 'Tono claro', tono: '#B98550' }];
    const img = n => cache[n] || (cache[n] = new Promise(r => { const g = new Image(); g.onload = () => r(g); g.onerror = () => r(null); g.src = 'web/puerta/' + n + '.webp'; }));
    let panel = 'madera', color = null, mad = MAD[0], turno = 0; const cols = MOTOR.fichas('colores'); color = cols[0];
    const aux = document.createElement('canvas'); aux.width = W; aux.height = H; const a = aux.getContext('2d');
    async function pinta() {
      const yo = ++turno, m = panel === 'madera', base = await img('panel-' + (m ? mad.id : panel)), mas = await img('mascara'); if (yo !== turno || !base || !mas) return;
      x.clearRect(0, 0, W, H); x.drawImage(base, 0, 0, W, H);
      if (!m) { a.globalCompositeOperation = 'source-over'; a.clearRect(0, 0, W, H); a.drawImage(base, 0, 0, W, H); a.globalCompositeOperation = 'multiply'; a.fillStyle = color.tono; a.fillRect(0, 0, W, H); a.globalCompositeOperation = 'soft-light'; a.globalAlpha = .55; a.drawImage(base, 0, 0, W, H); a.globalAlpha = 1; a.globalCompositeOperation = 'destination-in'; a.drawImage(mas, 0, 0, W, H); x.drawImage(aux, 0, 0); }
    }
    function texto() { const n = PAN.find(p => p[0] === panel)[1]; return panel === 'madera' ? n + ', ' + mad.nombre.toLowerCase() : 'Panel ' + n.toLowerCase() + ', ' + color.nombre.toLowerCase() + ' (' + color.ral + ')'; }
    function dibuja() {
      $('#paneles').innerHTML = PAN.map(p => `<button data-p="${p[0]}" aria-pressed="${p[0] === panel}">${p[1]}</button>`).join('');
      const l = panel === 'madera' ? MAD : cols;
      $('#colores').innerHTML = l.map((k, i) => `<button data-c="${i}" aria-label="${k.nombre}${k.ral ? ', ' + k.ral : ''}" aria-pressed="${k === (panel === 'madera' ? mad : color)}"><i style="background:${k.tono}"></i></button>`).join('');
      $('#elegido').textContent = texto() + '. ' + (panel === 'madera' ? 'Los tonos se ven en la exposición.' : 'Se hace en cualquier color RAL.'); pinta();
    }
    const pulsa = (caja, fn) => $(caja).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = [...b.parentNode.children].indexOf(b); fn(b); dibuja(); $(caja).children[i].focus({ preventScroll: true }); });
    pulsa('#paneles', b => { panel = b.dataset.p; }); pulsa('#colores', b => { if (panel === 'madera') mad = MAD[b.dataset.c]; else color = cols[b.dataset.c]; });
    $('#pedirla').addEventListener('click', () => { $('#acab').value = texto(); const k = $('#chapa'); k.textContent = 'Acabado elegido: ' + texto(); k.hidden = false; const s = $('[name=asunto]'); const o = [...s.options].find(o => /seccional/i.test(o.textContent)); if (o) s.value = o.value; });
    dibuja();
  }

  function obras() {
    const l = MOTOR.fichas('obras').slice(0, 8), M = $('#marco'), P = $('#pase'); let i = 0, turno = 0;
    const textos = () => { const o = l[i]; $('#onom').textContent = o.nombre; $('#oaca').textContent = o.acabado; $('#over').href = '#/puertas/' + o.tipo; $('#cuenta').textContent = (i + 1) + ' / ' + l.length; };
    async function ir(d) {
      i = (i + d + l.length) % l.length; const yo = ++turno, o = l[i], g = new Image(), t = (window.FOTOS || {})[o.foto] || [1000, 750];
      g.src = foto(o.foto); g.alt = o.nombre + '. ' + o.acabado; g.width = t[0]; g.height = t[1]; g.className = 'entra'; g.draggable = false; P.classList.add('cambia');
      try { await g.decode(); } catch (e) {} if (yo !== turno) return;
      const v = $$('img', M); M.append(g); g.getBoundingClientRect(); g.classList.remove('entra'); v.forEach(x => x.classList.add('sale'));
      setTimeout(() => { if (yo === turno) { textos(); P.classList.remove('cambia'); } }, 200); setTimeout(() => v.forEach(x => x.remove()), 380);
    }
    textos(); $('#ant').onclick = () => ir(-1); $('#sig').onclick = () => ir(1);
    P.addEventListener('keydown', e => { if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1); });
    let x0 = null, y0 = 0; M.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
    addEventListener('pointerup', e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 40 && Math.abs(d) > Math.abs(e.clientY - y0)) ir(d < 0 ? 1 : -1); x0 = null; });
    M.addEventListener('pointercancel', () => { x0 = null; });
  }

  /* La puerta nueva sube y deja ver la siguiente, como una persiana */
  function fachada() {
    const V = $('#vent'), B = $('#fachadas'), alt = { hoy: 'La fachada con la puerta blanca, una obra real', madera: 'La fachada con una seccional de tono madera, hecha con IA', antracita: 'La fachada con una seccional gris antracita, hecha con IA' };
    async function pon(src, a) { const g = new Image(); g.src = src; g.alt = a; try { await g.decode(); } catch (e) {} const v = $$('img', V); V.prepend(g); v.forEach(x => x.classList.add('sube')); setTimeout(() => v.forEach(x => x.remove()), 720); }
    B.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.getAttribute('aria-pressed') === 'true') return; $$('button', B).forEach(x => x.setAttribute('aria-pressed', x === b)); pon(foto('fachada-' + b.dataset.f), alt[b.dataset.f]); });
    $('#foto').addEventListener('change', e => { const f = e.target.files[0]; $('#subir').textContent = f ? 'Foto elegida. Cambiarla' : 'Elegir foto'; if (!f) return; $$('button', B).forEach(x => x.setAttribute('aria-pressed', false)); pon(URL.createObjectURL(f), 'La foto que ha elegido'); $('#suya').textContent = 'Esta es su foto y va con la petición. En esta demostración no se genera la imagen con la puerta puesta.'; });
  }

  function flotantes() {
    const F = $('#flot'), z = new Set(), o = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? z.add(e.target) : z.delete(e.target)); ver(); }, { rootMargin: '-45% 0px -45% 0px' });
    const ver = () => F.classList.toggle('fuera', !$('[data-inicio]').hidden && [...z].some(e => e.id === 'inicio' || movil.matches));
    [$('#inicio'), $('#apertura'), $('.f'), $('.elige'), $('.pide')].forEach(e => o.observe(e)); document.addEventListener('motor:pagina', () => setTimeout(ver, 60)); addEventListener('hashchange', () => setTimeout(ver, 80));
  }

  function movimiento(sec) {
    gsap.registerPlugin(ScrollTrigger); const mv = movil.matches, st = (t, s, e, k) => ({ trigger: t, start: s, end: e, scrub: k === undefined ? .4 : k });
    if (matchMedia('(hover:hover) and (pointer:fine)').matches && window.Lenis) {
      const L = new Lenis({ lerp: .12 }); L.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => L.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
      const suelta = () => { L.stop(); requestAnimationFrame(() => { L.resize(); L.start(); }); }; addEventListener('hashchange', suelta);
    }
    const nubla = { opacity: 0, filter: 'blur(16px)' }, nitida = { opacity: 1, filter: 'blur(0px)' };
    // portada
    gsap.fromTo('.portada h1 .w', { ...nubla, y: 16 }, { ...nitida, y: 0, duration: .8, stagger: .07, ease: 'power3.out' });
    gsap.fromTo('.escena', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', delay: .15 });
    gsap.fromTo('.portada .txt', { opacity: 1, filter: 'blur(0px)', y: 0 }, { opacity: 0, filter: 'blur(10px)', y: -50, ease: 'none', scrollTrigger: st('.portada', '16% top', '48% top') });
    gsap.fromTo('.escena img', { scale: .95 }, { scale: 1.05, ease: 'none', scrollTrigger: st('.portada', 'top top', 'bottom 70%') });
    gsap.fromTo('.halo', { opacity: .4, scale: .8 }, { opacity: 1, scale: 1.12, ease: 'none', scrollTrigger: st('.portada', 'top top', 'bottom 80%') });
    // la apertura
    const T = $$('.titus h2'); T.forEach(h => { h.setAttribute('aria-label', h.textContent); h.innerHTML = '<span aria-hidden="true">' + h.textContent.split(' ').map(p => `<span class="w">${p}</span>`).join(' ') + '</span>'; });
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.abre', start: 'top top', end: 'bottom bottom', scrub: .25, onUpdate: s => sec((s.progress - .03) / .9) } });
    tl.fromTo('.barra i', { scaleX: .06 }, { scaleX: 1, duration: 1 }, 0)
      .to($$('.w', T[0]), { opacity: 0, filter: 'blur(16px)', stagger: .012, duration: .06 }, .3)
      .fromTo($$('.w', T[1]), nubla, { ...nitida, stagger: .014, duration: .08 }, .4);
    // titulares que salen del desenfoque
    $$('[data-dos]').forEach(h => { if (h.closest('.portada')) return; gsap.fromTo($$('.w', h), { ...nubla, y: 14 }, { ...nitida, y: 0, stagger: .1, ease: 'power1.out', scrollTrigger: st(h, 'top 94%', 'top 56%') }); });
    // tarjetas
    gsap.from('.t.gr', { y: 90, scale: .96, ease: 'none', scrollTrigger: st('.t.gr', 'top 100%', 'top 55%') });
    gsap.fromTo('.pint canvas', { xPercent: mv ? 8 : 16, yPercent: 10, rotation: 7 }, { xPercent: 0, yPercent: 0, rotation: 0, ease: 'none', scrollTrigger: st('.t.gr', 'top 90%', mv ? 'center 45%' : 'top 12%') });
    $$('.t.ch').forEach((t, i) => gsap.from(t, { y: 70 + i * 50, ease: 'none', scrollTrigger: st(t, 'top 105%', 'top 62%') }));
    $$('.cota path').forEach((p, i) => { const n = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: n + " " + (n + 12), strokeDashoffset: n + 6 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: st('.hueco', `top ${84 - i * 8}%`, `top ${56 - i * 8}%`) }); });
    const R = $('#rueda'); R.innerHTML = [9, 8, 7, 6, 5, 4, 3].map(n => `<span>${n}</span>`).join('');
    gsap.fromTo(R, { yPercent: 0 }, { yPercent: -100 * 6 / 7, ease: 'power2.out', scrollTrigger: st('.cif', 'top 92%', 'top 42%', .6) });
    // la pieza
    gsap.fromTo('.lupa img', { yPercent: -5 }, { yPercent: 7, ease: 'none', scrollTrigger: st('.lupa', 'top bottom', 'bottom top') });
    $$('.entra').forEach((e, i) => gsap.from(e, { opacity: 0, y: 26, ease: 'none', scrollTrigger: st(e, `top ${97 - (i % 3) * 3}%`, `top ${76 - (i % 3) * 3}%`) }));
    // obras y cierre
    gsap.from('.marco', { y: 80, ease: 'none', scrollTrigger: st('.pase', 'top 95%', 'top 45%') });
    gsap.from('.tipos a', { opacity: .15, x: 30, stagger: .1, ease: 'none', scrollTrigger: st('[data-inicio] .tipos', 'top 96%', 'top 58%') });
    gsap.from('.fin', { y: 70, scale: .97, ease: 'none', scrollTrigger: st('.fin', 'top 100%', 'top 45%') });
    gsap.fromTo('.h1', { xPercent: -22 }, { xPercent: 45, ease: 'none', scrollTrigger: st('.fin', 'top bottom', 'bottom top') });
    gsap.fromTo('.h2', { yPercent: 20 }, { yPercent: -18, ease: 'none', scrollTrigger: st('.fin', 'top bottom', 'bottom top') });
    gsap.fromTo('.llave', { rotation: -28, scale: .86 }, { rotation: 0, scale: 1, ease: 'none', scrollTrigger: st('.fin', 'top 90%', 'top top') });
    const re = () => ScrollTrigger.refresh(); document.fonts && document.fonts.ready.then(re); addEventListener('load', re);
    document.addEventListener('motor:pagina', () => setTimeout(re, 80)); addEventListener('hashchange', () => setTimeout(re, 120));
  }
})();
