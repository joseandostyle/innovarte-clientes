/* La casa dibujada: se monta pieza a pieza según el avance (0 a 8).
   0 tal como está · 1 pérgola · 2 cortina de cristal · 3 techo de cristal · 4 ventanas · 5 toldo · 6 barandilla · 7 acabada */
window.CASA = (function () {
  'use strict';
  var T, reales = { value: 0 }, res = { value: null }, grosor = { value: 1.5 };
  var lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var tramo = function (v, a, b) { return lim((v - a) / (b - a)); };
  var suave = function (v) { return v * v * (3 - 2 * v); };
  var sale = function (v) { return 1 - Math.pow(1 - v, 3); };
  var mezcla = function (a, b, t) { return a + (b - a) * t; };

  /* ---------- materiales: el mismo color plano del dibujo que se funde con uno iluminado ---------- */
  function material(plano, real, o) {
    o = o || {};
    var m = new T.MeshLambertMaterial({ color: real, map: o.mapa || null, transparent: !!o.vidrio, opacity: 1, side: o.doble ? T.DoubleSide : T.FrontSide,
      polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, depthWrite: !o.vidrio });
    m.u = { uPlano: { value: new T.Color(plano) }, uEmi: { value: new T.Color(0) }, uAlfa: { value: o.vidrio || 1 }, uSolo: { value: o.liso ? 1 : 0 } };
    m.onBeforeCompile = function (s) {
      Object.assign(s.uniforms, m.u, { uReal: reales });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vNM;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvNM = normalize(mat3(modelMatrix) * objectNormal);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vNM;uniform vec3 uPlano;uniform vec3 uEmi;uniform float uReal;uniform float uAlfa;uniform float uSolo;')
        .replace('#include <colorspace_fragment>', [
          'float nl = max(dot(normalize(normal), directionalLights[0].direction), 0.);',
          'float sm = nl < .06 ? 1. : clamp(reflectedLight.directDiffuse.g / max(1e-4, nl * directionalLights[0].color.g * diffuseColor.g * RECIPROCAL_PI), 0., 1.);',
          'vec3 nn = normalize(vNM); if (!gl_FrontFacing) nn = -nn;',
          'float cara = nn.y > .6 ? 1. : nn.z > .5 ? .9 : nn.x > .5 ? .68 : .8;',
          'cara = mix(cara, 1., uSolo);',
          'vec3 dib = uPlano * cara * mix(.7, 1., sm) ;',
          'gl_FragColor.rgb = mix(dib, gl_FragColor.rgb + uEmi, uReal);',
          'gl_FragColor.a = uAlfa;',
          '#include <colorspace_fragment>'].join('\n'));
    };
    return m;
  }

  /* ---------- líneas con grosor en píxeles, continuas o discontinuas ---------- */
  function matLinea(color, alfa, raya, ancho) {
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide,
      uniforms: { uRes: res, uG: grosor, uK: { value: ancho || 1 }, uC: { value: new T.Color(color) }, uA: { value: alfa }, uP: { value: 1 }, uReal: reales, uRaya: { value: raya || 0 }, uBaja: { value: raya ? 0 : 1 } },
      vertexShader: 'attribute vec3 otro;attribute vec3 lado;varying float vD;uniform vec2 uRes;uniform float uG;uniform float uK;void main(){vec4 a=projectionMatrix*modelViewMatrix*vec4(position,1.);vec4 b=projectionMatrix*modelViewMatrix*vec4(otro,1.);vec2 d=(b.xy/b.w-a.xy/a.w)*uRes;d=length(d)<1e-4?vec2(1.,0.):normalize(d);d*=lado.x;vec2 n=vec2(-d.y,d.x);a.xy+=(n*lado.y-d*lado.x*.35)*uG*uK/uRes*a.w;a.z-=.00035*a.w;vD=lado.z;gl_Position=a;}',
      fragmentShader: 'varying float vD;uniform vec3 uC;uniform float uA;uniform float uP;uniform float uReal;uniform float uRaya;uniform float uBaja;void main(){if(uRaya>0.&&(fract(vD*uRaya)>.56))discard;if(vD>uP*60.)discard;gl_FragColor=vec4(uC,uA*mix(1.,mix(1.,.16,uBaja),uReal));\n#include <colorspace_fragment>\n}' });
  }
  function geoLineas(p) {
    var n = p.length / 6, pos = [], otro = [], lado = [], idx = [], i, d = 0;
    for (i = 0; i < n; i++) {
      var a = p.slice(i * 6, i * 6 + 3), b = p.slice(i * 6 + 3, i * 6 + 6), L = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), v = i * 4;
      pos.push.apply(pos, a.concat(a, b, b)); otro.push.apply(otro, b.concat(b, a, a));
      lado.push(1, 1, 0, 1, -1, 0, -1, 1, L, -1, -1, L); idx.push(v, v + 1, v + 2, v + 2, v + 1, v + 3); d += L;
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('otro', new T.Float32BufferAttribute(otro, 3)); g.setAttribute('lado', new T.Float32BufferAttribute(lado, 3));
    g.setIndex(idx); g.computeBoundingSphere(); return g;
  }

  /* ---------- una pieza: varias cajas y formas fundidas por material ---------- */
  function Pieza(padre, x, y, z) { this.g = new T.Group(); this.g.position.set(x || 0, y || 0, z || 0); padre.add(this.g); this.m = new Map(); this.l = new Map(); }
  Pieza.prototype.geo = function (geo, mat, lin, umbral) {
    var g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position.array, n = g.attributes.normal.array, d = this.m.get(mat) || { p: [], n: [], u: [] }, i;
    for (i = 0; i < p.length; i += 3) {
      d.p.push(p[i], p[i + 1], p[i + 2]); d.n.push(n[i], n[i + 1], n[i + 2]);
      var ax = Math.abs(n[i]), ay = Math.abs(n[i + 1]), az = Math.abs(n[i + 2]);
      if (ay >= ax && ay >= az) d.u.push(p[i] / 3, p[i + 2] / 3); else if (ax > az) d.u.push(p[i + 2] / 3, p[i + 1] / 3); else d.u.push(p[i] / 3, p[i + 1] / 3);
    }
    this.m.set(mat, d);
    if (lin) { var e = new T.EdgesGeometry(geo, umbral || 20).attributes.position.array; this.lineas(Array.from(e), lin); }
    return this;
  };
  Pieza.prototype.lineas = function (a, lin) { this.l.set(lin, (this.l.get(lin) || []).concat(a)); return this; };
  Pieza.prototype.caja = function (mat, x0, y0, z0, x1, y1, z1, lin) {
    var g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return this.geo(g, mat, lin === undefined ? L.t : lin);
  };
  Pieza.prototype.listo = function (o) {
    var g = this.g; o = o || {};
    this.m.forEach(function (d, mat) {
      var b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(d.p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(d.n, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(d.u, 2));
      var me = new T.Mesh(b, mat); me.castShadow = !mat.transparent && !o.sinSombra; me.receiveShadow = !mat.transparent; if (mat.transparent) me.renderOrder = 2; g.add(me);
    });
    this.l.forEach(function (a, mat) { var me = new T.Mesh(geoLineas(a), mat); me.renderOrder = 3; g.add(me); });
    return this;
  };
  var L = {}, M = {};

  /* ---------- texturas de la casa acabada, pintadas aquí ---------- */
  function textura(fn, n) {
    var c = document.createElement('canvas'); c.width = c.height = n || 256; fn(c.getContext('2d'), c.width);
    var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  var sem = 7; function az() { sem = (sem * 16807) % 2147483647; return sem / 2147483647; }
  function ruido(c, n, base, var_, k, tam) { c.fillStyle = base; c.fillRect(0, 0, n, n); for (var i = 0; i < k; i++) { var v = Math.floor(az() * var_.length); c.fillStyle = var_[v]; c.fillRect(az() * n, az() * n, 1 + az() * tam, 1 + az() * tam); } }

  function crear(lienzo) {
    T = window.THREE; res.value = new T.Vector2(1, 1);
    var ren;
    try { ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    ren.setClearColor(0, 0); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
    var esc = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 5, 160);
    var hemi = new T.HemisphereLight('#ffffff', '#ddd6ca', 2.35), sol = new T.DirectionalLight('#ffecd0', 2.5);
    sol.position.set(-7, 17, 15); sol.target.position.set(1, 0, 2); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
    var s = sol.shadow.camera; s.left = -15; s.right = 15; s.top = 14; s.bottom = -14; s.near = 1; s.far = 50; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
    esc.add(hemi, sol, sol.target);

    var tCal = textura(function (c, n) { ruido(c, n, '#f7f4ee', ['#fffdf8', '#f1ede5', '#f5f1ea'], 2000, 5); });
    var tHierba = textura(function (c, n) { ruido(c, n, '#7d9a55', ['#6d8b48', '#8fab62', '#5f7c3f', '#a0b56e'], 9000, 3); });
    var tPiedra = textura(function (c, n) { ruido(c, n, '#dcd3c3', ['#d2c8b6', '#e4dccd', '#cfc4b0'], 3000, 5); c.strokeStyle = '#b8ac98'; c.lineWidth = 2; for (var i = 0; i < 4; i++) { c.strokeRect(-1, i * n / 4, n + 2, n / 4); c.strokeRect(i * n / 4, -1, n / 4, n + 2); } });
    var tMadera = textura(function (c, n) { for (var i = 0; i < 12; i++) { c.fillStyle = ['#b98a5c', '#ad7d50', '#c2956a', '#a87748'][i % 4]; c.fillRect(0, i * n / 12, n, n / 12); c.fillStyle = '#7d5835'; c.fillRect(0, i * n / 12, n, 1.6); for (var j = 0; j < 14; j++) { c.fillStyle = 'rgba(90,55,25,.14)'; c.fillRect(az() * n, (i + az()) * n / 12, 40 + az() * 60, 1); } } });
    var tAgua = textura(function (c, n) { c.fillStyle = '#3fb2c4'; c.fillRect(0, 0, n, n); c.lineWidth = 2; for (var i = 0; i < 90; i++) { c.strokeStyle = 'rgba(214,250,252,' + (.12 + az() * .3) + ')'; c.beginPath(); var x = az() * n, y = az() * n; c.moveTo(x, y); c.quadraticCurveTo(x + 16, y + 9 - az() * 18, x + 34, y + az() * 8); c.stroke(); } });

    M.cal = material('#ffffff', '#ffffff', { mapa: tCal });
    M.solar = material('#d5dfda', '#ffffff', { mapa: tHierba });
    M.canto = material('#c4ceca', '#8d7358');
    M.piedra = material('#f1f4f2', '#ffffff', { mapa: tPiedra });
    M.madera = material('#dcc7ab', '#ffffff', { mapa: tMadera });
    M.agua = material('#a5d3da', '#ffffff', { mapa: tAgua });
    M.vieja = material('#cbb597', '#8b6a47');
    M.pers = material('#e3d8c4', '#d8c7a8');
    M.antra = material('#3b4549', '#343b3f');
    M.lama = material('#f4f6f5', '#e9e6df');
    M.acero = material('#aebabb', '#b9c0c1');
    M.toldo = material('#9c2a3f', '#a32a40', { doble: true });
    M.mueble = material('#cfd9d7', '#d9d2c5');
    M.tela = material('#ffffff', '#efe9dd');
    M.hoja = material('#a9c2b2', '#5f8a4c', { doble: true });
    M.tronco = material('#cdbfa8', '#9a7a55');
    M.seto = material('#b7cbbd', '#64864d');
    M.cristal = material('#8ea6ab', '#6d8a92', { liso: 1 });
    M.vidrio = material('#9fcbd2', '#a9d3da', { vidrio: .42, doble: true, liso: 1 });
    M.vidrio2 = material('#b4dbe0', '#bfe3e8', { vidrio: .5, doble: true, liso: 1 });
    L.t = matLinea('#1b2224', 1); L.f = matLinea('#1b2224', .3, 0, .7); L.v = matLinea('#26464c', .9, 0, .85);

    var casa = new T.Group(); esc.add(casa);
    var pz = function (x, y, z, p) { return new Pieza(p || casa, x, y, z); };

    function muro(p, mat, w, h, huecos, prof, m4) {
      var sh = new T.Shape([new T.Vector2(0, 0), new T.Vector2(w, 0), new T.Vector2(w, h), new T.Vector2(0, h)]);
      huecos.forEach(function (q) { sh.holes.push(new T.Path([new T.Vector2(q[0], q[1]), new T.Vector2(q[0], q[3]), new T.Vector2(q[2], q[3]), new T.Vector2(q[2], q[1])])); });
      var g = new T.ExtrudeGeometry(sh, { depth: prof, bevelEnabled: false }); g.applyMatrix4(m4); p.geo(g, mat, L.t);
    }
    var frente = function (x, y, z) { return new T.Matrix4().makeTranslation(x, y, z); };
    var lateral = function (x, y, z) { return new T.Matrix4().makeTranslation(x, y, z).multiply(new T.Matrix4().makeRotationY(Math.PI / 2)); };

    /* solar */
    var f = pz(), i, j;
    f.caja(M.canto, -7, -.6, -5.4, 11, -.02, 11); f.caja(M.solar, -7, -.02, -5.4, 11, 0, 11, null);
    f.caja(M.piedra, -5.4, 0, 3, 1.7, .12, 7.4); f.caja(M.piedra, 5, 0, -3.7, 8.6, .08, 3);
    for (i = 1; i < 8; i++) f.lineas([-5.4 + i * .9, .121, 3, -5.4 + i * .9, .121, 7.4], L.f);
    for (i = 1; i < 5; i++) f.lineas([-5.4, .121, 3 + i * .9, 1.7, .121, 3 + i * .9], L.f);
    for (i = 1; i < 8; i++) f.lineas([5, .081, -3.7 + i * .85, 8.6, .081, -3.7 + i * .85], L.f);
    for (i = 0; i < 4; i++) f.caja(M.piedra, 1.95 + i * .82, 0, 3.6, 2.6 + i * .82, .06, 4.25);
    /* piscina con su tarima */
    f.caja(M.madera, 2.1, 0, 4.7, 9.7, .16, 5.7).caja(M.madera, 2.1, 0, 9.3, 9.7, .16, 10.3).caja(M.madera, 2.1, 0, 5.7, 3.1, .16, 9.3).caja(M.madera, 8.7, 0, 5.7, 9.7, .16, 9.3);
    f.caja(M.agua, 3.1, 0, 5.7, 8.7, .05, 9.3);
    for (i = 1; i < 4; i++) f.lineas([2.1, .161, 4.7 + i * .25, 9.7, .161, 4.7 + i * .25, 2.1, .161, 9.3 + i * .25, 9.7, .161, 9.3 + i * .25], L.f);
    [[3.7, 6.6, 1.1], [5.6, 7.3, 1.5], [4.2, 8.3, .9], [6.9, 6.3, .8], [7, 8.4, 1.2]].forEach(function (q) { f.lineas([q[0], .06, q[1], q[0] + q[2], .06, q[1]], L.f); });
    /* tapias y seto */
    f.caja(M.cal, -7, 0, -5.4, 11, 1.5, -5.15).caja(M.cal, -7, 0, -5.15, -6.75, 1.5, 11);
    f.caja(M.seto, 6.3, 0, -5.1, 10.7, 1.15, -4.4);
    /* planta baja */
    muro(f, M.cal, 10, 3.1, [[.8, .12, 5.2, 2.5], [7, .95, 9, 2.3]], .25, frente(-5, 0, 2.75));
    muro(f, M.cal, 6.5, 3.1, [[1.6, .08, 5.1, 2.35]], .25, lateral(4.75, 0, 3));
    f.caja(M.cal, -5, 0, -3.5, 5, 3.1, -3.25).caja(M.cal, -5, 0, -3.25, -4.75, 3.1, 2.75);
    f.caja(M.cal, -5.12, 3.1, -3.62, 5.12, 3.28, 3.12);
    f.caja(M.cristal, -4.2, .12, 2.6, .2, 2.5, 2.62, null).caja(M.cristal, 2, .95, 2.6, 4, 2.3, 2.62, null).caja(M.cristal, 4.6, .08, -2.1, 4.62, 2.35, 1.4, null);
    /* muro del porche y peto de la terraza de arriba */
    f.caja(M.cal, -5, .12, 3, -4.8, 2.62, 7.1);
    f.caja(M.cal, .55, 3.28, 2.9, 5.12, 4, 3.12).caja(M.cal, 4.9, 3.28, -3.62, 5.12, 4, 2.9).caja(M.cal, .55, 3.28, -3.62, 4.9, 4, -3.4);
    f.lineas([.55, 3.285, 1.4, 4.9, 3.285, 1.4, .55, 3.285, 0, 4.9, 3.285, 0, .55, 3.285, -1.4, 4.9, 3.285, -1.4, 2, 3.285, -3.4, 2, 3.285, 2.9, 3.4, 3.285, -3.4, 3.4, 3.285, 2.9], L.f);
    /* planta de arriba, sin su cubierta */
    muro(f, M.cal, 5.5, 2.9, [[.75, .85, 2.35, 2.15], [3.2, .85, 4.8, 2.15]], .22, frente(-5, 3.28, 2.78));
    muro(f, M.cal, 6.5, 2.9, [[1.7, .05, 4.1, 2.2]], .22, lateral(.28, 3.28, 3));
    f.caja(M.cal, -5, 3.28, -3.5, .28, 6.18, -3.28).caja(M.cal, -5, 3.28, -3.28, -4.78, 6.18, 2.78);
    /* dormitorio */
    f.caja(M.madera, -4.78, 3.28, -3.28, .28, 3.33, 2.78, null);
    for (i = 1; i < 16; i++) f.lineas([-4.78, 3.335, -3.28 + i * .38, .28, 3.335, -3.28 + i * .38], L.f);
    f.caja(M.mueble, -3.6, 3.33, -3.2, -1.5, 3.68, -.9).caja(M.tela, -3.55, 3.68, -3.1, -1.55, 3.86, -.95).caja(M.tela, -3.4, 3.86, -3.05, -2.65, 4, -2.55).caja(M.tela, -2.45, 3.86, -3.05, -1.7, 4, -2.55).caja(M.mueble, -3.7, 3.33, -3.28, -1.4, 4.3, -3.2);
    f.caja(M.mueble, -1.2, 3.33, -3.2, -.7, 3.8, -2.7).caja(M.mueble, -4.75, 3.33, -.4, -4.15, 5.5, 2.1).caja(M.mueble, -1.5, 3.33, .9, -.4, 4.05, 1.6).caja(M.toldo, -3.5, 3.33, -.6, -1.4, 3.36, .7);
    /* muebles de fuera */
    var mesa = function (x, z, y) { f.caja(M.mueble, x - 1.1, y + .7, z - .45, x + 1.1, y + .78, z + .45); [[-1, -.38], [.92, -.38], [-1, .3], [.92, .3]].forEach(function (q) { f.caja(M.mueble, x + q[0], y, z + q[1], x + q[0] + .08, y + .7, z + q[1] + .08, L.f); });
      [-.75, 0, .75].forEach(function (d) { [-1, 1].forEach(function (k) { f.caja(M.tela, x + d - .22, y + .4, z + k * .8 - .2, x + d + .22, y + .47, z + k * .8 + .2); f.caja(M.tela, x + d - .22, y + .47, z + k * .98 - .03, x + d + .22, y + .92, z + k * .98 + .03); }); }); };
    mesa(-1.9, 5.1, .12);
    var tumbona = function (x, z, y) { f.caja(M.tela, x, y + .28, z, x + 1.5, y + .38, z + .62); var g = new T.BoxGeometry(.75, .08, .62); g.rotateZ(-.7); g.translate(x - .22, y + .56, z + .31); f.geo(g, M.tela, L.t); f.caja(M.mueble, x + .1, y, z + .06, x + .18, y + .28, z + .14, L.f).caja(M.mueble, x + 1.3, y, z + .46, x + 1.38, y + .28, z + .54, L.f); };
    tumbona(6, -1.6, .08); tumbona(6, -.3, .08);
    f.caja(M.tela, 2.2, 3.7, -2.9, 4.4, 3.85, -2.1).caja(M.mueble, 2.2, 3.28, -2.9, 4.4, 3.7, -2.1).caja(M.tela, 2.2, 3.85, -2.95, 4.4, 4.25, -2.75).caja(M.mueble, 2.8, 3.28, -1.5, 3.8, 3.6, -.8);
    /* palmeras */
    var palmera = function (x, z, h, r) {
      var y = 0, k, tr = Math.round(h / .55);
      for (k = 0; k < tr; k++) { var g = new T.CylinderGeometry(.2 - k * .006, .15 - k * .004, h / tr, 7); g.translate(x + Math.sin(k * .16) * .22 * r, y + h / tr / 2, z); f.geo(g, M.tronco, L.f, 50); y += h / tr; }
      var cx = x + Math.sin(tr * .16) * .22 * r;
      for (k = 0; k < 13; k++) {
        var a = k / 13 * Math.PI * 2 + .3 * r, sube = k % 3 === 0 ? 1.05 : k % 3 === 1 ? .55 : .1, pts = [], q, V = [], N = [], li = [];
        for (q = 0; q <= 5; q++) { var t = q / 5, rr = 2.5 * t * (sube > 1 ? .8 : 1); pts.push([cx + Math.cos(a) * rr, y + sube * Math.sin(t * 2.2) * 1.15 - t * t * (1.5 - sube * .6), z + Math.sin(a) * rr, .34 * Math.sin(Math.PI * Math.min(1, t * .86 + .1))]); }
        var nx = -Math.sin(a), nz = Math.cos(a);
        for (q = 0; q < 5; q++) [1, -1].forEach(function (sg) {
          var A = pts[q], B = pts[q + 1], a2 = [A[0] + nx * A[3] * sg, A[1] - A[3] * .45, A[2] + nz * A[3] * sg], b2 = [B[0] + nx * B[3] * sg, B[1] - B[3] * .45, B[2] + nz * B[3] * sg];
          V.push(A[0], A[1], A[2], a2[0], a2[1], a2[2], B[0], B[1], B[2], B[0], B[1], B[2], a2[0], a2[1], a2[2], b2[0], b2[1], b2[2]);
          li.push(a2[0], a2[1], a2[2], b2[0], b2[1], b2[2]); if (sg > 0) li.push(A[0], A[1], A[2], B[0], B[1], B[2]);
        });
        var ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(V, 3)); for (q = 0; q < V.length / 3; q++) N.push(0, 1, 0); ge.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
        f.geo(ge, M.hoja, null); f.lineas(li, L.v2);
      }
    };
    L.v2 = matLinea('#1b2224', .62, 0, .7);
    palmera(9.4, -3.1, 6.4, 1); palmera(-5.9, -2.6, 7.6, -1); palmera(-6, 9.7, 3.7, -1);
    f.listo();

    /* cubierta de arriba: se levanta en el paso de ventanas */
    var cub = pz(); cub.caja(M.cal, -5.14, 6.18, -3.64, .64, 6.4, 3.14).caja(M.cal, -5.14, 6.4, 2.94, .64, 6.62, 3.14).caja(M.cal, .44, 6.4, -3.64, .64, 6.62, 2.94).caja(M.cal, -5.14, 6.4, -3.64, -4.94, 6.62, 2.94).caja(M.cal, -4.94, 6.4, -3.64, .44, 6.62, -3.44).caja(M.mueble, -3.9, 6.4, -2.6, -2.7, 7.15, -1.8).listo();

    /* ventanas: la vieja y la nueva, en el mismo hueco */
    var vent = [];
    function ventana(x, y, z, w, h, girada, puerta) {
      var hu = new T.Group(); hu.position.set(x, y, z); if (girada) hu.rotation.y = Math.PI / 2; casa.add(hu);
      var v = pz(0, 0, 0, hu), a = .13, k;
      v.caja(M.vieja, 0, 0, 0, a, h, .1).caja(M.vieja, w - a, 0, 0, w, h, .1).caja(M.vieja, a, 0, 0, w - a, a, .1).caja(M.vieja, a, h - a, 0, w - a, h, .1).caja(M.vieja, w / 2 - .06, a, 0, w / 2 + .06, h - a, .1).caja(M.vieja, a, h * .45, 0, w - a, h * .45 + .08, .09);
      v.caja(M.pers, a, h * (puerta ? .72 : .62), .02, w - a, h - a, .08); for (k = 1; k < 5; k++) v.lineas([a, h * (puerta ? .72 : .62) + k * .09, .085, w - a, h * (puerta ? .72 : .62) + k * .09, .085], L.f);
      v.caja(M.cristal, a, a, .01, w - a, h - a, .03, null).listo();
      var n = pz(0, 0, 0, hu), b = .07;
      n.caja(M.antra, 0, 0, 0, b, h, .12).caja(M.antra, w - b, 0, 0, w, h, .12).caja(M.antra, b, 0, 0, w - b, b, .12).caja(M.antra, b, h - b, 0, w - b, h, .12).caja(M.antra, w / 2 - .04, b, 0, w / 2 + .04, h - b, .1);
      n.caja(M.nuevo, b, b, .02, w - b, h - b, .05, null).lineas([w * .14, h * .42, .055, w * .32, h * .78, .055, w * .2, h * .34, .055, w * .36, h * .66, .055, w * .64, h * .42, .055, w * .82, h * .78, .055], L.f).listo();
      vent.push({ v: v.g, n: n.g });
    }
    M.nuevo = material('#7f9da4', '#54707a', { liso: 1 });
    ventana(-4.25, 4.13, 2.86, 1.6, 1.3); ventana(-1.8, 4.13, 2.86, 1.6, 1.3); ventana(.38, 3.33, 1.3, 2.4, 2.15, true, true);
    ventana(-4.2, .12, 2.86, 4.4, 2.38, false, true); ventana(2, .95, 2.86, 2, 1.35); ventana(4.88, .08, 1.4, 3.5, 2.27, true, true);

    /* 1. pérgola de lamas */
    var P = { postes: [], vigas: [], lamas: [] };
    [[-4.72, 7.02], [1.02, 7.02], [1.02, 3.2]].forEach(function (q) { var a = pz(q[0], .12, q[1]); a.caja(M.antra, -.09, 0, -.09, .09, 2.62, .09).listo(); P.postes.push(a.g); });
    [[-4.81, 6.92, 1.11, 7.12], [-4.81, 3.02, 1.11, 3.2], [.93, 3.2, 1.11, 6.92], [-4.81, 3.2, -4.63, 6.92]].forEach(function (q) { var a = pz(0, 2.74, 0); a.caja(M.antra, q[0], 0, q[1], q[2], .26, q[3]).listo(); P.vigas.push(a.g); });
    for (i = 0; i < 15; i++) { var la = pz(0, 2.88, 3.36 + i * .2465); la.caja(M.lama, -4.62, -.018, -.125, .92, .018, .125).listo(); P.lamas.push(la.g); }

    /* 2. cortina de cristal */
    var hojas = [], guia = pz(); guia.caja(M.antra, -4.63, .12, 6.96, .93, .17, 7.08).caja(M.antra, .96, .12, 3.3, 1.08, .17, 6.92).listo();
    function hoja(w, h) { return function (p) { p.caja(M.vidrio, .02, 0, -.012, w - .02, h, .012, L.v).caja(M.acero, .02, 0, -.03, w - .02, .06, .03, L.f).caja(M.acero, .02, h - .06, -.03, w - .02, h, .03, L.f).listo({ sinSombra: 1 }); }; }
    for (i = 0; i < 6; i++) { var a1 = pz(-4.62 + i * .925, .17, 7.02); hoja(.925, 2.56)(a1); hojas.push({ g: a1.g, eje: 'x', a: 0, fin: -4.62 + i * .925, ini: .05 }); }
    for (i = 0; i < 4; i++) { var a2 = pz(1.02, .17, 3.3 + (i + 1) * .905); a2.g.rotation.y = Math.PI / 2; hoja(.905, 2.56)(a2); hojas.push({ g: a2.g, eje: 'z', fin: 3.3 + (i + 1) * .905, ini: 6.9 }); }
    hojas = hojas.slice(0, 6).concat(hojas.slice(6).reverse().reverse());

    /* 3. techo de cristal en la terraza de arriba */
    var C = { postes: [], vigas: [], vidrios: [] };
    [2.86, -.25, -3.36].forEach(function (z) { var a = pz(4.98, 3.28, z); a.caja(M.antra, -.07, 0, -.07, .07, 2.05, .07).listo(); C.postes.push(a.g); });
    var tec = new T.Group(); tec.position.set(.5, 5.92, 0); tec.rotation.z = -Math.atan2(.62, 4.6); casa.add(tec); var LT = 4.68;
    var vp = pz(0, 0, 0, tec); vp.caja(M.antra, 0, -.1, -3.5, .14, .08, 3).caja(M.antra, LT - .16, -.12, -3.5, LT, .08, 3).listo(); C.vigas.push(vp.g);
    for (i = 0; i < 6; i++) { var zc = -3.46 + i * 1.28; var ra = pz(.14, 0, 0, tec); ra.caja(M.antra, 0, -.08, zc - .04, LT - .3, .06, zc + .04).listo(); C.vigas.push(ra.g); }
    for (i = 0; i < 5; i++) { var vi = pz(0, .07, 0, tec); vi.caja(M.vidrio2, .06, 0, -3.42 + i * 1.28, LT - .04, .03, -2.22 + i * 1.28, L.v).listo(); C.vidrios.push(vi.g); }

    /* 5. toldo de brazos */
    var caj = pz(5, 2.62, 0); caj.caja(M.antra, 0, 0, -2.75, .22, .24, 2.05).listo();
    var tg = new T.Group(); tg.position.set(5.2, 2.76, 0); tg.rotation.z = -.27; casa.add(tg);
    var lona = pz(0, 0, 0, tg); lona.caja(M.toldo, 0, 0, -2.65, 2.9, .025, 1.95); for (i = 1; i < 6; i++) lona.lineas([0, .03, -2.65 + i * .766, 2.9, .03, -2.65 + i * .766], L.f); lona.listo();
    var falda = pz(0, 0, 0, tg); falda.caja(M.antra, -.05, -.05, -2.7, .06, .05, 2).caja(M.toldo, 0, -.32, -2.65, .02, -.04, 1.95).listo();
    var brazos = pz(0, -.06, 0, tg); brazos.caja(M.acero, 0, -.03, -2.3, 2.85, .03, -2.22, L.f).caja(M.acero, 0, -.03, 1.52, 2.85, .03, 1.6, L.f).listo();

    /* 6. barandilla de la piscina */
    var bar = [];
    function panel(x, z, giro, w) { var a = pz(x, .16, z); a.g.rotation.y = giro; a.caja(M.vidrio, .05, .1, -.02, w - .05, 1.2, .02, L.v).caja(M.acero, w * .22, 0, -.05, w * .22 + .09, .26, .05, L.f).caja(M.acero, w * .72, 0, -.05, w * .72 + .09, .26, .05, L.f).listo({ sinSombra: 1 }); bar.push(a.g); }
    for (i = 0; i < 3; i++) panel(2.4, 10 - i * 1.25, Math.PI / 2, 1.25);
    for (i = 0; i < 5; i++) panel(2.4 + i * 1.4, 10, 0, 1.4);
    for (i = 0; i < 4; i++) panel(9.4, 10 - i * 1.25, Math.PI / 2, 1.25);
    for (i = 0; i < 5; i++) panel(8 - i * 1.4, 5, 0, 1.4);

    /* huecos en discontinua */
    function caj12(x0, y0, z0, x1, y1, z1) { var e = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); e.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return Array.from(new T.EdgesGeometry(e).attributes.position.array); }
    function disc(l) { var m = matLinea('#851E31', 1, 3.2, 1.25), me = new T.Mesh(geoLineas(l), m); m.depthTest = false; me.renderOrder = 6; casa.add(me); return me; }
    var D = [null, disc(caj12(-4.85, .12, 3, 1.15, 3.02, 7.15)), disc(caj12(-4.6, .14, 6.98, .95, 2.74, 7.06).concat(caj12(.98, .14, 3.3, 1.06, 2.74, 6.95))),
      disc([.5, 5.95, 3, 5.05, 5.33, 3, .5, 5.95, -3.5, 5.05, 5.33, -3.5, .5, 5.95, 3, .5, 5.95, -3.5, 5.05, 5.33, 3, 5.05, 5.33, -3.5, 5.05, 3.28, 3, 5.05, 5.33, 3, 5.05, 3.28, -3.5, 5.05, 5.33, -3.5, .5, 3.28, 3, .5, 5.95, 3]),
      disc([].concat(caj12(-4.25, 4.13, 2.9, -2.65, 5.43, 3.2), caj12(-1.8, 4.13, 2.9, -.2, 5.43, 3.2), caj12(.5, 3.33, -1.1, .8, 5.48, 1.3), caj12(2, .95, 2.9, 4, 2.3, 3.2), caj12(5, .08, -2.1, 5.3, 2.35, 1.4))),
      disc([5.2, 2.76, 1.95, 8, 1.99, 1.95, 5.2, 2.76, -2.65, 8, 1.99, -2.65, 8, 1.99, 1.95, 8, 1.99, -2.65, 5.2, 2.76, 1.95, 5.2, 2.76, -2.65, 8, 1.99, 1.95, 8, .08, 1.95, 8, 1.99, -2.65, 8, .08, -2.65, 8, .09, 1.95, 8, .09, -2.65]),
      disc(caj12(2.4, .16, 5, 9.4, 1.36, 10))];

    /* cámara de cada paso: azimut, elevación, ancho que se ve, centro */
    var CAM = [
      { a: 40, e: 27, w: 25, x: 1.6, y: 1.6, z: 2.4 },
      { a: 27, e: 25, w: 15.5, x: -.8, y: 2.2, z: 4.4 },
      { a: 33, e: 17, w: 14.5, x: -.6, y: 2, z: 4.6 },
      { a: 45, e: 31, w: 15.5, x: 1, y: 3.9, z: .8, s: .05 },
      { a: 34, e: 40, w: 16.5, x: -.9, y: 4, z: 1.4, s: .06 },
      { a: 65, e: 22, w: 15.5, x: 5.6, y: 1.3, z: -.3, s: .01 },
      { a: 38, e: 31, w: 17, x: 5.2, y: 1.1, z: 6.2, s: -.05 },
      { a: 41, e: 25, w: 24.5, x: 1.6, y: 1.8, z: 2.4 }];
    var ancho = 1, alto = 1, movil = false, rad = Math.PI / 180;
    function tamano() {
      ancho = lienzo.clientWidth || 1; alto = lienzo.clientHeight || 1; movil = ancho < 860;
      var d = Math.min(window.devicePixelRatio || 1, 2); ren.setPixelRatio(d); ren.setSize(ancho, alto, false); res.value.set(ancho * d, alto * d); grosor.value = (movil ? 1.05 : 1.35) * d; cam.aspect = ancho / alto;
      if (movil) cam.clearViewOffset(); else cam.setViewOffset(ancho, alto, -ancho * .19, alto * .015, ancho, alto);
      cam.updateProjectionMatrix();
    }
    var luzA = new T.Color(), cN = new T.Color('#7f9da4').clone(), cL = new T.Color('#f7cf6b'), cC = new T.Color('#8ea6ab'), rN = new T.Color('#54707a'), rL = new T.Color('#ffd27a');

    function ver(g, si) { g.visible = si; }
    function pinta(t) {
      var k = Math.min(7, Math.floor(t)), u = t - k, i;
      var A = CAM[Math.max(0, k - 1)], B = CAM[k], m = k === 0 ? 1 : suave(tramo(u, 0, .34)), c = {};
      for (var q in CAM[3]) c[q] = mezcla(A[q] || 0, B[q] || 0, m);
      if (!movil) cam.setViewOffset(ancho, alto, -ancho * (.19 + c.s), alto * .015, ancho, alto);
      c.a += (u - .5) * 5 * (k < 7 ? 1 : .6);
      /* w es el ancho visible en la mitad de pantalla que ocupa la casa */
      var util = movil ? ancho : ancho * .64, porAlto = movil ? alto * 1.12 : alto * 1.15, px = Math.min(util, porAlto * 1.12), altoMundo = c.w * alto / px, dist = altoMundo / 2 / Math.tan(cam.fov * rad / 2);
      cam.position.set(c.x + Math.sin(c.a * rad) * Math.cos(c.e * rad) * dist, c.y + Math.sin(c.e * rad) * dist, c.z + Math.cos(c.a * rad) * Math.cos(c.e * rad) * dist);
      cam.near = Math.max(1, dist - 30); cam.far = dist + 40; cam.updateProjectionMatrix(); cam.lookAt(c.x, c.y, c.z);

      var av = function (n) { return k > n ? 1 : k < n ? 0 : u; };
      for (i = 1; i < 7; i++) { var d = D[i], a = av(i), al = a <= 0 || a >= 1 ? 0 : tramo(a, .04, .1) * (1 - tramo(a, .66, .8)); d.visible = al > 0; if (al > 0) { d.material.uniforms.uA.value = al; d.material.uniforms.uP.value = suave(tramo(a, .04, .3)) * .25; } }

      /* 1 */
      var p1 = av(1);
      P.postes.forEach(function (g, i) { var v = sale(tramo(p1, .26 + i * .03, .4 + i * .03)); ver(g, v > 0); g.scale.y = Math.max(.001, v); });
      P.vigas.forEach(function (g, i) { var v = sale(tramo(p1, .36 + i * .025, .5 + i * .025)); ver(g, v > 0); g.position.y = 2.74 + (1 - v) * 1.7; });
      var abre = k === 1 ? suave(tramo(u, .74, .98)) : k > 1 ? 1 - .45 * tramo(t, 6.8, 7.4) : 0;
      P.lamas.forEach(function (g, i) { var v = sale(tramo(p1, .46 + i * .013, .56 + i * .013)); ver(g, v > 0); g.position.y = 2.88 + (1 - v) * 1.5; g.rotation.x = -abre * .95 + (1 - v) * .8; });
      /* 2 */
      var p2 = av(2); ver(guia.g, p2 > .24);
      hojas.forEach(function (h, i) { var v = sale(tramo(p2, .26 + i * .042, .42 + i * .042)); ver(h.g, v > 0); h.g.position[h.eje] = mezcla(h.ini, h.fin, v); });
      /* 3 */
      var p3 = av(3);
      C.postes.forEach(function (g, i) { var v = sale(tramo(p3, .25 + i * .03, .38 + i * .03)); ver(g, v > 0); g.scale.y = Math.max(.001, v); });
      C.vigas.forEach(function (g, i) { var v = sale(tramo(p3, .34 + i * .022, .47 + i * .022)); ver(g, v > 0); if (i) g.scale.x = Math.max(.001, v); else g.position.y = (1 - v) * 1.2; });
      C.vidrios.forEach(function (g, i) { var v = sale(tramo(p3, .5 + i * .05, .66 + i * .05)); ver(g, v > 0); g.position.y = .07 + (1 - v) * 1.9; });
      /* 4 */
      var p4 = av(4), le = k === 4 ? suave(tramo(u, .04, .28)) * (1 - suave(tramo(u, .84, 1))) : 0;
      cub.g.position.y = le * 3.4; cub.g.position.x = -le * 1.6; cub.g.position.z = -le * 1.4;
      vent.forEach(function (h, i) {
        var v = suave(tramo(p4, .24 + i * .035, .4 + i * .035)), n = sale(tramo(p4, .42 + i * .035, .6 + i * .035));
        ver(h.v, v < 1); h.v.position.z = v * 1.5; h.v.position.y = -v * .25; h.v.scale.setScalar(1 - v * .35 * (v > .6 ? (v - .6) / .4 : 0)); ver(h.n, n > 0); h.n.position.z = (1 - n) * 1.7;
      });
      /* 5 */
      var p5 = av(5), v5 = sale(tramo(p5, .22, .34)), s5 = suave(tramo(p5, .36, .74)); ver(caj.g, v5 > 0); caj.g.scale.z = Math.max(.001, v5); tg.visible = s5 > 0;
      lona.g.scale.x = brazos.g.scale.x = Math.max(.001, s5); falda.g.position.x = 2.9 * s5; falda.g.rotation.z = .27;
      /* 6 */
      var p6 = av(6); bar.forEach(function (g, i) { var v = sale(tramo(p6, .24 + i * .024, .36 + i * .024)); ver(g, v > 0); g.scale.y = Math.max(.001, v); });
      /* 7: luces y materiales */
      var luz = k === 7 ? suave(tramo(u, .12, .32)) : 0, re = k === 7 ? suave(tramo(u, .4, .72)) : 0; reales.value = re;
      M.nuevo.u.uPlano.value.copy(luzA.copy(cN).lerp(cL, luz)); M.nuevo.color.copy(luzA.copy(rN).lerp(rL, luz)); M.nuevo.u.uEmi.value.set('#a8741c').multiplyScalar(luz * .55);
      ren.render(esc, cam);
    }
    tamano(); return { pinta: pinta, tamano: tamano };
  }
  return { crear: crear };
})();
