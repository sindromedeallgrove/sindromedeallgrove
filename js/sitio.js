/* Herramientas comunes a todas las páginas: buscador general, lectura en voz alta, tamaño de letra,
   recorrido del inicio y gráfica de estudios. Sin librerías externas y sin enviar datos a nadie. */
(function(){
const D=document,en=()=>D.documentElement.lang==='en',tx=(a,b)=>en()?b:a,q=s=>D.querySelector(s),qa=s=>[...D.querySelectorAll(s)];
const mk=(t,c,x)=>{const e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* idioma también desde el menú del celular */
const l2=q('#lang2');if(l2)l2.onclick=()=>q('#lang').click();

/* ---------- buscador general ---------- */
const dlg=q('#buscador');
if(dlg&&dlg.showModal){
 const inp=dlg.querySelector('input'),out=dlg.querySelector('.hallazgos');let idx=null,cargando=null;
 const nrm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const STOP=new Set('de la el los las en y o con sin del un una que se por para mi al es son como cual cuales the of and in is what how my'.split(' '));
 const carga=()=>cargando||(cargando=new Promise(r=>{const s=D.createElement('script');s.src=dlg.dataset.indice;s.onload=()=>{idx=(window.INDICE||[]).map(x=>({...x,n:nrm(x.t+' '+x.e+' '+x.x),nt:nrm(x.t+' '+x.e)}));r()};s.onerror=()=>{idx=[];r()};D.head.append(s)}));
 const pinta=()=>{const v=inp.value.trim();out.textContent='';if(!v||!idx)return;
  const w=nrm(v).split(/[^a-z0-9]+/).filter(x=>x&&!STOP.has(x)).map(x=>x.length>4?x.replace(/(es|s)$/,''):x);
  const r=w.length?idx.filter(x=>w.every(p=>x.n.includes(p))).map(x=>[x,w.reduce((a,p)=>a+(x.nt.includes(p)?5:0)+Math.min(3,x.n.split(p).length-1),0)+(x.h.includes('#urgencia')?1:0)]).sort((a,b)=>b[1]-a[1]).slice(0,7):[];
  r.forEach(([x])=>{const a=mk('a');a.href=x.h;a.append(mk('b','',en()?x.e:x.t),mk('span','',en()?x.pe:x.p));a.onclick=()=>dlg.close();out.append(a)});
  if(!r.length)out.append(mk('p','',tx('No hay una sección con esas palabras. Puedes buscarlas en los estudios:','No section has those words. You can look for them in the studies:')));
  const e=mk('a','est');e.href=dlg.dataset.estudios+'?q='+encodeURIComponent(v);e.append(mk('b','',tx('Buscar «'+v+'» en los estudios publicados','Search “'+v+'” in the published studies')));out.append(e)};
 const abre=()=>{const m=q('#links');if(m)m.classList.remove('open');inp.placeholder=tx('Escribe una palabra: vómito, cortisol, copago…','Type a word: vomiting, cortisol, tears…');dlg.showModal();inp.focus();carga().then(pinta)};
 qa('[data-buscar]').forEach(b=>b.addEventListener('click',abre));inp.addEventListener('input',pinta);
 dlg.querySelector('.cerrar').onclick=()=>dlg.close();dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
 dlg.querySelector('form').onsubmit=e=>{e.preventDefault();const a=out.querySelector('a');if(a)a.click()};
 D.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(D.activeElement.tagName)){e.preventDefault();abre()}});
}

/* enlaces del buscador a una sección sin nombre propio: pagina?ver=Título */
const ver=new URLSearchParams(location.search).get('ver');
if(ver)addEventListener('load',()=>{const e=qa('main h2,main h3,main b,main dt,main summary').find(e=>(e.dataset.es||e.textContent).replace(/\s+/g,' ').trim()===ver);if(!e)return;const d=e.closest('details');if(d)d.open=true;e.classList.add('leyendo');setTimeout(()=>e.scrollIntoView({block:'center',behavior:'instant'}),60);setTimeout(()=>e.classList.remove('leyendo'),4000)});

const parte=new URLSearchParams(location.search).get('parte');if(parte&&typeof PARTS!=='undefined'&&PARTS[parte])addEventListener('load',()=>{showPart(parte);setTimeout(()=>q('#panel').scrollIntoView({block:'center',behavior:'instant'}),60)});

/* ---------- tamaño de letra ---------- */
qa('button[data-letra]').forEach(b=>{const R=D.documentElement,s=b.querySelector('[data-en]'),rot=()=>{const g=R.dataset.letra==='grande',a=g?['Volver a letra normal','Back to normal text']:['Letra más grande','Larger text'];s.dataset.es=a[0];s.dataset.en=a[1];s.textContent=tx(a[0],a[1]);b.classList.toggle('menos',g)};
 rot();b.onclick=()=>{const g=R.dataset.letra!=='grande';if(g)R.dataset.letra='grande';else delete R.dataset.letra;try{localStorage.setItem('letra',g?'grande':'normal')}catch(e){}rot()}});

