/* Movimiento y «Cuéntanos tu obra» de la web de CBS */
(function(){
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const TRAZO={0:'M0 0H10V10Z',1:'M3 0H7V10H3Z',2:'M2 0H5A2.500 2.500 0 0 1 5 5A2.500 2.500 0 0 1 5 10H2Z',5:'M8 0V10C4 10 2 8 2 5S4 0 8 0Z'};
let hecho=false;
function empezar(){ if(hecho) return; hecho=true;
  const quieto=(window.MOTOR&&MOTOR.reducido)||matchMedia('(prefers-reduced-motion:reduce)').matches;
  const raiz=document.documentElement, ancho=matchMedia('(min-width:861px)');
  $$('[data-pieza]').forEach(e=>e.innerHTML='<svg viewBox="0 0 10 10"><path d="'+(TRAZO[e.dataset.pieza]||TRAZO[0])+'"/></svg>');
  nubes(); cuentanos();
  const cab=$('.cab'), flot=$('.flot'), hero=$('.hero'), con=$('#contacto'), pie=$('footer'), ini=$('[data-inicio]');
  const barra=()=>{ const enIni=!ini.hidden&&ini.offsetParent!==null, h=innerHeight;
    cab.classList.toggle('fija',!enIni||scrollY>h*.08);
    const c=con.getBoundingClientRect(), p=pie.getBoundingClientRect();
    flot.classList.toggle('fuera',(enIni&&scrollY<h*.6)||(!ancho.matches&&((enIni&&c.top<h*.75&&c.bottom>h*.3)||p.top<h*.55))); };
  addEventListener('scroll',barra,{passive:true}); addEventListener('hashchange',()=>setTimeout(barra,120)); barra();
  document.addEventListener('click',e=>{ const a=e.target.closest('[data-pedir]'); if(a){ const s=$('#asunto'); const v=a.dataset.pedir; [...s.options].forEach(o=>{ if(o.value===v||o.textContent===v) s.value=o.value; }); } });
  let logo=null, avance=()=>1; if(window.paginasCBS) paginasCBS();
  const tr3=document.createElement('script'); tr3.src='web/vendor/three.min.js'; tr3.onload=()=>{ try{ logo=logo3d(); if(logo) logo.pinta(avance()); }catch(e){ raiz.classList.remove('con-3d'); } }; document.body.append(tr3);
  if(quieto||!window.gsap) return;
  raiz.classList.add('mov'); const poner=()=>raiz.classList.toggle('ancho',ancho.matches); poner(); ancho.addEventListener('change',()=>{poner();ScrollTrigger.refresh();});
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ignoreMobileResize:true});
  if(matchMedia('(hover:hover) and (pointer:fine)').matches&&window.Lenis){ const l=new Lenis({duration:.9}); l.on('scroll',ScrollTrigger.update); gsap.ticker.add(t=>l.raf(t*1000)); gsap.ticker.lagSmoothing(0); window.LENIS=l; }
  const sube=(t,f,o)=>ScrollTrigger.create(Object.assign({trigger:t,start:'top top',end:'bottom bottom',onUpdate:s=>f(s.progress),onRefresh:s=>f(s.progress)},o));
  // 1 portada
  gsap.to('.hero picture',{yPercent:16,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
  gsap.to('.hero .caja',{yPercent:-34,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
  // 2 logo
  const tabs=$$('.tabs button'), pasos=$$('.paso'), pista=$('.monta .pista'); let act=-1; const est={t:0}; avance=()=>est.t;
  const INI=.06, LAR=.215;
  const pintar=()=>{ const t=est.t, i=lim(Math.floor((t-INI)/LAR),0,3); if(logo) logo.pinta(t);
    if(i!==act){ act=i; pasos.forEach((p,k)=>p.classList.toggle('ya',k===i)); tabs.forEach((b,k)=>b.setAttribute('aria-pressed',k===i)); }
    tabs.forEach((b,k)=>b.style.setProperty('--a',lim((t-INI-k*LAR)/LAR).toFixed(3))); };
  gsap.to(est,{t:1,ease:'none',onUpdate:pintar,scrollTrigger:{trigger:pista,start:'top 45%',end:'bottom bottom',scrub:.5}}); pintar();
  tabs.forEach((b,k)=>b.addEventListener('click',()=>{ const r=pista.getBoundingClientRect(), a=scrollY+r.top-innerHeight*.45, z=scrollY+r.bottom-innerHeight; const y=a+(z-a)*(INI+LAR*(k+.86)); window.LENIS?LENIS.scrollTo(y):scrollTo({top:y,behavior:'smooth'}); }));
  // 3 frase que se enciende
  const h=$('#enciende'); h.setAttribute('aria-label',h.textContent.trim());
  $$('span,b',h).forEach(n=>{ n.innerHTML=n.textContent.split(' ').map(w=>'<i aria-hidden="true" style="font-style:normal">'+w.replace(/&/g,'&amp;')+'</i>').join(' '); });
  gsap.fromTo($$('i',h),{opacity:.13},{opacity:1,stagger:.12,ease:'none',scrollTrigger:{trigger:'.frase',start:'top 55%',end:'top -28%',scrub:.4}});
  $$('.obra-f').forEach((o,i)=>{ gsap.fromTo(o,{y:i%2?90:40},{y:i%2?-90:-30,ease:'none',scrollTrigger:{trigger:o,start:'top bottom',end:'bottom top',scrub:.5}});
    gsap.fromTo($('img',o),{scale:1.16},{scale:1,ease:'none',scrollTrigger:{trigger:o,start:'top bottom',end:'bottom top',scrub:true}}); });
  // 4 la foto que crece
  const tr=$('.tres'); sube('.cala .pista',p=>{ const a=lim(p/.42), b=lim((p-.36)/.44); tr.style.setProperty('--p1',a.toFixed(4)); tr.style.setProperty('--p2',b.toFixed(4)); tr.style.setProperty('--p',lim((p-.1)/.7).toFixed(4)); });
  // 5 laminas de lado
  const mm=gsap.matchMedia(); mm.add('(min-width:861px)',()=>{ const f=$('.fila'); const tw=gsap.fromTo(f,{x:()=>innerWidth*.72},{x:()=>-(f.scrollWidth-innerWidth),ease:'none',scrollTrigger:{trigger:'.laminas .pista',start:'top 30%',end:'bottom bottom',scrub:.5,invalidateOnRefresh:true}});
    // con el teclado, la lamina enfocada tiene que verse
    const foco=e=>{ const a=e.target.closest('.lamina'); if(!a||!a.matches(':focus-visible')) return; const s=tw.scrollTrigger, x=a.offsetLeft-innerWidth*.2, ini=innerWidth*.72, fin=f.scrollWidth-innerWidth; scrollTo(0,s.start+(s.end-s.start)*lim((x+ini)/(ini+fin))); };
    f.addEventListener('focusin',foco); return ()=>f.removeEventListener('focusin',foco); });
  gsap.fromTo('.rotulo',{xPercent:-34},{xPercent:-62,ease:'none',scrollTrigger:{trigger:'.laminas',start:'top bottom',end:'bottom top',scrub:true}});
  // 6 fotos que se deslizan dentro de su marco
  $$('.trab').forEach(t=>gsap.fromTo($('img',t),{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:t,start:'top bottom',end:'bottom top',scrub:true}}));
  // nubes que se encienden
  $$('.nube').forEach(n=>gsap.fromTo($$('path',n),{opacity:0},{opacity:(i,e)=>+e.dataset.o,stagger:{each:.01,from:'random'},ease:'none',scrollTrigger:{trigger:n.closest('section,footer'),start:n.dataset.nube==='esq'?'top top':'top 80%',end:n.dataset.nube==='esq'?'+=160%':'+=90%',scrub:.6}}));
  const refrescar=()=>setTimeout(()=>{ScrollTrigger.refresh();barra();},150);
  document.addEventListener('motor:pagina',refrescar); addEventListener('hashchange',refrescar); addEventListener('load',refrescar); if(document.fonts) document.fonts.ready.then(refrescar);
}

/* nube de piezas de su logo, en rejilla */
function nubes(){ $$('.nube').forEach((s,q)=>{ let r=7+q*31; const az=()=>(r=(r*16807)%2147483647)/2147483647; for(let i=0;i<9;i++)az();
  const C=26,F=q===2?18:17,P=20,tipo=s.dataset.nube; s.setAttribute('viewBox','0 0 '+C*P+' '+F*P); const K=[0,0,0,1,5,2]; let o='';
  for(let f=0;f<F;f++)for(let c=0;c<C;c++){ const x=tipo==='izq'?c/C:1-c/C, y=tipo==='claro'?f/F:1-f/F, d=Math.hypot(x*.92,y*1.02); if(az()>1.12-d*1.02) continue;
    const luz=az(), op=(luz>.9?1:.34+luz*.62)*(1-d*.42), col=tipo==='claro'?(luz>.8?'#fff':'#0B5E3D'):(luz>.955?'#F4F3EE':luz>.8?'#0BA065':'#01834F');
    o+='<path data-o="'+op.toFixed(2)+'" opacity="'+op.toFixed(2)+'" fill="'+col+'" transform="translate('+(c*P+5)+' '+(f*P+5)+') rotate('+90*Math.floor(az()*4)+' 5 5)" d="'+TRAZO[K[Math.floor(az()*6)]]+'"/>'; }
  s.innerHTML=o; }); }

/* el logo en 3D: ocho piezas que baja la grua */
function logo3d(){ if(!window.THREE||!window.PIEZAS) return null; const T=THREE, cv=$('.lona canvas'), lona=$('.lona');
  const R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true}); R.setPixelRatio(Math.min(devicePixelRatio||1,2)); if(T.ColorManagement) R.outputColorSpace=T.SRGBColorSpace;
  document.documentElement.classList.add('con-3d');
  const E=new T.Scene(), cam=new T.PerspectiveCamera(24,1,.1,100), G=new T.Group(); E.add(G);
  E.add(new T.AmbientLight(0xffffff,1.1)); const l=new T.DirectionalLight(0xffffff,2.2); l.position.set(-3,5,4); E.add(l);
  const U=1/1000, H=.62, verde=new T.Color('#01834F'), cal=new T.Color('#F4F3EE'), lad=new T.Color('#016B41'), ladc=new T.Color('#9FB0A7');
  const PASO=[[6,7],[5,1],[2,3],[0,4]], pz={};
  const ejes=new T.LineDashedMaterial({color:0x3E5C4F,dashSize:.09,gapSize:.06,transparent:true,opacity:.9});
  const eje=(a,b)=>{ const g=new T.BufferGeometry().setFromPoints([new T.Vector3(...a),new T.Vector3(...b)]), m=new T.Line(g,ejes); m.computeLineDistances(); G.add(m); };
  [-2.806,-1.898,-.776,.213,1.305,2.806].forEach(x=>eje([x,-1.5,-H/2],[x,1.5,-H/2])); [-.911,.911].forEach(y=>eje([-3.3,y,-H/2],[3.3,y,-H/2]));
  PASO.forEach((par,s)=>par.forEach((n,j)=>{ const pts=PIEZAS[n].map(p=>new T.Vector2(p[0]*U,p[1]*U)), g=new T.ExtrudeGeometry(new T.Shape(pts),{depth:H,bevelEnabled:false,curveSegments:1}); g.translate(0,0,-H/2);
    const m=[new T.MeshBasicMaterial({color:cal.clone()}),new T.MeshLambertMaterial({color:ladc.clone()})], o=new T.Mesh(g,m); G.add(o);
    const ln=new T.LineSegments(new T.EdgesGeometry(g,28),new T.LineBasicMaterial({color:0x5CC796,transparent:true,opacity:.42})); G.add(ln);
    g.computeBoundingBox(); const b=g.boundingBox, x=(b.min.x+b.max.x)/2, y=b.max.y; const cg=new T.BufferGeometry().setFromPoints([[b.min.x+.06,y,0],[x,y+.55,0],[x,y+.55,0],[b.max.x-.04,y,0],[x,y+.55,0],[x,y+9,0]].map(v=>new T.Vector3(...v)));
    const ca=new T.LineSegments(cg,new T.LineBasicMaterial({color:0xF4F3EE,transparent:true,opacity:.8})); o.add(ca);
    pz[n]={o,ln,ca,m,ini:.06+s*.215+j*.045,s}; }));
  const LT=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}); (window.LETRAS||[]).forEach(su=>{ if(!su.length) return; const V=a=>a.map(p=>new T.Vector2(p[0]*U,p[1]*U)); const ar=a=>Math.abs(T.ShapeUtils.area(V(a))); su.sort((a,b)=>ar(b)-ar(a)); const s=new T.Shape(V(su[0])); su.slice(1).forEach(h=>s.holes.push(new T.Path(V(h)))); const m=new T.Mesh(new T.ShapeGeometry(s),LT); m.position.z=H/2; G.add(m); });
  let t=0; const su=x=>1-Math.pow(1-x,3), ss=x=>x*x*(3-2*x);
  function pinta(v){ t=v; const g=ss(lim(t/.95)); G.rotation.set(.62*(1-g)+.13*g,-1.02*(1-g)-.24*g,.16*(1-g)); G.position.y=.22*lim((t-.9)/.08);
    for(const n in pz){ const p=pz[n], k=lim((t-p.ini)/.13), a=lim((t-(.06+(p.s+1)*.215)+.02)/.05); p.o.visible=k>0; p.o.position.y=(1-su(k))*3.6; p.ca.material.opacity=.85*(1-lim((k-.86)/.14)); p.ca.visible=k<1; p.ln.material.opacity=.42*(1-k);
      p.m[0].color.lerpColors(cal,verde,a); p.m[1].color.lerpColors(ladc,lad,a); }
    ejes.opacity=.9*(1-lim((t-.88)/.1)); LT.opacity=lim((t-.92)/.06); R.render(E,cam); }
  function mide(){ const w=lona.clientWidth,h=lona.clientHeight; if(!w||!h) return; R.setSize(w,h,false); cam.aspect=w/h; const f=Math.tan(12*Math.PI/180), d=Math.max(6.7/(2*f*cam.aspect),3.5/(2*f)); cam.position.set(0,-.12,d); cam.lookAt(0,-.12,0); cam.updateProjectionMatrix(); pinta(t); }
  new ResizeObserver(mide).observe(lona); mide(); return {pinta}; }

