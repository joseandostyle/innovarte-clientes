/* La casa del logo de Carpintería Muchamiel, en 3D y a línea. Se amuebla según el avance (0 a 8):
   0 logo y casa vacía · 1 cocina · 2 armario · 3 baño · 4 escalera · 5 puertas · 6 pérgola y tarima · 7 acabada */
window.CASA = (function () {
  'use strict';
  var T, U, S = 10 / 572, ALTO = 5.2;
  var X = function (x) { return (x - 33) * S; }, Y = function (y) { return (470 - y) * S + ALTO; };   /* del dibujo del logo a metros */
  var lim = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; }, tr = function (v, a, b) { return lim((v - a) / (b - a)); };
  var suave = function (v) { return v * v * (3 - 2 * v); }, sale = function (v) { return 1 - Math.pow(1 - v, 3); }, mez = function (a, b, t) { return a + (b - a) * t; };

  var LUCES = [[1.9, 2.0, 3.1], [3.4, 2.0, 3.1], [3, 1.9, .9], [8, 2.5, 2.6], [2.9, 5.2, 1], [7.4, 5.6, 2.6], [13.6, 2.4, 2.7]];
  var VERT = 'varying vec3 vP;varying vec3 vN;varying vec3 vO;void main(){vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  var FRAG = ['varying vec3 vP;varying vec3 vN;varying vec3 vO;uniform vec3 uC;uniform vec3 uR;uniform float uA;uniform float uVeta;uniform float uEmi;uniform float uReal;uniform float uLuz;uniform float uCorte;uniform vec3 uL[7];',
    'float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}',
    'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}',
    'void main(){if(vP.y>uCorte)discard;vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;',
    'float ca=N.y>.6?1.:N.y<-.6?.7:abs(N.z)>.6?.93:N.x<0.?.86:.8;',
    'vec3 c=mix(uC,uR,uReal)*ca;',
    'if(uVeta>0.){vec3 a=abs(N);vec2 q=a.y>.6?vec2(vO.z,vO.x):vec2(a.x>.6?vO.z:vO.x,vO.y);float r=n(vec2(q.x*5.,q.y*.7));float v=sin((q.x*17.+r*7.)*2.)*.5+.5;float f=n(vec2(q.x*70.,q.y*2.5));c*=1.-uVeta*(.05+.16*uReal)*smoothstep(.55,1.,v)-uVeta*(.02+.12*uReal)*f;}',
    'vec3 e=vec3(0.);for(int i=0;i<7;i++){vec3 d=uL[i]-vP;float k=dot(d,d);e+=vec3(1.,.8,.52)*(max(dot(N,normalize(d)),0.)*.85+.15)/(1.+.55*k);}',
    'c=mix(c,c*vec3(.86,.86,.9)+c*e*.95,uLuz);c=mix(c,mix(c,vec3(1.,.86,.58)*1.05,.92),uEmi*uLuz);',
    'gl_FragColor=vec4(c,uA);}'].join('\n');
  var M = {}, L = {};
  function mat(c, real, o) {
    o = o || {};
    var col = function (x) { var k = new T.Color(); k.setStyle(x, T.LinearSRGBColorSpace); return k; };
    return new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: !!o.t, side: o.t === 2 ? T.DoubleSide : T.FrontSide, depthWrite: o.t !== 2, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2,
      uniforms: { uC: { value: col(c) }, uR: { value: col(real || c) }, uA: o.a || { value: 1 }, uVeta: { value: o.v || 0 }, uEmi: { value: o.e || 0 }, uReal: U.real, uLuz: U.luz, uL: { value: LUCES.map(function (l) { return new T.Vector3(l[0], l[1], l[2]); }) }, uCorte: o.k || { value: 99 } } });
  }
  function linea(c, g, a, raya) {
    var k = new T.Color(); k.setStyle(c, T.LinearSRGBColorSpace);
    return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide,
      uniforms: { uRes: U.res, uG: { value: g }, uD: U.dpr, uC: { value: k }, uA: a, uRaya: { value: raya || 0 } },
      vertexShader: 'attribute vec3 a0;attribute vec3 a1;uniform vec2 uRes;uniform float uG;uniform float uD;varying float vL;void main(){vec4 p=projectionMatrix*modelViewMatrix*vec4(a0,1.),q=projectionMatrix*modelViewMatrix*vec4(a1,1.);vec2 d=(q.xy/q.w-p.xy/p.w)*uRes*.5;float l=length(d);d=l<.001?vec2(1.,0.):d/l;vec4 r=mix(p,q,position.x);vec2 o=(vec2(-d.y,d.x)*position.y+d*(position.x*2.-1.)*.4)*uG*uD;r.xy+=o/uRes*r.w;r.z-=.0004*r.w;vL=position.x*l/uD;gl_Position=r;}',
      fragmentShader: 'uniform vec3 uC;uniform float uA;uniform float uRaya;varying float vL;void main(){if(uRaya>0.&&fract(vL/uRaya)>.58)discard;gl_FragColor=vec4(uC,uA);}' });
  }
  var BASE;
  function geoL(a) {
    var g = new T.InstancedBufferGeometry(), n = a.length / 6, p = new Float32Array(n * 3), q = new Float32Array(n * 3);
    for (var i = 0; i < n; i++) for (var j = 0; j < 3; j++) { p[i * 3 + j] = a[i * 6 + j]; q[i * 3 + j] = a[i * 6 + 3 + j]; }
    g.setAttribute('position', BASE); g.setIndex([0, 1, 2, 2, 1, 3]); g.setAttribute('a0', new T.InstancedBufferAttribute(p, 3)); g.setAttribute('a1', new T.InstancedBufferAttribute(q, 3)); g.instanceCount = n; return g;
  }

  /* una pieza: formas fundidas por material, con sus aristas */
  function Pieza(padre, o) { this.g = new T.Group(); this.m = new Map(); this.l = new Map(); this.o = o || {}; padre.add(this.g); if (o && o.en) this.g.position.set(o.en[0], o.en[1], o.en[2]); }
  Pieza.prototype.geo = function (g0, m, l) {
    var g = g0.index ? g0.toNonIndexed() : g0, d = this.m.get(m) || { p: [], n: [] }, p = g.attributes.position.array, n = g.attributes.normal.array;
    for (var i = 0; i < p.length; i++) { d.p.push(p[i]); d.n.push(n[i]); } this.m.set(m, d);
    if (l !== null) { l = l || L.t; var e = new T.EdgesGeometry(g0, 25).attributes.position.array, v = this.l.get(l) || []; for (i = 0; i < e.length; i++) v.push(e[i]); this.l.set(l, v); }
    return this;
  };
  Pieza.prototype.c = function (m, x0, y0, z0, x1, y1, z1, l) { var g = new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return this.geo(g, m, l); };
  Pieza.prototype.xy = function (m, pts, z0, z1, l) { var s = new T.Shape(); pts.forEach(function (p, i) { s[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); var g = new T.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false }); g.translate(0, 0, z0); return this.geo(g, m, l); };
  Pieza.prototype.xz = function (m, pts, y0, y1, l) { var s = new T.Shape(); pts.forEach(function (p, i) { s[i ? 'lineTo' : 'moveTo'](p[0], -p[1]); }); var g = new T.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, 0); return this.geo(g, m, l); };
  Pieza.prototype.seg = function (l, a) { this.l.set(l, (this.l.get(l) || []).concat(a)); return this; };
  Pieza.prototype.ya = function () {
    var g = this.g, r = this.o.r || 0;
    this.m.forEach(function (d, m) { var b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(d.p, 3)); b.setAttribute('normal', new T.Float32BufferAttribute(d.n, 3)); var me = new T.Mesh(b, m); me.renderOrder = m.depthWrite ? r : 6; g.add(me); });
    this.l.forEach(function (a, m) { var me = new T.Mesh(geoL(a), m); me.frustumCulled = false; me.renderOrder = r + 1; g.add(me); });
    return this;
  };

  function crear(lienzo) {
    T = window.THREE; U = { real: { value: 0 }, luz: { value: 0 }, res: { value: new T.Vector2(1, 1) }, dpr: { value: 1 }, casco: { value: 0 }, hueco: { value: 0 }, corte: { value: 99 }, lin: { value: .92 }, linC: { value: 0 } };
    BASE = new T.Float32BufferAttribute([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0], 3);
    var ren; try { ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    ren.setClearColor(0, 0); ren.outputColorSpace = T.LinearSRGBColorSpace;
    var esc = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, 4, 140), casa = new T.Group(), alta = new T.Group(), techo = new T.Group(), piezas = [];
    esc.add(casa); casa.add(alta, techo);

    var cas = { t: 1, a: U.casco };
    M.pared = mat('#ffffff', '#fbf8f3', cas); M.dentro = mat('#f0eeeb', '#f6f1e9', cas); M.forjado = mat('#e4e2de', '#e6e0d6', cas); M.suelo = mat('#e9e7e3', '#d8cbb8', cas); M.solar = mat('#ebebea', '#d5d2cb', cas); M.vent = mat('#b9c3c6', '#8fa3ac', cas);
    M.mad = mat('#b8926f', '#a9794f', { v: 1 }); M.osc = mat('#8d6b57', '#74503a', { v: 1 }); M.cla = mat('#d3b392', '#cda377', { v: 1 }); M.pie = mat('#3a3a3a', '#262524'); M.bla = mat('#ffffff', '#f7f3ec'); M.neg = mat('#1e1e1e', '#1a1a1a'); M.tela = mat('#dedcd8', '#cfc8bd');
    M.luz = mat('#ffffff', '#fff3d6', { e: 1 }); M.vid = mat('#a9b4b7', '#c9d2d2', { t: 2, a: { value: .38 } }); M.esp = mat('#d3dadb', '#dbe2e2');
    M.rojo = mat('#DE0411', '#D30410'); M.marco = mat('#DE0411', '#D30410', { k: U.corte });
    L.t = linea('#1E1E1E', 1.25, U.lin); L.f = linea('#1E1E1E', .8, U.lin); L.c = linea('#1E1E1E', 1.25, U.linC); L.h = linea('#DE0411', 1.7, U.hueco, 9); L.r = linea('#8A0109', 1.1, { value: 1 });

    /* ---------- el serrucho y el marco, con las medidas del logo ---------- */
    var sierra = [[38, 252], [281, 149], [283, 233], [290, 243], [304, 244], [313, 236], [316, 143], [640, 11], [651, 22], [651, 208], [600, 203], [599, 222], [552, 222], [552, 243], [501, 244], [501, 264], [455, 265], [455, 292], [405, 293], [405, 317], [351, 319], [350, 343], [63, 470], [33, 480], [34, 422], [58, 397], [82, 376], [98, 352], [100, 332], [92, 314], [70, 302], [38, 295]].map(function (p) { return [X(p[0]), Y(p[1])]; });
    new Pieza(techo, { r: 4 }).xy(M.rojo, sierra, 5.25, 5.6, L.r).ya();
    var y0 = Y(466), y1 = Y(212);
    new Pieza(techo, { r: 3 }).xy(M.rojo, [[-.25, y0 + .75], [10.75, y1 + .75], [10.75, y1 + 1.03], [-.25, y0 + 1.03]], -.25, 5.25, L.r).ya();
    var marco = new Pieza(casa, { r: 4 }), pz = [5.25, 5.55], P = function (l) { return l.map(function (p) { return [X(p[0]), Y(p[1])]; }); };
    marco.xy(M.marco, P([[33, 468], [63, 468], [63, 753], [606, 753], [606, 284], [625, 279], [641, 291], [853, 559], [976, 266], [1019, 266], [1019, 778], [985, 778], [985, 324], [884, 584], [868, 607], [846, 601], [640, 340], [640, 779], [33, 779]]), pz[0], pz[1], null).ya();

    /* ---------- la casa: planta baja, primera planta ---------- */
    var o = { r: 0 }, b = new Pieza(casa, o);
    b.c(M.solar, -1.6, -.4, -1.1, 18.6, -.1, 7.4, L.c).c(M.suelo, 0, -.1, 0, 10, .12, 5.25, L.c);
    b.c(M.dentro, 0, .12, 0, 10, 3, .2, L.c).c(M.pared, 9.8, .12, .2, 10, 3, 2.1, L.c).c(M.pared, 9.8, .12, 3.2, 10, 3, 5.25, L.c).c(M.pared, 9.8, 2.35, 2.1, 10, 3, 3.2, L.c);
    b.c(M.dentro, 6.2, .12, .2, 6.36, 3, .85, L.c).c(M.dentro, 6.2, .12, 2.75, 6.36, 3, 3.5, L.c).c(M.dentro, 6.2, 2.35, .85, 6.36, 3, 2.75, L.c);
    b.c(M.vent, .5, 1.25, -.03, 1.0, 2.5, .0, L.c).ya();
    var losa = [[0, 0], [6.35, 0], [6.35, 1.4], [9.85, 1.4], [9.85, 0], [10, 0], [10, 5.25], [0, 5.25]], yr = function (x) { return ALTO + .78 + x * .4447; };
    var a = new Pieza(alta, o);
    a.xz(M.forjado, losa, 3, 3.2, L.c).xy(M.dentro, [[0, 3.2], [10, 3.2], [10, yr(10)], [0, yr(0)]], 0, .2, L.c).c(M.pared, 9.8, 3.2, .2, 10, yr(9.8), 5.25, L.c);
    a.c(M.dentro, 4.5, 3.2, .2, 4.64, 5.9, 3.3, L.c).c(M.vent, 6.9, 5.4, .2, 9.2, 7.3, .24, L.c).seg(L.c, [8.05, 5.4, .25, 8.05, 7.3, .25, 6.9, 6.35, .25, 9.2, 6.35, .25]).ya();

    /* piezas que llegan: de = desde dónde, t0 a t1 = cuándo */
    function pon(padre, t0, t1, de, en) { var p = new Pieza(padre, { r: 2, en: en }); p.t0 = t0; p.t1 = t1; p.de = de; p.en = en || [0, 0, 0]; piezas.push(p); return p; }
    function hueco(padre, t0, t1, cajas) { var p = new Pieza(padre, { r: 5 }); p.h0 = t0; p.h1 = t1; cajas.forEach(function (c) { p.seg(L.h, Array.from(new T.EdgesGeometry(new T.BoxGeometry(c[3] - c[0], c[4] - c[1], c[5] - c[2]).translate((c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2)).attributes.position.array)); }); p.ya(); piezas.push(p); }
    var i, z, x, p;

    /* 1 · cocina */
    hueco(casa, 1.1, 1.78, [[1.15, .12, .2, 4.7, 1.05, .85], [4.7, .12, .2, 6.15, 2.55, .85], [1.15, 1.6, .2, 4.7, 2.4, .58], [1.5, .12, 2.6, 4.1, 1.08, 3.6]]);
    for (i = 0; i < 2; i++) { x = 4.72 + i * .71; pon(casa, 1.24 + i * .05, 1.46 + i * .05, [0, 3.2, 0]).c(M.mad, x, .2, .2, x + .7, 2.55, .85).seg(L.f, [x, 1.35, .86, x + .7, 1.35, .86]).ya(); }
    p = pon(casa, 1.34, 1.52, [0, 0, 2.6]); for (i = 0; i < 5; i++) { x = 1.15 + i * .71; p.c(i % 2 ? M.bla : M.bla, x, .22, .2, x + .71, .98, .82); if (i % 2) p.seg(L.f, [x, .47, .83, x + .71, .47, .83, x, .73, .83, x + .71, .73, .83]); } p.c(M.neg, 1.15, .12, .25, 4.7, .22, .74).ya();
    pon(casa, 1.46, 1.62, [0, 2.4, 0]).c(M.pie, 1.1, .98, .2, 4.72, 1.05, .87).c(M.pie, 1.15, 1.05, .2, 4.7, 1.6, .23).c(M.neg, 2.0, 1.05, .35, 2.7, 1.07, .75).ya();
    p = pon(casa, 1.5, 1.68, [0, 2.6, 0]); for (i = 0; i < 5; i++) { x = 1.15 + i * .71; p.c(M.mad, x, 1.62, .2, x + .71, 2.4, .56); } p.c(M.luz, 1.2, 1.59, .45, 4.65, 1.62, .53).ya();
    p = pon(casa, 1.58, 1.76, [0, 0, 3.6]); for (i = 0; i < 4; i++) { x = 1.55 + i * .625; p.c(M.osc, x, .2, 2.7, x + .625, 1.0, 3.52); } p.c(M.neg, 1.65, .12, 2.8, 3.95, .2, 3.42).ya();
    pon(casa, 1.68, 1.82, [0, 2, 0]).c(M.pie, 1.48, 1, 2.6, 4.12, 1.08, 3.6).c(M.pie, 1.48, .12, 2.6, 1.55, 1, 3.6).ya();
    p = pon(casa, 1.74, 1.88, [0, 1.6, 0]); for (i = 0; i < 3; i++) { x = 2.05 + i * .75; p.c(M.luz, x - .09, 1.85, 3.0, x + .09, 2.07, 3.18).seg(L.t, [x, 2.07, 3.09, x, 3, 3.09]); } p.ya();

    /* 2 · armario y cama */
    pon(alta, 1.92, 2.12, [0, 3, 0]).c(M.bla, 5.0, 3.32, 2.2, 7.0, 3.62, 4.0).c(M.tela, 5.6, 3.62, 2.18, 7.02, 3.68, 4.02).c(M.bla, 5.08, 3.62, 2.35, 5.5, 3.78, 3.0).c(M.bla, 5.08, 3.62, 3.2, 5.5, 3.78, 3.85).ya();
    hueco(alta, 2.08, 2.7, [[9.05, 3.2, 1.55, 9.8, 6.05, 5.05]]);
    p = pon(alta, 2.24, 2.46, [0, 3.4, 0]); p.c(M.cla, 9.74, 3.2, 1.55, 9.8, 6.05, 5.05).c(M.mad, 9.05, 3.2, 1.55, 9.8, 3.3, 5.05).c(M.mad, 9.05, 5.95, 1.55, 9.8, 6.05, 5.05); for (i = 0; i < 5; i++) { z = 1.55 + i * .86; p.c(M.mad, 9.05, 3.3, z, 9.8, 5.95, z + .06); } p.ya();
    p = pon(alta, 2.4, 2.58, [-2.4, 0, 0]); for (i = 0; i < 4; i++) { z = 1.61 + i * .86; p.c(M.cla, 9.1, 5.3, z, 9.74, 5.35, z + .8); if (i !== 1) { p.c(M.cla, 9.12, 3.3, z, 9.74, 4.05, z + .8).seg(L.f, [9.11, 3.55, z, 9.11, 3.55, z + .8, 9.11, 3.8, z, 9.11, 3.8, z + .8]); } if (i === 3) p.c(M.cla, 9.1, 4.65, z, 9.74, 4.7, z + .8); else p.c(M.neg, 9.38, 5.08, z, 9.42, 5.12, z + .8); p.c(M.luz, 9.68, 5.25, z + .05, 9.74, 5.3, z + .75); } p.ya();
    p = pon(alta, 2.5, 2.64, [0, 1.6, 0]); [[1, 4], [2, 5], [0, 3]].forEach(function (q) { for (var k = 0; k < q[1]; k++) { var zz = 1.72 + q[0] * .86 + k * .13; p.c([M.bla, M.tela, M.osc][k % 3], 9.2, 4.25 - (k % 2) * .15, zz, 9.62, 5.06, zz + .07, L.f); } }); p.ya();
    var hojas = [[1.55, 1], [3.27, -1], [3.29, 1], [5.05, -1]].map(function (h, k) { var q = pon(alta, 2.56 + k * .03, 2.7 + k * .03, [0, 3.2, 0], [9.03, 3.22, h[0]]); var d = h[1] > 0 ? [0, .85] : [-.85, 0]; q.c(M.mad, -.05, 0, d[0], 0, 2.8, d[1]).ya(); q.gira = h[1]; return q; });

    /* 3 · baño */
    pon(alta, 2.92, 3.1, [0, 3, 0]).c(M.bla, .15, 3.2, .2, 1.25, 3.3, 2.1).c(M.vid, 1.23, 3.3, .2, 1.27, 4.95, 2.1).ya();
    hueco(alta, 3.08, 3.7, [[1.75, 3.62, .2, 4.2, 4.12, .78], [1.95, 4.45, .2, 4.0, 5.35, .26]]);
    p = pon(alta, 3.26, 3.5, [0, 0, 2.8]); for (i = 0; i < 2; i++) { x = 1.75 + i * 1.225; p.c(M.mad, x, 3.62, .2, x + 1.225, 4.06, .76).seg(L.f, [x, 3.84, .77, x + 1.225, 3.84, .77]); } p.ya();
    pon(alta, 3.4, 3.56, [0, 2, 0]).c(M.cla, 1.7, 4.06, .2, 4.25, 4.13, .8).ya();
    p = pon(alta, 3.48, 3.64, [0, 1.8, 0]); for (i = 0; i < 2; i++) { x = 2.05 + i * 1.22; p.c(M.neg, x, 4.13, .32, x + .62, 4.26, .72).c(M.neg, x + .28, 4.45, .2, x + .33, 4.5, .45); } p.ya();
    pon(alta, 3.56, 3.74, [0, 2.2, 0]).c(M.esp, 1.95, 4.62, .2, 4.0, 5.4, .24).c(M.luz, 1.95, 5.42, .2, 4.0, 5.46, .26).ya();
    pon(alta, 3.6, 3.76, [0, 0, 2]).c(M.cla, 1.95, 3.24, 1.3, 3.95, 3.28, 2.0).c(M.mad, 4.42, 3.9, 1.1, 4.5, 4.6, 1.16).ya();

    /* 4 · escalera */
    var pel = []; for (i = 0; i < 12; i++) pel.push([9.72 - i * .275 - .42, .12 + (i + 1) * .237 - .1, 9.72 - i * .275, .12 + (i + 1) * .237]);
    hueco(casa, 4.06, 4.62, pel.map(function (q) { return [q[0], q[1], .2, q[2], q[3], 1.3]; }));
    pel.forEach(function (q, k) { pon(casa, 4.2 + k * .032, 4.36 + k * .032, [0, 0, 2.4]).c(k % 1 ? M.mad : M.mad, q[0], q[1], .2, q[2], q[3], 1.3).ya(); });
    p = pon(casa, 4.62, 4.78, [0, 1.8, 0]); pel.forEach(function (q) { var m = (q[0] + q[2]) / 2; p.c(M.neg, m - .015, q[3], 1.24, m + .015, q[3] + .9, 1.27, null); });
    p.xy(M.neg, [[pel[0][2], pel[0][3] + .82], [pel[11][0], pel[11][3] + .87], [pel[11][0], pel[11][3] + .93], [pel[0][2], pel[0][3] + .88]], 1.22, 1.29, null).ya();
    p = pon(casa, 4.7, 4.82, [0, 0, .6]); for (i = 1; i < 12; i += 3) p.c(M.luz, pel[i][0] + .15, pel[i][3] + .3, .2, pel[i][0] + .27, pel[i][3] + .4, .23); p.ya();

    /* 5 · puertas */
    hueco(casa, 5.06, 5.62, [[6.2, .12, .85, 6.36, 2.35, 2.75], [9.8, .12, 2.1, 10, 2.35, 3.2]]);
    pon(casa, 5.2, 5.36, [0, 2.6, 0]).c(M.mad, 6.14, .12, .8, 6.42, 2.35, .88).c(M.mad, 6.14, .12, 2.72, 6.42, 2.35, 2.8).c(M.mad, 6.14, 2.35, .8, 6.42, 2.43, 2.8).c(M.mad, 9.76, .12, 2.04, 10.04, 2.35, 2.12).c(M.mad, 9.76, .12, 3.18, 10.04, 2.35, 3.26).c(M.mad, 9.76, 2.35, 2.04, 10.04, 2.43, 3.26).ya();
    var cris = [[.9, 1], [2.7, -1]].map(function (h, k) { var q = pon(casa, 5.32 + k * .06, 5.52 + k * .06, [0, 2.8, 0], [6.26, .14, h[0]]), d = h[1] > 0 ? [0, .89] : [-.89, 0], w = .06; q.c(M.neg, 0, 0, d[0], .05, 2.19, d[0] + w, null).c(M.neg, 0, 0, d[1] - w, .05, 2.19, d[1], null); [0, .72, 1.44, 2.13].forEach(function (yy) { q.c(M.neg, 0, yy, d[0], .05, yy + w, d[1], null); }); q.c(M.vid, .02, .05, d[0], .03, 2.15, d[1], null).ya(); q.gira = h[1]; return q; });
    var ent = pon(casa, 5.44, 5.64, [0, 2.8, 0], [9.9, .14, 2.12]); ent.c(M.osc, -.05, 0, 0, .05, 2.19, 1.06).c(M.neg, -.12, 1, .92, -.05, 1.05, 1).seg(L.f, [-.06, .55, 0, -.06, .55, 1.06, -.06, 1.1, 0, -.06, 1.1, 1.06, -.06, 1.65, 0, -.06, 1.65, 1.06]).ya();

    /* 6 · tarima y pérgola */
    hueco(casa, 6.04, 6.62, [[10.2, -.1, .2, 17, .1, 5.1], [10.3, .1, .4, 16.9, 2.9, 4.95]]);
    for (i = 0; i < 14; i++) { z = .2 + i * .35; pon(casa, 6.14 + i * .012, 6.28 + i * .012, [4 + i * .15, 0, 0]).c(i % 3 === 1 ? M.cla : M.mad, 10.2, -.1, z, 17, .1, z + .33).ya(); }
    [[10.4, .5], [13.6, .5], [16.65, .5], [10.4, 4.7], [13.6, 4.7], [16.65, 4.7]].forEach(function (q, k) { pon(casa, 6.32 + k * .02, 6.46 + k * .02, [0, 3.4, 0]).c(M.osc, q[0], .16, q[1], q[0] + .2, 2.7, q[1] + .2).c(M.esp, q[0] - .02, .1, q[1] - .02, q[0] + .22, .2, q[1] + .22).ya(); });
    pon(casa, 6.46, 6.6, [0, 2.4, 0]).c(M.osc, 10.2, 2.7, .5, 17.05, 2.92, .7).c(M.osc, 10.2, 2.7, 4.7, 17.05, 2.92, 4.9).ya();
    for (i = 0; i < 12; i++) { x = 10.3 + i * .6; pon(casa, 6.54 + i * .014, 6.68 + i * .014, [0, 1.8, 0]).c(M.mad, x, 2.92, .1, x + .1, 3.1, 5.2).ya(); }
    pon(casa, 6.66, 6.8, [0, 1.6, 0]).c(M.cla, 12.6, .82, 2.1, 15, .9, 3.2).c(M.mad, 12.8, .1, 2.3, 12.9, .82, 3).c(M.mad, 14.7, .1, 2.3, 14.8, .82, 3).c(M.cla, 12.7, .48, 3.5, 14.9, .54, 3.85).c(M.mad, 12.9, .1, 3.55, 13, .48, 3.8).c(M.mad, 14.6, .1, 3.55, 14.7, .48, 3.8).c(M.cla, 12.7, .48, 1.45, 14.9, .54, 1.8).c(M.mad, 12.9, .1, 1.5, 13, .48, 1.75).c(M.mad, 14.6, .1, 1.5, 14.7, .48, 1.75).c(M.luz, 13.5, 2.3, 2.6, 13.75, 2.5, 2.85).seg(L.t, [13.62, 2.5, 2.72, 13.62, 2.95, 2.72]).ya();

    /* ---------- cámara: t, giro, altura, ancho y alto que se ven, y punto al que mira ---------- */
    var K = 4.6, V = [
      [0, 0, 1, 18.6, 15, 8.6, 6.4, 5], [.14, 0, 1, 18.6, 15, 8.6, 6.4, 5], [.62, -30, 19, 21, 17.5, 8.2, 6.6, 3], [.94, -34, 21, 21, 17.5, 8.2, 6.6, 3],
      [1.22, -30, 24, 9.4, 7.4, 3.6, 1.5, 1.8], [1.92, -20, 20, 8.6, 6.6, 3.6, 1.4, 1.8],
      [2.22, -50, 20, 8.6, 6.6, 8.0, K + 4.7, 3], [2.92, -40, 17, 8, 6.2, 8.2, K + 4.6, 3],
      [3.22, -22, 19, 7.4, 5.6, 2.6, K + 4.3, 1.2], [3.92, -12, 15, 6.6, 5.2, 2.7, K + 4.3, 1],
      [4.22, -14, 17, 7, 5.6, 8.1, 1.8, 1.4], [4.92, 2, 13, 6.2, 5.2, 8.1, 1.8, 1.2],
      [5.22, -50, 17, 8.6, 6.4, 7.2, 1.3, 2.4], [5.92, -38, 14, 8, 6, 7.4, 1.3, 2.4],
      [6.25, 24, 20, 13.4, 9.5, 13.0, 2.0, 2.8], [6.92, 34, 17, 12.6, 9, 13.2, 2.0, 2.8],
      [7.34, 0, 5, 19.4, 15.4, 8.6, 6.4, 4], [7.55, 0, 5, 19.4, 15.4, 8.6, 6.4, 4], [8, -15, 9, 21, 16, 8.5, 6.3, 3.2]];
    var movil = false, W = 1, H = 1;
    function tamano() {
      W = lienzo.clientWidth || 1; H = lienzo.clientHeight || 1; movil = W < 860; var d = Math.min(window.devicePixelRatio || 1, 2);
      ren.setPixelRatio(d); ren.setSize(W, H, false); U.res.value.set(W * d, H * d); U.dpr.value = d; cam.aspect = W / H;
    }
    function camara(t) {
      var k = 0; while (k < V.length - 2 && t > V[k + 1][0]) k++;
      var A = V[k], B = V[k + 1], u = tr(t, A[0], B[0]), plano = B[0] - A[0] > .6 ? u : suave(u), q = A.map(function (v, j) { return mez(v, B[j], plano); });
      var az = q[1] * Math.PI / 180, el = q[2] * Math.PI / 180, D = 46, dw = movil ? .94 : .58, dh = movil ? .46 : .8;
      var alto = Math.max(q[4] / dh, q[3] / (dw * W / H));
      cam.fov = 2 * Math.atan(alto / 2 / D) * 180 / Math.PI; cam.position.set(q[5] + Math.sin(az) * Math.cos(el) * D, q[6] + Math.sin(el) * D, q[7] + Math.cos(az) * Math.cos(el) * D); cam.lookAt(q[5], q[6], q[7]); cam.updateProjectionMatrix();
      cam.projectionMatrix.elements[8] = movil ? 0 : -.36; cam.projectionMatrix.elements[9] = movil ? -.42 : .0; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    }
    function pinta(t) {
      var i, p, e, q;
      U.casco.value = suave(tr(t, .16, .46)); U.linC.value = U.casco.value * .92;
      U.corte.value = t < 4 ? mez(9.4, -1, suave(tr(t, .16, .5))) : t < 7 ? -1 : mez(-1, 9.4, suave(tr(t, 7.12, 7.42)));
      marco.g.visible = t < .52 || t > 7.1;
      var sube = K * suave(tr(t, .97, 1.26)) * (1 - suave(tr(t, 5.94, 6.26))); alta.position.y = sube;
      techo.position.y = 3.4 * suave(tr(t, .36, .72)) * (1 - tr(t, 7, 7.36)) + 14 * suave(tr(t, .97, 1.24)) * (1 - sale(tr(t, 6.98, 7.36)));
      techo.visible = techo.position.y < 12;
      U.luz.value = suave(tr(t, 7.4, 7.62)); U.real.value = suave(tr(t, 7.52, 7.84)); U.lin.value = .92 - .42 * U.real.value; if (t > 7) U.linC.value = U.lin.value;
      var hu = 0;
      for (i = 0; i < piezas.length; i++) {
        p = piezas[i];
        if (p.h0) { e = suave(tr(t, p.h0, p.h0 + .1)) * (1 - suave(tr(t, p.h1 + .06, p.h1 + .18))); p.g.visible = e > 0; if (e > hu) hu = e; continue; }
        e = tr(t, p.t0, p.t1); p.g.visible = e > 0; if (!p.g.visible) continue; e = 1 - sale(e);
        p.g.position.set(p.en[0] + p.de[0] * e, p.en[1] + p.de[1] * e, p.en[2] + p.de[2] * e);
      }
      U.hueco.value = hu;
      e = suave(tr(t, 2.7, 2.88)); hojas.forEach(function (h) { h.g.rotation.y = -h.gira * e * (h.gira > 0 ? 1.75 : 1.75); });
      e = suave(tr(t, 5.64, 5.84)); cris.forEach(function (h) { h.g.rotation.y = h.gira * e * 1.15; }); ent.g.rotation.y = -e * .8;
      camara(t); ren.render(esc, cam);
    }
    tamano();
    return { tamano: tamano, pinta: pinta, ren: ren };
  }
  return { crear: crear };
})();
