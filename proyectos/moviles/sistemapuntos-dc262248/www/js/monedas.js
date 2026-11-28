// Uso internacional — selección persistente de moneda con confirmaciones seguras.
(function(){
'use strict';
var MONEDAS=[
['CRC','₡','Costa Rica','🇨🇷'],['USD','$','Estados Unidos','🇺🇸'],['EUR','€','España','🇪🇸'],['CAD','$','Canadá','🇨🇦'],['MXN','$','México','🇲🇽'],
['GTQ','Q','Guatemala','🇬🇹'],['BZD','$','Belice','🇧🇿'],['HNL','L','Honduras','🇭🇳'],['USD','$','El Salvador','🇸🇻'],['NIO','C$','Nicaragua','🇳🇮'],
['PAB','B/.','Panamá','🇵🇦'],['CUP','₱','Cuba','🇨🇺'],['DOP','RD$','República Dominicana','🇩🇴'],['HTG','G','Haití','🇭🇹'],['JMD','J$','Jamaica','🇯🇲'],
['BSD','B$','Bahamas','🇧🇸'],['BBD','Bds$','Barbados','🇧🇧'],['TTD','TT$','Trinidad y Tobago','🇹🇹'],['XCD','EC$','Dominica','🇩🇲'],['XCD','EC$','Granada','🇬🇩'],
['XCD','EC$','Santa Lucía','🇱🇨'],['XCD','EC$','San Vicente y las Granadinas','🇻🇨'],['XCD','EC$','Antigua y Barbuda','🇦🇬'],['XCD','EC$','San Cristóbal y Nieves','🇰🇳'],
['COP','$','Colombia','🇨🇴'],['VES','Bs.','Venezuela','🇻🇪'],['GYD','G$','Guyana','🇬🇾'],['SRD','Sr$','Surinam','🇸🇷'],['BRL','R$','Brasil','🇧🇷'],
['USD','$','Ecuador','🇪🇨'],['PEN','S/','Perú','🇵🇪'],['BOB','Bs','Bolivia','🇧🇴'],['PYG','₲','Paraguay','🇵🇾'],['CLP','$','Chile','🇨🇱'],
['ARS','$','Argentina','🇦🇷'],['UYU','$U','Uruguay','🇺🇾']
];
function $(id){return document.getElementById(id)}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}
function activo(){var v=null;try{v=localStorage.getItem('af_uso_internacional')}catch(e){}return v===null?true:v==='1'}
function guardarActivo(v){try{localStorage.setItem('af_uso_internacional',v?'1':'0')}catch(e){}}
function paisClave(){try{return localStorage.getItem('af_moneda_internacional')||'CRC|Costa Rica'}catch(e){return 'CRC|Costa Rica'}}
function info(clave){
 var partes=String(clave||paisClave()).split('|'),cod=partes[0]||'CRC',pais=partes[1]||'';
 var m=MONEDAS.filter(function(x){return x[0]===cod&&(!pais||x[2]===pais)})[0]||MONEDAS.filter(function(x){return x[0]===cod})[0]||MONEDAS[0];
 return {codigo:m[0],simbolo:m[1],pais:m[2],bandera:m[3],clave:m[0]+'|'+m[2]};
}
window.afUsoInternacional=activo;
window.afMonedaClave=function(){return activo()?info().clave:'CRC|Costa Rica'};
window.afMonedaCodigo=function(){return info(activo()?paisClave():'CRC|Costa Rica').codigo};
window.afMonedaSimbolo=function(){return info(activo()?paisClave():'CRC|Costa Rica').simbolo};
window.afMonedaInfo=function(){return info(activo()?paisClave():'CRC|Costa Rica')};
window.afMonedaInfoClave=info;
window.afMonedaSimboloClave=function(clave){return info(clave).simbolo};
function repintar(){if(window.afEventoRepintar)window.afEventoRepintar()}
function pintar(){
 var on=activo(),inf=info(),sw=$('int-enabled'),wrap=$('int-moneda-wrap'),btn=$('int-moneda-btn');
 if(sw)sw.checked=on;
 if(wrap)wrap.style.display=on?'':'none';
 if(btn)btn.textContent=inf.bandera+' '+inf.codigo+' · '+inf.pais;
}
function modal(html){
 cerrar();
 var m=document.createElement('div');m.className='ev-modal mon-modal';m.id='mon-modal';
 m.innerHTML='<div class="ev-sheet mon-sheet">'+html+'</div>';
 document.body.appendChild(m);return m;
}
function cerrar(){var m=$('mon-modal');if(m)m.remove()}
function elegir(alElegir){
 var lista=MONEDAS.map(function(m){
  var clave=m[0]+'|'+m[2];
  var favorita=paisClave()===clave;
  return '<button type="button" class="mon-item" data-clave="'+esc(clave)+'" data-buscar="'+esc(norm(m[0]+' '+m[2]))+'"><span>'+m[3]+'</span><b>'+m[0]+'</b><small>'+esc(m[2])+'</small><em class="mon-fav" data-fav="'+esc(clave)+'" title="Moneda predeterminada">'+(favorita?'★':'☆')+'</em></button>';
 }).join('');
 modal('<h3>Tipo de moneda</h3><input id="mon-buscar" class="ev-in mon-buscar" type="text" autocomplete="off" placeholder="Buscar país o moneda"><div class="mon-lista">'+lista+'</div><div class="ev-acciones"><button class="ev-cancel" type="button" data-x="1">Cancelar</button></div>');
 var buscar=$('mon-buscar');
 if(buscar){buscar.focus();buscar.addEventListener('input',function(){
  var q=norm(buscar.value);
  document.querySelectorAll('.mon-item').forEach(function(b){b.style.display=!q||b.getAttribute('data-buscar').indexOf(q)>=0?'grid':'none'});
 })}
 $('mon-modal').addEventListener('click',function(e){
  if(e.target===$('mon-modal')||e.target.closest('[data-x]')){cerrar();return}
  var fav=e.target.closest('.mon-fav');
  if(fav){
   try{localStorage.setItem('af_moneda_internacional',fav.getAttribute('data-fav'))}catch(e){}
   document.querySelectorAll('.mon-fav').forEach(function(x){x.textContent=x===fav?'★':'☆'});
   pintar();repintar();return;
  }
  var b=e.target.closest('.mon-item');if(!b)return;
  var clave=b.getAttribute('data-clave');
  if(alElegir)alElegir(clave);
  else{try{localStorage.setItem('af_moneda_internacional',clave)}catch(e){}pintar()}
  cerrar();repintar();
 });
}
window.afAbrirMonedas=elegir;
function confirmar(texto,si,no){
 modal('<h3>Confirmar cambio</h3><div class="ev-sub mon-confirma">'+esc(texto)+'</div><div class="ev-acciones"><button class="tx-btn" type="button" data-si="1">Sí, continuar</button><button class="ev-cancel" type="button" data-no="1">Cancelar</button></div>');
 $('mon-modal').addEventListener('click',function(e){
  if(e.target.closest('[data-no]')||e.target===$('mon-modal')){cerrar();no();return}
  if(e.target.closest('[data-si]')){cerrar();si()}
 });
}
function desactivar(){
 confirmar('Vas a desactivar el uso internacional. La aplicación pasará a trabajar únicamente con moneda de Costa Rica. Primera confirmación: ¿estás seguro?',function(){
  confirmar('Segunda y última confirmación: al desactivarlo, todos los precios y cotizaciones volverán a colones costarricenses. ¿Confirmás la desactivación?',function(){
   guardarActivo(false);pintar();repintar();
  },function(){pintar()});
 },function(){pintar()});
}
function init(){
 var sw=$('int-enabled'),btn=$('int-moneda-btn');
 if(sw)sw.addEventListener('change',function(){
  if(sw.checked){guardarActivo(true);pintar();repintar()}else desactivar();
 });
 if(btn)btn.onclick=function(){elegir()};
 pintar();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
