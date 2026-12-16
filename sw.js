// Giữ app chạy được khi mất mạng. Đổi số bản khi có file mới.
const V='chup-bulk-v2';
const F=['./','manifest.webmanifest','leaf.webp','girl.webp','icon-180.png','icon-192.png','icon-512.png',
  ...['latin','vietnamese'].flatMap(s=>[400,500,600,700,800].map(w=>`fonts/bvp-${s}-${w}.woff2`))];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('chup-bulk-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(r.mode==='navigate'){
    e.respondWith((async()=>{
      const c=await caches.open(V),old=await c.match('./');
      const net=fetch(r).then(a=>{if(a.ok)c.put('./',a.clone());return a});
      if(!old)return net;
      net.catch(()=>{});
      return Promise.race([net.then(a=>a.ok?a:old).catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old),2500))]);
    })());return;
  }
  e.respondWith(caches.open(V).then(c=>c.match(r)).then(a=>a||fetch(r)));
});
