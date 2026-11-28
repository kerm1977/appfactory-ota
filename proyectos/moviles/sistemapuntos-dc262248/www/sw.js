// Autodestruccion: este SW se desregistra a si mismo y limpia todo el cache viejo.
self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){
 e.waitUntil(
  caches.keys().then(function(keys){return Promise.all(keys.map(function(k){return caches.delete(k)}))})
   .then(function(){return self.registration.unregister()})
   .then(function(){return self.clients.matchAll()})
   .then(function(cls){cls.forEach(function(c){c.navigate(c.url)})})
 );
});
self.addEventListener('fetch',function(e){/* pasar todo directo a red */return});
