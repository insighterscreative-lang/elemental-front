// sirve el juego desde lo descargado por la pantalla de actualizacion (con soporte de saltos para musica y video)
const CACHE='ef-juego';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function parcial(hit,range){const buf=await hit.arrayBuffer();const n=buf.byteLength;const m=/bytes=(\d*)-(\d*)/.exec(range||'');if(!m)return hit;
 let a=m[1]===''?n-(+m[2]):+m[1],b=m[2]===''||m[1]===''?n-1:+m[2];a=Math.max(0,a);b=Math.min(n-1,b);if(a>b)return new Response(null,{status:416,headers:{'content-range':'bytes */'+n}});
 return new Response(buf.slice(a,b+1),{status:206,headers:{'content-type':hit.headers.get('content-type')||'application/octet-stream','content-range':`bytes ${a}-${b}/${n}`,'content-length':String(b-a+1),'accept-ranges':'bytes'}});}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.includes('/juego/'))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE);const k=u.origin+u.pathname;const hit=await c.match(k);
  if(hit&&!u.search.includes('v=')){const r=e.request.headers.get('range');return r?parcial(hit,r):hit;}
  try{return await fetch(e.request);}catch(x){return hit||Response.error();}})());});
