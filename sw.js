/* INCI Captura · IBISA — service worker (solo cachea el código, NUNCA toca los datos) */
var CACHE = 'inci-captura-2026.07.01.1130';
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png']);
  }));
  self.skipWaiting();
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var url = new URL(e.request.url);
  if(e.request.method !== 'GET' || url.origin !== location.origin) return; /* Gemini y todo lo externo pasa directo */
  if(e.request.mode === 'navigate'){
    e.respondWith(fetch(e.request).then(function(r){
      var cl = r.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, cl); }); return r;
    }).catch(function(){ return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(e.request).then(function(r){
    return r || fetch(e.request).then(function(res){
      var cl = res.clone(); caches.open(CACHE).then(function(c){ c.put(e.request, cl); }); return res;
    });
  }));
});
