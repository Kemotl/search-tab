/* Kemo service worker: offline app shell + offline songs (served with Range support). */
const V='v31',SHELL='kemo-shell-'+V,STATIC='kemo-static',SONGS='kemo-songs',MEDIA='kemo-media',FONTS='kemo-fonts';
const SHELL_FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','sasd.jpg','car.jpg','lyrics.json','style.css','js/data-tracks.js','js/data-sync.js','js/early.js','js/core.js','js/audio.js','js/tools.js','js/phone-settings.js','js/lyrics-sync.js','js/extras.js','js/features.js','js/lyric-style.js','js/sync-pin.js','js/keyvault.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(MEDIA).then(c=>c.add(new Request('car.mp4',{cache:'reload'}))).catch(()=>{}));e.waitUntil(caches.open(SHELL).then(c=>Promise.all(SHELL_FILES.map(f=>c.add(new Request(f,{cache:'reload'})).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.open(SONGS).then(async c=>{for(const k of await c.keys()){const m=/^(.*\/)(\d+\.mp3)$/.exec(new URL(k.url).pathname.length?k.url:'');if(m&&!/\/songs\//.test(k.url)){const r=await c.match(k);if(r)await c.put(new URL('songs/'+m[2],k.url).href,r);await c.delete(k)}}}).catch(()=>{}));e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('kemo-shell-')&&k!==SHELL).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const KEY=r=>{const u=new URL(r.url);return u.origin+(r.mode==='navigate'?'/':u.pathname)};
async function netFirst(r){const p=fetch(r);p.catch(()=>{});const to=new Promise((_,j)=>setTimeout(()=>j(new Error('timeout')),4500));try{const res=await Promise.race([p,to]);if(res&&res.ok&&res.status===200){const c=await caches.open(SHELL);c.put(KEY(r),res.clone())}return res}catch(err){const m=await caches.match(KEY(r));if(m)return m;if(r.mode==='navigate'){const i=await caches.match('index.html')||await caches.match('./');if(i)return i}return p}}
async function fnt(r){const c=await caches.open(FONTS),m=await c.match(r);const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>null);return m||(await net)||Response.error()}
async function swr(r){const c=await caches.open(STATIC),m=await c.match(r);const net=fetch(r).then(res=>{if(res&&res.status===200)c.put(r,res.clone());return res}).catch(()=>null);return m||(await net)||Response.error()}
async function song(r,u,cn){const c=await caches.open(cn||SONGS),hit=await c.match(u.origin+u.pathname)||await c.match(u.origin+u.pathname.replace('/songs/','/'));if(!hit)return fetch(r);
 const rg=r.headers.get('range');const blob=await hit.blob(),size=blob.size,type=hit.headers.get('Content-Type')||(cn?'video/mp4':'audio/mpeg');
 if(!rg)return new Response(blob,{status:200,headers:{'Content-Type':type,'Content-Length':String(size),'Accept-Ranges':'bytes'}});
 const m=/bytes=(\d*)-(\d*)/.exec(rg);let s=m&&m[1]!==''?+m[1]:0,e=m&&m[2]!==''?+m[2]:size-1;if(m&&m[1]===''&&m[2]!==''){s=Math.max(0,size-+m[2]);e=size-1}
 if(s>=size||e<s)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});e=Math.min(e,size-1);
 return new Response(blob.slice(s,e+1),{status:206,headers:{'Content-Type':type,'Content-Length':String(e-s+1),'Content-Range':`bytes ${s}-${e}/${size}`,'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin){if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(fnt(r));return}const p=u.pathname;
 if(/\/(?:car|bg\/[\w-]+)\.mp4$/i.test(p)){e.respondWith(song(r,u,MEDIA));return}
 if(/\.mp3$/i.test(p)){e.respondWith(song(r,u));return}
 if(r.mode==='navigate'||p==='/'||/\/(index\.html|lyrics\.json|manifest\.webmanifest)$/.test(p)||/\.(?:js|css)$/i.test(p)){e.respondWith(netFirst(r));return}
 if(/\.(?:jpg|jpeg|png|webp|svg|woff2?)$/i.test(p)){e.respondWith(swr(r))}});
