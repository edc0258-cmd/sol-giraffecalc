// 기린서버 생활 계산기 — 공통 로그인·권한 처리 · auth.js 1.3.0 (버전 표시 없는 파일: 바꿀 때 이 숫자를 올림)
(()=>{
  if(window.Auth&&window.Auth.__v){const n=()=>window.Auth.nav();document.readyState==='loading'?document.addEventListener('DOMContentLoaded',n,{once:true}):n();return}
  const cfg=window.SB_CONFIG||{};
  const sb=window.__MOCK_SB__||(cfg.url&&cfg.key&&window.supabase?window.supabase.createClient(cfg.url,cfg.key):null);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ROLE_PAGE={'요리사':'요리 계산기','연금술사':'연금술 계산기','운영자':'운영자 페이지'};
  const nameOf=u=>{const m=(u&&u.user_metadata)||{};return (m.custom_claims&&m.custom_claims.global_name)||m.full_name||m.name||'디스코드 사용자'};
  let info={configured:!!sb,user:null,member:false,roles:[],admin:false,discordId:'',name:'',mcName:'',memberName:''};
  const subs=[];

  function can(need,i=info){
    if(!need)return true;
    if(!i.configured)return true;
    if(need==='member')return i.member;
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

  const css=`.sitenav .in>*{flex:none}.sitenav a[data-need]{display:none}.sitenav a[data-need].ok{display:flex}
.sn-auth{margin-left:auto;display:flex;align-items:center;gap:8px;padding-left:12px;white-space:nowrap;color:#c9c4d6;font-size:14px}
.sn-auth b{color:#fff}.sn-auth .sl{color:#8f89a0;margin:0 -2px}.sn-auth b.mc{color:#f2c14e}.sn-auth .rl{font-size:12px;color:#f2c14e}
.sn-auth button{font:700 13px "Noto Sans KR",sans-serif;min-height:32px;padding:0 12px;border-radius:8px;border:0;cursor:pointer;background:#5865F2;color:#fff}
.sn-auth button.out{background:transparent;color:#c9c4d6;border:1px solid #4a4560}
.agate{max-width:560px;margin:clamp(24px,6vw,64px) auto;padding:28px 24px;border-radius:16px;text-align:center;background:light-dark(#f3f1f6,#1c1a22);color:light-dark(#1b1820,#f0edf4);font:16px/1.55 "Noto Sans KR",system-ui,sans-serif}
.agate h2{font:400 30px/1.1 "DHsite","Do Hyeon","Noto Sans KR",sans-serif;margin:0 0 10px}
.agate p{margin:0 0 16px;color:light-dark(#625c6b,#a59fae)}
.agate .id{display:inline-flex;gap:8px;align-items:center;background:light-dark(#fff,#121017);border:1px solid light-dark(#ddd8e2,#302b39);border-radius:10px;padding:6px 6px 6px 12px;font-weight:700;margin-bottom:12px}
.agate button{font:700 15px "Noto Sans KR",sans-serif;min-height:42px;padding:0 16px;border-radius:10px;border:0;cursor:pointer;background:#5865F2;color:#fff}
.by-sig{clear:both;margin:0;padding:20px max(4vw,16px) 22px;text-align:right;font:500 13px/1.4 "Noto Sans KR",system-ui,sans-serif;color:light-dark(#8a8494,#8d879a)}
.agate button.cp{min-height:32px;padding:0 10px;font-size:13px;background:transparent;color:inherit;border:1px solid currentColor}`;
  function injectCss(){if(document.getElementById('auth-css'))return;const s=document.createElement('style');s.id='auth-css';s.textContent=css;document.head.appendChild(s)}

  // 위쪽 메뉴 아이콘 — 링크 주소로 골라 글자 앞에 붙여요.
  const ICON={'./':'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    'enhance.html':'<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.4 6.8 19.2l1-5.9L3.5 9.2l5.9-.8z"/>',
    'xp.html':'<circle cx="12" cy="12" r="8"/><path d="M9 9l6 6M15 9l-6 6"/>',
    'market.html':'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
    'cooking.html':'<path d="M4 11h16v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 11h20M9 7c0-1.2 1.2-1.2 1.2-2.6M14 7c0-1.2 1.2-1.2 1.2-2.6"/>',
    'alchemy.html':'<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3M7.4 15h9.2"/>',
    'admin.html':'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'};
  const iconCss=`.sitenav .in>a{gap:7px}.sitenav .sn-ic{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;opacity:.85}
.sitenav a[aria-current] .sn-ic,.sitenav .home .sn-ic{opacity:1}`;
  function icons(){
    // 경험치 계산기(누구나): 메뉴에 없는 페이지면 강화 기대값 옆에 넣어요.
    {const e=document.querySelector('.sitenav .in>a[href="enhance.html"]');if(e&&!document.querySelector('.sitenav a[href="xp.html"]'))e.insertAdjacentHTML('afterend','<a href="xp.html">경험치</a>')}
    if(!document.getElementById('nav-ic-css')){const s=document.createElement('style');s.id='nav-ic-css';s.textContent=iconCss;document.head.appendChild(s)}
    for(const a of document.querySelectorAll('.sitenav .in>a')){
      const p=ICON[a.getAttribute('href')];
      if(!p||a.querySelector('.sn-ic'))continue;
      a.insertAdjacentHTML('afterbegin',`<svg class="sn-ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',icons,{once:true});else icons();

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

  // 서명은 모든 페이지 맨 밑 오른쪽에 하나만 둬요.
  function sig(){
    if(!document.body)return;
    let e=document.querySelector('.by-sig');
    if(!e){e=document.createElement('p');e.className='by-sig';e.textContent='by.진솔'}
    if(document.body.lastElementChild!==e)document.body.appendChild(e);
  }
  function nav(){
    injectCss();sig();icons();
    for(const a of document.querySelectorAll('.sitenav a[data-need]'))a.classList.toggle('ok',can(a.dataset.need));
    const box=document.querySelector('.sitenav .in');if(!box||!sb)return;
    let w=box.querySelector('.sn-auth');if(!w){w=document.createElement('span');w.className='sn-auth';box.appendChild(w)}
    if(info.user){
      const nm=info.memberName||info.name;  // 이름(운영자가 정한 이름, 없으면 디스코드 이름) / 마크 닉네임
      w.innerHTML=`<b>${esc(nm)}</b>${info.mcName?`<span class="sl">/</span><b class="mc">${esc(info.mcName)}</b>`:''}<button type="button" class="out">로그아웃</button>`;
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
      el.innerHTML=`<div class="agate"><h2>${esc(need)} 권한 필요</h2><p>${esc(need)} 권한 보유자만 이용 가능. 필요 시 운영자에게 권한 요청.</p></div>`;
    }
    const cp=el.querySelector('.cp');
    if(cp)cp.onclick=async()=>{try{await navigator.clipboard.writeText(cp.dataset.v);cp.textContent='복사됨'}catch(e){cp.textContent='복사 실패'}setTimeout(()=>cp.textContent='복사',1400)};
    return false;
  }

  const ready=(async()=>{await refresh();if(document.readyState==='loading')await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));nav();return info})();
  if(sb)sb.auth.onAuthStateChange((_e,s)=>{const u=s?s.user:null;if((u&&u.id)===(info.user&&info.user.id))return;
    setTimeout(async()=>{await refresh();nav();subs.forEach(f=>{try{f(info)}catch(e){}})},0)});

  window.Auth={__v:1,sb,ready,info:()=>info,can,login,logout,gate,nav,onChange:f=>subs.push(f),esc,nameOf};
})();
