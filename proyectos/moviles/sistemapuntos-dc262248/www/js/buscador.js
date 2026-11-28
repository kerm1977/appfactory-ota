// buscador.js — motor de busqueda fuzzy con sinonimos.
// Extraido de la matriz (Emprendedores) y generalizado por AppFactory.
// Uso: AFBUSCADOR.buscar(items, consulta, ['campo1','campo2'])
//   — acepta errores de dedo, ignora tildes, busca por digitos de telefono.
// Sinonimos: AFBUSCADOR.alias('venta', ['comercio','tienda']) amplia la consulta.
(function(){
function soloDigitos(s){return (s||'').replace(/\D/g,'')}

/* Normaliza: minusculas y sin acentos ("musica" = "música") */
function norm(s){
  return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
}

/* Distancia de edicion (Levenshtein) para strings cortos */
function levCorto(a,b){
  var m=a.length,n=b.length,prev=[],cur=[];
  for(var j=0;j<=n;j++)prev[j]=j;
  for(var i=1;i<=m;i++){
    cur[0]=i;
    for(var j=1;j<=n;j++){
      cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));
    }
    var t=prev;prev=cur;cur=t;
  }
  return prev[n];
}

/* Fuzzy: cada palabra del campo acepta errores de dedo segun largo */
function coincideFuzzy(campo,q){
  var t=norm(campo);
  if(t.indexOf(q)!==-1)return true;
  if(q.length<4)return false;
  var limite=q.length<=5?1:2;
  var palabras=t.split(/[^a-z0-9]+/);
  for(var i=0;i<palabras.length;i++){
    var w=palabras[i];
    if(Math.abs(w.length-q.length)>limite)continue;
    if(levCorto(q,w.slice(0,q.length))<=limite)return true;
  }
  return false;
}

function campoCoincide(campo,q,qDigitos){
  if(coincideFuzzy(campo,q))return true;
  if(qDigitos.length>=3)return soloDigitos(campo).indexOf(qDigitos)!==-1;
  return false;
}

/* Tabla de sinonimos por rubro — editable en tiempo de ejecucion */
var ALIAS={};
function alias(termino,sinonimos){ALIAS[norm(termino)]=(sinonimos||[]).map(norm)}
function aliasCoincide(a,q){
  var an=norm(a),b=norm(q);
  return b.length>=3&&(an.indexOf(b)!==-1||b.indexOf(an)!==-1);
}
function expandirConsulta(q){
  var terminos=[q];
  Object.keys(ALIAS).forEach(function(t){
    if(aliasCoincide(t,q))terminos=terminos.concat(ALIAS[t]);
    ALIAS[t].forEach(function(s){if(aliasCoincide(s,q))terminos.push(t)});
  });
  return terminos;
}

/* Motor principal: filtra items por los campos dados.
   La consulta se expande con sinonimos; basta un termino que pegue. */
function buscar(items,consulta,campos){
  var q=norm((consulta||'').trim());
  if(!q)return items||[];
  var qDigitos=soloDigitos(consulta);
  var terminos=expandirConsulta(q);
  return (items||[]).filter(function(item){
    return terminos.some(function(t){
      return campos.some(function(c){
        return campoCoincide(item[c],t,qDigitos);
      });
    });
  });
}

/* Dedup visual: mismo id, o mismo nombre con igual telefono/dueno, una sola vez */
function dedupe(lista,camposNombre,campoTel,campoDueno){
  camposNombre=camposNombre||['nombre'];campoTel=campoTel||'telefono';campoDueno=campoDueno||'owner';
  var ids={},claves={};
  return (lista||[]).filter(function(e){
    var id=e.id!=null?'i'+e.id:'';
    if(id&&ids[id])return false;
    var nom=camposNombre.map(function(c){return norm(e[c]||'')}).join('');
    var due=norm(e[campoDueno]||'');
    var c1=nom+'@'+soloDigitos(e[campoTel]||'');
    var c2=nom+'@'+due;
    if(nom&&(claves[c1]||(due&&claves[c2])))return false;
    if(id)ids[id]=1;
    if(nom){claves[c1]=1;if(due)claves[c2]=1;}
    return true;
  });
}

window.AFBUSCADOR={buscar:buscar,dedupe:dedupe,alias:alias,norm:norm,coincideFuzzy:coincideFuzzy};
})();
