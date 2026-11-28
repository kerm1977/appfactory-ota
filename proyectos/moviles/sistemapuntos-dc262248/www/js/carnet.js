// Carnet digital — pantalla completa con toda la info, QR, exportar PNG y WhatsApp con progreso.
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function svgQr(texto,size){
 var qr=qrcode(0,'M');qr.addData(texto);qr.make();
 return qr.createSvgTag({cellSize:4,margin:8,scalable:true});
}
function urlTarjeta(h){
 var tok=h.tarjeta||h.card_email||h.cedula;
 return 'https://latribu.top/tarjeta/'+tok+'/';
}
function fila(label,valor){
 if(!valor)return '';
 return '<div class="ptj-mov"><span>'+label+'</span><b style="color:#2f3d28;text-align:right;max-width:60%">'+esc(valor)+'</b></div>';
}
function abrirCarnet(h){
 var viejo=$('pg-carnet');if(viejo)viejo.remove();
 var pg=document.createElement('div');
 pg.className='pg on';pg.id='pg-carnet';
 pg.style.cssText='position:fixed;inset:0;z-index:2147483000;background:var(--page-bg,#c7dbc3);overflow-y:auto;display:flex;flex-direction:column';
 var url=urlTarjeta(h);
 var flecha=window.HI?HI('back',22):'';
 pg.innerHTML='<div class="shell-head"><button class="btn-round-neu" type="button" id="ct-volver" aria-label="Volver">'+flecha+'</button><h1 class="brand" style="font-size:1rem;color:#334155;font-weight:700">Carnet digital</h1><span style="width:46px"></span></div>'
  +'<div style="max-width:430px;margin:0 auto;padding:6px 14px 30px;width:100%">'
  +'<div id="ct-card" style="background:var(--page-bg,#c7dbc3);border-radius:24px;padding:22px 18px;box-shadow:calc(var(--shx,3)*4px) calc(var(--shy,3)*4px) 14px var(--neu-dark,#9cbe95),calc(var(--shx,3)*-3px) calc(var(--shy,3)*-3px) 11px var(--neu-light,#dde9db)">'
  +'<div style="text-align:center;font-weight:900;font-size:.78rem;letter-spacing:2px;color:#2f3d28;margin-bottom:2px">LA TRIBU DE LOS LIBRES</div>'
  +'<div style="text-align:center;font-weight:800;font-size:1.25rem;color:#111827;margin-bottom:2px">'+esc(h.nombre_completo||'Sin nombre')+'</div>'
  +'<div style="text-align:center;font-size:.85rem;color:#475569;margin-bottom:6px">Cédula '+esc(h.cedula)+'</div>'
  +'<div style="text-align:center;font-size:1.6rem;font-weight:900;color:#2f3d28;margin-bottom:10px">'+(h._puntos!=null?h._puntos:0)+' <span style="font-size:.8rem;font-weight:700">puntos</span></div>'
  +'<div style="background:#fff;border-radius:16px;padding:12px;width:fit-content;margin:0 auto 12px;box-shadow:inset 2px 2px 6px rgba(0,0,0,.08)" id="ct-qrwrap">'+svgQr(url)+'</div>'
  +fila('Pasaporte',h.pasaporte)
  +fila('Teléfono',h.telefono)
  +fila('Tipo de sangre',h.tipo_sangre)
  +fila('Nacimiento',h.fecha_nacimiento)
  +fila('Alergias',h.alergias)
  +fila('Enfermedades',h.enfermedades)
  +fila('Emergencia',h.contacto_emergencia)
  +fila('Tel. emergencia',h.tel_emergencia)
  +fila('Estado',h.estado)
  +'</div>'
  +'<div class="ct-acciones" style="margin-top:16px"><button class="tx-btn" id="ct-png" type="button">Exportar PNG</button><button class="tx-btn" id="ct-wa" type="button">Enviar por WhatsApp</button></div>'
  +'<div id="ct-progreso" style="display:none;margin-top:14px"><div style="height:12px;border-radius:8px;background:var(--neu-dark,#9cbe95);overflow:hidden;box-shadow:inset 2px 2px 5px rgba(0,0,0,.15)"><div id="ct-barra" style="height:100%;width:0%;background:linear-gradient(90deg,#4ade80,#16a34a);transition:width .2s;border-radius:8px"></div></div><div id="ct-pct" style="text-align:center;font-size:.78rem;font-weight:700;color:#2f3d28;margin-top:6px">0%</div></div>'
  +'</div>';
 document.body.appendChild(pg);
 // el QR en pantalla debe tener tamano fijo legible
 var svg=pg.querySelector('#ct-qrwrap svg');
 if(svg){svg.style.width='200px';svg.style.height='200px'}
 $('ct-volver').onclick=function(){pg.remove()};
 function progreso(pct,visible){
   var w=$('ct-progreso');
   w.style.display=visible?'block':'none';
   $('ct-barra').style.width=pct+'%';
   $('ct-pct').textContent=Math.round(pct)+'%';
 }
 function renderPng(cb){
  progreso(5,true);
  var cv=document.createElement('canvas');
  cv.width=640;cv.height=1136; // 9:16
  var x=cv.getContext('2d');
  // fondo: leer el color REAL computado de la tarjeta en pantalla en este momento
  var fondo='#c7dbc3';
  var tarjeta=document.getElementById('ct-card');
  if(tarjeta){
   var c=getComputedStyle(tarjeta).backgroundColor;
   if(c&&c!=='rgba(0, 0, 0, 0)'&&c!=='transparent')fondo=c;
  }
  x.fillStyle=fondo;
  x.fillRect(0,0,cv.width,cv.height);
  x.fillStyle='#2f3d28';x.textAlign='center';
  progreso(15,true);
  x.font='900 22px system-ui';x.fillText('LA TRIBU DE LOS LIBRES',320,70);
  x.font='800 34px system-ui';x.fillStyle='#111827';
  x.fillText(String(h.nombre_completo||'Sin nombre').toUpperCase(),320,130);
  x.font='20px system-ui';x.fillStyle='#475569';
  x.fillText('Cédula '+h.cedula,320,168);
  x.font='900 52px system-ui';x.fillStyle='#2f3d28';
  x.fillText((h._puntos!=null?h._puntos:0)+' puntos',320,235);
  progreso(30,true);
  // QR real a imagen
  var qr=qrcode(0,'M');qr.addData(url);qr.make();
  var img=new Image();
  img.onload=function(){
   x.fillStyle='#ffffff';
   x.fillRect(170,270,300,300);
   x.drawImage(img,180,280,280,280);
   progreso(65,true);
   // datos personales
   x.font='700 19px system-ui';x.fillStyle='#334155';
   var y=640;
   var lineas=[
    h.pasaporte?('Pasaporte: '+h.pasaporte):null,
    h.telefono?('Teléfono: '+h.telefono):null,
    h.tipo_sangre?('Sangre: '+h.tipo_sangre):null,
    h.fecha_nacimiento?('Nacimiento: '+h.fecha_nacimiento):null,
    h.alergias?('Alergias: '+h.alergias):null,
    h.enfermedades?('Enfermedades: '+h.enfermedades):null,
    h.contacto_emergencia?('Emergencia: '+h.contacto_emergencia):null,
    h.tel_emergencia?('Tel. emergencia: '+h.tel_emergencia):null
   ].filter(Boolean);
   lineas.forEach(function(l){
    if(y>1060)return;
    var txt=l.length>42?l.slice(0,42)+'…':l;
    x.fillText(txt,320,y);y+=34;
    progreso(65+(y-640)/420*30,true);
   });
   progreso(97,true);
   cb(cv);
  };
  img.onerror=function(){cb(cv)};
  img.src=qr.createDataURL(8,8);
 }
 $('ct-png').onclick=function(){
  renderPng(function(cv){
   progreso(100,true);
   var a=document.createElement('a');
   a.href=cv.toDataURL('image/png');
   a.download='carnet-'+(h.cedula||'carnet')+'.png';
   a.click();
   setTimeout(function(){progreso(0,false)},1200);
  });
 };
 $('ct-wa').onclick=function(){
  renderPng(function(cv){
   cv.toBlob(function(blob){
    progreso(100,true);
    var nombre='carnet-'+(h.cedula||'carnet')+'.png';
    var file=new File([blob],nombre,{type:'image/png'});
    var texto='Carnet de '+h.nombre_completo+' — '+url;
    if(navigator.canShare&&navigator.canShare({files:[file]})){
     navigator.share({files:[file],title:'Carnet',text:texto}).catch(function(){})
      .finally(function(){setTimeout(function(){progreso(0,false)},1200)});
    }else{
     // fallback: descargar la imagen y abrir WhatsApp con el texto
     var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombre;a.click();
     window.open('https://wa.me/?text='+encodeURIComponent(texto),'_blank');
     setTimeout(function(){progreso(0,false)},1200);
    }
   },'image/png');
  });
 };
}
window.afCarnet={abrir:abrirCarnet};
})();
