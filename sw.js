/* Сначала свежая версия из сети, без интернета — сохранённая копия */
const C='chess-kingdom',FILES=["./", "rules.js", "voice/list.js", "fonts.css", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png", "fonts/nunito-cyrillic-700-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-cyrillic-900-normal.woff2", "fonts/nunito-latin-900-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
/* голос Квика докачиваем в фоне: игра работает сразу, а потом говорит и без интернета */
async function voices(){const c=await caches.open(C),r=await c.match('voice/list.js');if(!r)return;const n=[...new Set((await r.text()).match(/:\d+/g))].map(x=>`voice/${x.slice(1)}.mp3`);
 for(let i=0;i<n.length;i+=6)await Promise.all(n.slice(i,i+6).map(async f=>{if(!await c.match(f))try{await c.add(f)}catch(_){}}))}
/* Safari просит звук кусками, поэтому отдаём нужный кусок из целого файла */
async function voice(r){const c=await caches.open(C),u=r.url.split('?')[0];let a=await c.match(u);if(!a){a=await fetch(u);if(!a.ok)return a;await c.put(u,a.clone())}
 const g=/bytes=(\d+)-(\d*)/.exec(r.headers.get('range')||'');if(!g)return a;const b=await a.arrayBuffer(),s=+g[1],e=Math.min(g[2]?+g[2]:b.byteLength-1,b.byteLength-1);
 return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${s}-${e}/${b.byteLength}`,'Content-Length':e-s+1}})}
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data==='voices')e.waitUntil(voices())});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(/\/voice\/\d+\.mp3$/.test(new URL(r.url).pathname))return e.respondWith(voice(r));
 e.respondWith((async()=>{const c=await caches.open(C),hit=()=>c.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?c.match('./'):undefined));
  const net=fetch(r,{cache:'no-cache'}).then(async a=>{if(a.ok)await c.put(r,a.clone());return a});
  /* при плохой связи не ждём дольше 4 секунд */
  const slow=new Promise(ok=>setTimeout(async()=>ok(await hit()),4000));
  try{return await Promise.race([net,slow])||await net}catch(_){return await hit()||Response.error()}})())});
