// Magic Bar parametrica — generado por AppFactory. Offline, flexbox, sin CDNs.
// 10 variantes: inferior, superior, lateral, flotante, tabs, pildora,
// minirail, hamburguesa, dock y contextual. Uso:
//   crearNavBar('inferior', [{icono:'🏠',texto:'Inicio',accion:fn}], opciones)
(function(){
var VARIANTES=['magic','inferior','superior','lateral','flotante','tabs','pildora','minirail','hamburguesa','dock','contextual'];
var css=document.createElement('style');
css.textContent=[
'.nb{display:flex;z-index:9990;font-family:inherit}',
'.nb-item{display:flex;align-items:center;gap:8px;background:none;border:0;color:inherit;cursor:pointer;padding:10px 14px;font-size:.82rem;border-radius:12px;transition:transform .15s,background .15s}',
'.nb-item:hover{background:rgba(127,127,127,.18)}',
'.nb-item.activo{background:linear-gradient(135deg,var(--acc1,#6366f1),var(--acc2,#22d3ee));color:#fff}',
'.nb-item .nbi{font-size:1.1rem;flex:none}',
/* inferior */
'.nb-inferior{position:fixed;left:0;right:0;bottom:0;justify-content:space-around;background:rgba(15,23,42,.92);backdrop-filter:blur(10px);padding:6px 8px calc(6px + env(safe-area-inset-bottom));border-top:1px solid rgba(120,120,120,.25)}',
'.nb-inferior .nb-item{flex-direction:column;gap:2px;font-size:.68rem;padding:6px 10px}',
/* superior */
'.nb-superior{position:fixed;top:0;left:0;right:0;justify-content:flex-start;gap:4px;background:rgba(15,23,42,.92);backdrop-filter:blur(10px);padding:calc(6px + env(safe-area-inset-top)) 10px 6px;border-bottom:1px solid rgba(120,120,120,.25);overflow-x:auto}',
/* lateral */
'.nb-lateral{position:fixed;top:0;left:0;bottom:0;flex-direction:column;width:210px;background:rgba(15,23,42,.95);padding:16px 10px;gap:4px;transform:translateX(-100%);transition:transform .25s}',
'.nb-lateral.abierto{transform:none}',
/* flotante (FAB) */
'.nb-flotante{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));flex-direction:column-reverse;align-items:flex-end;gap:8px}',
'.nb-flotante .nb-fab{width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg,var(--acc1,#6366f1),var(--acc2,#22d3ee));color:#fff;border:0;font-size:1.4rem;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.35)}',
'.nb-flotante .nb-item{background:rgba(15,23,42,.92);border-radius:99px;box-shadow:0 4px 14px rgba(0,0,0,.3)}',
/* tabs */
'.nb-tabs{position:sticky;top:0;gap:2px;background:rgba(15,23,42,.9);padding:6px 8px 0;border-bottom:1px solid rgba(120,120,120,.25)}',
'.nb-tabs .nb-item{border-radius:10px 10px 0 0;border-bottom:3px solid transparent}',
'.nb-tabs .nb-item.activo{background:none;color:inherit;border-bottom-color:var(--acc1,#6366f1)}',
/* pildora */
'.nb-pildora{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));background:rgba(15,23,42,.92);backdrop-filter:blur(12px);border-radius:99px;padding:5px 8px;gap:2px;box-shadow:0 8px 24px rgba(0,0,0,.4)}',
'.nb-pildora .nb-item{border-radius:99px;padding:8px 14px}',
/* minirail */
'.nb-minirail{position:fixed;top:0;left:0;bottom:0;flex-direction:column;width:56px;background:rgba(15,23,42,.92);padding:10px 6px;gap:6px;align-items:center}',
'.nb-minirail .nb-item{flex-direction:column;padding:8px 4px;font-size:.58rem;gap:2px}',
/* hamburguesa */
'.nb-hamburguesa{position:fixed;top:calc(10px + env(safe-area-inset-top));left:10px;flex-direction:column;align-items:flex-start;gap:6px}',
'.nb-hamburguesa .nb-tog{width:42px;height:42px;border-radius:12px;background:rgba(15,23,42,.92);color:#fff;border:1px solid rgba(120,120,120,.3);font-size:1.1rem;cursor:pointer}',
'.nb-hamburguesa .nb-menu{display:none;flex-direction:column;background:rgba(15,23,42,.95);border-radius:14px;padding:8px;gap:2px;box-shadow:0 10px 30px rgba(0,0,0,.4)}',
'.nb-hamburguesa.abierto .nb-menu{display:flex}',
/* dock */
'.nb-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));background:rgba(127,127,127,.16);backdrop-filter:blur(14px);border-radius:20px;padding:8px 12px;gap:10px;align-items:flex-end}',
'.nb-dock .nb-item{flex-direction:column;padding:6px;font-size:.6rem;gap:3px;transition:transform .15s}',
'.nb-dock .nb-item:hover{transform:scale(1.25) translateY(-6px)}',
'.nb-dock .nbi{font-size:1.5rem}',
'/* magic — la autentica: rueda que sobresale y se desliza al icono activo */',
'.nb-magic{position:fixed;left:0;right:0;bottom:0;justify-content:space-around;background:rgba(15,23,42,.96);backdrop-filter:blur(12px);border-top:1px solid rgba(120,120,120,.22);padding:0 4px calc(6px + env(safe-area-inset-bottom));height:calc(58px + env(safe-area-inset-bottom))}',
'.nb-magic .nb-item{position:relative;flex:1;flex-direction:column;gap:1px;font-size:.6rem;padding:0 2px;height:58px;justify-content:center;border-radius:0;z-index:2;background:none!important;color:rgba(226,232,240,.55)}',
'.nb-magic .nb-item .nbi{font-size:1.3rem;transition:transform .35s cubic-bezier(.6,-0.28,.3,1.4),color .3s;display:flex;align-items:center;justify-content:center;height:26px}',
'.nb-magic .nb-item span:last-child{opacity:.7;transition:opacity .3s,transform .35s;font-size:.58rem}',
'.nb-magic .nb-item.activo{color:#fff}',
'.nb-magic .nb-item.activo .nbi{transform:translateY(-24px);color:#fff}',
'.nb-magic .nb-item.activo span:last-child{opacity:1;transform:translateY(2px)}',
'.nb-magic .nb-rueda{position:absolute;top:-26px;width:58px;height:58px;box-sizing:border-box;border-radius:50%;background:linear-gradient(135deg,var(--acc1,#6366f1),var(--acc2,#22d3ee));border:5px solid rgba(15,23,42,.96);transition:left .35s cubic-bezier(.6,-0.28,.3,1.4);z-index:1;box-shadow:0 -4px 18px rgba(0,0,0,.35)}',
'.nb-magic .nb-rueda::before,.nb-magic .nb-rueda::after{content:"";position:absolute;top:50%;width:18px;height:18px;background:transparent}',
'.nb-magic .nb-rueda::before{left:-21px;border-top-right-radius:18px;box-shadow:6px -8px 0 2px rgba(15,23,42,.96)}',
'.nb-magic .nb-rueda::after{right:-21px;border-top-left-radius:18px;box-shadow:-6px -8px 0 2px rgba(15,23,42,.96)}',
/* contextual */
'.nb-contextual{position:fixed;right:10px;top:50%;transform:translateY(-50%);flex-direction:column;gap:6px}',
'.nb-contextual .nb-item{width:44px;height:44px;justify-content:center;border-radius:50%;background:rgba(15,23,42,.9);box-shadow:0 4px 12px rgba(0,0,0,.3);padding:0}'
].join('\n');
document.head.appendChild(css);
window.NAVBAR_VARIANTES=VARIANTES;
window.crearNavBar=function(variante,items,opciones){
  opciones=opciones||{};
  if(VARIANTES.indexOf(variante)<0)variante='inferior';
  var nav=document.createElement('nav');
  nav.className='nb nb-'+variante;
  function item(it,i){
    var b=document.createElement('button');b.type='button';b.className='nb-item'+(i===0?' activo':'');
    b.innerHTML='<span class="nbi">'+(it.icono||'•')+'</span>'+(variante!=='minirail'||it.texto?'<span>'+(it.texto||'')+'</span>':'');
    b.onclick=function(){
      nav.querySelectorAll('.nb-item').forEach(function(x){x.classList.remove('activo')});
      b.classList.add('activo');
      if(it.accion)it.accion();
      if(variante==='hamburguesa'||variante==='lateral')nav.classList.remove('abierto');
    };
    return b;
  }
  if(variante==='flotante'){
    var fab=document.createElement('button');fab.type='button';fab.className='nb-fab';fab.textContent=opciones.fabIcono||'＋';
    var menu=document.createElement('div');menu.style.cssText='display:none;flex-direction:column;align-items:flex-end;gap:8px';
    items.forEach(function(it,i){menu.appendChild(item(it,i))});
    fab.onclick=function(){menu.style.display=menu.style.display==='none'?'flex':'none'};
    nav.appendChild(fab);nav.appendChild(menu);
  }else if(variante==='hamburguesa'){
    var tog=document.createElement('button');tog.type='button';tog.className='nb-tog';tog.textContent='☰';
    tog.onclick=function(){nav.classList.toggle('abierto')};
    var mn=document.createElement('div');mn.className='nb-menu';
    items.forEach(function(it,i){mn.appendChild(item(it,i))});
    nav.appendChild(tog);nav.appendChild(mn);
  }else if(variante==='lateral'){
    items.forEach(function(it,i){nav.appendChild(item(it,i))});
    var tg=document.createElement('button');tg.type='button';tg.textContent='☰';
    tg.style.cssText='position:fixed;top:calc(10px + env(safe-area-inset-top));left:10px;z-index:9991;width:40px;height:40px;border-radius:10px;background:rgba(15,23,42,.9);color:#fff;border:1px solid rgba(120,120,120,.3);cursor:pointer';
    tg.onclick=function(){nav.classList.toggle('abierto')};
    document.body.appendChild(tg);
  }else{
    items.forEach(function(it,i){nav.appendChild(item(it,i))});
  }
  if(variante==='magic'){
    var rueda=document.createElement('div');rueda.className='nb-rueda';
    nav.appendChild(rueda);
    function moverRueda(){
      var act=nav.querySelector('.nb-item.activo');
      if(!act)return;
      var nr=nav.getBoundingClientRect(),ar=act.getBoundingClientRect();
      rueda.style.left=(ar.left-nr.left+ar.width/2-rueda.offsetWidth/2)+'px';
    }
    nav.querySelectorAll('.nb-item').forEach(function(b){
      var orig=b.onclick;
      b.onclick=function(){orig();setTimeout(moverRueda,20)};
    });
    window.addEventListener('resize',moverRueda);
    setTimeout(moverRueda,60);
  }
  document.body.appendChild(nav);
  if(variante==='inferior'||variante==='pildora'||variante==='dock'||variante==='magic')document.body.style.paddingBottom='76px';
  if(variante==='superior')document.body.style.paddingTop='54px';
  console.log('[navbar] variante activa:',variante);
  return nav;
};
})();

