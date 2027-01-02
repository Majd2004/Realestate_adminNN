/* Each installation serves only its verified shell, scoped to this app path. */
const BUILD='studio-68749d6fbd5d46f5';
const SCOPE=self.registration.scope;
const BASE=new URL(SCOPE);
const PREFIX='property-admin-scoped-v2-'+encodeURIComponent(BASE.href)+'::';
const CACHE=PREFIX+BUILD;
const HASHES={"admin.css":"455d537d67bea77777b6729161cc32009adb785207c90ceee5bbbbb75b4a0da9","admin.js":"2c00ef1c3d52c752d68bf115a800bf323e5a9e65d8d27f67ba33f572642469f9","customer-preview.html":"36f437ab323f195deb93fa8d29a1f333630beb9cca4407671cf84dba138dc9d8","icon-192.png":"bdab69ecd40f85782a15cd670bce10fb4d4ebb7f0f5976e5f1b1ec1732d67f4d","icon-512.png":"68f61041ec6dca2fc821cf6d7170262e67d8dfc1915131022e055799c81d54f3","index.html":"67a64134986706b81ce49d4d2601f32ae6743d8948d57f320859d0489040a617","manifest.json":"c93c14d9ca6975e6cce8bda802f9414b120c46a43f3306868aa2cc9089e86041"};
const INDEX=new URL('index.html',BASE).href;
const ASSETS=new Map(Object.entries(HASHES).map(([name,hash])=>[new URL(name,BASE).href,hash]));
const toHex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
async function checkedFetch(url,hash){
 const ctrl=typeof AbortController==='function'?new AbortController():null;let timeout;
 const work=(async()=>{
   const r=await fetch(url===INDEX?BASE.href:url,{cache:'no-store',credentials:'omit',redirect:url.endsWith('.html')?'follow':'error',...(ctrl?{signal:ctrl.signal}:{})});
   if(new URL(r.url).origin!==BASE.origin||!r.ok||r.type==='opaque'||r.headers.has('set-cookie'))throw Error('Asset not available');
   const bytes=await r.clone().arrayBuffer();
   if(toHex(await crypto.subtle.digest('SHA-256',bytes))!==hash)throw Error('Build bytes mismatch');
   return r.redirected?new Response(bytes,{headers:{'Content-Type':'text/html; charset=utf-8'}}):r;
 })();
 try{return await Promise.race([work,new Promise((_,reject)=>{timeout=setTimeout(()=>{ctrl?.abort();reject(Error('Asset timeout'))},12000)})])}finally{clearTimeout(timeout)}
}
async function install(){
 const c=await caches.open(CACHE);
 try{for(const [url,hash] of ASSETS){const r=await checkedFetch(url,hash);await c.put(url,r)}}catch(err){await caches.delete(CACHE);throw err}
 // No skipWaiting here: leave an installed update waiting while the owner edits.
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('message',event=>{
 const local=event.source?.url&&event.source.url.startsWith(SCOPE);
 if(event.data?.type==='PROPERTY_ACTIVATE_UPDATE'&&local)event.waitUntil(self.skipWaiting());
 if(event.data?.type==='PROPERTY_SHELL_STATUS'&&local&&event.ports?.[0])event.waitUntil((async()=>{
  const port=event.ports[0];let cached=0,known=false;
  try{const keys=await caches.keys();known=true;if(keys.includes(CACHE)){const c=await caches.open(CACHE);for(const url of ASSETS.keys())if(await c.match(url))cached++}}catch{known=false}
  port.postMessage({type:'PROPERTY_SHELL_STATUS',build:BUILD,scope:SCOPE,total:ASSETS.size,cached:known?cached:null});
 })());
});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Only this scope's version caches. Never touch old broad/other app caches.
 const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
function unavailable(){return new Response('نسخة التطبيق غير متاحة أو غير متطابقة. اتصل بالإنترنت وأعد فتح التطبيق بعد تثبيت تحديث موثوق.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})}
async function asset(url){
 const c=await caches.open(CACHE),hit=await c.match(url);
 if(hit)return hit; // only the verified build's cache, never a global caches.match
 try{const r=await checkedFetch(url,ASSETS.get(url));await c.put(url,r.clone());return r}catch{return unavailable()}
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==BASE.origin||!u.href.startsWith(SCOPE)||req.headers.has('authorization'))return;
 // Serve shell + JS/CSS from the same verified release even on a network that is
 // online but serving newer bytes, 5xx or stale CDN files. The query isn't data.
 if(req.mode==='navigate'&&(u.pathname===BASE.pathname||u.pathname===new URL(INDEX).pathname)){event.respondWith(asset(INDEX));return}
 if(u.pathname===new URL('customer-preview',BASE).pathname){event.respondWith(asset(new URL('customer-preview.html',BASE).href));return}
 if(ASSETS.has(u.href)){event.respondWith(asset(u.href))}
 // Runtime media/requests, external URLs, unrelated pages: untouched, uncached.
});
