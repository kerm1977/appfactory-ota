// PWA — registro del service worker + solicitud de permisos del dispositivo.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function(){
    // service worker eliminado — el OTA maneja las actualizaciones
  });
}
function permLog(txt){
  var el = document.getElementById('perm-status');
  if (el) el.innerHTML += '<div>' + txt + '</div>';
}
async function solicitarPermisos(){
  var st = document.getElementById('perm-status');
  if (st) st.innerHTML = '';
  // notificaciones
  try{
    if ('Notification' in window){
      var n = await Notification.requestPermission();
      permLog('Notificaciones: ' + n);
    } else permLog('Notificaciones: no soportado');
  }catch(e){ permLog('Notificaciones: error'); }
  // ubicacion
  try{
    if (navigator.geolocation){
      navigator.geolocation.getCurrentPosition(
        function(){ permLog('Ubicacion: concedido'); },
        function(){ permLog('Ubicacion: denegado'); },
        {timeout: 8000}
      );
    } else permLog('Ubicacion: no soportado');
  }catch(e){ permLog('Ubicacion: error'); }
  // camara y microfono
  try{
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
      var stream = await navigator.mediaDevices.getUserMedia({video: true, audio: true});
      stream.getTracks().forEach(function(t){ t.stop(); });
      permLog('Camara y microfono: concedido');
    } else permLog('Camara y microfono: no soportado');
  }catch(e){ permLog('Camara y microfono: denegado'); }
  // almacenamiento persistente
  try{
    if (navigator.storage && navigator.storage.persist){
      var p = await navigator.storage.persist();
      permLog('Almacenamiento persistente: ' + (p ? 'concedido' : 'denegado'));
    }
  }catch(e){}
  // estado de permisos via Permissions API
  try{
    if (navigator.permissions && navigator.permissions.query){
      var lista = ['geolocation','notifications','camera','microphone','clipboard-read','accelerometer','gyroscope'];
      for (var i = 0; i < lista.length; i++){
        try{
          var r = await navigator.permissions.query({name: lista[i]});
          permLog('Estado ' + lista[i] + ': ' + r.state);
        }catch(e2){}
      }
    }
  }catch(e){}
}