/* Cuentanos tu obra: en la maqueta va con reglas y con las obras de verdad */
function cuentanos(){ const que=$('#que'), fot=$('#fot'), lee=$('#lee'), as=$('#asoman'), par=$('#parece'), sel=$('#asunto'), tel=(DATOS.empresa.telefono||'');
  const REG=[
    {r:/uralita|fibrocemento|amianto|alero|gotera|tejado|cubierta/,t:'Arreglo de cubierta o aleros',s:'Rehabilitación y reformas',o:['colegio-tamarit','caseta-sanitaria','nave-partida-de-la-marina','patio-infantil-san-isidro'],x:'De qué material es lo que hay ahora'},
    {r:/(ampli|reform|arregl).{0,24}(nave|almac)/,t:'Ampliación o reforma de una nave',s:'Naves y estructuras',o:['nave-partida-de-la-marina','almacen-de-calzado','nave-poligono-de-carrus','nave-sector-e34'],x:'Si la nave seguirá trabajando durante la obra'},
    {r:/nave|almac|industrial|poligono/,t:'Nave industrial',s:'Naves y estructuras',o:['nave-partida-de-la-marina','almacen-de-calzado','nave-sector-e34','nave-poligono-de-carrus'],x:'Para qué se va a usar la nave'},
    {r:/estructura|ciment|forjado|muro|sotano|pilar|viga/,t:'Cimentación y estructura',s:'Naves y estructuras',o:['estructura-136-viviendas','almacen-de-calzado','nave-poligono-de-carrus','nave-partida-de-la-marina'],x:'Estudio del terreno, si está hecho'},
    {r:/colegio|patio|escuela|ayuntamiento|deportiv/,t:'Obra en un edificio público',s:'Rehabilitación y reformas',o:['caseta-sanitaria','patio-infantil-san-isidro','colegio-tamarit','centro-social-de-altabix'],x:'En qué fechas se puede trabajar'},
    {r:/local|tienda|farmacia|clinica|oficina|bajo|comercio/,t:'Reforma de un local',s:'Rehabilitación y reformas',o:['farmacia-en-alicante','farmacia-en-benissa','caseta-sanitaria','colegio-tamarit'],x:'Qué actividad va a tener'},
    {r:/fachada|balcon|reform|rehabilit|humedad|grieta|terraza/,t:'Rehabilitación de un edificio',s:'Rehabilitación y reformas',o:['colegio-tamarit','farmacia-en-alicante','farmacia-en-benissa','patio-infantil-san-isidro'],x:'Año del edificio, si lo sabes'},
    {r:/vivienda|casa|chalet|piso|bungalow|parcela|edificio|constru/,t:'Obra nueva completa',s:'Obra completa',o:['residencial-cala-palmera','bungalows-en-san-juan','estructura-136-viviendas','caseta-sanitaria'],x:'Cuántas viviendas o plantas'}];
  const obras=DATOS.colecciones.obras.filas, BASE=['nave-partida-de-la-marina','estructura-136-viviendas','farmacia-en-alicante','residencial-cala-palmera'];
  const esc=s=>String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let antes=''; const poner=ids=>{ const k=ids.join(); if(k===antes) return; antes=k; as.innerHTML=ids.map(i=>obras.find(o=>o.id===i)).filter(Boolean).map(o=>{ const m=(window.FOTOS||{})[o.foto]||[840,560]; return '<a class="asoma" href="#/obras/'+o.id+'"><img src="web/fotos/'+o.foto+'.webp" alt="'+esc(o.nombre)+'" width="'+m[0]+'" height="'+m[1]+'" loading="lazy"><span><b>'+esc(o.nombre)+'</b>'+esc(o.lugar)+(o.importe?'<br>'+esc(o.importe):'')+'</span></a>'; }).join(''); as.scrollLeft=0;
    if(window.gsap&&document.documentElement.classList.contains('mov')) gsap.fromTo($$('.asoma img',as),{y:46},{y:0,duration:.35,stagger:.05,ease:'power3.out'}); };
  const nota='<small>Es orientativo y no sustituye la visita de un técnico. En esta maqueta contesta con reglas sencillas y todavía no mira las fotos. En la web definitiva lo lee una IA, con las fotos.</small>';
  function leer(tocar){ const crudo=que.value.trim(), x=crudo.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''), n=fot.files?fot.files.length:0;
    const med=x.match(/\d[\d.,]*\s*(m2|m²|metros|m\b)/), re=x.length>5?REG.find(g=>g.r.test(x)):null, mal=/grieta|hierro|se cae|caen|cayendo|hundi|despren|cede|peligro/.test(x);
    $('#par-t').textContent=re?'Obras nuestras que se le parecen':'Algunas obras nuestras'; poner(re?re.o:BASE); par.value=re?re.t:'';
    if(re&&tocar) [...sel.options].forEach(o=>{ if(o.textContent===re.s||o.value===re.s) sel.value=o.value; });
    const li=(ok,t)=>'<li'+(ok?' class="si"':'')+'><i></i><span>'+esc(t)+(ok?'':'')+'</span></li>';
    const lista=li(med,med?'Medidas: '+med[0]:'Medidas aproximadas')+li(n>0,n?n+(n===1?' foto':' fotos')+' del sitio':'Fotos del sitio')+li(/plano|proyecto/.test(x),/plano|proyecto/.test(x)?'Hay proyecto o planos':'Planos o proyecto, si los hay')+li(/licencia/.test(x),/licencia/.test(x)?'Licencia: nos lo cuentas en el texto':'Si ya hay licencia')+(re?li(false,re.x):'');
    lee.innerHTML=(re?'<h3>Parece <b>'+esc(re.t.charAt(0).toLowerCase()+re.t.slice(1))+'</b></h3>':'<h3>'+(x.length>5?'Cuéntanos <b>un poco más</b>':'Escribe o toca <b>un ejemplo</b>')+'</h3>')+(mal?'<p class="ojo">Si se desprenden trozos, hay grietas o se ven hierros, no esperes a una respuesta por escrito. <a href="tel:+34'+tel.replace(/\D/g,'')+'">Llama al '+esc(tel)+'</a></p>':'')+'<p>Para presupuestar hace falta:</p><ul>'+lista+'</ul>'+nota; }
  let r; que.addEventListener('input',()=>{clearTimeout(r);r=setTimeout(()=>leer(true),260);}); fot.addEventListener('change',()=>leer(false));
  $$('.ej button').forEach(b=>b.addEventListener('click',()=>{ que.value=b.textContent; leer(true); })); leer(false); }

document.addEventListener('motor:listo',empezar); if(window.MOTOR&&document.querySelector('.lamina')) empezar();
})();
