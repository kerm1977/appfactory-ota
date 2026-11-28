// boton de tema claro/oscuro — persistente en sesion, aplica a TODO
(function(){
function aplicar(t){document.body.setAttribute("data-tema",t);var b=document.getElementById("temabtn");if(b)b.textContent=t==="oscuro"?"☀":"☾";try{sessionStorage.setItem("af_tema",t)}catch(e){}}
var inicial="claro";
try{inicial=sessionStorage.getItem("af_tema")||(document.body.getAttribute("data-estilo")==="glass"?"oscuro":"claro")}catch(e){}
document.addEventListener("DOMContentLoaded",function(){
var b=document.createElement("button");b.id="temabtn";b.type="button";b.title="Cambiar tema claro/oscuro";
b.onclick=function(){aplicar(document.body.getAttribute("data-tema")==="oscuro"?"claro":"oscuro")};
document.body.appendChild(b);aplicar(inicial);
});
})();
