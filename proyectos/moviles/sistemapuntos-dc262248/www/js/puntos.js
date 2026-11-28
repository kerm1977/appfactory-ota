// Motor de puntos La Tribu de los Libres — libro mayor SQLite real (sql.js embebido).
// Reglas innegociables: cedula solo digitos, saldo = suma del libro, una asignacion
// por persona por evento, multiplicador VIP solo a lo que suma, bonos idempotentes.
(function(){
'use strict';
function sql(){return window.AFSQLITE_INIT?window.AFSQLITE_INIT():Promise.reject(new Error('sqlite no iniciado'))}
function normCedula(c){return String(c||'').replace(/\D/g,'')}
function ahora(){return new Date().toISOString()}
var esquemaListo=null;
function esquema(q){
 if(esquemaListo)return esquemaListo;
 esquemaListo=Promise.all([
  q.run("CREATE TABLE IF NOT EXISTS hikers(id INTEGER PRIMARY KEY AUTOINCREMENT,cedula TEXT UNIQUE NOT NULL,nombre_completo TEXT NOT NULL,telefono TEXT,fecha_nacimiento TEXT,tipo_sangre TEXT,alergias TEXT,pin_secreto TEXT,pasaporte TEXT,tarjeta TEXT,enfermedades TEXT,contacto_emergencia TEXT,tel_emergencia TEXT,estado TEXT,consultas_puntos_count INTEGER DEFAULT 0,created_at TEXT)"),
  q.run("CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT,nombre TEXT,puntos INTEGER DEFAULT 0,precio INTEGER DEFAULT 0,fecha_inicio TEXT,fecha_fin TEXT,activo INTEGER DEFAULT 1)"),
  q.run("CREATE TABLE IF NOT EXISTS puntos_evento(id INTEGER PRIMARY KEY AUTOINCREMENT,nombre TEXT,descripcion TEXT,puntos INTEGER DEFAULT 0,activo INTEGER DEFAULT 1)"),
  q.run("CREATE TABLE IF NOT EXISTS hiker_points(id INTEGER PRIMARY KEY AUTOINCREMENT,cedula TEXT NOT NULL,hiker_id INTEGER,event_id INTEGER,puntos_evento_id INTEGER,points INTEGER DEFAULT 0,tipo TEXT DEFAULT 'participacion',detalle TEXT,created_by TEXT,created_at TEXT)"),
  q.run("CREATE TABLE IF NOT EXISTS fidelidad_ajuste(cedula TEXT UNIQUE,nivel TEXT,nota TEXT,created_by TEXT)"),
  q.run("CREATE TABLE IF NOT EXISTS fidelidad_log(cedula TEXT,nivel_anterior TEXT,nivel_nuevo TEXT,origen TEXT,nota TEXT,created_at TEXT)"),
  q.run("CREATE INDEX IF NOT EXISTS idx_hp_cedula ON hiker_points(cedula)"),
  q.run("CREATE INDEX IF NOT EXISTS idx_hp_evento ON hiker_points(event_id,cedula)")
 ]).then(function(){
  // migraciones seguras: solo agregar la columna si NO existe (PRAGMA primero)
  function agregarSiFalta(tabla,col,def){
   return q.query('PRAGMA table_info('+tabla+')',[]).then(function(cols){
    var existe=cols.some(function(c){return c.name===col});
    if(existe)return true;
    return q.run('ALTER TABLE '+tabla+' ADD COLUMN '+col+' '+def).catch(function(){});
   }).catch(function(){});
  }
  var cadena=Promise.resolve();
  ['pasaporte','tarjeta','enfermedades','contacto_emergencia','tel_emergencia','estado'].forEach(function(c){
   cadena=cadena.then(function(){return agregarSiFalta('hikers',c,'TEXT')});
  });
  cadena=cadena.then(function(){return agregarSiFalta('events','precio','INTEGER DEFAULT 0')});
  cadena=cadena.then(function(){return agregarSiFalta('events','imagen','TEXT')});
  cadena=cadena.then(function(){return agregarSiFalta('events','imagen_pos','TEXT')});
  return cadena;
 });
 return esquemaListo;
}
function con(fn){return sql().then(function(q){return esquema(q).then(function(){return fn(q)})})}
function total(cedula){
 return con(function(q){
  return q.query('SELECT COALESCE(SUM(points),0) t FROM hiker_points WHERE cedula=?',[normCedula(cedula)]).then(function(r){return r.length?r[0].t:0});
 });
}
function historial(cedula,limite){
 return con(function(q){
  return q.query('SELECT * FROM hiker_points WHERE cedula=? ORDER BY created_at DESC LIMIT ?',[normCedula(cedula),limite||100]);
 });
}
function participaciones(cedula){
 return con(function(q){
  return q.query("SELECT COUNT(DISTINCT COALESCE(CAST(event_id AS TEXT),CAST(puntos_evento_id AS TEXT))) n FROM hiker_points WHERE cedula=? AND tipo IN('participacion','evento') AND points>0",[normCedula(cedula)]).then(function(r){return r.length?r[0].n:0});
 });
}
function nivelAuto(cedula){
 return participaciones(cedula).then(function(n){
  if(n>=30)return {nivel:'exclusivo',multi:1.5,participaciones:n,label:'Exclusivo VIP'};
  if(n>=20)return {nivel:'activo',multi:1.2,participaciones:n,label:'Activo VIP'};
  return {nivel:'normal',multi:1.0,participaciones:n,label:'Normal'};
 });
}
function nivelEfectivo(cedula){
 var cd=normCedula(cedula);
 return con(function(q){
  return q.query('SELECT nivel FROM fidelidad_ajuste WHERE cedula=?',[cd]).then(function(r){
   if(r.length&&r[0].nivel){
    var niv=r[0].nivel;
    return participaciones(cd).then(function(n){
     return {nivel:niv,multi:niv==='exclusivo'?1.5:niv==='activo'?1.2:1.0,participaciones:n,label:niv==='exclusivo'?'Exclusivo VIP':niv==='activo'?'Activo VIP':'Normal',manual:true};
    });
   }
   return nivelAuto(cd);
  });
 });
}
function puntosConBono(cedula,base){
 return nivelEfectivo(cedula).then(function(n){return {puntos:Math.round(base*n.multi),nivel:n}});
}
// bonos automaticos: bienvenida 500 una vez, cumpleanos 500 una vez por anno
function aplicarBonos(cedula,operador){
 var cd=normCedula(cedula);
 return con(function(q){
  return q.query('SELECT * FROM hikers WHERE cedula=?',[cd]).then(function(hs){
   if(!hs.length)return [];
   var h=hs[0],otorgados=[];
   function yaBono(tipo,extra){
    var sqlx='SELECT COUNT(*) n FROM hiker_points WHERE cedula=? AND tipo=?',params=[cd,tipo];
    if(extra){sqlx+=" AND created_at LIKE ?";params.push(extra+'%')}
    return q.query(sqlx,params).then(function(r){return r.length&&r[0].n>0});
   }
   function otorgar(tipo,detalle){
    return puntosConBono(cd,500).then(function(pb){
     return q.run('INSERT INTO hiker_points(cedula,hiker_id,points,tipo,detalle,created_by,created_at) VALUES(?,?,?,?,?,?,?)',
      [cd,h.id,pb.puntos,tipo,detalle+(pb.nivel.multi>1?' — '+pb.nivel.label+' ×'+pb.nivel.multi:''),operador||'sistema',ahora()]).then(function(){otorgados.push(tipo)});
    });
   }
   var cadena=Promise.resolve();
   cadena=cadena.then(function(){
    return yaBono('bienvenida').then(function(ya){if(!ya)return otorgar('bienvenida','Bono de bienvenida al sistema de puntos')});
   }).then(function(){
    if(!h.fecha_nacimiento)return;
    var hoy=new Date(),fn=new Date(h.fecha_nacimiento+'T12:00:00');
    if(isNaN(fn))return;
    if(fn.getDate()===hoy.getDate()&&fn.getMonth()===hoy.getMonth()){
     return yaBono('cumpleanos',String(hoy.getFullYear())).then(function(ya){if(!ya)return otorgar('cumpleanos','Bono de cumpleaños')});
    }
   });
   return cadena.then(function(){return otorgados});
  });
 });
}
function yaGano(kind,id,cedula){
 var col=kind==='caminata'?'event_id':'puntos_evento_id';
 return con(function(q){
  return q.query("SELECT COUNT(*) n FROM hiker_points WHERE "+col+"=? AND cedula=? AND tipo IN('participacion','evento') AND points>0",[id,normCedula(cedula)]).then(function(r){return r.length&&r[0].n>0});
 });
}
function tieneAnulado(kind,id,cedula){
 var col=kind==='caminata'?'event_id':'puntos_evento_id';
 return con(function(q){
  return q.query("SELECT COUNT(*) n FROM hiker_points WHERE "+col+"=? AND cedula=? AND tipo='anulacion'",[id,normCedula(cedula)]).then(function(r){return r.length&&r[0].n>0});
 });
}
// asignacion de puntos por escaneo — fase final tras confirmacion del operador
function asignar(kind,id,cedula,operador){
 var cd=normCedula(cedula);
 return con(function(q){
  var tabla=kind==='caminata'?'events':'puntos_evento';
  return q.query('SELECT * FROM '+tabla+' WHERE id=?',[id]).then(function(ev){
   if(!ev.length)return {ok:false,error:'El código escaneado no existe'};
   var e=ev[0];
   if(!e.activo)return {ok:false,error:'Este evento está inactivo'};
   if(!(e.puntos>0))return {ok:false,error:'Este evento no otorga puntos'};
   return q.query('SELECT * FROM hikers WHERE cedula=?',[cd]).then(function(hs){
    if(!hs.length)return {ok:false,error:'La cédula '+cd+' no está registrada'};
    var h=hs[0];
    return yaGano(kind,id,cd).then(function(ya){
     if(ya)return {ok:false,error:h.nombre_completo+' ya tiene puntos asignados en este evento'};
     return aplicarBonos(cd,operador).then(function(){
      return puntosConBono(cd,e.puntos).then(function(pb){
       var tipo=kind==='caminata'?'participacion':'evento';
       var detalle='Puntos ganados en '+e.nombre+' (escaneo QR)'+(pb.nivel.multi>1?' — '+pb.nivel.label+' ×'+pb.nivel.multi+': '+e.puntos+' → '+pb.puntos:'');
       var col=kind==='caminata'?'event_id':'puntos_evento_id';
       return q.run('INSERT INTO hiker_points(cedula,hiker_id,'+col+',points,tipo,detalle,created_by,created_at) VALUES(?,?,?,?,?,?,?,?)',
        [cd,h.id,id,pb.puntos,tipo,detalle,operador||'operador',ahora()]).then(function(){
         return total(cd).then(function(t){
          return {ok:true,nombre:h.nombre_completo,cedula:cd,puntos_ganados:pb.puntos,total:t,evento:e.nombre,nivel_label:pb.nivel.label};
         });
        });
      });
     });
    });
   });
  });
 });
}
function infoHiker(cedula){
 return con(function(q){return q.query('SELECT * FROM hikers WHERE cedula=?',[normCedula(cedula)]).then(function(r){return r.length?r[0]:null})});
}
function registrarHiker(datos,operador){
 var cd=normCedula(datos.cedula);
 if(!cd)return Promise.resolve({ok:false,error:'La cédula es obligatoria'});
 if(!datos.nombre_completo)return Promise.resolve({ok:false,error:'El nombre es obligatorio'});
 return con(function(q){
  return q.query('SELECT id FROM hikers WHERE cedula=?',[cd]).then(function(ex){
   if(ex.length)return {ok:false,error:'La cédula '+cd+' ya está registrada'};
   return q.run('INSERT INTO hikers(cedula,nombre_completo,telefono,fecha_nacimiento,tipo_sangre,alergias,pin_secreto,pasaporte,tarjeta,enfermedades,contacto_emergencia,tel_emergencia,estado,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
    [cd,datos.nombre_completo,datos.telefono||'',datos.fecha_nacimiento||'',datos.tipo_sangre||'',datos.alergias||'',datos.pin||Math.random().toString(16).slice(2,8),datos.pasaporte||'',datos.tarjeta||Math.random().toString(16).slice(2,18),datos.enfermedades||'',datos.contacto_emergencia||'',datos.tel_emergencia||'',datos.estado||'Activo',ahora()]).then(function(){
     return aplicarBonos(cd,operador).then(function(bonos){return {ok:true,cedula:cd,bonos:bonos}});
    });
  });
 });
}
function anular(kind,id,cedula,motivo,operador){
 var cd=normCedula(cedula),col=kind==='caminata'?'event_id':'puntos_evento_id';
 return con(function(q){
  return q.query("SELECT * FROM hiker_points WHERE "+col+"=? AND cedula=? AND tipo IN('participacion','evento') AND points>0",[id,cd]).then(function(r){
   if(!r.length)return {ok:false,error:'No hay asignación que anular'};
   var mov=r[0];
   return q.run("UPDATE hiker_points SET points=0,tipo='anulacion',detalle=? WHERE id=?",
    ['ANULADO: '+(motivo||'sin motivo')+' (original: '+(mov.detalle||'')+')',mov.id]).then(function(){
     return q.run('INSERT INTO hiker_points(cedula,hiker_id,'+col+',points,tipo,detalle,created_by,created_at) VALUES(?,?,?,0,?,?,?,?)',
      [cd,mov.hiker_id,id,'anulacion','Escaneo anulado — '+(motivo||'sin motivo'),operador||'operador',ahora()]).then(function(){return {ok:true}});
    });
  });
 });
}
function infoPorTarjeta(token){
 return con(function(q){return q.query('SELECT * FROM hikers WHERE tarjeta=?',[String(token||'').trim()]).then(function(r){return r.length?r[0]:null})});
}
function lista(){
 return con(function(q){
  return q.query('SELECT h.cedula,h.nombre_completo,h.telefono,h.estado,COALESCE((SELECT SUM(points) FROM hiker_points WHERE cedula=h.cedula),0) puntos FROM hikers h ORDER BY h.nombre_completo').then(function(r){return r});
 });
}
function actualizar(cedula,datos){
 var cd=normCedula(cedula);
 return con(function(q){
  return q.run('UPDATE hikers SET nombre_completo=?,telefono=?,fecha_nacimiento=?,tipo_sangre=?,alergias=?,pasaporte=?,enfermedades=?,contacto_emergencia=?,tel_emergencia=?,estado=? WHERE cedula=?',
   [datos.nombre_completo||'',datos.telefono||'',datos.fecha_nacimiento||'',datos.tipo_sangre||'',datos.alergias||'',datos.pasaporte||'',datos.enfermedades||'',datos.contacto_emergencia||'',datos.tel_emergencia||'',datos.estado||'Activo',cd]).then(function(){return {ok:true}});
 });
}
function enviar(cd,puntos,motivo,operador){
 cd=normCedula(cd);
 puntos=parseInt(puntos,10)||0;
 if(!puntos)return Promise.resolve({ok:false,error:'Monto inválido'});
 return infoHiker(cd).then(function(h){
  if(!h)return {ok:false,error:'La cédula no está registrada'};
  return con(function(q){
   return q.run('INSERT INTO hiker_points(cedula,hiker_id,points,tipo,detalle,created_by,created_at) VALUES(?,?,?,?,?,?,?)',
    [cd,h.id,puntos,puntos>0?'obsequio':'resta',(puntos>0?'Envío de '+puntos+' puntos':'Resta de '+Math.abs(puntos)+' puntos')+(motivo?' - '+motivo:''),operador||'operador',ahora()]).then(function(){
     return total(cd).then(function(t){return {ok:true,total:t,nombre:h.nombre_completo}});
    });
  });
 });
}
function crearEvento(datos){
 if(!datos.nombre)return Promise.resolve({ok:false,error:'El nombre es obligatorio'});
 return con(function(q){
  return q.run('INSERT INTO events(nombre,puntos,precio,fecha_inicio,fecha_fin,activo) VALUES(?,?,?,?,?,1)',
   [datos.nombre,parseInt(datos.puntos,10)||0,parseInt(datos.precio,10)||0,datos.fecha_inicio||'',datos.fecha_fin||'']).then(function(){return {ok:true}});
 });
}
function listaEventos(){
 return con(function(q){return q.query('SELECT * FROM events ORDER BY id DESC')});
}
window.afPuntos={
 normCedula:normCedula,total:total,historial:historial,nivel:nivelEfectivo,puntosConBono:puntosConBono,
 aplicarBonos:aplicarBonos,asignar:asignar,yaGano:yaGano,tieneAnulado:tieneAnulado,
 infoHiker:infoHiker,infoPorTarjeta:infoPorTarjeta,lista:lista,listaEventos:listaEventos,crearEvento:crearEvento,registrar:registrarHiker,actualizar:actualizar,enviar:enviar,anular:anular,
 con:con
};
})();
