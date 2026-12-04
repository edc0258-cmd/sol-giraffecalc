// 몽글 마을 생활 계산기 — 앱 설치용 서비스 워커 · sw.js 1.0.0 (버전 표시 없는 파일: 바꿀 때 이 숫자를 올림)
// 인터넷이 되면 늘 새 파일을 받고, 끊기면 마지막으로 본 화면을 보여줘요.
// 같은 사이트 파일만 저장하고, 로그인·DB·계산기 본체(Supabase)는 저장하지 않아요.
const CACHE='monggle-v1';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith((async()=>{
    try{
      const res=await fetch(r);
      if(res.ok&&res.type==='basic'){const c=await caches.open(CACHE);c.put(r,res.clone())}
      return res;
    }catch(err){
      const hit=await caches.match(r,{ignoreSearch:true});
      if(hit)return hit;
      if(r.mode==='navigate'){const home=await caches.match('./index.html')||await caches.match('./');if(home)return home}
      throw err;
    }
  })());
});
