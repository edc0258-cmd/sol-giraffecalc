// 몽글 마을 생활 계산기 — 앱 설치용 서비스 워커 · sw.js 1.0.1 (버전 표시 없는 파일: 바꿀 때 이 숫자를 올림)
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
      const res=await fetch(r,{cache:'no-cache'});  // 저장해 둔 파일을 쓰기 전에 바뀌었는지 꼭 확인 (새 화면에 옛 파일이 섞이는 것 방지)
      if(res.ok&&res.type==='basic'){const c=await caches.open(CACHE);c.put(r,res.clone())}
      if(res.type!=='basic'||!res.ok||res.redirected)return res;
      const h=new Headers(res.headers);h.set('Cache-Control','no-cache');  // 브라우저가 옛 파일을 10분 동안 그냥 다시 쓰지 않게
      return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h});
    }catch(err){
      const hit=await caches.match(r,{ignoreSearch:true});
      if(hit)return hit;
      if(r.mode==='navigate'){const home=await caches.match('./index.html')||await caches.match('./');if(home)return home}
      throw err;
    }
  })());
});
