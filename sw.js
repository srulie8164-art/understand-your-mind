// Offline copy of "Understanding Your Mind". Saves every page on the first visit.
const CACHE='uym-7091606a70';
const FILES=[
"./",
"book.js",
"chapters/00-ipnb.html",
"chapters/01-river.html",
"chapters/02-triangle.html",
"chapters/03-hand.html",
"chapters/04-window.html",
"chapters/05-left-right.html",
"chapters/06-wheel.html",
"chapters/07-plane.html",
"chapters/08-sift.html",
"chapters/09-memory.html",
"chapters/10-repair.html",
"chapters/11-platter.html",
"chapters/12-domains.html",
"chapters/13-case-lab.html",
"chapters/14-attachment.html",
"chapters/15-growing.html",
"chapters/16-teen.html",
"chapters/17-parenting.html",
"chapters/18-yes-brain.html",
"chapters/19-feelings.html",
"chapters/20-body.html",
"chapters/21-temperament.html",
"chapters/22-nine-patterns.html",
"chapters/23-love.html",
"chapters/24-hard-things.html",
"chapters/25-presence.html",
"chapters/26-me-we.html",
"chapters/27-part.html",
"chapters/28-toolkit.html",
"chapters/29-trauma.html",
"chapters/30-personality.html",
"chapters/31-emotion.html",
"chapters/32-body-safety.html",
"chapters/33-couples.html",
"chapters/cat-tool.html",
"chapters/closing.html",
"chapters/glossary.html",
"chapters/jump.js",
"chapters/map.html",
"chapters/pdp-tool.html",
"chapters/resources.html",
"chapters/review.js",
"chapters/sheet.js",
"chapters/sources.html",
"chapters/tools.js",
"icons/icon-180.png",
"icons/icon-192.png",
"icons/icon-512.png",
"index.html",
"lib/OrbitControls.js",
"lib/fonts/alegreya-700.woff2",
"lib/fonts/atkinson-400.woff2",
"lib/fonts/atkinson-700.woff2",
"lib/integrate-logo-white.png",
"lib/integrate-logo.png",
"lib/three-LICENSE.txt",
"lib/three.module.min.js",
"manifest.webmanifest",
"style.css"
];
async function tell(msg){(await self.clients.matchAll({includeUncontrolled:true})).forEach(c=>c.postMessage(msg));}
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(CACHE); let done=0;
  for(const u of FILES){ await c.add(new Request(u,{cache:'reload'})); done++; if(done%5===0||done===FILES.length) tell({type:'progress',done,total:FILES.length}); }
  await self.skipWaiting();
})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k!==CACHE) await caches.delete(k);
  await self.clients.claim(); tell({type:'saved'});
})());});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(e.request,{ignoreSearch:true});
    if(hit) return hit;
    try{ return await fetch(e.request); }
    catch(err){ if(e.request.mode==='navigate') return (await c.match('./'))||Response.error(); return Response.error(); }
  })());
});
