// Editor de logo / imagen de perfil — generado por AppFactory. Offline, sin CDNs.
// Arrastrar imagen o elegir archivo, escalar con slider o pellizco, mover con
// el dedo y ajustes manuales (x, y, zoom). Guarda en SQLite via sync server.
// Uso: crearLogoTool(contenedor, {store:'ajustes', id:'logo', tamano:120})
(function(){
var PORT='19709';
var API='http://localhost:'+PORT+'/api/sync';
var css=document.createElement('style');
css.textContent='.lt{display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px;border-radius:16px;border:1px dashed rgba(120,120,120,.45);max-width:340px;margin:10px auto}.lt-lienzo{position:relative;width:var(--lt-tam,120px);height:var(--lt-tam,120px);border-radius:50%;overflow:hidden;background:rgba(127,127,127,.15);touch-action:none;cursor:grab;flex:none}.lt-lienzo img{position:absolute;transform-origin:0 0;user-select:none;-webkit-user-drag:none;pointer-events:none;max-width:none}.lt-vacio{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:.68rem;opacity:.6;text-align:center;padding:8px}.lt-bar{display:flex;gap:8px;align-items:center;width:100%;font-size:.75rem}.lt-bar input[type=range]{flex:1}.lt-manual{display:flex;gap:6px;width:100%}.lt-manual input{width:33%;box-sizing:border-box;padding:6px 8px;border-radius:8px;border:1px solid rgba(120,120,120,.35);background:rgba(255,255,255,.06);color:inherit;font-size:.72rem;text-align:center}.lt-btns{display:flex;gap:8px}.lt-fx{display:flex;gap:6px}.lt-fx button{border:1px solid rgba(120,120,120,.35);background:rgba(127,127,127,.14);color:inherit;border-radius:8px;padding:6px 10px;font-size:.85rem;cursor:pointer}.lt-btns button{border:0;border-radius:8px;padding:7px 14px;font-size:.75rem;cursor:pointer;color:#fff;background:var(--acc1,#6366f1)}.lt-btns button.gris{background:rgba(127,127,127,.4)}';
document.head.appendChild(css);
window.crearLogoTool=function(cont,opciones){
  opciones=opciones||{};
  var store=opciones.store||'ajustes',id=opciones.id||'logo';
  var box=document.createElement('div');box.className='lt';
  if(opciones.tamano)box.style.setProperty('--lt-tam',opciones.tamano+'px');
  box.innerHTML='<div class="lt-lienzo"><div class="lt-vacio">Arrastrá una imagen aquí<br>o tocá para elegir</div><img alt="" style="display:none"></div>'+
    '<div class="lt-bar"><span>🔍</span><input type="range" class="lt-zoom" min="10" max="400" value="100"><span class="lt-zv">100%</span></div>'+
    '<div class="lt-manual"><input class="lt-mx" type="number" step="1" value="0" title="Posición X"><input class="lt-my" type="number" step="1" value="0" title="Posición Y"><input class="lt-mz" type="number" step="5" value="100" title="Zoom %"></div>'+
    '<div class="lt-fx">'+
      '<button type="button" class="lt-flipx" title="Flip horizontal">⇋ H</button>'+
      '<button type="button" class="lt-flipy" title="Flip vertical">⇅ V</button>'+
      '<button type="button" class="lt-rotl" title="Rotar izquierda">⟲</button>'+
      '<button type="button" class="lt-rotr" title="Rotar derecha">⟳</button>'+
    '</div>'+
    '<div class="lt-bar"><span>Opacidad</span><input type="range" class="lt-op" min="5" max="100" value="100"><span class="lt-opv">100%</span></div>'+
    '<div class="lt-bar"><span>Blur</span><input type="range" class="lt-bl" min="0" max="20" value="0"><span class="lt-blv">0px</span></div>'+
    '<div class="lt-btns"><button type="button" class="lt-file">Elegir imagen</button><button type="button" class="gris lt-reset">Recentrar</button></div>';
  if(typeof cont==='string')cont=document.querySelector(cont);
  (cont||document.body).appendChild(box);
  var lienzo=box.querySelector('.lt-lienzo'),img=box.querySelector('img'),vacio=box.querySelector('.lt-vacio');
  var zoom=box.querySelector('.lt-zoom'),zv=box.querySelector('.lt-zv');
  var mx=box.querySelector('.lt-mx'),my=box.querySelector('.lt-my'),mz=box.querySelector('.lt-mz');
  var st={x:0,y:0,z:100,rot:0,fx:1,fy:1,op:100,blur:0};
  function aplicar(){
    img.style.transform='translate('+st.x+'px,'+st.y+'px) scale('+(st.z*st.fx/100)+','+(st.z*st.fy/100)+') rotate('+st.rot+'deg)';
    img.style.opacity=st.op/100;
    img.style.filter=st.blur?'blur('+st.blur+'px)':'none';
    zv.textContent=st.z+'%';zoom.value=st.z;
    if(+mx.value!==st.x)mx.value=Math.round(st.x);
    if(+my.value!==st.y)my.value=Math.round(st.y);
    if(+mz.value!==st.z)mz.value=st.z;
  }
  function guardar(){
    if(!img.src||img.style.display==='none')return;
    fetch(API+'/put',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({store:store,id:id,data:{imagen:img.src,x:st.x,y:st.y,z:st.z,rot:st.rot,fx:st.fx,fy:st.fy,op:st.op,blur:st.blur,ts:Date.now()}})}).catch(function(){});
  }
  function cargar(dataUrl){
    img.src=dataUrl;img.style.display='block';vacio.style.display='none';
    st={x:0,y:0,z:100,rot:0,fx:1,fy:1,op:100,blur:0};aplicar();guardar();
  }
  // archivo
  box.querySelector('.lt-file').onclick=function(){
    var inp=document.createElement('input');inp.type='file';inp.accept='image/*';
    inp.onchange=function(){
      var f=inp.files[0];if(!f)return;
      var rd=new FileReader();rd.onload=function(){cargar(rd.result)};rd.readAsDataURL(f);
    };
    inp.click();
  };
  // arrastrar archivo encima
  lienzo.addEventListener('dragover',function(e){e.preventDefault()});
  lienzo.addEventListener('drop',function(e){
    e.preventDefault();
    var f=e.dataTransfer.files&&e.dataTransfer.files[0];
    if(f&&f.type.indexOf('image')===0){var rd=new FileReader();rd.onload=function(){cargar(rd.result)};rd.readAsDataURL(f)}
  });
  lienzo.onclick=function(){if(img.style.display==='none')box.querySelector('.lt-file').click()};
  // mover con dedo/mouse + pellizco
  var arrastre=null,pinch=null;
  lienzo.addEventListener('pointerdown',function(e){
    if(img.style.display==='none')return;
    lienzo.setPointerCapture(e.pointerId);
    arrastre={x:e.clientX-st.x,y:e.clientY-st.y};
  });
  lienzo.addEventListener('pointermove',function(e){
    if(arrastre){st.x=e.clientX-arrastre.x;st.y=e.clientY-arrastre.y;aplicar()}
  });
  lienzo.addEventListener('pointerup',function(){if(arrastre){arrastre=null;guardar()}});
  lienzo.addEventListener('touchstart',function(e){
    if(e.touches.length===2){
      var dx=e.touches[0].clientX-e.touches[1].clientX,dy=e.touches[0].clientY-e.touches[1].clientY;
      pinch={d:Math.hypot(dx,dy),z:st.z};
    }
  },{passive:true});
  lienzo.addEventListener('touchmove',function(e){
    if(pinch&&e.touches.length===2){
      var dx=e.touches[0].clientX-e.touches[1].clientX,dy=e.touches[0].clientY-e.touches[1].clientY;
      st.z=Math.max(10,Math.min(400,Math.round(pinch.z*Math.hypot(dx,dy)/pinch.d)));
      aplicar();
    }
  },{passive:true});
  lienzo.addEventListener('touchend',function(){if(pinch){pinch=null;guardar()}});
  // slider y manuales
  box.querySelector('.lt-flipx').onclick=function(){st.fx=-st.fx;aplicar();guardar()};
  box.querySelector('.lt-flipy').onclick=function(){st.fy=-st.fy;aplicar();guardar()};
  box.querySelector('.lt-rotl').onclick=function(){st.rot=(st.rot-90)%360;aplicar();guardar()};
  box.querySelector('.lt-rotr').onclick=function(){st.rot=(st.rot+90)%360;aplicar();guardar()};
  var op=box.querySelector('.lt-op'),opv=box.querySelector('.lt-opv');
  var bl=box.querySelector('.lt-bl'),blv=box.querySelector('.lt-blv');
  function sincro(){op.value=st.op;opv.textContent=st.op+'%';bl.value=st.blur;blv.textContent=st.blur+'px'}
  op.oninput=function(){st.op=+op.value;sincro();aplicar()};
  bl.oninput=function(){st.blur=+bl.value;sincro();aplicar()};
  op.onchange=guardar;bl.onchange=guardar;
  zoom.oninput=function(){st.z=+zoom.value;aplicar()};
  zoom.onchange=guardar;
  function manual(){
    st.x=+mx.value||0;st.y=+my.value||0;
    st.z=Math.max(10,Math.min(400,+mz.value||100));
    aplicar();
  }
  [mx,my,mz].forEach(function(i){i.addEventListener('input',manual);i.addEventListener('change',guardar)});
  box.querySelector('.lt-reset').onclick=function(){st={x:0,y:0,z:100,rot:0,fx:1,fy:1,op:100,blur:0};aplicar();guardar()};
  // restaurar desde SQLite
  fetch(API+'/all').then(function(r){return r.json()}).then(function(all){
    var d=(all[store]||{})[id];
    if(d&&d.imagen){
      img.src=d.imagen;img.style.display='block';vacio.style.display='none';
      st={x:d.x||0,y:d.y||0,z:d.z||100,rot:d.rot||0,fx:d.fx==null?1:d.fx,fy:d.fy==null?1:d.fy,op:d.op==null?100:d.op,blur:d.blur||0};sincro();aplicar();
    }
  }).catch(function(){});
  aplicar();
  console.log('[logotool] listo — editor de imagen con arrastre, zoom y manuales');
  return {estado:function(){return st},imagen:function(){return img.style.display==='none'?null:img.src}};
};
})();
