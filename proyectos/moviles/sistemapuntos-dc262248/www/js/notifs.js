// notifs.js — Notificaciones OTA de la fabrica. Cada app es un mundo aislado:
// solo recoge las notificaciones de SU propio sync server (su puerto, su token).
(function(){
var PORT='19709';
var HOST=(function(){var h=location.hostname;if(h&&h!=='localhost'&&h!=='127.0.0.1')return h;return '192.168.100.129'})();
function afReq(url,opts){
  // Las rutas sync/notifs de esta APK son SQLite embebido: deben pasar por fetch
  // para que sqlitelocal.js las intercepte. CapacitorHttp las sacaría a red y
  // buscaría un servidor inexistente en el puerto 19709.
  opts=opts||{};
  return fetch(url,opts);
}
// registro acumulativo de actualizaciones — se guarda en localStorage y en el sync server
function bitacora(){
  try{return JSON.parse(localStorage.getItem('af_bitacora_actualizaciones')||'[]')}catch(e){return[]}
}
function registrarBitacora(n){
  var ahora=new Date();
  var fecha=ahora.toLocaleDateString('es-CR')+' '+ahora.toLocaleTimeString('es-CR');
  var linea='['+fecha+'] '+(n.titulo||'Actualización')+': '+(n.mensaje||'');
  var b=bitacora();
  b.push(linea);
  try{localStorage.setItem('af_bitacora_actualizaciones',JSON.stringify(b))}catch(e){}
  // respaldo en el sync server — store actualizaciones
  try{
    afReq('http://'+HOST+':'+PORT+'/api/sync/put',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({store:'actualizaciones',id:'act-'+Date.now(),data:{fecha:fecha,titulo:n.titulo||'',mensaje:n.mensaje||''}})});
  }catch(e){}
  console.log('[notifs] actualizacion registrada en bitacora: '+linea.slice(0,80));
  return fecha;
}
window.afBitacoraTXT=function(){
  // devuelve el TXT completo de actualizaciones
  return 'BITÁCORA DE ACTUALIZACIONES\nGenerado: '+new Date().toLocaleString('es-CR')+'\n\n'+bitacora().join('\n');
};
window.afDescargarBitacora=function(){
  var blob=new Blob([afBitacoraTXT()],{type:'text/plain'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='actualizaciones.txt';a.click();
};

function mostrar(n){
  var viejo=document.querySelector('.ntf');if(viejo)viejo.remove();
  var css=document.getElementById('ntfcss');
  if(!css){
    css=document.createElement('style');css.id='ntfcss';
    css.textContent='.ntf{position:fixed;inset:0;background:rgba(var(--page-bg-rgb,199,219,195),.28);backdrop-filter:blur(8px);z-index:99997;display:flex;align-items:center;justify-content:center;padding:14px}.ntf-box{background:var(--page-bg,#c7dbc3);border:0;border-radius:20px;padding:18px;max-width:340px;width:100%;color:#334155;box-shadow:calc(var(--shx) * 3px) calc(var(--shy) * 3px) 8px rgba(var(--neu-dark-rgb),.62),calc(var(--shx) * -2px) calc(var(--shy) * -2px) 6px rgba(var(--neu-light-rgb),.85);animation:ntfin .3s ease}@keyframes ntfin{from{transform:translateY(-18px);opacity:0}to{transform:none;opacity:1}}.ntf-tit{font-size:.9rem;font-weight:800;margin-bottom:5px;color:#111827}.ntf-tit::before{content:"🔔 ";}.ntf-msg{font-size:.8rem;line-height:1.45;white-space:pre-wrap;color:#334155}.ntf-ok{width:100%;margin-top:12px;padding:9px;border:0;border-radius:12px;background:var(--page-bg,#c7dbc3);color:#111827;font-size:.82rem;font-weight:800;cursor:pointer;box-shadow:calc(var(--shx) * 3px) calc(var(--shy) * 3px) 7px var(--neu-dark,#9cbe95),calc(var(--shx) * -2px) calc(var(--shy) * -2px) 5px var(--neu-light,#dde9db)}';
    document.head.appendChild(css);
  }
  var m=document.createElement('div');m.className='ntf';
  m.innerHTML='<div class="ntf-box"><div class="ntf-tit"></div><div class="ntf-msg"></div><button type="button" class="ntf-ok">Entendido</button></div>';
  var fechaAct=registrarBitacora(n);
  m.querySelector('.ntf-tit').textContent='Actualización — '+(n.titulo||'Notificación');
  m.querySelector('.ntf-msg').textContent=(n.mensaje||'')+'\n\nGenerada: '+fechaAct;
  document.body.appendChild(m);
  if(window.afNotifSonido)afNotifSonido();
  function cerrar(){
    m.remove();
    try{afReq('http://'+HOST+':'+PORT+'/api/notifs/leida',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:n.id})});}catch(e){}
    setTimeout(revisar,600);
  }
  m.querySelector('.ntf-ok').onclick=cerrar;
  m.onclick=function(e){if(e.target===m)cerrar()};
}
// Canal de notificación por OTA: la fábrica incluye data/notificacion-ota.json
// en el bundle; aquí se incorpora una sola vez a la tabla SQLite real `notif`.
function importarNotifOta(){
  if(window.AF_PREVIEW)return;
  fetch('data/notificacion-ota.json').then(function(r){
    if(!r.ok)throw new Error('sin notificacion ota');
    return r.json();
  }).then(function(n){
    if(!n||!n.id||!n.mensaje)return;
    if(!window.AFSQLITE_INIT)return;
    window.AFSQLITE_INIT().then(function(q){
      q.all().then(function(all){
        var llave='notif_ota_'+String(n.id);
        if(all.meta&&all.meta[llave])return;
        var ts=Math.floor(Date.now()/1000);
        q.run('INSERT INTO notif(titulo,mensaje,ts,leida) VALUES (?,?,?,0)',[String(n.titulo||'Notificación'),String(n.mensaje||''),ts]).then(function(){
          q.put('meta',llave,{ts:Date.now()}).then(function(){revisar()});
        });
      });
    }).catch(function(){});
  }).catch(function(){});
}
var _primerav=true;
function revisar(){
  if(window.AF_PREVIEW)return;
  if(_primerav){_primerav=false;console.log('[notifs] canal OTA escuchando en '+HOST+':'+PORT+' (cada 3 s)')}
  if(document.querySelector('.ntf'))return;
  afReq('http://'+HOST+':'+PORT+'/api/notifs/pendientes').then(function(r){return r.json()}).then(function(j){
    var ns=(j&&j.notifs)||[];
    if(ns.length)mostrar(ns[0]);
  }).catch(function(e){console.log('[notifs] sin contacto con el sync server ('+HOST+':'+PORT+'): '+(e&&e.message||e))});
}
function base(){return 'http://'+HOST+':'+PORT}
function marcarLeida(id,cb){
  afReq(base()+'/api/notifs/leida',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:id})}).then(function(){if(cb)cb()}).catch(function(){if(cb)cb()});
}
// Buzon visible dentro del perfil: lista pendientes con boton de leida.
window.afBuzon=function(cont){
  if(!cont)return;
  function pintar(){
    fetch(base()+'/api/notifs/pendientes').then(function(r){return r.json()}).then(function(j){
      var ns=(j&&j.notifs)||[];
      var h='<div class="afbz-tit">🔔 Notificaciones'+(ns.length?' ('+ns.length+' sin leer)':'')+'</div>';
      if(!ns.length)h+='<div class="afbz-vacio">Sin notificaciones nuevas — acá van a aparecer los mensajes que la fábrica envíe a esta app.</div>';
      ns.forEach(function(n){
        var f=new Date(n.ts*1000);
        h+='<div class="afbz-item" data-id="'+n.id+'"><div class="afbz-tt">'+String(n.titulo||'Notificación').replace(/[<>&]/g,'')+'</div><div class="afbz-ms">'+String(n.mensaje||'').replace(/[<>&]/g,'')+'</div><div class="afbz-pie"><span>'+f.toLocaleString()+'</span><button type="button" class="afbz-ok" data-id="'+n.id+'">Marcar leída</button></div></div>';
      });
      cont.innerHTML=h;
      cont.querySelectorAll('.afbz-ok').forEach(function(b){
        b.onclick=function(){marcarLeida(parseInt(b.getAttribute('data-id'),10),pintar)};
      });
    }).catch(function(){
      cont.innerHTML='<div class="afbz-tit">🔔 Notificaciones</div><div class="afbz-vacio">Sin conexión con el servidor de esta app — aparecerán cuando haya comunicación.</div>';
    });
  }
  pintar();
  if(!cont._afbzInt)cont._afbzInt=setInterval(pintar,15000);
};
window.afBuzonCss=function(){
  if(document.getElementById('afbzcss'))return;
  var st=document.createElement('style');st.id='afbzcss';
  st.textContent='.afbz-tit{font-size:.86rem;font-weight:800;margin:2px 0 8px;color:#111827}.afbz-vacio{font-size:.78rem;color:#334155;line-height:1.4}.afbz-item{border:0;border-radius:12px;padding:10px 12px;margin:8px 0;background:var(--page-bg,#c7dbc3);box-shadow:inset calc(var(--shx) * 2px) calc(var(--shy) * 2px) 5px var(--neu-dark,#9cbe95),inset calc(var(--shx) * -2px) calc(var(--shy) * -2px) 5px var(--neu-light,#dde9db);color:#334155}.afbz-tt{font-size:.82rem;font-weight:800;color:#111827}.afbz-ms{font-size:.78rem;color:#334155;margin:4px 0 8px;white-space:pre-wrap;line-height:1.4}.afbz-pie{display:flex;justify-content:space-between;align-items:center;font-size:.68rem;color:#475569}.afbz-ok{border:0;background:var(--page-bg,#c7dbc3);color:#111827;border-radius:10px;padding:5px 10px;font-size:.7rem;font-weight:800;cursor:pointer;box-shadow:calc(var(--shx) * 3px) calc(var(--shy) * 3px) 7px var(--neu-dark,#9cbe95),calc(var(--shx) * -2px) calc(var(--shy) * -2px) 5px var(--neu-light,#dde9db)}.afbz-ok:active{box-shadow:inset calc(var(--shx) * 2px) calc(var(--shy) * 2px) 5px var(--neu-dark,#9cbe95),inset calc(var(--shx) * -2px) calc(var(--shy) * -2px) 5px var(--neu-light,#dde9db)}';
  document.head.appendChild(st);
};
if('fetch' in window&&!window.AF_PREVIEW){
  setTimeout(importarNotifOta,1200);
  setTimeout(revisar,4000);
  // backoff: cuando el sync server no existe, las consultas se espacian solas
  // hasta 5 minutos — la consola queda limpia en vez del spam cada 3 segundos
  var _espera=15000;
  function ciclo(){
    var erroresAntes=(window.__afFallosNotif||0);
    revisar();
    setTimeout(function(){
      var erroresAhora=(window.__afFallosNotif||0);
      if(erroresAhora>erroresAntes){_espera=Math.min(300000,_espera*2)}
      else{_espera=15000}
      setTimeout(ciclo,_espera);
    },3000);
  }
  setTimeout(ciclo,15000);
  setInterval(importarNotifOta,60000);
}
})();
