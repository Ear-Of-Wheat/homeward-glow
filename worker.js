const prefix='maisui-'+self.registration.scope+'-'
const cacheName=prefix+version
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(urls.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
   const cache=await caches.open(cacheName)
   const key=e.request.mode==='navigate'?new URL('index.html',self.registration.scope).href:e.request
   return await cache.match(key,{ignoreVary:true})||fetch(e.request)
 })())
})

