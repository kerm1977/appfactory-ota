// Ventana principal: Acumulación de puntos de la tribu Los Libres.
// Botón escanear, registro de caminantes, consulta de puntos y estado de cuenta.
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function pintarHome(){
 var home=$('pg-home');if(!home)return;
 if($('ptj-panel'))return;
 var viejo=home.querySelector('#ver-tag');
 var panel=document.createElement('div');
 panel.id='ptj-panel';panel.className='ptj-panel';
 panel.innerHTML='<div class="ptj-hero">'
  +'<div class="ptj-corona">LA TRIBU DE LOS LIBRES</div>'
  +'<h1 class="ptj-titulo">Acumulación de Puntos</h1>'
  +'<div class="ptj-sub">Escaneá códigos QR, sumá puntos y consultá tu estado de cuenta</div>'
  +'<button class="ptj-scan" id="ptj-btn-scan" type="button"><span class="ptj-scan-ico">▦</span> Escanear código</button>'
  +'<div class="ptj-fila">'
  +'<button class="ptj-btn" id="ptj-btn-registro" type="button">Registrar caminante</button>'
  +'<button class="ptj-btn" id="ptj-btn-consulta" type="button">Consultar caminatas</button>'
  +'</div>'
  +'<div class="ptj-fila">'
  +'<button class="ptj-btn" id="ptj-btn-lista" type="button">Lista de personas</button>'
  +'</div>'
  +'<button class="ptj-wa" id="ptj-btn-estado" type="button">Estado de cuenta por WhatsApp</button>'
  +'</div>';
 home.insertBefore(panel,viejo);
 $('ptj-btn-scan').onclick=function(){if(window.afEscaner&&window.afEscaner.abrirSesion)window.afEscaner.abrirSesion();else if(window.afEscaner)window.afEscaner.abrir()};
 $('ptj-btn-registro').onclick=abrirRegistro;
 $('ptj-btn-consulta').onclick=abrirCaminatas;
 $('ptj-btn-estado').onclick=abrirEstado;
 $('ptj-btn-lista').onclick=function(){if(window.afAdmin&&window.afPerfil&&afPerfil.contactos)window.afAdmin.login(function(){afPerfil.contactos()})};
}
function modal(id,titulo,inner){
 var viejo=$(id);if(viejo)viejo.remove();
 var m=document.createElement('div');m.className='ev-modal';m.id=id;
 m.innerHTML='<div class="ev-sheet"><button class="sh-x" type="button" aria-label="Cerrar">×</button><h3>'+titulo+'</h3>'+inner+'</div>';
 document.body.appendChild(m);
 m.addEventListener('click',function(e){if(e.target===m||e.target.closest('.sh-x'))m.remove()});
 return m;
}
function abrirRegistro(){
 var m=modal('ptj-reg','Registrar caminante',
  '<label class="ev-lbl">Cédula *<input id="ptj-cedula" class="ev-in" inputmode="numeric" placeholder="Solo números"></label>'
  +'<label class="ev-lbl">Nombre completo *<input id="ptj-nombre" class="ev-in" placeholder="Nombre y apellidos"></label>'
  +'<label class="ev-lbl">Pasaporte<input id="ptj-pas" class="ev-in" placeholder="Opcional"></label>'
  +'<label class="ev-lbl">Teléfono<input id="ptj-tel" class="ev-in" inputmode="numeric" placeholder="8888-1234"></label>'
  +'<label class="ev-lbl">Fecha de nacimiento<input id="ptj-nac" class="ev-in" type="date"></label>'
  +'<label class="ev-lbl">Tipo de sangre<input id="ptj-sangre" class="ev-in" placeholder="O+, A-, …"></label>'
  +'<label class="ev-lbl">Alergias<input id="ptj-alergias" class="ev-in" placeholder="Ninguna / detalle"></label>'
  +'<label class="ev-lbl">Enfermedades crónicas<input id="ptj-enf" class="ev-in" placeholder="Ninguna / detalle"></label>'
  +'<label class="ev-lbl">Contacto de emergencia<input id="ptj-ceme" class="ev-in" placeholder="Nombre del contacto"></label>'
  +'<label class="ev-lbl">Tel. emergencia<input id="ptj-teme" class="ev-in" inputmode="numeric" placeholder="8888-1234"></label>'
  +'<div class="ct-acciones"><button class="tx-btn" id="ptj-reg-ok" type="button">Registrar</button><button class="ev-cancel" data-x="1" type="button">Cancelar</button></div>'
  +'<div id="ptj-reg-msg" class="ev-sub" style="text-align:center;margin-top:8px"></div>');
 m.querySelector('[data-x]').onclick=function(){m.remove()};
 var ced=m.querySelector('#ptj-cedula');
 ced.addEventListener('input',function(){ced.value=ced.value.replace(/\D/g,'')});
 m.querySelector('#ptj-reg-ok').onclick=function(){
  var datos={cedula:ced.value,nombre_completo:m.querySelector('#ptj-nombre').value.trim(),pasaporte:m.querySelector('#ptj-pas').value.trim(),telefono:m.querySelector('#ptj-tel').value.replace(/\D/g,''),fecha_nacimiento:m.querySelector('#ptj-nac').value,tipo_sangre:m.querySelector('#ptj-sangre').value.trim(),alergias:m.querySelector('#ptj-alergias').value.trim(),enfermedades:m.querySelector('#ptj-enf').value.trim(),contacto_emergencia:m.querySelector('#ptj-ceme').value.trim(),tel_emergencia:m.querySelector('#ptj-teme').value.replace(/\D/g,'')};
  window.afPuntos.registrar(datos,'operador').then(function(r){
   var msg=m.querySelector('#ptj-reg-msg');
   if(r.ok){msg.textContent='Registrado — bono de bienvenida aplicado';msg.style.color='#166534';setTimeout(function(){m.remove()},1800)}
   else{msg.textContent=r.error||'No se pudo registrar';msg.style.color='#b91c1c'}
  });
 };
}

