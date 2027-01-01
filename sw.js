/* Opens offline; online it always takes the newest version. */
const V='ua-d300e5f0',SHELL=['./','config.js','backend.js','vendor/supabase.js','manifest.webmanifest','icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ua-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const keep=async(rq,rs)=>{if(rs&&(rs.ok||rs.type==='opaque'))(await caches.open(V)).put(rq,rs.clone());return rs};
self.addEventListener('fetch',e=>{const rq=e.request,u=new URL(rq.url);if(rq.method!=='GET')return;
 const own=u.origin===location.origin,lib=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname);if(!own&&!lib||/^\/(rest|auth|realtime)\//.test(u.pathname))return;
 if(rq.mode==='navigate'&&!/\/(index\.html)?$/.test(u.pathname))return; /* other pages (connect, privacy) always come from the network */
 const key=rq.mode==='navigate'?new Request('./'):rq;
 if(lib||/\/(cities|world)\.json$|\/vendor\/fonts\//.test(u.pathname)){e.respondWith(caches.match(rq).then(c=>c||fetch(rq).then(r=>keep(rq,r))));return}
 e.respondWith((async()=>{const c=await caches.match(key,{ignoreSearch:true}),net=fetch(rq.mode==='navigate'?rq.url:rq,{cache:'no-cache'}).then(r=>keep(key,r));if(!c)return net;
  net.catch(()=>{});return Promise.race([net.then(r=>r.ok?r:c).catch(()=>c),new Promise(r=>setTimeout(()=>r(c),4000))])})())});

/* Notifications */
self.addEventListener('push',e=>{let m={};try{m=e.data.json()}catch(x){}e.waitUntil(self.registration.showNotification(m.t||'Ultimate App',{body:m.b||'',tag:m.k||'ua',renotify:true,icon:/^[a-z]+-[a-z]+$/.test(m.i||'')&&m.i!=='black-white'?`icons/u/${m.i}-192.png`:'icons/icon-192.png',badge:'icons/badge.png',data:{go:m.go||'home'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const go=(e.notification.data||{}).go||'home';e.waitUntil((async()=>{const L=await clients.matchAll({type:'window',includeUncontrolled:true}),c=L.find(x=>x.url.startsWith(self.registration.scope)&&!/privacy/.test(x.url));if(c){try{await c.focus();c.postMessage({go});return}catch(x){}}await clients.openWindow('./?go='+go)})())});
