// Exportadores reales — generado por AppFactory. Offline, integrados con SQLite embebido.
(function(){
var SYNC='http://localhost:19700/api/sync/all';
var EXBASE=(document.currentScript&&document.currentScript.src?document.currentScript.src:location.href).replace(/[^\/]*$/,'');
if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc=EXBASE+'pdf.worker.min.js';
function dl(nombre,contenido,tipo){
  var blob=contenido instanceof Blob?contenido:new Blob([contenido],{type:tipo||'application/octet-stream'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombre;a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href)},2500);
}
function sqlite(){
  if(window.AFSQLITE_INIT)return window.AFSQLITE_INIT();
  return Promise.reject(new Error('SQLite embebido no está inicializado'));
}
function all(){
  return sqlite().then(function(q){return q.all()}).catch(function(){
    return fetch(SYNC).then(function(r){return r.json()});
  });
}
function put(store,id,data){
  return sqlite().then(function(q){
    return Promise.resolve(q.run('INSERT OR REPLACE INTO doc VALUES (?,?,?,?)',[String(store),String(id),JSON.stringify(data),Date.now()])).then(function(){return true});
  }).catch(function(){
    return fetch('http://localhost:19700/api/sync/put',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({store:store,id:id,data:data})}).then(function(){return true});
  });
}
function lineas(){
  var out=[];
  document.querySelectorAll('.tx-card,.tcard2,.trow2,.critem').forEach(function(c){
    var t=c.textContent.replace(/\s+/g,' ').trim();if(t)out.push(t);
  });
  if(!out.length)out=[document.title||'Export'];
  return out;
}
function drawCanvas(formato){
  var ls=lineas(),cv=document.createElement('canvas');
  cv.width=900;cv.height=Math.max(560,ls.length*34+140);
  var x=cv.getContext('2d');
  x.fillStyle='#ffffff';x.fillRect(0,0,cv.width,cv.height);
  x.fillStyle='#111827';x.font='bold 28px system-ui';x.fillText(document.title||'Export',42,62);
  x.font='16px system-ui';
  ls.forEach(function(t,i){x.fillText(t.slice(0,96),42,112+i*34)});
  cv.toBlob(function(b){dl('export.'+formato,b,formato==='jpg'?'image/jpeg':'image/png')},formato==='jpg'?'image/jpeg':'image/png',.92);
}
window.expPNG=function(){drawCanvas('png')};
window.expJPG=function(){drawCanvas('jpg')};
window.expPDF=function(){
  if(!(window.jspdf&&window.jspdf.jsPDF))return console.error('[pdf] jsPDF no está cargado');
  var doc=new window.jspdf.jsPDF({unit:'pt',format:'a4'}),ls=lineas(),y=70;
  doc.setFontSize(18);doc.text(document.title||'Export',42,y);y+=34;doc.setFontSize(11);
  ls.forEach(function(t){
    var partes=doc.splitTextToSize(t,510);
    partes.forEach(function(p){
      if(y>790){doc.addPage();y=55}
      doc.text(p,42,y);y+=18;
    });y+=7;
  });
  doc.save('export.pdf');
};
window.impPDF=function(){
  return new Promise(function(res){
    var inp=document.createElement('input');inp.type='file';inp.accept='.pdf,application/pdf';
    inp.onchange=function(){
      var f=inp.files[0];if(!f)return res(0);
      var rd=new FileReader();
      rd.onload=function(){
        var buf=rd.result;
        if(!window.pdfjsLib)return res(0);
        pdfjsLib.getDocument({data:buf.slice(0)}).promise.then(function(pdf){
          var paginas=[],cadena=Promise.resolve();
          for(var p=1;p<=pdf.numPages;p++)(function(n){
            cadena=cadena.then(function(){return pdf.getPage(n)}).then(function(pg){
              return pg.getTextContent().then(function(tx){
                paginas.push(tx.items.map(function(i){return i.str}).join(' '));
              });
            });
          })(p);
          cadena.then(function(){
            var texto=paginas.join('\n\n'),bin='',bytes=new Uint8Array(buf);
            for(var i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode.apply(null,bytes.subarray(i,i+8192));
            put('documentos','pdf-'+Date.now(),{tipo:'pdf',nombre:f.name,paginas:pdf.numPages,texto:texto,contenido_base64:btoa(bin),ts:Date.now()}).then(function(){res(1)});
          }).catch(function(){res(0)});
        }).catch(function(){res(0)});
      };
      rd.readAsArrayBuffer(f);
    };
    inp.click();
  });
};
window.impImagen=function(){
  return new Promise(function(res){
    var inp=document.createElement('input');inp.type='file';inp.accept='image/png,image/jpeg';
    inp.onchange=function(){
      var f=inp.files[0];if(!f)return res(0);
      var rd=new FileReader();
      rd.onload=function(){
        put('imagenes','img-'+Date.now(),{nombre:f.name,tipo:f.type,data_url:rd.result,ts:Date.now()}).then(function(){res(1)});
      };
      rd.readAsDataURL(f);
    };
    inp.click();
  });
};
function sqlEsc(s){return String(s==null?'':s).replace(/'/g,"''")}
window.expSQL=function(){
  return all().then(function(data){
    var sql='-- SQLite export AppFactory — '+new Date().toISOString()+'\n';
    sql+='CREATE TABLE IF NOT EXISTS doc(store TEXT NOT NULL,doc_id TEXT NOT NULL,data TEXT NOT NULL,updated INTEGER NOT NULL,PRIMARY KEY(store,doc_id));\n';
    Object.keys(data).forEach(function(store){
      Object.keys(data[store]).forEach(function(id){
        sql+="INSERT OR REPLACE INTO doc(store,doc_id,data,updated) VALUES ('"+sqlEsc(store)+"','"+sqlEsc(id)+"','"+sqlEsc(JSON.stringify(data[store][id]))+"',"+Date.now()+");\n";
      });
    });
    dl('export.sql',sql,'application/sql');
  });
};
window.impSQL=function(){
  return new Promise(function(res){
    var inp=document.createElement('input');inp.type='file';inp.accept='.sql';
    inp.onchange=function(){
      var f=inp.files[0];if(!f)return res(0);
      var rd=new FileReader();
      rd.onload=function(){
        var txt=rd.result,n=0,prom=[],re=/INSERT OR REPLACE INTO doc\([^)]*\) VALUES \('((?:[^']|'')*)','((?:[^']|'')*)','((?:[^']|'')*)'(?:,\d+)?\);/g,m;
        while((m=re.exec(txt))){
          (function(store,id,data){prom.push(put(store.replace(/''/g,"'"),id.replace(/''/g,"'"),JSON.parse(data.replace(/''/g,"'"))).then(function(){n++}));})(m[1],m[2],m[3]);
        }
        Promise.all(prom).then(function(){res(n)});
      };
      rd.readAsText(f);
    };
    inp.click();
  });
};
window.expJSON=function(){
  return all().then(function(data){dl('export.json',JSON.stringify(data,null,1),'application/json')});
};
window.impJSON=function(){
  return new Promise(function(res){
    var inp=document.createElement('input');inp.type='file';
    inp.onchange=function(){
      var f=inp.files[0];if(!f)return res(0);
      var rd=new FileReader();
      rd.onload=function(){
        try{
          var data=JSON.parse(rd.result),prom=[],n=0;
          // formato latribu: {personas:[...]} → tablas relacionales hikers/hiker_points
          if(data&&data.personas&&data.personas.length&&window.afPuntos){
            window.afPuntos.con(function(q0){return q0.query('SELECT 1',[])}).then(function(){return sqlite()}).then(function(q){
              var seq=Promise.resolve();
              data.personas.forEach(function(p){
                seq=seq.then(function(){
                  var cd=String(p.cedula||'').replace(/\D/g,'');
                  if(!cd)return null;
                  return q.query('SELECT id FROM hikers WHERE cedula=?',[cd]).then(function(ex){
                    if(!ex.length){
                      return q.run('INSERT INTO hikers(cedula,nombre_completo,telefono,fecha_nacimiento,tipo_sangre,alergias,pin_secreto,pasaporte,tarjeta,enfermedades,contacto_emergencia,tel_emergencia,estado,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                        [cd,p.nombre_completo||'',p.telefono||'',p.fecha_nacimiento||'',p.tipo_sangre||'',p.alergias||'',p.pin_secreto||'',p.pasaporte||'',p.card_email||p.tarjeta||'',p.enfermedades_cronicas||p.enfermedades||'',p.contacto_emergencia_nombre||p.contacto_emergencia||'',p.contacto_emergencia_telefono||p.tel_emergencia||'',p.status||p.estado||'Activo',p.registrado||null]);
                    }
                  }).then(function(){
                    var cadena=Promise.resolve();
                    (p.movimientos||p.movs||[]).forEach(function(mv){
                      cadena=cadena.then(function(){
                        var _pts=mv.puntos!=null?mv.puntos:mv.points;var _f=mv.fecha?String(mv.fecha).replace(' ','T'):(mv.created_at||'');
                        return q.query('SELECT id FROM hiker_points WHERE cedula=? AND points=? AND tipo=? AND COALESCE(detalle,"")=? AND COALESCE(created_at,"")=?',[cd,_pts,mv.tipo,mv.detalle||'',_f]).then(function(dup){
                          if(dup.length)return null;
                          n++;
                          return q.run('INSERT INTO hiker_points(cedula,points,tipo,detalle,created_by,created_at) VALUES(?,?,?,?,?,?)',
                            [cd,mv.puntos!=null?mv.puntos:mv.points,mv.tipo,mv.detalle||null,mv.operador||mv.created_by||'importado',mv.fecha?String(mv.fecha).replace(' ','T'):(mv.created_at||null)]);
                        });
                      });
                    });
                    return cadena;
                  });
                });
              });
              return seq.then(function(){res(data.personas.length)});
            }).catch(function(e){console.error(e);res(0)});
            return;
          }

          Object.keys(data).forEach(function(store){Object.keys(data[store]).forEach(function(id){
            prom.push(put(store,id,data[store][id]).then(function(){n++}));
          })});
          Promise.all(prom).then(function(){res(n)});
        }catch(e){res(0)}
      };
      rd.readAsText(f);
    };
    inp.click();
  });
};
function blob64(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result||'').split(',')[1]||'')};r.onerror=rej;r.readAsDataURL(blob)})}
function compartirSQLite(blob,nombre){nombre=nombre||'tablamagica.db';var archivo=new File([blob],nombre,{type:'application/x-sqlite3'});if(navigator.canShare&&navigator.canShare({files:[archivo]}))return navigator.share({files:[archivo],title:'Base de datos TABLAMAGICA'}).then(function(){return true}).catch(function(){return false});var cp=window.Capacitor&&window.Capacitor.Plugins,fs=cp&&cp.Filesystem,sh=cp&&cp.Share;if(fs&&sh)return blob64(blob).then(function(b64){return fs.writeFile({path:nombre,data:b64,directory:'CACHE',recursive:true}).then(function(out){return sh.share({title:'Base de datos TABLAMAGICA',url:out.uri,dialogTitle:'Enviar base de datos por WhatsApp'}).then(function(){return true}).catch(function(){return false})})}).catch(function(){return false});window.open('https://wa.me/?text='+encodeURIComponent('Base tablamagica.db descargada. Adjuntala desde Archivos/Documentos.'),'_blank');return Promise.resolve(false)}
window.expSQLite=function(){
  return sqlite().then(function(q){
    return q.flush().then(function(){
      return Promise.resolve(q.exportBytes()).then(function(bytes){
        var ahora=new Date(),pad=function(x){return String(x).padStart(2,'0')},stamp=ahora.getFullYear()+pad(ahora.getMonth()+1)+pad(ahora.getDate())+'_'+pad(ahora.getHours())+pad(ahora.getMinutes())+pad(ahora.getSeconds()),nombre='tablamagica_'+stamp+'.db',blob=new Blob([bytes],{type:'application/x-sqlite3'});dl(nombre,blob,'application/x-sqlite3');q.put('meta','export_db_'+Date.now(),{archivo:nombre,fecha:Date.now(),bytes:blob.size});return compartirSQLite(blob,nombre);
      });
    });
  });
};
window.impSQLite=function(){
  return new Promise(function(res){
    var inp=document.createElement('input');inp.type='file';inp.accept='.db,.sqlite,.sqlite3';
    inp.onchange=function(){
      var f=inp.files[0];if(!f)return res(0);
      var rd=new FileReader();
      rd.onload=function(){
        sqlite().then(function(q){return q.importBytes(rd.result)}).then(function(){res(1)}).catch(function(){res(0)});
      };
      rd.readAsArrayBuffer(f);
    };
    inp.click();
  });
};
window.expTXT=function(){
  return all().then(function(data){
    var out='Export TXT — '+new Date().toLocaleString()+'\n\n';
    Object.keys(data).forEach(function(store){out+='== '+store+' ==\n';Object.keys(data[store]).forEach(function(id){out+='['+id+'] '+JSON.stringify(data[store][id])+'\n'});out+='\n'});
    dl('export.txt',out,'text/plain');
  });
};
window.expWhatsApp=function(){
  window.open('https://wa.me/?text='+encodeURIComponent(lineas().slice(0,20).join('\n')),'_blank');
};
})();
