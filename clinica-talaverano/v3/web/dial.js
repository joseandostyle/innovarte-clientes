/* El dial de tratamientos, el círculo de la primera visita y la tabla de motivos. Nada va atado al scroll. */
(() => {
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)], D = window.DATOS;

  function dial() {
    const caja = $('.dial'); if (!caja) return;
    const bot = $$('.nom button', caja), img = $$('.rue img', caja), art = $$('.expl article', caja), ray = $$('.rue line', caja), rue = $('.rue', caja), N = bot.length; let en = -1;
    const pon = k => {
      k = (k + N) % N; if (k === en) return; rue.style.setProperty('--dir', k > en ? 1 : -1); en = k;
      bot.forEach((b, i) => { b.setAttribute('aria-selected', i === k); b.tabIndex = i === k ? 0 : -1; });
      img.forEach((x, i) => x.classList.toggle('on', i === k)); art.forEach((x, i) => x.classList.toggle('on', i === k));
      const T = ray.length, de = Math.round(T * k / N), cu = Math.round(T / N);
      ray.forEach((l, i) => { const q = (i - de + T) % T; l.style.setProperty('--k', q < cu ? q : 0); l.classList.toggle('on', q < cu); });
    };
    $$('[data-n]', caja).forEach((x, i) => { x.textContent = String(i + 1).padStart(2, '0'); });
    bot.forEach((b, i) => {
      b.addEventListener('click', () => pon(i));
      b.addEventListener('keydown', e => { const p = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!p) return; e.preventDefault(); pon(en + p); bot[en].focus(); });
    });
    // con el dedo o arrastrando, la rueda pasa al siguiente
    let x0 = null; rue.addEventListener('pointerdown', e => { x0 = e.clientX; });
    addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 36) pon(en + (dx < 0 ? 1 : -1)); });
    addEventListener('pointercancel', () => { x0 = null; });
    $$('.expl .mono', caja).forEach(x => { if (x.textContent.trim() === 'Consúltanos') x.textContent = 'El especialista te lo decimos al pedir la visita'; });
    pon(0);
  }

  function circulo() {
    const c = $('.cir'); if (!c) return; const bot = $$('button', c), arc = $$('circle', c), tx = $$('.tx p', c); let en = 0, t;
    const pon = k => { en = k; [bot, arc, tx].forEach(l => l.forEach((x, i) => x.classList.toggle('on', i === k))); };
    bot.forEach((b, i) => b.addEventListener('click', () => { clearInterval(t); pon(i); })); pon(0);
    new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); c.classList.add('va'); if (MOTOR.reducido) return; let n = 0; t = setInterval(() => { pon((en + 1) % 3); if (++n === 3) clearInterval(t); }, 4200); }, { threshold: .45 }).observe(c);
  }

  function motivos() {
    const c = $('#sintomas'); if (!c || !D.sintomas) return; const T = D.colecciones.tratamientos.filas, E = D.colecciones.equipo.filas;
    const s = t => String(t).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]));
    c.innerHTML = D.sintomas.map(m => {
      const a = T.find(x => x.id === m.area), q = m.quien.map(id => E.find(x => x.id === id)).filter(Boolean); if (!a) return '';
      return `<details name="motivo"><summary class="cols"><b>${s(m.que)}</b><span class="a mono">${s(a.nombre)}</span><span class="q mono">${q.length ? q.map(x => s(x.nombre)).join('<br>') : 'Te lo decimos al pedir la visita'}</span><i class="mas"></i></summary><div class="den"><p>${s(a.corto)}</p><a class="blo lil" href="#/tratamientos/${a.id}"><span>Ver ${s(a.nombre.toLowerCase())}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg></a>${q.length ? `<div class="caras">${q.map(x => `<a href="#/equipo/${x.id}" aria-label="${s(x.nombre)}"><img src="web/fotos/${x.foto}.webp" alt="" width="96" height="112" loading="lazy"></a>`).join('')}</div>` : ''}</div></details>`;
    }).join('');
  }

  document.addEventListener('motor:listo', () => { dial(); circulo(); motivos(); });
})();
