// Barra Magic inferior de TABLAMAGICA — navegación principal.
(function(){
function iniciar(){
  if(!window.crearNavBar||!window.HI||document.querySelector('.nb-magic'))return;
  var nav=crearNavBar('magic',[
    {icono:HI('home',22),texto:'Inicio',accion:function(){if(window.pgHome)pgHome()}},
    {icono:HI('search',22),texto:'Consultar puntos',accion:function(){if(window.afPerfil)window.afPerfil.buscador()}},
    {icono:HI('list',22),texto:'Eventos',accion:function(){if(window.afEventos)afEventos.pintar();if(window.pgShow)pgShow('pg-evento')}},
    {icono:HI('user',22),texto:'Perfil',accion:function(){if(window.pintarPerfil)pintarPerfil();if(window.pgShow)pgShow('pg-perfil')}}
  ]);
  var items=nav.querySelectorAll('.nb-item');
  var perfil=document.getElementById('perfilbtn');
  if(perfil&&items[2])perfil.onclick=function(){items[2].click()};
  var evento=document.getElementById('btn-nueva-ruta');
  if(evento&&items[1])evento.onclick=function(){items[1].click()};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar);else iniciar();
setTimeout(iniciar,300);
})();
