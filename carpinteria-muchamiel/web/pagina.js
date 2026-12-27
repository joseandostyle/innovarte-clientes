/* Lo que se mueve en la página: portada, casa, frase, obras, lista, tira y la función con IA. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.from((r || document).querySelectorAll(s)); }, raiz = document.documentElement;
  var lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, tr = function (v, a, b) { return lim((v - a) / (b - a)); }, sua = function (v) { return v * v * (3 - 2 * v); }, dd = function (n) { return ('0' + n).slice(-2); };
  var hecho = false, quieto = false;

  /* el hueco de los muebles, trazado sobre la foto de portada */
  $('.hueco').innerHTML = ['M145 498L160 768L441 898L434 572Z', 'M434 572L441 898L590 800L596 512', 'M756 32L1108 -2L1056 497L1030 735L734 652Z', 'M940 16L888 696', 'M325 151L748 130L742 300L328 280Z', 'M413 150L415 284M529 146L530 290M656 138L653 296', 'M752 163L1093 152M739 455L1056 497', 'M296 392L740 456L734 652L594 618'].map(function (d) { return '<path pathLength="1000" d="' + d + '"/>'; }).join('');
  /* la cocina de ejemplo, a línea (trazada sobre su foto) */
  $('#dib').innerHTML = [['M72 40L258 118L470 205L582 245', 1], ['M56 340L252 362L258 118M72 40L56 340', 0], ['M470 205L468 390L585 402', 0], ['M562 222L692 160L700 268L572 310Z', 0], ['M692 160L902 55L916 206L700 268', 0], ['M585 310L586 402L950 356L940 108', 0], ['M625 300L627 398M748 262L750 382', 0], ['M945 108L1082 60L1112 505L955 502Z', 0], ['M42 552L42 532L585 490L1128 515L1128 535L590 505L42 552', 0],
    ['M42 552L52 875L588 660L1126 836L1128 535', 1], ['M244 542L246 802M513 512L515 690M588 505L588 660M722 514L726 704M936 528L943 780', 0], ['M246 592L513 548M246 698L513 622M595 538L722 552L936 578M595 600L724 632L940 684', 1], ['M280 255L458 302L438 406L264 392Z', 0], ['M312 262L312 180L400 205L400 285', 0], ['M702 490L708 432L674 433', 0], ['M285 808L340 900M462 735L585 812L700 725M585 812L470 900M585 812L720 900M875 780L812 900', 0], ['M0 895L48 880M72 0L40 540', 0], ['M1090 0L1115 402L1190 360', 0]].map(function (p) { return '<path' + (p[1] ? ' class="h"' : '') + ' d="' + p[0] + '"/>'; }).join('');
  /* veta del cierre: anillos de tabla cortada, alrededor de dos nudos */
  (function () {
    var o = '', i, x, y, k1 = [420, 330], k2 = [1120, 800];
    for (i = 0; i < 34; i++) { y = -60 + i * 37; o += '<path pathLength="1000" d="M-20 ' + y; for (x = 0; x <= 1460; x += 40) { var d = 0; [k1, k2].forEach(function (k, j) { var a = y - k[1], g = Math.exp(-Math.pow((x - k[0]) / (230 + j * 60), 2)); d += (a >= 0 ? 1 : -1) * 74 * g * Math.exp(-Math.abs(a) / 210); }); o += 'L' + x + ' ' + (y + d + Math.sin(x / 210 + i * .35) * 9).toFixed(1); } o += '"/>'; }
    [k1, k2].forEach(function (k) { for (i = 1; i < 5; i++) o += '<ellipse cx="' + k[0] + '" cy="' + k[1] + '" rx="' + i * 26 + '" ry="' + i * 13 + '"/>'; });
    $('.veta').innerHTML = o;
  })();
  /* el serrucho del logo, del propio archivo de la marca, asomando sobre el nombre */
  $('#sierra').innerHTML = '<path fill="#DE0411" transform="translate(206 -44) scale(.33) rotate(23.5 38 252)" d="M38 252L281 149L283 233Q298 254 313 236L316 143L640 11L651 22L651 208L600 203L599 222H552V243L501 244V264L455 265V292L405 293V317L351 319L350 343L63 470L33 480L34 422C70 392 100 370 100 332C98 312 70 302 38 295Z"/>';

  function empezar() {
    if (hecho) return; hecho = true; quieto = raiz.classList.contains('quieto') || (window.MOTOR && MOTOR.reducido === true) || !window.gsap || !window.ScrollTrigger; if (quieto) raiz.classList.add('quieto');
    $$('.paso .num').forEach(function (n, i) { n.textContent = dd(i + 1); }); $$('.carril .nn').forEach(function (n, i) { n.textContent = dd(i + 1); });
    busca(); frase(); tira(); ia(); trato(); aparta();
    if (!window.gsap || !window.ScrollTrigger) { raiz.classList.add('sin3d'); minisDentro(); $$('.lista figure')[0].classList.add('si'); return; }
    gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
    var len = null;
    if (!quieto && window.Lenis && matchMedia('(hover:hover) and (pointer:fine)').matches) { len = new Lenis({ lerp: .13 }); len.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { len.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
    casa(); if (!quieto) { obras(); portada(); encender(); cierre(); } lista(); tonos();
    var rehaz = function () { requestAnimationFrame(function () { if (len) len.resize(); ScrollTrigger.refresh(); }); };
    document.addEventListener('motor:pagina', rehaz); addEventListener('hashchange', function () { setTimeout(rehaz, 60); }); if (document.fonts) document.fonts.ready.then(rehaz); addEventListener('load', rehaz);
  }

  function portada() {
    var p = $$('.hueco path');
    gsap.set(p, { strokeDasharray: '14 10' });
    gsap.timeline().fromTo('.hueco', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.5, ease: 'power2.out', delay: .25 }).to('.hueco', { opacity: 0, duration: .7 }, '+=.9');
    if (innerWidth >= 860) gsap.to('.hero .foto img', { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }
  function cierre() { gsap.fromTo('.veta path', { strokeDasharray: '1000 1000', strokeDashoffset: 1000 }, { strokeDashoffset: 0, stagger: .03, ease: 'none', scrollTrigger: { trigger: '.cierre', start: 'top 85%', end: 'top 5%', scrub: .5 } }); }

  /* ---------- la casa ---------- */
  function minisDentro() { var m = $$('.minis .mini'); $$('.paso.pr').forEach(function (p, i) { if (m[i]) p.append(m[i]); }); }
  function casa() {
    var sec = $('.casa'), c = null; try { c = window.THREE && CASA.crear($('#lienzo-casa')); } catch (e) { c = null; }
    if (!c) { raiz.classList.add('sin3d', 'quieto'); quieto = true; minisDentro(); return; }
    if (quieto) { minisDentro(); var una = function () { c.tamano(); c.pinta(7.98); }; una(); addEventListener('resize', una); return; }
    sec.style.height = '1020svh';
    var pasos = $$('.paso', sec), minis = $$('.mini', sec), rayas = $$('.barra i', sec), meta = 0, ult = 0, va = -1, ve = true;
    function textos(t) {
      sec.classList.toggle('logo', t < .75 || t > 7.05);
      pasos.forEach(function (p, i) {
        var u = t - i, en = i ? tr(u, -.02, .22) : 1, sa = i < 7 ? tr(u, .82, .98) : 0, vis = en > 0 && sa < 1; p.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return;
        Array.from(p.children).forEach(function (h, j, l) { var a = i ? sua(tr(en, j * .11, .5 + j * .11)) : 1, b = sua(tr(sa, (l.length - 1 - j) * .09, .55 + (l.length - 1 - j) * .09)), v = a * (1 - b); h.style.opacity = v; h.style.filter = v < .99 ? 'blur(' + ((1 - v) * 9).toFixed(1) + 'px)' : ''; h.style.transform = v < .999 ? 'translateY(' + ((1 - a) * 18 - b * 12).toFixed(1) + 'px)' : ''; });
      });
      minis.forEach(function (m, i) { var u = t - i - 1, a = sua(tr(u, .04, .24)), b = sua(tr(u, .88, 1)); m.style.opacity = a * (1 - b); m.style.clipPath = 'inset(' + ((1 - a) * 100).toFixed(1) + '% 0 0 0)'; });
      rayas.forEach(function (r, i) { r.style.setProperty('--v', lim(t - i)); });
    }
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: function (s) { ve = s.isActive; }, onRefresh: function (s) { ve = s.isActive; } });
    var pon = function (s) { meta = s.progress * 7.999; }; ScrollTrigger.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: pon, onRefresh: pon });
    textos(0); c.pinta(0);
    gsap.ticker.add(function () { if (!ve) return; ult += (meta - ult) * .2; if (Math.abs(meta - ult) < .0007) ult = meta; if (ult === va) return; va = ult; textos(ult); c.pinta(ult); });
    var an = innerWidth; addEventListener('resize', function () { if (matchMedia('(pointer:coarse)').matches && innerWidth === an) return; an = innerWidth; c.tamano(); va = -1; });
  }

  /* ---------- las obras ---------- */
  function obras() {
    var sec = $('.obras'), lz = $('#lienzo-obras'), ctx = lz.getContext('2d'), marcos = $$('.marco', sec), etis = $$('.eti', sec), fija = $('.fija', sec), pie = $('.cuenta'), tit = $('h2', sec), rayas = $$('.barra i', pie), cu = $('#cuenta'), N = marcos.length, W, H, D, movil, meta = 0, ult = 0, va = -1, ve = false, tono = '';
    /* esquina de la etiqueta y punto que señala, en puntos de la foto */
    var SITIO = [[770, 250, 500, 470], [610, 590, 470, 610], [90, 60, 545, 270], [640, 560, 385, 285], [700, 130, 780, 440], [330, 610, 690, 420]];
    sec.style.height = (N * 135 + 220) + 'svh'; marcos.forEach(function (m) { $('img', m).loading = 'eager'; });
    function medir() { W = fija.clientWidth; H = fija.clientHeight; D = Math.min(devicePixelRatio || 1, 2); lz.width = W * D; lz.height = H * D; movil = W < 860; va = -1; }
    function caja(i, esc, pan) {
      var p = (TRAZOS.alto[i] || 900) / 1200, w, h;
      if (movil) { h = H * .47 * esc; w = h / p; if (w < W) { w = W * esc; h = w * p; } var y = H * .37 - h / 2 + 14; return { x: w > W ? (W - w) * pan : (W - w) / 2, y: y, w: w, h: h }; }
      w = Math.min(W * .84, (H - 150) / p, p < .7 ? 1100 : 1060) * esc; h = w * p; return { x: (W - w) / 2, y: (H + 20) / 2 - h / 2, w: w, h: h };
    }
    function pinta(t) {
      /* 0 a 1 entrada en claro · 1 a N+1 obras · N+1 a N+2 salida: el logo */
      var k = Math.floor(t - 1), u = t - 1 - k, os = sua(tr(t, .6, 1)) * (1 - sua(tr(t, N + 1.04, N + 1.3))), i, b = null, foto = 0, e0 = movil ? .76 : .6;
      fija.style.backgroundColor = os <= 0 ? 'transparent' : 'rgb(' + [245, 245, 245].map(function (v) { return Math.round(v + (30 - v) * os); }).join(',') + ')';
      var tin = os > .5 ? '255,255,255' : '30,30,30', ta = Math.abs(os - .5) * 2;
      if (k < 0) { b = caja(0, e0, .3); TRAZOS.pinta(ctx, W, H, D, b, b, -1, 0, t * .7, tin, .85 * ta); }
      else if (k >= N) { var c1 = caja(6, movil ? .8 : .74, .5); if (movil) { c1.w = W * .9; c1.x = W * .05; c1.y = H * .28; } else c1.x += c1.w * .02; b = caja(N - 1, e0, 1); TRAZOS.pinta(ctx, W, H, D, b, c1, N - 1, N, tr(u, .04, .56), tin, .95 * Math.max(.15, ta), sua(tr(u, .8, 1)) * .5); }
      else {
        var cr = sua(tr(u, .24, .48)), enc = sua(tr(u, .84, 1)), pan = lim((k ? 1 - sua(tr(u, 0, .22)) : .3 * (1 - tr(u, 0, .3))) + sua(tr(u, .34, .84)));
        b = caja(k, e0 + (1 - e0) * cr - (1 - e0) * enc, movil ? pan : .5); foto = sua(tr(u, .2, .34)) * (1 - sua(tr(u, .9, 1)));
        TRAZOS.pinta(ctx, W, H, D, k && u < .24 ? caja(k - 1, e0, 1) : b, b, k - 1, k, k ? tr(u, 0, .24) : .7 + .3 * tr(u, 0, .18), tin, .9 - .5 * sua(tr(u, .4, .54)) * (1 - tr(u, .8, .92)));
      }
      marcos.forEach(function (m, j) { var si = j === k && foto > 0; m.style.visibility = si ? 'visible' : 'hidden'; if (si) { m.style.transform = 'translate(' + b.x.toFixed(1) + 'px,' + b.y.toFixed(1) + 'px) scale(' + (b.w / 1200).toFixed(4) + ')'; m.style.opacity = foto; } });
      etis.forEach(function (e, j) {
        var v = j === k ? sua(tr(u, .44, .54)) * (1 - sua(tr(u, .8, .88))) : 0; e.style.visibility = v > 0 ? 'visible' : 'hidden'; if (!v) return; e.style.opacity = v; if (movil) return;
        var s = SITIO[j] || SITIO[0], z = b.w / 1200, x = Math.min(b.x + s[0] * z, W - 470), y = b.y + s[1] * z, px = b.x + s[2] * z, py = b.y + s[3] * z, ew = e.offsetWidth, eh = e.offsetHeight, ox = px > x + ew ? ew : px < x ? 0 : px - x, oy = py > y + eh ? eh : py < y ? 0 : 40, dx = px - x - ox, dy = py - y - oy, h = $('.hilo', e);
        e.style.left = x + 'px'; e.style.top = y + 'px'; h.style.left = ox + 'px'; h.style.top = oy + 'px'; h.style.width = Math.hypot(dx, dy) * sua(tr(u, .5, .62)) + 'px'; h.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
      });
      var vp = k >= 0 && k < N ? tr(os, .8, 1) * (k === N - 1 ? 1 - tr(u, .93, 1) : 1) : 0; pie.style.opacity = tit.style.opacity = vp; pie.style.visibility = tit.style.visibility = vp > 0 ? 'visible' : 'hidden'; cu.textContent = dd(Math.max(1, Math.min(N, k + 1))) + ' / ' + dd(N); rayas.forEach(function (r, j) { r.style.setProperty('--v', lim(t - 1 - j)); });
      var nt = os > .5 ? 'negro' : 'claro'; if (nt !== tono) { tono = nt; sec.dataset.tono = nt; if (window.TONO) TONO(); }
    }
    medir(); var an = innerWidth; addEventListener('resize', function () { if (matchMedia('(pointer:coarse)').matches && innerWidth === an) return; an = innerWidth; medir(); });
    ScrollTrigger.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onToggle: function (s) { ve = s.isActive; }, onRefresh: function (s) { ve = s.isActive; } });
    var pon = function (s) { meta = s.progress * (N + 2); }; ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom bottom', onUpdate: pon, onRefresh: pon });
    pinta(0); gsap.ticker.add(function () { if (!ve) return; ult += (meta - ult) * .2; if (Math.abs(meta - ult) < .0007) ult = meta; if (ult === va) return; va = ult; pinta(ult); });
  }

  /* ---------- la frase con fotos ---------- */
  function frase() {
    var p = $('#frase'), t = (window.MOTOR && MOTOR.datos || DATOS).textos.frase || ''; p.textContent = '';
    t.split(/\s+/).forEach(function (w) { var f = w.match(/^\{([\w-]+)\}$/), e; if (f) { e = new Image(); e.src = 'web/fotos/' + f[1] + '.webp'; e.alt = ''; e.width = 160; e.height = 100; } else { e = document.createElement('span'); e.textContent = w; } e.className = 'pal'; p.append(e, ' '); });
  }
  function encender() { gsap.fromTo('#frase .pal', { opacity: .18 }, { opacity: 1, stagger: .5, ease: 'none', scrollTrigger: { trigger: '#frase', start: 'top 84%', end: 'bottom 60%', scrub: .4 } }); }

  /* ---------- la lista grande ---------- */
  function lista() {
    var li = $$('.lista li'), fi = $$('.lista figure'), cu = $('#cuenta-lista'), sel = -1;
    function pon(i) { if (i === sel) return; sel = i; li.forEach(function (l, j) { l.classList.toggle('si', j === i); }); fi.forEach(function (f, j) { f.classList.toggle('si', j === i); }); cu.textContent = dd(i + 1) + ' / ' + dd(li.length); }
    pon(0); fi.forEach(function (f) { $('img', f).loading = 'eager'; });
    function mira() { var y = innerHeight * (innerWidth < 860 ? .68 : .48), m = 0, d = 1e9; li.forEach(function (l, i) { var q = l.getBoundingClientRect(), e = Math.abs(q.top + q.height / 2 - y); if (e < d) { d = e; m = i; } }); pon(m); }
    ScrollTrigger.create({ trigger: '.lista', start: 'top bottom', end: 'bottom top', onUpdate: mira });
    li.forEach(function (l, i) { $('a', l).addEventListener('focus', function () { pon(i); }); if (matchMedia('(hover:hover)').matches) l.addEventListener('mouseenter', function () { pon(i); }); });
  }

  /* ---------- la tira ---------- */
  function tira() {
    var c = $('.carril'), av = $('.avance i'), n = $('#cuenta-tira'), it = $$('a', c), x0, s0, mov = 0, pul = false;
    c.addEventListener('scroll', function () { var v = lim(c.scrollLeft / Math.max(1, c.scrollWidth - c.clientWidth)); av.style.setProperty('--v', v); n.textContent = dd(1 + Math.round(v * (it.length - 1))) + ' / ' + dd(it.length); }, { passive: true });
    c.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; pul = true; mov = 0; x0 = e.clientX; s0 = c.scrollLeft; });
    addEventListener('pointermove', function (e) { if (!pul) return; mov = Math.max(mov, Math.abs(e.clientX - x0)); if (mov > 4) c.classList.add('tira-d'); c.scrollLeft = s0 - (e.clientX - x0); });
    addEventListener('pointerup', function () { pul = false; c.classList.remove('tira-d'); }); c.addEventListener('click', function (e) { if (mov > 6) { e.preventDefault(); mov = 0; } }, true);
  }

  /* ---------- el buscador: por palabras ---------- */
  function busca() {
    var f = $('.busca'), q = $('#q'), res = $('.res', f), D = window.MOTOR && MOTOR.datos || DATOS, ll = function (s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    var NO = ' el la los las un una de del en con para por que quiero queremos necesito mi mis y a al poner hacer nuestro nuestra ', base = [];
    ['servicios', 'obras'].forEach(function (c) { D.colecciones[c].filas.forEach(function (x) { base.push({ c: c, x: x, n: ll(x.nombre), k: ll(x.claves), t: ll(x.corto + ' ' + x.texto) }); }); });
    function va(v) {
      var ps = ll(v).split(/[^a-z0-9]+/).filter(function (p) { return p.length > 1 && NO.indexOf(' ' + p + ' ') < 0; }).map(function (p) { return p.length > 4 ? p.replace(/(es|s)$/, '') : p; });
      if (!ps.length) { res.hidden = true; return; }
      var r = base.map(function (b) { var p = 0, h = 0; ps.forEach(function (w) { var s = b.n.indexOf(w) >= 0 ? 5 : b.k.indexOf(w) >= 0 ? 3 : b.t.indexOf(w) >= 0 ? 1 : 0; if (s) h++; p += s; }); return { b: b, p: p + h * 3 }; }).filter(function (r) { return r.p > 4; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 4);
      res.textContent = '';
      r.forEach(function (o) { var a = document.createElement('a'), im = new Image(), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); a.className = 'r'; a.href = '#/' + o.b.c + '/' + o.b.x.id; im.src = 'web/fotos/' + o.b.x.foto + '.webp'; im.alt = ''; im.width = 92; im.height = 69; b.textContent = o.b.x.nombre; s.className = 'peq'; s.textContent = o.b.x.corto; d.append(b, s); a.append(im, d); res.append(a); });
      if (!r.length) { var p = document.createElement('p'); p.innerHTML = 'No lo encontramos con esas palabras. <a href="#contacto">Contádnoslo</a> y os decimos si lo hacemos.'; res.append(p); }
      res.hidden = false; res.scrollTop = 0;
    }
    f.addEventListener('submit', function (e) { e.preventDefault(); va(q.value); if (!q.value) q.focus(); }); q.addEventListener('input', function () { va(q.value); });
    $$('.ejs button', f).forEach(function (b) { b.addEventListener('click', function () { q.value = b.textContent; va(q.value); }); });
    document.addEventListener('click', function (e) { if (!f.contains(e.target) || e.target.closest('.res a')) res.hidden = true; }); document.addEventListener('keydown', function (e) { if (e.key === 'Escape') res.hidden = true; });
  }

  /* ---------- la función con IA: ejemplos ya hechos ---------- */
  function ia() {
    var FR = [['madera oscura', 'ia-madera-oscura', 'negra veteada', 'repeating-linear-gradient(90deg,#6b4632 0 5px,#5a3826 5px 8px,#74503a 8px 14px)'], ['madera clara', 'ia-madera-clara', 'gris piedra', 'repeating-linear-gradient(90deg,#c9a06f 0 5px,#bb905f 5px 8px,#d3ad7e 8px 14px)'], ['blanco', 'cocina-blanca-gris', 'gris piedra', '#f7f7f5'], ['azul', 'ia-azul', 'blanca veteada', '#3f6a74'], ['antracita', 'ia-antracita', 'blanca veteada', '#33363b']];
    var EN = [['negra veteada', 'linear-gradient(118deg,#141414 40%,#b99a6a 42%,#141414 45%,#141414 68%,#8c7a60 69%,#161616 71%)'], ['blanca veteada', 'linear-gradient(118deg,#f6f5f2 38%,#b9b7b3 41%,#f6f5f2 45%,#f6f5f2 66%,#cfccc7 68%,#f6f5f2 71%)'], ['gris piedra', '#5b5650']];
    var fr = $('#ia-frente'), en = $('#ia-enc'), img = $('#ia-img'), dice = $('#ia-dice'), wa = $('#ia-wa'), cor = $('#corte'), ran = $('input', cor), suya = false, turno = 0, E = (window.MOTOR && MOTOR.datos || DATOS).empresa;
    var haz = function (z, n, l, c) { z.innerHTML = l.map(function (x, i) { return '<label><input type="radio" name="' + n + '" value="' + x[0] + '"' + (i ? '' : ' checked') + '><span style="--c:' + x[c] + '">' + x[0].charAt(0).toUpperCase() + x[0].slice(1) + '</span></label>'; }).join(''); };
    haz(fr, 'frente', FR, 3); haz(en, 'encimera', EN, 1);
    var val = function (z) { return $('input:checked', z).value; };
    function pon(deFrente) {
      var f = FR.filter(function (x) { return x[0] === val(fr); })[0]; if (deFrente) $$('input', en).forEach(function (i) { i.checked = i.value === f[2]; });
      var e = val(en), igual = e === f[2], src = 'web/fotos/' + f[1] + '.webp', t = ++turno;
      dice.textContent = (f[1] === 'cocina-blanca-gris' ? 'Esta es la foto real de una cocina nuestra, sin tocar.' : 'Ejemplo hecho con IA sobre la foto de una cocina nuestra.') + (igual ? '' : ' Con encimera ' + e + ' no tenemos ejemplo: veis la ' + f[2] + ', y en el mensaje va la que habéis elegido.') + (suya ? ' Vuestra foto la adjuntáis en WhatsApp.' : '');
      wa.href = 'https://wa.me/' + E.whatsapp + '?text=' + encodeURIComponent('Hola, he probado frentes en la web. Me gusta: frentes en ' + f[0] + ' y encimera ' + e + '.' + (suya ? ' Os mando la foto de mi cocina.' : '')); wa.target = '_blank'; wa.rel = 'noopener';
      if (img.getAttribute('src') === src) return;
      var n = new Image(); n.width = 1200; n.height = 900; n.src = src; n.alt = (f[1] === 'cocina-blanca-gris' ? 'Cocina blanca con encimera gris piedra' : 'Ejemplo hecho con IA: la cocina con frentes en ' + f[0] + ' y encimera ' + f[2]);
      (n.decode ? n.decode() : Promise.resolve()).catch(function () {}).then(function () { if (t !== turno) return; n.id = 'ia-img'; var v = img; v.removeAttribute('id'); v.after(n); img = n; if (n.animate && !quieto) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }).onfinish = function () { v.remove(); }; else v.remove(); });
    }
    fr.addEventListener('change', function () { pon(true); }); en.addEventListener('change', function () { pon(false); }); pon(true);
    ran.addEventListener('input', function () { cor.style.setProperty('--x', ran.value + '%'); });
    if (window.gsap && window.ScrollTrigger && !quieto) { gsap.registerPlugin(ScrollTrigger); var toc = false; ran.addEventListener('pointerdown', function () { toc = true; }); ran.addEventListener('keydown', function () { toc = true; }); var o = { v: 100 }; gsap.to(o, { v: 28, ease: 'none', onUpdate: function () { if (toc) return; ran.value = o.v; cor.style.setProperty('--x', o.v + '%'); }, scrollTrigger: { trigger: cor, start: 'top 78%', end: 'top 18%', scrub: .5 } }); }
    $('#ia-foto').addEventListener('change', function (e) { var a = e.target.files[0]; if (!a) return; suya = true; var s = e.target.closest('.sube'), v = $('img', s) || new Image(); v.alt = 'Vuestra foto'; v.width = v.height = 52; v.src = URL.createObjectURL(a); s.prepend(v); $('#ia-nom').textContent = 'Vuestra foto está elegida. En la maqueta, el resultado es un ejemplo ya hecho.'; pon(false); });
  }

  /* ---------- el motor habla de tú y esta web, de vosotros ---------- */
  function trato() {
    var V = [['prefiero que te lo', 'prefiero que os lo'], ['llámanos', 'llamadnos'], ['Llámanos', 'Llamadnos'], ['escríbenos', 'escribidnos'], ['Escríbenos', 'Escribidnos'], ['¿Qué necesitas saber?', '¿Qué necesitáis saber?'], ['A ti. Si te queda', 'A vosotros. Si os queda'],
      ['Dinos tu nombre', 'Decidnos vuestro nombre'], ['Pon un teléfono de 9 cifras para poder llamarte', 'Poned un teléfono de 9 cifras para poder llamaros'], ['Marca la casilla para que podamos contestarte', 'Marcad la casilla para que podamos contestaros'], ['Te falta rellenar', 'Os falta rellenar']];
    var pasa = function (n) { if (n.nodeType === 3) { var t = n.data; V.forEach(function (v) { t = t.replace(v[0], v[1]); }); if (t !== n.data) n.data = t; } else if (!n.classList || !n.classList.contains('m-yo')) Array.from(n.childNodes).forEach(pasa); };
    var ojo = new MutationObserver(function (l) { l.forEach(function (m) { m.addedNodes.forEach(pasa); }); });
    $$('.m-mensajes,[data-error]').forEach(function (n) { ojo.observe(n, { childList: true }); });
    var c = $('.m-chat form input'); if (c) { c.placeholder = 'Escribid vuestra pregunta'; c.setAttribute('aria-label', 'Vuestra pregunta'); }
  }

  /* ---------- los botones flotantes se apartan desde «Más cocinas» hasta el final: ahí tapaban textos y ya hay botones ---------- */
  function aparta() {
    var f = $('.flot'), z = $('.zona'), ini = $('[data-inicio]'), g = function () { f.classList.toggle('aparta', !ini.hidden && z.getBoundingClientRect().top < innerHeight - 16); };
    addEventListener('scroll', g, { passive: true }); addEventListener('resize', g); document.addEventListener('motor:pagina', g); document.addEventListener('motor:inicio', g); g();
  }

  /* ---------- color de la cabecera ---------- */
  function tonos() {
    var cab = $('#cab'), ini = $('[data-inicio]'), sec = $$('[data-tono]');
    window.TONO = function () { var t = 'claro', y = cab.offsetHeight * .6; if (!ini.hidden) sec.forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top <= y && r.bottom > y) t = s.dataset.tono; }); cab.className = 'cab ' + t; };
    ScrollTrigger.create({ start: 0, end: 'max', onUpdate: TONO, onRefresh: TONO }); document.addEventListener('motor:pagina', function () { setTimeout(TONO, 30); }); addEventListener('hashchange', function () { setTimeout(TONO, 80); }); TONO();
  }

  document.addEventListener('motor:listo', empezar); if (document.readyState !== 'loading') setTimeout(empezar, 0); else addEventListener('DOMContentLoaded', function () { setTimeout(empezar, 0); });
})();
