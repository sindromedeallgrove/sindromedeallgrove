/* Guarda las páginas para leerlas sin internet (sobre todo la de urgencias).
   Siempre pide primero la versión nueva; usa la copia solo si no hay conexión. */
const C='allgrove-5',BASE=['/','/que-es','/causa','/tratamiento','/comunidad','/normas','/cita','/lo-que-sentimos','/glosario','/css/allgrove.css?v=8','/js/sitio.js?v=8','/fonts/andika-400.woff2','/fonts/andika-700.woff2','/img/cuerpo/persona.svg','/img/cuerpo/ojos.svg','/img/cuerpo/nervios.svg','/img/cuerpo/otros.svg','/img/cuerpo/o_esofago.webp','/img/cuerpo/o_suprarrenal.webp','/img/cuerpo/o_nervios.webp','/img/cuerpo/o_otros.webp'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.allSettled(BASE.map(u=>c.add(u)))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(x=>{if(x.ok&&!x.redirected&&!new URL(r.url).search.match(/^\?(q|ver|parte)=/)){const k=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,k)))}return x}).catch(async()=>await caches.match(r)||(r.mode==='navigate'?await caches.match(r,{ignoreSearch:true})||await caches.match('/'):null)||Response.error()))});
