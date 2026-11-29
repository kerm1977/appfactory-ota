// diag.js — instrumentacion de la matriz: registra en la consola de la app
// TODO evento de camara, microfono, permisos y ciclo de vida del escaner.
// Asi se lee en tiempo real que esta pasando dentro del telefono.
(function(){
'use strict';
function log(area,msg){
 try{
  if(window.afConsola&&window.afConsola.log)window.afConsola.log('['+area+'] '+msg);
  else console.log('['+area+'] '+msg);
 }catch(e){}
}
// 1) envolver getUserMedia — toda solicitud de camara/microfono queda registrada
if(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia){
 var orig=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
 navigator.mediaDevices.getUserMedia=function(c){
  var que=[];
  if(c&&c.video)que.push('video');
  if(c&&c.audio)que.push('audio');
  log('media','solicitando '+que.join('+')+' constraints:'+JSON.stringify(c));
  return orig(c).then(function(stream){
   var tracks=stream.getTracks().map(function(t){return t.kind+':'+(t.label||'?')+'/'+t.readyState}).join(' | ');
   log('media','CONCEDIDO — '+tracks);
   // detectar si el sistema apaga el track (mute/ended) — ahi esta el flashazo
   stream.getTracks().forEach(function(t){
    t.addEventListener('ended',function(){log('media','TRACK MUERTO: '+t.kind+' — el sistema apago la camara/microfono')});
    t.addEventListener('mute',function(){log('media','track muteado: '+t.kind)});
    t.addEventListener('unmute',function(){log('media','track activo: '+t.kind)});
   });
   return stream;
  }).catch(function(err){
   log('media','DENEGADO/FALLO: '+(err&&err.name)+' — '+(err&&err.message));
   throw err;
  });
 };
}
// 2) permisos: consulta inicial y vigilante de cambios
if(navigator.permissions&&navigator.permissions.query){
 ['camera','microphone','geolocation','notifications'].forEach(function(p){
  navigator.permissions.query({name:p}).then(function(r){
   log('permisos',p+': '+r.state);
   r.addEventListener('change',function(){log('permisos',p+' CAMBIO a '+r.state)});
  }).catch(function(){log('permisos',p+': no consultable')});
 });
}else{
 log('permisos','navigator.permissions no disponible en este webview');
}
// 3) camaras disponibles — al cargar y ante cualquier cambio de hardware
function listarCamaras(){
 if(!(navigator.mediaDevices&&navigator.mediaDevices.enumerateDevices))return;
 navigator.mediaDevices.enumerateDevices().then(function(ds){
  var vids=ds.filter(function(d){return d.kind==='videoinput'});
  log('media','camaras detectadas: '+vids.length+' — '+vids.map(function(d,i){return i+':'+(d.label||'sin-etiqueta')}).join(', '));
 }).catch(function(e){log('media','no se pudieron enumerar camaras')});
}
if(navigator.mediaDevices){
 setTimeout(listarCamaras,2000);
 if(navigator.mediaDevices.addEventListener){
  navigator.mediaDevices.addEventListener('devicechange',function(){log('media','cambio de hardware de camara/microfono');listarCamaras()});
 }
}
// 4) errores globales y promesas rotas — todo a la consola visible
window.addEventListener('error',function(e){
 log('error',(e.message||'?')+' en '+(e.filename||'?').split('/').pop()+':'+(e.lineno||'?'));
});
window.addEventListener('unhandledrejection',function(e){
 var r=e.reason;
 log('error','promesa rota: '+((r&&(r.name||r.message))||r));
});
// 5) visibilidad — Android pausa camara al ocultar la app
document.addEventListener('visibilitychange',function(){
 log('app','visibilidad: '+(document.hidden?'OCULTA (Android puede dormir camara/ftp)':'visible'));
});
log('diag','instrumentacion de matriz activa — todos los eventos de camara/permisos quedan registrados');
window.afDiag={log:log};

// 6) exportaciones y descargas — PDF, PNG, JPG, JSON: todo queda registrado
var origCreateObjectURL=window.URL&&window.URL.createObjectURL;
if(origCreateObjectURL){
 window.URL.createObjectURL=function(blob){
  log('export','archivo generado en memoria — tipo:'+(blob&&blob.type||'?')+' bytes:'+(blob&&blob.size||'?'));
  return origCreateObjectURL.apply(this,arguments);
 };
}
// clics de descarga reales
document.addEventListener('click',function(e){
 var a=e.target&&e.target.closest?e.target.closest('a[download]'):null;
 if(a)log('export','descarga iniciada: '+(a.download||'archivo')+' ('+(a.href||'').slice(0,60)+'…)');
},true);
// jsPDF si esta cargado — envolver save()
function envolverPDF(){
 if(window.jspdf&&window.jspdf.jsPDF&&!window.jspdf.jsPDF.__afEnvuelto){
  var proto=window.jspdf.jsPDF.API||window.jspdf.jsPDF.prototype;
  if(proto&&proto.save){
   var origSave=proto.save;
   proto.save=function(nombre){
    log('export','PDF guardando: '+(nombre||'documento.pdf'));
    try{var r=origSave.apply(this,arguments);log('export','PDF generado OK: '+nombre);return r}
    catch(err){log('export','PDF FALLO: '+(err&&err.message));throw err}
   };
   window.jspdf.jsPDF.__afEnvuelto=true;
   log('diag','jsPDF envuelto — exportaciones PDF registradas');
  }
 }
}
setTimeout(envolverPDF,3000);
setTimeout(envolverPDF,8000);
// 7) canvas exportaciones (carnet PNG, flyers JPG)
var origToDataURL=HTMLCanvasElement.prototype.toDataURL;
HTMLCanvasElement.prototype.toDataURL=function(tipo){
 log('export','canvas exportando imagen: '+(tipo||'image/png')+' '+this.width+'x'+this.height);
 return origToDataURL.apply(this,arguments);
};
var origToBlob=HTMLCanvasElement.prototype.toBlob;
HTMLCanvasElement.prototype.toBlob=function(cb,tipo){
 log('export','canvas exportando blob: '+(tipo||'image/png'));
 return origToBlob.apply(this,arguments);
};
// 8) modulos — scripts que cargan o fallan
document.querySelectorAll('script[src]').forEach(function(sc){
 sc.addEventListener('error',function(){log('modulos','FALLO CARGA: '+sc.src.split('/').pop())});
});
window.addEventListener('load',function(){
 var total=document.querySelectorAll('script[src]').length;
 log('modulos',total+' modulos declarados en la pagina');
});
// 9) red — fetch con resultado resumido (sin spamear polling sano)
var origFetch=window.fetch;
if(origFetch){
 window.fetch=function(url,opts){
  var u=String(url);
  return origFetch.apply(this,arguments).then(function(r){
   if(!r.ok&&!/notifs|pendientes/.test(u))log('red','HTTP '+r.status+' — '+u.slice(0,90));
   return r;
  }).catch(function(err){
   if(!/notifs|pendientes|19709/.test(u))log('red','fetch fallo: '+u.slice(0,90)+' — '+(err&&err.message));
   throw err;
  });
 };
}
// 10) compartir archivos (WhatsApp carnet)
if(navigator.share){
 var origShare=navigator.share.bind(navigator);
 navigator.share=function(data){
  var que=[];
  if(data&&data.files)que.push(data.files.length+' archivo(s)');
  if(data&&data.text)que.push('texto');
  log('export','compartiendo: '+que.join('+'));
  return origShare(data).then(function(){log('export','compartido OK')}).catch(function(err){log('export','compartir cancelado/fallo: '+(err&&err.name));throw err});
 };
}
log('diag','nivel OMNIPRESENTE activo — exportaciones, red, modulos, canvas y share registrados');

})();
