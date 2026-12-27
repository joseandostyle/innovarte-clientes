/* Clínica Talaverano: la visita que se recorre bajando, la dentadura, los dibujos y «Prepara tu primera visita». */
(function () {
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches, cuerpo = document.body;
  const tramo = (u, a, b) => Math.max(0, Math.min(1, (u - a) / (b - a))), suave = t => t * t * (3 - 2 * t), curva = t => t * t * t * (t * (t * 6 - 15) + 10);

  /* ---------- la visita ---------- */
  // c: en qué punto del recorrido entra cada sala (la curva del logo la va descubriendo)
  const SALAS = [['portada', -1], ['recepcion', 2.1], ['sala', 3.35], ['sofas', 4.6], ['pasillo', 5.5], ['radiologia', 6.3], ['escaner', 7.75], ['planificacion', 8.95], ['carpeta', 10.05]];
  const DICHOS = { portada: [-1, -.5, .14, .42], recepcion: [2.4, 2.6, 2.95, 3.15], sala: [3.6, 3.8, 4.25, 4.45], sofas: [4.8, 4.95, 5.2, 5.35], estudio: [6.55, 6.75, 7.4, 7.6], plan: [8, 8.2, 9.55, 9.8], hoja: [11.35, 11.6, 12.3, 12.4] };
  const FIN = 12.4, M = .27;
  let W, H, vert, u = 0, uv = 0, lenis = null;
  const vis = $('#visita'), pant = $('.pantalla', vis), salas = SALAS.map(([id, c], i) => ({ id, c, sale: SALAS[i + 1] ? SALAS[i + 1][1] + M : 99, el: $(`[data-sala="${id}"]`) })), dichos = Object.entries(DICHOS).map(([k, t]) => [$(`[data-dicho="${k}"]`), t]);
  const corte = $('.corte path'), palma = $('.palma'), barra = $('.barra'), velo = $('.velo'), puerta = $('.puerta'), botones = $$('button', barra);

  function secuencia(caja, dir) {
    const c = $('canvas', caja), x = c.getContext('2d'), n = 36, l = []; let lado = '', ult = -1;
    const s = { carga() { const q = innerWidth / innerHeight < 1 ? 'alto' : 'ancho'; if (q === lado) return; lado = q; ult = -1; l.length = 0; for (let i = 0; i < n; i++) { const im = new Image(); im.decoding = 'async'; im.onload = () => { im.ok = 1; if (i === s.i) { ult = -1; s.pon(s.i); } }; im.src = `${dir}/${q}-${String(i).padStart(2, '0')}.webp`; l.push(im); } },
      i: 0, talla() { const d = Math.min(devicePixelRatio, 1.6); c.width = Math.round(W * d); c.height = Math.round(H * d); ult = -1; s.pon(s.i); },
      pon(i) { s.i = i; if (!l.length) return; let j = i; while (j > 0 && !l[j].ok) j--; const im = l[j]; if (!im || !im.ok || j === ult) return; ult = j; let e = Math.max(c.width / im.naturalWidth, c.height / im.naturalHeight); const t = lado === 'alto' && s.tope ? s.tope() * c.height / H : 0; if (t) e = Math.max(e, (c.height - t) / .328 / im.naturalHeight); const w = im.naturalWidth * e, h = im.naturalHeight * e, y = t ? Math.min((c.height - h) / 2, Math.max(c.height - h, t - .672 * h)) : (c.height - h) / 2; x.clearRect(0, 0, c.width, c.height); x.drawImage(im, (c.width - w) / 2, y, w, h); if (!s.lista) { s.lista = 1; const p = $('picture', caja); if (p) p.style.visibility = 'hidden'; } } };
    return s;
  }
  let sPuerta, sCarpeta;
  // borde en S, como el del logo: abajo a la izquierda, arriba a la derecha
  const borde = X => { const A = W * (vert ? .34 : .15), p = []; for (let i = 0; i <= 26; i++) { const k = i / 26; p.push([X + A * (1 - 2 * curva(k)), H * k]); } return p; };
  function cintas() {
    const g = Math.max(20, W * .032);
    $$('.cinta path').forEach(p => { const baja = !vert && p.closest('[data-sala="radiologia"],[data-sala="escaner"]'), alta = vert && p.closest('[data-sala="recepcion"]'), y0 = H * (alta ? .3 : .5), y1 = H * (alta ? .07 : vert ? .2 : baja ? .36 : .13), ym = H * (alta ? .22 : baja ? .6 : .4), yn = H * (alta ? .15 : baja ? .56 : .3); p.setAttribute('d', `M${-g} ${y0} C${W * .32} ${y0} ${W * .42} ${ym} ${W * .54} ${yn} S${W * .78} ${y1} ${W + g} ${y1}`); const l = p.getTotalLength(); p.l = l; p.style.strokeWidth = g; p.style.strokeDasharray = l; });
    corte.style.strokeWidth = g;
  }
  function mide() { W = pant.clientWidth; H = pant.clientHeight; vert = W / H < 1; vis.style.setProperty('--largo', FIN * (vert ? 76 : 116)); cintas(); if (sPuerta) { sPuerta.talla(); sCarpeta.talla(); } }
  function pinta() {
    let cortando = false;
    salas.forEach(s => {
      const ent = tramo(u, s.c - M, s.c + M), dentro = (s.id === 'portada' || ent > 0) && u < s.sale + .02; s.el.classList.toggle('si', dentro); if (!dentro) return;
      const k = tramo(u, Math.max(0, s.c - M), Math.min(FIN, s.sale)), f = $('.f', s.el), d = $('.d', s.el), ci = $('.cinta path', s.el);
      if (ent < 1 && s.id !== 'portada') { const A = W * (vert ? .34 : .15) + W * .04, X = W + A - (W + 2 * A) * suave(ent), b = borde(X); s.el.style.clipPath = `polygon(${b.map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',')},${W}px ${H}px,${W}px 0px)`; corte.setAttribute('d', 'M' + b.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L')); cortando = true; } else s.el.style.clipPath = '';
      if (s.id === 'pasillo') { const a = suave(tramo(k, .12, .72)), alto = Math.min(.36, .5 - W / 3.06 / H / 2 + .02); f.style.clipPath = `inset(${(1 - a) * Math.max(0, alto) * 100}% 0)`; f.style.transform = `scale(${1 + .42 * k * k})`; }
      else if (f) f.style.transform = `scale(${1 + (s.id === 'portada' ? .2 : .1) * k}) translate3d(${s.id === 'planificacion' || s.id === 'escaner' ? (1 - 2 * k) * 1.1 : 0}%,0,0)`;
      if (d && s.id === 'sala') d.style.transform = f.style.transform; else if (d) d.style.transform = `scale(${1.005 + .17 * k}) translate3d(${s.id === 'radiologia' ? 0 : -2.4 * k}%,0,0)`;
      if (ci) ci.style.strokeDashoffset = ci.l * (1 - suave(tramo(k, .16, .74)));
      if (s.id === 'carpeta') s.el.style.setProperty('--ve', tramo(u, 11.05, 11.5)), sCarpeta.pon(Math.round(35 * tramo(u, 10.15, 11.75)));
    });
    corte.style.visibility = cortando ? 'visible' : 'hidden';
    const a = tramo(u, .12, 2); puerta.style.visibility = a < 1 ? 'visible' : 'hidden'; sPuerta.pon(Math.round(35 * a)); puerta.style.opacity = 1 - tramo(a, .9, 1); puerta.style.setProperty('--vp', 1 - tramo(a, .02, .4));
    dichos.forEach(([el, [i0, i1, o0, o1]]) => { const o = tramo(u, i0, i1) * (1 - tramo(u, o0, o1)), y = (1 - tramo(u, i0, i1)) * 36 - tramo(u, o0, o1) * 30; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.opacity = o; el.style.transform = `translate3d(0,${y}px,0)`; });
    // las hojas de palmera cruzan por delante
    const p1 = tramo(u, 2.95, 3.75), p2 = tramo(u, 5.05, 5.75), p = p1 > 0 && p1 < 1 ? p1 : p2 > 0 && p2 < 1 ? p2 : null; palma.style.visibility = p === null ? 'hidden' : 'visible';
    if (p !== null) { const w = palma.offsetWidth || W * .4, x = Math.sin(p * Math.PI) * Math.min(w * .92, W * (vert ? .62 : .4)), e = 1 + .35 * p; palma.style.transformOrigin = '0 40%'; palma.style.transform = p === p1 ? `translate3d(${W + w - x}px,0,0) scale(${-e},${e})` : `translate3d(${x - w}px,0,0) scale(${e})`; }
    velo.style.opacity = tramo(u, 12.2, FIN);
    $('i', barra).style.transform = `scaleX(${u / FIN})`; barra.classList.toggle('clara', u > 11.2); barra.classList.toggle('solida', u > 10.05 && u <= 11.2);
    const n = u < 3.35 ? 0 : u < 5.5 ? 1 : u < 7.75 ? 2 : u < 10.05 ? 3 : 4; botones.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'));
    cuerpo.classList.toggle('enportada', !$('[data-inicio]').hidden && u < .3);
  }
  const irA = y => lenis ? lenis.scrollTo(y, { duration: 1.3 }) : scrollTo({ top: y, behavior: quieto ? 'instant' : 'smooth' });
  function visita() {
    vis.classList.add('viva');
    $$('[data-fondo]', vis).forEach(i => i.src = i.dataset.fondo); $$('[data-src]', vis).forEach(i => i.src = i.dataset.src);
    sPuerta = secuencia(puerta, 'web/puerta'); { const t = $('.portada .dicho'); sPuerta.tope = () => t.offsetTop + 4; } // en vertical, el borde de la puerta queda por encima del titular
     sCarpeta = secuencia($('.carpeta'), 'web/carpeta'); mide(); sPuerta.carga(); const luego = () => sCarpeta.carga(); 'requestIdleCallback' in window ? requestIdleCallback(luego, { timeout: 2500 }) : setTimeout(luego, 1500);
    let w0 = innerWidth; addEventListener('resize', () => { if (innerWidth === w0 && matchMedia('(pointer:coarse)').matches) return; w0 = innerWidth; mide(); sPuerta.carga(); sCarpeta.carga(); pinta(); ScrollTrigger.refresh(); });
    ScrollTrigger.create({ trigger: vis, start: 'top top', end: 'bottom bottom', onUpdate: s => uv = s.progress * FIN, onRefresh: s => uv = s.progress * FIN, onToggle: s => cuerpo.classList.toggle('envisita', s.isActive || s.progress === 0) });
    cuerpo.classList.add('envisita');
    gsap.ticker.add(() => { const d = uv - u; if (Math.abs(d) < .0005) return; u = Math.abs(d) > 2.5 ? uv : u + d * .16; if (Math.abs(uv - u) < .001) u = uv; pinta(); }); pinta();
    botones.forEach(b => b.addEventListener('click', () => irA(vis.offsetTop + (vis.offsetHeight - H) * b.dataset.irA / FIN)));
  }

  /* ---------- dibujos de línea, uno por tratamiento (hechos para esta web) ---------- */
  const inc = (x, y, w, h, c = '') => `<path class="${c}" d="M${x - w * .36} ${y}C${x - w * .42} ${y + h * .3} ${x - w * .54} ${y + h * .62} ${x - w * .47} ${y + h * .9}Q${x} ${y + h * 1.08} ${x + w * .47} ${y + h * .9}C${x + w * .54} ${y + h * .62} ${x + w * .42} ${y + h * .3} ${x + w * .36} ${y}Q${x} ${y - h * .16} ${x - w * .36} ${y}z"/>`;
  const mol = 'M-46 0C-54 -30 -44 -52 -24 -48Q-12 -45 0 -40Q12 -45 24 -48C44 -52 54 -30 46 0C42 22 38 40 34 70Q28 92 20 66Q14 34 0 34Q-14 34 -20 66Q-28 92 -34 70C-38 40 -42 22 -46 0z';
  const DIB = {
    'ortodoncia-invisible': `${[[92, 38], [130, 36], [174, 48], [225, 52], [276, 48], [320, 36], [358, 38]].map(([x, w], i) => inc(x, 82 + Math.abs(i - 3) * 5, w, 78 - Math.abs(i - 3) * 6)).join('')}<path class="l r" d="M62 124C96 92 354 92 388 124L382 176Q225 206 68 176z"/><path class="n" d="M62 214H388M62 207v14M388 207v14M225 60V34M206 34h38"/><path class="l" d="M150 232h-44m8-6l-8 6 8 6M300 232h44m-8-6l8 6-8 6"/>`,
    'implantes': `<path d="M40 138Q96 124 150 140T196 140M254 140Q300 122 352 138T410 138"/><path class="n" d="M40 160Q100 150 196 160M254 160Q330 150 410 160"/>${[[110], [340]].map(([x]) => `<g transform="translate(${x} 112)"><path d="${mol}"/></g>`).join('')}<path class="l r" d="M192 62C186 36 200 24 214 28Q225 34 236 28C250 24 264 36 258 62L250 92H200z"/><path class="l" d="M212 108h26v14h-26zM206 140h38l-7 92Q225 246 213 232zM207 156l36-7M208 172l34-7M210 188l31-7M211 204l28-6M213 220l24-6"/><path class="n" d="M225 10V256" stroke-dasharray="4 7" data-fija/>`,
    'estetica-dental': `<path d="M118 60C104 104 88 156 98 196Q150 222 200 196C210 156 196 104 184 60Q150 42 118 60z"/><path d="M130 40C126 20 176 20 172 40"/><path class="l r" d="M262 62C250 104 236 156 244 196Q290 218 336 196C344 156 330 104 318 62Q290 48 262 62z"/><path class="l" d="M352 66C362 110 372 156 364 192"/><path class="n" d="M212 90h26m-8-6l8 6-8 6M212 130h22m-8-6l8 6-8 6M212 170h24m-8-6l8 6-8 6M244 228h92M244 221v14M336 221v14"/>`,
    'periodoncia': `<g transform="translate(180 122) scale(1.25)"><path d="${mol}"/></g><path class="l r" d="M52 128Q96 108 128 134Q140 176 142 226H52zM308 128Q264 108 232 134Q220 176 218 226H308z"/><path class="n" d="M64 226h232M64 240h232"/><path d="M262 40L246 150M262 40q18-24 46-22"/><path class="l" d="M253 78l12 2M251 94l12 2M249 110l12 2M247 126l12 2"/><path class="n" d="M340 60v120M333 60h14M333 90h14M333 120h14M333 150h14M333 180h14"/>`,
    'conservadora': `<path d="M126 78C146 44 196 56 216 60C244 50 296 48 312 84C326 118 330 160 306 196C280 224 238 212 218 208C190 218 144 220 124 192C104 158 108 112 126 78z"/><path d="M158 96Q190 112 216 108Q250 112 282 98M160 176Q190 158 216 160Q250 156 282 176"/><path class="l r" d="M186 118Q204 108 220 120Q240 108 254 124Q246 136 252 148Q234 160 218 150Q200 160 184 146Q192 132 186 118z"/><path class="n" d="M252 134H372M372 124v20M218 34V20M218 246v-14M88 134H70" /><path class="l" d="M372 134l28-28M400 106l14 14"/>`,
    'odontopediatria': `${[[70, 26], [100, 28], [131, 32], [165, 32], [196, 28], [226, 26]].map(([x, w], i) => inc(x, 70, w, 44, i === 2 ? 'l r' : '')).join('')}<path d="M48 78Q148 48 248 78"/><path class="n" d="M48 130h200M48 124v12M248 124v12"/>${[[84, 34], [131, 46], [182, 46], [228, 34]].map(([x, w], i) => inc(x, 164, w, 72, i === 1 ? 'l' : '')).join('')}<path class="n" d="M300 236V40M293 236h14M293 196h14M293 156h14M293 116h14M293 76h14M293 40h14"/><path class="l" d="M340 210c0-30 46-30 46 0v26h-46zM363 180a15 15 0 1 0-.1 0"/>`
  };
  function dibujos() {
    $$('[data-dibujo]').forEach(c => { const d = DIB[c.dataset.dibujo]; if (!d || c.firstChild) return; c.innerHTML = `<svg viewBox="0 0 450 270">${d}</svg>`; if (quieto || !window.gsap) return; const p = $$('path:not([data-fija])', c); p.forEach(q => q.setAttribute('pathLength', 1)); gsap.fromTo(p, { strokeDasharray: '1 1', strokeDashoffset: 1, fillOpacity: 0 }, { strokeDashoffset: 0, fillOpacity: 1, ease: 'none', stagger: .05, scrollTrigger: { trigger: c, start: 'top 92%', end: 'top 34%', scrub: .5 } }); });
  }

  /* ---------- prepara tu primera visita ---------- */
  const llano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
  const AREAS = {
    ninos: { n: 'Odontopediatría', a: 'odontopediatria', d: 'el área de los niños', r: /\b(hij[oa]s?|nin[oa]s?|bebe|niet[oa]s?|sobrin[oa]s?|peque|pequen[oa]s?|infantil|dientes? de leche|odontopediatr\w*)\b|\b([1-9]|1[0-3]) anitos\b/ },
    ortodoncia: { n: 'Ortodoncia', a: 'ortodoncia-invisible', p: ['dra-olga-segarra', 'dra-esther-marin'], r: /ortodon|bracket|brakets|alineador|invisalign|torcid|apinad|apinam|montad[oa]s|mordida|separad|diastema|paletas|enderez|recoloc|retenedor|aparato|dientes? (hacia|para) (fuera|delante)|dientes? (mal|juntos)|colocar(me)? (bien )?los dientes|hueco entre|espacios? entre/ },
    implantes: { n: 'Implantes, cirugía y prótesis', a: 'implantes', p: ['dr-emilio-sanchez-talaverano'], r: /implant|me faltan? |le faltan? |falta de (un |una )?(diente|muela|pieza)|sin (un |una |el |la )?(diente|muela)s?\b|he perdido|perdi (un|una|el|la|varios|varias)|dentadura|protesis|puente|postiz|juicio|extra(er|cc)|sacar(me|le)?\b|quitar(me|le)? (una|la|el|un) (muela|diente)|arrancar|cirugia|rehabilitac|zirconio|circonio/ },
    encias: { n: 'Periodoncia', a: 'periodoncia', p: ['dr-galo-conesa'], r: /encia|sangr|piorrea|periodon|gingiv|sarro|curetaje|mal aliento|halitosis|(se me |se |me )?muev\w* (un|el|los|dos|varios)? ?(diente|muela)|(diente|muela)s? (que )?se (me )?muev|(diente|muela)s? floj|se me caen los dientes|raices/ },
    estetica: { n: 'Estética dental', a: 'estetica-dental', p: ['dra-laura-sanchez'], r: /carilla|blanque|blancos|amarill|manch|estetic|sonrisa|sonreir|corona|funda|bonit|feos?\b|desgastad|diseno/ },
    conservadora: { n: 'Odontología conservadora', a: 'conservadora', d: 'el área que arregla el diente para conservarlo', r: /conservador|caries|empaste|endodon|nervio|sensib|\bfrio|\bcalor|duel|dolor|molest|\brot[oa]|partid|se me ha roto|astill|picad|agujero|negro/ }
  };
  const GENERAL = { n: 'Primera visita', d: 'exploración general; allí se ve qué especialista te toca' };
  function analiza(texto) {
    const t = llano(texto), no = /\bno (me |le )?(duele|duelen|tengo dolor|hay dolor)|sin dolor|ya no me duele/.test(t), s = { t, areas: [], miedo: /miedo|panico|fobia|terror|nervios|ansiedad|respeto me da|me asusta/.test(t.replace('matar el nervio', '')) };
    const grave = (/cuesta|no (me )?(puedo|puede|deja)|dificultad|ahog/.test(t) && /respirar|tragar|ahog/.test(t)) || /no (respir[oa]|trag[oa])\b|falta (el )?aire|asfixi/.test(t);
    const tm = t.replace(/much\w* (miedo|panico|respeto|ansiedad|nervios|tiempo)/g, ''), fuerte = !no && !/duel\w* (solo )?(un poco|un poquito|algo|poco)|dolor (leve|suave)/.test(t) && /(duel\w*|dolor\w*)/.test(t) && /much|muchis|fuert|horri|insoport|terrib|no (lo )?(puedo|aguanto|soporto)|rabi|mata|muero|morir|fatal|brutal|espanto|no me deja (dormir|comer|vivir)|no (he|puedo) dorm|intens|agud|bestial|llorar|una barbaridad|tela|de caballo/.test(tm);
    const encia = /encia/.test(t), hincha = /flemon|absceso|\bpus\b|supur/.test(t) || (/hincha|inflama|bulto/.test(t) && (!encia || /cara|ojo|cuello|mejilla|mandibula/.test(t)));
    const golpe = /golpe|porrazo|accidente|pelotazo|punetazo|me he caido|se ha caido (de|en|jugando|corriendo)|me cai\b|se cayo (de|en|jugando)|caida (de|en|con)/.test(t), saltado = /(se me|se le|me) ha (caido|saltado|salido) (un|el|una|la) (diente|muela|paleta)/.test(t) && !/leche|empaste|funda|corona/.test(t);
    // en las encías, «mucho» no es una alarma
    const sangra = /no (me |le )?(paran?|dejan?|paro) de sangrar|hemorragia|sangr.*(sin parar|a chorro)/.test(t) || (!encia && /sangr\w* much/.test(t)), fiebre = /fiebre|\b3[89]\b/.test(t) && !/sin fiebre|no tengo fiebre/.test(t);
    if (grave) s.urgente = 'grave'; else if (fuerte || hincha || golpe || saltado || sangra || fiebre) s.urgente = 'llamar';
    const orden = ['ninos', 'ortodoncia', 'implantes', 'encias', 'estetica', 'conservadora']; s.areas = orden.filter(k => AREAS[k].r.test(t)).filter(k => !(k === 'conservadora' && no && !/caries|empaste|rot|sensib/.test(t)));
    if (s.areas.includes('encias') && s.areas.includes('conservadora') && !/caries|empaste|sensib|frio|muela|diente rot/.test(t)) s.areas = s.areas.filter(k => k !== 'conservadora');
    if (s.areas.includes('ninos')) s.areas = s.areas.filter(k => k === 'ninos' || k === 'ortodoncia');
    if (/revision|limpieza|chequeo|control|hace anos que no voy|primera vez/.test(t) && !s.areas.length) s.revision = true;
    s.areas = s.areas.slice(0, 2); return s;
  }
  window.PREPARA = analiza;
  const D = window.DATOS, seguro = t => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tel = () => 'tel:+34' + D.empresa.telefono.replace(/\D/g, '');
  function escribe(texto, ejemplo) {
    const s = analiza(texto), caja = $('#sale'); if (!caja) return; let h = '';
    if (s.urgente) h += `<div class="urgente"><b>${s.urgente === 'grave' ? 'Llama ahora al 112' : 'Esto, mejor por teléfono y ahora'}</b><p>${s.urgente === 'grave' ? 'Si cuesta respirar o tragar, no esperes a la clínica.' : 'Por lo que cuentas, llámanos y dinos qué pasa. Si la clínica está cerrada y va a más, acude a urgencias.'}</p><a class="btn" href="${s.urgente === 'grave' ? 'tel:112' : tel()}">${s.urgente === 'grave' ? 'Llamar al 112' : 'Llamar al ' + D.empresa.telefono}</a></div>`;
    const eq = D.colecciones.equipo.filas, foto = f => `web/fotos/${f}.webp`; let quien = '', resumen = [];
    (s.areas.length ? s.areas.map(k => AREAS[k]) : [GENERAL]).forEach(a => {
      resumen.push(a.n); const ps = (a.p || []).map(id => eq.find(e => e.id === id)).filter(Boolean);
      if (ps.length) ps.forEach(p => quien += `<div class="persona"><img src="${foto(p.foto)}" alt="${p.nombre}" width="96" height="112"><div><b><a class="sub" href="#/equipo/${p.id}">${p.nombre}</a></b><p>${p.cargo}</p></div></div>`);
      else quien += `<div class="persona"><img src="${foto(a.a === 'odontopediatria' ? 'sala-espera-sofas' : a.a ? 'gabinete' : 'recepcion')}" alt="" width="96" height="112" style="object-position:${a.a ? '55%' : '88%'} 50%"><div><b>${a.a ? `<a class="sub" href="#/tratamientos/${a.a}">${a.n}</a>` : a.n}</b><p>${a.d[0].toUpperCase() + a.d.slice(1)}. Quién te atiende, te lo dicen al pedir la visita.</p></div></div>`;
    });
    h += `<div class="fila"><h3>Quién suele atenderlo</h3><div class="quien">${quien}</div></div><div class="fila"><h3>Qué haremos ese día</h3><ol class="pasos"><li>Hablar de tu estado de salud${s.miedo ? ' y de ese miedo' : ''}.</li><li>Explorar la boca en detalle, con un estudio radiográfico.</li><li>Darte el diagnóstico y las opciones, para decidirlo contigo.</li></ol></div>`;
    const msj = `Hola, me gustaría pedir una primera visita.\nQué me pasa: ${texto.trim()}\nÁrea: ${resumen.join(' y ')}${s.miedo ? '\nMe da miedo el dentista.' : ''}`;
    h += `<div class="fila"><h3>${ejemplo ? 'El resumen de este ejemplo' : 'Tu resumen'}</h3><p class="resumen">${seguro(msj)}</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${D.empresa.whatsapp}?text=${encodeURIComponent(msj)}">Enviarlo por WhatsApp</a></div>`;
    caja.innerHTML = `<div class="cambia">${h}</div>`; if (window.ScrollTrigger) ScrollTrigger.refresh(); return s;
  }
  function prepara() {
    const f = $('#cuenta'), ta = $('#pasa'); if (!f) return; const ej = 'Me falta una muela y me da miedo el dentista'; ta.value = ej; escribe(ej, true);
    f.addEventListener('submit', e => { e.preventDefault(); if (ta.value.trim().length < 3) { ta.focus(); return; } escribe(ta.value); if (innerWidth < 861) irA($('#sale').getBoundingClientRect().top + scrollY - 90); });
    $$('.chips button').forEach(b => b.addEventListener('click', () => { ta.value = b.textContent; escribe(b.textContent); })); ta.addEventListener('focus', () => { if (ta.value === ej) ta.select(); });
  }

  /* ---------- el asistente pasa antes por las mismas reglas de urgencia ---------- */
  const aviso = t => { const g = analiza(t).urgente; return !g ? '' : g === 'grave' ? '<b>Llama ahora al <a href="tel:112">112</a>.</b> Si cuesta respirar o tragar, no esperes a la clínica.' : `<b>Llámanos al <a href="${tel()}">${D.empresa.telefono}</a></b> y dinos qué pasa. Si la clínica está cerrada y va a más, acude a urgencias.`; };
  function vigila() {
    const r = MOTOR.responder; MOTOR.responder = t => aviso(t) || r(t);
    document.addEventListener('submit', e => {
      const c = e.target.closest('.m-chat'); if (!c) return; const i = $('input', c), t = i.value.trim(), a = t && aviso(t); if (!a) return; e.preventDefault(); e.stopImmediatePropagation(); i.value = '';
      const m = $('.m-mensajes', c), dice = (cl, h, texto) => { const d = document.createElement('div'); d.className = cl; texto ? d.textContent = h : d.innerHTML = h; m.append(d); m.scrollTop = m.scrollHeight; }; dice('m-yo', t, true); dice('m-el', a);
    }, true);
  }

  /* ---------- arranque ---------- */
  document.addEventListener('motor:listo', () => {
    prepara(); vigila();
    const mueve = !quieto && window.gsap && window.ScrollTrigger; if (mueve) gsap.registerPlugin(ScrollTrigger);
    if (mueve && window.Lenis && matchMedia('(hover:hover) and (pointer:fine)').matches) { lenis = new Lenis({ lerp: .11 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    if (mueve) visita(); else { cuerpo.classList.remove('enportada'); $$('.pantalla .puerta').forEach(p => p.hidden = true); }
    dibujos();
    // dentadura
    const filas = $$('.lista .tr'), mod = $('.modelo'), dent = window.THREE && window.Dentadura ? Dentadura($('canvas', mod)) : null, marc = $('.marcador'), zona = $('#zona');
    const pon = i => { if (dent) dent.ver(i); marc.textContent = i + 1; const f = D.colecciones.tratamientos.filas[i]; zona.textContent = `${i + 1} / ${filas.length}  ${f ? f.nombre : ''}`; };
    if (dent) dent.alPintar = m => marc.style.transform = `translate(${m.x * mod.clientWidth}px,${m.y * mod.clientHeight}px)`; else marc.hidden = true;
    pon(0); $$('[data-gira]').forEach(b => { b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('click', () => dent && dent.girar(+b.dataset.gira)); });
    if (window.IntersectionObserver) { const o = new IntersectionObserver(l => l.forEach(e => e.isIntersecting && pon(filas.indexOf(e.target))), { rootMargin: '-52% 0px -46% 0px' }); filas.forEach(f => o.observe(f));
      new IntersectionObserver(([e]) => cuerpo.classList.toggle('encierre', e.isIntersecting), { rootMargin: '0px 0px -12% 0px' }).observe($('#contacto')); new IntersectionObserver(([e]) => cuerpo.classList.toggle('enhoja', e.isIntersecting), { rootMargin: '-30% 0px -8% 0px' }).observe($('.hoja')); }
    if (mueve) {
      gsap.to('.lista>i', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.lista', start: 'top 55%', end: 'bottom 55%', scrub: true } });
      $$('.caso img').forEach(i => gsap.from(i, { clipPath: 'inset(0 50% 0 50%)', ease: 'none', scrollTrigger: { trigger: i, start: 'top 90%', end: 'top 45%', scrub: .4 } }));
      $$('.gente .f').forEach((f, i) => gsap.from(f, { clipPath: 'inset(100% 0 0 0)', duration: .9, ease: 'power3.out', delay: (i % 2) * .08, scrollTrigger: { trigger: f, start: 'top 88%' } }));
      gsap.from('.grupo img', { scale: .86, ease: 'none', scrollTrigger: { trigger: '.grupo', start: 'top 95%', end: 'top 25%', scrub: .4 } });
      gsap.from('.cierre h2 span', { xPercent: -14, ease: 'none', scrollTrigger: { trigger: '.cierre', start: 'top 95%', end: 'top 20%', scrub: .5 } }); gsap.from('.cierre h2 em', { xPercent: 14, ease: 'none', scrollTrigger: { trigger: '.cierre', start: 'top 95%', end: 'top 20%', scrub: .5 } });
      const re = () => ScrollTrigger.refresh(); document.fonts && document.fonts.ready.then(re); addEventListener('load', re);
    }
    const menu = $('#menu'); new MutationObserver(() => cuerpo.classList.toggle('conmenu', !menu.hidden)).observe(menu, { attributes: true });
    const ficha = () => setTimeout(() => { const f = $('[data-inicio]').hidden; cuerpo.classList.toggle('enportada', !f && mueve && u < .3); if (f) cuerpo.classList.remove('envisita', 'encierre'); else if (mueve) { ScrollTrigger.refresh(); cuerpo.classList.toggle('envisita', scrollY < vis.offsetTop + vis.offsetHeight - innerHeight); } }, 60);
    addEventListener('hashchange', ficha); document.addEventListener('motor:pagina', ficha); ficha();
  });
})();
