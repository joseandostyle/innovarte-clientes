(() => {
const detalles = p => `
  <div class="ancho ficha-mas">
    <div><h2>Qué te llega</h2><ul class="lleva">${p.lleva.map(x => `<li>${PLG.esc(x)}</li>`).join('')}</ul></div>
    <div><h2>Los datos</h2><dl>${Object.entries(p.detalles).map(([k, v]) => `<div><dt>${PLG.esc(k)}</dt><dd>${PLG.marca(v)}</dd></div>`).join('')}</dl></div>
    <div><h2>Envío y cambios</h2><p>De 2 a 5 días laborables en península. Llega en su caja de envío, sin envolver para regalo. Lo tienes todo en <a href="#/envios">envíos</a> y <a href="#/devoluciones">devoluciones</a>.</p></div>
  </div>`;

/* La dedicatoria, en todas las fichas: se elige o se escribe, y se ve en el sobre. */
const dedicatoria = id => { if (!PLG.dedicatoria.activa) return ''; const c = PLG.carta(id); return `
  <section class="dedicatoria" data-tinte style="--fondo:${c.fondo};--tinta:${c.tinta}">
    <div class="ancho dedicatoria-dentro">
      <div class="dedicatoria-vista">${PLG.sobre(c)}</div>
      <fieldset class="opcion"><legend><h2>Y ahora, ponle palabras</h2></legend>
        <p class="como">${PLG.esc(PLG.dedicatoria.comoLlega)}</p>
        <div class="elige-carta">${[...PLG.cartas, ...(PLG.cartaPropia.activa ? [PLG.cartaPropia] : [])].map(x => `
          <label style="--f:${x.fondo};--t:${x.tinta}"><input type="radio" name="carta" value="${x.id}" ${x.id === c.id ? 'checked' : ''}><span>${x.id === 'propia' ? 'La escribo yo' : PLG.esc(x.para)}</span></label>`).join('')}</div>
        <div class="propia" data-propia hidden><label for="texto-propio">Tu dedicatoria</label>
          <textarea id="texto-propio" name="texto" rows="3" maxlength="${PLG.cartaPropia.maximo}" placeholder="${PLG.esc(PLG.cartaPropia.ejemplo)}"></textarea>
          <p><span data-cuenta>0</span> de ${PLG.cartaPropia.maximo} letras</p></div>
        <button class="boton" type="submit">Añadir con esta dedicatoria</button>
      </fieldset>
    </div>
  </section>`; };

PLG.secciones.ficha = (p, carta) => `
<article class="ficha" style="--color:${p.color || '#F3B9C7'}">
  <form data-comprar="${p.id}">
   <div class="ficha-cuerpo">
    <div class="ficha-vista">${PLG.imagen(p, { ya: true })}</div>
    <div class="ficha-panel">
      <nav class="miga" aria-label="Ruta"><a href="#/regalos">Regalos</a></nav>
      <h1>${PLG.esc(p.nombre)}</h1>
      <p class="frase">${PLG.esc(p.frase)}</p>
      ${p.variantes ? `<fieldset class="opcion"><legend>${PLG.esc(p.nombreVariante || 'Modelo')}</legend><div class="elige-foto">${p.variantes.map((v, i) => `<label><input type="radio" name="variante" value="${i}" ${i ? '' : 'checked'}><span><img src="${v.img}" alt="" width="120" height="120">${PLG.esc(v.nombre)}</span></label>`).join('')}</div></fieldset>` : ''}
      ${p.elegir ? `<div class="opcion"><label for="elegir">${PLG.esc(p.elegir.nombre)}</label><select id="elegir" name="elegido" required><option value="">Elige uno</option>${p.elegir.lista.map(x => `<option>${PLG.esc(x)}</option>`).join('')}</select></div>` : ''}
      <div class="comprar"><p class="precio" data-precio>${PLG.euros(p.precio)}</p><button class="boton" type="submit">Añadir al carrito</button></div>
    </div>
   </div>
   ${dedicatoria(carta)}
  </form>
  ${detalles(p)}
</article>`;
})();
