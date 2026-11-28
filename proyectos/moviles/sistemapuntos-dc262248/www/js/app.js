// ===== Nucleo de la plantilla AppFactory — shell limpio =====
// Tema claro/oscuro, boton Perfil con login/registro+foto, inicio en blanco
// con presentacion, Ajustes dentro del perfil, consola oculta (10 toques).
var $=function(s){return document.querySelector(s)},$$=function(s){return[].slice.call(document.querySelectorAll(s))};
var esc=function(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
var ic=function(n,s){return window.HI?HI(n,s||18):''};

// ---- tema claro/oscuro (simple — el estilo visual lo define data-estilo) ----
function temaActual(){return document.documentElement.getAttribute('data-theme')||'dark'}
function aplicarTema(t){
  document.documentElement.setAttribute('data-theme',t);
  var i=document.querySelector('#themein');
  if(i)i.innerHTML=ic(t==='light'?'sun':'moon',20);
  var pt=document.getElementById('pftema');
  if(pt)pt.innerHTML=ic(t==='light'?'moon':'sun',18)+'<span>Cambiar a modo '+(t==='light'?'oscuro':'claro')+'</span>';
  try{localStorage.setItem('af_theme',t)}catch(e){}
}
(function(){
  var inicial='dark';
  try{inicial=localStorage.getItem('af_theme')||'dark'}catch(e){}
  aplicarTema(inicial);
  var b=document.getElementById('themein');
  if(b)b.onclick=function(){aplicarTema(temaActual()==='light'?'dark':'light')};
})();

// ---- Perfil: login/registro con el modulo auth.js ----
var _authMontado=false;
function perfilSesion(){
  try{
    var c=sessionStorage.getItem('au_correo'),t=sessionStorage.getItem('au_token');
    if(c&&t)return{correo:c,token:t,foto:sessionStorage.getItem('au_foto')||'',nombre:sessionStorage.getItem('au_nombre')||''};
  }catch(e){}
  return null;
}
function accesoCuenta(){
  try{return localStorage.getItem('af_auth_enabled')==='1'}catch(e){return false}
}
function pintarPerfil(){
  var box=document.getElementById('perfilbox');
  if(!box)return;
  var ses=perfilSesion(),acceso=accesoCuenta();
  var lbl=document.getElementById('perfillbl');
  var btn=document.getElementById('perfilbtn');
  if(ses){
    if(lbl)lbl.textContent=ses.nombre||ses.correo.split('@')[0];
    // foto de perfil en el boton de inicio — visible al estar logueado
    if(btn){
      var icv=btn.querySelector('span.s,span:not(#perfillbl)');
      var imgHtml=ses.foto?'<img src="'+ses.foto+'" alt="">':ic('user',24);
      btn.innerHTML=imgHtml+'<span id="perfillbl">'+esc(ses.nombre||ses.correo.split('@')[0])+'</span>';
    }
    box.innerHTML='<div class="pf-card">'+
      (ses.foto?'<img src="'+ses.foto+'" style="width:84px;height:84px;border-radius:50%;object-fit:cover;border:3px solid var(--acc1)">':'<div class="pf-ava">'+ic('user',52)+'</div>')+
      (ses.nombre?'<div style="font-weight:700;font-size:1rem;margin-top:8px">'+esc(ses.nombre)+'</div>':'')+
      '<div class="pf-correo">'+esc(ses.correo)+'</div>'+
      '<div class="mut" style="font-size:.75rem;margin:6px 0 14px">Sesión activa — token guardado en SQLite</div>'+
      '<button class="btn-pill" id="pfsalir" type="button" style="width:100%;justify-content:center">'+ic('out',17)+'<span>Cerrar sesión</span></button>'+
      '</div>'+(acceso?'<div id="pfauth"></div>':'');
    document.getElementById('pfsalir').onclick=function(){
      try{
        sessionStorage.removeItem('au_token');
        sessionStorage.removeItem('au_correo');
        sessionStorage.removeItem('au_foto');
        sessionStorage.removeItem('au_nombre');
      }catch(e){}
      pintarPerfil();
    };
  }else{
    if(lbl)lbl.textContent='Perfil';
    box.innerHTML=acceso?'<div id="pfauth"></div>':'<div class="pf-card" id="pf-personal" tabindex="-1"><div class="pf-ava">'+ic('user',52)+'</div><div style="font-weight:800;margin-top:8px">Aplicación personal</div><div class="mut" style="font-size:.75rem;margin-top:6px">El acceso con cuenta está desactivado en Ajustes.</div></div>';
  }
  if(!ses&&!acceso)setTimeout(function(){var p=document.getElementById('pf-personal');if(p){p.scrollIntoView({behavior:'smooth',block:'center'});if(p.focus)p.focus({preventScroll:true})}},90);
  var authBox=document.getElementById('pfauth');
  if(acceso&&authBox&&window.crearAuth&&!authBox.dataset.montado){
    authBox.dataset.montado='1';
    crearAuth('#pfauth',{
      titulo:ses?'Cambiar de cuenta':'Iniciar sesión',
      onLogin:function(){_authMontado=false;pintarPerfil()},
      onRegistro:function(){
        var uf=document.querySelector('.usuarios-sec, #pg-home [id*="usuario"]');
        if(uf){pgHome();uf.scrollIntoView({behavior:'smooth'})}
      }
    });
  }
}
// ---- Ajustes: interfaz, OTA y notificaciones dentro del perfil ----
function pintarOta(){
  var el=document.getElementById('pfota');
  if(!el)return;
  var b=window.AF_BUILD||window.TRIBAL_BUILD||'?';
  var st=window.TRIBAL_OTA||window.AF_OTA||'';
  if(st&&typeof st==='object')st=st.ts||'';
  el.style.cursor='pointer';
  el.innerHTML='<div style="font-size:.78rem;line-height:1.9">'+
    '<div><span class="mut">Paquete instalado:</span> <strong>build '+esc(String(b))+'</strong></div>'+
    (st?'<div><span class="mut">Ultima actualizacion OTA:</span> <strong>'+esc(String(st))+'</strong></div>':'<div class="mut">Sin actualizaciones OTA aplicadas todavia.</div>')+
    '<button id="pfota-act" type="button" style="width:100%;margin-top:10px;padding:12px;border:0;border-radius:14px;background:var(--page-bg,#c7dbc3);color:#111827;font-weight:800;cursor:pointer;box-shadow:calc(var(--shx,3) * 3px) calc(var(--shy,3) * 3px) 9px var(--neu-dark,#9cbe95),calc(var(--shx,3) * -2px) calc(var(--shy,3) * -2px) 7px var(--neu-light,#dde9db)">Actualizar ahora</button>'+
    '<div id="pfota-barra" style="display:block;margin-top:8px;height:10px;border-radius:8px;background:rgba(0,0,0,.08);overflow:hidden;box-shadow:inset 2px 2px 5px var(--neu-dark,#9cbe95)"><div id="pfota-prog" style="height:100%;width:0%;background:linear-gradient(90deg,#4e9a51,#6aa057);transition:width .3s"></div></div>'+
    '<div id="pfota-msg" class="mut" style="font-size:.72rem;margin-top:5px;text-align:center">Toca este card para forzar la actualizacion.</div>'+
    '</div>';
  el.onclick=function(){
    var msg=document.getElementById('pfota-msg');
    if(msg)msg.textContent='Buscando actualizaciones...';
    if(window.afOtaForzar)window.afOtaForzar(function(txt){if(msg)msg.textContent=txt});
  };
}
function pintarBuzon(){
  if(window.afBuzonCss)window.afBuzonCss();
  if(window.afBuzon)window.afBuzon(document.getElementById('pfnotifs'));
}
var ajbtn=document.getElementById('pfajustesbtn');
if(ajbtn)ajbtn.onclick=function(){
  var aj=document.getElementById('pfajustes');
  var abrir=aj.style.display==='none';
  aj.style.display=abrir?'':'none';
  if(abrir){pintarOta();pintarBuzon();aplicarTema(temaActual());setTimeout(function(){var ota=document.getElementById('pfota');if(ota&&ota.focus)ota.focus({preventScroll:true})},160)}
};
function confirmarAccesoCuenta(sw){
  var viejo=document.querySelector('.auth-confirm');if(viejo)viejo.remove();
  var m=document.createElement('div');
  m.className='ev-modal auth-confirm';
  m.innerHTML='<div class="ev-sheet"><h3>Activar acceso con cuenta</h3><div class="ev-sub" style="text-align:center;font-size:.84rem;line-height:1.55">Vas a activar una cuenta para múltiples usuarios. En este momento la aplicación trabaja únicamente de manera personal, por ser una cuenta gratuita personal.</div><div class="ev-acciones"><button class="tx-btn auth-si" type="button">Activar acceso</button><button class="ev-cancel" type="button">Cancelar</button></div></div>';
  document.body.appendChild(m);
  function cerrar(){m.remove();sw.checked=accesoCuenta()}
  m.querySelector('.ev-cancel').onclick=cerrar;
  m.querySelector('.auth-si').onclick=function(){
    try{localStorage.setItem('af_auth_enabled','1')}catch(e){}
    sw.checked=true;m.remove();pintarPerfil();
  };
  m.addEventListener('click',function(e){if(e.target===m)cerrar()});
}
var authsw=document.getElementById('auth-enabled');
if(authsw){
  authsw.checked=accesoCuenta();
  authsw.onchange=function(){
    if(authsw.checked){
      authsw.checked=false;
      confirmarAccesoCuenta(authsw);return;
    }
    try{localStorage.setItem('af_auth_enabled','0')}catch(e){}
    pintarPerfil();
  };
}
var pft=document.getElementById('pftema');
if(pft)pft.onclick=function(){aplicarTema(temaActual()==='light'?'dark':'light')};

// ---- consola: solo dentro del perfil, nunca flotando sobre la app ----
var pftit=document.getElementById('pftitulo');
if(pftit)pftit.addEventListener('click',function(){
  if(window.devConsole&&devConsole.toque)devConsole.toque();
});
var pfcon=document.getElementById('pfconsolebtn');
if(pfcon)pfcon.onclick=function(){
  if(window.devConsole&&devConsole.toggle)devConsole.toggle();
};

var pb=document.getElementById('perfilbtn');
if(pb)pb.onclick=function(){pintarPerfil();pgShow('pg-perfil')};
var pback=document.getElementById('perfilback');
if(pback)pback.onclick=function(){pgBack()};

// ---- sello de version ----
(function(){
  var v=document.getElementById('ver-tag');
  if(v&&window.AF_BUILD)v.textContent='build '+window.AF_BUILD;
})();
// heroicons.js carga despues que app.js — re-pintar iconos cuando este listo
setTimeout(function(){aplicarTema(temaActual());if(window.hiReemplazar)hiReemplazar()},350);
console.log('[app] shell AppFactory listo');
