// Escáner QR de puntos — html5-qrcode vendorizado, cámara trasera.
// Reconoce: /puntos-scan/<id> (caminata), /puntos-evento/<id> (evento), /tarjeta/<cedula>/ (persona).
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var camara=null;
function parsear(texto){
 var t=String(texto||'');
 var m=t.match(/puntos-scan\/(\d+)/);if(m)return {kind:'caminata',id:Number(m[1])};
 m=t.match(/puntos-evento\/(\d+)/);if(m)return {kind:'evento',id:Number(m[1])};
 m=t.match(/tarjeta\/([^\/]+)/);
 if(m){
  var tok=String(m[1]);
  if(/^\d{5,}$/.test(tok))return {kind:'persona',cedula:tok,token:tok};
  return {kind:'persona',cedula:'',token:tok};
 }
 if(/^\d{5,}$/.test(t.replace(/\D/g,'')))return {kind:'persona',cedula:t.replace(/\D/g,'')};
 return null;
}
function detener(){
 if(camara){try{camara.stop().then(function(){camara=null}).catch(function(){camara=null})}catch(e){camara=null}}
 var m=$('scan-modal');if(m)m.remove();
}
function confirmarOperador(info,cedula,alConfirmar){
 var viejo=$('scan-confirm');if(viejo)viejo.remove();
 var m=document.createElement('div');m.className='ev-modal';m.id='scan-confirm';
 m.innerHTML='<div class="ev-sheet"><h3>Confirmar asignación</h3>'
  +'<div class="ev-sub" style="text-align:center">Asignar <b>'+info.puntos+' puntos</b> de <b>'+esc(info.nombre)+'</b><br>a la cédula <b>'+esc(cedula)+'</b></div>'
  +(info.advertencia?'<div class="ev-sub" style="color:#b91c1c;text-align:center">'+esc(info.advertencia)+'</div>':'')
  +'<div class="ct-acciones"><button class="tx-btn" id="scan-conf-si" type="button">Confirmar</button><button class="ev-cancel" id="scan-conf-no" type="button">Cancelar</button></div></div>';
 document.body.appendChild(m);
 m.querySelector('#scan-conf-si').onclick=function(){m.remove();alConfirmar()};
 m.querySelector('#scan-conf-no').onclick=function(){m.remove()};
 m.addEventListener('click',function(e){if(e.target===m)m.remove()});
}
function toastOk(texto){
 var t=document.createElement('div');t.className='scan-toast';
 t.textContent=texto;document.body.appendChild(t);
 setTimeout(function(){t.remove()},4200);
}
function procesarCaminataOEvento(kind,id,cedula){
 window.afPuntos.con(function(q){
  var tabla=kind==='caminata'?'events':'puntos_evento';
  return q.query('SELECT * FROM '+tabla+' WHERE id=?',[id]).then(function(ev){
   if(!ev.length){toastOk('Código no reconocido en esta app');return}
   var e=ev[0];
   return window.afPuntos.infoHiker(cedula).then(function(h){
    if(!h){toastOk('La cédula '+cedula+' no está registrada');return}
    return window.afPuntos.yaGano(kind,id,cedula).then(function(ya){
     if(ya){toastOk(h.nombre_completo+' ya tiene puntos en '+e.nombre);return}
     return window.afPuntos.tieneAnulado(kind,id,cedula).then(function(anul){
      confirmarOperador({nombre:e.nombre,puntos:e.puntos,advertencia:anul?'Esta persona tiene un escaneo anulado en este evento':''},cedula,function(){
       window.afPuntos.asignar(kind,id,cedula,'operador').then(function(r){
        if(r.ok)toastOk('+'+r.puntos_ganados+' puntos a '+r.nombre+' — total: '+r.total);
        else toastOk(r.error||'No se pudo asignar');
       });
      });
     });
    });
   });
  });
 });
}
function resolverCedula(p,alResolver){
 if(p.cedula){alResolver(p.cedula);return}
 if(window.afPuntos&&window.afPuntos.infoPorTarjeta){
  window.afPuntos.infoPorTarjeta(p.token).then(function(h){
   if(h)alResolver(h.cedula);
   else toastOk('Tarjeta no reconocida en esta app');
  });
 }else toastOk('Tarjeta no reconocida en esta app');
}
function alLeer(texto){
 var p=parsear(texto);
 if(!p)return;
 detener();
 if(p.kind==='persona'){
  // escaneamos la tarjeta de una persona: acepta cedula o token hex de latribu.top
  resolverCedula(p,function(cd){
   window.afPuntos.infoHiker(cd).then(function(h){
    if(!h){toastOk('La cédula '+cd+' no está registrada');return}
    window.afPuntos.total(cd).then(function(t){
     toastOk(h.nombre_completo+' — '+t+' puntos acumulados');
    });
   });
  });
  return;
 }
 // caminata/evento: pedir la cedula de la persona (se escanea despues o se digita)
 abrirCedula(function(cedula){procesarCaminataOEvento(p.kind,p.id,cedula)});
}
function abrirCedula(cb){
 var viejo=$('scan-cedula');if(viejo)viejo.remove();
 var m=document.createElement('div');m.className='ev-modal';m.id='scan-cedula';
 m.innerHTML='<div class="ev-sheet"><h3>¿A qué cédula asigno?</h3>'
  +'<label class="ev-lbl">Cédula del caminante<input id="scan-ced-in" class="ev-in" type="text" inputmode="numeric" placeholder="Solo números"></label>'
  +'<div class="ct-acciones"><button class="tx-btn" id="scan-ced-ok" type="button">Continuar</button><button class="tx-btn" id="scan-ced-qr" type="button">Escanear tarjeta QR</button><button class="ev-cancel" id="scan-ced-no" type="button">Cancelar</button></div></div>';
 document.body.appendChild(m);
 var inp=m.querySelector('#scan-ced-in');
 inp.addEventListener('input',function(){inp.value=inp.value.replace(/\D/g,'')});
 m.querySelector('#scan-ced-ok').onclick=function(){
  var c=inp.value.replace(/\D/g,'');
  if(!c)return;
  m.remove();cb(c);
 };
 m.querySelector('#scan-ced-qr').onclick=function(){m.remove();abrir('persona',function(cedula){cb(cedula)})};
 m.querySelector('#scan-ced-no').onclick=function(){m.remove()};
 m.addEventListener('click',function(e){if(e.target===m)m.remove()});
}
function abrir(modo,cbPersona){
 if(!window.Html5Qrcode){console.error('[scanner] html5-qrcode no cargado');return}
 var viejo=$('scan-modal');if(viejo)viejo.remove();
 var m=document.createElement('div');m.className='ev-modal scan-modal';m.id='scan-modal';
 m.innerHTML='<div class="ev-sheet scan-sheet"><button class="sh-x" type="button" aria-label="Cerrar">×</button><h3>Escanear código QR</h3><div id="scan-cam" style="width:100%;border-radius:14px;overflow:hidden"></div><div class="ev-sub" style="text-align:center;margin-top:8px">Apuntá la cámara al código QR</div></div>';
 document.body.appendChild(m);
 m.addEventListener('click',function(e){if(e.target===m||e.target.closest('.sh-x'))detener()});
 camara=new Html5Qrcode('scan-cam');
 camara.start({facingMode:'environment'},{fps:10,qrbox:{width:220,height:220}},function(texto){
  if(modo==='persona'&&cbPersona){
   var p=parsear(texto);
   if(p&&(p.cedula||p.token)){detener();resolverCedula(p,function(cd){cbPersona(cd)})}
   return;
  }
  alLeer(texto);
 },function(){});
}
// Sesion continua: elegir caminata, escanear personas una tras otra, lista en vivo.
function abrirSesion(){
 // la camara no depende de los eventos: arranca siempre, la lista llega despues
 var promEv=window.afPuntos.listaEventos().catch(function(){return []});
 promEv.then(function(evs){
  var viejo=$('scan-modal');if(viejo)viejo.remove();
  var m=document.createElement('div');m.className='ev-modal scan-modal';m.id='scan-modal';
  var opciones=evs.map(function(e){return '<option value="'+e.id+'" data-puntos="'+e.puntos+'" data-nombre="'+esc(e.nombre)+'">'+esc(e.nombre)+' ('+e.puntos+' pts)</option>'}).join('');
  m.innerHTML='<div class="ev-sheet scan-sheet" style="max-height:92vh;overflow-y:auto;width:100%">'
   +'<button class="sh-x" type="button" aria-label="Cerrar">×</button>'
   +'<h3>Escanear en caminata</h3>'
   +'<label class="ev-lbl">Caminata activa<select id="scan-ev" class="ev-in">'+opciones+'</select></label>'
   +'<div id="scan-cam" style="width:100%;border-radius:14px;overflow:hidden;margin-top:25px"></div>'
   +'<div class="ev-sub" style="text-align:center;margin:6px 0">Escaneá una tarjeta tras otra — la cámara no se cierra</div>'
   +'<div id="scan-live"></div>'
   +'</div>';
  document.body.appendChild(m);
  m.addEventListener('click',function(e){if(e.target===m||e.target.closest('.sh-x'))detener()});
  if(!evs.length){
   $('scan-live').innerHTML='<div class="ev-sub" style="text-align:center;opacity:.7">Sin caminatas creadas — la cámara funciona igual, escaneo libre</div>';
   // ocultar el selector vacio para que no estorbe
   var sel=$('scan-ev');if(sel&&sel.parentElement)sel.parentElement.style.display='none';
  }
  var contador=0;
  var procesando=false;
  // matar cualquier instancia zombi antes de crear la nueva — si no,
  // la camara queda retenida y el siguiente arranque da NotReadableError
  if(camara){try{camara.stop().catch(function(){})}catch(e){}try{camara.clear()}catch(e){}}
  camara=new Html5Qrcode('scan-cam');
  // desbloqueo previo: pedir permiso de camara explicitamente antes de que
  // html5-qrcode lo intente — en WebViews estrictos (Android/Capacitor) y
  // navegadores, este paso es el que dispara el dialogo de permiso real
  function arrancarCamara(unlockStream){
   // elegir camara por deviceId explicito — mas robusto que facingMode en
   // webviews Android, y evita que una constraint mal resuelta retenga el dispositivo
   function elegirYLanzar(){
    if(!(navigator.mediaDevices&&navigator.mediaDevices.enumerateDevices)){arranqueReal({facingMode:'environment'});return}
    navigator.mediaDevices.enumerateDevices().then(function(ds){
     var vids=ds.filter(function(d){return d.kind==='videoinput'});
     if(!vids.length){arranqueReal({facingMode:'environment'});return}
     var trasera=vids.filter(function(d){return /back|rear|trasera|environment/i.test(d.label||'')})[0];
     arranqueReal({deviceId:{exact:(trasera||vids[0]).deviceId}});
    }).catch(function(){arranqueReal({facingMode:'environment'})});
   }
   elegirYLanzar();
   function arranqueReal(cfg){
   camara.start(cfg,{fps:10,qrbox:{width:200,height:200}},function(texto){
   if(procesando)return;
   var p=parsear(texto);
   if(!p||p.kind!=='persona')return;
   procesando=true;
   resolverCedula(p,function(cd){
    if(!cd){toastOk('Tarjeta no reconocida');procesando=false;return}
    var sel=$('scan-ev');
    if(!sel.value){toastOk('Elegí una caminata primero');procesando=false;return}
    var evId=parseInt(sel.value);
    var evNombre=sel.options[sel.selectedIndex].dataset.nombre;
    var evPuntos=parseInt(sel.options[sel.selectedIndex].dataset.puntos)||0;
    window.afPuntos.asignar('caminata',evId,cd,'operador').then(function(r){
     if(r.ok){
       contador++;
       var fila=document.createElement('div');
       fila.className='ptj-mov';
       fila.innerHTML='<span><b style="color:#2f3d28">'+contador+'.</b> '+esc(r.nombre)+'</span><b class="ptj-pos">+'+r.puntos_ganados+'</b>';
       $('scan-live').prepend(fila);
       toastOk('+'+r.puntos_ganados+' pts — '+r.nombre);
     }else{
       toastOk(r.error||'Error al asignar');
     }
     setTimeout(function(){procesando=false},1200);
    }).catch(function(){toastOk('Error al asignar');procesando=false});
   });
  },function(){}).then(function(){
   // lector vivo y confirmado — ahora si soltar el stream de desbloqueo
   if(unlockStream){try{unlockStream.getTracks().forEach(function(t){t.stop()})}catch(e){}}
  }).catch(function(err){
   var msg=String(err&&(err.message||err));
   // si no encontro la trasera (tipico en PC con webcam frontal), reintentar con cualquiera
   if(cfg.facingMode&&/not found|no device|encontrado|OverconstrainedError/i.test(msg)){
     arranqueReal({});
     return;
   }
   var cam=$('scan-cam');
   if(cam)cam.innerHTML='<div class="ev-sub" style="text-align:center;padding:24px;color:#b91c1c">No se pudo abrir la cámara: '+msg+'<br><br><button type="button" class="tx-btn" onclick="window.afEscaner.abrirSesion()" style="min-width:140px">Reintentar</button></div>';
  });
   }
  }
  // permiso de camara: solo se abre un stream de desbloqueo si el permiso
  // NO esta concedido todavia. Si ya lo esta, abrir un segundo stream y soltarlo
  // apaga el dispositivo entero en Android — ese era el flashazo mortal.
  function arranqueDirecto(){arrancarCamara(null)}
  function conDesbloqueo(){
   if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){arrancarCamara(null);return}
   navigator.mediaDevices.getUserMedia({video:true}).then(function(stream){
    arrancarCamara(stream);
   }).catch(function(){arrancarCamara(null)});
  }
  if(navigator.permissions&&navigator.permissions.query){
   navigator.permissions.query({name:'camera'}).then(function(r){
    if(r.state==='granted'){arranqueDirecto()}
    else{conDesbloqueo()}
   }).catch(function(){conDesbloqueo()});
  }else{
   conDesbloqueo();
  }
 }).catch(function(){toastOk('No se pudieron cargar las caminatas')});
}
window.afEscaner={abrir:abrir,abrirSesion:abrirSesion,parsear:parsear,detener:detener};
})();
