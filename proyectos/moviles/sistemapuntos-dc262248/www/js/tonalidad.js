// tonalidad.js — control persistente del sistema Neumorphic.
// Cuatro bandas: fondo, sombras, oscuridad y dirección del sombreado.
(function(){
var KEY='af_neu_cfg',OLD='af_neu_hue';
var DEF={h:128,s:100,o:0,d:45,i:50};
function num(v,min,max,def){v=Number(v);if(!isFinite(v))v=def;return Math.min(max,Math.max(min,v))}
function norm(c){
  c=c&&typeof c==='object'?c:{};
  return{h:num(c.h,0,360,DEF.h),s:num(c.s,60,140,DEF.s),o:num(c.o,0,24,DEF.o),d:num(c.d,0,360,DEF.d),i:num(c.i,0,100,DEF.i)};
}
function hsl(h,s,l){
  h=((h%360)+360)%360;s/=100;l/=100;
  var c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2,r=0,g=0,b=0;
  if(h<60){r=c;g=x}else if(h<120){r=x;g=c}else if(h<180){g=c;b=x}else if(h<240){g=x;b=c}else if(h<300){r=x;b=c}else{r=c;b=x}
  return{r:Math.round((r+m)*255),g:Math.round((g+m)*255),b:Math.round((b+m)*255)};
}
function hex(c){return'#'+[c.r,c.g,c.b].map(function(n){return n.toString(16).padStart(2,'0')}).join('')}
function rgb(c){return c.r+','+c.g+','+c.b}
function nombre(h){
  if(h<18||h>=342)return'Rojo suave';if(h<42)return'Coral suave';if(h<70)return'Ámbar suave';
  if(h<155)return'Verde suave';if(h<190)return'Menta suave';if(h<225)return'Celeste suave';
  if(h<265)return'Azul suave';if(h<300)return'Lavanda suave';return'Rosa suave';
}
function valores(c){
  var baseL=82-c.o*.45,f=c.s/100;
  return{
    base:hsl(c.h,8+c.i*0.55,baseL),
    dark:hsl(c.h,10+c.i*0.55,Math.max(28,baseL-14*f)),
    light:hsl(c.h,16+c.i*0.55,Math.min(97,baseL+8*f))
  };
}
function aplicar(cfg,guardar){
  cfg=norm(cfg);var v=valores(cfg),raiz=document.documentElement.style;
  raiz.setProperty('--page-bg',hex(v.base));
  raiz.setProperty('--page-bg-rgb',rgb(v.base));
  raiz.setProperty('--neu-dark',hex(v.dark));
  raiz.setProperty('--neu-dark-rgb',rgb(v.dark));
  raiz.setProperty('--neu-light',hex(v.light));
  raiz.setProperty('--neu-light-rgb',rgb(v.light));
  var rad=cfg.d*Math.PI/180,cos=Math.cos(rad),sen=Math.sin(rad);
  var mayor=Math.max(Math.abs(cos),Math.abs(sen))||1,fuerza=cfg.s/100;
  raiz.setProperty('--shx',(cos/mayor*fuerza).toFixed(3));
  raiz.setProperty('--shy',(sen/mayor*fuerza).toFixed(3));
  var hue=document.getElementById('tone-hue'),sha=document.getElementById('tone-shadow'),osc=document.getElementById('tone-dark'),dir=document.getElementById('tone-dir'),dur=document.getElementById('tone-hard');
  if(hue)hue.value=Math.round(cfg.h);if(sha)sha.value=Math.round(cfg.s);if(osc)osc.value=Math.round(cfg.o);if(dir)dir.value=Math.round(cfg.d);if(dur)dur.value=Math.round(cfg.i);
  var nom=document.getElementById('tone-nombre');if(nom)nom.textContent=nombre(cfg.h);
  var sat2=8+cfg.i*0.55,lum=82-cfg.o*.45;
  if(hue)hue.style.background='linear-gradient(90deg,'+[0,60,128,190,250,320,360].map(function(hh){var cc=hsl(hh,sat2,lum);return hex(cc)}).join(',')+')';
  var demo=document.querySelector('.tone-demo span');
  if(demo){demo.style.background=hex(v.base);demo.style.boxShadow='calc(var(--shx) * 5px) calc(var(--shy) * 5px) 10px '+hex(v.dark)+',calc(var(--shx) * -4px) calc(var(--shy) * -4px) 8px '+hex(v.light)}
  if(guardar){
    try{localStorage.setItem(KEY,JSON.stringify(cfg));localStorage.setItem(OLD,String(cfg.h))}catch(e){}
    if(window.AFSQLITE_INIT)window.AFSQLITE_INIT().then(function(q){return q.put('meta','tonalidad_neu',cfg)}).catch(function(){});
  }
  window.AF_NEU_CFG=cfg;
}
function leerLocal(){
  try{
    var crudo=localStorage.getItem(KEY);
    if(crudo)return norm(JSON.parse(crudo));
    var viejo=localStorage.getItem(OLD);
    if(viejo!=null)return norm({h:viejo,s:DEF.s,o:DEF.o});
  }catch(e){}
  return null;
}
function actual(){
  return norm({
    h:document.getElementById('tone-hue')?document.getElementById('tone-hue').value:DEF.h,
    s:document.getElementById('tone-shadow')?document.getElementById('tone-shadow').value:DEF.s,
    o:document.getElementById('tone-dark')?document.getElementById('tone-dark').value:DEF.o,
    d:document.getElementById('tone-dir')?document.getElementById('tone-dir').value:DEF.d,
    i:document.getElementById('tone-hard')?document.getElementById('tone-hard').value:DEF.i
  });
}
function respaldoSqlite(actual){
  if(!window.AFSQLITE_INIT)return;
  window.AFSQLITE_INIT().then(function(q){return q.all()}).then(function(all){
    var meta=all&&all.meta&&all.meta.tonalidad_neu;
    if(meta&&typeof meta==='object'){
      var c=norm(meta);
      if(JSON.stringify(c)!==JSON.stringify(norm(actual)))aplicar(c,false);
    }
  }).catch(function(){});
}
function sobrePulgar(input,x){
  var r=input.getBoundingClientRect(),min=Number(input.min||0),max=Number(input.max||100),val=Number(input.value||min);
  var radio=15,util=Math.max(1,r.width-radio*2),centro=r.left+radio+(val-min)/(max-min)*util;
  return Math.abs(x-centro)<=22;
}
function bloquearBarras(){
  var activo=null;
  function geometria(input){
    var r=input.getBoundingClientRect(),min=Number(input.min||0),max=Number(input.max||100),val=Number(input.value||min);
    var radio=15,util=Math.max(1,r.width-radio*2),centro=r.left+radio+(val-min)/(max-min)*util;
    return{r:r,min:min,max:max,radio:radio,util:util,centro:centro};
  }
  function asignar(input,x,desfase){
    var g=geometria(input),ratio=(x-desfase-(g.r.left+g.radio))/g.util;
    ratio=Math.max(0,Math.min(1,ratio));
    input.value=Math.round(g.min+ratio*(g.max-g.min));
    input.dispatchEvent(new Event('input',{bubbles:true}));
  }
  document.addEventListener('pointerdown',function(e){
    var zona=e.target&&e.target.closest?e.target.closest('.tone-control'):null;
    if(!zona)return;
    var input=zona.querySelector('.tone-range');if(!input)return;
    e.preventDefault();e.stopPropagation();
    var g=geometria(input),desfase=e.clientX-g.centro;
    if(Math.abs(desfase)>17)return;
    activo={input:input,desfase:desfase};
  },true);
  document.addEventListener('pointermove',function(e){
    if(!activo)return;
    e.preventDefault();e.stopPropagation();
    asignar(activo.input,e.clientX,activo.desfase);
  },true);
  document.addEventListener('pointerup',function(){activo=null},true);
  document.addEventListener('pointercancel',function(){activo=null},true);
}
function confirmarRestaurar(){
  var viejo=document.querySelector('.tone-confirm');if(viejo)viejo.remove();
  var m=document.createElement('div');
  m.className='ev-modal tone-confirm';
  m.innerHTML='<div class="ev-sheet"><h3>Restaurar valores predeterminados</h3><div class="ev-sub" style="text-align:center;font-size:.82rem">Se restaurará el verde original y perderás el diseño de tonalidades actual.</div><div class="ev-acciones"><button class="tx-btn tone-si" type="button">Restaurar</button><button class="ev-cancel" type="button">Cancelar</button></div></div>';
  document.body.appendChild(m);
  function cerrar(){m.remove()}
  m.querySelector('.tone-si').onclick=function(){aplicar(DEF,true);cerrar()};
  m.querySelector('.ev-cancel').onclick=cerrar;
  m.addEventListener('click',function(e){if(e.target===m)cerrar()});
}
window.afAplicarTonalidad=function(cfg){aplicar(cfg,true)};
function iniciar(){
  var guardado=leerLocal()||DEF;
  aplicar(guardado,false);respaldoSqlite(guardado);
  ['tone-hue','tone-shadow','tone-dark','tone-dir','tone-hard'].forEach(function(id){
    var input=document.getElementById(id);
    if(input)input.addEventListener('input',function(){aplicar(actual(),true)});
  });
  var reset=document.getElementById('tone-reset');
  if(reset)reset.onclick=confirmarRestaurar;
  bloquearBarras();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
})();
