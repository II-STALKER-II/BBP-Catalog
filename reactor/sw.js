const key='fd-reactor-journal-92'
const local='workshop/1559212036.webp workshop/2545327648.webp workshop/1828439124.webp workshop/2276010135.webp workshop/2651195301.webp workshop/2116157322.webp workshop/2572331007.webp workshop/1602372402.webp workshop/1710977250.webp workshop/2937138060.webp workshop/3858988297.webp workshop/3650413923.webp workshop/3650419938.webp workshop/3650420724.webp workshop/3650421522.webp workshop/3650425662.webp workshop/3650428508.webp workshop/3650427217.webp workshop/3848577095.webp index.html mods.html vehicles.html rules.html portal.html portal.js modules.js studio.js catalog.html catalog.js app.webmanifest style.css portal.css reactor7.css reactor8.css journal.css reactor9.css fd-server-logo.webp journal.js theme.js app7.js main.js fd192.png fd512.png ram.webp truck.webp bike.webp isle.webp tiles.webp Oswald_700Bold.ttf'.split(' ').map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(local)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 const u=new URL(req.url);u.search='';u.hash=''
 if(u.href===self.registration.scope)u.pathname+='index.html'
 if(!local.includes(u.href)){
  if(req.mode==='navigate')e.respondWith(fetch(req).catch(()=>new Response('<meta charset="utf-8"><meta name="viewport" content="width=device-width"><p>Для цього розділу потрібне з’єднання з інтернетом.</p><a href="./">Головна FINAL DAWN</a>',{headers:{'Content-Type':'text/html;charset=UTF-8'}})))
  return
 }
 e.respondWith((async()=>{
 const cache=await caches.open(key)
 try{const res=await fetch(req,{cache:'no-cache'});if(res.ok&&!res.redirected)await cache.put(u.href,res.clone());return res}
 catch{return await cache.match(u.href)||Response.error()}
 })())
})
