// Autenticacion — generado por AppFactory. Offline, sin CDNs.
// Login/registro con ojos de contrasena, recordar sesion, "olvidé mi contrasena",
// encriptacion bcrypt real (bcryptjs empacado) y tokens de sesion en SQLite.
// Requiere js/bcrypt.min.js cargado antes. Uso: crearAuth(contenedor, opciones)
(function(){
var PORT='19709';
var API='http://localhost:'+PORT+'/api/sync';
var css=document.createElement('style');
css.textContent='.au{max-width:380px;margin:20px auto;padding:22px;border-radius:18px;border:1px solid rgba(120,120,120,.3);background:rgba(127,127,127,.07);display:flex;flex-direction:column;gap:10px}.au h3{margin:0 0 4px;text-align:center}.au input{width:100%;box-sizing:border-box;padding:10px 13px;border-radius:10px;border:1px solid rgba(120,120,120,.35);background:rgba(255,255,255,.06);color:inherit;font-size:.88rem}.au .au-ojo-wrap{position:relative}.au .au-ojo{position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:0;cursor:pointer;font-size:1rem;opacity:.7}.au button.au-btn{background:linear-gradient(135deg,var(--acc1,#6366f1),var(--acc2,#22d3ee));color:#fff;border:0;border-radius:10px;padding:11px;font-size:.9rem;cursor:pointer;font-weight:600}.au .au-links{display:flex;justify-content:space-between;font-size:.72rem}.au .au-links a{color:var(--acc1,#818cf8);cursor:pointer;text-decoration:none}.au .au-msg{font-size:.75rem;text-align:center;min-height:16px}.au .au-rec{display:flex;align-items:center;gap:6px;font-size:.75rem}';
document.head.appendChild(css);
function shaRand(){var a=new Uint8Array(24);crypto.getRandomValues(a);return Array.prototype.map.call(a,function(b){return b.toString(16).padStart(2,'0')}).join('')}
function put(store,id,data){return fetch(API+'/put',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({store:store,id:id,data:data})}).catch(function(){})}
function allDocs(){return fetch(API+'/all').then(function(r){return r.json()}).catch(function(){return{}})}
// semilla de superusuarios + PIN de emergencia (jerarquia: el primero manda)
function shaHex(t){try{return typeof sha256==='function'?sha256(t):''}catch(e){return''}}
function seedSupers(){
  fetch('data/superusuarios.json').then(function(r){return r.json()}).then(function(supers){
    if(!supers||!supers.length)return;
    allDocs().then(function(all){
      var usuarios=all.usuarios||{},ya={};
      Object.keys(usuarios).forEach(function(k){var c=(usuarios[k].correo||'').toLowerCase();if(c)ya[c]=1});
      supers.forEach(function(s){
        var c=(s.correo||'').toLowerCase();
        if(c&&!ya[c])put('usuarios','super-'+c,{nombre:s.nombre,correo:c,pass_sha256:s.pass_sha256,pin_sha256:s.pin_sha256||'',orden:s.orden||0,es_super:true});
      });
    });
  }).catch(function(){});
}
function pinEmergencia(box,msg){
  var m=document.createElement('div');
  m.style.cssText='position:fixed;inset:0;background:var(--page-bg,#c7dbc3);z-index:99996;display:flex;align-items:center;justify-content:center;padding:14px';
  m.innerHTML='<div style="background:rgba(30,41,59,.95);border:1px solid rgba(120,120,120,.4);border-radius:16px;padding:16px;max-width:300px;width:100%;color:#e2e8f0">'+
    '<div style="font-size:.85rem;font-weight:700;margin-bottom:8px">PIN de emergencia</div>'+
    '<div style="font-size:.7rem;color:#94a3b8;margin-bottom:10px">Solo el superusuario principal. Elimina a todos los demás superusuarios.</div>'+
    '<input id="pe-pin" type="password" inputmode="numeric" maxlength="8" placeholder="PIN" style="width:100%;padding:9px;border-radius:10px;border:1px solid rgba(120,120,120,.4);background:rgba(255,255,255,.06);color:#fff;box-sizing:border-box">'+
    '<button id="pe-go" style="width:100%;margin-top:10px;padding:9px;border:0;border-radius:10px;background:linear-gradient(135deg,#e11d48,#fb7185);color:#fff;cursor:pointer">Ejecutar limpieza</button>'+
    '<button id="pe-no" style="width:100%;margin-top:6px;padding:7px;border:0;border-radius:10px;background:transparent;color:#94a3b8;cursor:pointer">Cancelar</button></div>';
  document.body.appendChild(m);
  m.querySelector('#pe-no').onclick=function(){m.remove()};
  m.onclick=function(e){if(e.target===m)m.remove()};
  m.querySelector('#pe-go').onclick=function(){
    var pin=m.querySelector('#pe-pin').value;
    if(!pin)return;
    allDocs().then(function(all){
      var usuarios=all.usuarios||{},principal=null,otros=[];
      Object.keys(usuarios).forEach(function(k){
        var u=usuarios[k];
        if(u.es_super&&(u.orden||0)===0)principal=u;
        else if(u.es_super)otros.push(k);
      });
      if(!principal||!principal.pin_sha256){msg('No hay superusuario principal con PIN','#fb7185');m.remove();return}
      if(shaHex(pin)!==principal.pin_sha256){msg('PIN incorrecto','#fb7185');m.remove();return}
      otros.forEach(function(k){fetch(API+'/del',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({store:'usuarios',id:k})}).catch(function(){})});
      msg('PIN correcto — '+otros.length+' superusuario(s) eliminados. El principal conserva el control.','#34d399');
      console.log('[auth] PIN de emergencia ejecutado — eliminados:',otros);
      m.remove();
    });
  };
}
document.addEventListener('DOMContentLoaded',seedSupers);

