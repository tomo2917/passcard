const CACHE = "passcard-v1";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-180.png"];

self.addEventListener("install", function(e){
  e.waitUntil(
    caches.open(CACHE).then(function(c){ return c.addAll(ASSETS); }).then(function(){ return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function(e){
  if(e.request.mode === "navigate"){
    // 画面表示はネット優先（更新を拾う）、オフライン時はキャッシュ
    e.respondWith(
      fetch(e.request).then(function(r){
        const copy = r.clone();
        caches.open(CACHE).then(function(c){ c.put("./index.html", copy); });
        return r;
      }).catch(function(){ return caches.match("./index.html"); })
    );
  }else{
    e.respondWith(
      caches.match(e.request).then(function(r){ return r || fetch(e.request); })
    );
  }
});
