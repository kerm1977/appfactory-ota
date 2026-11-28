// Panel de Base de datos — prueba real de escritura/persistencia/lectura y respaldo JSON.
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function sqlite(){return window.AFSQLITE_INIT?window.AFSQLITE_INIT():Promise.reject(new Error('SQLite no inicializado'))}
function texto(id,txt){if($(id))$(id).textContent=txt}
function detalle(html){if($('db-detalle'))$('db-detalle').innerHTML=html}
function estado(txt,ok){
  texto('db-estado',txt);
  if($('db-estado'))$('db-estado').classList.toggle('db-ok',!!ok);
}
function marca(ok){return ok?'confirmada':'falló'}
function probar(){
  estado('Probando conexión…',false);
  var token='db-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);
  sqlite().then(function(q){
    return q.put('_pruebas','conexion',{token:token,ts:Date.now()}).then(function(persistida){
      return q.all().then(function(all){
        var leido=all._pruebas&&all._pruebas.conexion;
        var exacta=!!(leido&&leido.token===token);
        var fin=function(st){
          var completa=!!(persistida&&exacta);
          estado(completa?'Conexión verificada':'Conexión con problemas',completa);
          detalle('Escritura SQLite: <b>confirmada</b><br>Persistencia en appdata.db: <b>'+marca(!!persistida)+'</b><br>Lectura exacta del token: <b>'+marca(exacta)+'</b><br>Motor: <b>'+(st&&st.embedded?'SQLite embebido':'SQLite')+'</b> · Journal: <b>'+(st?st.journal:'—')+'</b> · Índices: <b>'+(st?st.indices:'—')+'</b> · Persistencia por lote: <b>'+(st&&st.persistenciaLote?'activa':'—')+'</b><br>Documentos: <b>'+(st?st.documentos:'—')+'</b> · Bytes: <b>'+(st?st.bytes:'—')+'</b><br><span id="db-registros">Contando registros…</span>');
         // conteo real de caminantes y movimientos
         var poner=function(h,m,evv){
           var el=document.getElementById('db-registros');
           if(el)el.innerHTML='Registros: <b>'+h+' caminantes</b> · <b>'+m+' movimientos de puntos</b> · <b>'+evv+' caminatas</b>';
         };
         function contar(){
           var q2=null;
           var paso=window.afPuntos?window.afPuntos.con(function(qq){q2=qq;return qq.query('SELECT 1',[])}):window.AFSQLITE_INIT().then(function(qq){q2=qq});
           paso.then(function(){
             function cuenta(tabla){
               try{
                 return Promise.resolve(q2.query('SELECT COUNT(*) c FROM '+tabla,[])).then(function(r){return r&&r[0]?r[0].c:0}).catch(function(){return 0});
               }catch(e){return Promise.resolve(0)}
             }
             return Promise.all([cuenta('hikers'),cuenta('hiker_points'),cuenta('events')]).then(function(rs){
               poner(rs[0],rs[1],rs[2]);
             });
           }).catch(function(e){
             var el=document.getElementById('db-registros');
             if(el)el.innerHTML='Registros: no se pudieron contar';
           });
         }
         contar();
        };
        if(q.stats)return q.stats().then(fin).catch(function(){fin(null)});
        fin(null);
      });
    });
  }).catch(function(){
    estado('SQLite no responde',false);
    detalle('No se pudo inicializar la base SQLite embebida. El respaldo local de emergencia sigue activo, pero la conexión principal falló.');
  });
}
function resumen(){
  sqlite().then(function(q){
    if(!q.stats)return;
    q.stats().then(function(st){
      texto('db-registros','Registros actuales: '+st.registros+' ('+st.documentos+' documentos, '+st.notificaciones+' notificaciones)');
      return q.all().then(function(all){
        var ev=all.eventos||{},ids=Object.keys(ev);
        var respaldos=ids.filter(function(id){return id.indexOf('_respaldo_')===0}).length;
        var control=ids.filter(function(id){return id==='_actual'||id==='borrador'}).length;
        var reales=ids.length-respaldos-control;
        var pruebas=all._pruebas?Object.keys(all._pruebas).length:0;
        var otros=Object.keys(all).reduce(function(total,store){
          if(store==='eventos'||store==='_pruebas')return total;
          return total+Object.keys(all[store]||{}).length;
        },0);
        texto('db-desglose','Desglose: '+reales+' eventos reales · '+respaldos+' respaldos ocultos · '+control+' control/rescate · '+pruebas+' prueba de conexión'+(otros?' · '+otros+' otros documentos':''));
      });
    });
  }).catch(function(){texto('db-registros','Registros actuales: no disponibles')});
}
function exportar(){
  estado('Exportando JSON…',false);
  if(!window.expJSON){estado('Exportador no disponible',false);return}
  Promise.resolve(window.expJSON()).then(function(){
    estado('Respaldo JSON generado',true);
  }).catch(function(){estado('No se pudo exportar',false)});
}
function importar(){
  estado('Seleccioná el respaldo JSON…',false);
  if(!window.impJSON){estado('Importador no disponible',false);return}
  Promise.resolve(window.impJSON()).then(function(n){
    estado(n?'Importación completada: '+n+' documentos':'Importación cancelada o vacía',!!n);
    if(n)setTimeout(function(){location.reload()},900);
  }).catch(function(){estado('No se pudo importar',false)});
}
function init(){
  if($('db-probar'))$('db-probar').onclick=probar;
  if($('db-exportar'))$('db-exportar').onclick=exportar;
  if($('db-importar'))$('db-importar').onclick=importar;
  var ajustes=$('pfajustesbtn');
  if(ajustes)ajustes.addEventListener('click',function(){setTimeout(resumen,350)});
  resumen();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
