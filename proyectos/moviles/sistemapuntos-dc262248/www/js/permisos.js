// Consola de permisos en ajustes — consulta estado real y fuerza re-solicitud.
(function(){
'use strict';
function $(id){return document.getElementById(id)}
var LISTA=[
 {id:'camera',nombre:'Cámara',prueba:function(){return navigator.mediaDevices.getUserMedia({video:true}).then(function(s){s.getTracks().forEach(function(t){t.stop()});return true})}},
 {id:'microphone',nombre:'Micrófono',prueba:function(){return navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){s.getTracks().forEach(function(t){t.stop()});return true})}},
 {id:'geolocation',nombre:'Ubicación',prueba:function(){return new Promise(function(res,rej){navigator.geolocation.getCurrentPosition(function(){res(true)},rej,{timeout:8000})})}},
 {id:'notifications',nombre:'Notificaciones',prueba:function(){return Notification.requestPermission().then(function(p){if(p!=='granted')throw new Error(p);return true})}}
];
function consultar(estadoEl){
 if(!navigator.permissions||!navigator.permissions.query){
  estadoEl.textContent='Este navegador no expone consulta de permisos — usá los botones para forzar la solicitud.';
  return;
 }
 var filas=[];
 var seq=Promise.resolve();
 LISTA.forEach(function(p){
  seq=seq.then(function(){
   return navigator.permissions.query({name:p.id}).then(function(r){
    var icono=r.state==='granted'?'✅':(r.state==='denied'?'⛔':'❔');
    var txt=r.state==='granted'?'concedido':(r.state==='denied'?'denegado':'sin decidir');
    filas.push('<div class="ptj-mov"><span>'+p.nombre+'</span><b style="color:'+(r.state==='granted'?'#166534':(r.state==='denied'?'#b91c1c':'#92400e'))+'">'+icono+' '+txt+'</b></div>');
   }).catch(function(){
    filas.push('<div class="ptj-mov"><span>'+p.nombre+'</span><b style="color:#64748b">no consultable</b></div>');
   });
  });
 });
 seq.then(function(){
  estadoEl.innerHTML=filas.join('')||'Sin datos';
 });
}
function pintar(){
 var caja=$('pfpermisos');
 if(!caja)return;
 caja.innerHTML='<button class="tx-btn" id="perm-consultar" type="button" style="width:100%;margin-bottom:10px">Consultar permisos</button>'
  +'<div id="perm-estado" class="ev-sub" style="margin-bottom:10px">Tocá consultar para ver el estado real de cada permiso.</div>'
  +'<div style="display:flex;flex-wrap:wrap;gap:8px">'
  +LISTA.map(function(p,i){return '<button class="tx-btn perm-solicitar" data-i="'+i+'" type="button" style="flex:1 1 45%;font-size:.78rem;padding:9px 6px">'+p.nombre+'</button>'}).join('')
  +'</div>'
  +'<div id="perm-msg" class="ev-sub" style="text-align:center;margin-top:10px"></div>'
  +'<div class="ev-sub" style="margin-top:10px;font-size:.72rem;color:#64748b">En Android: si un permiso quedó denegado permanentemente, abrí Ajustes del teléfono → Aplicaciones → esta app → Permisos.</div>';
 $('perm-consultar').onclick=function(){
  var est=$('perm-estado');
  est.textContent='Consultando…';
  consultar(est);
 };
 caja.querySelectorAll('.perm-solicitar').forEach(function(btn){
  btn.onclick=function(){
   var p=LISTA[parseInt(btn.dataset.i)];
   var msg=$('perm-msg');
   msg.textContent='Solicitando '+p.nombre+'…';
   msg.style.color='#334155';
   p.prueba().then(function(){
    msg.textContent=p.nombre+': concedido';
    msg.style.color='#166534';
    consultar($('perm-estado'));
   }).catch(function(e){
    msg.textContent=p.nombre+': denegado o no disponible ('+(e&&e.name||e)+')';
    msg.style.color='#b91c1c';
    consultar($('perm-estado'));
   });
  };
 });
}
// pintar cuando se abren los ajustes
var btn=$('pfajustesbtn');
if(btn)btn.addEventListener('click',function(){setTimeout(pintar,300)});
window.afPermisos={pintar:pintar,consultar:consultar};
})();