/* ---------- leer en voz alta, con la voz del propio aparato ---------- */
const voz=q('[data-leer]'),S=window.speechSynthesis;
if(voz&&S&&window.SpeechSynthesisUtterance){
 voz.hidden=false;
 /* voz femenina y, en español, latina. Los navegadores no dicen si una voz es de mujer: se reconoce por su nombre */
 const MUJER=/paulina|soledad|paloma|angelica|ang[eé]lica|isabela|francisca|ximena|jimena|sabina|salom[eé]|dalia|m[oó]nica|marisol|helena|laura|elvira|lupe|mia|pen[eé]lope|samantha|ava|allison|susan|zira|jenny|aria|google|female|mujer|femenin|-x-(esc|sfb|esf|tpf|iob|iog|sfg)/i,
  HOMBRE=/juan|diego|jorge|carlos|ra[uú]l|pablo|gonzalo|tom[aá]s|\bmale|hombre|masculin|daniel|aaron|fred|alex|david|mark|-x-(esd|iol|iom|tpd)/i,RARA=/eddy|\bflo\b|grandma|grandpa|reed|rocko|sandy|shelley|abuel/i;
 const elige=()=>{const ing=en(),pts=x=>{const g=x.lang.replace('_','-'),n=x.name+' '+(x.voiceURI||'');return (ing?/^en-US/i.test(g)?40:0:/^es-(CO)/i.test(g)?48:/^es-(MX|US|419)/i.test(g)?44:/^es-ES|^es$/i.test(g)?0:40)+(HOMBRE.test(n)?-30:MUJER.test(n)?20:0)+(RARA.test(n)?-35:0)+(/enhanced|premium|mejorada|natural/i.test(n)?5:0)};
  return S.getVoices().filter(x=>x.lang.toLowerCase().startsWith(ing?'en':'es')).sort((a,b)=>pts(b)-pts(a))[0]};
 S.getVoices();   // algunos celulares cargan la lista solo cuando se pide
 let cola=[],turno=0,leyendo=false;
 const marca=e=>{qa('.leyendo').forEach(x=>x.classList.remove('leyendo'));if(e)e.classList.add('leyendo')};
 const rotulo=()=>{const a=leyendo?['Detener la lectura','Stop reading']:['Escuchar esta página','Listen to this page'],s=voz.querySelector('[data-en]');s.dataset.es=a[0];s.dataset.en=a[1];s.textContent=tx(a[0],a[1]);voz.setAttribute('aria-pressed',leyendo)};
 const para=()=>{turno++;leyendo=false;S.cancel();marca();rotulo()};
 const sigue=t=>{if(t!==turno)return;const e=cola.shift();if(!e)return para();const u=new SpeechSynthesisUtterance(e.innerText.replace(/\s+/g,' '));
  const m=elige();u.lang=en()?'en-US':'es-MX';if(m){u.voice=m;u.lang=m.lang}
  u.rate=.95;u.onend=()=>sigue(t);u.onerror=()=>{if(t===turno)para()};marca(e);const r=e.getBoundingClientRect();if(r.top<90||r.bottom>innerHeight-40)e.scrollIntoView({block:'center',behavior:quieto?'auto':'smooth'});S.speak(u)};
 voz.onclick=()=>{if(leyendo)return para();S.cancel();const sel='h1,h2,h3,p,li,dt,dd,summary,.flag>b,.flag>span';
  cola=qa('main '+sel.split(',').join(',main ')).filter(e=>e.offsetParent&&e.innerText.trim()&&!e.closest('.ayudas,.tabs,.pn,.saltos,svg,[aria-hidden=true]')&&!e.querySelector(sel));
  leyendo=true;rotulo();sigue(++turno)};
 addEventListener('pagehide',()=>S.cancel());q('#lang').addEventListener('click',()=>{if(leyendo)para()});
}

/* ---------- recorrido por el cuerpo (inicio) ---------- */
const rec=q('.recorrido');
if(rec&&'IntersectionObserver'in window){const f=rec.querySelector('.figure'),pon=k=>{f.dataset.k=k;rec.dataset.k=k;rec.querySelectorAll('.hot').forEach(h=>h.classList.toggle('on',h.dataset.k===k));rec.querySelectorAll('.paso').forEach(p=>p.classList.toggle('on',p.dataset.k===k))};
 const celular=matchMedia('(max-width:860px)').matches;
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)pon(e.target.dataset.k)}),{rootMargin:celular?'-72% 0px -26% 0px':'-50% 0px -49% 0px'});
 rec.querySelectorAll('.paso').forEach(p=>io.observe(p))}

/* ---------- estudios por año, a partir de la misma lista de la página ---------- */
const gr=q('#porano');
if(gr&&typeof SD!=='undefined'){const c={};SD.rows.forEach(s=>c[s[0]]=(c[s[0]]||0)+1);const a=Object.keys(c).map(Number),i=Math.min(...a),f=Math.max(...a),m=Math.max(...Object.values(c)),out=q('#porano-n');
 const dib=()=>{gr.textContent='';out.textContent=tx('Toca un año para ver sus estudios','Tap a year to see its studies');
  for(let y=i;y<=f;y++){const n=c[y]||0,b=mk('button');b.type='button';b.style.setProperty('--h',n/m);b.disabled=!n;const t=y+': '+n+(n===1?tx(' estudio',' study'):tx(' estudios',' studies'));b.setAttribute('aria-label',t);
   b.onpointerenter=b.onfocus=()=>out.textContent=t;b.onclick=()=>{out.textContent=t;const x=q('#q');x.value=y;x.dispatchEvent(new Event('input'));q('#scount').scrollIntoView({block:'start',behavior:quieto?'auto':'smooth'})};gr.append(b)}
  q('#porano-i').textContent=i;q('#porano-f').textContent=f};dib();redraw.push(dib)}

/* ---------- preguntas frecuentes de normas ---------- */
qa('[data-norma]').forEach(b=>b.onclick=()=>{const x=q('#nq');x.value=b.dataset.norma;x.dispatchEvent(new Event('input'));x.scrollIntoView({block:'center',behavior:quieto?'auto':'smooth'})});

/* ---------- uso sin internet: solo en el sitio publicado ---------- */
if('serviceWorker'in navigator&&/(^|\.)sindromedeallgrove\.org$|^localhost$/.test(location.hostname))navigator.serviceWorker.register('/sw.js').catch(()=>{});
})();
