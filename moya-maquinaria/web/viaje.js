/* El viaje: pila de hormas, trama, fábrica en cuatro pasos, sala real, rueda, tarjetas y servicio. Todo atado al bajar. */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const lim = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mez = (a, b, t) => a + (b - a) * t;
  const tr = (p, a, b) => lim((p - a) / (b - a)), su = t => t * t * (3 - 2 * t), sal = t => 1 - Math.pow(1 - t, 3);
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let vivo = false;

  function empezar() {
    if (reducido || !window.gsap || !window.ScrollTrigger || vivo) return;
    vivo = true; const html = document.documentElement; html.classList.add('vivo'); gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    if (matchMedia('(hover: hover) and (pointer: fine)').matches && window.Lenis) { const l = new Lenis({ lerp: .12 }); l.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    const viaje = $('#viaje'), esc = $('#escenario'), pila = $('#pila'), maq = $('#maqueta'), die = $('#dientes'), cab = $('#cab');
    const titular = $('#titular'), panel = $('#panel'), cifras = $('#cifras'), rueda = $('#maquinas'), trab = $('.trabajos'), salen = $('#salen'), lz = $('.rueda .lz'), restaura = $('#restauracion'), fila = $('#fila'), ultima = $('#ultima'), blanco = $('#blanco'), serv = $('#servicio'), cuadro = $('#cuadro'), bajar = $('#bajar'), flota = $('#flota');
    const pasos = $$('.paso'), dibujos = $$('.dibujo img'), rayas = $$('.rayitas i'), cartas = $$('#fila .carta'), piezas = [...fila.children], foto4 = ultima.querySelector('.c3 img');
    // Tramos, en puntos de recorrido
    const T = { sube: [0, 55], trama: [12, 120], barre: [96, 160], entra: [140, 175], pasos: [165, 520], sale: [520, 560], sala: [520, 615], marco: [600, 640], real: [625, 690], cifras: [690, 740], esquina: [775, 850], rueda: [790, 850], lista: [850, 985], noche: [985, 1030], fila: [1030, 1260], crece: [1235, 1290], fin: 1330 };
    let W, H, movil, PAN, dpr, largo, p = 0, sucio = true;
    // Anclas: las secciones viven dentro de la pantalla fija, así que su sitio se marca aparte
    const marcas = $('.marcas'); const ancla = (id, en) => { const s = document.getElementById(id); s.removeAttribute('id'); s.dataset.id = id; const i = document.createElement('i'); i.id = id; i.dataset.en = en; marcas.append(i); };
    ancla('maquinas', 872); ancla('restauracion', 1062); ancla('servicio', 1326);

    /* ---- Fotogramas de la maqueta: primero uno de cada ocho, luego se rellenan ---- */
    const N = 171, cua = new Array(N), sala = new Image(); let dir = '';
    function cargar() {
      const d = movil ? 'm' : 'd'; if (d === dir) return; dir = d; cua.fill(null); const orden = [], visto = new Set(), poco = navigator.connection && navigator.connection.saveData;
      for (const salto of poco ? [8, 4] : [8, 4, 2, 1]) for (let i = 0; i < N; i += salto) if (!visto.has(i)) { visto.add(i); orden.push(i); } if (!visto.has(N - 1)) orden.unshift(N - 1);
      let k = 0; const una = () => { if (k >= orden.length || dir !== d) return; const i = orden[k++], im = new Image(); im.decoding = 'async'; im.onload = () => { if (dir === d) cua[i] = im; sucio = true; una(); }; im.onerror = una; im.src = `web/maqueta/${d}/${String(i).padStart(3, '0')}.webp`; }; for (let j = 0; j < 6; j++) una();
      if (!sala.src) { sala.onload = () => { sucio = true; }; sala.src = 'web/fotos/sala.webp'; }
    }
    const cerca = i => { i = Math.round(lim(i, 0, N - 1)); for (let d = 0; d < N; d++) { if (cua[i - d]) return cua[i - d]; if (cua[i + d]) return cua[i + d]; } return null; };
    // fotograma según el recorrido: se para en cada máquina mientras se lee
    const TIEMPO = [[96, 0], [165, 12], [180, 16], [235, 31], [262, 44], [330, 65], [355, 78], [420, 99], [448, 113], [515, 134], [560, 148], [615, 170]];
    const fot = q => { for (let i = 0; i < TIEMPO.length - 1; i++) if (q <= TIEMPO[i + 1][0]) return mez(TIEMPO[i][1], TIEMPO[i + 1][1], tr(q, TIEMPO[i][0], TIEMPO[i + 1][0])); return N - 1; };
    const CORTES = [165, 249, 342, 434, 522];

    /* ---- Lienzos ---- */
    const cx = { pila: pila.getContext('2d'), maq: maq.getContext('2d', { alpha: true }), die: die.getContext('2d') };
    const ajusta = (c, w, h) => { const a = Math.round(w * dpr), b = Math.round(h * dpr); if (c.width !== a || c.height !== b) { c.width = a; c.height = b; } };

    /* ---- Pila de hormas ---- */
    const im = n => { const i = new Image(); i.onload = () => { sucio = true; }; i.src = `web/maqueta/${n}.webp`; return i; };
    const capas = { a: im('capa-a'), b: im('capa-b'), r: { a: im('capa-a-roja1'), b: im('capa-b-roja0') } }, horma = im('horma'), roja = im('horma-roja');
    let torre = [], cae = null, base = 0;
    for (let i = 0; i < 9; i++) torre.push({ t: i % 2 ? 'b' : 'a', r: i === 7 });
    const ALTO = .315 * .866 / 1.7;   // lo que sube cada tanda, en proporción al dibujo
    function soltar() { if (cae || p > 30) return; const u = torre[torre.length - 1]; cae = { t: u.t === 'a' ? 'b' : 'a', r: !torre.slice(-3).some(x => x.r) && Math.random() < .5, y: -1.25, d: 0 };
      gsap.to(cae, { y: 0, duration: .62, ease: 'bounce.out', onUpdate: () => { sucio = true; }, onComplete: () => { torre.push(cae); cae = null; const o = { v: 1 }; gsap.fromTo(o, { v: 0 }, { v: 1, duration: .38, ease: 'power2.inOut', onUpdate: () => { base = o.v; sucio = true; }, onComplete: () => { torre.shift(); base = 0; sucio = true; } }); } }); }
    function pintaPila() {
      const c = cx.pila; ajusta(pila, W, H); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); if (p > T.barre[1]) return;
      const z = su(tr(p, ...T.trama)), alto = titular.offsetHeight, S0 = movil ? Math.min(W * 1.12, (H - alto) * .98) : Math.min(W * .47, H * .92), S = mez(S0, S0 * .16, z);
      const x0 = W / 2, y0 = mez(alto + Math.max((H - alto) * .3, S0 * .3), H * .5, z);
      // la trama: un suelo entero de hormas que aparece al alejarse
      const at = su(tr(p, 34, 78));
      if (at > 0 && horma.complete && horma.naturalWidth) {
        const u = S / 1.7, w = u * 1.2, dx = 1.12, dy = .46, R = Math.ceil((W / (u * .707) + H / (u * .3536)) / 2 / dx) + 2, Rj = Math.ceil((W / (u * .707) + H / (u * .3536)) / 2 / dy) + 2; c.globalAlpha = at; const puntos = [];
        for (let i = -R; i <= R; i++) for (let j = -Rj; j <= Rj; j++) { const X = i * dx + (j & 1 ? dx / 2 : 0), Y = j * dy, sx = x0 + (X + Y) * .707 * u, sy = y0 + (X - Y) * .3536 * u; if (sx < -w || sx > W + w || sy < -w || sy > H + w) continue; puntos.push(sy, sx, i === 0 && j === 0 ? 1 : 0); }
        const idx = []; for (let k = 0; k < puntos.length; k += 3) idx.push(k); idx.sort((a, b) => puntos[a] - puntos[b]);
        for (const k of idx) c.drawImage(puntos[k + 2] ? roja : horma, puntos[k + 1] - w / 2, puntos[k] - w / 2, w, w); c.globalAlpha = 1;
      }
      const ap = 1 - su(tr(p, 48, 84));
      if (ap > 0) { c.globalAlpha = ap; const n = torre.length, paso = S * ALTO;
        const una = (q, y) => { const i = q.r ? capas.r[q.t] : capas[q.t]; if (i.complete && i.naturalWidth) c.drawImage(i, x0 - S / 2, y - S / 2, S, S); };
        torre.forEach((q, k) => una(q, y0 + (n - 1 - k + base) * paso)); if (cae) una(cae, y0 - paso + cae.y * S * .8); c.globalAlpha = 1; }
    }

    /* ---- Maqueta y sala real: mismo encuadre ---- */
    function caja(q) {
      const ancho = movil ? [0, 0, W, H - PAN] : [0, 0, W - PAN, H], m = movil ? 14 : W * .014;
      const entra = su(tr(q, ...T.entra)) - su(tr(q, ...T.sale)); let b = [0, 0, W, H].map((v, i) => mez(v, ancho[i], entra));
      const mar = [m, movil ? m : 0, W - 2 * m, H - m * (movil ? 2 : 1)]; b = b.map((v, i) => mez(v, mar[i], su(tr(q, ...T.marco))));
      const hc = cifras.offsetHeight, gr = movil ? [m, m, W - 2 * m, H - hc - m] : [W * .168, 0, W * .664, H - hc]; b = b.map((v, i) => mez(v, gr[i], su(tr(q, ...T.cifras))));
      const es = movil ? [m, m, W * .3, H * .2] : [0, 0, W * .1, H * .12]; return b.map((v, i) => mez(v, es[i], su(tr(q, ...T.esquina))));
    }
    const cubre = (c, i, sx, sw, sh, b) => { const e = Math.max(b[2] / sw, b[3] / sh), w = b[2] / e, h = b[3] / e; c.drawImage(i, sx + (sw - w) / 2, (sh - h) / 2, w, h, b[0], b[1], b[2], b[3]); };
    function pintaMaq() {
      const c = cx.maq; ajusta(maq, W, H); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      const ver = p > T.barre[0] && p < T.esquina[1] + 4; maq.style.visibility = ver ? 'visible' : 'hidden'; if (!ver) return;
      const b = caja(p), s = su(tr(p, ...T.barre)); c.save();
      if (s < 1) { const a = s * (W + H * 1.9) * 1.04; c.beginPath(); c.moveTo(0, 0); c.lineTo(a, 0); c.lineTo(0, a / 1.9); c.closePath(); c.clip(); }
      if (p > T.marco[0]) { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); }
      const f = cerca(fot(p)); if (f) cubre(c, f, 0, f.naturalWidth, f.naturalHeight, b); else { c.fillStyle = '#F3EFEC'; c.fillRect(...b); }
      const r = su(tr(p, ...T.real));
      if (r > 0 && sala.naturalWidth) { const y = b[1] + b[3] * (1 - r); c.save(); c.beginPath(); c.rect(b[0], y, b[2], b[3] * r + 1); c.clip(); const w = movil ? sala.naturalHeight * .75 : sala.naturalWidth; cubre(c, sala, (sala.naturalWidth - w) / 2, w, sala.naturalHeight, b); c.restore(); if (r < 1) { c.fillStyle = '#ED1D25'; c.fillRect(b[0], y - 1.5, b[2], 3); } }
      c.restore();
      if (s > 0 && s < 1) { const a = s * (W + H * 1.9) * 1.04; c.strokeStyle = '#fff'; c.lineWidth = 7; c.beginPath(); c.moveTo(a, 0); c.lineTo(0, a / 1.9); c.stroke(); }
    }

    /* ---- La rueda dentada, en puntos ---- */
    const D = 14, puntos = []; let giro = 0, meta = 0, luz = 0, elegido = 0;
    for (let r = .44; r <= 1.001; r += .0135) { const n = Math.round(2 * Math.PI * r / .0142); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, d = a / (2 * Math.PI) * D, k = Math.round(d), l = Math.abs(d - k); if (r > .86 && l > mez(.27, .2, (r - .86) / .14)) continue; if (r > .7 && r < .722) continue; puntos.push([Math.cos(a) * r, Math.sin(a) * r, r > .86 ? (k % D) : -1, r]); } }
    for (let r = .05; r <= .3; r += .0135) { const n = Math.round(2 * Math.PI * r / .0142); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; if (r < .11) continue; puntos.push([Math.cos(a) * r, Math.sin(a) * r, -1, r]); } }
    document.addEventListener('rueda', e => { elegido = e.detail; meta = -(e.detail * 2) * 2 * Math.PI / D; luz = 0; sucio = true; });
    if (window.CATALOGO && CATALOGO.listo) CATALOGO.elegir(0);
    function pintaRueda(noche) {
      const c = cx.die, lw = die.clientWidth, lh = die.clientHeight; ajusta(die, lw, lh); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, lw, lh);
      const R = mez(movil ? lw * .8 : Math.max(lw * .56, lh * .74), W * .74, noche), X = mez(lw / 2, W / 2, noche), Y = mez(movil ? lh * .16 + R * .74 : lh * .17 + R * .74, H * .2 + R * .74, noche), g = giro - Math.PI / 2 + (p - T.lista[0]) * .0011 * (noche ? 1 : 0), co = Math.cos(g), si = Math.sin(g), inc = .8, sen = .6, t = Math.max(1.5, R * .0046) * (movil ? .92 : 1);
      for (const [x, y, k, r] of puntos) { const a = x * co - y * si, b = x * si + y * co, per = 1 / (1 - b * sen * .3), sx = X + a * R * per, sy = Y + b * R * inc * per; if (sx < -4 || sx > lw + 4 || sy < -4 || sy > lh + 4) continue;
        const on = k === elegido * 2, tam = t * per * (on ? 1 + luz * .55 : 1); c.fillStyle = on ? (noche > .5 ? 'rgba(237,29,37,.5)' : '#ED1D25') : noche > .5 ? 'rgba(160,168,168,.34)' : (r > .86 ? '#B79F98' : r > .72 ? '#C9B6B0' : '#D8C9C4'); c.fillRect(sx - tam / 2, sy - tam / 2, tam, tam); }
      if (noche < .5 && luz > .02) { const s0 = salen.offsetTop, y0 = Y - R * inc * .86 / (1 + .86 * sen * .3); c.strokeStyle = '#ED1D25'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, y0); c.lineTo(X, mez(y0, s0, luz)); c.stroke(); c.fillStyle = '#ED1D25'; c.beginPath(); c.arc(X, y0, 5, 0, 7); c.fill(); }
    }

    /* ---- Reparto de la pantalla ---- */
    let xs = [], total = 0, meta7 = null, foto0 = null;
    function medir() {
      W = esc.clientWidth; H = esc.clientHeight; const antes = movil; movil = W <= 860; dpr = Math.min(devicePixelRatio || 1, movil ? 2 : 1.75); PAN = movil ? (H < 560 ? 208 : 222) : Math.max(300, W * .26);
      html.style.setProperty('--pan', PAN + 'px'); html.style.setProperty('--cx', movil ? '14px' : W * .168 + 'px'); largo = T.fin; const k = movil ? .62 : .8; viaje.style.setProperty('--largo', largo * k);
      $$('.marcas i').forEach(i => { i.style.top = (viaje.offsetHeight - H) * i.dataset.en / T.fin + 'px'; }); if (antes !== movil) cargar();
      fila.style.transform = 'none'; piezas.forEach(e => { e.style.transform = 'none'; }); const o = fila.getBoundingClientRect().left; xs = piezas.map(e => { const r = e.getBoundingClientRect(); return [r.left - o, r.width]; }); total = fila.scrollWidth;
      cuadro.style.transform = 'none'; const e = esc.getBoundingClientRect(), r = cuadro.getBoundingClientRect(); meta7 = [r.left - e.left, r.top - e.top, r.width, r.height]; const u = ultima.getBoundingClientRect(), v = foto4.getBoundingClientRect(); const alto = Math.min(v.height, v.width * 2 / 3); foto0 = [v.left - u.left, v.top - u.top + (v.height - alto) / 2, alto * 1.5, alto, u.width, u.height, u.top - e.top]; sucio = true;
    }
    let pasoVa = -2, oscura = null; const visible = (e, v) => { e.style.visibility = v ? 'visible' : 'hidden'; };
    function pintar() {
      const q = p;
      titular.style.transform = `translateY(${-su(tr(q, ...T.sube)) * 105}%)`; visible(titular, q < T.sube[1]); bajar.style.opacity = 1 - tr(q, 4, 26); visible(bajar, q < 26); visible(pila, q < T.barre[1]);
      if (q <= T.barre[1] + 4) pintaPila(); pintaMaq();
      // panel de los cuatro pasos
      const e = su(tr(q, ...T.entra)) - su(tr(q, ...T.sale)); visible(panel, e > 0); panel.style.transform = movil ? `translateY(${(1 - e) * 102}%)` : `translateX(${(1 - e) * 102}%)`;
      let n = -1; for (let i = 0; i < 4; i++) if (q >= CORTES[i] - (i ? 0 : 20)) n = i; if (e <= 0) n = -1;
      if (n !== pasoVa) { pasoVa = n; pasos.forEach((s, i) => s.classList.toggle('va', i === n)); dibujos.forEach((s, i) => s.classList.toggle('va', i === n)); }
      rayas.forEach((r, i) => r.style.setProperty('--v', tr(q, CORTES[i], CORTES[i + 1]).toFixed(3)));
      // cifras
      const cf = su(tr(q, ...T.cifras)), fu = tr(q, T.esquina[0] + 20, T.esquina[0] + 60); visible(cifras, cf > 0 && fu < 1); cifras.style.opacity = cf * (1 - fu); cifras.style.transform = `translateY(${(1 - cf) * 60}px)`;
      const cu = sal(tr(q, T.cifras[0] + 8, T.cifras[1] + 14)); $$('[data-cuenta]').forEach(s => { s.textContent = Math.round((+s.dataset.fin || 0) * cu); });
      // rueda y lista
      const ru = su(tr(q, ...T.rueda)), no = su(tr(q, ...T.noche)), cr = su(tr(q, ...T.crece)); visible(rueda, ru > 0 && cr < 1);
      if (ru > 0 && cr < 1) {
        lz.style.transform = `translateX(${(1 - ru) * 100}%)`; const cl = [243, 239, 236], os = [24, 30, 30]; esc.style.background = ''; rueda.style.background = no > 0 ? `rgb(${cl.map((v, i) => Math.round(mez(v, os[i], no))).join()})` : ''; lz.style.background = no > 0 ? 'none' : '#F3EFEC';
        trab.style.transform = movil ? `translateY(${(1 - su(tr(q, T.rueda[0] + 25, T.rueda[1] + 8)) + su(tr(q, T.noche[0], T.noche[0] + 22))) * 104}%)` : `translateX(${(1 - su(tr(q, T.rueda[0] + 25, T.rueda[1] + 8)) + su(tr(q, T.noche[0], T.noche[0] + 22))) * 104}%)`; trab.style.visibility = no >= 1 ? 'hidden' : '';
        const sv = su(tr(q, T.rueda[1] - 8, T.rueda[1] + 14)) * (1 - tr(q, T.noche[0], T.noche[0] + 22)); salen.style.opacity = sv; salen.style.transform = `translateY(${(1 - sv) * 30}px)`; salen.style.visibility = sv > 0 ? '' : 'hidden';
        if (window.CATALOGO && CATALOGO.elegir && !CATALOGO.tocada) CATALOGO.elegir(Math.min(6, Math.floor(tr(q, T.lista[0] + 6, T.lista[1]) * 7))); if (q < T.rueda[0] + 2 || q > T.noche[1]) CATALOGO.tocada = false;
        lz.style.position = no > 0 && !movil ? 'absolute' : ''; lz.style.inset = no > 0 && !movil ? '0' : ''; if (no > 0 && movil) { lz.style.position = 'absolute'; lz.style.inset = '0'; } pintaRueda(no);
      }
      // tarjetas
      const fi = tr(q, ...T.fila); visible(restaura, q > T.noche[0] + 24 && cr < 1); piezas.forEach(x => { x.style.pointerEvents = q > T.noche[0] + 24 && cr < 1 ? '' : 'none'; });
      if (q > T.noche[0]) { const x0 = mez(W * 1.02, movil ? W * .09 : W * .06, su(tr(q, T.noche[0] + 24, T.fila[0]))), xf = W / 2 - xs[7][0] - xs[7][1] / 2, x = mez(x0, xf, fi); fila.style.transform = `translateX(${x}px)`;
        piezas.forEach((el, i) => { const m = lim((x + xs[i][0] + xs[i][1] / 2 - W / 2) / (W * .62), -1.4, 1.4); el.style.transform = i === 0 ? '' : `rotateY(${-m * 17}deg) translateY(${Math.sin(i * 1.9) * 9 * (i === 7 ? 1 - fi : 1)}px)`; });
        // la última crece hasta llenar la pantalla y su foto pasa al tramo siguiente
        if (cr > 0) { const ux = W / 2 - foto0[4] / 2, uy = foto0[6], a = [ux, uy, foto0[4], foto0[5]], b = [0, 0, W, H].map((v, i) => mez(a[i], v, cr)); blanco.style.transform = `translate(${b[0]}px,${b[1]}px) scale(${b[2] / W},${b[3] / H})`;
          const f = [ux + foto0[0], uy + foto0[1], foto0[2], foto0[3]], v = f.map((z, i) => mez(z, meta7[i], cr)); cuadro.style.transformOrigin = '0 0'; cuadro.style.transform = `translate(${v[0] - meta7[0]}px,${v[1] - meta7[1]}px) scale(${v[2] / meta7[2]})`; } }
      visible(blanco, cr > 0); visible(serv, cr > 0); const te = su(tr(q, T.crece[1] - 12, T.crece[1] + 18)); [$('#cambia'), $('#antes'), $('#despues')].forEach(s => { s.style.opacity = cr > 0 && te < 1 ? te : ''; }); serv.querySelector('.centro').style.borderColor = te > .5 ? '' : 'transparent'; html.style.setProperty('--carton', su(tr(q, T.crece[0] + 34, T.crece[1])));
      const os2 = no > .5 && cr < .9; if (os2 !== oscura) { oscura = os2; cab.classList.toggle('osc', os2); }
      flota.classList.toggle('quita', q < T.fin - 4 && !document.querySelector('[data-inicio]').hidden);
    }
    const estado = { p: 0 }; medir();
    const recorre = gsap.to(estado, { p: T.fin, ease: 'none', scrollTrigger: { trigger: viaje, start: () => 'top ' + cab.offsetHeight, end: 'bottom bottom', scrub: movil ? .25 : .4, invalidateOnRefresh: true }, onUpdate: () => { p = estado.p; sucio = true; } });
    // Si se salta arriba de golpe, la portada está ya puesta
    addEventListener('scroll', () => { if (scrollY > 2 || p < 60 || !viaje.offsetHeight) return; ScrollTrigger.update(); const t = recorre.scrollTrigger.getTween(); if (t) t.progress(1); p = estado.p; pintar(); }, { passive: true });
    // Nada de animar cuando se está viendo una ficha
    gsap.ticker.add(() => { const d = meta - giro; if (Math.abs(d) > .002) { giro += d * .11; sucio = sucio || p > T.rueda[0]; } if (luz < 1 && p > T.rueda[1] - 10) { luz = Math.min(1, luz + .06); sucio = true; } if (!sucio || !viaje.offsetHeight) return; sucio = false; pintar(); });
    let an = innerWidth, al = innerHeight, rt; addEventListener('resize', () => { if (innerWidth === an && Math.abs(innerHeight - al) < 130 && W <= 860) return; an = innerWidth; al = innerHeight; clearTimeout(rt); rt = setTimeout(() => { medir(); ScrollTrigger.refresh(); }, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { medir(); ScrollTrigger.refresh(); });
    addEventListener('load', () => { medir(); ScrollTrigger.refresh(); });
    pila.addEventListener('click', soltar); bajar.addEventListener('click', () => scrollTo({ top: (viaje.offsetHeight - H) * 205 / T.fin, behavior: 'smooth' })); setTimeout(() => { if (p < 5) soltar(); }, 700);
    window.VIAJE = { ir: q => scrollTo({ top: (viaje.offsetHeight - H) * q / T.fin + 1, behavior: 'instant' }), T, get p() { return p; } };
    // Contacto y pie: el pie sube por encima y lo de detrás se apaga
    gsap.to('#sombra', { opacity: .5, ease: 'none', scrollTrigger: { trigger: '#pie', start: 'top bottom', end: 'top 25%', scrub: true } });
    gsap.fromTo('.pie .dib img', { xPercent: 0, y: 70 }, { y: 0, ease: 'none', scrollTrigger: { trigger: '.pie .dib', start: 'top bottom', end: 'bottom bottom', scrub: .3 } });
    const quita = new IntersectionObserver(l => { flota.classList.toggle('quita', l[0].isIntersecting && !movil ? false : l[0].isIntersecting); }, { rootMargin: '-40% 0px -20% 0px' }); quita.observe($('#contacto form'));
    addEventListener('hashchange', () => setTimeout(() => { if (viaje.offsetHeight) { medir(); ScrollTrigger.refresh(); } else { cab.classList.remove('osc'); oscura = null; flota.classList.remove('quita'); } avanza(); }, 60));
    document.addEventListener('motor:pagina', () => { cab.classList.remove('osc'); oscura = null; flota.classList.remove('quita'); });
  }
  // Lo que se ha bajado, en rojo, en la casilla rayada
  const barra = document.getElementById('avance'), avanza = () => { const t = document.documentElement.scrollHeight - innerHeight; barra.style.transform = `scaleX(${t > 0 ? lim(scrollY / t) : 0})`; };
  addEventListener('scroll', avanza, { passive: true }); avanza();
  // En el móvil el botón flotante no pisa las flechas del último tramo
  const flot = document.getElementById('flota'), tapa = () => { const v = document.getElementById('viaje'), r = v.getBoundingClientRect(); flot.classList.toggle('tapa', innerWidth <= 860 && r.height > 0 && r.bottom > innerHeight - 90); };
  addEventListener('scroll', tapa, { passive: true }); addEventListener('hashchange', () => setTimeout(tapa, 80)); addEventListener('load', tapa); document.addEventListener('motor:pagina', () => setTimeout(tapa, 80)); setTimeout(tapa, 300);
  document.addEventListener('catalogo:listo', empezar);
})();
