// perfilpage.js — hoja limpia de perfil creada automáticamente al tocar el
// ícono de perfil. Incluye acceso a consola dentro de la hoja; nada flota fuera.
(function(){
var css=document.createElement('style');
css.textContent=[
'.afpsheet{position:fixed;inset:0;z-index:99960;display:flex;flex-direction:column;background:var(--page-bg,var(--bg,#0b1120));color:var(--text-dark,var(--ink,#e2e8f0));font-family:inherit}',
'.afpsheet-head{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 12px;border-bottom:1px solid var(--border-soft,var(--line,rgba(148,163,184,.22)));background:var(--topbar-bg,var(--card,rgba(255,255,255,.06)));backdrop-filter:blur(12px)}',
'.afpsheet-title{flex:1;text-align:center;font-weight:800;font-size:1rem}',
'.afpsheet-btn{width:38px;height:38px;border-radius:999px;border:1px solid var(--border-soft,var(--line,rgba(148,163,184,.25)));background:var(--surface,var(--card,rgba(255,255,255,.06)));color:inherit;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;flex:none}',
'.afpsheet-body{flex:1;overflow:auto;padding:22px 16px calc(30px + env(safe-area-inset-bottom,0px))}',
'.afpsheet-card{max-width:390px;margin:0 auto;text-align:center}',
'.afpsheet-ava{width:88px;height:88px;border-radius:50%;object-fit:cover;border:3px solid var(--primary-color,var(--acc1,#6366f1));margin:0 auto 10px;display:block}',
'.afpsheet-avaini{width:88px;height:88px;border-radius:50%;margin:0 auto 10px;display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:800;color:#fff;background:linear-gradient(135deg,var(--primary-color,var(--acc1,#6366f1)),var(--accent-strong,var(--acc2,#22d3ee)))}',
'.afpsheet-name{font-size:1.05rem;font-weight:800;margin-top:4px}',
'.afpsheet-mail{font-size:.86rem;color:var(--text-soft,var(--mut,#94a3b8));word-break:break-all;margin-top:3px}',
'.afpsheet-out{margin-top:16px;width:100%;border:0;border-radius:14px;padding:11px 14px;background:linear-gradient(135deg,var(--primary-color,var(--acc1,#6366f1)),var(--accent-strong,var(--acc2,#22d3ee)));color:#fff;font-weight:800;cursor:pointer}',
'.afpsheet .au{margin:0 auto;max-width:390px}'
].join('\n');
document.head.appendChild(css);

function sesion(){
  try{
    var c=sessionStorage.getItem('au_correo'),t=sessionStorage.getItem('au_token');
    if(c&&t)return{correo:c,token:t,foto:sessionStorage.getItem('au_foto')||'',nombre:sessionStorage.getItem('au_nombre')||''};
  }catch(e){}
  return null;
}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function inicial(nombre,correo){
  var t=(nombre||correo||'U').trim();return (t.charAt(0)||'U').toUpperCase();
}
function pintar(sheet){
  var cont=sheet.querySelector('.afpsheet-body');
  var ses=sesion();
  if(ses){
    cont.innerHTML='<div class="afpsheet-card">'+
      (ses.foto?'<img class="afpsheet-ava" src="'+esc(ses.foto)+'" alt="Foto de perfil">':'<div class="afpsheet-avaini">'+esc(inicial(ses.nombre,ses.correo))+'</div>')+
      '<div class="afpsheet-name">'+esc(ses.nombre||ses.correo.split('@')[0])+'</div>'+
      '<div class="afpsheet-mail">'+esc(ses.correo)+'</div>'+
      '<button type="button" class="afpsheet-out">Cerrar sesión</button>'+
      '<div class="afpsheet-auth" style="margin-top:18px;text-align:left"></div></div>';
    cont.querySelector('.afpsheet-out').onclick=function(){
      try{['au_token','au_correo','au_foto','au_nombre'].forEach(function(k){sessionStorage.removeItem(k)})}catch(e){}
      pintar(sheet);
    };
  }else{
    cont.innerHTML='<div class="afpsheet-auth"></div>';
  }
  var authbox=cont.querySelector('.afpsheet-auth');
  if(window.crearAuth&&authbox){
    crearAuth(authbox,{titulo:ses?'Cambiar de cuenta':'Iniciar sesión',onLogin:function(){pintar(sheet)}});
  }
}
function abrir(){
  var viejo=document.querySelector('.afpsheet');
  if(viejo){viejo.remove();return}
  var sheet=document.createElement('section');
  sheet.className='afpsheet';
  sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','Mi perfil');
  sheet.innerHTML='<div class="afpsheet-head">'+
    '<button type="button" class="afpsheet-btn afpsheet-back" title="Volver"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></svg></button>'+
    '<div class="afpsheet-title">Mi perfil</div>'+
    '<button type="button" class="afpsheet-btn afpsheet-console" title="Consola de la aplicación"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg></button>'+
    '</div><div class="afpsheet-body"></div>';
  document.body.appendChild(sheet);
  sheet.querySelector('.afpsheet-back').onclick=function(){sheet.remove()};
  sheet.querySelector('.afpsheet-console').onclick=function(){if(window.devConsole&&devConsole.toggle)devConsole.toggle()};
  pintar(sheet);
}
function disparador(el){
  if(!el)return false;
  var t=el.closest?el.closest('#perfil-top,#perfilbtn,.perfil-top,[data-open="mLogo"],[data-perfil]'):null;
  if(!t)return false;
  abrir();
  return true;
}
document.addEventListener('click',function(e){
  if(disparador(e.target)){
    e.preventDefault();
    e.stopPropagation();
  }
},true);
window.afAbrirPerfil=abrir;
})();
