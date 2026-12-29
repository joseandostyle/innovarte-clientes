/* Catálogo: filtros, «Buscador de máquinas» y la rueda de trabajos */
(function () {
  const sin = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const esc = s => String(s || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const PROCESOS = ['', 'Cortado', 'Preparado y aparado', 'Montado', 'Acabado', 'Compresores', 'Refrigeración'];
  let M = [];
  const est = { pro: '', estado: '', marca: '', q: '', n: 24 };
  const delProceso = (m, p) => !p || (p === 'Preparado y aparado' ? /^(Preparado|Aparado)$/.test(m.familia) : m.familia === p);
  // Diccionario del oficio: lo que dice el cliente -> los tipos de máquina que lo hacen
  const OFICIO = [
    [/desp(e|ie)g|pegar.*(suela|piso)|(suela|piso).*pega|\bpega(r|do)?\b/, /reactivador|prensa|dar cola|encolado|cola al agua/, 'para que el piso agarre'],
    [/arruga/, /arruga/, 'para alisar la piel'],
    [/\bcola\b|encolar/, /cola|encolado/, 'para dar cola'],
    [/monta.*(punta|puntera)|puntera/, /puntas|punteras|topes/, 'para la puntera'],
    [/monta.*(talon|lados)|enfranque/, /montar talones|enfranque/, 'para montar el talón'],
    [/moldea|dar forma/, /moldear|conformar|conformado/, 'para dar forma'],
    [/\bcorta|troquel|cuchilla/, /troqueladora|corte automatico/, 'para cortar'],
    [/tacon/, /tacones/, 'para el tacón'],
    [/logo|marcar el nombre|timbr|grab/, /timbrar|transfer|grabar/, 'para marcar la piel'],
    [/talla|numer/, /numerar|timbrar/, 'para marcar la talla'],
    [/polvo/, /polvo/, 'para recoger el polvo'],
    [/\baire\b|compresor/, /compresor/, 'para dar aire comprimido'],
    [/\bcalor en|nave|refriger|refrescar|ventila/, /refriger/, 'para refrescar la nave'],
    [/fina|grosor|rebaj|divid|adelgaz/, /rebajar|dividir/, 'para el grosor de la piel'],
    [/bota/, /bota/, 'para botas'],
    [/horma/, /horma/, 'para trabajar con la horma'],
    [/brillo|cepill|limpi|acaba/, /cepillar|limpiar/, 'para acabar el zapato'],
    [/costura|coser/, /costura|coser|ultrasonido/, 'para la costura'],
    [/lija/, /lijar|cardar/, 'para lijar'],
    [/olor|desinfect|higien/, /ozono|higien/, 'para higienizar'],
    [/recambio|repuesto|consumible|cuchillas|clavos|filtro/, /consumibles|repuestos/, 'para reponer'],
  ];
  const VACIAS = new Set('a al algo alguna con cual de del el en es esta hacer hay la las le lo los maquina maquinas me mi necesito para por que quiero quitar se si su sus tengo tiene un una unas unos y ya busco nueva nuevas restaurada restauradas ocasion usada seminueva marca modelo ref piel zapato zapatos'.split(' '));
  // «bc700», «BC-700» y «BC 700» son lo mismo: se compara sin espacios, guiones ni barras, desde el principio de una palabra del nombre o de la referencia
  const trozos = s => sin(s).split(/[^a-z0-9]+/).filter(Boolean), indice = new WeakMap();
  const codigos = m => { const clave = m.nombre + '|' + m.ref; let x = indice.get(m); if (!x || x.clave !== clave) { x = { clave, l: [m.nombre, m.ref].flatMap(s => { const t = trozos(s); return t.map((_, i) => t.slice(i)); }) }; indice.set(m, x); } return x.l; };
  const empieza = (m, p) => codigos(m).some(t => t.join('').startsWith(p));
  const exacto = (m, p) => codigos(m).some(t => t.some((_, i) => t.slice(0, i + 1).join('') === p));
  // Junta los trozos seguidos que forman un modelo del catálogo: «k73 ti» -> «k73ti»
  function juntar(q) {
    const t = trozos(q), r = [];
    for (let i = 0; i < t.length;) { let n = Math.min(4, t.length - i); for (; n > 1; n--) { const p = t.slice(i, i + n).join(''); if (/\d/.test(p) ? /[a-z]/.test(p) && M.some(m => empieza(m, p)) : M.some(m => codigos(m).some(c => c[0] === p))) break; } r.push(t.slice(i, i + n).join('')); i += n; }
    return r;
  }
  function entender(q) {
    const t = sin(q).trim(); if (!t) return null;
    const r = { motivo: '', estado: '', marca: '', prueba: null };
    if (/restaurad/.test(t)) r.estado = 'Restaurada'; else if (/\bnuev/.test(t)) r.estado = 'Nueva'; else if (/ocasion|usada|segunda mano/.test(t)) r.estado = 'Ocasión';
    for (const m of [...new Set(M.map(m => m.marca))]) { const k = sin(m); if (k !== 'otras' && k !== 'moya maquinaria' && (new RegExp('\\b' + k.replace(/[^a-z0-9 ]/g, '.') + '\\b')).test(t)) r.marca = m; }
    const todo = m => sin([m.nombre, m.tipo, m.marca, m.ref, m.familia].join(' '));
    const regla = OFICIO.find(o => o[0].test(t));
    const palabras = juntar(t).filter(p => p.length > 1 && !VACIAS.has(p) && !sin(r.marca).split(' ').includes(p));
    const literal = m => palabras.length && palabras.every(p => todo(m).includes(p.replace(/s$/, '')) || (/\d/.test(p) && empieza(m, p)));
    if (M.some(literal)) r.prueba = literal;
    else if (regla) { r.prueba = m => regla[1].test(sin(m.nombre + ' ' + m.tipo)); r.motivo = regla[2]; }
    else if (palabras.length) r.prueba = m => palabras.some(p => p.length > 3 && todo(m).includes(p.replace(/(es|s)$/, '')));
    else r.prueba = () => true;
    return r;
  }
  // El asistente: si le nombran un modelo o una marca del catálogo, enseña sus fichas. Lo demás lo contesta el motor
  function deCatalogo(q) {
    const t = sin(q); if (/repar|averi|arregl|\brot[ao]|recambi|repuest|consumib|servicio|manten|revis|normativ|segurid|instal|compran|vender|tasa|tarda|plazo|entrega|envio|transport|horari|abr[ei]|abiert/.test(t)) return '';
    const p = juntar(t), modelo = p.filter(x => /\d/.test(x) && /[a-z]/.test(x) && M.some(m => empieza(m, x)));
    const marca = [...new Set(M.map(m => m.marca))].find(m => m !== 'Otras' && m !== 'Moya Maquinaria' && (' ' + trozos(q).join(' ') + ' ').includes(' ' + trozos(m).join(' ') + ' ')) || (/\b(bc|elettrotecnica)\b/.test(t) ? 'Elettrotecnica BC' : '');
    if (!modelo.length && !marca) return '';
    let L = M.filter(m => modelo.length ? modelo.some(x => empieza(m, x)) : m.marca === marca); const justas = L.filter(m => modelo.some(x => exacto(m, x))); if (justas.length) L = justas; if (!L.length) return '';
    const busca = modelo.length ? modelo[0] : marca;
    return (L.length === 1 ? 'Sí, está en el catálogo:' : `Sí, hay ${L.length}${modelo.length ? '' : ' de ' + esc(marca)} en el catálogo${L.length > 3 ? '. Por ejemplo' : ''}:`) + L.slice(0, 3).map(m => `<br><a href="#/maquinas/${esc(m.id)}">${esc(m.nombre)}</a>${sin(m.nombre).endsWith(sin(m.estado)) ? '' : ', ' + esc(m.estado.toLowerCase())}${m.disponible === 'Reservada' ? ', reservada' : ''}.`).join('') + (L.length > 3 ? `<br><a href="#/catalogo" data-prueba="${esc(busca)}">Ver las ${L.length}</a>.` : '') + (/preci|cuest|cuant|vale|presupuest/.test(t) ? '<br>Para el precio, <a href="#contacto">escríbanos</a> y se lo damos.' : '');
  }
  document.addEventListener('submit', ev => {
    const f = ev.target.closest('#m-chat form'); if (!f) return; const i = f.querySelector('input'), r = deCatalogo(i.value); if (!r) return;
    ev.preventDefault(); ev.stopPropagation(); const c = document.querySelector('#m-chat .m-mensajes'), di = (k, h) => { const d = document.createElement('div'); d.className = k; d.innerHTML = h; c.append(d); c.scrollTop = c.scrollHeight; };
    di('m-yo', esc(i.value.trim())); i.value = ''; setTimeout(() => di('m-el', r), MOTOR.reducido ? 0 : 380);
  }, true);
  const foto = m => { if (!m.foto) return '<span class="sinfoto">Pídanos la foto</span>'; const f = (window.FOTOS || {})[m.foto] || [700, 700]; const src = /^(data:|https?:|blob:)/.test(m.foto) ? m.foto : `web/fotos/${m.foto}.webp`; return `<img src="${esc(src)}" alt="${esc(m.nombre)}" width="${f[0]}" height="${f[1]}" loading="lazy" decoding="async">`; };
  const carta = (m, por) => `<a href="#/maquinas/${esc(m.id)}">${foto(m)}<div><h3>${esc(m.nombre)}</h3><p><b>${esc(m.estado)}</b>${m.disponible === 'Reservada' ? ', reservada' : ''}${m.ref ? '. Ref. ' + esc(m.ref) : ''}</p>${por ? `<p class="por">Sale ${esc(por)}</p>` : ''}<p>${esc(m.precio || 'Consúltenos el precio')}</p></div></a>`;
  function pintar() {
    const cat = document.getElementById('cat'); if (!cat) return;
    const e = entender(est.q), pasa = (m, sinPro) => (sinPro || delProceso(m, est.pro)) && (!est.estado || m.estado === est.estado) && (!est.marca || m.marca === est.marca) && (!e || (e.prueba(m) && (!e.estado || m.estado === e.estado) && (!e.marca || m.marca === e.marca)));
    const L = M.filter(m => pasa(m));
    cat.querySelector('#f-pro').innerHTML = PROCESOS.map(p => `<button type="button" data-p="${p}" aria-pressed="${p === est.pro}">${p || 'Todas'}<span>${M.filter(m => pasa(m, true) && delProceso(m, p)).length}</span></button>`).join('');
    const mar = cat.querySelector('#f-mar'); if (mar.options.length < 2) [...new Set(M.map(m => m.marca))].filter(m => m !== 'Otras').sort((a, b) => a.localeCompare(b, 'es')).forEach(m => mar.add(new Option(m, m)));
    mar.value = est.marca; cat.querySelector('#f-est').value = est.estado; const inp = cat.querySelector('input[name=q]'); if (document.activeElement !== inp) inp.value = est.q;
    cat.querySelector('#f-dice').innerHTML = `<b>${L.length} ${L.length === 1 ? 'máquina' : 'máquinas'}</b>${est.q ? ` para «${esc(est.q)}»` : ''}`;
    cat.querySelector('#rej').innerHTML = L.length ? L.slice(0, est.n).map(m => carta(m, e && e.motivo)).join('') : '<div class="nada"><h2>No hay máquinas con esa búsqueda</h2><p>Entran máquinas a menudo. Díganos cuál busca y lo consultamos.</p><a class="btn rojo" href="#contacto">Pedir una máquina</a></div>';
    cat.querySelector('#mas').hidden = L.length <= est.n;
  }
  function parecidas() {
    const c = document.getElementById('parecidas'); if (!c) return; const id = decodeURIComponent(location.hash.split('/')[2] || ''), y = M.find(m => m.id === id); if (!y) return;
    const p = m => (m.tipo === y.tipo ? 4 : 0) + (m.familia === y.familia ? 2 : 0) + (m.marca === y.marca ? 1 : 0);
    c.innerHTML = M.filter(m => m.id !== id).sort((a, b) => p(b) - p(a)).slice(0, 4).map(m => carta(m)).join('');
  }
  document.addEventListener('submit', ev => { const f = ev.target.closest('[data-busca]'); if (!f) return; ev.preventDefault(); Object.assign(est, { q: f.q.value.trim(), pro: '', estado: '', marca: '', n: 24 }); if (document.activeElement) document.activeElement.blur(); if (document.getElementById('cat')) pintar(); else location.hash = '#/catalogo'; });
  document.addEventListener('click', ev => {
    const t = ev.target.closest('a,button'); if (!t) return;
    if (t.dataset.prueba) { Object.assign(est, { q: t.dataset.prueba, pro: '', estado: '', marca: '', n: 24 }); pintar(); }
    else if (t.dataset.p !== undefined && t.closest('#f-pro')) { est.pro = t.dataset.p; est.n = 24; pintar(); }
    else if (t.id === 'mas') { est.n += 24; pintar(); }
    else if (t.dataset.proceso !== undefined || t.dataset.estado) { Object.assign(est, { q: '', pro: t.dataset.proceso || '', estado: t.dataset.estado || '', marca: '', n: 24 }); if (document.getElementById('cat')) pintar(); }
    else if (t.dataset.asunto !== undefined) { const h = document.querySelector('[data-paginas] h1'), y = M.find(m => location.hash.endsWith('/' + m.id)); const a = document.getElementById('asunto'); if (a) a.value = y ? y.nombre + (y.ref && !y.nombre.includes(y.ref) ? ` (ref. ${y.ref})` : '') : (location.hash.split('/')[2] || '').replace(/-/g, ' ').replace(/^./, c => c.toUpperCase()) || (h && h.textContent); }
  }, true);
  document.addEventListener('change', ev => { if (ev.target.id === 'f-est') est.estado = ev.target.value; else if (ev.target.id === 'f-mar') est.marca = ev.target.value; else return; est.n = 24; pintar(); });
  document.addEventListener('motor:pagina', () => { pintar(); parecidas(); });

  // La lista de la rueda
  const TRABAJOS = [['Reactivar la cola', /^Reactivador/], ['Cortar', /^(Troqueladora|Corte automático)/], ['Montar puntas', /^Montar puntas/], ['Marcar y timbrar', /^(Timbrar|Transfer|Grabar)/], ['Moldear', /^Moldear/], ['Prensar el piso', /^Prensa/], ['Dar aire', /^Compresor/]];
  window.CATALOGO = { elegir: null, trabajos: TRABAJOS, listo: false };
  function rueda() {
    const ol = document.getElementById('lista'), sal = document.getElementById('salen'); if (!ol) return;
    ol.innerHTML = TRABAJOS.map((t, i) => `<li><button type="button" data-t="${i}" aria-pressed="false"><i>0${i + 1}</i><b>${t[0]}</b><span>${M.filter(m => t[1].test(m.tipo)).length}</span></button></li>`).join('');
    let ahora = -1;
    CATALOGO.elegir = i => { if (i === ahora) return; ahora = i; [...ol.querySelectorAll('button')].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const b = ol.querySelectorAll('button')[i]; if (ol.scrollWidth > ol.clientWidth + 4) ol.scrollTo({ left: b.parentNode.offsetLeft - 20, behavior: MOTOR.reducido ? 'auto' : 'smooth' });
      sal.innerHTML = M.filter(m => TRABAJOS[i][1].test(m.tipo)).slice(0, 3).map(m => `<a class="sale" href="#/maquinas/${esc(m.id)}">${foto(m).replace('loading="lazy" ', '')}<span>${esc(m.nombre)}<em>${esc(m.estado)}</em></span></a>`).join(''); document.dispatchEvent(new CustomEvent('rueda', { detail: i })); };
    ol.addEventListener('click', ev => { const b = ev.target.closest('[data-t]'); if (b) { CATALOGO.tocada = true; CATALOGO.elegir(+b.dataset.t); } });
    CATALOGO.elegir(0); CATALOGO.listo = true;
  }
  function servicios() {
    const S = MOTOR.fichas('servicios'), $ = i => document.getElementById(i); let k = 0; if (!S.length || !$('cambia')) return;
    const ir = d => { k = (k + d + S.length) % S.length; const s = S[k], caja = $('cuadro'), vieja = caja.querySelector('img:last-of-type'), n = new Image(); n.src = `web/fotos/${s.foto}.webp`; n.alt = s.nombre; n.style.opacity = 0; $('cambia').classList.add('fuera');
      const pon = () => { caja.append(n); requestAnimationFrame(() => requestAnimationFrame(() => { n.style.opacity = 1; })); setTimeout(() => { vieja.remove(); }, 380); setTimeout(() => { $('s-nom').textContent = s.nombre; $('s-corto').textContent = s.corto; $('s-ir').href = '#/servicios/' + s.id; $('cambia').classList.remove('fuera'); }, 200); }; n.decode ? n.decode().then(pon, pon) : pon(); };
    const ul = $('s-lista'); ul.innerHTML = S.map((s, i) => `<li><button type="button" data-s="${i}" aria-pressed="${!i}">${esc(s.nombre)}</button></li>`).join('');
    const va = d => { if (!d) return; ir(d); ul.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === k)); };
    ul.addEventListener('click', ev => { const b = ev.target.closest('[data-s]'); if (b) va(+b.dataset.s - k); }); window.DEDO && DEDO($('centro'), va);
  }
  function listo() {
    M = MOTOR.fichas('maquinas').filter(m => m.disponible !== 'Vendida');
    document.querySelectorAll('[data-n]').forEach(e => { const k = e.dataset.n; e.textContent = k === 'Restaurada' ? M.filter(m => m.estado === k).length : M.filter(m => delProceso(m, k)).length; });
    document.querySelectorAll('[data-cuenta]').forEach(e => { const k = e.dataset.cuenta; e.dataset.fin = k === 'todas' ? M.length : k === 'Restaurada' ? M.filter(m => m.estado === k).length : k; e.textContent = e.dataset.fin; });
    const h = document.querySelector('#titular h1'), p = h.textContent.split(/,\s+/); if (p.length > 1) h.innerHTML = `<span>${esc(p[0])}, </span><span>${esc(p.slice(1).join(', '))}</span>`; else h.innerHTML = `<span>${esc(p[0])}</span>`;
    rueda(); servicios(); pintar(); parecidas(); document.dispatchEvent(new Event('catalogo:listo'));
  }
  if (window.MOTOR && MOTOR.datos && document.querySelector('#titular h1').childElementCount === 0 && MOTOR.fichas && MOTOR.listo) listo(); else document.addEventListener('motor:listo', listo);
  window.__catalogo = listo;
})();
