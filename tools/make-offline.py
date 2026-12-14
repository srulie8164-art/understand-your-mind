# Run from the repo root after copying the artifact files over it: python3 tools/make-offline.py
# Re-adds the Home Screen icon, manifest, offline note in index.html, and rebuilds sw.js (new version = phones re-save).
import os, hashlib, json
from PIL import Image
import sys
S=sys.argv[1] if len(sys.argv)>1 else '.'
# icons: brain from the logo on cream
logo=Image.open(f'{S}/lib/integrate-logo.png').convert('RGBA')
brain=logo.crop((0,0,300,298)); bb=brain.getbbox(); brain=brain.crop(bb)
os.makedirs(f'{S}/icons',exist_ok=True)
for n in (180,192,512):
    c=Image.new('RGBA',(n,n),(246,241,231,255)); s=int(n*0.74)
    b=brain.copy(); b.thumbnail((s,s),Image.LANCZOS)
    c.alpha_composite(b,((n-b.width)//2,(n-b.height)//2))
    c.convert('RGB').save(f'{S}/icons/icon-{n}.png')
json.dump({"name":"Understanding Your Mind","short_name":"Your Mind","start_url":"./","scope":"./",
 "display":"standalone","background_color":"#1E4D47","theme_color":"#1E4D47",
 "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"}]},
 open(f'{S}/manifest.webmanifest','w'),indent=1)
# index head + offline note
p=f'{S}/index.html'; h=open(p).read()
if 'manifest.webmanifest' not in h:
    head='''<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Your Mind">
<meta name="theme-color" content="#1E4D47">
'''
    h=h.replace('<link rel="stylesheet" href="style.css">',head+'<link rel="stylesheet" href="style.css">',1)
    reg='''<div id="offl" role="status" style="position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:99;background:#1E4D47;color:#F6F1E7;font:15px/1.3 system-ui,sans-serif;padding:9px 16px;border-radius:20px;box-shadow:0 2px 10px rgba(0,0,0,.25);display:none"></div>
<script>
if('serviceWorker' in navigator){
  var offl=document.getElementById('offl');
  function say(t,ms){offl.textContent=t;offl.style.display='block';if(ms)setTimeout(function(){offl.style.display='none'},ms)}
  navigator.serviceWorker.addEventListener('message',function(e){
    if(e.data&&e.data.type==='progress')say('Saving for offline: '+e.data.done+' of '+e.data.total);
    if(e.data&&e.data.type==='saved')say('Saved. The whole book now works without internet.',6000);
  });
  navigator.serviceWorker.register('sw.js').then(function(r){
    if(navigator.serviceWorker.controller&&!r.installing)return;
  });
}
</script>
'''
    h=h.replace('</body>',reg+'</body>',1)
    open(p,'w').write(h)
# precache list
files=[]
for root,_,fs in os.walk(S):
    for f in fs:
        rel=os.path.relpath(os.path.join(root,f),S).replace(os.sep,'/')
        if rel in ('sw.js','README.md') or rel.startswith('.') or rel.startswith('tools/'): continue
        files.append(rel)
files.sort()
ver=hashlib.sha256(b''.join(open(os.path.join(S,f),'rb').read() for f in files)).hexdigest()[:10]
urls=['./']+files
sw=f'''// Offline copy of "Understanding Your Mind". Saves every page on the first visit.
const CACHE='uym-{ver}';
const FILES={json.dumps(urls,indent=0)};
async function tell(msg){{(await self.clients.matchAll({{includeUncontrolled:true}})).forEach(c=>c.postMessage(msg));}}
self.addEventListener('install',e=>{{e.waitUntil((async()=>{{
  const c=await caches.open(CACHE); let done=0;
  for(const u of FILES){{ await c.add(new Request(u,{{cache:'reload'}})); done++; if(done%5===0||done===FILES.length) tell({{type:'progress',done,total:FILES.length}}); }}
  await self.skipWaiting();
}})());}});
self.addEventListener('activate',e=>{{e.waitUntil((async()=>{{
  for(const k of await caches.keys()) if(k!==CACHE) await caches.delete(k);
  await self.clients.claim(); tell({{type:'saved'}});
}})());}});
self.addEventListener('fetch',e=>{{
  if(e.request.method!=='GET') return;
  e.respondWith((async()=>{{
    const c=await caches.open(CACHE);
    const hit=await c.match(e.request,{{ignoreSearch:true}});
    if(hit) return hit;
    try{{ return await fetch(e.request); }}
    catch(err){{ if(e.request.mode==='navigate') return (await c.match('./'))||Response.error(); return Response.error(); }}
  }})());
}});
'''
open(f'{S}/sw.js','w').write(sw)
open(f'{S}/.nojekyll','w').write('')
print(len(urls),'files, version',ver)
