/* La isla: geometría propia, con la luz de la tarde y de la noche ya calculada (web/isla/*.webp). Necesita three.min.js e isla-datos.js */
(function () {
  'use strict';
  const T = window.THREE, J = window.ISLA_DATOS, M = J.medidas;
  const VS = `attribute vec2 uvl; attribute vec3 tinte; varying vec2 vL, vM; varying vec3 vN, vP; uniform vec3 mov;
    void main(){ vL=uvl; vM=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`;
  const FS = `precision highp float; varying vec2 vL, vM; varying vec3 vN, vP;
    uniform sampler2D d1, d2, no, mA, mB; uniform vec3 esc, peso, cA, cB, fondo, ojo; uniform float mez, tA, tB, brillo, sala, esSala, expo, refl, hueco;
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    void main(){
      vec3 l1=texture2D(d1,vL).rgb, l2=texture2D(d2,vL).rgb, l3=texture2D(no,vL).rgb;
      vec3 L=l1*l1*l1*esc.x*peso.x + l2*l2*l2*esc.y*peso.y + l3*l3*l3*esc.z*peso.z*((esSala>.5&&vP.y>.02)?.5:1.);
      vec3 a=mix(cA, pow(texture2D(mA,vM).rgb,vec3(2.2))*cA, tA), b2=mix(cB, pow(texture2D(mB,vM).rgb,vec3(2.2))*cB, tB);
      vec3 col=mix(a,b2,mez)*L*hueco;
      vec3 V=normalize(ojo-vP); vec3 N=normalize(vN); float nv=max(dot(N,V),0.);
      col += L*brillo*(.03+.5*pow(1.-nv,5.)) + brillo*pow(1.-nv,3.)*vec3(.035,.03,.028)*(peso.x+peso.y*.7+.12);
      col = aces(col*expo);
      float f=1.;
      if(esSala>.5){ float d=length(vP.xz-vec2(0.,.2)); f=sala*(1.-smoothstep(3.6,6.9,d)); f=max(f, (1.-step(.02,vP.y))*(1.-smoothstep(.9,3.6,d))); }
      col=mix(fondo, pow(col,vec3(1./2.2)), f);
      if(refl>0.){ float k=refl*exp(vP.y*3.2); gl_FragColor=vec4(col,k); } else gl_FragColor=vec4(col,1.);
    }`;
  const carga = new T.TextureLoader();
  function tex(n, rep) { return new Promise((ok, mal) => carga.load('web/isla/' + n + '.webp', (t) => { t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.colorSpace = T.NoColorSpace; if (rep) { t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.anisotropy = 8; } else { t.generateMipmaps = false; t.minFilter = T.LinearFilter; } ok(t); }, undefined, mal)); }

  window.crearIsla = async function (lienzo, op) {
    op = op || {};
    const r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
    r.outputColorSpace = T.LinearSRGBColorSpace; r.toneMapping = T.NoToneMapping;
    const [d1, d2, no, nogal, roble, muro, clara, oscura, suelo] = await Promise.all(['dia1', 'dia2', 'noche'].map((n) => tex(n)).concat(['nogal', 'roble', 'muro', 'piedra-clara', 'piedra-oscura', 'suelo'].map((n) => tex(n, 1))));
    muro.wrapS = muro.wrapT = T.RepeatWrapping;
    const esc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60);
    const fondo = new T.Color(op.fondo || '#1c1310'); const F = new T.Vector3(fondo.r, fondo.g, fondo.b);
    { const h = parseInt((op.fondo || '#1c1310').slice(1), 16); F.set((h >> 16) / 255, (h >> 8 & 255) / 255, (h & 255) / 255); }
    r.setClearColor(new T.Color().setRGB(F.x, F.y, F.z, T.LinearSRGBColorSpace), 1);
    const com = { d1: { value: d1 }, d2: { value: d2 }, no: { value: no }, esc: { value: new T.Vector3(J.max.dia1, J.max.dia2, J.max.noche) }, peso: { value: new T.Vector3(1, 0, 0) }, fondo: { value: F }, ojo: { value: new T.Vector3() }, sala: { value: 1 }, expo: { value: 1 } };
    const V3 = (a) => new T.Vector3(a[0], a[1], a[2]);
    const mat = (u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: Object.assign({}, com, { mA: { value: clara }, mB: { value: clara }, cA: { value: V3([1, 1, 1]) }, cB: { value: V3([1, 1, 1]) }, tA: { value: 1 }, tB: { value: 1 }, mez: { value: 0 }, brillo: { value: 0 }, esSala: { value: 0 }, refl: { value: 0 }, hueco: { value: 1 } }, u) });
    const mats = {
      suelo: mat({ mA: { value: suelo }, esSala: { value: 1 }, brillo: { value: .25 } }), muro: mat({ mA: { value: muro }, esSala: { value: 1 } }),
      piedra: mat({ mA: { value: clara }, mB: { value: oscura }, brillo: { value: .5 } }),
      canal: mat({ tA: { value: 0 }, cA: { value: V3([.07, .045, .03]) } }), zocalo: mat({ tA: { value: 0 }, cA: { value: V3([.022, .02, .02]) } }),
      madera: mat({ mA: { value: nogal }, mB: { value: roble }, cA: { value: V3([1.32, 1.36, 1.38]) }, brillo: { value: .12 } })
    };
    const grupos = {};
    J.caras.forEach((q) => { const m = q.mat === 'canto' ? 'piedra' : q.mat, k = m + '|' + (q.g === 'sala' || q.g === 'isla' ? 'fijo' : q.g); (grupos[k] = grupos[k] || []).push(q); });
    const isla = new T.Group(), sala = new T.Group(), cajones = {}; esc.add(sala, isla);
    const S = J.lado;
    Object.entries(grupos).forEach(([k, l]) => {
      const [m, g] = k.split('|'), P = [], N = [], U = [], UL = [], I = [];
      l.forEach((q) => {
        const o = V3(q.o), u = V3(q.u), v = V3(q.v), n = u.clone().cross(v).normalize(), i0 = P.length / 3;
        [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(([s, t]) => {
          const p = o.clone().addScaledVector(u, s).addScaledVector(v, t); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z);
          UL.push((q.px + .5 + (q.w - 1) * s) / S, 1 - (q.py + .5 + (q.h - 1) * (1 - t)) / S);
          let a, b; if (m === 'madera') { if (Math.abs(n.z) > .5) { a = p.x / 2.3 + .12; b = p.y / 1.3; } else if (Math.abs(n.y) > .5) { a = p.x / 2.3 + .12; b = p.z; } else { a = p.z / 2.3; b = p.y / 1.3; } }
          else if (m === 'muro') { a = p.x / 5.6 + .43; b = p.y / 3.3 + .1; } else if (m === 'suelo') { a = p.x / 3.4; b = p.z / 3.4; }
          else { const an = [Math.abs(n.x), Math.abs(n.y), Math.abs(n.z)]; if (an[1] > .6) { a = p.x; b = p.z; } else if (an[2] > .6) { a = p.x; b = p.y + .53; } else { a = p.z; b = p.y; } a /= 1.1; b /= 1.1; }
          U.push(a, b);
        }); I.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
      });
      const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(P, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); ge.setAttribute('uvl', new T.Float32BufferAttribute(UL, 2)); ge.setIndex(I);
      const me = new T.Mesh(ge, mats[m]); me.frustumCulled = false; if (m === 'suelo' || m === 'muro') sala.add(me); else if (g !== 'fijo') { const gr = cajones[g] = cajones[g] || new T.Group(); gr.add(me); isla.add(gr); } else isla.add(me);
    });
    // Tiras de luz y su resplandor
    const led = new T.MeshBasicMaterial({ color: 0x000000 }), halo = [];
    const ancho = M.xd - M.xi, ys = [M.zoc + M.alto + M.luz / 2, M.H - M.T - M.luz / 2];
    ys.forEach((y) => { const t = new T.Mesh(new T.BoxGeometry(ancho, .012, .008), led); t.position.set(0, y, M.fz - .05); isla.add(t); });
    const G = (alto, y, z, f, rx, w) => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { i: { value: 0 }, f: { value: f } }, vertexShader: 'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v; uniform float i,f; void main(){ float y=(v.y-.5)*2.; float g=exp(-y*y*26.)*.55+exp(-abs(y)*5.)*.30; g*=1.-smoothstep(.75,1.,abs(y)); float x=smoothstep(0.,.03,v.x)*smoothstep(1.,.97,v.x); gl_FragColor=vec4(vec3(1.,.60,.27)*g*x*i*f,1.); }' }); const q = new T.Mesh(new T.PlaneGeometry(w || ancho, alto), m); q.position.set(0, y, z); q.rotation.x = rx || 0; q.renderOrder = 5; isla.add(q); halo.push(m); };
    ys.forEach((y) => G(.30, y, M.fz + .004, .75)); G(.34, .035, M.fz - .06, .8);
    // Placa, fregadero y grifo
    const negro = mat({ tA: { value: 0 }, cA: { value: V3([.02, .02, .021]) }, brillo: { value: .3 } });
    const sobre = (w, d, x, z) => { const ge = new T.PlaneGeometry(w, d); ge.rotateX(-Math.PI / 2); const n = ge.attributes.position.count; const c = J.caras.find((q) => q.mat === 'piedra' && q.v[2] < -.5 && q.u[0] > 1); const uvl = []; for (let i = 0; i < n; i++) { const px = ge.attributes.position.getX(i) + x, pz = ge.attributes.position.getZ(i) + z; const s = (px - c.o[0]) / c.u[0], t = (pz - c.o[2]) / c.v[2]; uvl.push((c.px + c.w * s) / S, 1 - (c.py + c.h * (1 - t)) / S); } ge.setAttribute('uvl', new T.Float32BufferAttribute(uvl, 2)); const me = new T.Mesh(ge, negro); me.position.set(x, M.H + .0015, z); isla.add(me); return me; };
    sobre(.78, .5, .62, .02); sobre(.52, .4, -.72, .04);
    const metal = new T.ShaderMaterial({ uniforms: { p: com.peso, s: { value: 1 } }, vertexShader: 'varying vec3 n; varying vec3 e; void main(){ n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); e=normalize(-q.xyz); gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec3 n; varying vec3 e; uniform vec3 p; void main(){ vec3 N=normalize(n); float a=pow(max(dot(N,normalize(vec3(-.8,.35,.4))),0.),6.); float b=pow(max(dot(N,normalize(vec3(.3,.9,.3))),0.),8.); float fr=pow(1.-max(dot(N,e),0.),3.); vec3 c=vec3(.035,.03,.028)+vec3(1.,.72,.45)*a*(p.x*.8+p.y*.5)+vec3(1.,.72,.42)*b*p.z*.5+fr*.10; gl_FragColor=vec4(c,1.); }' });
    class Arco extends T.Curve { getPoint(t) { const h = .30, R = .10; if (t < .45) return new T.Vector3(0, h * t / .45, 0); if (t < .9) { const a = Math.PI * (t - .45) / .45; return new T.Vector3(0, h + Math.sin(a) * R, R - Math.cos(a) * R); } return new T.Vector3(0, h - (t - .9) * .6, 2 * R); } }
    const grifo = new T.Group(); grifo.add(new T.Mesh(new T.TubeGeometry(new Arco(), 60, .0125, 14), metal)); const base = new T.Mesh(new T.CylinderGeometry(.024, .026, .05, 24), metal); base.position.y = .025; grifo.add(base); const pal = new T.Mesh(new T.CylinderGeometry(.006, .006, .085, 10), metal); pal.rotation.z = Math.PI / 2; pal.position.set(.05, .045, 0); grifo.add(pal); grifo.position.set(-.72, M.H, -.29); isla.add(grifo);
    // Lámpara fina
    const lamp = new T.Group(), tubo = new T.Mesh(new T.CylinderGeometry(.028, .028, .34, 28), metal), hilo = new T.Mesh(new T.CylinderGeometry(.0035, .0035, 2.6, 6), metal), boca = new T.Mesh(new T.CircleGeometry(.024, 24), led); tubo.position.y = .17; hilo.position.y = 1.64; boca.rotation.x = Math.PI / 2; boca.position.y = -.001; lamp.add(tubo, hilo, boca); lamp.position.set(.35, 1.93, 0); esc.add(lamp);
    // Interior del cajón que se abre
    const caj = cajones.c10; if (caj) { const x0 = M.xi + .03, w = M.an - .06, y0 = M.zoc + M.alto + M.luz + .02, pr = .46, h = M.alto - .09; const mk = (gw, gh, gd, x, y, z, c) => { const m = new T.Mesh(new T.BoxGeometry(gw, gh, gd), c); m.position.set(x, y, z); caj.add(m); }; const lam = new T.ShaderMaterial({ uniforms: { p: com.peso, z: { value: M.fz } }, vertexShader: 'varying vec3 q; varying vec3 n; void main(){ q=position; n=normal; vec4 w=modelMatrix*vec4(position,1.); q=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }', fragmentShader: 'varying vec3 q,n; uniform vec3 p; uniform float z; void main(){ float d=max(q.z-z+.04,0.); float g=smoothstep(-.02,.30,d); vec3 c=vec3(.62,.56,.50)*(vec3(.95,.62,.36)*(p.x*.55+p.y*.3)*g+vec3(1.,.62,.30)*p.z*(.34*exp(-d*3.)+.05)); c*=.72+.28*abs(n.y)+.12*n.x; gl_FragColor=vec4(pow(c,vec3(1./1.7)),1.); }' });
      const cx = x0 + w / 2, cz = M.fz - .022 - pr / 2; mk(w, .012, pr, cx, y0, cz, lam); mk(.014, h, pr, x0, y0 + h / 2, cz, lam); mk(.014, h, pr, x0 + w, y0 + h / 2, cz, lam); mk(w, h, .014, cx, y0 + h / 2, cz - pr / 2, lam); }
    // Reflejo en el suelo
    const espejo = new T.Group(); isla.updateMatrixWorld(true);
    // Puntos en pantalla
    const e = { az: -30, el: 12, d: 7, x: 0, y: .5, z: 0, fov: 26, ox: 0, oy: 0, hora: 18, sala: 1, cajon: 0, expo: 1 };
    let w = 1, h = 1; const W = new T.Vector3();
    const api = {
      e, puntos: { encimera: [M.L * .30, M.H, M.D / 2], frente: [M.xi + M.an / 2, M.zoc + M.alto + M.luz + M.alto * .55, M.fz], luz: [-M.L * .28, .05, M.D / 2 - .05] },
      medir() { const b = lienzo.getBoundingClientRect(); w = Math.max(1, Math.round(b.width)); h = Math.max(1, Math.round(b.height)); r.setPixelRatio(Math.min(window.devicePixelRatio || 1, op.dpr || 1.75)); r.setSize(w, h, false); },
      frente(n) { api._cambia(mats.madera, ({ nogal: [nogal, [1.32, 1.36, 1.38], 1], roble: [roble, [1, 1, 1], 1], azul: [nogal, [.045, .115, .23], 0], blanco: [nogal, [.72, .71, .69], 0] })[n]); },
      encimera(n) { api._cambia(mats.piedra, n === 'oscura' ? [oscura, [1, 1, 1], 1] : [clara, [1, 1, 1], 1]); },
      _cambia(m, [t, c, k]) { const u = m.uniforms; if (u.mez.value > .5) { u.mA.value = u.mB.value; u.cA.value = u.cB.value; u.tA.value = u.tB.value; } u.mez.value = 0; u.mB.value = t; u.cB.value = V3(c); u.tB.value = k; const t0 = performance.now(); (function p() { const v = Math.min(1, (performance.now() - t0) / 420); u.mez.value = 1 - Math.pow(1 - v, 3); api.pinta(); if (v < 1) requestAnimationFrame(p); })(); },
      pantalla(p) { W.set(p[0], p[1], p[2]).project(cam); return [(W.x + 1) / 2 * w, (1 - W.y) / 2 * h]; },
      pinta() {
        const t = e.hora, s = (a, b) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
        const n = s(18.6, 21), a = 1 - s(18, 19.6), b = s(18, 19.4) * (1 - s(19.4, 21.2));
        com.peso.value.set(a, b, n); com.sala.value = e.sala; com.expo.value = e.expo;
        led.color.setRGB(3 * n + .02, 2.1 * n + .015, 1.15 * n + .01); led.color.r = Math.min(1, led.color.r); led.color.g = Math.min(.87, led.color.g); led.color.b = Math.min(.63, led.color.b);
        halo.forEach((m) => { m.uniforms.i.value = n; });
        if (caj) caj.position.z = e.cajon * .34;
        const A = e.az * Math.PI / 180, E = e.el * Math.PI / 180;
        cam.fov = e.fov; cam.aspect = w / h; cam.position.set(e.x + Math.sin(A) * Math.cos(E) * e.d, Math.max(.06, e.y + Math.sin(E) * e.d), e.z + Math.cos(A) * Math.cos(E) * e.d); cam.lookAt(e.x, e.y, e.z);
        cam.setViewOffset(w, h, -e.ox * w, -e.oy * h, w, h); cam.updateMatrixWorld(); com.ojo.value.copy(cam.position);
        r.render(esc, cam);
      }
    };
    api.medir(); return api;
  };
})();
