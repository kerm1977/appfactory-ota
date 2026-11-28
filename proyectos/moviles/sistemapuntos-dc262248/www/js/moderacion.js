// moderacion.js — palabras prohibidas + bloqueo bidireccional + reportes.
// Extraido de la matriz (Emprendedores) y generalizado por AppFactory.
// AFModeracion.init({ almacen: funcion(docs)=>Promise, correo: funcion()=>email del usuario })
// El almacen es enchufable: IndexedDB, AFSQLITE o memoria — el modulo no impone uno.
(function(){
var BASE=['pornografia','porno','sexo infantil','granada','sicariato','balas','arma de fuego','drogas'];
var cfg={almacenar:null,correo:null,personalizadas:[],bloqueados:{}};
var memoria={}; // respaldo en memoria si no hay almacen enchufado

function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'')}

// —— palabras prohibidas ——
function listaProhibidas(){return cfg.personalizadas.length?cfg.personalizadas:BASE}
function esProhibida(q){
  var n=norm(q);
  if(!n||n.length<3)return false;
  return listaProhibidas().some(function(p){
    var pn=norm(p);
    return n.indexOf(pn)!==-1||pn.indexOf(n)!==-1;
  });
}
function agregarProhibida(palabra){
  if(cfg.personalizadas.indexOf(palabra)===-1)cfg.personalizadas.push(palabra);
  persistir();
}
function quitarProhibida(palabra){
  cfg.personalizadas=cfg.personalizadas.filter(function(p){return p!==palabra});
  persistir();
}
/* Envoltura lista para cualquier buscador: palabra prohibida -> cero resultados */
function protegerBuscador(fn){
  return function(consulta){
    if(esProhibida(consulta))return [];
    return fn.apply(this,arguments);
  };
}

// —— bloqueo bidireccional ——
// Si A bloquea a B: ni A ve a B ni B ve a A — las listas se filtran en ambos sentidos.
function correosBloqueados(){
  var yo=cfg.correo?cfg.correo():null;
  if(!yo)return [];
  var mapa=cfg.bloqueados||{};
  var lista=(mapa[yo]||[]).map(function(b){return b.email});
  Object.keys(mapa).forEach(function(otro){
    if((mapa[otro]||[]).some(function(b){return b.email===yo}))lista.push(otro);
  });
  return lista;
}
function estaBloqueado(email){
  email=String(email||'').trim().toLowerCase();
  return !!email&&correosBloqueados().indexOf(email)!==-1;
}
function bloquear(email,nombre){
  var yo=cfg.correo?cfg.correo():null;
  if(!yo||!email)return false;
  cfg.bloqueados[yo]=cfg.bloqueados[yo]||[];
  if(!cfg.bloqueados[yo].some(function(b){return b.email===email})){
    cfg.bloqueados[yo].push({email:email,nombre:nombre||'',ts:Date.now()});
  }
  persistir();
  return true;
}
function desbloquear(email){
  var yo=cfg.correo?cfg.correo():null;
  if(!yo)return false;
  cfg.bloqueados[yo]=(cfg.bloqueados[yo]||[]).filter(function(b){return b.email!==email});
  persistir();
  return true;
}
/* Filtra cualquier lista de objetos con campo email/owner quitando bloqueados */
function filtrarVisibles(items,campo){
  campo=campo||'email';
  var bloqueados=correosBloqueados();
  if(!bloqueados.length)return items||[];
  return (items||[]).filter(function(e){
    return bloqueados.indexOf(String(e[campo]||e.owner||'').toLowerCase())===-1;
  });
}

// —— reportes ——
function reportar(tipo,objetivo,motivo){
  var rep={tipo:tipo||'general',objetivo:String(objetivo||''),motivo:String(motivo||'').slice(0,500),
           autor:(cfg.correo?cfg.correo():'')||'anonimo',ts:Date.now(),estado:'pendiente'};
  memoria.reportes=memoria.reportes||[];
  memoria.reportes.push(rep);
  persistir();
  return rep;
}
function reportes(){return memoria.reportes||[]}

// —— persistencia enchufable ——
function persistir(){
  memoria.palabrasProhibidas=cfg.personalizadas;
  memoria.bloqueados=cfg.bloqueados;
  if(cfg.almacenar)cfg.almacenar(memoria);
}
function cargar(datos){
  datos=datos||{};
  if(datos.palabrasProhibidas)cfg.personalizadas=datos.palabrasProhibidas;
  if(datos.bloqueados)cfg.bloqueados=datos.bloqueados;
  if(datos.reportes)memoria.reportes=datos.reportes;
}

window.AFMODERACION={
  init:function(o){cfg.almacenar=(o&&o.almacenar)||null;cfg.correo=(o&&o.correo)||null},
  cargar:cargar,
  esProhibida:esProhibida,agregarProhibida:agregarProhibida,quitarProhibida:quitarProhibida,
  listaProhibidas:listaProhibidas,protegerBuscador:protegerBuscador,
  bloquear:bloquear,desbloquear:desbloquear,estaBloqueado:estaBloqueado,
  correosBloqueados:correosBloqueados,filtrarVisibles:filtrarVisibles,
  reportar:reportar,reportes:reportes
};
})();
