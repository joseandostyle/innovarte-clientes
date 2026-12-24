/* Vale para cualquier número de productos: el destacado va grande y el resto se reparte solo. */
PLG.secciones.catalogo = pagina => { const H = pagina ? 'h1' : 'h2', h = pagina ? 'h2' : 'h3';
const lista = pagina ? PLG.orden : PLG.orden.slice(1); if (!lista.length) return ''; return `
<section class="ancho catalogo" id="regalos">
  <${H} class="titulo">${pagina ? 'Todos los regalos' : 'Y si el ramo se te queda corto'}</${H}>
  <ul class="rejilla ${pagina ? 'completa' : ''}">${lista.map((p, i) => `
    <li><a href="#/regalo/${p.id}">${PLG.imagen(p, { ya: pagina && i < 2 })}
      <div class="rotulo"><${h}>${PLG.esc(p.nombre)}</${h}><p>${PLG.precio(p)}</p></div></a></li>`).join('')}
  </ul>
</section>`; };