// Compatibilidad con shells de referencia `.magic-nav`: centra la rueda
// exactamente bajo el ítem activo usando medidas reales, no transformaciones viejas.
(function(){
function iniciarMagicRef(){
  document.querySelectorAll('.magic-nav-list').forEach(function(list){
    if(list.dataset.afCentrada)return;
    list.dataset.afCentrada='1';
    var ind=list.querySelector('.magic-indicator');
    if(!ind)return;
    function activo(){return list.querySelector('.magic-item.active')||list.querySelector('.magic-item.activo')||list.querySelector('.magic-item')}
    function centrar(){
      var act=activo();
      if(!act||!ind.offsetWidth)return;
      // left heredado (calc(10% - 29px) en algunas shells) debe morir:
      // si no, el transform queda sumado y la rueda se desplaza del icono.
      ind.style.left='0px';
      var lr=list.getBoundingClientRect(),ar=act.getBoundingClientRect();
      ind.style.transform='translateX('+(ar.left-lr.left+ar.width/2-ind.offsetWidth/2)+'px)';
    }
    list.addEventListener('click',function(){setTimeout(centrar,30);setTimeout(centrar,180)});
    window.addEventListener('resize',centrar);
    centrar();setTimeout(centrar,80);setTimeout(centrar,350);setTimeout(centrar,900);
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciarMagicRef);
else iniciarMagicRef();
setTimeout(iniciarMagicRef,1200);
})();
