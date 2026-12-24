PLG.secciones.portada = () => { const c = PLG.cartas[0], p = PLG.estrella; return `
<section class="hero" data-tinte style="--fondo:${c.fondo};--tinta:${c.tinta}">
  <div class="hero-dentro">
    <h1>Dile <span>«te quiero»</span> sin morirte de vergüenza</h1>
    <div class="hero-sobre">${PLG.sobre(c, p)}</div>
    <div class="hero-pie">
      <p>Flores de jabón, planes de bañera y la dedicatoria que tú no sabrías escribir.</p>
      <a class="boton" href="#/regalo/${p.id}">${PLG.esc(PLG.destacadoBoton || 'Ver el regalo')}</a>
      <button class="otra" type="button" data-otra>Leer otra</button>
    </div>
  </div>
</section>`; };

PLG.secciones.destacado = () => { const p = PLG.estrella; return `
<section class="ancho destacado">
  <a class="destacado-foto" href="#/regalo/${p.id}" tabindex="-1" aria-hidden="true">${PLG.imagen(p, { ya: true })}</a>
  <div><h2>${PLG.esc(p.nombre)}</h2><p class="frase">${PLG.esc(p.frase)}</p>
  <div class="fila"><a class="boton" href="#/regalo/${p.id}">${PLG.esc(PLG.destacadoBoton || 'Ver el regalo')}</a><p class="precio">${PLG.precio(p)}</p></div></div>
</section>`; };

PLG.secciones.situaciones = () => { const casos = PLG.situaciones.filter(s => PLG.producto(s.producto)); if (!casos.length) return ''; return `
<section class="ancho situaciones" id="situaciones">
  <h2>¿Qué ha pasado esta vez?</h2>
  <div class="casos">${casos.map((s, i) => { const p = PLG.producto(s.producto), a = `#/regalo/${p.id}${s.carta ? '/' + s.carta : ''}`; return `
    <details name="caso" ${i ? '' : 'open'}><summary><span>${PLG.esc(s.titulo)}</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7.5 10 13.5 16 7.5"/></svg></summary>
      <div class="caso">
        <a class="caso-foto" href="${a}" tabindex="-1" aria-hidden="true">${PLG.imagen(p)}</a>
        <div><p class="consejo">${PLG.esc(s.consejo)}</p>
        <div class="fila"><a class="boton" href="${a}">Ver este regalo</a><p class="precio">${PLG.precio(p)}</p></div></div>
      </div></details>`; }).join('')}
  </div>
</section>`; };

PLG.secciones.cartas = () => PLG.dedicatoria.activa ? `
<section class="cartas" id="cartas">
  <div class="ancho cartas-cab"><h2>Dedicatorias que nos habría gustado firmar</h2>
  <p>Eliges una con tu regalo, o la escribes tú. Te la llevas como imagen para enviarla o imprimirla.</p></div>
  <ul class="cartas-fila" tabindex="0" aria-label="Dedicatorias">${PLG.cartas.map(c => `
    <li style="--fondo:${c.fondo};--tinta:${c.tinta}"><a href="#/regalo/${PLG.estrella.id}/${c.id}">
      <span class="pliegue" aria-hidden="true"></span>
      <strong>${PLG.esc(c.para)}</strong><span class="cartas-texto">${PLG.esc(c.texto)}</span><span class="cartas-accion">Usar esta</span></a></li>`).join('')}
  </ul>
</section>` : '';

/* Qué son las flores de jabón: dicho claro, para que nadie espere rosas naturales. */
PLG.secciones.jabon = () => { const p = PLG.producto('tres-rosas'); return p ? `
<section class="jabon">
  <div class="jabon-foto">${PLG.imagen(p)}</div>
  <div class="jabon-texto"><h2>No se riegan. Se bañan.</h2>
    <p class="frase">Son flores hechas de jabón, no naturales. Por eso no necesitan agua hasta que les toca bañera.</p>
    <dl><div><dt>Para mirarlas</dt><dd>Se quedan en su papel o en su caja, sin jarrón.</dd></div>
    <div><dt>Para usarlas</dt><dd>Una o dos en el agua caliente de la bañera, y se van deshaciendo.</dd></div></dl>
    <div class="fila"><a class="boton" href="#/regalo/${p.id}">Ver estas tres</a><p class="precio">${PLG.precio(p)}</p></div></div>
</section>` : ''; };

PLG.secciones.cierre = () => `
<section class="cierre">
  <picture><source media="(max-width:759px)" srcset="img/sofa-movil.webp"><img src="img/sofa-1200.webp" width="1200" height="896" loading="lazy" decoding="async" alt="Un sofá verde a la mañana siguiente: manta arrugada, una porción de pizza, dos tazas y un calcetín"></picture>
  <div class="cierre-texto ancho"><h2>El 14 de febrero cae en domingo</h2>
  <p>No vale decir que estabas trabajando.</p>
  <a class="boton claro" href="#/regalos">Ver todos los regalos</a></div>
</section>`;