function abrirLista(){
 var m=modal('ptj-lis','Personas registradas',
  '<input id="ptj-buscar" class="ev-in" placeholder="Buscar por nombre o cédula" style="width:100%;margin-bottom:8px">'
  +'<div id="ptj-lis-cuerpo" style="max-height:55vh;overflow:auto">Cargando…</div>');
 function pintar(filtro){
  window.afPuntos.lista().then(function(ps){
   var f=(filtro||'').toLowerCase();
   var filas=ps.filter(function(p){
    return !f||p.nombre_completo.toLowerCase().indexOf(f)>=0||String(p.cedula).indexOf(f)>=0;
   }).map(function(p){
    return '<div class="ptj-mov" data-ced="'+esc(p.cedula)+'" style="cursor:pointer"><span>'+esc(p.nombre_completo)+'<br><small style="color:#7a8a6f">'+esc(p.cedula)+'</small></span><b class="ptj-pos">'+p.puntos+' pts</b></div>';
   }).join('');
   m.querySelector('#ptj-lis-cuerpo').innerHTML=filas||'<div class="ev-sub" style="text-align:center">Sin resultados</div>';
   m.querySelectorAll('#ptj-lis-cuerpo .ptj-mov[data-ced]').forEach(function(f){
    f.onclick=function(){m.remove();if(window.afPerfil)window.afPerfil.abrir(f.getAttribute('data-ced'))};
   });
  });
 }
 pintar('');
 m.querySelector('#ptj-buscar').addEventListener('input',function(e){pintar(e.target.value)});
}

