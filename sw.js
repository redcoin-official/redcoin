const CACHE = 'redcoin-v2';
const ASSETS = ['./', './index.html', './favicon.png', './manifest.json'];

self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(ASSETS).catch(function(){}); }));
  self.skipWaiting();
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }));
  self.clients.claim();
});
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  if(e.request.url.indexOf('firebase') !== -1) return;
  if(e.request.mode === 'navigate' || e.request.url.indexOf('index.html') !== -1){
    // сначала интернет, кэш — только если нет сети
    e.respondWith(
      fetch(e.request).then(function(res){
        const cp = res.clone();
        caches.open(CACHE).then(function(c){ c.put(e.request, cp); });
        return res;
      }).catch(function(){
        return caches.match(e.request).then(function(r){ return r || caches.match('./index.html'); });
      })
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function(hit){
      return hit || fetch(e.request).then(function(res){
        if(res && res.ok){
          const cp = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, cp); });
        }
        return res;
      });
    })
  );
});
