/* Сначала свежая версия из сети, без интернета — сохранённая копия */
const C='chess-kingdom',FILES=["./", "rules.js", "fonts.css", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png", "fonts/nunito-cyrillic-700-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-cyrillic-900-normal.woff2", "fonts/nunito-latin-900-normal.woff2", "fonts/pixelify-sans-cyrillic-600-normal.woff2", "fonts/pixelify-sans-latin-600-normal.woff2", "fonts/pixelify-sans-cyrillic-700-normal.woff2", "fonts/pixelify-sans-latin-700-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(C),hit=()=>c.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?c.match('./'):undefined));
  const net=fetch(r,{cache:'no-cache'}).then(async a=>{if(a.ok)await c.put(r,a.clone());return a});
  /* при плохой связи не ждём дольше 4 секунд */
  const slow=new Promise(ok=>setTimeout(async()=>ok(await hit()),4000));
  try{return await Promise.race([net,slow])||await net}catch(_){return await hit()||Response.error()}})())});
