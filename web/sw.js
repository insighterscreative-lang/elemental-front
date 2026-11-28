// sirve el juego desde lo descargado por la pantalla de actualizacion
const CACHE='ef-juego';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.includes('/juego/'))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);const k=u.origin+u.pathname;const hit=await c.match(k);if(hit&&!u.search.includes('v='))return hit;try{return await fetch(e.request);}catch(x){return hit||Response.error();}})());});