// registro inline — crea la cuenta en el store usuarios con bcrypt
function registrar(box,msg,done){
  var n=box.querySelector('#rg-nombre').value.trim();
  var c=box.querySelector('#rg-correo').value.trim().toLowerCase();
  var p1=box.querySelector('#rg-pass').value,p2=box.querySelector('#rg-pass2').value;
  if(!n)return msg('Escribí tu nombre');
  if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(c))return msg('Formato de correo inválido');
  if(p1.length<6)return msg('La contraseña necesita al menos 6 caracteres');
  if(p1!==p2)return msg('Las contraseñas no coinciden');
  msg('Creando cuenta…','#94a3b8');
  allDocs().then(function(all){
    var usuarios=all.usuarios||{},ya=false;
    Object.keys(usuarios).forEach(function(k){if((usuarios[k].correo||'').toLowerCase()===c)ya=true});
    if(ya)return msg('Ese correo ya tiene cuenta — iniciá sesión');
    var hash=window.bcryptHash?bcryptHash(p1):'';
    if(!hash)return msg('Error: bcrypt no cargado');
    put('usuarios','user-'+c,{nombre:n,correo:c,pass_bcrypt:hash,foto:box._foto||'',es_super:false,creado:Date.now()});
    msg('Cuenta creada ✓ — ya podés entrar','#34d399');
    console.log('[auth] cuenta registrada:',c);
    if(done)done(c);
  });
}
function ojosEn(box){
  box.querySelectorAll('.au-ojo').forEach(function(o){
    o.onclick=function(){var inp=o.parentNode.querySelector('input');if(inp)inp.type=inp.type==='password'?'text':'password'};
  });
}
function camposRegistro(){
  return '<input type="text" id="rg-nombre" placeholder="Nombre completo" autocomplete="name">'+
    '<input type="email" id="rg-correo" placeholder="Correo electrónico" autocomplete="username">'+
    '<div class="au-ojo-wrap"><input type="password" id="rg-pass" placeholder="Contraseña (mín. 6)" autocomplete="new-password" style="padding-right:36px"><button type="button" class="au-ojo" tabindex="-1"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg></button></div>'+
    '<div class="au-ojo-wrap"><input type="password" id="rg-pass2" placeholder="Confirmar contraseña" autocomplete="new-password" style="padding-right:36px"><button type="button" class="au-ojo" tabindex="-1"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg></button></div>'+
    '<div id="rg-avatar" style="margin:6px 0"></div>'+
    '<button type="button" class="au-btn" id="rg-crear">Crear cuenta</button>';
}
function camposLogin(){
  return '<input type="email" id="au-correo" placeholder="Correo electrónico" autocomplete="username">'+
    '<div class="au-ojo-wrap"><input type="password" id="au-pass" placeholder="Contraseña" autocomplete="current-password" style="padding-right:36px"><button type="button" class="au-ojo" tabindex="-1"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"/><path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg></button></div>'+
    '<label class="au-rec au-switch"><input type="checkbox" id="au-recordar"><span class="au-track"><span class="au-thumb"></span></span><span>Recordar contraseña</span></label>'+
    '<button type="button" class="au-btn" id="au-entrar">Entrar</button>';
}
// base visual segun sufijo de la variante tabs/flip
var MAPA_BASE={t1:'1',t2:'3',t3:'6',t4:'7',t5:'12',f1:'2',f2:'4',f3:'5',f4:'11',f5:'13'};

