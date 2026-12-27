/* Dentadura de alambre: modelada aquí, diente a diente. Usa three.min.js. */
(function () {
  const LILA = 0xCDBBF5, NOCHE = 0x1D0442;
  // ancho, fondo, alto (mm) de cada pieza, del centro hacia atrás
  const SUP = [[8.5, 7, 10.5, 'i'], [6.6, 6.2, 9.2, 'i'], [7.6, 7.8, 10.3, 'c'], [7, 9, 8.3, 'p'], [6.8, 9, 8, 'p'], [10.2, 11, 7.6, 'm'], [9.6, 11, 7.2, 'm']];
  const INF = [[5.3, 5.8, 8.8, 'i'], [5.9, 6.2, 9.2, 'i'], [6.8, 7.4, 10.6, 'c'], [7, 7.7, 8.6, 'p'], [7.1, 8.2, 8, 'p'], [11, 10.4, 7.4, 'm'], [10.4, 10.2, 7, 'm']];
  const N = 16, R = 6;
  function pieza([w, d, h, t], arriba) {
    const pos = [], filas = [], s = arriba ? -1 : 1;
    const f = {
      i: k => [.74 + .3 * Math.sin(k * 1.75), .95 - .74 * Math.pow(k, 1.25)],
      c: k => [.78 + .28 * Math.sin(k * 2.1) - .5 * Math.pow(k, 5), .95 - .62 * Math.pow(k, 2.2)],
      p: k => [.8 + .2 * Math.sin(k * 2.5) - .22 * Math.pow(k, 6), .86 + .16 * Math.sin(k * 2.7) - .3 * Math.pow(k, 5)],
      m: k => [.86 + .15 * Math.sin(k * 2.7) - .14 * Math.pow(k, 6), .88 + .14 * Math.sin(k * 2.7) - .2 * Math.pow(k, 5)]
    }[t];
    const cusp = a => t === 'm' ? .1 * Math.cos(4 * a + Math.PI) : t === 'p' ? .1 * Math.cos(2 * a + Math.PI) : t === 'c' ? .12 * Math.cos(2 * a) * -.6 : 0;
    const e = t === 'm' ? 3.2 : 2.5;
    for (let r = 0; r <= R; r++) {
      const k = r / R, [px, pz] = f(k), fila = [];
      for (let j = 0; j < N; j++) {
        const a = j / N * Math.PI * 2, c = Math.cos(a), q = Math.sin(a);
        const x = Math.sign(c) * Math.pow(Math.abs(c), 2 / e) * w / 2 * px, z = Math.sign(q) * Math.pow(Math.abs(q), 2 / e) * d / 2 * pz;
        const cuello = r === 0 ? (Math.abs(q) * .13) : 0;
        fila.push(pos.length / 3); pos.push(x, s * h * (k - cuello + k * k * cusp(a)), z);
      }
      filas.push(fila);
    }
    const tapa = pos.length / 3; pos.push(0, s * h * (t === 'm' ? .84 : t === 'p' ? .86 : 1), 0);
    const tri = [], lin = [];
    for (let r = 0; r < R; r++) for (let j = 0; j < N; j++) {
      const a = filas[r][j], b = filas[r][(j + 1) % N], c = filas[r + 1][j], q = filas[r + 1][(j + 1) % N];
      tri.push(a, b, c, b, q, c); if (r === 0 || r === 3) lin.push(a, b); if (j % 2 === 0) lin.push(a, c);
    }
    for (let j = 0; j < N; j++) { tri.push(filas[R][j], filas[R][(j + 1) % N], tapa); lin.push(filas[R][j], filas[R][(j + 1) % N]); if (t === 'm' || t === 'p') { if (j % 4 === 2) lin.push(filas[R][j], tapa); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(tri);
    const l = new THREE.BufferGeometry(); l.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); l.setIndex(lin);
    return [g, l];
  }
  const arco = (a, b, f) => [a * Math.sin(f), b * Math.cos(f)];
  function colocar(lista, a, b) {   // reparte las piezas por longitud de arco
    const sal = []; let f = 0;
    const avanza = m => { let q = 0; while (q < m) { const p = arco(a, b, f); f += .004; const n = arco(a, b, f); q += Math.hypot(n[0] - p[0], n[1] - p[1]); } };
    for (const p of lista) { avanza(p[0] / 2); const [x, z] = arco(a, b, f), n = Math.atan2(Math.sin(f) / a, Math.cos(f) / b); sal.push([x, z, n]); avanza(p[0] / 2 + .25); }
    return sal;
  }
  window.Dentadura = function (lienzo) {
    let r; try { r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true }); } catch (e) { return null; }
    const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 600), todo = new THREE.Group(); esc.add(todo);
    const fondo = new THREE.MeshBasicMaterial({ color: NOCHE, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2, side: THREE.DoubleSide });
    const linea = (c, o) => new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: o });
    const piezas = [], extra = {}; ['orto', 'perio'].forEach(k => { extra[k] = new THREE.Group(); todo.add(extra[k]); });
    const bocas = [[SUP, 27, 45, 5.2, true], [INF, 25, 42, -5.2, false]];
    bocas.forEach(([L, a, b, y0, sup]) => {
      const alto = 9.5, base = sup ? y0 + alto : y0 - alto;
      colocar(L, a, b).forEach(([x, z, n], i) => [1, -1].forEach(lado => {
        const [g, l] = pieza(L[i], sup), G = new THREE.Group(), m = fondo.clone(), ln = linea(0xF4F2F8, .62);
        G.add(new THREE.Mesh(g, m), new THREE.LineSegments(l, ln)); G.position.set(x * lado, base, z - 22); G.rotation.y = n * lado; todo.add(G);
        piezas.push({ G, m, ln, sup, i, lado, y: base });
        if (sup) { const fm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: LILA, transparent: true, opacity: .2, depthWrite: false })); fm.scale.set(1.13, 1.06, 1.16); fm.position.copy(G.position); fm.position.y += .3; fm.rotation.y = G.rotation.y; extra.orto.add(fm); }
      }));
      // encía: dos curvas festoneadas y su malla
      const pts = [[], [], []], F = 1.32, s = sup ? 1 : -1;
      for (let k = -90; k <= 90; k++) { const f = k / 90 * F, [x, z] = arco(a, b, f), nx = Math.sin(f) / a, nz = Math.cos(f) / b, q = Math.hypot(nx, nz), e = 4.6; const on = .55 * Math.cos(k * .62);
        pts[0].push(new THREE.Vector3(x + nx / q * e, base + s * (-.6 + on), z + nz / q * e - 22)); pts[1].push(new THREE.Vector3(x + nx / q * (e - .6), base + s * 5, z + nz / q * (e - .6) - 22)); pts[2].push(new THREE.Vector3(x + nx / q * (e - 1.8), base + s * 9, z + nz / q * (e - 1.8) - 22)); }
      pts.forEach((p, j) => todo.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), linea(0xF4F2F8, [.5, .22, .14][j]))));
      const po = [], ix = []; for (let k = 0; k < pts[0].length; k++) { po.push(...pts[0][k].toArray(), ...pts[1][k].toArray()); if (k) { const v = k * 2; ix.push(v - 2, v - 1, v, v, v - 1, v + 1); } }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(po, 3)); bg.setIndex(ix);
      extra.perio.add(new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: LILA, transparent: true, opacity: .42, side: THREE.DoubleSide, depthWrite: false })), new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts[0]), 180, .32, 6), new THREE.MeshBasicMaterial({ color: LILA })));
    });
    // implante: tornillo bajo un molar de abajo
    const muela = piezas.find(p => !p.sup && p.i === 4 && p.lado === 1), torn = new THREE.Group(); const tp = [];
    for (let k = 0; k <= 300; k++) { const u = k / 300, a = u * Math.PI * 2 * 9, q = 2.3 - 1 * u * u; tp.push(new THREE.Vector3(Math.cos(a) * q, -u * 13, Math.sin(a) * q)); }
    const lt = linea(LILA, 1); torn.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(tp), lt), new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1, 13, 14).translate(0, -6.5, 0), fondo), new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(1.5, 2.1, 2.6, 8).translate(0, 1.6, 0)), lt));
    torn.position.copy(muela.G.position); torn.position.y -= 2; todo.add(torn);
    // plataforma: círculo con marcas
    const pl = []; for (let k = 0; k < 120; k++) { const a = k / 120 * Math.PI * 2, q = k % 10 ? 1 : 3; pl.push(Math.cos(a) * 47, -26, Math.sin(a) * 47, Math.cos(a) * (47 + q), -26, Math.sin(a) * (47 + q)); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pl, 3)); todo.add(new THREE.LineSegments(pg, linea(LILA, .5)));
    // cada tratamiento: giro, qué piezas se encienden y dónde va la marca
    const Z = [
      { g: .35, e: p => 0, orto: 1, m: [6, 6, 27] }, { g: -1.02, e: p => p === muela ? 1 : 0, imp: 1, m: null }, { g: -.22, e: p => p.sup && p.i < 3 ? 1 : 0, m: [-3, 7, 26] },
      { g: .62, e: p => 0, perio: 1, m: [-14, 16, 18] }, { g: .98, e: p => !p.sup && p.i === 5 && p.lado === -1 ? 1 : 0, m: null, q: p => !p.sup && p.i === 5 && p.lado === -1 }, { g: -.45, e: p => p.i < 5 ? .3 : 0, nino: 1, m: [8, -4, 26] }];
    const e = { a: 0, giro: .35, dedo: 0, nino: 0, orto: 0, perio: 0, imp: 0, vis: false }; const est = piezas.map(() => 0), v = new THREE.Vector3(), cN = new THREE.Color(NOCHE), cL = new THREE.Color(LILA), marca = { x: 0, y: 0 };
    let api; const sua = (a, b, k) => a + (b - a) * k;
    function talla() { const w = lienzo.clientWidth, h = lienzo.clientHeight; if (!w || !h) return; r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false); cam.aspect = w / h; const dist = Math.max(172, 205 / cam.aspect); cam.position.set(0, dist * .2, dist * .98); cam.lookAt(0, -3, 0); cam.updateProjectionMatrix(); }
    function pinta() {
      const z = Z[e.a], k = .075; e.giro = sua(e.giro, z.g + e.dedo, k); ['orto', 'perio', 'imp', 'nino'].forEach(n => e[n] = sua(e[n], z[n] ? 1 : 0, k));
      todo.rotation.y = e.giro; todo.scale.setScalar(1 - .16 * e.nino);
      extra.orto.visible = e.orto > .02; extra.orto.children.forEach(q => q.material.opacity = .3 * e.orto); extra.perio.visible = e.perio > .02; extra.perio.children.forEach((q, i) => { q.material.transparent = true; q.material.opacity = (i % 2 ? 1 : .4) * e.perio; });
      torn.visible = e.imp > .02; torn.scale.setScalar(Math.max(.01, e.imp)); muela.G.position.y = muela.y + 7 * e.imp;
      piezas.forEach((p, i) => { est[i] = sua(est[i], z.e(p), k); p.m.color.copy(cN).lerp(cL, est[i] * .72); p.ln.color.set(0xF4F2F8).lerp(cN, est[i] > .6 ? .8 : 0); p.G.visible = !(p.i > 4 && e.nino > .5); });
      if (z.m) v.set(...z.m); else { const p = piezas.find(p => (z.q || (q => q === muela))(p)); v.copy(p.G.position); v.y += p.sup ? -4 : 4; }
      todo.updateMatrixWorld(); v.applyMatrix4(todo.matrixWorld).project(cam); marca.x = sua(marca.x, v.x * .5 + .5, .14); marca.y = sua(marca.y, -v.y * .5 + .5, .14);
      r.render(esc, cam); api.alPintar && api.alPintar(marca);
    }
    function bucle() { if (!e.vis) return; pinta(); requestAnimationFrame(bucle); }
    let x0 = null; const caja = lienzo.parentElement;
    caja.addEventListener('pointerdown', q => { x0 = q.clientX - e.dedo * 160; caja.setPointerCapture(q.pointerId); }); caja.addEventListener('pointermove', q => { if (x0 !== null) e.dedo = (q.clientX - x0) / 160; }); ['pointerup', 'pointercancel'].forEach(n => caja.addEventListener(n, () => x0 = null));
    addEventListener('resize', talla); new ResizeObserver(talla).observe(lienzo);
    new IntersectionObserver(([q]) => { const antes = e.vis; e.vis = q.isIntersecting; if (e.vis && !antes) bucle(); }).observe(lienzo);
    talla(); return api = { ver(i) { if (e.a !== i) { e.a = i; e.dedo = 0; } }, girar(d) { e.dedo += d; }, pinta };
  };
})();
