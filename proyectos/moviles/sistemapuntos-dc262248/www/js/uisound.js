// uisound.js — microsonidos elegantes locales para controles Neumorphic.
// WebAudio sintetizado: sin archivos, sin CDN y sin depender de red.
(function(){
var ctx=null,ultimo=0,VOL=1;
function canal(){
  try{
    if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended')ctx.resume();
    return ctx;
  }catch(e){return null}
}
function tono(c,f0,f1,espera,dura,vol,tipo){
  var t=c.currentTime+espera,o=c.createOscillator(),g=c.createGain();
  o.type=tipo||'sine';o.frequency.setValueAtTime(f0,t);
  o.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dura);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol*VOL,t+.008);
  g.gain.exponentialRampToValueAtTime(.0001,t+dura);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dura+.02);
}
function limpio(){
  var ahora=Date.now();if(ahora-ultimo<32)return null;ultimo=ahora;return canal();
}
window.afClickSonido=function(){var c=limpio();if(c)tono(c,720,430,0,.055,.144)};
window.afNavSonido=function(){var c=limpio();if(c)tono(c,500,360,0,.045,.096)};
window.afAceptarSonido=function(){var c=limpio();if(!c)return;tono(c,560,700,0,.055,.130);tono(c,720,880,.055,.07,.102)};
window.afCancelarSonido=function(){var c=limpio();if(c)tono(c,390,240,0,.07,.124)};
window.afNotifSonido=function(){var c=canal();if(!c)return;tono(c,520,650,0,.09,.124);tono(c,780,920,.09,.13,.094)};
window.afOtaSonido=function(){var c=canal();if(!c)return;tono(c,390,520,0,.07,.108);tono(c,520,660,.07,.08,.102);tono(c,660,790,.15,.12,.088)};
function iniciarVolumen(){
  var input=document.getElementById('sound-volume'),guardado=100;
  try{guardado=Number(localStorage.getItem('af_ui_vol')||100)}catch(e){}
  if(!isFinite(guardado))guardado=100;guardado=Math.max(0,Math.min(100,guardado));
  VOL=guardado/100;if(input)input.value=guardado;
  if(input)input.addEventListener('input',function(){
    VOL=Math.max(0,Math.min(100,Number(input.value)||0))/100;
    try{localStorage.setItem('af_ui_vol',String(input.value))}catch(e){}
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciarVolumen);else iniciarVolumen();
function control(e){
  return e.target&&e.target.matches('.ev-choice input,.ev-checklist input,.au-switch input,.ev-switch input,.ev-cantidad');
}
document.addEventListener('change',function(e){
  if(control(e))afClickSonido();
},true);
document.addEventListener('change',function(e){
  if(e.target&&e.target.matches('.tone-range'))afNavSonido();
},true);
var arrastre=0;
document.addEventListener('input',function(e){
  if(!e.target||!e.target.matches('.tone-range'))return;
  var ahora=Date.now();if(ahora-arrastre<110)return;arrastre=ahora;afNavSonido();
},true);
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('button,.nb-item'):null;
  if(!b)return;
  var txt=String(b.textContent||'').toLowerCase();
  if(b.closest('.nb-magic')||b.classList.contains('nb-item')){afNavSonido();return}
  if(/cancelar|cerrar|volver|atrás|atras/.test(txt)||/cancel|back/.test(b.id||'')){afCancelarSonido();return}
  if(/agregar|aceptar|entrar|crear|continuar|listo|entendido|sí,|si,|eliminar/.test(txt)||/agregar|entrar|crear/.test(b.id||'')){afAceptarSonido();return}
  afClickSonido();
},true);
})();
