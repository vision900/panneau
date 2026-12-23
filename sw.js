// garde une copie de la page : internet d'abord (pour les mises à jour), la copie sinon
const CACHE='panneau-1',FILES=['./','app.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||url.origin!==location.origin)return;
  // seule la page de l'application est copiée sous './', jamais une page voisine
  const nav=e.request.mode==='navigate',scope=new URL('./',location).pathname;
  if(nav&&url.pathname!==scope&&url.pathname!==scope+'index.html')return;
  const key=nav?'./':e.request;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const r=await fetch(e.request,{cache:'no-cache',signal:AbortSignal.timeout(4000)});
      if(r.ok){await cache.put(key,r.clone());return r}
      return (await cache.match(key))||r;
    }catch(err){return (await cache.match(key))||Response.error()}
  })());
});
