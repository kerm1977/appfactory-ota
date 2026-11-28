// Eventos — galeria tipo Pinterest: 3 por fila, imagen ajustable con dedos, ficha al tocar.
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var paginaActual=0,POR_PAG=10,orden='nombre';
var IMG={src:null,x:0,y:0,scale:1}; // estado del recorte
function cabecera(titulo,extra){
 var flecha=window.HI?HI('back',22):'';
 return '<div class="shell-head"><button class="btn-round-neu" type="button" aria-label="Volver" onclick="'+(extra||'if(window.pgHome)pgHome()')+'">'+flecha+'</button><h1 class="brand" style="font-size:1rem;color:#334155;font-weight:700">'+titulo+'</h1><span style="width:46px"></span></div>';
}
function ordenar(arr){
 var a=arr.slice();
 if(orden==='nombre')a.sort(function(x,y){return String(x.nombre||'').localeCompare(String(y.nombre||''),'es')});
 else a.sort(function(x,y){return String(x.fecha_inicio||'').localeCompare(String(y.fecha_inicio||''))});
 return a;
}
function pintar(){
 var pg=$('pg-evento');if(!pg)return;
 pg.innerHTML=cabecera('Eventos y caminatas')
  +'<div style="max-width:430px;margin:0 auto;padding:0 12px 30px">'
  +'<div style="display:flex;gap:8px;margin-bottom:12px">'
  +'<button class="tx-btn" id="ev-toggle" type="button" style="flex:1">Nueva caminata</button>'
  +'<select id="ev-orden" class="ev-in" style="flex:0 0 auto;width:auto;padding:8px">'
  +'<option value="nombre"'+(orden==='nombre'?' selected':'')+'>A → Z</option>'
  +'<option value="fecha"'+(orden==='fecha'?' selected':'')+'>Por fecha</option>'
  +'</select></div>'
  +'<div class="pf-card" id="ev-formcard" style="padding:16px;margin-bottom:16px;display:none">'
  +'<div style="font-weight:800;color:#2f3d28;margin-bottom:10px">Nueva caminata</div>'
  +'<label class="ev-lbl">Imagen del flyer<input id="ev-img" class="ev-in" type="file" accept="image/*"></label>'
  +'<div id="ev-editor" style="display:none;position:relative;width:100%;aspect-ratio:9/16;height:auto;overflow:hidden;border-radius:14px;background:#2b2b2b;touch-action:none;margin-bottom:10px">'
  +'<img id="ev-imgview" style="position:absolute;transform-origin:0 0;user-select:none;-webkit-user-drag:none;max-width:none" alt="">'
  +'<div class="ev-sub" style="position:absolute;bottom:6px;width:100%;text-align:center;color:#fff;text-shadow:0 1px 3px #000">Arrastrá y pellizcá para encuadrar</div>'
  +'</div>'
  +'<label class="ev-lbl">Nombre de la caminata *<input id="ev-nombre" class="ev-in" placeholder="Ej: Cerro Chirripó"></label>'
  +'<label class="ev-lbl">Puntos que otorga<input id="ev-puntos" class="ev-in" inputmode="numeric" placeholder="Ej: 250"></label>'
  +'<label class="ev-lbl">Precio (colones)<input id="ev-precio" class="ev-in" inputmode="numeric" placeholder="Ej: 5000"></label>'
  +'<label class="ev-lbl">Fecha de inicio<input id="ev-ini" class="ev-in" type="date"></label>'
  +'<label class="ev-lbl">Fecha final<input id="ev-fin" class="ev-in" type="date"></label>'
  +'<button class="tx-btn" id="ev-crear" type="button" style="width:100%;margin-top:14px">Crear caminata</button>'
  +'<div id="ev-msg" class="ev-sub" style="text-align:center;margin-top:8px"></div>'
  +'</div>'
  +'<div class="ptj-hist-tit">Caminatas registradas</div>'
  +'<div id="ev-lista"></div>'
  +'<div id="ev-pag" style="display:flex;gap:10px;justify-content:center;margin-top:12px"></div>'
  +'</div>';
 $('ev-orden').onchange=function(){orden=this.value;paginaActual=0;pintarLista()};
 $('ev-toggle').onclick=function(){
  var f=$('ev-formcard'),abierto=f.style.display!=='none';
  f.style.display=abierto?'none':'block';
  $('ev-toggle').textContent=abierto?'Nueva caminata':'Ocultar formulario';
 };
 ['ev-puntos','ev-precio'].forEach(function(id){
  var i=$(id);i.addEventListener('input',function(){i.value=i.value.replace(/\D/g,'')});
 });
 // imagen: cargar y habilitar arrastre + pellizco
 $('ev-img').onchange=function(e){
  var f=e.target.files[0];if(!f)return;
  var rd=new FileReader();
  rd.onload=function(){
   IMG.src=rd.result;IMG.x=0;IMG.y=0;IMG.scale=1;
   var ed=$('ev-editor'),im=$('ev-imgview');
   ed.style.display='block';im.src=IMG.src;
   im.onload=function(){
    // escala inicial para cubrir el ancho
    IMG.scale=ed.clientWidth/im.naturalWidth;
    aplicar();
   };
   function aplicar(){im.style.transform='translate('+IMG.x+'px,'+IMG.y+'px) scale('+IMG.scale+')'}
   var toques={};
   ed.ontouchstart=ed.onmousedown=function(ev){
    ev.preventDefault();
    if(ev.touches){for(var i=0;i<ev.touches.length;i++)toques[ev.touches[i].identifier]={x:ev.touches[i].clientX,y:ev.touches[i].clientY}}
    else toques.mouse={x:ev.clientX,y:ev.clientY};
   };
   ed.ontouchmove=ed.onmousemove=function(ev){
    var ids=Object.keys(toques);if(!ids.length)return;
    ev.preventDefault();
    function pos(id,ev){if(id==='mouse')return{x:ev.clientX,y:ev.clientY};for(var i=0;i<ev.touches.length;i++)if(ev.touches[i].identifier+''===id)return{x:ev.touches[i].clientX,y:ev.touches[i].clientY};return null}
    if(ids.length===1){
     var p=pos(ids[0],ev);if(!p)return;
     IMG.x+=p.x-toques[ids[0]].x;IMG.y+=p.y-toques[ids[0]].y;
     toques[ids[0]]=p;aplicar();
    }else if(ids.length===2&&ev.touches){
     var p1=pos(ids[0],ev),p2=pos(ids[1],ev);if(!p1||!p2)return;
     var t1=toques[ids[0]],t2=toques[ids[1]];
     var dAntes=Math.hypot(t1.x-t2.x,t1.y-t2.y),dAhora=Math.hypot(p1.x-p2.x,p1.y-p2.y);
     if(dAntes>0){IMG.scale=Math.max(0.1,Math.min(8,IMG.scale*dAhora/dAntes))}
     toques[ids[0]]=p1;toques[ids[1]]=p2;aplicar();
    }
   };
   ed.ontouchend=ed.onmouseup=ed.onmouseleave=function(ev){
    if(ev.touches){var vivas={};for(var i=0;i<ev.touches.length;i++)vivas[ev.touches[i].identifier]=true;Object.keys(toques).forEach(function(k){if(!vivas[k])delete toques[k]})}
    else toques={};
   };
  };
  rd.readAsDataURL(f);
 };
 $('ev-crear').onclick=function(){
  // renderizar el recorte a canvas compacto
  var imagenFinal=null;
  if(IMG.src){
   var cv=document.createElement('canvas');cv.width=480;cv.height=853;
   var x=cv.getContext('2d'),im=$('ev-imgview'),ed=$('ev-editor');
   var ratio=480/ed.clientWidth;
   x.drawImage(im,IMG.x*ratio,IMG.y*ratio,im.naturalWidth*IMG.scale*ratio,im.naturalHeight*IMG.scale*ratio);
   try{imagenFinal=cv.toDataURL('image/jpeg',0.82)}catch(err){}
  }
  window.afPuntos.crearEvento({
   nombre:$('ev-nombre').value.trim(),
   puntos:$('ev-puntos').value,
   precio:$('ev-precio').value,
   fecha_inicio:$('ev-ini').value,
   fecha_fin:$('ev-fin').value,
   imagen:imagenFinal
  }).then(function(r){
   var msg=$('ev-msg');
   if(r.ok){
    msg.textContent='Caminata creada';msg.style.color='#166534';
    $('ev-nombre').value='';$('ev-puntos').value='';$('ev-precio').value='';$('ev-img').value='';$('ev-editor').style.display='none';IMG.src=null;
    $('ev-formcard').style.display='none';$('ev-toggle').textContent='Nueva caminata';
    pintarLista();
   }else{msg.textContent=r.error||'Error';msg.style.color='#b91c1c'}
  }).catch(function(){var msg=$('ev-msg');msg.textContent='Error al guardar';msg.style.color='#b91c1c'});
 };
 pintarLista();
}
function pintarLista(){
 var el=$('ev-lista');if(!el)return;
 window.afPuntos.listaEventos().then(function(evr){
  var ev=ordenar(evr);
  if(!ev.length){
   el.innerHTML='<div class="ev-sub" style="text-align:center">Todavía no hay caminatas registradas</div>';
   var pg2=$('ev-pag');if(pg2)pg2.innerHTML='';
   return;
  }
  var total=Math.ceil(ev.length/POR_PAG);
  if(paginaActual>=total)paginaActual=total-1;
  var desde=paginaActual*POR_PAG,items=ev.slice(desde,desde+POR_PAG);
  el.innerHTML='<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">'+items.map(function(e){
   var img=e.imagen?'<img src="'+e.imagen+'" style="width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:12px;display:block">':'<div style="width:100%;aspect-ratio:9/16;border-radius:12px;background:var(--neu-dark,#9cbe95);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:.75rem;text-align:center;padding:6px">'+esc(e.nombre)+'</div>';
   return '<div class="ev-tile" data-id="'+e.id+'" style="cursor:pointer">'+img+'<div style="font-size:.62rem;font-weight:700;color:#334155;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(e.nombre)+'</div></div>';
  }).join('')+'</div>';
  el.querySelectorAll('.ev-tile').forEach(function(t){
   t.onclick=function(){var id=parseInt(t.dataset.id);ficha(ev.find(function(z){return z.id===id}))};
  });
  var pg3=$('ev-pag');
  if(pg3){
   if(total>1){
    pg3.innerHTML='<button class="tx-btn" id="ev-ant" type="button" style="min-width:90px">‹ Anterior</button><span class="ev-sub" style="align-self:center">'+(paginaActual+1)+' / '+total+'</span><button class="tx-btn" id="ev-sig" type="button" style="min-width:90px">Siguiente ›</button>';
    $('ev-ant').onclick=function(){if(paginaActual>0){paginaActual--;pintarLista()}};
    $('ev-sig').onclick=function(){if(paginaActual<total-1){paginaActual++;pintarLista()}};
   }else pg3.innerHTML='';
  }
 }).catch(function(){
  el.innerHTML='<div class="ev-sub" style="text-align:center">Todavía no hay caminatas registradas</div>';
 });
}
function ficha(e){
 if(!e)return;
 var pg=$('pg-evento');
 pg.innerHTML=cabecera(esc(e.nombre),'window.afEventos.pintar()')
  +'<div style="max-width:430px;margin:0 auto;padding:0 14px 30px">'
  +(e.imagen?'<img src="'+e.imagen+'" style="width:100%;border-radius:18px;margin-bottom:14px;display:block">':'')
  +'<div class="pf-card" style="padding:18px">'
  +'<div style="font-size:1.1rem;font-weight:800;color:#2f3d28;margin-bottom:12px">'+esc(e.nombre)+'</div>'
  +'<div class="ptj-mov"><span>Puntos que otorga</span><b class="ptj-pos">'+e.puntos+'</b></div>'
  +(e.precio?'<div class="ptj-mov"><span>Precio</span><b style="color:#2f3d28">₡'+Number(e.precio).toLocaleString('es-CR')+'</b></div>':'')
  +(e.fecha_inicio?'<div class="ptj-mov"><span>Fecha inicial</span><b style="color:#2f3d28">'+esc(e.fecha_inicio)+'</b></div>':'')
  +(e.fecha_fin?'<div class="ptj-mov"><span>Fecha final</span><b style="color:#2f3d28">'+esc(e.fecha_fin)+'</b></div>':'')
  +'</div></div>';
}
window.afEventos={pintar:pintar};
})();