function abrirCaminatas(){
 var m=modal('ptj-cams','Caminatas y eventos','<div id="ptj-cams-cuerpo" style="max-height:55vh;overflow:auto">Cargando...</div>');
 window.afPuntos.con(function(q){
  return Promise.all([
   q.query('SELECT id,nombre,puntos,activo FROM events ORDER BY id DESC'),
   q.query('SELECT id,nombre,puntos,activo FROM puntos_evento ORDER BY id DESC')
  ]).then(function(r){
   var filas=[];
   r[0].forEach(function(e){filas.push('<div class="ptj-mov"><span>'+esc(e.nombre)+'<br><small style="color:#7a8a6f">caminata #'+e.id+'</small></span><b class="ptj-pos">'+e.puntos+' pts</b></div>')});
   r[1].forEach(function(e){filas.push('<div class="ptj-mov"><span>'+esc(e.nombre)+'<br><small style="color:#7a8a6f">evento #'+e.id+'</small></span><b class="ptj-pos">'+e.puntos+' pts</b></div>')});
   m.querySelector('#ptj-cams-cuerpo').innerHTML=filas.join('')||'<div class="ev-sub" style="text-align:center">Todavia no hay caminatas ni eventos registrados</div>';
  });
 });
}
function abrirConsulta(){
 var m=modal('ptj-cons','Consultar puntos',
  '<label class="ev-lbl">Cédula<input id="ptj-cced" class="ev-in" inputmode="numeric" placeholder="Solo números"></label>'
  +'<div class="ct-acciones"><button class="tx-btn" id="ptj-cons-ok" type="button">Consultar</button><button class="tx-btn" id="ptj-cons-qr" type="button">Escanear tarjeta</button></div>'
  +'<div id="ptj-cons-out" style="margin-top:12px"></div>');
 var ced=m.querySelector('#ptj-cced');
 ced.addEventListener('input',function(){ced.value=ced.value.replace(/\D/g,'')});
 function consultar(c){
  window.afPuntos.infoHiker(c).then(function(h){
   var out=m.querySelector('#ptj-cons-out');
   if(!h){out.innerHTML='<div class="ev-sub" style="color:#b91c1c;text-align:center">La cédula '+esc(c)+' no está registrada</div>';return}
   Promise.all([window.afPuntos.total(c),window.afPuntos.historial(c,30),window.afPuntos.nivel(c)]).then(function(r){
    var filas=r[1].map(function(mov){
     var signo=mov.points>0?'+':'';
     return '<div class="ptj-mov"><span>'+esc(mov.detalle||mov.tipo)+'</span><b class="'+(mov.points>=0?'ptj-pos':'ptj-neg')+'">'+signo+mov.points+'</b></div>';
    }).join('');
    out.innerHTML='<div class="ptj-saldo"><div class="ptj-saldo-nombre">'+esc(h.nombre_completo)+'</div>'
     +'<div class="ptj-saldo-num">'+r[0]+'</div><div class="ptj-saldo-label">puntos acumulados · '+esc(r[2].label)+'</div></div>'
     +'<div class="ptj-hist"><div class="ptj-hist-tit">Últimos movimientos</div>'+(filas||'<div class="ev-sub">Sin movimientos todavía</div>')+'</div>';
   });
  });
 }
 m.querySelector('#ptj-cons-ok').onclick=function(){var c=ced.value.replace(/\D/g,'');if(c)consultar(c)};
 m.querySelector('#ptj-cons-qr').onclick=function(){m.remove();window.afEscaner.abrir('persona',function(c){abrirConsulta();setTimeout(function(){consultar(c)},300)})};
}
function abrirEstado(){
 var m=modal('ptj-est','Estado de cuenta por WhatsApp',
  '<label class="ev-lbl">Cédula<input id="ptj-eced" class="ev-in" inputmode="numeric" placeholder="Solo números"></label>'
  +'<div class="ct-acciones"><button class="tx-btn" id="ptj-est-ok" type="button">Generar estado</button></div>'
  +'<div id="ptj-est-out" style="margin-top:12px"></div>');
 var ced=m.querySelector('#ptj-eced');
 ced.addEventListener('input',function(){ced.value=ced.value.replace(/\D/g,'')});
 m.querySelector('#ptj-est-ok').onclick=function(){
  var c=ced.value.replace(/\D/g,'');if(!c)return;
  window.afPuntos.infoHiker(c).then(function(h){
   if(!h)return;
   Promise.all([window.afPuntos.total(c),window.afPuntos.historial(c,10)]).then(function(r){
    var ganados=0,usados=0;
    // calcular ganados/usados del historial completo
    window.afPuntos.con(function(q){
     return q.query('SELECT COALESCE(SUM(CASE WHEN points>0 THEN points ELSE 0 END),0) g,COALESCE(SUM(CASE WHEN points<0 THEN points ELSE 0 END),0) u FROM hiker_points WHERE cedula=?',[c]).then(function(tot){
      var g=tot[0].g,u=Math.abs(tot[0].u);
      var movs=r[1].map(function(mov){return (mov.points>=0?'+':'')+mov.points+' — '+mov.detalle}).join('\n');
      var texto='ESTADO DE CUENTA — LA TRIBU DE LOS LIBRES\n\n'+h.nombre_completo+'\nCédula: '+c+'\n\nPuntos ganados: '+g+'\nPuntos usados: '+usados+'\nSALDO: '+r[0]+' puntos\n\nÚltimos movimientos:\n'+movs;
      var out=m.querySelector('#ptj-est-out');
      out.innerHTML='<div class="ct-acciones"><a class="tx-btn" href="https://wa.me/?text='+encodeURIComponent(texto)+'" target="_blank" rel="noopener">Abrir en WhatsApp</a></div><pre class="ptj-estado-txt">'+esc(texto)+'</pre>';
     });
    });
   });
  });
 };
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',pintarHome);
else pintarHome();
window.afPuntosUI={pintarHome:pintarHome};
})();
