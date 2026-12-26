/* Páginas de dentro: filtros de «Todas las obras» y, en cada ficha, primero las obras del mismo tipo */
window.paginasCBS = function () {
  const obras = DATOS.colecciones.obras.filas;
  const deServicio = {
    'naves-y-estructuras': ['almacen-de-calzado', 'estructura-136-viviendas', 'nave-poligono-de-carrus'],
    'rehabilitacion-y-reformas': ['farmacia-en-alicante', 'farmacia-en-benissa', 'colegio-tamarit'],
    'obra-completa': ['residencial-cala-palmera', 'bungalows-en-san-juan', 'caseta-sanitaria']
  };
  const busca = (id) => obras.find((o) => o.id === id);

  function filtros(caja) {
    const sitio = caja.querySelector('.filtros');
    if (!sitio || sitio.children.length) return;
    const fichas = [...caja.querySelectorAll('.rejilla a')];
    const familia = (a) => (obras.find((o) => a.getAttribute('href').endsWith('/' + o.id)) || {}).familia;
    ['Todas', ...new Set(obras.map((o) => o.familia))].forEach((nombre, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = nombre;
      b.setAttribute('aria-pressed', i === 0);
      b.onclick = () => {
        [...sitio.children].forEach((x) => x.setAttribute('aria-pressed', x === b));
        fichas.forEach((a) => { a.hidden = i > 0 && familia(a) !== nombre; });
        if (window.ScrollTrigger) ScrollTrigger.refresh();
      };
      sitio.append(b);
    });
  }

  function tarjeta(o) {
    const a = document.createElement('a'), img = new Image(), b = document.createElement('b'), s = document.createElement('span');
    const m = (window.FOTOS || {})[o.foto] || [840, 560];
    a.href = '#/obras/' + o.id;
    img.src = 'web/fotos/' + o.foto + '.webp';
    img.alt = o.nombre;
    img.width = m[0];
    img.height = m[1];
    b.textContent = o.nombre;
    s.textContent = o.rotulo || o.lugar;
    a.append(img, b, s);
    return a;
  }

  function poner() {
    const partes = decodeURIComponent(location.hash).split('/'), caja = document.querySelector('[data-paginas]');
    if (partes[0] !== '#' || !caja) return;
    if (partes[1] === 'todas-las-obras') return filtros(caja);
    const sitio = caja.querySelector('.otras .rejilla'), id = partes[2];
    if (!sitio || !id || sitio.dataset.ya === id) return;
    const yo = busca(id);
    let lista = [];
    if (deServicio[id]) lista = deServicio[id].map(busca).filter(Boolean);
    else if (yo) lista = [...obras.filter((o) => o !== yo && o.familia === yo.familia), ...obras.filter((o) => o.familia !== yo.familia)].slice(0, 3);
    if (!lista.length) return;
    sitio.dataset.ya = id;
    sitio.replaceChildren(...lista.map(tarjeta));
  }
  document.addEventListener('motor:pagina', () => setTimeout(poner, 0));
  addEventListener('hashchange', () => setTimeout(poner, 30));
  setTimeout(poner, 60);
};
