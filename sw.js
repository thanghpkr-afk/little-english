const C='little-english-v36';
const CORE=['./','./index.html','./rooms.js','./sounds.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(
  caches.open(C).then(c=>Promise.all(CORE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting())
));
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('little-english-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())
));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  if(e.request.mode==='navigate'){
    e.respondWith(
      fetch(e.request).then(r=>{
        if(!r.ok)throw Error('network');
        const copy=r.clone();
        caches.open(C).then(c=>c.put('./index.html',copy)).catch(()=>{});
        return r;
      }).catch(()=>caches.match('./index.html'))
    );
  }else{
    e.respondWith(
      caches.match(e.request,{ignoreSearch:true}).then(cached=>{
        const net=fetch(e.request).then(r=>{
          if(r&&r.ok){const copy=r.clone();caches.open(C).then(c=>c.put(e.request,copy)).catch(()=>{})}
          return r;
        }).catch(()=>cached);
        return cached||net;
      })
    );
  }
});
