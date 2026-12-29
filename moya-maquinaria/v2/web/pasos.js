/* Versión 2: animaciones cortas que van solas o se mueven con botones y con el dedo. Nada depende de bajar la página. */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, lim = (v, a, b) => Math.max(a, Math.min(b, v)), su = t => t * t * (3 - 2 * t);
  const alVer = (e, f, m = .35) => { const o = new IntersectionObserver(l => l.forEach(x => f(x.isIntersecting)), { threshold: m }); o.observe(e); };

  /* ---- La fábrica: cada paso es una escena de dos segundos y medio ---- */
  const escena = $('#escena'), lienzo = $('#maqueta'), c = lienzo.getContext('2d'), pest = $$('.pest button'), hojas = $$('.paso'), para = $('#p-para');
  const TRAMO = [[0, 28], [29, 62], [63, 97], [98, 132]], DURA = 2600, LEE = 5200, fotos = {};
  let paso = 0, desde = 0, solo = !quieto, viendo = false, ultima = null, antes = null, dir = '', pedido = 0;
  const cual = i => `web/maqueta/${dir}/${String(i).padStart(3, '0')}.webp`;
  const trae = i => { const k = dir + i; if (!fotos[k]) { const m = new Image(); m.decoding = 'async'; m.src = cual(i); fotos[k] = m; } return fotos[k]; };
  const lista = m => m && m.complete && m.naturalWidth;
  const carga = p => { for (let i = TRAMO[p][0]; i <= TRAMO[p][1]; i++) trae(i); };
  const cargado = p => { let n = 0; for (let i = TRAMO[p][0]; i <= TRAMO[p][1]; i++) if (lista(fotos[dir + i])) n++; return n / (TRAMO[p][1] - TRAMO[p][0] + 1); };
  function medir() { const d = innerWidth <= 860 ? 'm' : 'd', r = Math.min(devicePixelRatio || 1, 2); dir = d; lienzo.width = Math.round(escena.clientWidth * r); lienzo.height = Math.round(escena.clientHeight * r); document.documentElement.style.setProperty('--tit', $('#titular').offsetHeight + 'px'); if (ultima) pinta(ultima, 1); }
  function pinta(m, a) { const w = lienzo.width, h = lienzo.height, e = Math.max(w / m.naturalWidth, h / m.naturalHeight), x = m.naturalWidth * e, y = m.naturalHeight * e, py = innerWidth <= 860 ? .62 : .5; c.globalAlpha = a; c.drawImage(m, (w - x) / 2, (h - y) * py, x, y); c.globalAlpha = 1; }
  function letrero() { para.querySelector('span').textContent = solo ? 'Parar' : 'Ver otra vez'; para.setAttribute('aria-label', solo ? 'Parar la animación' : 'Ver otra vez los cuatro pasos'); }
  function pon(p) { paso = (p + 4) % 4; desde = 0; antes = ultima; pest.forEach((b, i) => { b.setAttribute('aria-selected', i === paso); b.tabIndex = i === paso ? 0 : -1; b.style.setProperty('--v', i === paso && !solo ? 1 : 0); }); hojas.forEach((h, i) => h.classList.toggle('va', i === paso)); if (dir) carga(paso); letrero(); mueve(); }
  const elige = p => { solo = false; pon(p); };
  function cuadro(t) {
    pedido = 0; if (!viendo || !dir) return;
    if (!desde) { if (cargado(paso) < .7) { mueve(); return; } desde = t; }
    const q = lim((t - desde) / DURA, 0, 1), [a, b] = TRAMO[paso]; let i = Math.round(a + (b - a) * (quieto ? 1 : su(q))); while (i > a && !lista(fotos[dir + i])) i--;
    const m = fotos[dir + i]; if (lista(m) && (m !== ultima || antes)) { pinta(m, 1); const f = quieto ? 1 : (t - desde) / 260; if (antes && f < 1) pinta(antes, 1 - f); else antes = null; ultima = m; }
    if (solo) { const v = lim((t - desde) / (DURA + LEE), 0, 1); pest[paso].style.setProperty('--v', v); if (q === 1) carga((paso + 1) % 4); if (v === 1) { if (paso === 3) { solo = false; letrero(); return; } pon(paso + 1); return; } }
    if (q < 1 || solo || antes) mueve();
  }
  const mueve = () => { if (!pedido) pedido = requestAnimationFrame(cuadro); };
  pest.forEach((b, i) => { b.onclick = () => elige(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { elige(i + d); pest[paso].focus(); } }; });
  $('#p-antes').onclick = () => elige(paso - 1); $('#p-despues').onclick = () => elige(paso + 1);
  para.onclick = () => { if (solo) { solo = false; pest[paso].style.setProperty('--v', 1); letrero(); } else { solo = true; pon(0); } };

  /* ---- Pasar con el dedo ---- */
  window.DEDO = (e, f) => { let x = null, y; e.addEventListener('touchstart', t => { x = t.touches[0].clientX; y = t.touches[0].clientY; }, { passive: true }); e.addEventListener('touchend', t => { if (x === null) return; const dx = t.changedTouches[0].clientX - x, dy = t.changedTouches[0].clientY - y; x = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) f(dx < 0 ? 1 : -1); }, { passive: true }); };
  DEDO(escena, d => elige(paso + d)); DEDO($('.hojas'), d => elige(paso + d));
  medir(); pon(0); alVer(escena, v => { viendo = v; if (v) { if (desde && solo) { desde = 0; antes = null; } mueve(); } });

  /* ---- Del dibujo a la sala real ---- */
  const comp = $('#compara'), ran = comp.querySelector('input'), mitad = v => { comp.style.setProperty('--x', v + '%'); ran.value = v; }; let tocado = false;
  mitad(quieto ? 50 : 100); ran.addEventListener('input', () => { tocado = true; mitad(+ran.value); });
  if (!quieto) alVer(comp, v => { if (!v || tocado) return; tocado = true; let mio = true, t0 = 0; ran.addEventListener('pointerdown', () => { mio = false; }, { once: true }); const an = t => { if (!mio) return; t0 = t0 || t; const q = lim((t - t0 - 500) / 1900, 0, 1); mitad(100 - 72 * su(q)); if (q < 1) requestAnimationFrame(an); }; requestAnimationFrame(an); }, .45);

  /* ---- Cifras: cuentan una vez ---- */
  if (!quieto) { let hecho = false; alVer($('#cifras'), v => { if (!v || hecho) return; hecho = true; let t0 = 0; const an = t => { t0 = t0 || t; const q = 1 - Math.pow(1 - lim((t - t0) / 1100, 0, 1), 3); $$('[data-cuenta]').forEach(e => { e.textContent = Math.round(+e.dataset.fin * q); }); if (q < 1) requestAnimationFrame(an); }; requestAnimationFrame(an); }, .3); }

  /* ---- La rueda dentada: gira hasta el trabajo elegido ---- */
  const die = $('#dientes'), d = die.getContext('2d'), D = 14, puntos = [], salen = $('#salen'); let giro = -.9, meta = 0, luz = 0, elegido = 0, rv = false, rp = 0;
  for (let r = .44; r <= 1.001; r += .0135) { const n = Math.round(2 * Math.PI * r / .0142); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, u = a / (2 * Math.PI) * D, k = Math.round(u), l = Math.abs(u - k); if (r > .86 && l > .27 - .07 * (r - .86) / .14) continue; if (r > .7 && r < .722) continue; puntos.push([Math.cos(a) * r, Math.sin(a) * r, r > .86 ? k % D : -1, r]); } }
  for (let r = .12; r <= .3; r += .0135) { const n = Math.round(2 * Math.PI * r / .0142); for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; puntos.push([Math.cos(a) * r, Math.sin(a) * r, -1, r]); } }
  function rueda() {
    rp = 0; if (!rv) return; const w = die.clientWidth, h = die.clientHeight, r0 = Math.min(devicePixelRatio || 1, 2), mv = innerWidth <= 860; if (!w) return;
    const A = Math.round(w * r0), B = Math.round(h * r0); if (die.width !== A || die.height !== B) { die.width = A; die.height = B; } d.setTransform(r0, 0, 0, r0, 0, 0); d.clearRect(0, 0, w, h);
    const f = meta - giro; giro = quieto || Math.abs(f) < .002 ? meta : giro + f * .1; luz = quieto ? 1 : Math.min(1, luz + .05);
    const R = mv ? w * .8 : Math.max(w * .54, h * .74), X = w / 2, Y = h * .13 + R * .74, g = giro - Math.PI / 2, co = Math.cos(g), si = Math.sin(g), inc = .8, sen = .6, t = Math.max(1.5, R * .0046);
    for (const [x, y, k, r] of puntos) { const a = x * co - y * si, b = x * si + y * co, per = 1 / (1 - b * sen * .3), sx = X + a * R * per, sy = Y + b * R * inc * per; if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue; const on = k === elegido * 2, z = t * per * (on ? 1 + luz * .55 : 1); d.fillStyle = on ? '#ED1D25' : r > .86 ? '#B79F98' : r > .72 ? '#C9B6B0' : '#D8C9C4'; d.fillRect(sx - z / 2, sy - z / 2, z, z); }
    const y0 = Y - R * inc * .86 / (1 + .86 * sen * .3); d.strokeStyle = d.fillStyle = '#ED1D25'; d.lineWidth = 1.5; d.beginPath(); d.moveTo(X, y0); d.lineTo(X, y0 + (salen.offsetTop - y0) * luz); d.stroke(); d.beginPath(); d.arc(X, y0, 5, 0, 7); d.fill();
    if (giro !== meta || luz < 1) gira();
  }
  const gira = () => { if (!rp) rp = requestAnimationFrame(rueda); };
  document.addEventListener('rueda', e => { elegido = e.detail; meta = -(e.detail * 2) * 2 * Math.PI / D; luz = 0; salen.scrollLeft = 0; gira(); });
  alVer(die, v => { rv = v; if (v) gira(); }, .05);

  /* ---- Tarjetas de la restauración ---- */
  const fila = $('#fila'), cartas = [...fila.children], [fa, fd] = $$('#flechas button'), dice = $('#flechas span'); let n = 0;
  const cerca = () => { const x = fila.scrollLeft, fin = x >= fila.scrollWidth - fila.clientWidth - 4; n = fin ? 3 : cartas.reduce((a, e, i) => Math.abs(e.offsetLeft - cartas[0].offsetLeft - x) < Math.abs(cartas[a].offsetLeft - cartas[0].offsetLeft - x) ? i : a, 0); dice.textContent = `${n + 1} de 4`; fa.disabled = !n; fd.disabled = n === 3; };
  const lleva = i => fila.scrollTo({ left: cartas[lim(i, 0, 3)].offsetLeft - cartas[0].offsetLeft, behavior: quieto ? 'auto' : 'smooth' });
  fa.onclick = () => lleva(n - 1); fd.onclick = () => lleva(n + 1); fila.addEventListener('scroll', cerca, { passive: true }); cerca();

  /* ---- Botones fijos: se apartan al llegar al formulario, y en una ficha llevan el nombre de la máquina ---- */
  const flota = $('#flota'), pide = $('#pide-ya');
  alVer($('#contacto form'), v => flota.classList.toggle('quita', v), .12);
  const ficha = () => { if (/^#\/(maquinas|servicios)\//.test(location.hash)) pide.dataset.asunto = ''; else delete pide.dataset.asunto; };
  addEventListener('hashchange', ficha); ficha();
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const x = dir; medir(); if (x !== dir) pon(paso); gira(); cerca(); }, 120); });
  addEventListener('load', medir); document.addEventListener('catalogo:listo', medir); document.fonts && document.fonts.ready.then(medir);
})();
