// Perfil de persona como PAGINA propia — buscar por cedula, ver/editar todos
// los campos, consultar puntos, enviar puntos, carnet. Se renderiza en #pg-consulta.
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pagina(){return $('pg-consulta')}
function mostrar(){if(window.pgShow)pgShow('pg-consulta')}
function campo(id,etiqueta,valor,tipo){
 return '<label class="ev-lbl">'+etiqueta+'<input id="'+id+'" class="ev-in" type="'+(tipo||'text')+'" value="'+esc(valor)+'"></label>';
}
function cabecera(titulo){
 var flecha=window.HI?HI('back',22):'<i class="bi bi-arrow-left"></i>';
 return '<div class="shell-head"><button class="btn-round-neu" type="button" aria-label="Volver" title="Volver" onclick="if(window.pgHome)pgHome()">'+flecha+'</button><h1 class="brand" style="font-size:1rem;color:#334155;font-weight:700;user-select:none;cursor:default">'+titulo+'</h1><span style="width:46px"></span></div>';
}
function buscador(){
 var pg=pagina();if(!pg)return;
 pg.innerHTML=cabecera('Consultar puntos')
  +'<div style="max-width:420px;margin:18px auto 0;padding:0 14px">'
  +'<label class="ev-lbl">Cédula de la persona<input id="pf-ced" class="ev-in" inputmode="numeric" placeholder="Solo números" style="margin-bottom:18px"></label>'
  +'<button class="tx-btn" id="pf-buscar" type="button" style="width:100%;margin-top:14px">Ver perfil</button>'
  +'<button class="tx-btn" id="pf-contactos" type="button" style="width:100%;margin-top:16px">Consultar contactos</button>'
  +'<div id="pf-error" class="ev-sub" style="text-align:center;margin-top:10px"></div>'
  +'</div>';
 mostrar();
 var inp=$('pf-ced');
 inp.addEventListener('input',function(){inp.value=inp.value.replace(/\D/g,'')});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter')$('pf-buscar').click()});
 $('pf-buscar').onclick=function(){
  var c=inp.value.replace(/\D/g,'');
  if(!c)return;
  abrir(c);
 };
 $('pf-contactos').onclick=function(){
  if(window.afAdmin)window.afAdmin.login(function(){contactos()});
 };
}
function contactos(){
 var pg=pagina();if(!pg)return;
 pg.innerHTML=cabecera('Contactos registrados')
  +'<div style="max-width:430px;margin:0 auto;padding:0 14px 30px">'
  +'<input id="ct-buscar" class="ev-in" placeholder="Buscar por nombre o cédula" style="width:100%;margin-bottom:14px">'
  +'<div id="ct-cuerpo">Cargando…</div></div>';
 mostrar();
 function pintar(filtro){
  window.afPuntos.lista().then(function(ps){
   var f=(filtro||'').toLowerCase();
   var filas=ps.filter(function(x){
    return !f||x.nombre_completo.toLowerCase().indexOf(f)>=0||String(x.cedula).indexOf(f)>=0;
   }).map(function(x){
    return '<div class="ptj-mov" data-ced="'+esc(x.cedula)+'" style="cursor:pointer"><span>'+esc(x.nombre_completo)+'<br><small style="color:#7a8a6f">'+esc(x.cedula)+'</small></span><b class="ptj-pos">'+x.puntos+' pts</b></div>';
   }).join('');
   $('ct-cuerpo').innerHTML=filas||'<div class="ev-sub" style="text-align:center">Sin resultados</div>';
   document.querySelectorAll('#ct-cuerpo .ptj-mov[data-ced]').forEach(function(f){
    f.onclick=function(){abrir(f.getAttribute('data-ced'))};
   });
  });
 }
 pintar('');
 $('ct-buscar').addEventListener('input',function(e){pintar(e.target.value)});
}
function abrir(cedula){
 window.afPuntos.infoHiker(cedula).then(function(h){
  var pg=pagina();if(!pg)return;
  if(!h){
   pg.innerHTML=cabecera('Perfil')+'<div class="ev-sub" style="text-align:center;margin-top:30px">La cédula '+esc(cedula)+' no está registrada</div>';
   return;
  }
  Promise.all([window.afPuntos.total(h.cedula),window.afPuntos.nivel(h.cedula),window.afPuntos.historial(h.cedula,15)]).then(function(r){
   var t=r[0],niv=r[1],hist=r[2];
   pg.innerHTML=cabecera('Información del contacto')
    +'<div style="max-width:430px;margin:0 auto;padding:0 14px 30px">'
    +'<div class="ptj-saldo" style="margin-bottom:12px"><div class="ptj-saldo-nombre">'+esc(h.nombre_completo)+'</div>'
    +'<div class="ptj-saldo-num">'+t+'</div><div class="ptj-saldo-label">puntos — '+esc(niv.label)+' ('+niv.participaciones+' participaciones)</div></div>'
    +'<div class="ct-acciones" style="margin-bottom:12px;gap:8px"><button class="tx-btn" id="pf-enviar" type="button">Enviar puntos</button><button class="tx-btn" id="pf-carnet" type="button">Ver carnet</button></div>'
    +campo('pf-nombre','Nombre completo',h.nombre_completo)
    +campo('pf-pas','Pasaporte',h.pasaporte)
    +campo('pf-tel','Teléfono',h.telefono)
    +campo('pf-nac','Fecha de nacimiento',h.fecha_nacimiento,'date')
    +campo('pf-sangre','Tipo de sangre',h.tipo_sangre)
    +campo('pf-alergias','Alergias',h.alergias)
    +campo('pf-enf','Enfermedades crónicas',h.enfermedades)
    +campo('pf-ceme','Contacto de emergencia',h.contacto_emergencia)
    +campo('pf-teme','Tel. emergencia',h.tel_emergencia)
    +campo('pf-estado','Estado',h.estado||'Activo')
    +'<button class="tx-btn" id="pf-guardar" type="button" style="width:100%;margin-top:14px">Guardar cambios</button>'
    +'<div id="pf-msg" class="ev-sub" style="text-align:center;margin-top:6px"></div>'
    +'<div class="ptj-hist-tit" style="margin-top:16px">Últimos movimientos</div>'
    +hist.map(function(x){
      return '<div class="ptj-mov"><span>'+esc(x.detalle||x.tipo)+'<br><small style="color:#7a8a6f">'+esc((x.created_at||'').slice(0,10))+'</small></span><b class="'+(x.points>=0?'ptj-pos':'ptj-neg')+'">'+(x.points>=0?'+':'')+x.points+'</b></div>';
     }).join('')
    +'</div>';
   mostrar();
   window.scrollTo(0,0);
   $('pf-carnet').onclick=function(){if(window.afCarnet){h._puntos=t;window.afCarnet.abrir(h)}};
   $('pf-guardar').onclick=function(){
    window.afPuntos.actualizar(h.cedula,{
     nombre_completo:$('pf-nombre').value.trim(),
     pasaporte:$('pf-pas').value.trim(),
     telefono:$('pf-tel').value.replace(/\D/g,''),
     fecha_nacimiento:$('pf-nac').value,
     tipo_sangre:$('pf-sangre').value.trim(),
     alergias:$('pf-alergias').value.trim(),
     enfermedades:$('pf-enf').value.trim(),
     contacto_emergencia:$('pf-ceme').value.trim(),
     tel_emergencia:$('pf-teme').value.replace(/\D/g,''),
     estado:$('pf-estado').value.trim()
    }).then(function(r2){
     var msg=$('pf-msg');
     msg.textContent=r2.ok?'Cambios guardados':'No se pudo guardar';
     msg.style.color=r2.ok?'#166534':'#b91c1c';
    });
   };
   $('pf-enviar').onclick=function(){
    var viejo=$('pf-env');if(viejo)viejo.remove();
    var me=document.createElement('div');me.className='ev-modal';me.id='pf-env';
    me.innerHTML='<div class="ev-sheet"><h3>Enviar puntos a '+esc(h.nombre_completo)+'</h3>'
     +'<label class="ev-lbl">Puntos (negativo para restar)<input id="pf-monto" class="ev-in" inputmode="numeric" placeholder="Ej: 500"></label>'
     +'<label class="ev-lbl">Motivo<input id="pf-motivo" class="ev-in" placeholder="Ej: premio caminata"></label>'
     +'<div class="ct-acciones"><button class="tx-btn" id="pf-env-ok" type="button">Enviar</button><button class="ev-cancel" id="pf-env-no" type="button">Cancelar</button></div>'
     +'<div id="pf-env-msg" class="ev-sub" style="text-align:center;margin-top:6px"></div></div>';
    document.body.appendChild(me);
    me.addEventListener('click',function(e){if(e.target===me)me.remove()});
    me.querySelector('#pf-env-no').onclick=function(){me.remove()};
    me.querySelector('#pf-env-ok').onclick=function(){
     var monto=parseInt(me.querySelector('#pf-monto').value,10);
     window.afPuntos.enviar(h.cedula,monto,me.querySelector('#pf-motivo').value.trim(),'operador').then(function(r3){
      var msg=me.querySelector('#pf-env-msg');
      if(r3.ok){msg.textContent='Enviado — nuevo total: '+r3.total;msg.style.color='#166534';setTimeout(function(){me.remove();abrir(h.cedula)},1400)}
      else{msg.textContent=r3.error||'Error';msg.style.color='#b91c1c'}
     });
    };
   };
  });
 });
}
window.afPerfil={abrir:abrir,buscador:buscador,contactos:contactos};
})();
