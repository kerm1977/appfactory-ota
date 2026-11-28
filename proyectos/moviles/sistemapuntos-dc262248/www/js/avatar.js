// avatar.js — Modulo de imagen de perfil con edicion completa:
// pellizco para zoom (2 dedos), arrastre para encuadrar, botones +/-/rotar,
// recorte circular. Uso: afAvatarCampo(cont, cb) — cb(dataURL) al confirmar.
(function(){
var css=document.createElement('style');
css.textContent='.avc{border:1px dashed rgba(140,140,140,.45);border-radius:14px;padding:10px;text-align:center;cursor:pointer;font-size:.78rem;opacity:.9}'+
'.avc:hover{background:rgba(127,127,127,.08)}'+
'.avc img{width:64px;height:64px;border-radius:50%;object-fit:cover;display:block;margin:0 auto 6px}'+
'.avx{position:fixed;inset:0;background:rgba(2,6,23,.9);z-index:99998;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px}'+
'.avx-area{width:min(84vw,340px);height:min(84vw,340px);border-radius:50%;overflow:hidden;position:relative;touch-action:none;background:#0f172a;border:3px solid rgba(255,255,255,.25);box-shadow:0 10px 40px rgba(0,0,0,.5)}'+
'.avx-area img{position:absolute;transform-origin:0 0;max-width:none;user-select:none;-webkit-user-drag:none}'+
'.avx-bar{display:flex;gap:10px;margin-top:14px;align-items:center;flex-wrap:wrap;justify-content:center}'+
'.avx-bar button{background:#1e293b;color:#fff;border:1px solid rgba(255,255,255,.2);border-radius:10px;padding:8px 14px;font-size:.85rem;cursor:pointer}'+
'.avx-ok{background:linear-gradient(135deg,var(--acc1,#6366f1),var(--acc2,#22d3ee))!important;border:0!important;font-weight:600}'+
'.avx-hint{font-size:.68rem;color:#94a3b8;margin-top:10px;text-align:center;max-width:300px}';
document.head.appendChild(css);

function editor(src,hecho){
  var img=new Image();
  img.onload=function(){
    var m=document.createElement('div');m.className='avx';
    var area=document.createElement('div');area.className='avx-area';
    var im=document.createElement('img');im.src=src;
    area.appendChild(im);m.appendChild(area);
    var bar=document.createElement('div');bar.className='avx-bar';
    m.appendChild(bar);
    var hint=document.createElement('div');hint.className='avx-hint';
    hint.textContent='Arrastrá para encuadrar · pellizcá con dos dedos o usá +/− para el zoom · la foto queda redonda';
    m.appendChild(hint);
    document.body.appendChild(m);
    // estado de la transformacion
    var W=area.clientWidth,esc=1,x=0,y=0,rot=0;
    var base=Math.max(W/img.width,W/img.height); // cubrir el circulo
    function pintar(){
      im.style.transform='translate('+x+'px,'+y+'px) rotate('+rot+'deg) scale('+(base*esc)+')';
    }
    function centrar(){
      x=(W-img.width*base*esc)/2;y=(W-img.height*base*esc)/2;
    }
    centrar();pintar();
    // arrastre un dedo / pellizco dos dedos
    var toques={},pinch0=0,esc0=1,px=0,py=0;
    area.addEventListener('touchstart',function(e){
      for(var i=0;i<e.touches.length;i++){var t=e.touches[i];toques[t.identifier]={x:t.clientX,y:t.clientY}}
      if(e.touches.length===2){
        var a=e.touches[0],b=e.touches[1];
        pinch0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);esc0=esc;
      }else if(e.touches.length===1){
        px=e.touches[0].clientX-x;py=e.touches[0].clientY-y;
      }
      e.preventDefault();
    },{passive:false});
    area.addEventListener('touchmove',function(e){
      if(e.touches.length===2){
        var a=e.touches[0],b=e.touches[1];
        var d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
        if(pinch0)esc=Math.min(6,Math.max(.5,esc0*d/pinch0));
        pintar();
      }else if(e.touches.length===1){
        x=e.touches[0].clientX-px;y=e.touches[0].clientY-py;pintar();
      }
      e.preventDefault();
    },{passive:false});
    // mouse (computadora)
    var arr=false;
    area.addEventListener('mousedown',function(e){arr=true;px=e.clientX-x;py=e.clientY-y;e.preventDefault()});
    window.addEventListener('mousemove',function(e){if(arr){x=e.clientX-px;y=e.clientY-py;pintar()}});
    window.addEventListener('mouseup',function(){arr=false});
    area.addEventListener('wheel',function(e){esc=Math.min(6,Math.max(.5,esc+(e.deltaY<0?.12:-.12)));pintar();e.preventDefault()},{passive:false});
    function boton(t,fn){
      var b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;bar.appendChild(b);return b;
    }
    boton('−',function(){esc=Math.max(.5,esc-.2);pintar()});
    boton('＋',function(){esc=Math.min(6,esc+.2);pintar()});
    boton('⟲ Rotar',function(){rot=(rot+90)%360;pintar()});
    boton('Cancelar',function(){m.remove()});
    var ok=boton('✓ Usar esta foto',function(){
      // renderizar el recorte circular a 256x256
      var cv=document.createElement('canvas');cv.width=256;cv.height=256;
      var cx=cv.getContext('2d');
      var f=256/W; // escala de pantalla a lienzo
      cx.fillStyle='#0f172a';cx.fillRect(0,0,256,256);
      cx.save();
      cx.translate(x*f,y*f);
      cx.rotate(rot*Math.PI/180);
      cx.scale(base*esc*f,base*esc*f);
      cx.drawImage(img,0,0);
      cx.restore();
      m.remove();
      hecho(cv.toDataURL('image/jpeg',.82));
    });
    ok.className='avx-ok';
  };
  img.src=src;
}
window.afAvatarCampo=function(cont,cb){
  cont.innerHTML='';
  var box=document.createElement('div');box.className='avc';
  var input=document.createElement('input');
  input.type='file';input.accept='image/*';input.style.display='none';
  var actual=null;
  function pintar(){
    box.innerHTML=(actual?'<img src="'+actual+'">':'')+
      '<div>'+(actual?'Tocar para cambiar la foto':'📷 Subir foto de perfil')+'</div>'+
      '<div style="font-size:.62rem;opacity:.6;margin-top:2px">con editor: zoom, encuadre y rotación</div>';
  }
  pintar();
  box.onclick=function(){input.click()};
  input.onchange=function(){
    if(!input.files||!input.files[0])return;
    var rd=new FileReader();
    rd.onload=function(){
      editor(rd.result,function(data){
        actual=data;pintar();
        if(cb)cb(data);
      });
    };
    rd.readAsDataURL(input.files[0]);
    input.value='';
  };
  cont.appendChild(box);cont.appendChild(input);
  return{get:function(){return actual},set:function(d){actual=d;pintar();if(cb)cb(d)}};
};
})();
