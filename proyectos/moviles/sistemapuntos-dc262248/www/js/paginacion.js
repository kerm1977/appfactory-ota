// Paginación y búsqueda de tarjetas de eventos en Inicio.
(function(){
'use strict';
var pagina=1,totalActual=1,realActual=false,bloquearToque=false,cfg={visible:true,limite:5,personalizado:20};
function $(id){return document.getElementById(id)}
function leer(){
 try{var x=JSON.parse(localStorage.getItem('af_paginacion')||'{}');if(x&&typeof x==='object')cfg=Object.assign(cfg,x)}catch(e){}
 cfg.limite=Math.max(1,Number(cfg.limite||5));cfg.personalizado=Math.max(1,Number(cfg.personalizado||20));
}
function guardar(){try{localStorage.setItem('af_paginacion',JSON.stringify(cfg))}catch(e){}}
function tarjetas(){return Array.prototype.slice.call(document.querySelectorAll('.ev-home-wrap > section'))}
function consulta(){return (($('home-search')||{}).value||'').trim().toLowerCase()}
function filtrar(){
 var q=consulta(),out=[];
 tarjetas().forEach(function(t){
  var ok=!q||(t.textContent||'').toLowerCase().indexOf(q)>=0;
  if(t._pgTimer){clearTimeout(t._pgTimer);t._pgTimer=null}
  if(ok){
   t.classList.remove('pg-hide-search');
   t.offsetHeight;
   t.classList.remove('pg-fade-out');out.push(t);
  }else if(!t.classList.contains('pg-hide-search')){
   t.classList.add('pg-fade-out');
   t._pgTimer=setTimeout(function(){t.classList.add('pg-hide-search')},300);
  }
 });
 return out;
}
function pintar(totalPaginas,real){
 var caja=$('home-pages');if(!caja)return;
 caja.innerHTML='';
 for(var i=1;i<=totalPaginas;i++){
  var b=document.createElement('button');b.type='button';b.className='ev-page-num'+(i===pagina?' on':'');b.textContent=String(i);b.setAttribute('data-page',String(i));
  caja.appendChild(b);
 }
 var prev=document.querySelector('[data-pg="prev"]'),next=document.querySelector('[data-pg="next"]');
 if(prev)prev.disabled=real&&pagina<=1;
 if(next)next.disabled=real&&pagina>=totalPaginas;
}
function medirNav(){
 var nav=document.querySelector('.nb-inferior,.tp-magicnav');
 if(nav)document.documentElement.style.setProperty('--nav-h',Math.round(nav.getBoundingClientRect().height)+'px');
}
function aplicar(){
 medirNav();leer();
 var panel=$('home-pagination');if(!panel)return;
 var visibles=filtrar(),hayBase=tarjetas().some(function(t){return !t.hidden});
 var limite=cfg.limite,real=visibles.length>limite;
 if((!cfg.visible&&!real)||!hayBase||!visibles.length){panel.hidden=true;tarjetas().forEach(function(t){t.classList.remove('pg-hide-page')});return}
 var totalPaginas=real?Math.ceil(visibles.length/limite):Math.max(1,Math.min(3,visibles.length+2));
 totalActual=totalPaginas;realActual=real;
 if(pagina>totalPaginas)pagina=totalPaginas;
 visibles.forEach(function(t,i){t.classList.toggle('pg-hide-page',real&&Math.floor(i/limite)+1!==pagina)});
 panel.hidden=false;pintar(totalPaginas,real);
}
function sincronizar(){
 if($('pg-enabled'))$('pg-enabled').checked=!!cfg.visible;
 var val=cfg.personalizado&&cfg.limite===cfg.personalizado&&[5,10,15].indexOf(cfg.limite)<0?'custom':String(cfg.limite);
 document.querySelectorAll('input[name="pg-limit"]').forEach(function(r){r.checked=r.value===val});
 if($('pg-custom'))$('pg-custom').value=cfg.personalizado;
 if($('pg-custom-wrap'))$('pg-custom-wrap').hidden=val!=='custom';
}
function cambiar(delta){
 if(totalActual<2)return;
 var nueva=pagina+delta;
 if(nueva<1||nueva>totalActual)return;
 pagina=nueva;aplicar();
}
function gestos(){
 var zona=$('pg-home');if(!zona)return;
 var x0=0,y0=0,activo=false;
 zona.addEventListener('touchstart',function(e){
  if(!e.touches||e.touches.length!==1)return;
  activo=true;x0=e.touches[0].clientX;y0=e.touches[0].clientY;
 },{passive:true});
 zona.addEventListener('touchend',function(e){
  if(!activo||!e.changedTouches||!e.changedTouches.length)return;
  activo=false;
  var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;
  if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.35)return;
  bloquearToque=true;setTimeout(function(){bloquearToque=false},350);
  cambiar(dx<0?1:-1);
 },{passive:true});
}
function init(){
 leer();sincronizar();aplicar();gestos();
 var envoltorio=document.querySelector('.ev-home-wrap');
 if(envoltorio)envoltorio.addEventListener('click',function(e){
  var tarjeta=e.target.closest('section');
  if(bloquearToque||!tarjeta)return;
  var id=tarjeta.getAttribute('data-evento');
  if(id&&window.afEventoAbrir)window.afEventoAbrir(id);
  var items=document.querySelectorAll('.nb-item');
  if(items[1])items[1].click();else if(window.pgShow)pgShow('pg-evento');
 });
 if($('home-search'))$('home-search').addEventListener('input',function(){pagina=1;aplicar()});
 if($('home-pages'))$('home-pages').addEventListener('click',function(e){
  var b=e.target.closest('.ev-page-num');if(!b)return;pagina=Number(b.getAttribute('data-page')||1);aplicar();
 });
 document.querySelectorAll('[data-pg]').forEach(function(b){b.addEventListener('click',function(){pagina+=b.getAttribute('data-pg')==='next'?1:-1;aplicar()})});
 if($('pg-enabled'))$('pg-enabled').addEventListener('change',function(){cfg.visible=$('pg-enabled').checked;guardar();aplicar()});
 document.querySelectorAll('input[name="pg-limit"]').forEach(function(r){r.addEventListener('change',function(){
  if(!r.checked)return;
  if(r.value==='custom'){cfg.limite=Math.max(1,Number(($('pg-custom')||{}).value||cfg.personalizado||20))}else cfg.limite=Number(r.value);
  if($('pg-custom-wrap'))$('pg-custom-wrap').hidden=r.value!=='custom';guardar();pagina=1;aplicar();
 })});
 if($('pg-custom'))$('pg-custom').addEventListener('input',function(){
  this.value=this.value.replace(/\D+/g,'');cfg.personalizado=Math.max(1,Number(this.value||1));cfg.limite=cfg.personalizado;guardar();pagina=1;aplicar();
 });
 var zona=document.querySelector('.ev-home-wrap');
 if(zona&&window.MutationObserver)new MutationObserver(function(){aplicar()}).observe(zona,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});
 window.addEventListener('resize',aplicar);
 window.afPaginarInicio=aplicar;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
