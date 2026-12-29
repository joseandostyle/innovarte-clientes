/* «Vuestra escapada, por mensajes», en inglés y en francés. Los textos y las palabras que entiende están en datos.js (interfaz.escapada).
   A recepción la petición le llega con la habitación y las personas en español. */
window.ESCAPADA=function(D,quieto,pon,rellena){
  const X=D.interfaz.escapada,R=X.re,$=(s,r=document)=>r.querySelector(s),esc=MOTOR.esc;
  const hilo=$('.hilo'),chips=$('#chat .chips'),forma=$('#chat .escribe'),campo=$('input',forma),habs=D.colecciones.habitaciones.filas,P=D.planes;
  let e={},turno=0;
  const di=(t,yo,html)=>{const b=document.createElement('div');b.className='bur'+(yo?' yo':'');html?b.innerHTML=t:b.textContent=t;hilo.append(b);hilo.scrollTo({top:hilo.scrollHeight,behavior:quieto?'auto':'smooth'});return b};
  const luego=f=>{const m=++turno;chips.innerHTML='';setTimeout(()=>m==turno&&f(),quieto?0:520)};
  const boton=(t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>f(b);chips.append(b);return b};
  const nada=()=>{pon({mensaje:'',asunto:''});rellena()};
  const pedir=(t,hab)=>{const a=document.createElement('a');a.className='btn lleno';a.href='#reservar';a.dataset.hab=hab;a.textContent=t;chips.prepend(a)};
  const otra=()=>boton(X.otra,()=>{e={};hilo.innerHTML='';nada();sigue()});
  function sigue(){
    chips.innerHTML='';
    if(!e.cuando){di(X.cuando);for(const k in X.c)boton(X.c[k],()=>{e.cuando=X.c[k];e.k=k;di(X.c[k],1);luego(sigue)});return}
    if(!e.quien){di(e.grupo?X.cuantos:X.quien);(e.grupo?X.g:X.q).forEach(([t,n])=>boton(t,()=>{e.quien=t;e.n=n;di(t,1);luego(sigue)}));return}
    if(!e.gusto){di(X.gusto);const s=new Set();for(const k in X.gustos)boton(X.gustos[k],b=>{s.has(k)?s.delete(k):s.size<2&&s.add(k);b.setAttribute('aria-pressed',s.has(k));ok.hidden=!s.size});
      const ok=boton(X.listo,()=>{e.gusto=[...s];di(e.gusto.map(k=>X.gustos[k]).join(X.y),1);luego(sigue)});ok.className='btn lleno';ok.hidden=true;return}
    propone()}
  function propone(){
    const g=e.gusto,mas=e.n>4,id=e.n>2?'cuadruple':g.includes('celebrar')?'junior-suite':g.includes('descansar')||e.k=='semana'?'superior-doble':'doble',h=habs.find(x=>x.id==id)||habs[0];
    di(X.pondria);
    const b=di('<img src="'+MOTOR.rutaFoto(h.foto)+'" alt="'+esc(X.habitacion+h.nombre)+'" width="1600" height="1067"><div><b>'+esc(h.nombre)+'</b>'+esc((mas?X.por.mas:X.por[id]).replace('{cama}',h.cama.toLowerCase()))+'<br><a href="#/habitaciones/'+h.id+'" style="display:inline-flex;min-height:44px;align-items:center">'+esc(X.ver)+'</a></div>',0,1);b.classList.add('hab');
    const m=P[g[0]]||P[g[1]]||P.historia,t=P[g[1]]||P[g[0]]||P.historia;
    di('<dl>'+[[X.m,m.manana],[X.t,t.tarde],[X.n,P.noche]].map(([a,c])=>'<div><dt>'+esc(a)+'</dt><dd>'+esc(c)+'</dd></div>').join('')+'</dl>',0,1);
    pon({mensaje:X.venimos+(e.k=='mes'?e.cuando:e.cuando.toLowerCase())+'. '+e.quien+'. '+X.apetece+g.map(k=>X.gustos[k].toLowerCase()).join(X.y)+'.',asunto:h.es,personas:mas?'5 o más':String(e.n)});
    otra();pedir(X.pedir,h.es);rellena();hilo.scrollTo({top:Math.max(0,b.offsetTop-hilo.offsetTop-64),behavior:quieto?'auto':'smooth'})}
  const llano=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const en=(t,k)=>new RegExp('(^| )(?:'+R[k]+')(?= |$)').exec(t);
  /* Cuántos vienen: un número, 'grupo' (son varios y no dicen cuántos) o nada */
  function cuantos(t,toca){
    t=t.split(' ').map(x=>X.num[x]||x).join(' ').replace(new RegExp('(\\d+) (?:'+R.parejas+')(?= |$)','g'),(x,a)=>2*a+' adults adultes');
    const G='(?:[a-z]+ )?(?:'+R.gente+')(?= |$)',NO='(?! (?:'+R.nogente+')(?: |$)|\\d)';
    let m=t.match(new RegExp('(?:^| )(?:'+R.con+') (\\d+) '+G));if(m)return +m[1]+1;
    m=t.match(new RegExp('(?:^| )(\\d+) (?:or|ou|o) (\\d+)(?= |$)'+NO));if(m&&+m[2]>+m[1])return +m[2];
    m=t.match(new RegExp('(?:^| )(\\d+) (?!(?:'+R.nogente+') )'+G));if(m)return +m[1];
    m=t.match(new RegExp('(?:^| )(\\d+) (?:'+R.deus+')(?= |$)'));if(m)return +m[1];
    m=t.match(new RegExp('(?:^| )(?:'+R.somos+') (\\d+)'+NO));if(m)return +m[1];
    if(toca){m=t.match(/^(\d+)$/);if(m)return +m[1]}
    if(en(t,'pareja'))return 2;if(en(t,'grupo'))return 'grupo';if(en(t,'solo'))return 1}
  forma.addEventListener('submit',ev=>{ev.preventDefault();const txt=campo.value.trim();if(!txt)return;campo.value='';di(txt,1);const t=llano(txt),tel=D.empresa.telefono;
    let r='';for(const k of ['mascotas','ninos','precio','coche','desayuno'])if(!r&&en(t,k))r=X.r[k]+(k=='coche'?tel+'.':'');
    let algo=false;const n=cuantos(t,e.cuando&&!e.quien);
    if(n>0){e.n=n;e.quien=n==1?X.q[1][0]:n==2&&en(t,'pareja')?X.q[0][0]:X.somos.replace('{n}',n);algo=true}else if(n=='grupo'&&!e.quien){e.grupo=1;algo=true}
    for(const k of ['finde','semana','entre'])if(!e.nuevo&&en(t,k)){e.cuando=X.c[k];e.k=k;e.nuevo=1;algo=true}
    if(!e.nuevo){const m=en(t,'mes');if(m){e.cuando=txt.length<40?txt.replace(/[.!?]+$/,''):m[0].trim();e.k='mes';algo=true}}delete e.nuevo;
    const g=['playa','historia','comer','descansar','celebrar'].filter(k=>en(t,k));if(g.length){e.gusto=g.slice(0,2);algo=true}
    if(en(t,'evento')&&!/demande en mariage/.test(t)||n>9){di(X.r.grupo);e={};turno++;chips.innerHTML='';pon({asunto:'Celebraciones',personas:'5 o más',mensaje:txt});rellena();otra();pedir(X.propuesta,'Celebraciones');return}
    if(r)di(r);
    const falta=!(e.cuando&&e.quien&&e.gusto);
    if(algo||(r&&falta))return luego(sigue);
    if(!r&&e.cuando&&!e.quien&&!/\?/.test(txt)&&!new RegExp('^(?:'+R.duda+')(?: |$)').test(t)){e.grupo=1;return luego(sigue)}
    if(!r)di(X.r.nose.replace('{tel}',tel));if(falta)luego(sigue)});
  di(X.hola);sigue();
};