window.crearAuth=function(cont,opciones){
  opciones=opciones||{};
  var permitirReg=opciones.registro;
  if(permitirReg==null)permitirReg=!(document.body&&document.body.getAttribute('data-registro')==='0');
  var permitirSupers=!(document.body&&document.body.getAttribute('data-supers')==='0');
  var box=document.createElement('div');box.className='au';
  var variante=opciones.variante||(document.body?document.body.getAttribute('data-login'):'')||'1';
  var modo=String(variante).match(/^([tf])(\d)$/);
  var baseV=modo?(MAPA_BASE[variante]||'1'):variante;
  if(!permitirReg&&modo){variante=baseV;modo=null}
  box.setAttribute('data-v',baseV);
  if(modo&&modo[1]==='t'){
    box.classList.add('au-modo-tabs');
    box.innerHTML='<div class="au-tabs"><button type="button" class="au-tab on" data-tab="login">Iniciar sesión</button><button type="button" class="au-tab" data-tab="registro">Crear cuenta</button></div>'+
      '<div class="au-panel" data-panel="login"><h3>'+(opciones.titulo||'Iniciar sesión')+'</h3>'+camposLogin()+'</div>'+
      '<div class="au-panel d-none" data-panel="registro" style="display:none"><h3>Crear cuenta</h3>'+camposRegistro()+'</div>'+
      '<div class="au-msg" id="au-msg"></div>'+
      '<div class="au-links"><a id="au-olvide">¿Olvidó su contraseña?</a><span></span></div>'+
      '<div class="au-links" style="justify-content:center"><a id="au-pin" style="opacity:.55;font-size:.66rem">PIN de emergencia</a></div>';
  }else if(modo&&modo[1]==='f'){
    box.classList.add('au-modo-flip');
    box.innerHTML='<div class="au-flipin">'+
      '<div class="au-cara au-frente"><h3>'+(opciones.titulo||'Iniciar sesión')+'</h3>'+camposLogin()+
      '<div class="au-msg" id="au-msg"></div>'+
      '<div class="au-links"><a id="au-olvide">¿Olvidó su contraseña?</a><a id="au-girar">Crear cuenta ⟳</a></div>'+
      '<div class="au-links" style="justify-content:center"><a id="au-pin" style="opacity:.55;font-size:.66rem">PIN de emergencia</a></div></div>'+
      '<div class="au-cara au-dorso"><h3>Crear cuenta</h3>'+camposRegistro()+
      '<div class="au-links"><span></span><a id="au-girar2">⟲ Ya tengo cuenta</a></div></div>'+
      '</div>';
  }else{
    box.innerHTML='<h3>'+(opciones.titulo||'Iniciar sesión')+'</h3>'+camposLogin()+
      '<div class="au-msg" id="au-msg"></div>'+
      '<div class="au-links"><a id="au-olvide">¿Olvidó su contraseña?</a><a id="au-registro">Crear cuenta</a></div>'+
      '<div class="au-links" style="justify-content:center"><a id="au-pin" style="opacity:.55;font-size:.66rem">PIN de emergencia</a></div>';
  }
  if(typeof cont==='string')cont=document.querySelector(cont);
  (cont||document.body).appendChild(box);
  if(!permitirReg){
    ['#au-registro','#au-girar','#au-girar2'].forEach(function(q){var x=box.querySelector(q);if(x)x.remove()});
    var tr=box.querySelector('[data-tab="registro"]'),pr=box.querySelector('[data-panel="registro"]');
    if(tr)tr.remove();if(pr)pr.remove();
  }
  if(!permitirSupers){var xp=box.querySelector('#au-pin');if(xp)xp.remove()}
  var msg=function(t,color){var m=box.querySelector('#au-msg');m.textContent=t;m.style.color=color||'#f87171'};
  ojosEn(box);
  var correo=box.querySelector('#au-correo');
  correo.addEventListener('input',function(){correo.value=correo.value.toLowerCase().replace(/\s+/g,'')});
  // recordar: restaura correo+token de sesion
  try{
    var rec=sessionStorage.getItem('au_recordar');
    if(rec){var d=JSON.parse(rec);correo.value=d.c||'';box.querySelector('#au-recordar').checked=true}
  }catch(x){}
  function entrar(){
    var c=correo.value.trim(),p=box.querySelector('#au-pass').value;
    if(!c||!p)return msg('Completá correo y contraseña');
    if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(c))return msg('Formato de correo inválido');
    msg('Verificando…','#94a3b8');
    allDocs().then(function(all){
      var usuarios=all.usuarios||{};
      var found=null;
      Object.keys(usuarios).forEach(function(k){if((usuarios[k].correo||'').toLowerCase()===c)found=usuarios[k]});
      if(!found)return msg('Correo no registrado');
      var hash=found.pass_bcrypt||'';
      var ok=false;
      try{ok=window.dcodeIO&&dcodeIO.bcrypt?dcodeIO.bcrypt.compareSync(p,hash):false}catch(x){}
      if(!ok&&found.pass_sha256&&shaHex(p)===found.pass_sha256)ok=true;
      if(!ok&&found.contrasena)msg('Cuenta sin migrar a bcrypt — re-registrá la contraseña');
      if(!ok)return msg('Contraseña incorrecta');
      // token de sesion — guardado en SQLite y sessionStorage
      var token=shaRand();
      var sesion={correo:c,token:token,creado:Date.now(),tipo:'sesion'};
      put('tokens',token,sesion);
      sessionStorage.setItem('au_token',token);
      sessionStorage.setItem('au_correo',c);
      sessionStorage.setItem('au_foto',found.foto||'');
      sessionStorage.setItem('au_nombre',found.nombre||'');
      if(box.querySelector('#au-recordar').checked)sessionStorage.setItem('au_recordar',JSON.stringify({c:c}));
      else sessionStorage.removeItem('au_recordar');
      msg('Sesión iniciada ✓','#34d399');
      console.log('[auth] sesion iniciada para',c);
      if(opciones.onLogin)opciones.onLogin(sesion);
    });
  }
  box.querySelector('#au-entrar').onclick=entrar;
  box.querySelector('#au-pass').addEventListener('keydown',function(e){if(e.key==='Enter')entrar()});
  box.querySelector('#au-olvide').onclick=function(){
    var c=correo.value.trim();
    if(!c)return msg('Escribí tu correo primero');
    // token de recuperacion — se guarda en SQLite para flujo de reseteo
    var tok=shaRand().slice(0,8).toUpperCase();
    put('tokens','reset-'+tok,{correo:c,tipo:'recuperacion',creado:Date.now(),expira:Date.now()+1800000});
    msg('Código de recuperación generado: '+tok+' — válido 30 min. Un superusuario puede restablecer tu clave.','#fbbf24');
    console.log('[auth] token de recuperacion para',c,':',tok);
  };
  var pinb=box.querySelector('#au-pin');
  if(pinb)pinb.onclick=function(){pinEmergencia(box,msg)};
  var regb=box.querySelector('#au-registro');
  if(regb)regb.onclick=function(){
    if(opciones.onRegistro)opciones.onRegistro();
    else msg('Usá el formulario de registro de usuarios de la app','#94a3b8');
  };
  // pestanas: login / registro
  box.querySelectorAll('.au-tab').forEach(function(tb){
    tb.onclick=function(){
      box.querySelectorAll('.au-tab').forEach(function(x){x.classList.toggle('on',x===tb)});
      box.querySelectorAll('.au-panel').forEach(function(pn){
        pn.style.display=pn.getAttribute('data-panel')===tb.getAttribute('data-tab')?'':'none';
      });
    };
  });
  // tarjeta giratoria
  var flipin=box.querySelector('.au-flipin');
  var g1=box.querySelector('#au-girar'),g2=box.querySelector('#au-girar2');
  if(g1)g1.onclick=function(){if(flipin)flipin.classList.add('giro')};
  if(g2)g2.onclick=function(){if(flipin)flipin.classList.remove('giro')};
  // registro inline — compartido por tabs y flip
  // modulo de imagen con pellizco — parte del registro en TODAS las variantes
  var avc=box.querySelector('#rg-avatar');
  if(avc&&window.afAvatarCampo){
    box._foto='';
    afAvatarCampo(avc,function(data){box._foto=data});
  }
  var rb=box.querySelector('#rg-crear');
  if(rb)rb.onclick=function(){
    registrar(box,msg,function(c){
      var lc=box.querySelector('#au-correo');
      if(lc)lc.value=c;
      box.querySelectorAll('.au-tab').forEach(function(x){x.classList.toggle('on',x.getAttribute('data-tab')==='login')});
      box.querySelectorAll('.au-panel').forEach(function(pn){pn.style.display=pn.getAttribute('data-panel')==='login'?'':'none'});
      if(flipin)flipin.classList.remove('giro');
    });
  };
  return box;
};
// helper bcrypt para el registro: hashear antes de guardar usuarios
window.bcryptHash=function(clave){
  if(window.dcodeIO&&dcodeIO.bcrypt)return dcodeIO.bcrypt.hashSync(clave,10);
  console.error('[auth] bcrypt.min.js no cargado');return '';
};
window.bcryptListo=function(){return !!(window.dcodeIO&&dcodeIO.bcrypt)};
console.log('[auth] modulo listo — bcrypt:',bcryptListo()?'cargado':'falta bcrypt.min.js');
})();
