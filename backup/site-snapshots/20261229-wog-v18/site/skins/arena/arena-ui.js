'use strict';

// Keep navigation inside Arena. The shared skins.js owns all three keyboard shortcuts.
const arenaUI = (() => {
  const $ = id => document.getElementById(id);
  const icon = id => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const notices = document.body.dataset.view==='community' && new URLSearchParams(location.search).has('notices');
  const page = notices ? 'notices' : document.body.dataset.view;
  const domestic = page==='domestic';
  const inSports = page==='sports' || domestic;
  const sportsPage = domestic || (!inSports && page!=='home' && load('last-sports','sports')==='domestic')
    ? 'sports-domestic.html' : 'sports-overseas.html';
  const services = {
    sports:['스포츠',sportsPage],
    casino:['라이브 카지노','casino.html'],
    slots:['슬롯 게임','slots.html']
  };
  const file = page==='events' ? 'index.html#events' : notices ? 'community.html?notices=1' :
    location.pathname.split('/').pop() || 'index.html';
  const navIcon = (name,src='header/nav-private-club.png') =>
    `<span class="nav-mark" data-icon="${name}" aria-hidden="true"><img src="../../assets/${src}" alt="" draggable="false"></span>`;

  document.querySelector('.top').innerHTML = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <filter id="arena-wordmark" color-interpolation-filters="sRGB">
      <feColorMatrix values="0 1.1 0 0 0  .62 .38 0 0 0  1.14 -.14 0 0 0  0 0 0 1 0"/>
    </filter>
    <symbol id="i-ball" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.7"/><path d="m12 7.9 4 2.9-1.5 4.7h-5L8 10.8Z" fill="currentColor" stroke-width="1"/><path d="M12 8V4m4 6.8 4-1.2m-5.5 5.9 2.5 3.4m-7.5-3.4L7 18.9m1-8.1L4 9.6"/><path fill="currentColor" stroke-width=".6" d="M8 3.4 12 5l4-1.6-4-1Zm12.1 3.4-1.3 3.4 2.7 2.8.2-2ZM3.9 6.8l1.3 3.4L2.5 13l-.2-2Zm15 11.4-3.5-.2-.6 3.1 2.5-1.2ZM5.1 18.2l3.5-.2.6 3.1-2.5-1.2Z"/></symbol>
    <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2"/><path d="M12 6.8V12l3.8 2.6"/></symbol>
    <symbol id="i-return" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 12h12m-3-3 3 3-3 3"/></symbol>
    <symbol id="i-search" viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></symbol>
    <symbol id="i-star" viewBox="0 0 24 24"><path d="m12 2 3.15 6.45 7.1 1.06-5.13 5 .99 7.02L12 18.15l-6.11 3.38.99-7.02-5.13-5 7.1-1.06Z"/></symbol>
    <symbol id="i-down" viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></symbol>
    <symbol id="i-next" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path d="m5 5 14 14M5 19 19 5"/></symbol>
    <symbol id="i-grid" viewBox="0 0 24 24"><g stroke="none" fill="currentColor"><rect x="2" y="2" width="8.5" height="8.5" rx="2"/><rect x="13.5" y="2" width="8.5" height="8.5" rx="2"/><rect x="2" y="13.5" width="8.5" height="8.5" rx="2"/><rect x="13.5" y="13.5" width="8.5" height="8.5" rx="2"/></g></symbol>
    <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M7.5 3v4m9-4v4"/></symbol>
    <symbol id="i-sort" viewBox="0 0 24 24"><path d="M3 5h10M3 10h8m-8 5h6m8-11v16m-4-4 4 4 4-4"/></symbol>
    <symbol id="i-pin" viewBox="0 0 24 24"><path d="m10 3 11 11m-2-2-6 3-1 4-7-7 4-1 3-6M8.5 15.5 3 21"/></symbol>
    <symbol id="i-ticket" viewBox="0 0 24 24"><path d="M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4Z"/><path d="M8 8v1m0 2.5v1M8 15v1"/></symbol>
    <symbol id="i-trash" viewBox="0 0 24 24"><path d="M3 6h18M9 6V3h6v3m-10 0 1 14q0 1 1.5 1h9q1.5 0 1.5-1l1-14M10 10v7m4-7v7"/></symbol>
    <symbol id="i-history" viewBox="0 0 24 24"><path d="M3.4 10a9 9 0 1 1 1.4 7M3 5v5h5m4-3v5l4 2"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path stroke-width="2.7" d="m4 12 5 5L20 6"/></symbol>
    <symbol id="i-cards" viewBox="0 0 24 24"><g transform="rotate(12,16,13)"><rect x="9" y="3" width="12" height="17" rx="1.8"/><path d="m15 8 2.2 3.5-2.2 3.5-2.2-3.5Z"/></g><path d="m10 6-6 1.5c-1 .3-1.6 1-1.4 2L5 20.2c.2 1 1 1.3 2 1.1l6-1.1"/></symbol>
    <symbol id="i-reels" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M4.7 10h3l-2 4.5M10.5 10h3l-2 4.5M16.4 10h3l-2 4.5"/></symbol>
    <symbol id="i-play" viewBox="0 0 24 24"><path d="M7 4v16l13-8Z"/></symbol>
    <symbol id="i-pause" viewBox="0 0 24 24"><path stroke-width="3" d="M8 5v14M16 5v14"/></symbol>
    <symbol id="i-talk" viewBox="0 0 24 24"><path d="M16 9c0 3.3-3.1 6-7 6a8 8 0 0 1-2.2-.3L3 16.4l.8-3.4A5.6 5.6 0 0 1 2 9c0-3.3 3.1-6 7-6s7 2.7 7 6Z"/><path d="M18.5 9.6A5.9 5.9 0 0 1 22 15a5.4 5.4 0 0 1-1.9 4l.8 3-3.7-1.6a8 8 0 0 1-2.2.3 7.5 7.5 0 0 1-6.1-3"/><path d="M6 9h.01M9 9h.01M12 9h.01"/></symbol>
    <symbol id="i-trophy" viewBox="0 0 24 24"><path d="M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2v1a6 6 0 0 0 6 6M18 5h4v1a6 6 0 0 1-6 6M12 14v4m-5 3h10l-2-3H9z"/></symbol>
    <symbol id="i-announce" viewBox="0 0 24 24"><path d="M3 9h4l10-5v15L7 14H3ZM7 9v5m-2 0 2 7h3l-1.6-6.2M20 8.5a5 5 0 0 1 0 6"/></symbol>
    <symbol id="i-gift" viewBox="0 0 24 24"><path d="M2 8h20v5H2zm2 5v8h16v-8M12 8v13M12 8C8 8 5 7.8 5 5.1c0-3.5 5.2-4 7 2.9Zm0 0c4 0 7-.2 7-2.9 0-3.5-5.2-4-7 2.9Z"/></symbol>
    <symbol id="i-edit" viewBox="0 0 24 24"><path d="m16 4 1-1a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1 1-5Zm-2 2 4 4"/></symbol>
  </svg>
    <a class="brand" href="index.html" aria-label="WOG ARENA 홈"><img src="art/wordmark.png" alt="WOG ARENA"></a>
    <nav aria-label="기타 서비스">
      <a class="home-link" href="index.html" ${page==='home'?'aria-current="page"':''}>${navIcon('home')}홈</a>
      <a href="sports-domestic.html" ${domestic?'aria-current="page"':''}>${navIcon('domestic')}국내형 스포츠</a>
      <a href="sports-overseas.html" ${page==='sports'?'aria-current="page"':''}>${navIcon('overseas')}해외형 스포츠</a>
      <a href="community.html" ${page==='community'?'aria-current="page"':''}>${navIcon('bbs')}자유게시판</a>
      <a href="results.html" ${page==='results'?'aria-current="page"':''}>${navIcon('scoreboard')}경기결과</a>
      <a href="events.html" ${page==='events'?'aria-current="page"':''}>${navIcon('events','lucide1-a449204de50c86.svg')}이벤트</a>
      <a href="community.html?notices=1" ${notices?'aria-current="page"':''}>${navIcon('notices','lucide-ba43680a01d741.svg')}공지사항</a>
    </nav>
    <div id="notice" role="status" aria-live="polite" hidden></div>
    <div class="clock">${icon('clock')} KST <time id="clock"></time></div>
    <a id="original" href="../../${file}" title="1번 기본스킨으로 돌아가기">${icon('return')}기본 화면</a>`;

  const menu = document.querySelector('.services');
  menu.innerHTML = Object.entries(services).map(([id,[name,href]])=>
    `<a class="service" href="${href}" ${id===(inSports?'sports':page)?'aria-current="page"':''}>
      <img src="art/menu-${id==='sports'?'sports-orange':id}.png" alt=""><span>${name}</span>
    </a>`).join('');

  const clock = new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',month:'2-digit',day:'2-digit',
    weekday:'short',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  function tick() {
    const v = Object.fromEntries(clock.formatToParts().map(t=>[t.type,t.value]));
    $('clock').textContent = `${v.month}.${v.day} (${v.weekday}) ${v.hour}:${v.minute}:${v.second}`;
  }
  tick();
  setInterval(tick,1000);

  let toast;
  function notify(text) {
    clearTimeout(toast);
    $('notice').textContent=text;
    $('notice').hidden=false;
    toast=setTimeout(()=>$('notice').hidden=true,2100);
  }

  // Resume only within this tab. A direct URL with filters always wins.
  function load(key, fallback, persistent=false) {
    try {
      return JSON.parse((persistent ? localStorage : sessionStorage).getItem('wog-arena-'+key)) ?? fallback;
    } catch { return fallback; }
  }
  function save(key, value, persistent=false) {
    try { (persistent ? localStorage : sessionStorage).setItem('wog-arena-'+key,JSON.stringify(value)); }
    catch { notify('이 브라우저에 선택 상태를 저장하지 못했습니다.'); }
  }
  const internal = document.referrer.startsWith(new URL('.', location.href).href);
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  const allProviders = (page==='casino' || page==='slots') && new URLSearchParams(location.search).get('view')==='all';
  const resumed = navigation==='back_forward' || navigation==='reload' || (internal && (!inSports || !location.search));
  const state = resumed && !allProviders ? load('view-'+page,null) : null;
  const previous = inSports && location.search && state?.route!==location.search ? null : state;
  if (inSports) {
    const rememberPage=()=>save('last-sports',page);
    rememberPage();
    window.addEventListener('pageshow',e=>{ if (e.persisted) rememberPage(); });
  }
  if (allProviders) history.replaceState(null,'',location.pathname);
  $('original').onclick=()=>{
    try { localStorage.setItem('wog-display-skin','graphite'); } catch {}
  };

  return { $, icon, page, services, notify, load, save, previous };
})();
