/* Lo propio de esta web: palabra que rueda, tramos al bajar, vivienda en 3D, simulación, presupuesto por pasos y puntos del pie. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], H = document.documentElement;
  const SOLA = H.classList.contains('sin-scroll') || window.SIN_SCROLL;
  document.addEventListener('motor:listo', () => {
    const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches || MOTOR.reducido;
    if (SOLA) H.classList.add('sin-scroll'); if (quieto) H.classList.add('quieto');
    const movil = matchMedia('(max-width:900px)'), lim = (v, a, b) => Math.max(a, Math.min(b, v));
    const conScroll = !quieto && !SOLA && window.gsap && window.ScrollTrigger;

    /* cabecera: vuelve al subir */
    const cab = $('#cab'); let ult = scrollY;
    const interior = () => H.classList.toggle('interior', $('[data-inicio]').hidden);
    const cabecera = () => { const y = scrollY, alto = H.classList.contains('interior') ? 90 : innerHeight * .9;
      if (y > alto) { if (!cab.classList.contains('fija')) { cab.classList.add('fija'); cab.offsetWidth; } const fijo = ['.serv', '.banos'].some(q => { const r = $(q).getBoundingClientRect(); return r.height && r.top < 70 && r.bottom > innerHeight * .5; }); if (fijo) cab.classList.remove('ver'); else if (y < ult - 6) cab.classList.add('ver'); else if (y > ult + 6) cab.classList.remove('ver'); } else cab.classList.remove('fija', 'ver'); ult = y; };
    addEventListener('scroll', cabecera, { passive: true });
    const revisa = () => { interior(); cab.classList.remove('fija', 'ver'); ult = scrollY; if (conScroll) ScrollTrigger.refresh(); $$('.serv-nota').forEach(n => { const i = $('img', n.parentElement); n.hidden = !(i && /serv-/.test(i.src)); }); };
    document.addEventListener('motor:pagina', revisa); addEventListener('hashchange', () => setTimeout(revisa, 30)); interior(); setTimeout(revisa, 60);
    const cm = $('[data-menu-cerrar]'); cm && cm.addEventListener('click', () => $('[data-menu-abrir]').click());

    /* portada: la última palabra rueda */
    const pal = $$('.rueda i'); let k = 0;
    if (!quieto) setInterval(() => { if (document.hidden || scrollY > innerHeight) return; const a = pal[k]; k = (k + 1) % pal.length; const b = pal[k];
      b.style.transition = 'none'; b.classList.remove('sale'); b.offsetWidth; b.style.transition = ''; a.classList.remove('on'); a.classList.add('sale'); b.classList.add('on'); }, 2600);

    /* la vivienda: 67 imágenes de un dibujo en 3D hecho para esta web */
    const ET = [['Albañilería, escayola y yeso', [['albanileria', 'Albañilería'], ['escayola-y-yeso', 'Escayola y yeso']]], ['Fontanería', [['fontaneria', 'Ver fontanería']]], ['Electricidad y aire acondicionado', [['electricidad', 'Electricidad'], ['aire-acondicionado', 'Aire acondicionado']]],
      ['Aluminio y carpintería metálica', [['aluminio-y-cerrajeria', 'Aluminio y cerrajería'], ['carpinteria-metalica', 'Carpintería metálica']]], ['Tarima, parquet y pintura', [['tarima-flotante-y-parquet', 'Tarima y parquet'], ['pintura', 'Pintura']]], ['Madera, mármol, granito y cuarzo', [['carpinteria-de-madera', 'Carpintería de madera'], ['marmol-granito-y-cuarzo', 'Mármol, granito y cuarzo']]], ['Cocinas y baños', [['cocinas', 'Cocinas'], ['banos', 'Baños']]]];
    const P = $('#pasos'), hay = id => MOTOR.fichas('servicios').some(s => s.id === id);
    P.innerHTML = ET.map((e, i) => '<li><button type="button"><b>' + (i + 1) + '</b><span>' + e[0] + '</span></button><div class="enl">' + e[1].filter(x => hay(x[0])).map(x => '<a href="#/servicios/' + x[0] + '">' + x[1] + '</a>').join('') + '</div></li>').join('');
    const li = $$('li', P), cv = $('#casa'), cx = cv.getContext('2d'), sec = $('.serv'), N = 67, im = []; let act = 0, f = 0, meta = 0, vivo = 0, pedidas = 0, pint = -1;
    const marca = e => { if (e === act) return; act = e; li.forEach((l, i) => { l.classList.toggle('on', i === e - 1); $('button', l).setAttribute('aria-current', i === e - 1 ? 'step' : 'false'); }); $('#num').textContent = e + ' de 7'; $$('.clave').forEach(c => c.classList.toggle('on', +c.dataset.c === e)); };
    const lista = n => { for (let d = 0; d < N; d++) { const a = im[n - d], b = im[n + d]; if (a && a.ok) return a; if (b && b.ok) return b; } };
    const pinta = () => { const n = lim(Math.round(f), 0, N - 1), i = lista(n); if (!i || pint === i) return; pint = i; cx.drawImage(i, 0, 0, cv.width, cv.height); H.classList.add('con-dibujo'); };
    const paso = () => { vivo = 0; const d = meta - f; f += Math.abs(d) < .25 ? d : lim(d * .16, -1.6, 1.6); pinta(); if (f !== meta) vivo = requestAnimationFrame(paso); };
    const ir = m => { meta = m; if (quieto) { f = m; pinta(); } else if (!vivo) vivo = requestAnimationFrame(paso); };
    const pide = () => { if (pedidas) return; pedidas = 1; const dir = 'web/vivienda/' + (movil.matches ? 'm' : 'g') + '/'; if (movil.matches) { cv.width = 600; cv.height = 516; }
      const orden = [...Array(N).keys()].sort((a, b) => (a % 9 ? a % 3 ? 2 : 1 : 0) - (b % 9 ? b % 3 ? 2 : 1 : 0) || a - b);
      orden.forEach(n => { const i = new Image(); i.onload = () => { i.ok = 1; pint = -1; pinta(); }; i.src = dir + String(n).padStart(2, '0') + '.webp'; im[n] = i; }); };
    new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { pide(); o.disconnect(); } }, { rootMargin: '1400px 0px' }).observe(sec);
    let tira = null;
    const aEtapa = e => { marca(e); ir(Math.min(e * 9, N - 1)); };
    li.forEach((l, i) => $('button', l).addEventListener('click', () => { clearTimeout(tira); if (conScroll && !movil.matches) { const p = $('.serv .pista'), t = p.getBoundingClientRect().top + scrollY, r = p.offsetHeight - innerHeight; const y = t + r * avance(i + 1); window.LENIS ? LENIS.scrollTo(y, { duration: .9 }) : scrollTo({ top: y, behavior: 'smooth' }); } else { aEtapa(i + 1); if (movil.matches && !SOLA) { const y = l.getBoundingClientRect().top + scrollY - innerHeight * .47; scrollTo({ top: y, behavior: quieto ? 'auto' : 'smooth' }); } } }));
    const avance = e => .04 + (e - .35) / 7 * .96; /* centro de cada etapa dentro del tramo */
    marca(7); act = 7; f = meta = 66;
    if (movil.matches || !conScroll) {
      const enMovil = () => { if (!movil.matches) return; const b = sec.getBoundingClientRect(); if (b.top > innerHeight * .6 || b.bottom < 0) return; const linea = innerHeight * .66; let e = 1; li.forEach((l, i) => { if (l.getBoundingClientRect().top < linea) e = i + 1; }); if (e !== act) aEtapa(e); };
      if (movil.matches && !SOLA) { addEventListener('scroll', enMovil, { passive: true }); f = meta = 0; enMovil(); }
      else if (!quieto) new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); f = 0; let n = 1; aEtapa(1); const s = () => { if (++n > 7) return; aEtapa(n); tira = setTimeout(s, 950); }; tira = setTimeout(s, 950); }, { threshold: .45 }).observe($('.der'));
    }

    /* tramos atados al bajar */
    const partir = el => { const t = el.textContent.trim(); el.setAttribute('aria-label', t); if (el.tagName === 'P') el.setAttribute('role', 'text'); el.innerHTML = t.split(/\s+/).map(w => '<span class="w" aria-hidden="true">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>').join(' '); return $$('.w', el); };
    if (conScroll) {
      gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
      if (window.Lenis && matchMedia('(hover:hover) and (pointer:fine)').matches) { const L = window.LENIS = new Lenis({ lerp: .12 }); L.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => L.raf(t * 1000)); gsap.ticker.lagSmoothing(0); H.style.scrollBehavior = 'auto'; }
      const w = partir($('.frase .f1')), pf = $('.frase .pista');
      gsap.timeline({ scrollTrigger: { trigger: pf, start: 'top 55%', end: 'bottom bottom', scrub: .4 } })
        .fromTo(w, { opacity: .2 }, { opacity: 1, stagger: .12, duration: .3, ease: 'none' })
        .from('.frase .remate', { opacity: 0, yPercent: 30, duration: .5, ease: 'none' }, '>-.05').from('.frase .btn', { opacity: 0, y: 18, duration: .4, ease: 'none' }, '>-.1').to({}, { duration: .3 });
      gsap.fromTo('.frase .bandas', { scale: 1.12 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: pf, start: 'top bottom', end: 'bottom bottom', scrub: true } });
      const mm = gsap.matchMedia();
      mm.add('(min-width:901px)', () => {
        $$('#trabajos .obra').forEach((o, i) => gsap.from(o, { y: i % 2 ? 110 : 50, ease: 'none', scrollTrigger: { trigger: o, start: 'top bottom', end: 'top 55%', scrub: .5 } }));
        const fi = $('.fila'), dist = () => fi.scrollWidth - innerWidth;
        gsap.fromTo(fi, { x: () => innerWidth * .34 }, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.banos .pista', start: 'top 35%', end: 'bottom bottom', scrub: .5, invalidateOnRefresh: true } });
        $$('.tar').forEach((t, i) => { const g = parseFloat(t.style.getPropertyValue('--g')); gsap.fromTo(t, { rotation: g * 2.1, y: i % 2 ? 26 : -8 }, { rotation: -g * .7, y: i % 2 ? -8 : 20, ease: 'none', scrollTrigger: { trigger: '.banos .pista', start: 'top 35%', end: 'bottom bottom', scrub: .8 } }); });
        ScrollTrigger.create({ trigger: '.serv .pista', start: 'top top', end: 'bottom bottom', onUpdate: s => { const e = lim((s.progress - .04) / .96 * 7 + .35, 0, 7); marca(lim(Math.round(e), 1, 7)); meta = lim(e * 9, 0, 66); if (!vivo) vivo = requestAnimationFrame(paso); } });
        f = meta = 0; marca(1); pinta();
      });
      gsap.fromTo('.expo .foto', { '--curva': '8px' }, { '--curva': () => (movil.matches ? 90 : Math.min(240, innerWidth * .15)) + 'px', ease: 'none', scrollTrigger: { trigger: '.expo .foto', start: 'top 70%', end: 'top top', scrub: .3 } });
      document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh()); addEventListener('load', () => ScrollTrigger.refresh());
    }

    /* simulación: ejemplos ya hechos */
    const AC = { cocina: [['1', 'Tono madera y blanco veteado'], ['2', 'Blanco con encimera negra']], bano: [['1', 'Blanco y tono madera'], ['2', 'Ducha en gris']] }, ve = $('#ve'), co = $('[data-comparar]', ve), des = $('#sim-d'), ant = $('img', co), ac = $('#acabados'); let est = 'cocina', acb = '1';
    const cambia = async (img, src, alt) => { const n = new Image(); n.src = src; try { await n.decode(); } catch (e) { } img.src = src; img.alt = alt; };
    const nom = () => (est === 'cocina' ? 'Cocina' : 'Baño') + ', ' + AC[est].find(x => x[0] === acb)[1].toLowerCase();
    const verSim = () => { const q = est === 'cocina' ? 'cocina antigua' : 'baño antiguo'; cambia(ant, 'web/ia/' + est + '-antes.webp', 'Ejemplo de ' + q + ' antes de la reforma, hecho con IA'); cambia(des, 'web/ia/' + est + '-' + acb + '.webp', 'Ejemplo hecho con IA: ' + nom()); };
    const ponAc = () => { acb = '1'; ac.innerHTML = AC[est].map((x, i) => '<label><input type="radio" name="sim-a" value="' + x[0] + '"' + (i ? '' : ' checked') + '><span>' + x[1] + '</span></label>').join(''); };
    ponAc(); document.addEventListener('change', e => { if (e.target.name === 'sim-e') { est = e.target.value; ponAc(); verSim(); } if (e.target.name === 'sim-a') { acb = e.target.value; verSim(); } });
    const asa = $('.asa', ve), sig = () => asa.style.setProperty('--corte', getComputedStyle(co).getPropertyValue('--corte')); new MutationObserver(sig).observe(co, { attributes: true }); sig();
    const fo = $('#pres-f'), ff = fo.elements.foto, verFoto = () => { const a = ff.files[0], v = $('#foto-v'); v.hidden = !a; if (a) { v.src = URL.createObjectURL(a); $('#foto-t').textContent = 'Cambiar la foto'; $('#foto-s').textContent = 'Foto añadida a la petición.'; } };
    ff.addEventListener('change', verFoto);
    $('#sube').addEventListener('change', e => { const a = e.target.files[0]; if (!a) return; const m = $('.sube .mini'); m.src = URL.createObjectURL(a); m.hidden = false; $('#sube-l').textContent = 'Cambiar la foto'; $('#sim-ir').hidden = false; $('#sim-nota').textContent = 'Foto adjunta. En esta maqueta no se genera la simulación: se envía con la petición de presupuesto.'; try { const d = new DataTransfer(); d.items.add(a); ff.files = d.files; verFoto(); } catch (x) { } });
    $('#sim-ir').addEventListener('click', () => { const r = $$('[name=asunto]', fo).find(x => x.value === (est === 'cocina' ? 'Cocina' : 'Baño')); if (r) r.checked = true; fo.elements.acabado.value = nom(); pon(1); });

    /* presupuesto en cuatro pasos */
    const ps = $$('.paso', fo), at = $('#atras'), si = $('#sigue'), en = $('#envia'); let q = 0;
    const pon = (n, foco) => { q = lim(n, 0, 3); ps.forEach((p, i) => p.hidden = i !== q); at.hidden = !q; si.hidden = q === 3; en.hidden = q !== 3; $('#av-t').textContent = 'Paso ' + (q + 1) + ' de 4'; $('.av i').style.width = (q + 1) * 25 + '%'; if (foco) { const x = $('input,textarea', ps[q]); x && x.focus({ preventScroll: true }); } };
    at.addEventListener('click', () => pon(q - 1, 1)); si.addEventListener('click', () => pon(q + 1, 1));
    fo.addEventListener('keydown', e => { if (e.key === 'Enter' && q < 3 && e.target.tagName === 'INPUT') { e.preventDefault(); pon(q + 1, 1); } });
    fo.addEventListener('submit', () => { if (q !== 3) pon(3); }, true); pon(0);
    /* al pedir presupuesto desde una ficha, el tipo de obra ya va puesto */
    document.addEventListener('click', e => { const a = e.target.closest('.pag a[href="#presupuesto"]'); if (!a) return; const h = $('.pag h1').textContent, v = /cocina/i.test(h) ? 'Cocina' : /baño/i.test(h) ? 'Baño' : /integral/i.test(h) ? 'Vivienda completa' : 'Otro trabajo'; const r = $$('[name=asunto]', fo).find(x => x.value === v); if (r) r.checked = true; if (!fo.elements.mensaje.value) fo.elements.mensaje.value = 'Me interesa: ' + h; });

    /* pie: el logo en puntos */
    const pc = $('#puntos'), px = pc.getContext('2d'), F = window.PUNTOS || [], nx = (F[0] || '').length, ny = F.length, C = { O: '#F09833', V: '#99BF11', N: '#FFFFFF', G: '#8F8D91' }, pts = [];
    F.forEach((l, y) => [...l].forEach((c, x) => C[c] && pts.push([x, y, C[c], (x / nx) * .75 + ((x * 7919 + y * 104729) % 97) / 97 * .25])));
    const dib = t => { const W = pc.width = Math.min(2400, pc.clientWidth * Math.min(2, devicePixelRatio || 1)) || 1500, p = W / nx; pc.height = Math.ceil(p * ny); for (const [x, y, c, r] of pts) { const a = lim((t - r) * 5, 0, 1); if (!a) continue; px.globalAlpha = a; px.fillStyle = c; px.beginPath(); px.arc((x + .5) * p, (y + .5) * p, p * .36 * (.4 + .6 * a), 0, 7); px.fill(); } };
    if (quieto) dib(1.3); else new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); const t0 = performance.now(), s = t => { const v = Math.min(1.25, (t - t0) / 1500); dib(v); if (v < 1.25) requestAnimationFrame(s); }; requestAnimationFrame(s); }, { threshold: .2 }).observe(pc);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => dib(1.3), 200); });
  });
})();
