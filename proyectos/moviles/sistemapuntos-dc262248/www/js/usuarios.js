var sha256 = function sha256(ascii) {
	function rightRotate(value, amount) {
		return (value>>>amount) | (value<<(32 - amount));
	};
	
	var mathPow = Math.pow;
	var maxWord = mathPow(2, 32);
	var lengthProperty = 'length';
	var i, j; // Used as a counter across the whole file
	var result = '';

	var words = [];
	var asciiBitLength = ascii[lengthProperty]*8;
	
	//* caching results is optional - remove/add slash from front of this line to toggle
	// Initial hash value: first 32 bits of the fractional parts of the square roots of the first 8 primes
	// (we actually calculate the first 64, but extra values are just ignored)
	var hash = sha256.h = sha256.h || [];
	// Round constants: first 32 bits of the fractional parts of the cube roots of the first 64 primes
	var k = sha256.k = sha256.k || [];
	var primeCounter = k[lengthProperty];
	/*/
	var hash = [], k = [];
	var primeCounter = 0;
	//*/

	var isComposite = {};
	for (var candidate = 2; primeCounter < 64; candidate++) {
		if (!isComposite[candidate]) {
			for (i = 0; i < 313; i += candidate) {
				isComposite[i] = candidate;
			}
			hash[primeCounter] = (mathPow(candidate, .5)*maxWord)|0;
			k[primeCounter++] = (mathPow(candidate, 1/3)*maxWord)|0;
		}
	}
	
	ascii += '\x80'; // Append '1' bit (plus zero padding)
	while (ascii[lengthProperty]%64 - 56) ascii += '\x00'; // More zero padding
	for (i = 0; i < ascii[lengthProperty]; i++) {
		j = ascii.charCodeAt(i);
		if (j>>8) return; // ASCII check: only accept characters in range 0-255
		words[i>>2] |= j << ((3 - i)%4)*8;
	}
	words[words[lengthProperty]] = ((asciiBitLength/maxWord)|0);
	words[words[lengthProperty]] = (asciiBitLength)
	
	// process each chunk
	for (j = 0; j < words[lengthProperty];) {
		var w = words.slice(j, j += 16); // The message is expanded into 64 words as part of the iteration
		var oldHash = hash;
		// This is now the "working hash", often labelled as variables a...g
		// (we have to truncate as well, otherwise extra entries at the end accumulate
		hash = hash.slice(0, 8);
		
		for (i = 0; i < 64; i++) {
			var i2 = i + j;
			// Expand the message into 64 words
			// Used below if 
			var w15 = w[i - 15], w2 = w[i - 2];

			// Iterate
			var a = hash[0], e = hash[4];
			var temp1 = hash[7]
				+ (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) // S1
				+ ((e&hash[5])^((~e)&hash[6])) // ch
				+ k[i]
				// Expand the message schedule if needed
				+ (w[i] = (i < 16) ? w[i] : (
						w[i - 16]
						+ (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15>>>3)) // s0
						+ w[i - 7]
						+ (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2>>>10)) // s1
					)|0
				);
			// This is only used once, so *could* be moved below, but it only saves 4 bytes and makes things unreadble
			var temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) // S0
				+ ((a&hash[1])^(a&hash[2])^(hash[1]&hash[2])); // maj
			
			hash = [(temp1 + temp2)|0].concat(hash); // We don't bother trimming off the extra ones, they're harmless as long as we're truncating when we do the slice()
			hash[4] = (hash[4] + temp1)|0;
		}
		
		for (i = 0; i < 8; i++) {
			hash[i] = (hash[i] + oldHash[i])|0;
		}
	}
	
	for (i = 0; i < 8; i++) {
		for (j = 3; j + 1; j--) {
			var b = (hash[i]>>(j*8))&255;
			result += ((b < 16) ? 0 : '') + b.toString(16);
		}
	}
	return result;
};
// Control de usuarios — generado por AppFactory (offline-first).
// SQLite real via sync server — IndexedDB solo como cache offline.
var UF_CAMPOS=[["nombre", "Nombre", "text"], ["apellido1", "Primer apellido", "text"], ["correo", "Correo electrónico", "email"], ["contrasena", "Contraseña", "password"]], UF_SYNC='http://localhost:19709/api/sync/put';
function ufSave(doc){
  if(doc.contrasena){
    if(window.dcodeIO&&dcodeIO.bcrypt){doc.pass_bcrypt=dcodeIO.bcrypt.hashSync(doc.contrasena,10);delete doc.contrasena}
    else doc.contrasena=sha256(doc.contrasena);
  }
  var id='u_'+Date.now();
  fetch(UF_SYNC,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({store:'usuarios',id:id,data:doc})}).then(function(r){
    if(r.ok){ufCache(id,doc);ufMsg('Guardado en la base de datos SQLite')}
    else ufCache(id,doc,true)}).catch(function(){ufCache(id,doc,true)});
}
function ufCache(id,doc,pending){
  try{
    var rq=indexedDB.open('appdb',1);
    rq.onupgradeneeded=function(e){e.target.result.createObjectStore('usuarios')};
    rq.onsuccess=function(e){
      if(pending)doc._pendiente=1;
      e.target.result.transaction('usuarios','readwrite').objectStore('usuarios').put(doc,id);
      if(pending)ufMsg('Guardado offline — se sincroniza al volver la conexión');
    };
  }catch(x){}
}
function ufMsg(m){var el=document.getElementById('uf-msg');if(el)el.textContent=m}
function ufRender(){
  var box=document.getElementById('uf-container');if(!box)return;
  var h='<form id="uf-form">';
  UF_CAMPOS.forEach(function(c){
    h+='<label style="display:block;font-size:.8rem;margin:8px 0 3px">'+c[1]+'</label>';
    var inp='<input name="'+c[0]+'" type="'+c[2]+'" required style="width:100%;padding:8px 12px;border-radius:10px;border:1px solid rgba(120,120,120,.4);background:transparent;color:inherit">';
    if(c[2]==='password')h+='<div style="position:relative">'+inp.replace('width:100%;','width:100%;padding-right:34px;box-sizing:border-box;')+'<button type="button" class="uf-ojo" data-ojo="'+c[0]+'" tabindex="-1" style="position:absolute;right:8px;top:50%;transform:translateY(-50%);background:none;border:0;cursor:pointer;font-size:.95rem;opacity:.7;padding:2px">👁</button></div>';
    else h+=inp;
  });
  h=h;
  h+='<button class="tbtn" type="submit" style="margin-top:12px;width:100%">Registrar usuario</button>'+
     '<div id="uf-msg" style="font-size:.78rem;margin-top:6px;color:#10b981"></div></form>';
  box.innerHTML=h;
  box.querySelectorAll('.uf-ojo').forEach(function(o){
    o.onclick=function(){var inp=document.querySelector('[name="'+o.dataset.ojo+'"]');inp.type=inp.type==='password'?'text':'password'};
  });
  // Validaciones: telefonos solo numeros (+ inmutable al inicio); nombres en Title Case con maximo un espacio
  UF_CAMPOS.forEach(function(c){
    var inp=box.querySelector('[name="'+c[0]+'"]');if(!inp)return;
    if(c[2]==='email'){inp.addEventListener('input',function(){inp.value=inp.value.toLowerCase().replace(/\s+/g,'')});inp.setAttribute('pattern','^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$')}
    if(c[2]==='tel'){inp.setAttribute('inputmode','numeric');inp.addEventListener('input',function(){
      var v=inp.value,mas=v.charAt(0)==='+'?'+':'';
      inp.value=mas+v.replace(/[^0-9]/g,'');
    });}
    if(/^(nombre|primer_nombre|segundo_nombre|apellido|primer_apellido|segundo_apellido)$/.test(c[0])){
      inp.addEventListener('input',function(){
        var v=inp.value.replace(/[^a-zA-ZáéíóúñüÁÉÍÓÚÑÜ ]/g,'').replace(/\s+/g,' ');
        var partes=v.split(' ');
        if(partes.length>2)v=partes[0]+' '+partes.slice(1).join('');
        inp.value=v.toLowerCase().replace(/(^|\s)([a-záéíóúñü])/g,function(m,p,l){return p+l.toUpperCase()});
      });
    }
  });
  document.getElementById('uf-form').onsubmit=function(ev){
    ev.preventDefault();
    var d={};
    UF_CAMPOS.forEach(function(c){d[c[0]]=this.elements[c[0]].value},this);
    ufSave(d);this.reset();
  };
}
document.addEventListener('DOMContentLoaded',ufRender);
