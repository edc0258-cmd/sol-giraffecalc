// 기린서버 생활 계산기 — 공통 로그인·권한 처리 · auth.js 1.5.0 (버전 표시 없는 파일: 바꿀 때 이 숫자를 올림)
(()=>{
  if(window.Auth&&window.Auth.__v){const n=()=>window.Auth.nav();document.readyState==='loading'?document.addEventListener('DOMContentLoaded',n,{once:true}):n();return}
  const cfg=window.SB_CONFIG||{};
  const sb=window.__MOCK_SB__||(cfg.url&&cfg.key&&window.supabase?window.supabase.createClient(cfg.url,cfg.key):null);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const nameOf=u=>{const m=(u&&u.user_metadata)||{};return (m.custom_claims&&m.custom_claims.global_name)||m.full_name||m.name||'디스코드 사용자'};
  let info={configured:!!sb,user:null,member:false,roles:[],admin:false,discordId:'',name:'',mcName:'',memberName:''};
  const subs=[];

  function can(need,i=info){
    if(!need)return true;
    if(!i.configured)return true;
    if(need==='member')return i.member;
    if(need==='job')return i.member&&i.roles.some(r=>r!=='꿀팁 보기');  // 직업(또는 운영자) 권한이 하나라도 있는 사람. '꿀팁 보기'만 있으면 꿀팁만 봐요
    return i.member&&(i.admin||i.roles.includes(need));
  }
  async function refresh(){
    if(!sb)return info;
    const {data}=await sb.auth.getSession();
    const user=data&&data.session?data.session.user:null;
    const n={configured:true,user,member:false,roles:[],admin:false,discordId:'',name:user?nameOf(user):'',mcName:'',memberName:''};
    if(user){
      const {data:d,error}=await sb.rpc('my_info');
      if(!error&&d){n.member=!!d.member;n.roles=Array.isArray(d.roles)?d.roles:[];n.admin=n.roles.includes('운영자');n.discordId=d.discord_id||'';n.mcName=d.mc_name||'';n.memberName=d.name||''}
    }
    info=n;return info;
  }
  const login=()=>sb&&sb.auth.signInWithOAuth({provider:'discord',options:{redirectTo:location.href.split('#')[0].split('?')[0]}});
  const logout=async()=>{if(sb)await sb.auth.signOut();location.reload()};

  const css=`.agate{max-width:560px;margin:clamp(24px,6vw,64px) auto;padding:28px 24px;border-radius:16px;text-align:center;background:light-dark(#f3f1f6,#1c1a22);color:light-dark(#1b1820,#f0edf4);font:16px/1.55 "Noto Sans KR",system-ui,sans-serif}
.agate h2{font:400 30px/1.1 "DHsite","Do Hyeon","Noto Sans KR",sans-serif;margin:0 0 10px}
.agate p{margin:0 0 16px;color:light-dark(#625c6b,#a59fae)}
.agate .id{display:inline-flex;gap:8px;align-items:center;background:light-dark(#fff,#121017);border:1px solid light-dark(#ddd8e2,#302b39);border-radius:10px;padding:6px 6px 6px 12px;font-weight:700;margin-bottom:12px}
.agate button{font:700 15px "Noto Sans KR",sans-serif;min-height:42px;padding:0 16px;border-radius:10px;border:0;cursor:pointer;background:#5865F2;color:#fff}
.agate button.cp{min-height:32px;padding:0 10px;font-size:13px;background:transparent;color:inherit;border:1px solid currentColor}`;
  function injectCss(){if(document.getElementById('auth-css'))return;const s=document.createElement('style');s.id='auth-css';s.textContent=css;document.head.appendChild(s)}

  // ── 도트 마을 헤더·푸터 (모든 페이지 공통) ──
  // 페이지에 있던 예전 메뉴(.sitenav)를 새 헤더로 바꾸고, 맨 아래에 푸터를 붙여요.
  // 메뉴를 더하려면 아래 MENU에 한 줄만 넣으면 돼요: [주소, 이름, 필요한 권한, 아이콘]
  const MENU=[
    ['enhance.html','강화 기대값','','<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4 6.8 19.2l1-5.9L3.5 9.2l5.9-.8z"/>'],
    ['xp.html','경험치','','<circle cx="12" cy="12" r="8"/><path d="M9 9l6 6M15 9l-6 6"/>'],
    ['tips.html','꿀팁','꿀팁 보기','<path d="M9 18h6M10 21h4M8.5 15a6 6 0 1 1 7 0v3h-7z"/>'],
    ['market.html','거래소','job','<path d="M4 8h14l-3-3M20 16H6l3 3"/>'],
    ['cooking.html','요리','요리사','<path d="M4 11h16v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 11h20M9 7c0-1.2 1.2-1.2 1.2-2.6M14 7c0-1.2 1.2-1.2 1.2-2.6"/>'],
    ['alchemy.html','연금술','연금술사','<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.4 15h9.2"/>'],
    ['admin.html','운영자','운영자','<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>']];
  const svg=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const dhCss=`.dh,.df{--dh-pad:max(24px,calc((100% - 1192px)/2));box-sizing:border-box;font:16px/1.6 "Noto Sans KR",system-ui,sans-serif;text-align:left}.dh *,.df *{box-sizing:border-box}
.dh{--hh:172px;position:sticky;top:calc(62px - var(--hh));z-index:50;height:var(--hh);color:#fff;background:#8fc7e8 var(--dh-head,url(img/header-bg.png)) center bottom/cover no-repeat;image-rendering:pixelated}
.dh.big{--hh:368px}.dh.chead,.df.cfoot{image-rendering:auto}
.dh-in{padding:0 var(--dh-pad);width:100%}.dh a{color:inherit;text-decoration:none}.dh button,.dh select{font-family:inherit}
.dh :focus-visible,.df :focus-visible{outline:3px solid #ffd24d;outline-offset:3px}
.dh-stage{position:absolute;inset:0 var(--dh-pad);pointer-events:none}
.dh-char{position:absolute;bottom:44px;left:var(--dh-x,78%);height:var(--dh-h,240px);max-height:100px;width:auto;transform:translateX(-50%);transition:opacity .15s}
.dh.big .dh-char{max-height:calc(100% - 60px)}.dh.stuck .dh-char{opacity:0}
.dh-row{position:relative;display:flex;align-items:center;gap:20px;padding-top:16px}
.dh-brand,.dh-me{min-height:50px;display:flex;align-items:center}
.dh .dh-brand{color:#2b1d3a;text-shadow:2px 0 #fffaf0,-2px 0 #fffaf0,0 2px #fffaf0,0 -2px #fffaf0,1.5px 1.5px #fffaf0,-1.5px 1.5px #fffaf0,1.5px -1.5px #fffaf0,-1.5px -1.5px #fffaf0}.dh-brand{gap:10px;padding:7px 0;font:400 23px/1 "DHsite","Do Hyeon",sans-serif;white-space:nowrap}
.dh-brand img{width:46px;height:46px;object-fit:contain;display:block;image-rendering:auto;filter:drop-shadow(1.5px 0 #fffaf0) drop-shadow(-1.5px 0 #fffaf0) drop-shadow(0 1.5px #fffaf0) drop-shadow(0 -1.5px #fffaf0)}
.dh-me{margin-left:auto;gap:10px;padding:7px 10px 7px 8px;font-size:15px;line-height:1.25;min-width:0;background:#a8693a;color:#fff6e3;text-shadow:0 2px #5b321a;box-shadow:inset 0 4px #c98a52,inset 0 -4px #6d3f22,0 -4px #3b2115,0 4px #3b2115,-4px 0 #3b2115,4px 0 #3b2115}.dh-me:empty{display:none}.dh-me.lo{padding:0}
.dh-me .face{width:40px;height:40px;flex:none;display:block;background:#f7e3b5;box-shadow:0 0 0 3px #3b2115}
.dh-me span{min-width:0}.dh-me b,.dh-me small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px}.dh-me small{color:#ffe08a;font-size:13px;font-weight:500}
.dh-me button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:0 12px;margin-left:4px;border:0;border-radius:0;background:#5b321a;color:#fff6e3;font-weight:700;font-size:13px;white-space:nowrap;cursor:pointer;flex:none}.dh-me button:hover{background:#3b2115}
.dh-me button svg{display:none;width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.dh-me.lo button{min-height:50px;margin:0;padding:0 16px;background:none;font-size:15px;text-shadow:inherit}.dh-me.lo button:hover{background:#ffffff1f}
.dh-hero{position:relative;color:#2b1d3a;margin-top:32px;max-width:600px}
.dh-hero h1{font:400 clamp(33px,5vw,56px)/1.08 "DHsite","Do Hyeon",sans-serif;margin:0;word-break:keep-all}
.dh-hero p{margin:10px 0 0;max-width:44ch;word-break:keep-all;font-weight:500}
.dh.chead .dh-hero{background:#fffaf0e0;padding:14px 18px;width:fit-content;margin-top:20px}
.dh-bar{position:absolute;left:0;right:0;bottom:0}
.dh-menu{display:flex;gap:12px;align-items:flex-end}
.dh .dh-sign{--w:#a8693a;--hi:#c98a52;--lo:#6d3f22;display:flex;align-items:center;gap:7px;min-height:44px;padding:0 14px;margin:0 0 8px;border:0;border-radius:0;cursor:pointer;background:var(--w);color:#fff6e3;font-weight:700;font-size:15px;line-height:1;white-space:nowrap;text-shadow:0 2px #5b321a;box-shadow:inset 0 4px var(--hi),inset 0 -4px var(--lo),0 -4px #3b2115,0 4px #3b2115,-4px 0 #3b2115,4px 0 #3b2115}
.dh-sign svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.dh .dh-sign:hover{--w:#b87846}.dh .dh-sign[aria-current]{--w:#ffd24d;--hi:#ffe99a;--lo:#d99a1c;color:#3b2115;text-shadow:none;margin-bottom:12px}
.dh .dh-menu a[data-need]:not(.ok){display:none}.dh .dh-burger{display:none}
@media(max-width:1130px){.dh:not(.big) .dh-char{max-height:58px}}
@media(max-width:900px){.dh .dh-burger{display:inline-flex}.dh-menu{display:none;position:absolute;left:0;right:0;top:100%;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:14px;padding:18px 24px;background:#4d8a43;box-shadow:0 12px 20px #0005}
.dh.open .dh-menu{display:grid}.dh .dh-menu .dh-sign,.dh .dh-menu .dh-sign[aria-current]{margin:0}}
@media(max-width:760px){.dh-char{left:86%}.dh.big .dh-char{max-height:132px}.df-cols{flex-direction:column;gap:20px;min-height:0}}
@media(max-width:560px){.dh,.df{--dh-pad:16px}.dh{--hh:160px}.dh.big{--hh:392px}.dh:not(.big) .dh-char{max-height:46px}.dh-row{gap:10px}.dh-brand{font-size:19px}.dh-brand .long{display:none}
.dh-hero{margin-top:22px}.dh-hero .ver{margin-left:6px!important;font-size:13px!important}.dh-me{gap:9px;padding-right:7px}.dh-me .face{width:36px;height:36px}.dh-me b,.dh-me small{max-width:76px}.dh-me .out{width:36px;padding:0;margin:0}.dh-me .out span{display:none}.dh-me .out svg{display:block}.dh-me.lo button{font-size:14px;padding:0 12px}.dh.chead .dh-hero{padding:10px 12px;margin-top:12px}.dh-menu{padding:18px 20px}}
body{min-height:100vh}
.df{position:sticky;top:100vh;clear:both;color:#f7ebdc;background:#2c2329 var(--dh-foot,url(img/footer-bg.png)) center top/cover no-repeat;image-rendering:pixelated;padding:56px var(--dh-pad) 20px}
.df.cfoot{background-image:linear-gradient(#1e1619a6,#1e1619a6),var(--dh-foot)}
.df-cols{display:flex;gap:28px 72px;align-items:flex-start;min-height:130px}
@media(max-width:760px){.df-cols{flex-direction:column;gap:20px;min-height:0}}
.df h2{font:400 25px/1.1 "DHsite","Do Hyeon",sans-serif;margin:0 0 10px;color:inherit}.df-cols p{margin:0;max-width:36ch;font-size:15px;word-break:keep-all;color:inherit}
.df ul{list-style:none;margin:0;padding:0}.df li a{display:inline-flex;align-items:center;min-height:36px;font-size:15px;color:inherit;text-decoration:underline;text-decoration-color:#c98a52;text-underline-offset:5px;white-space:nowrap}.df li a:hover{color:#ffd24d}
.dh-alert{position:sticky;top:62px;z-index:45;box-shadow:0 4px 10px #0002;display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;box-sizing:border-box;padding:10px max(16px,calc((100% - 1192px)/2));font:16px/1.45 "Noto Sans KR",system-ui,sans-serif;background:light-dark(#fdecea,#3a1d18);color:light-dark(#1b1820,#f0edf4);border-bottom:2px solid light-dark(#b23a20,#ff9a80)}.dh-alert[hidden]{display:none}
.dh-alert div{flex:1 1 200px;min-width:0}.dh-alert b{color:light-dark(#a8321a,#ff9a80);margin-right:10px}.dh-alert a{display:inline-flex;align-items:center;min-height:38px;padding:0 14px;border-radius:10px;background:light-dark(#a8321a,#ff9a80);color:light-dark(#fff,#2b120c);font-weight:700;font-size:15px;text-decoration:none;white-space:nowrap}.dh-alert a:focus-visible{outline:3px solid currentColor;outline-offset:2px}
.dh-sale{position:fixed;right:16px;bottom:16px;z-index:70;box-sizing:border-box;width:min(360px,calc(100vw - 32px));padding:14px 16px;border-radius:14px;border:2px solid light-dark(#1f7a55,#5fd0a0);background:light-dark(#fff,#1a221e);color:light-dark(#16201b,#ecf2ee);box-shadow:0 8px 28px #0005;font:15px/1.45 "Noto Sans KR",system-ui,sans-serif;text-align:left}.dh-sale[hidden]{display:none}
.dh-sale .t{font-size:18px;color:light-dark(#1f7a55,#5fd0a0)}.dh-sale ul{list-style:none;margin:6px 0 0;padding:0}.dh-sale li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 10px;padding:7px 0;border-top:1px solid light-dark(#dce5df,#2b3731)}.dh-sale li:first-child{border:0}.dh-sale li span{grid-column:1/-1;overflow-wrap:anywhere}.dh-sale li small{grid-area:1/2;font-size:13px;opacity:.75;white-space:nowrap;align-self:center}.dh-sale p{margin:0 0 4px;font-size:13px;opacity:.75}
.dh-sale div{display:flex;gap:8px;margin-top:8px}.dh-sale a,.dh-sale button{flex:1;display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:42px;margin:0;padding:0 10px;border-radius:10px;border:1px solid light-dark(#1f7a55,#5fd0a0);background:none;color:light-dark(#1f7a55,#5fd0a0);font:700 15px "Noto Sans KR",sans-serif;text-decoration:none;cursor:pointer}.dh-sale button{background:light-dark(#1f7a55,#5fd0a0);color:light-dark(#fff,#111613)}.dh-sale :focus-visible{outline:3px solid currentColor;outline-offset:2px}
.by-sig{margin:14px 0 0;text-align:right;font-size:13px;font-weight:500;color:#e3d2c4}`;
  function village(){
    if(!document.body)return;
    if(!document.getElementById('dh-css')){const s=document.createElement('style');s.id='dh-css';s.textContent=dhCss;document.head.appendChild(s)}
    const old=document.querySelector('.sitenav');
    if(old){
      const cur=old.querySelector('[aria-current]'),here=cur?cur.getAttribute('href'):(location.pathname.split('/').pop()||''),hero=document.querySelector('.dh-hero');
      const h=document.createElement('header');h.className='dh'+(hero?' big':'');
      h.innerHTML=`<div class="dh-stage"><img class="dh-char" data-deco="char" alt=""></div><div class="dh-in"><div class="dh-row"><a class="dh-brand" href="./"><img data-deco="logo" alt=""><span><span class="long">기린서버 </span>생활 계산기</span></a><div class="dh-me"></div></div></div>
<div class="dh-bar"><div class="dh-in"><button type="button" class="dh-sign dh-burger" aria-expanded="false" aria-controls="dh-menu">${svg('<path d="M4 6h16M4 12h16M4 18h16"/>')}메뉴</button><nav class="dh-menu" id="dh-menu" aria-label="페이지">${MENU.map(([u,t,n,p])=>`<a class="dh-sign" href="${u}"${n?` data-need="${n}"`:''}${u===here?' aria-current="page"':''}>${svg(p)}${t}</a>`).join('')}</nav></div></div>`;
      old.replaceWith(h);if(hero)h.querySelector('.dh-in').appendChild(hero);
      const b=h.querySelector('.dh-burger'),open=v=>b.setAttribute('aria-expanded',h.classList.toggle('open',v));
      b.onclick=()=>open();
      document.addEventListener('click',e=>{if(!h.contains(e.target))open(false)});
      document.addEventListener('keydown',e=>{if(e.key==='Escape'&&h.classList.contains('open')){open(false);b.focus()}});
      const st=()=>h.classList.toggle('stuck',scrollY>h.offsetHeight-140);addEventListener('scroll',st,{passive:true});st();
    }
    let f=document.querySelector('.df');
    if(!f){f=document.createElement('footer');f.className='df';
      // 서명은 모든 페이지 맨 밑 오른쪽에 하나만 둬요.
      f.innerHTML=`<div class="df-cols"><div><h2>기린서버 생활 계산기</h2><p>수치는 기린서버 위키 기준이며, 위키에 없는 값은 각 계산기의 '계산 기준'에 적어 두었어요.</p></div><div><h2>바로가기</h2><ul><li><a href="https://giraffemc.com/wiki" target="_blank" rel="noopener">기린 위키</a></li><li><a href="install.html">몽글 앱 설치</a></li></ul></div></div><p class="by-sig">by.진솔</p>`}
    if(document.body.lastElementChild!==f)document.body.appendChild(f);
    paint();
  }

  // ── 사이트 꾸미기: 운영자가 올린 그림 (Supabase 공개 bucket 'site'의 deco.json) ──
  // 저장된 것이 없거나 못 불러오면 img/ 폴더의 기본 그림을 써요.
  const DECO={head:'img/header-bg.png',char:'img/character.png',foot:'img/footer-bg.png',logo:'img/logo.png'};
  const POS={h:[60,300,240],x:[10,95,78]};
  const okName=n=>typeof n==='string'&&/^[a-z]+-\d+\.(png|jpg|webp|gif)$/.test(n);
  const clean=d=>{const o={imgs:{},pos:{}};d=d||{};
    for(const k in DECO)if(d.imgs&&okName(d.imgs[k]))o.imgs[k]=d.imgs[k];
    for(const k in POS){const v=d.pos&&d.pos[k];if(typeof v==='number'&&isFinite(v))o.pos[k]=Math.min(POS[k][1],Math.max(POS[k][0],v))}return o};
  const siteUrl=n=>sb.storage.from('site').getPublicUrl(n).data.publicUrl;
  let deco=clean(),draft=null;
  if(sb)try{deco=clean(JSON.parse(localStorage.getItem('site-deco')))}catch(e){}
  function paint(){
    const v=draft||{pos:deco.pos,urls:Object.fromEntries(Object.entries(deco.imgs).map(([k,n])=>[k,siteUrl(n)]))},r=document.documentElement.style,h=document.querySelector('.dh'),f=document.querySelector('.df');
    for(const [k,p,e,c] of [['head','--dh-head',h,'chead'],['foot','--dh-foot',f,'cfoot']]){const u=v.urls[k];u?r.setProperty(p,`url("${u}")`):r.removeProperty(p);if(e)e.classList.toggle(c,!!u)}
    for(const i of document.querySelectorAll('img[data-deco]')){const k=i.dataset.deco,u=v.urls[k]||DECO[k];
      if(i.getAttribute('src')!==u){i.onerror=()=>{if(i.getAttribute('src')!==DECO[k])i.src=DECO[k]};i.onload=()=>{i.style.imageRendering=k==='char'&&(u===DECO[k]||i.naturalHeight<=128)?'pixelated':''};i.src=u}}
    for(const [k,p,u] of [['h','--dh-h','px'],['x','--dh-x','%']])v.pos[k]==null?r.removeProperty(p):r.setProperty(p,v.pos[k]+u);
  }
  async function loadDeco(){
    if(!sb)return;
    try{const r=await fetch(siteUrl('deco.json')+'?t='+Date.now(),{cache:'no-store'});
      if(r.ok)deco=clean(await r.json());else if(r.status===400||r.status===404)deco=clean();else return;
      localStorage.setItem('site-deco',JSON.stringify(deco));paint()}catch(e){}
  }
  const decoReady=loadDeco();
  // 운영자 페이지에서 써요: show(그림 주소·위치)는 저장하지 않고 보여 주기만, set은 저장이 끝난 값 적용.
  const Deco={defaults:DECO,range:POS,ready:decoReady,get:()=>clean(deco),url:n=>siteUrl(n),show:d=>{draft=d;paint()},set:d=>{deco=clean(d);draft=null;try{localStorage.setItem('site-deco',JSON.stringify(deco))}catch(e){}paint()}};

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',village,{once:true});else village();

  // PC·폰에 앱처럼 설치(PWA): 앱 정보 파일·아이콘을 붙이고 sw.js를 등록해요. 모든 페이지가 auth.js를 쓰니 여기 한 곳에서 처리.
  (()=>{
    const h=document.head;if(!h||document.querySelector('link[rel="manifest"]'))return;
    const add=(tag,at)=>{const e=document.createElement(tag);for(const k in at)e.setAttribute(k,at[k]);h.appendChild(e)};
    add('link',{rel:'manifest',href:'manifest.webmanifest'});
    if(!document.querySelector('link[rel~="icon"]'))add('link',{rel:'icon',type:'image/png',href:'icons/icon-32.png'});
    add('link',{rel:'apple-touch-icon',href:'icons/icon-180.png'});
    if(!document.querySelector('meta[name="theme-color"]'))add('meta',{name:'theme-color',content:'#14121c'});
    if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  })();

  // 마크 닉네임으로 캐릭터 얼굴 그림을 만들어요 (mc-heads.net). 닉네임이 없거나 형식이 안 맞거나 그림을 못 받으면 기린 얼굴.
  const NOFACE='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#a5dbe8" d="M0 0h8v8H0z"/><path fill="#8a5228" d="M2 0h1v1H2zM5 0h1v1H5z"/><path fill="#f6c552" d="M1 1h6v7H1zM0 2h8v1H0z"/><path fill="#b0692f" d="M1 1h1v1H1zM6 1h1v1H6zM3 2h2v1H3z"/><path fill="#2b1d3a" d="M2 3h1v2H2zM5 3h1v2H5z"/><path fill="#ffe7ae" d="M2 5h4v3H2z"/><path fill="#8a5228" d="M3 6h1v1H3zM4 6h1v1H4z"/></svg>');
  // 닉네임에 섞인 빈칸이나 안 보이는 글자는 빼고 찾아요.
  // mc-heads는 스킨을 잠깐 못 찾으면 기본 얼굴(스티브)을 6시간 동안 그대로 내줘요. 저장은 크기마다 따로라서,
  // 기본 얼굴이 오면 크기를 바꿔 한 번 더 받아요(크기는 1시간마다 바뀜). 아예 못 받으면 3초 뒤 한 번 더, 그래도 안 되면 기린 얼굴.
  const faceAlt={},faceUrl=(n,z)=>`https://mc-heads.net/avatar/${n}/${z}`,faceZ=()=>65+new Date().getHours();
  const face=n=>{n=String(n||'').replace(/[\s\u200b-\u200f\u2060\ufeff]/g,'');const ok=/^\w{3,16}$/.test(n);
    return `<img class="face" src="${ok?faceAlt[n]||faceUrl(n,64):NOFACE}"${ok?` data-n="${n}" crossorigin="anonymous" onload="Auth.faceOk(this)"`:''} alt="" width="40" height="40" referrerpolicy="no-referrer" onerror="Auth.faceErr(this)">`};
  function faceOk(i){
    const n=i.dataset.n;if(!n||i.dataset.r||faceAlt[n]||!i.src.startsWith('https:'))return;
    try{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(i,0,0,8,8);
      const d=x.getImageData(0,0,8,8).data;
      if([[12,40,28,11],[132,255,255,255],[136,82,61,137]].every(([p,...v])=>v.every((q,k)=>Math.abs(d[p+k]-q)<4))){i.dataset.r=1;i.src=faceAlt[n]=faceUrl(n,faceZ())}}catch(e){}
  }
  function faceErr(i){
    const n=i.dataset.n;i.src=NOFACE;if(!n||i.dataset.e)return;i.dataset.e=1;delete faceAlt[n];
    setTimeout(()=>{if(i.isConnected){i.removeAttribute('crossorigin');i.src=faceUrl(n,faceZ())}},3000);
  }

  // ── 유틸 재고 요청 경고: 요리사(레몬에이드)·연금술사(비약)에게 모든 페이지의 헤더 바로 아래에 보여요 ──
  const UTIL_OF={'요리사':n=>n==='레몬에이드','연금술사':n=>/비약$/.test(n)&&n!=='토트의 비약'};
  let utilOpen=[],utilSeq=0,utilCh=null,utilLive=false;
  function showUtil(open){
    if(open){utilSeq++;utilOpen=open}
    const h=document.querySelector('.dh');if(!h)return;
    let el=document.querySelector('.dh-alert');
    if(!el){el=document.createElement('div');el.className='dh-alert';el.hidden=true;el.setAttribute('role','alert');h.after(el);
      addEventListener('focus',checkUtil);addEventListener('resize',fitUtil)}  // 계산기를 불러오면 문서가 새로 써져서, 칸을 만들 때마다 다시 걸어요
    const L=[...new Set(utilOpen.map(x=>x.item))].filter(n=>info.roles.some(r=>UTIL_OF[r]&&UTIL_OF[r](n))),t=L.length>3?`${L.slice(0,2).join(', ')} 외 ${L.length-2}개`:L.join(', ');  // 항상 위에 떠 있어서 길어지지 않게
    if(el.dataset.t!==t){el.dataset.t=t;el.innerHTML=t?`<div><b>재고 요청 들어옴</b>${esc(t)}</div><a href="market.html#util">요청 보기</a>`:''}
    el.hidden=!t;fitUtil();
  }
  // 고정된 헤더(62px)와 경고 높이만큼, 옆에 고정되는 칸과 '바로 가기'로 멈추는 자리를 내려요
  function fitUtil(){const el=document.querySelector('.dh-alert'),h=el&&!el.hidden?el.offsetHeight:0,r=document.documentElement.style;r.setProperty('--al',h+'px');r.scrollPaddingTop=74+h+'px'}
  addEventListener('resize',fitUtil);
  async function checkUtil(){
    if(!sb||!info.member||!info.roles.some(r=>UTIL_OF[r]))return;
    const n=++utilSeq;try{const {data,error}=await sb.rpc('util_get');if(!error&&data&&n===utilSeq)showUtil(data.open||[])}catch(e){}
  }
  function watchUtil(){
    showUtil();
    if(!sb||!info.member||!info.roles.some(r=>UTIL_OF[r])){if(utilOpen.length)showUtil([]);return}
    checkUtil();if(utilCh||!sb.channel)return;
    utilCh=sb.channel('util-alert').on('postgres_changes',{event:'*',schema:'public',table:'util_requests'},checkUtil);
    utilCh.subscribe(s=>{utilLive=s==='SUBSCRIBED'});
    setInterval(()=>{if(!utilLive&&!document.hidden)checkUtil()},60000);  // 실시간 연결이 안 될 때만 1분마다
  }

  // 알림 소리: sounds/ 폴더의 파일. 같은 이름으로 파일만 바꾸면 소리가 바뀌어요. timer-1~3 농사 타이머, alert-1~3 거래소 알림.
  const SND=['알림1','알림2','알림3'],sndBuf={};
  const sndLoad=f=>sndBuf[f]=sndBuf[f]||fetch(`sounds/${f}.wav`).then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>new OfflineAudioContext(1,1,44100).decodeAudioData(b)).catch(e=>{delete sndBuf[f];throw e});
  // kind: timer·alert, k: 0~2. 울릴 때 늦지 않게 pre로 미리 받아 둬요.
  const Sound={names:SND,pre:kind=>SND.forEach((_,i)=>sndLoad(`${kind}-${i+1}`).catch(()=>{})),
    async play(ctx,out,kind,k){const b=await sndLoad(`${kind}-${(SND[k]?k:0)+1}`),o=ctx.createBufferSource();o.buffer=b;o.connect(out);o.start()}};

  // ── 거래소 알림: 모든 페이지에서 안내 카드·소리·윈도우 알림 ──
  // sale 내 재고가 팔림 → 판 사람(광부·목수만) / stock 재고 올라옴 → 사는 쪽(요리사·연금술사) / req 유틸 재고 요청 → 만드는 직업 / in 유틸 입고 → 쓰는 직업과 요청한 사람
  // 설정과 '어디까지 알렸는지'는 이 브라우저에만 저장. 볼 수 있는 기록은 서버 권한(RLS)이 정해요.
  const SK='market-alert-v1',KIND={sale:'판매 완료',stock:'재고 올라옴',req:'재고 요청',in:'유틸 입고'};
  const JOB6=['농부','어부','광부','목수','요리사','연금술사'],SELLERS=JOB6.slice(0,4),SOLD=['광부','목수'],BUYS={'요리사':['농부','어부'],'연금술사':['광부','목수']};
  // 유틸 품목을 쓰는 직업. 없는 품목은 모든 직업
  const USE={'풍요의 비약':'농부','결실의 비약':'농부','물결의 비약':'어부','파도의 비약':'어부','화덕의 비약':'요리사','미식의 비약':'요리사','숲의 비약':'목수','나이테의 비약':'목수','볼칸의 비약':'광부','제련의 비약':'광부','담금질의 비약':'광부'};
  // 직업 없이 운영자 권한만 있으면 모든 직업의 거래를 받을 수 있어요(처음에는 꺼짐). 직업이 있으면 그 직업 것만.
  const ownJob=()=>info.roles.some(r=>JOB6.includes(r)),hasR=r=>info.roles.includes(r)||(info.admin&&!ownJob()&&JOB6.includes(r)),alOk=()=>!!sb&&info.member&&!!info.user&&JOB6.some(hasR);
  const alKinds=()=>!alOk()?[]:Object.keys(KIND).filter(k=>k==='sale'?SOLD.some(r=>info.roles.includes(r)):k==='in'||['요리사','연금술사'].some(hasR));  // 이 사람이 받을 수 있는 종류
  const alGet=()=>{let s;try{s=JSON.parse(localStorage.getItem(SK))}catch(e){}return {snd:0,vol:60,...s,pg:{...(s&&s.pg)},off:{...(s&&s.off)},u:{...(s&&s.u)}}};
  const alPut=s=>{try{localStorage.setItem(SK,JSON.stringify(s))}catch(e){}};
  // 거래소 페이지(농부·어부·광부·목수·유틸)마다 따로 켜고 꺼요. 팔림·재고 올라옴은 그 품목의 직업 페이지, 요청·입고는 유틸 페이지.
  const CROP=['양파','상추','무','옥수수','애호박','오이','양배추','레몬','고추','토마토','고구마','키위'];  // market.html 의 CROPS 와 같아야 해요
  const jobOf=i=>/ 심재$/.test(i)?'목수':/^(순수한 |광물$)/.test(i)?'광부':CROP.includes(i)?'농부':'어부';
  const pgKinds=p=>p==='유틸'?['req','in'].filter(k=>alKinds().includes(k)):[SOLD.includes(p)&&info.roles.includes(p)?'sale':'',Object.keys(BUYS).some(r=>hasR(r)&&BUYS[r].includes(p))?'stock':''].filter(Boolean);
  const pgOn=(p,s=alGet())=>alOk()&&pgKinds(p).length>0&&(s.pg[p]??ownJob());
  const alOn=(k,s=alGet())=>!s.off[k]&&alKinds().includes(k)&&(k==='req'||k==='in'?pgOn('유틸',s):SELLERS.some(p=>pgKinds(p).includes(k)&&pgOn(p,s)));
  let alCh=null,alLive=false,alAt=0,alWk=null,alAc=null,alT=0,alT0=0;
  const alNote=()=>'Notification' in window?Notification.permission:'none';  // 윈도우 알림 허용 상태
  // 소리는 울릴 때만 장치를 켜고 바로 꺼요. 화면을 한 번도 안 눌렀으면 브라우저가 소리를 막아요.
  async function alRing(s=alGet()){
    if(!s.vol)return;
    try{if(alAc)alAc.close().catch(()=>{});const c=alAc=new (window.AudioContext||window.webkitAudioContext)();
      setTimeout(()=>{if(alAc===c){alAc=null;c.close().catch(()=>{})}},6000);
      if(c.state!=='running')await c.resume();if(alAc!==c)return;
      const g=c.createGain();g.gain.value=(s.vol/100)**1.6*.6;g.connect(c.destination);await Sound.play(c,g,'alert',s.snd)}catch(e){}
  }
  // 알림 하나: {k 종류, item, t 시각, s 덧붙일 말, key 재고 구분}
  const alUrl=x=>'market.html#'+(x.k==='sale'||x.k==='stock'?`${x.k}=${encodeURIComponent(x.item)}`:'util');
  const alTitle=L=>`${L.every(x=>x.k===L[0].k)?KIND[L[0].k]:'새 알림'} ${L.length}건`,alSub=x=>[KIND[x.k],x.s].filter(Boolean).join(' · ');
  // 몽글을 보고 있지 않을 때만 윈도우(폰) 알림
  async function alPop(L,s){
    if(alNote()!=='granted'||(!document.hidden&&document.hasFocus()))return;
    const x=L[L.length-1],one=L.length<2,t=one?`${x.item} ${KIND[x.k]}`:alTitle(L);
    const o={body:one?x.s||'':L.slice(-3).map(y=>`${y.item} · ${alSub(y)}`).join('\n'),icon:'icons/icon-192.png',tag:x.k+x.item+x.t,silent:!s.vol||!!(navigator.userActivation&&navigator.userActivation.hasBeenActive)};
    try{const n=new Notification(t,o);n.onclick=()=>{window.focus();n.close();location.href=alUrl(x)}}
    catch(e){try{(await navigator.serviceWorker.ready).showNotification(t,o)}catch(e2){}}  // 안드로이드는 이 방법만 돼요
  }
  function showAlert(){
    let el=document.querySelector('.dh-sale');const L=alOk()?(alGet().u[info.user.id]||{}).un||[]:[];
    if(!el){if(!L.length)return;el=document.createElement('div');el.className='dh-sale';el.setAttribute('role','status');document.body.appendChild(el);
      el.addEventListener('click',e=>{if(!e.target.closest('button,a'))return;const s=alGet(),m=s.u[info.user.id];if(m){m.un=[];alPut(s)}showAlert()})}
    el.hidden=!L.length;if(!L.length)return;
    const top=L.slice(-3).reverse(),tm=t=>{const d=new Date(t);return `${d.getMonth()+1}월 ${d.getDate()}일 ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`};
    el.innerHTML=`<b class="t">${alTitle(L)}</b><ul>${top.map(x=>`<li><b>${esc(x.item)}</b><span>${esc(alSub(x))}</span><small>${tm(x.t)}</small></li>`).join('')}</ul>${L.length>3?`<p>외 ${L.length-3}건</p>`:''}<div><a href="${alUrl(top[0])}">${top[0].k==='sale'?'판매 기록 보기':'거래소에서 보기'}</a><button type="button">확인</button></div>`;
  }
  const must=r=>{if(r.error||!r.data)throw r.error||Error('빈 응답');return r.data};
  // 종류마다: 새로 생긴 것만 골라 m(이 사람의 '어디까지 알렸는지')을 고치는 함수를 돌려줘요. 처음 켠 때는 지난 것은 알리지 않고 여기부터.
  const FIND={
    async sale(id,was){
      let q=sb.from('board_sales').select('id,item,buyer_name,total,sold_at').eq('seller_id',id);if(was.sale!=null)q=q.gt('id',was.sale);
      const D=must(await q.order('id',{ascending:false}).limit(was.sale!=null?50:1)).reverse();
      return m=>{const first=m.sale==null;m.sale=Math.max(m.sale||0,...D.map(x=>+x.id));
        return first?[]:D.filter(x=>SOLD.includes(jobOf(x.item))&&pgOn(jobOf(x.item))).map(x=>({k:'sale',p:jobOf(x.item),item:x.item,t:x.sold_at,s:[x.buyer_name?`구매한 사람 ${x.buyer_name}`:'',x.total!=null?(+x.total).toLocaleString('ko-KR')+'원':''].filter(Boolean).join(' · ')}))};
    },
    async stock(id,was){
      const D=must(await sb.from('board_stock').select('user_id,item,checked_at').gt('level',0)).filter(x=>x.user_id!==id),now=Date.now(),key=x=>x.user_id+'|'+x.item,cur=new Set(D.map(key));
      // 껐다 바로 다시 켠 것(3분 안)은 다시 알리지 않아요. a 알린 때, g 내려감
      const isNew=(x,o={})=>{const v=o[key(x)];return !v||(v.g&&now-v.a>18e4)},N=was.stock?D.filter(x=>isNew(x,was.stock)):[];
      const who={};if(N.length)for(const j of Object.keys(BUYS).filter(hasR).flatMap(r=>BUYS[r]).filter(j=>pgOn(j))){const b=must(await sb.rpc('board_get',{p_job:j}));for(const x of b.stock){const p=b.people.find(p=>p.id===x.user_id);if(p)who[key(x)]=`${j} ${p.nick}`}}
      return m=>{const o=m.stock||{},first=!m.stock,L=first?[]:N.filter(x=>who[key(x)]&&isNew(x,o)),n={};
        for(const k in o)if(!cur.has(k)&&now-o[k].a<18e4)n[k]={...o[k],g:1};
        for(const x of D){const k=key(x);n[k]=L.includes(x)?{a:now}:{a:o[k]?o[k].a:0}}
        m.stock=n;m.un=m.un.filter(x=>x.k!=='stock'||cur.has(x.key));  // 그 사이 팔린 재고는 카드에서 빼요
        return L.map(x=>({k:'stock',p:jobOf(x.item),item:x.item,t:x.checked_at,s:who[key(x)],key:key(x)}))};
    },
    async util(id,was){
      const T=()=>sb.from('util_requests').select('id,item,user_id,created_at,done_at');let q=T();if(was.in)q=q.gt('done_at',was.in);
      const O=must(await T().is('done_at',null).order('id',{ascending:true})),D=must(await q.not('done_at','is',null).order('done_at',{ascending:false}).limit(was.in?50:1)).reverse();
      return m=>{const L=[],fr=m.req==null,fi=!m.in,mute=m.mute||{};
        if(!fr&&alOn('req'))for(const x of O)if(x.id>m.req&&x.user_id!==id&&Object.keys(UTIL_OF).some(r=>hasR(r)&&UTIL_OF[r](x.item)))L.push({k:'req',p:'유틸',item:x.item,t:x.created_at,s:''});
        if(!fi&&alOn('in'))for(const x of D)if(!(Date.now()-mute[x.item]<6e4)&&x.item!=='토트의 비약'&&(x.user_id===id||!USE[x.item]||hasR(USE[x.item])))L.push({k:'in',p:'유틸',item:x.item,t:x.done_at,s:x.user_id===id?'내가 요청한 것':''});
        m.req=Math.max(m.req||0,...O.map(x=>+x.id));m.in=D.length?D[D.length-1].done_at:m.in||new Date(0).toISOString();
        m.un=m.un.filter(x=>x.k!=='req'||O.some(o=>o.item===x.item));return L};
    }};
  // 창을 여러 개 켜도 소리는 한 번만(잠금), 안내는 모든 창에
  function checkAlert(only){
    if(!alOk())return;const id=info.user.id,K=[['sale','sale'],['stock','stock'],['util','req'],['util','in']].filter(([f,k])=>(!only||f===only)&&alOn(k)).map(x=>x[0]);
    if(!only)alAt=Date.now();if(!K.length)return;
    const run=async()=>{
      const rs=[...info.roles].sort().join(),old=alGet().u[id]||{},same=old.r===rs,was=same?old:{},F=[];  // 직업이 바뀌면 지난 것이 한꺼번에 뜨지 않게 처음부터
for(const f of new Set(K))try{F.push(await FIND[f](id,was))}catch(e){}
      const s=alGet();if(!F.length)return;
      const m=s.u[id]=same?{...s.u[id],r:rs}:{r:rs,un:old.un||[]};m.un=m.un||[];const L=F.flatMap(f=>f(m)).sort((a,b)=>new Date(a.t)-new Date(b.t));
      m.un=[...m.un,...L].slice(-50);alPut(s);showAlert();if(L.length){alRing(s);alPop(L,s)}
    };
    const go=()=>navigator.locks?navigator.locks.request(SK,run):run(),act=navigator.userActivation;
    // 한 번도 안 누른 창은 소리를 못 내니, 소리 낼 수 있는 창이 먼저 알리게 조금 기다려요
    return (act&&!act.hasBeenActive?new Promise(r=>setTimeout(r,400)).then(go):Promise.resolve(go())).catch(()=>{});
  }
  // 재고는 여러 개를 이어서 켜는 일이 많아서, 4초 동안 조용해지면(길어도 15초) 한 번에 알려요
  const stockKick=()=>{const n=Date.now();alT0=alT0||n;clearTimeout(alT);alT=setTimeout(()=>{alT0=0;checkAlert('stock')},Math.max(0,Math.min(4000,alT0+15e3-n)))};
  function watchAlert(){
    showAlert();if(!Object.keys(KIND).some(k=>alOn(k)))return;
    Sound.pre('alert');checkAlert();if(alCh||!sb.channel)return;const K=alKinds();
    alCh=sb.channel('market-alert').on('postgres_changes',{event:'*',schema:'public',table:'util_requests'},()=>checkAlert('util'));
    if(K.includes('sale'))alCh.on('postgres_changes',{event:'INSERT',schema:'public',table:'board_sales'},()=>checkAlert('sale'));
    if(K.includes('stock'))alCh.on('postgres_changes',{event:'*',schema:'public',table:'board_stock'},stockKick);
    alCh.subscribe(s=>{const was=alLive;alLive=s==='SUBSCRIBED';if(alLive&&!was)checkAlert()});
    // 창이 뒤에 있으면 실시간 연결이 끊길 수 있어서, 연결이 없으면 1분, 있어도 5분마다 한 번 확인. 뒤에서도 안 늦게 별도 일꾼(Worker)이 재요.
    const tick=()=>{if(!alLive||Date.now()-alAt>29e4)checkAlert()};
    if(!alWk)try{const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),60000)'],{type:'text/javascript'}));alWk=new Worker(u);alWk.onmessage=tick;URL.revokeObjectURL(u)}catch(e){alWk=setInterval(tick,60000)}
  }
  addEventListener('storage',e=>{if(e.key===SK)showAlert()});
  // 거래소 페이지마다 있는 알림 설정에서 써요. 껐다 켜면 그 사이 것은 알리지 않아요.
  const Alert={names:KIND,kinds:pgKinds,on:pgOn,get:alGet,ok:alOk,note:alNote,ring:()=>alRing(),
    use:USE,uses:()=>Object.keys(USE).filter(i=>hasR(USE[i])),
    set(v){alPut({...alGet(),...v})},
    page(p,on){const s=alGet(),m=info.user&&s.u[info.user.id];s.pg[p]=on;if(m){if(on)for(const k of p==='유틸'?['req','in']:['sale','stock'])delete m[k];m.un=(m.un||[]).filter(x=>x.p!==p)}alPut(s);showAlert();if(on)watchAlert()},
    kind(k,on){const s=alGet(),m=info.user&&s.u[info.user.id];s.off[k]=!on;if(m){if(on)delete m[k];m.un=(m.un||[]).filter(x=>x.k!==k)}alPut(s);showAlert();if(on)checkAlert()},
    mute(item){const s=alGet(),id=info.user&&info.user.id;if(!id||!s.u[id])return;s.u[id].mute={[item]:Date.now()};alPut(s)}};  // 내가 방금 넣은 재고는 나에게 알리지 않아요

  function nav(){
    injectCss();village();watchUtil();watchAlert();
    for(const a of document.querySelectorAll('.dh-menu a[data-need]'))a.classList.toggle('ok',can(a.dataset.need));
    const w=document.querySelector('.dh-me');if(!w||!sb)return;w.classList.toggle('lo',!info.user);
    if(info.user){
      const nm=info.memberName||info.name;  // 이름(운영자가 정한 이름, 없으면 디스코드 이름) / 마크 닉네임
      w.innerHTML=`${face(info.mcName)}<span><b>${esc(nm)}</b>${info.mcName?`<small>${esc(info.mcName)}</small>`:''}</span><button type="button" class="out" aria-label="로그아웃" title="로그아웃">${svg('<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>')}<span>로그아웃</span></button>`;
      w.querySelector('button').onclick=logout;
    }else{
      w.innerHTML='<button type="button">디스코드 로그인</button>';
      w.querySelector('button').onclick=login;
    }
  }

  // 권한이 없을 때 보여줄 안내. 볼 수 있으면 true.
  function gate(el,need,label){
    if(can(need))return true;
    injectCss();
    if(!info.user){
      el.innerHTML=`<div class="agate"><h2>로그인 필요</h2><p>마을 명단에 등록된 인원만 이용 가능. 디스코드 로그인 필요.</p><button type="button" class="lg">디스코드로 로그인</button></div>`;
      el.querySelector('.lg').onclick=login;
    }else if(!info.member){
      const id=info.discordId;
      el.innerHTML=`<div class="agate"><h2>마을 명단 미등록</h2><p>아래 디스코드 ID를 운영자에게 전달해 명단 추가 요청 필요. 추가 후 새로고침 시 이용 가능.</p>${id?`<div class="id">${esc(id)}<button type="button" class="cp" data-v="${esc(id)}">복사</button></div>`:''}</div>`;
    }else{
      el.innerHTML=`<div class="agate"><h2>${esc(need==='job'?'직업':need)} 권한 필요</h2><p>${esc(need==='job'?'직업(농부·어부·광부·목수·요리사·연금술사)':need)} 권한 보유자만 이용 가능. 필요 시 운영자에게 권한 요청.</p></div>`;
    }
    const cp=el.querySelector('.cp');
    if(cp)cp.onclick=async()=>{try{await navigator.clipboard.writeText(cp.dataset.v);cp.textContent='복사됨'}catch(e){cp.textContent='복사 실패'}setTimeout(()=>cp.textContent='복사',1400)};
    return false;
  }

  const ready=(async()=>{await refresh();if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));nav();return info})();
  if(sb)sb.auth.onAuthStateChange((_e,s)=>{const u=s?s.user:null;if((u&&u.id)===(info.user&&info.user.id))return;
    setTimeout(async()=>{await refresh();nav();subs.forEach(f=>{try{f(info)}catch(e){}})},0)});

  window.Auth={__v:1,sb,ready,info:()=>info,can,login,logout,gate,nav,face,faceOk,faceErr,noface:NOFACE,deco:Deco,utilAlert:showUtil,alert:Alert,sound:Sound,onChange:f=>subs.push(f),esc,nameOf};
})();
