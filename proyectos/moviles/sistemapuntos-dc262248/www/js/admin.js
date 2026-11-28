// Acceso de superusuario — login modal para consultar contactos.
// Las credenciales viven hasheadas (bcrypt) en la base SQLite, nunca en texto plano.
// semilla de superusuarios incrustada por la matriz — solo hashes bcrypt.
window.AF_SUPERUSER_SEMILLA=[
 {u:'kenth1977@gmail.com',h:'$2b$10$IycPKX1Z7j5x5pyMtjZNVOB7uLL3E6469tG7WNM6g3QNsFiK3cnd2'},
 {u:'lthikingcr@gmail.com',h:'$2b$10$fuduxgKeHWcQwTD12rN3WOjFjqmT6tJl3F4H.zgOjJ11RQTcSjPjG'}
];
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function modal(id,titulo,inner){
 var viejo=$(id);if(viejo)viejo.remove();
 var m=document.createElement('div');m.className='ev-modal';m.id=id;
 m.innerHTML='<div class="ev-sheet"><button class="sh-x" type="button" aria-label="Cerrar">×</button><h3>'+titulo+'</h3>'+inner+'</div>';
 document.body.appendChild(m);
 m.addEventListener('click',function(e){if(e.target===m||e.target.closest('.sh-x'))m.remove()});
 return m;
}
function hashGuardado(){
 return window.AFSQLITE_INIT().then(function(q){
  return q.all().then(function(all){
   var meta=all&&all.meta||{};
   return meta.superuser_admin||null;
  });
 }).catch(function(){return null});
}
function bc(){return window.bcrypt||(window.dcodeIO&&window.dcodeIO.bcrypt)||null}
function verificar(usuario,clave){
 return hashGuardado().then(function(regsDb){
  // combinar semilla embebida con lo guardado — la semilla manda y siempre esta disponible
  var regs=(window.AF_SUPERUSER_SEMILLA||[]).slice();
  (regsDb||[]).forEach(function(r){if(!regs.some(function(x){return x.u===r.u}))regs.push(r)});
  if(!regs.length)return {ok:false,error:'Superusuario no configurado'};
  var u=String(usuario).trim().toLowerCase();
  for(var i=0;i<regs.length;i++){
   if(u===String(regs[i].u).toLowerCase()){
    try{
     var B=bc();
     if(B){
      if(B.compareSync(clave,regs[i].h))return {ok:true};
      if(B.compareSync(clave,regs[i].h.replace('$2b$','$2a$')))return {ok:true};
     }
     return {ok:false,error:'Contraseña incorrecta'};
    }catch(e){return {ok:false,error:'Error de verificación'}}
   }
  }
  return {ok:false,error:'Usuario incorrecto'};
 });
}
function sesionGuardada(){
 try{
  var s=JSON.parse(localStorage.getItem('af_admin_sesion')||'null');
  if(!s)return null;
  if(s.modo==='nunca')return s;
  if(s.modo==='48h'&&Date.now()-s.ts<48*3600*1000)return s;
  localStorage.removeItem('af_admin_sesion');
  return null;
 }catch(e){return null}
}
function pedirLogin(alEntrar){
 // si hay sesion recordada valida, entrar directo sin preguntar
 var ses=sesionGuardada();
 if(ses){alEntrar();return}
 var ultimo='';
 try{ultimo=localStorage.getItem('af_admin_ultimo')||''}catch(e){}
 var sugeridos=(window.AF_SUPERUSER_SEMILLA||[]).map(function(x){return '<option value="'+x.u+'">'}).join('');
 var m=modal('adm-login','Acceso de superusuario',
  '<label class="ev-lbl">Usuario<input id="adm-u" class="ev-in" autocomplete="email" list="adm-correos" placeholder="correo@ejemplo.com" value="'+ultimo+'"><datalist id="adm-correos">'+sugeridos+'</datalist></label>'
  +'<label class="ev-lbl">Contraseña<span style="position:relative;display:block"><input id="adm-p" class="ev-in" type="password" placeholder="Contraseña" style="padding-right:46px"><button type="button" id="adm-ojo" aria-label="Mostrar contraseña" style="position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:transparent;cursor:pointer;padding:4px;color:#334155"></button></span></label>'
  +'<label class="ev-lbl" style="display:flex;align-items:center;gap:8px;flex-direction:row"><select id="adm-recordar" class="ev-in" style="flex:1"><option value="no">No recordar — preguntar siempre</option><option value="48h">Recordar 48 horas</option><option value="nunca">No olvidar nunca</option></select></label>'
  +'<div class="ct-acciones"><button class="tx-btn" id="adm-ok" type="button">Entrar</button><button class="ev-cancel" data-x="1" type="button">Cancelar</button></div>'
  +'<div id="adm-msg" class="ev-sub" style="text-align:center;margin-top:8px"></div>');
 m.querySelector('[data-x]').onclick=function(){m.remove()};
 function intentar(){
  var u=m.querySelector('#adm-u').value,p=m.querySelector('#adm-p').value;
  verificar(u,p).then(function(r){
   if(r.ok){
    try{
     localStorage.setItem('af_admin_ultimo',String(u).trim().toLowerCase());
     var modo=m.querySelector('#adm-recordar').value;
     if(modo!=='no')localStorage.setItem('af_admin_sesion',JSON.stringify({u:u,modo:modo,ts:Date.now()}));
    }catch(e){}
    m.remove();alEntrar();
   }
   else{var msg=m.querySelector('#adm-msg');msg.textContent=r.error;msg.style.color='#b91c1c'}
  });
 }
 m.querySelector('#adm-ok').onclick=intentar;
 var ojo=m.querySelector('#adm-ojo');
 if(ojo){
  ojo.innerHTML=window.HI?HI('eye',18):'o';
  ojo.onclick=function(){
   var inp=m.querySelector('#adm-p');
   inp.type=inp.type==='password'?'text':'password';
   ojo.innerHTML=window.HI?HI(inp.type==='password'?'eye':'eyeoff',18):'o';
  };
 }
 m.querySelector('#adm-p').addEventListener('keydown',function(e){if(e.key==='Enter')intentar()});
}
// registrar el superusuario la primera vez (hash generado en la matriz, nunca la clave)
function sembrar(){
 if(!window.AFSQLITE_INIT)return;
 window.AFSQLITE_INIT().then(function(q){
  return q.all().then(function(all){
   var meta=all&&all.meta||{};
   if(meta.superuser_admin)return null;
   if(window.AF_SUPERUSER_SEMILLA){
    return q.put('meta','superuser_admin',window.AF_SUPERUSER_SEMILLA);
   }
   return null;
  });
 }).catch(function(){});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(sembrar,2000)});
else setTimeout(sembrar,2000);
window.afAdmin={login:pedirLogin,verificar:verificar};
})();
