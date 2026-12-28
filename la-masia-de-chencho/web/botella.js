/* La botella de La Masía: modelada con código, su árbol delante y sus vinos detrás. Un solo lienzo, un solo movimiento. */
window.BOTELLA = (() => {
  const R = Math.PI / 180;
  function etiqueta(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); pinta(g, w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
  function grano(g, w, h, a) { for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() > .5 ? '255,255,255' : '90,70,40'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2); } }
  function perfil(p) { return p.map(q => new THREE.Vector2(q[0], q[1])); }
  function crear(lienzo) {
    const ren = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true, powerPreference: 'high-performance' });
    ren.setClearColor(0, 0); ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
    const esc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(20, 1, .1, 60); cam.position.z = 12;
    const vis = 2 * 12 * Math.tan(10 * R);
    // estudio: paneles de luz convertidos en reflejos
    const est = new THREE.Scene(); est.background = new THREE.Color(0x0c0e16);
    const panel = (x, y, z, w, h, c, f) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(f), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
    panel(-6, 1, 3.2, 1.5, 11, '#ffffff', 15); panel(-3.6, .5, 6.4, .35, 9, '#dfe6ff', 7);
    panel(6, 0, 2.2, 1.3, 11, '#ffc874', 17); panel(4.6, 1, 6, .3, 8, '#ffe2b0', 6);
    panel(-5, 0, -5, 2.4, 10, '#8fa2dc', 9); panel(5.5, 0, -4, 2, 10, '#ffb54a', 9); panel(0, 8, 1, 5, 3, '#ffffff', 5); panel(0, -8, 2, 6, 3, '#9fb0e6', 2.4);
    const pm = new THREE.PMREMGenerator(ren); esc.environment = pm.fromScene(est, .012).texture;
    const luz = new THREE.DirectionalLight('#fff3dc', 1.5); luz.position.set(-2, 2.5, 6); esc.add(luz);
    const bot = new THREE.Group(); bot.rotation.order = 'ZXY'; esc.add(bot);
    const H = 3.2, r = .43, b = -H / 2;
    const vidrio = new THREE.MeshPhysicalMaterial({ color: '#07080c', roughness: .07, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.25 });
    const pts = [[0, b + .24], [.1, b + .22], [.2, b + .13], [.29, b + .03], [.34, b], [.39, b + .012], [.42, b + .045], [r, b + .1], [r, b + .5], [r, b + 1.0], [r, b + 1.62], [r, b + 1.93]];
    for (let i = 1; i <= 26; i++) { const t = i / 26, s = t * t * (3 - 2 * t); pts.push([r - (r - .148) * (t < .5 ? Math.pow(s, 1.05) : s), b + 1.93 + .46 * Math.pow(t, .88)]); }
    pts.push([.142, b + 2.6], [.138, b + 2.9], [.138, b + 3.03]);
    bot.add(new THREE.Mesh(new THREE.LatheGeometry(perfil(pts), 128), vidrio));
    const capsula = new THREE.MeshPhysicalMaterial({ color: '#2b3150', roughness: .36, metalness: .55, clearcoat: .35, clearcoatRoughness: .3 });
    bot.add(new THREE.Mesh(new THREE.LatheGeometry(perfil([[.146, b + 2.5], [.1475, b + 2.505], [.145, b + 2.7], [.143, b + 3.0], [.144, b + 3.03], [.16, b + 3.04], [.163, b + 3.055], [.163, b + 3.13], [.158, b + 3.15], [.147, b + 3.155], [.146, b + 3.18], [.14, b + 3.196], [.12, b + 3.2], [0, b + 3.2]]), 96), capsula));
    const aro = new THREE.Mesh(new THREE.TorusGeometry(.1475, .0035, 8, 96), new THREE.MeshStandardMaterial({ color: '#F6C429', metalness: .7, roughness: .3 })); aro.rotation.x = Math.PI / 2; aro.position.y = b + 2.56; bot.add(aro);
    const papel = (tex, alto, ang, centro, y) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r + .003, r + .003, alto, 90, 1, true, centro - ang / 2, ang), new THREE.MeshStandardMaterial({ map: tex, roughness: .82, envMapIntensity: .42 })); m.position.y = b + y; bot.add(m); };
    const tinta = '#2f3654';
    const del = etiqueta(1100, 1290, (g, w, h) => {
      g.fillStyle = '#F4F0E9'; g.fillRect(0, 0, w, h); grano(g, w, h, .1); g.fillStyle = tinta;
      g.save(); const e = 760 / 2455; g.translate((w - 760) / 2 - 25 * e, 150 - 26 * e); g.scale(e, e); (window.ARBOL || []).forEach(d => g.fill(new Path2D(d))); g.restore();
      g.textAlign = 'center'; g.font = '900 150px Epilogue, sans-serif'; g.fillText('La Masía', w / 2, 890); g.font = '800 74px Epilogue, sans-serif'; g.fillText('de Chencho', w / 2, 985);
      g.fillRect(w / 2 - 330, 1065, 660, 5); g.font = '600 46px Epilogue, sans-serif'; g.fillText('Elche', w / 2, 1150); });
    papel(del, 1.12, 2.22, 0, .92);
    const tras = etiqueta(900, 1240, (g, w, h) => {
      g.fillStyle = '#343c5c'; g.fillRect(0, 0, w, h); grano(g, w, h, .06); g.fillStyle = '#F4F0E9'; g.textAlign = 'center';
      g.save(); g.translate(w / 2, 400); g.rotate(-.06); g.font = "400 330px 'Reenie Beanie', cursive"; g.fillText('1.696', 0, 0); g.font = "400 190px 'Reenie Beanie', cursive"; g.fillText('vinos en', 0, 190); g.fillText('nuestra', 0, 350); g.fillText('carta', 0, 510);
      g.strokeStyle = '#F6C429'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-190, 565); g.quadraticCurveTo(0, 520, 210, 556); g.quadraticCurveTo(40, 560, -90, 596); g.stroke(); g.restore();
      g.font = '700 40px Epilogue, sans-serif'; g.fillText('La Masía de Chencho', w / 2, 1130); });
    papel(tras, 1.12, 1.8, Math.PI, .92);
    let W = 0, A = 0, dpr = 1;
    const api = {
      medir() { const w = lienzo.clientWidth, h = lienzo.clientHeight, d = Math.min(window.devicePixelRatio || 1, w < 700 ? 2 : 1.6); if (w === W && h === A && d === dpr) return; W = w; A = h; dpr = d; ren.setPixelRatio(d); ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); },
      // x, y: centro en partes de la pantalla · s: largo de la botella en partes del alto · giros en grados
      pinta(p) { const u = vis / A; bot.position.set((p.x - .5) * W * u, (.5 - p.y) * vis, 0); bot.scale.setScalar(p.s * vis / H); bot.rotation.set(p.rx * R, p.ry * R, p.rz * R); ren.render(esc, cam); } };
    api.medir(); return api;
  }
  return { crear };
})();
