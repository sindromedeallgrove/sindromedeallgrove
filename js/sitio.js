/* Idioma, apariencia y menú: común a todas las páginas */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let LANG='es';const redraw=[];const li=()=>LANG==='en'?1:0;
function setLang(l){LANG=l;document.documentElement.lang=l;
 $$('[data-en]').forEach(e=>{if(e.dataset.es===undefined)e.dataset.es=e.innerHTML;e.innerHTML=l==='en'?e.dataset.en:e.dataset.es});
 $$('[data-ph-en]').forEach(e=>{if(!e.dataset.phEs)e.dataset.phEs=e.placeholder;e.placeholder=l==='en'?e.dataset.phEn:e.dataset.phEs});
 const b=$('#lang');b.textContent=l==='en'?'Español':'English';b.dataset.corto=l==='en'?'ES':'EN';redraw.forEach(f=>f())}
$('#lang').onclick=()=>{setLang(LANG==='es'?'en':'es');try{localStorage.setItem('lang',LANG)}catch(e){}};
document.addEventListener('DOMContentLoaded',()=>{try{if(localStorage.getItem('lang')==='en')setLang('en')}catch(e){}});
{const t=$('#theme'),r=document.documentElement,es=()=>r.dataset.theme==='dark';t.setAttribute('aria-pressed',es());
 t.onclick=()=>{if(es())delete r.dataset.theme;else r.dataset.theme='dark';t.setAttribute('aria-pressed',es());try{localStorage.setItem('tema',es()?'oscuro':'claro')}catch(e){}}}
{const b=$('#menu'),l=$('#links'),set=o=>{l.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};
 b.onclick=()=>set(!l.classList.contains('open'));l.onclick=()=>set(false);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&l.classList.contains('open')){set(false);b.focus()}})}
$$('.fill').forEach(f=>f.style.width=f.dataset.w+'%');
