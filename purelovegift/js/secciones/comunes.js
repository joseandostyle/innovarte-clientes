/* Piezas que usan varias secciones: precio, sobre con dedicatoria, imágenes de producto. */
PLG.secciones = {};
PLG.esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
PLG.marca = t => PLG.esc(t).replace(/\[POR CONFIRMAR\]/g, '<mark>Por confirmar</mark>');
PLG.euros = n => n.toLocaleString('es-ES', { style: 'currency', currency: PLG.tienda.moneda, minimumFractionDigits: 2 });
PLG.precio = p => (p.desde ? 'Desde ' : '') + PLG.euros(p.precio);
PLG.producto = id => PLG.productos.find(p => p.id === id);
PLG.estrella = PLG.producto(PLG.destacado) || PLG.productos[0];
PLG.orden = [PLG.estrella, ...PLG.productos.filter(p => p !== PLG.estrella)];
PLG.carta = id => PLG.cartas.find(c => c.id === id) || (id === 'propia' ? PLG.cartaPropia : PLG.cartas[0]);
PLG.minus = t => t.charAt(0).toLowerCase() + t.slice(1);

PLG.corazon = '<svg class="corazon" viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29C13.6 24.1 8 20.500 4.300 16.700 1.600 13.900.600 11.500.600 8.700.600 4.300 3.900 1 8.100 1c3.300 0 6.300 1.900 7.900 5.300C17.600 2.900 20.600 1 23.900 1c4.200 0 7.500 3.300 7.500 7.700 0 2.800-1 5.200-3.700 8C24 20.500 18.400 24.100 16 29Z"/></svg>';

/* El sobre: se abre la solapa y sube la dedicatoria. Con «foto» sale además el producto destacado. */
PLG.sobre = (carta, foto) => `
<div class="sobre ${foto ? 'con-foto' : ''}" data-sobre>
  <div class="sobre-atras"></div>
  <div class="solapa-sobre" data-solapa><i class="cara"></i><i class="forro"></i></div>
  <div class="sobre-recorte">
    ${foto ? `<a class="postal" data-postal href="#/regalo/${foto.id}">${PLG.imagen(foto, { ya: true })}<span>${PLG.esc(foto.nombre)}</span></a>` : ''}
    <div class="carta" data-hoja><p class="carta-para">${PLG.esc(carta.para)}</p><p class="carta-texto">${PLG.esc(carta.texto || carta.ejemplo)}</p></div>
  </div>
  <div class="sobre-delante"></div>
  <div class="sello" data-sello>${PLG.corazon}</div>
</div>`;

PLG.imagen = (p, extra = {}) => {
  const img = q => q.img ? `<img src="${q.img}" alt="${PLG.esc(q.alt || q.nombre)}" width="1000" height="1000" ${extra.ya ? '' : 'loading="lazy"'} decoding="async">` : `<div class="sin-foto">${PLG.corazon}<p>Foto pendiente</p></div>`;
  const piezas = !p.img && p.piezas ? p.piezas.map(PLG.producto).filter(Boolean) : null;
  return `<div class="foto ${piezas ? 'de-pack' : ''}" style="--color:${p.color || '#F3B9C7'}">${piezas ? piezas.map(img).join('') : img(p)}</div>`;
};
