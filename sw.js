// 離線功能。每次更新課程要改 V，手機才會拿到新版。
const V='v60';
const FILES=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
 ...['index.html','scene.js','lesson.js','audio.js'].map(f=>'lesson1/'+f),
 ...['index.html','scene.js','lines.js','engine.js','words.js','wasure.js','kit.js','story.js','audio.js'].map(f=>'lesson2/'+f),
 ...['index.html','scene3.js','lines3.js','story3.js','audio3.js'].map(f=>'lesson3/'+f),
 ...['index.html','scene4.js','lines4.js','story4.js','audio4.js'].map(f=>'lesson4/'+f),'anime/index.html','clips/index.html','map/index.html','map/levels.js','ep/index.html','ep/art.js','ep/data.js','ep/run.js','ep/words.js','ep/readings.js',
 ...['index.html','app.js','words.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(f=>'tango/'+f),
 ...['index.html','city.css','cal.js','script1.js','script2.js','core.js','town.js','app.js','v/index.js'].map(f=>'city/'+f)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='fonts'&&x!=='ep').map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.open('fonts').then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{c.put(e.request,r.clone());return r})));
 // 關卡檔只在第一次打開時下載，之後離線也能玩；內容改過時網址的 v 會變
 if(u.origin===location.origin&&/\/(ep\/\d{3}a?\.js|city\/v\/\w+\.json)$/.test(u.pathname))return e.respondWith(caches.open('ep').then(async c=>{const m=await c.match(e.request);if(m)return m;const r=await fetch(e.request);if(r.ok){for(const k of await c.keys())if(new URL(k.url).pathname===u.pathname)await c.delete(k);await c.put(e.request,r.clone())}return r}));
 if(u.origin===location.origin)e.respondWith(caches.match(u.pathname.endsWith('/')?u.href+'index.html':e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
