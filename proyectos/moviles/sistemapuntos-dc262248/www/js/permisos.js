// Permisos — solicita todos los permisos del dispositivo disponibles.
async function solicitarPermisos(){
  try{ if('Notification' in window) await Notification.requestPermission(); }catch(e){}
  try{ if(navigator.geolocation) navigator.geolocation.getCurrentPosition(function(){},function(){},{timeout:8000}); }catch(e){}
  try{
    if(navigator.mediaDevices && navigator.mediaDevices.getUserMedia){
      var s = await navigator.mediaDevices.getUserMedia({video:true,audio:true});
      s.getTracks().forEach(function(t){t.stop()});
    }
  }catch(e){}
  try{ if(navigator.storage && navigator.storage.persist) await navigator.storage.persist(); }catch(e){}
  try{
    if(navigator.permissions && navigator.permissions.query){
      var lista=['geolocation','notifications','camera','microphone','clipboard-read','accelerometer','gyroscope'];
      for(var i=0;i<lista.length;i++){ try{ await navigator.permissions.query({name:lista[i]}); }catch(e2){} }
    }
  }catch(e){}
}
// la solicitud automatica corre UNA sola vez por instalacion — jamas en cada apertura
window.addEventListener('load',function(){
  try{
    if(localStorage.getItem('af_permisos_pedidos'))return;
    localStorage.setItem('af_permisos_pedidos','1');
  }catch(e){}
  setTimeout(solicitarPermisos, 800);
});
