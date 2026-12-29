(() => {
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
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
    caja.innerHTML = `<div class="cambia">${h}</div>`; return s;
  }
  function prepara() {
    const f = $('#cuenta'), ta = $('#pasa'); if (!f) return;
    const va = () => { escribe(ta.value); const r = $('#sale').getBoundingClientRect(); if (r.top > innerHeight * .55 || r.top < 80) scrollTo({ top: r.top + scrollY - 100, behavior: MOTOR.reducido ? 'auto' : 'smooth' }); };
    f.addEventListener('submit', e => { e.preventDefault(); if (ta.value.trim().length < 3) { ta.focus(); return; } va(); });
    $$('.chips button').forEach(b => b.addEventListener('click', () => { ta.value = b.textContent; va(); }));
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

  /* ---------- tratamientos: al pasar por encima cambia la foto ---------- */
  function lista() {
    const filas = $$('#tratamientos .tr'); if (!filas.length) return;
    const pon = f => filas.forEach(x => x.classList.toggle('act', x === f)); pon(filas[0]);
    filas.forEach(f => { f.addEventListener('pointerenter', e => e.pointerType === 'mouse' && pon(f)); f.addEventListener('focus', () => pon(f)); });
  }
  /* ---------- preguntas frecuentes: las mismas que contesta el asistente ---------- */
  function preguntas() {
    const c = $('#faq'); if (!c) return;
    const van = ['¿Cómo es la primera visita?', '¿Cuánto cuesta?', '¿Hacéis ortodoncia invisible?', '¿Atendéis a niños?', 'Me da miedo el dentista'];
    const enlaces = t => seguro(t).replace(/\[([^\]]+)\]\((#[^)]*)\)/g, '<a class="sub" href="$2">$1</a>');
    c.innerHTML = van.map(p => D.preguntas.find(x => x.p === p)).filter(Boolean).map(x => '<details><summary>' + seguro(x.p) + '</summary><p>' + enlaces(x.r) + '</p></details>').join('');
  }
  document.addEventListener('motor:listo', () => { prepara(); vigila(); lista(); preguntas(); });
})();
