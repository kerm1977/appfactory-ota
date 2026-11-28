// SQLite real embebido — generado por AppFactory. Sin servidor Python y sin CDNs.
// Implementa la API sync compatible sobre sql.js y guarda appdata.db en el dispositivo.
(function(){
var PORT='19700',DBFILE='appdata.db';
var SQL=null,db=null,ready=null,cadena=Promise.resolve(),pendientesPersistencia=[],persistenciaProgramada=false,idbListo=null;
var JSBASE=(document.currentScript&&document.currentScript.src?document.currentScript.src:location.href).replace(/[^\/]*$/,'');
function b64e(bytes){
  var bin='',i,step=0x8000;
  for(i=0;i<bytes.length;i+=step)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+step));
  return btoa(bin);
}
function b64d(s){
  var bin=atob(s),out=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
  return out;
}
function fs(){return window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Filesystem}
function idb(){
  if(idbListo)return idbListo;
  idbListo=new Promise(function(res){
    if(!window.indexedDB)return res(null);
    var rq=indexedDB.open('af-sqlite-fs',1);
    rq.onupgradeneeded=function(){if(!rq.result.objectStoreNames.contains('kv'))rq.result.createObjectStore('kv')};
    rq.onsuccess=function(){res(rq.result)};
    rq.onerror=function(){window.AFSQLITE_IDB_ERROR=rq.error&&rq.error.message||'error open';idbListo=null;res(null)};
    rq.onblocked=function(){window.AFSQLITE_IDB_ERROR='indexedDB bloqueado'};
  });
  return idbListo;
}
function idbGet(){return idb().then(function(x){return new Promise(function(res){
  if(!x)return res(null);
  var rq=x.transaction('kv').objectStore('kv').get(DBFILE);
  rq.onsuccess=function(){res(rq.result||null)};rq.onerror=function(){res(null)};
})})}
function idbPut(bytes){return idb().then(function(x){return new Promise(function(res){
  if(!x)return res(false);
  try{
    var tx=x.transaction('kv','readwrite');
    var copia=bytes instanceof Uint8Array?bytes.slice(0):new Uint8Array(bytes);
    tx.objectStore('kv').put(copia.buffer,DBFILE);
    tx.oncomplete=function(){res(true)};tx.onerror=function(){window.AFSQLITE_IDB_ERROR=tx.error&&tx.error.message||'error tx';res(false)};tx.onabort=function(){window.AFSQLITE_IDB_ERROR=tx.error&&tx.error.message||'abort tx';res(false)};
  }catch(e){window.AFSQLITE_IDB_ERROR=e&&e.message||'exception put';res(false)}
})})}
function conLimite(p,ms){
  return Promise.race([p,new Promise(function(res){setTimeout(function(){res(null)},ms||700)})]);
}
function versionBytes(bytes){
 if(!bytes||!bytes.length)return -1;
 try{var nd=new SQL.Database(bytes),st=nd.prepare('SELECT MAX(updated) m FROM doc'),v=0;if(st.step())v=Number(st.getAsObject().m||0);st.free();nd.close();return v}catch(e){return -1}
}
function leerArchivo(){
 var F=fs(),leerFs=F?conLimite(F.readFile({path:DBFILE,directory:'DATA'}).then(function(r){return r&&r.data?b64d(r.data):null}).catch(function(){return null}),1200):Promise.resolve(null);
 return Promise.all([leerFs,conLimite(idbGet().then(function(x){return x?new Uint8Array(x):null}),900)]).then(function(par){
  var bfs=par[0],bidb=par[1];
  if(bfs&&bidb){
   var vfs=versionBytes(bfs),vidb=versionBytes(bidb),elegido=vidb>vfs?bidb:bfs;
   console.log('[sqlite] doble copia — filesystem:',vfs,'indexeddb:',vidb,'usando:',vidb>vfs?'indexeddb':'filesystem');
   return elegido;
  }
  if(bfs||bidb){console.log('[sqlite] copia unica — usando:',bfs?'filesystem':'indexeddb');return bfs||bidb}
  return fetch(JSBASE+'../appdata.seed.db').then(function(r){
   if(!r.ok)throw 0;
   return r.arrayBuffer().then(function(b){return b.byteLength?new Uint8Array(b):null});
  }).catch(function(){return null});
 });
}
function escribirArchivo(bytes){
 var F=fs(),p1=F?F.writeFile({path:DBFILE,data:b64e(bytes),directory:'DATA',recursive:true}).then(function(){return true}).catch(function(){return false}):Promise.resolve(false);
 var p2=conLimite(idbPut(bytes),3000).then(function(x){return !!x});
 return Promise.all([p1,p2]).then(function(r){if(!r[0])console.warn('[sqlite] filesystem no escribible — usando solo indexeddb');return r[0]||r[1]});
}
function urlRespaldo(){
 try{var u=localStorage.getItem('af_ota_url');if(u)return new URL(u).origin+'/dbbackup'}catch(e){}
 try{if(location.hostname&&location.hostname!=='localhost')return location.protocol+'//'+location.hostname+':18700/dbbackup'}catch(e){}
 return '';
}
function respaldoAppFactory(bytes){
 var u=urlRespaldo();if(!u)return;
 try{fetch(u,{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:bytes}).catch(function(){})}catch(e){}
}
function persistir(){
  return new Promise(function(resolver){
    pendientesPersistencia.push(resolver);
    if(persistenciaProgramada)return;
    persistenciaProgramada=true;
    setTimeout(function(){
      var esperando=pendientesPersistencia;
      pendientesPersistencia=[];persistenciaProgramada=false;
      cadena=cadena.then(function(){
        if(!db)return false;
        var bytes=db.export().slice(0);respaldoAppFactory(bytes);return escribirArchivo(bytes);
      }).catch(function(e){console.warn('[sqlite] persistencia',e);return false});
      cadena.then(function(ok){esperando.forEach(function(res){res(ok)})});
    },0);
  });
}
function filas(sql,params){
  var st=db.prepare(sql),out=[];
  try{
    if(params)st.bind(params);
    while(st.step())out.push(st.getAsObject());
  }finally{st.free()}
  return out;
}
function pragma(sql){
  try{db.exec(sql)}catch(e){console.warn('[sqlite] pragma no aplicado',sql,e)}
}
function esquema(){
  pragma('PRAGMA journal_mode=WAL');
  pragma('PRAGMA synchronous=NORMAL');
  pragma('PRAGMA temp_store=MEMORY');
  pragma('PRAGMA cache_size=-8000');
  pragma('PRAGMA wal_autocheckpoint=500');
  pragma('PRAGMA busy_timeout=5000');
  pragma('PRAGMA mmap_size=67108864');
  pragma('PRAGMA foreign_keys=ON');
  db.run('CREATE TABLE IF NOT EXISTS doc(store TEXT NOT NULL,doc_id TEXT NOT NULL,data TEXT NOT NULL,updated INTEGER NOT NULL,PRIMARY KEY(store,doc_id))');
  db.run('CREATE TABLE IF NOT EXISTS notif(id INTEGER PRIMARY KEY AUTOINCREMENT,titulo TEXT NOT NULL,mensaje TEXT NOT NULL,ts INTEGER NOT NULL,leida INTEGER NOT NULL DEFAULT 0)');
  db.run('CREATE INDEX IF NOT EXISTS idx_doc_store ON doc(store)');
  db.run('CREATE INDEX IF NOT EXISTS idx_doc_updated ON doc(updated)');
  db.run('CREATE INDEX IF NOT EXISTS idx_doc_store_updated ON doc(store,updated)');
  db.run('CREATE INDEX IF NOT EXISTS idx_notif_leida_ts ON notif(leida,ts)');
  db.run('CREATE INDEX IF NOT EXISTS idx_notif_pendientes ON notif(ts) WHERE leida=0');
}
function todo(){
  var out={};
  filas('SELECT store,doc_id,data FROM doc').forEach(function(r){
    if(!out[r.store])out[r.store]={};
    try{out[r.store][r.doc_id]=JSON.parse(r.data)}catch(e){out[r.store][r.doc_id]=r.data}
  });
  return out;
}
function init(){
  if(ready)return ready;
  ready=(window.initSqlJs?window.initSqlJs({locateFile:function(){return JSBASE+'sql-wasm.wasm'}}):Promise.reject(new Error('sql.js no cargado'))).then(function(S){
    SQL=S;
    return leerArchivo().then(function(bytes){
      db=bytes&&bytes.length?new SQL.Database(bytes):new SQL.Database();
      esquema();persistir();
      window.AFSQLITE={
        engine:'sqlite',embedded:true,file:DBFILE,
        query:function(sql,params){return Promise.resolve().then(function(){return filas(sql,params)})},
        run:function(sql,params){db.run(sql,params||{});return persistir()},
        all:function(){return Promise.resolve(todo())},
        put:function(store,id,data){db.run('INSERT OR REPLACE INTO doc VALUES (?,?,?,?)',[String(store),String(id),JSON.stringify(data),Date.now()]);return persistir()},
        del:function(store,id){db.run('DELETE FROM doc WHERE store=? AND doc_id=?',[String(store),String(id)]);return persistir()},
        exportBytes:function(){return Promise.resolve().then(function(){return db.export()})},
        importBytes:function(bytes){
          var nd=new SQL.Database(bytes instanceof Uint8Array?bytes:new Uint8Array(bytes));
          if(db)db.close();db=nd;esquema();return persistir();
        },
        flush:persistir,
        stats:function(){
          return Promise.resolve().then(function(){
            var j=filas('PRAGMA journal_mode')[0]||{},jk=Object.keys(j)[0];
            var docs=filas('SELECT COUNT(*) n FROM doc')[0].n,notifs=filas('SELECT COUNT(*) n FROM notif')[0].n;
            return {documentos:docs,notificaciones:notifs,registros:docs+notifs,bytes:db.export().length,file:DBFILE,embedded:true,journal:jk?j[jk]:'desconocido',indices:filas("SELECT COUNT(*) n FROM sqlite_master WHERE type='index' AND name LIKE 'idx_%'")[0].n,persistenciaLote:true};
          });
        }
      };
      return window.AFSQLITE;
    });
  }).catch(function(e){
    console.error('[sqlite] no se pudo iniciar',e);throw e;
  });
  return ready;
}
function resp(obj,status){
  return new Response(JSON.stringify(obj==null?{}:obj),{status:status||200,headers:{'Content-Type':'application/json'}});
}
function cuerpo(opts){
  if(!opts||!opts.body)return {};
  try{return JSON.parse(opts.body)}catch(e){return {}}
}
function ruta(u,opts){
  opts=opts||{};
  var met=(opts.method||'GET').toUpperCase(),b=cuerpo(opts),now=Date.now();
  if(/\/ping$/.test(u))return resp({ok:true,ts:now,embedded:true});
  if(/\/api\/sync\/all$/.test(u))return resp(todo());
  if(/\/api\/sync\/put$/.test(u)){
    db.run('INSERT OR REPLACE INTO doc VALUES (?,?,?,?)',[String(b.store),String(b.id),JSON.stringify(b.data),now]);
    persistir();return resp({ok:true});
  }
  if(/\/api\/sync\/del$/.test(u)){
    db.run('DELETE FROM doc WHERE store=? AND doc_id=?',[String(b.store),String(b.id)]);
    persistir();return resp({ok:true});
  }
  if(/\/api\/sync\/bulk$/.test(u)){
    (b.docs||[]).forEach(function(d){db.run('INSERT OR REPLACE INTO doc VALUES (?,?,?,?)',[String(d.store),String(d.id),JSON.stringify(d.data),now])});
    persistir();return resp({ok:true,n:(b.docs||[]).length});
  }
  if(/\/api\/notifs\/nueva$/.test(u)){
    db.run('INSERT INTO notif(titulo,mensaje,ts,leida) VALUES (?,?,?,0)',[String(b.titulo||'Notificacion'),String(b.mensaje||''),now]);
    persistir();return resp({ok:true});
  }
  if(/\/api\/notifs\/pendientes$/.test(u)){
    var ns=filas('SELECT id,titulo,mensaje,ts FROM notif WHERE leida=0 ORDER BY id ASC LIMIT 20');
    return resp({ok:true,notifs:ns});
  }
  if(/\/api\/notifs\/leida$/.test(u)){
    db.run('UPDATE notif SET leida=1 WHERE id=?',[Number(b.id||0)]);persistir();return resp({ok:true});
  }
  return resp({ok:false,error:'ruta sync desconocida'},404);
}
function esSync(u){
  // En APK la fábrica puede hornear la IP LAN de la PC; ese tráfico también debe
  // quedar interceptado por SQLite embebido, nunca depender del servidor externo.
  return new RegExp('^(https?:)?//[^/]+:'+PORT+'/(ping|api/)').test(u)||u.indexOf('localhost:'+PORT)>=0||u.indexOf('127.0.0.1:'+PORT)>=0;
}
var original=window.fetch?window.fetch.bind(window):null;
window.fetch=function(url,opts){
  var u=String(url&&url.url||url);
  if(!esSync(u))return original?original(url,opts):Promise.reject(new Error('fetch no disponible'));
  return init().then(function(){return ruta(u,opts)});
};
window.AFSQLITE_INIT=init;
init();
})();
