// Scope the cache to this app on GitHub Pages. Never cache API traffic.
const ROOT=self.registration.scope, PREFIX='mindmap-v4@'+ROOT+'@',CACHE=PREFIX+'4.1.0', HOME=new URL('index.html',ROOT).href;
const assets=['index.html','manifest.json','icon.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.add(new Request(HOME,{cache:'reload'}));
 await Promise.all(assets.slice(1).map(url=>c.add(new Request(url,{cache:'reload'})).catch(()=>{})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.search='';u.hash='';
 const key=u.href===ROOT?HOME:u.href;
 if(!assets.includes(key))return;
 e.respondWith((async()=>{
   const c=await caches.open(CACHE);
   try{
    const r=await fetch(e.request,{cache:'no-cache'});
    if(r.ok){await c.put(key,r.clone()).catch(()=>{});return r}
    return (await c.match(key))||r
   }catch{return (await c.match(key))||Response.error()}
 })())
});
