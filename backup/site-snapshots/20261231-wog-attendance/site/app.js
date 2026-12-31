'use strict';
// The header, both rails and the slip live for the lifetime of the document.
let page, section, sportsPage, servicePage, overseasBoard;
let goToPage = (href,replace=false) => replace ? location.replace(href) : location.assign(href);
let viewController = new AbortController();
function onViewExit(cleanup) {
  viewController.signal.addEventListener('abort', cleanup, {once:true});
}
const routes = {home:'index.html', domestic:'sports-domestic.html', european:'sports-overseas.html', casino:'casino.html', slots:'slots.html', board:'community.html', results:'results.html'};
const glassSkin = document.documentElement.dataset.skin;
const graphiteLayout = typeof graphiteSlip !== 'undefined';
const primarySkin = document.documentElement.dataset.hybrid === '1';
const services = {deposit:'충전',withdraw:'환전',inquiry:'고객센터',payback:'페이백',notes:'쪽지','bet-history':'베팅내역',attendance:'출석부'};
let signedIn = primarySkin && loadData('demo-login',false)===true;
// A newer menu choice, login dialog or logout supersedes any pending visit.
let navigationId = 0;
function beginNavigation(){
  finishLoader?.();
  return ++navigationId;
}
function readRoute() {
  page = document.body.dataset.page;
  section = primarySkin && new URLSearchParams(location.search).get('section');
  sportsPage = page==='european' && ['esports','inplay'].includes(section) ? section : null;
  servicePage = page==='board' && Object.hasOwn(services,section) ? section : null;
  delete document.body.dataset.section;
  if (sportsPage) {
    document.body.dataset.section = sportsPage;
    document.title = (sportsPage === 'esports' ? 'E스포츠' : '인플레이') + ' | WOG · Way of Glory';
  }
}
readRoute();
const dowonSkin = document.documentElement.dataset.hybrid === '2';
const useWogClips = glassSkin !== 'totoro' && glassSkin !== 'yamato' && glassSkin !== 'murim' && glassSkin !== 'ocean' && glassSkin !== 'noir' && glassSkin !== 'eclipse' && glassSkin !== 'mechanica' && glassSkin !== 'goldrush' && glassSkin !== 'galaxy';
if (document.documentElement.hasAttribute('data-hybrid')) {
  routes.european = 'sports-overseas.html?skin='+document.documentElement.dataset.hybrid;
} else if (glassSkin) {
  for (const key of Object.keys(routes)) routes[key] = 'skins/' + glassSkin + '/' + routes[key];
}
const all = (selector, root=document) => [...root.querySelectorAll(selector)];
const named = (name, root=document) => all('[data-name="'+CSS.escape(name)+'"]',root);
const first = (name, root=document) => named(name,root)[0];
const nameOf = el => el?.dataset.name || '';
const ticketNodeId = el => el?.dataset.ticketId || el?.dataset.nodeId || '';
const words = el => el?.textContent.replace(/\s+/g,' ').trim() || '';
const paragraphs = el => all('p',el).map(words);
const labels = { '국내형 스포츠':'domestic','해외형 스포츠':'european','카지노':'casino','슬롯':'slots','자유게시판':'board','경기결과':'results','스포츠':'domestic' };
if (primarySkin) {
  routes.esports = routes.european + '&section=esports';
  routes.inplay = routes.european + '&section=inplay';
  labels['E 스포츠'] = labels['E스포츠'] = 'esports';
  labels['인플레이'] = 'inplay';
  labels['출석체크'] = 'attendance';
  for(const [key,title] of Object.entries(services)){
    routes[key] = routes.board + '?section=' + key;
    labels[title] = key;
  }
}
function control(el, action, label) {
  if(!el || el.classList.contains('wog-control')) return;
  el.classList.add('wog-control'); el.tabIndex=0; el.setAttribute('role','button');
  if(label) el.setAttribute('aria-label',label);
  el.addEventListener('click',event=>{event.stopPropagation();action(event)});
  el.addEventListener('keydown',e=>{if(e.target===el && (e.key==='Enter'||e.key===' ')){e.preventDefault();el.click()}});
}
function link(el,href,label) {
  if(!el || el.querySelector(':scope > a.route-link')) return;
  const a=document.createElement('a');a.className='route-link';a.href=href;a.setAttribute('aria-label',label);
  if(href===routes[servicePage || sportsPage || page])a.setAttribute('aria-current','page');el.append(a);
}
const dialog=document.createElement('dialog');dialog.className='wog-dialog';document.body.append(dialog);
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
function message(title,body,extra) {
  dialog.replaceChildren();const h=document.createElement('h2'),p=document.createElement('p'),actions=document.createElement('div'),close=document.createElement('button');
  h.id='dialog-heading';h.textContent=title;p.textContent=body;actions.className='actions';close.textContent='닫기';close.onclick=()=>dialog.close();
  dialog.setAttribute('aria-labelledby',h.id);dialog.append(h,p);if(extra)extra(dialog,actions);actions.append(close);dialog.append(actions);if(!dialog.open)dialog.showModal();
}
function previewOnly(label){
  if(label==='베팅내역' && overseasBoard)return overseasBoard.betHistory();
  const show=()=>message(label,'이 메뉴는 원본 서비스에서 이용할 수 있습니다.');
  if(['출석부','출석체크','전환','보너스전환'].includes(label))return withMember(show);
  show();
}
function menu(el,title) {
  const key=labels[title];
  if(key){
    const button=el.tagName==='BUTTON';
    if(!button)link(el,routes[key],title);
    else if(servicePage===key)el.setAttribute('aria-current','page');
    const visit=()=>goToPage(routes[key]);
    // Links and buttons are usable before the SPA module finishes loading.
    if(Object.hasOwn(services,key)){
      el.onclick=event=>{
        if(!button && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey))return;
        event.preventDefault();
        withMember(visit);
      };
    }else if(button)el.onclick=visit;
  }
  else if(title==='홈으로 이동')link(el,routes.home,title);
  else if(title==='공지사항')link(el,routes.board+'?notices=1',title);
  else if(title==='이벤트')link(el,routes.home+'#events',title);
  else control(el,()=>previewOnly(title),title);
}
function active(elements,current) {
  elements.forEach(el=>{el.classList.add('changed-selection');el.setAttribute('aria-pressed',String(el===current))});
}
function empty(container,text) {
  let box=container.querySelector(':scope > .local-empty');if(!text){box?.remove();return}
  if(!box){box=document.createElement('p');box.className='local-empty';container.append(box)}box.textContent=text;
}
function inputFor(el,label,placeholder) {
  const input=document.createElement('input'); input.className='wog-input';input.setAttribute('aria-label',label);input.placeholder=placeholder;
  all('p',el).forEach(p=>p.hidden=true);el.append(input);return input;
}
function routeMenus() {
  for(const el of named('gnbLink')){
    const title=paragraphs(el)[0],zone=el.parentElement;
    if(primarySkin && title==='미니게임'){
      zone.remove();
      continue;
    }
    // The export puts overseas last. Keep keyboard order in sync with the row.
    if(primarySkin && title==='해외형 스포츠')zone.parentElement.firstElementChild.after(zone);
    menu(el,title);
  }
  named('홈으로 이동').forEach(el=>menu(el,'홈으로 이동'));
  if(!first('홈으로 이동'))named('brandWrap').forEach(el=>menu(el,'홈으로 이동'));
  all('[data-name$=" 바로가기"],[data-name$=" 바로가기 영상"]').filter(el=>!['퀵 메뉴 바로가기','계정 바로가기','02 · 컨텐츠 바로가기'].includes(nameOf(el))).forEach(el=>menu(el,nameOf(el).split(' 바로가기')[0]));
  for(const el of named('item',first('topbar-right')||document))menu(el,words(el));
  if(!primarySkin)for(const el of named('authLogoutButton'))control(el,()=>previewOnly(words(el)),words(el));
  named('뒤로').forEach(el=>link(el,routes.home,'홈으로'));
  for(const el of named('search-row')){
    const holder=first('input',el);if(!holder)continue;
    const label=words(holder),input=inputFor(holder,label,label),target=label.includes('국내')?'domestic':sportsPage || 'european';
    if (target===sportsPage) input.placeholder=(sportsPage==='esports'?'E스포츠 검색 (게임/리그/팀명)':'인플레이 검색 (종목/리그/팀명)');
    input.type='search';const go=()=>{
      const url=new URL(routes[label.includes('국내')?'domestic':sportsPage || 'european'],document.baseURI);
      if(input.value.trim())url.searchParams.set('q',input.value.trim());
      goToPage(url.href);
    };
    input.addEventListener('keydown',e=>{if(e.key==='Enter')go()});const btn=[...el.children].find(n=>n!==holder && n.dataset.nodeId);
    control(btn,go,input.placeholder+' 실행');
    if((sportsPage || page)===target)input.value=new URLSearchParams(location.search).get('q')||'';
  }
  named('sport-row').forEach(el=>{const sport=words(first('label',el))||paragraphs(el).find(p=>/축구|야구|농구|배구|아이스하키/.test(p));
    if(sport)link(el,routes.domestic+'?sport='+encodeURIComponent(sport),sport+' 경기')});
}
function setupRailVideos() {
  if (!useWogClips) return;
  const motion=matchMedia('(prefers-reduced-motion: no-preference)');
  for(const [label,file] of [['카지노','rail-casino.webm'],['슬롯','rail-slot.webm']]){
    const card=first(label+' 바로가기 영상');
    const poster=card && first('quick-movie-video',card);
    if(!poster)continue;
    const video=document.createElement('video');
    video.className='absolute inset-0 size-full object-cover pointer-events-none';
    video.setAttribute('aria-hidden','true');
    video.defaultMuted=video.muted=true;
    video.autoplay=video.loop=video.playsInline=true;
    if(dowonSkin){video.autoplay=false;video.preload='none'}
    video.addEventListener('error',()=>video.remove());
    function sync(){
      if(!motion.matches){video.pause();video.remove();return}
      video.src='assets/'+file;
      // Fit the card interior without inheriting the slot poster's vertical offset.
      poster.after(video);
    }
    motion.addEventListener('change',sync);
    sync();
  }
}
function setupHeight() {
  // Each sports column scrolls independently below the fixed header.
  const sizes={'mx-auto':828,'min-h-0':828,'layoutShell':828,'layoutGrid':807,'panel':807,'detailPanel':766,'SCROLL · marketList':716,'SCROLL · leagueList':701,'국내형 스포츠 · 메인 패널':828,'스포츠 목록 패널':810,'SCROLL · 국내형 리그 및 경기 목록':704,'자유게시판 · 메인 패널':828,'경기결과 · 메인 패널':828,'SCROLL · 게시글 목록':599,'SCROLL · 경기결과 목록':593};
  if(page==='european')first('layoutGrid').parentElement.style.setProperty('--base-height','825px');
  for(const [name,height] of Object.entries(sizes))named(name).forEach(el=>{
    const original=String(el.className).match(/(?:^| )h-\[([\d.]+)px\]/);
    el.style.setProperty('--base-height',(original?original[1]:height)+'px');el.classList.add('view-grow');
  });
}
function setupProviders() {
  const panel=first(page==='casino'?'카지노 · 메인 패널':'슬롯 · 메인 패널');if(!panel)return;
  for(const card of [...panel.children].filter(el=>el.querySelector('[data-name^="원본 제공사 로고"]'))){
    card.classList.add('provider-card');control(card,()=>message(nameOf(card),'로컬 미리보기에서는 제공사 카드 디자인을 확인할 수 있습니다.',box=>{
      const src=card.querySelector('[data-name^="원본 제공사 로고"] img');if(src){const image=src.cloneNode();image.removeAttribute('class');image.alt=nameOf(card);box.append(image)}
    }),nameOf(card));
  }
  const category=first('슬롯 분류');
  if(category)for(const el of [...category.children].filter(n=>n.dataset.name))control(el,()=>{active([...category.children].filter(n=>n.dataset.name),el);message(nameOf(el)+' 슬롯','이 분류의 게임 목록은 로컬 시안에 포함되어 있지 않습니다.')},nameOf(el));
}
function loadData(key,fallback){try{return JSON.parse(sessionStorage.getItem('wog-'+key))??fallback}catch{return fallback}}
function saveData(key,val){try{sessionStorage.setItem('wog-'+key,JSON.stringify(val))}catch{}}
function savedSlip(){
  try{return JSON.parse(localStorage.getItem('wog-graphite-saved-slip'))}catch{return null}
}
const previousSlip=savedSlip();
let tickets=loadData('tickets',previousSlip?.tickets||[]),stake=loadData('stake',previousSlip?.stake||0);
const oddsControls=[];
function toggleOdd(item){
  if(!item)return;
  const found=tickets.some(t=>t.key===item.key);
  tickets=tickets.filter(t=>t.key!==item.key&&(!item.group||t.group!==item.group));
  if(!found)tickets.push(item);
  syncSlip();
}
function bindOdds(el,read){
  oddsControls.push([el,read]);control(el,()=>toggleOdd(read()),words(el));
}
let amountInput;
function syncSlip(){
  if(graphiteLayout && tickets.length>1)tickets=graphiteSlip.onePerMatch(tickets);
  const activePicks = new Map(tickets.map(t=>[t.key,t]));
  for(const [el,read] of oddsControls){
    const item=read(),pick=item&&activePicks.get(item.key);
    if(graphiteLayout&&pick&&!pick.detail)pick.detail=graphiteSlip.describe(el,pick);
    el.dataset.picked=String(Boolean(pick));el.setAttribute('aria-pressed',el.dataset.picked);
  }
  saveData('tickets',tickets);saveData('stake',stake);
  if(loadData('keep-slip',Boolean(previousSlip))){
    try{localStorage.setItem('wog-graphite-saved-slip',JSON.stringify({tickets,stake}))}catch{}
  }
  const shell=first('아직 선택 내역 없음')||first('bet-empty');if(!shell)return;
  const remove=key=>{tickets=tickets.filter(i=>i.key!==key);syncSlip()};
  if(graphiteLayout)graphiteSlip.render(tickets,remove,stake);
  else{
    shell.querySelector('.slip-list')?.remove();
    if(tickets.length){const list=document.createElement('div');list.className='slip-list';
      for(const t of tickets){const b=document.createElement('button');b.textContent=t.match+' · '+t.label+'  '+t.odd.toFixed(2)+'  ×';b.setAttribute('aria-label',b.textContent+' 삭제');b.onclick=()=>remove(t.key);list.append(b)}shell.append(list)}
  }
  if(amountInput && document.activeElement!==amountInput)amountInput.value=stake?stake.toLocaleString('ko-KR'):'';
  if(overseasBoard)return overseasBoard.update(activePicks);
  if(graphiteLayout)return;
  const total=tickets.reduce((p,t)=>p*t.odd,tickets.length?1:0),payout=Math.floor(stake*total).toLocaleString('ko-KR')+' 원';
  const sum=first('베팅 요약');if(sum){const p=all('p',sum);if(p.length>=4){p[1].textContent=total.toFixed(2)+' 배';p[3].textContent=payout}}
  const rows=named('bet-summary-row');if(rows.length>=2){const a=first('value',rows[0])?.querySelector('p'),b=first('value',rows[1])?.querySelector('p');if(a)a.textContent=total.toFixed(2);if(b)b.textContent=payout}
}
function setupSlip(){
 const holder=first('Amount input')||first('input',first('bet-input')||document.createElement('div'));
 if(holder){amountInput=inputFor(holder,'베팅 금액',first('Amount input')?'0 원':'0');amountInput.classList.add('amount');amountInput.inputMode='numeric';amountInput.addEventListener('input',()=>{stake=Math.min(999999999,Number(amountInput.value.replace(/\D/g,''))||0);amountInput.value=stake?stake.toLocaleString('ko-KR'):'';syncSlip()})}
 const presets=all('[data-name^="+ "]');const quick=first('bet-quick');if(quick)presets.push(...named('button',quick));
 for(const el of presets)control(el,()=>{stake=Math.min(999999999,stake+Number((nameOf(el).startsWith('+')?nameOf(el):words(el)).replace(/\D/g,'')));syncSlip()});
 for(const key of ['↺ 초기화','reset'])named(key).forEach(el=>control(el,()=>{stake=0;syncSlip()},'금액 초기화'));
 for(const el of [...named('Delete All'),...named('clear').filter(n=>/Delete All/i.test(words(n)))])control(el,()=>{tickets=[];syncSlip()},'전체 선택 삭제');
 for(const key of ['MAX','max'])named(key).forEach(el=>control(el,()=>{
   const balance=named('balance-row').find(row=>words(row).includes('보유머니'));
   stake=balance?Number(words(first('value',balance)).replace(/\D/g,'')):0;syncSlip()
 },'보유 금액 입력'));
 for(const el of all('[data-name="⌁  베팅하기"],[data-name="bet-card"] [data-name="primary"]'))control(el,()=>withMember(()=>{
   if(overseasBoard)return overseasBoard.review();
   if(routes.inplay && tickets.some(t=>t.detail?.section==='inplay'))return goToPage(routes.inplay);
   message('베팅 슬립',tickets.length?'로컬 미리보기입니다. 선택한 항목 '+tickets.length+'개 · 입력 금액 '+stake.toLocaleString('ko-KR')+'원':'먼저 경기의 배당을 선택하세요.')
 }),'슬립 확인');
}
function accountActions(){
 for(const box of [...named('user-actions'),...named('계정 바로가기 · 비로그인')]){
   for(const el of [...box.children].filter(c=>c.dataset.name&&words(c)))menu(el,words(el));
 }
 for(const el of [...named('convertButton'),...named('clear').filter(n=>!n.classList.contains('wog-control'))]) {
   if(words(el))control(el,()=>previewOnly(words(el)),words(el));
 }
 const toggle=first('슬립 유지 · OFF')||first('toggle');
 if(toggle){
   const render=()=>{
     const keep=loadData('keep-slip',Boolean(previousSlip));toggle.setAttribute('aria-pressed',String(keep));
     const label=toggle.querySelector('p');if(label)label.textContent=keep?'ON':'OFF';
   };
   control(toggle,()=>{
     const keep=toggle.getAttribute('aria-pressed')!=='true';saveData('keep-slip',keep);
     if(!keep){try{localStorage.removeItem('wog-graphite-saved-slip')}catch{}}
     render();syncSlip();
   },'슬립 유지');render();
   if(graphiteLayout&&amountInput){
     // History must not restore an old form value over the current slip.
     amountInput.autocomplete='off';
     window.addEventListener('pageshow',event=>{
       if(!event.persisted)return;
       tickets=loadData('tickets',tickets);
       stake=loadData('stake',stake);
       amountInput.value=stake?stake.toLocaleString('ko-KR'):'';
       render();syncSlip();
     });
   }
 }
}
const headerIcons={
  '국내형 스포츠':'domestic','해외형 스포츠':'overseas','E 스포츠':'esports','인플레이':'inplay',
  '카지노':'casino','슬롯':'slot','미니게임':'minigame','가상 스포츠':'virtual','자유게시판':'bbs','경기결과':'scoreboard'
};
const headerSubmenus={
  minigame:['EOS파워볼','PBG','슈퍼게임','슈어맨','MGM','로터스'],
  virtual:['축구','농구','개경주','경마']
};

// The original header uses two asymmetric, deterministic fans of 32 sparks.
function headerWave(){
  const template=document.createDocumentFragment();
  const phases=[[.13,.82,1.37,2.46,3.08,3.91,4.44,5.22],[.48,1.64,2.17,2.93,3.76,4.58,5.31,6.07]];
  for(let side=0;side<2;side++){
    const right=side===1;
    for(let i=0;i<32;i++){
      const index = right ? (9*i+5)%32 : i;
      const phase = phases[side][i%8] + i*(right ? 0.113 : 0.071);
      const x = right ? 71.75+2.55*Math.cos(1.35*phase+.29*i) : 50.5+1.65*Math.sin(1.9*phase+.17*i);
      const y = 31 + (right ? 2.6*Math.sin(1.42*phase+.37*i) : 2.1*Math.cos(1.15*phase+.21*i));
      const dx = right
        ? 29+2.18*i+3.2*Math.cos(.85*phase+.23*i)+(i%4)*.75
        : -(23+2.08*i+2.4*Math.sin(phase+.19*i)+(i%3)*.95);
      const amplitude = right ? 1.95+(i%6)*.39 : 1.55+(i%5)*.34;
      const dy = amplitude*(Math.sin(phase+i/31*Math.PI*(right ? 1.37 : 1.05))>=0 ? 1 : -1);
      const size = 2.7 + (right ? (index*7%5)*.3 : 0) + (i/31<.14 ? .35 : 0);
      const delay = (i%16)*.0015 + (right ? .002 : 0);
      const duration = right ? 1.12+(4*i%7)*.038 : 1.08+(5*i%7)*.035;
      const alpha = right ? .68+(index%5)*.052 : .74+(index%4)*.055;
      const spark=document.createElement('i');
      spark.className='nav-spark';
      spark.style.cssText='left:'+x.toFixed(3)+'px;top:'+y.toFixed(3)+'px;--dx:'+dx.toFixed(3)+'px;--dy:'+dy.toFixed(3)+'px;--size:'+size.toFixed(3)+'px;--delay:'+delay.toFixed(3)+'s;--duration:'+duration.toFixed(3)+'s;--alpha:'+alpha.toFixed(3);
      template.append(spark);
    }
  }
  return template;
}

// The exported home and sports documents have different example users.
// Skin 1 keeps one demo session in this tab, independent of the entry route.
const demoBalance=1017630;
function setupMemberControls(header){
  const actions=first('GNB · 비로그인',header)||first('GNB utility',header);
  const profile=document.querySelector('.g-profile');
  const profileButton=profile.querySelector('button');
  const amount=first('value',first('balance-row'));
  async function open(mode,afterLogin){
    // If logout just cleared a private page, let the home page finish underneath.
    const id=viewController.signal.aborted?navigationId:beginNavigation();
    try{
      const {openAuth}=await import('./graphite-auth.js?v=95b4562c2740');
      if(signedIn || id!==navigationId)return;
      // Keep the continuation on this dialog only. Closing it discards the request.
      openAuth(mode,()=>{
        setSession(true);
        if(id===navigationId)afterLogin?.();
      });
    }catch(error){
      if(id!==navigationId)return;
      console.error(error);
      message('회원 메뉴','창을 불러오지 못했습니다. 새로고침 후 다시 시도해 주세요.');
    }
  }
  function render(){
    actions.dataset.name=signedIn?'GNB utility':'GNB · 비로그인';
    actions.replaceChildren();
    const options=signedIn?[['logout','로그아웃']]:
      [['login','로그인'],['join','회원가입'],['anonymous','무기명 회원가입']];
    for(const [mode,label] of options){
      const btn=document.createElement('button');
      btn.type='button';
      btn.className='nav-account wog-control text-[13px]';
      btn.dataset.name=mode==='logout'?'authLogoutButton':label;
      btn.setAttribute('aria-label',label);
      if(mode!=='logout')btn.setAttribute('aria-haspopup','dialog');
      btn.innerHTML=(mode==='logout'?'<img src="assets/lucide5-b2c8ef3ac2d42b.svg" alt="">':'')+'<p>'+label+'</p>';
      btn.onclick=()=>mode==='logout'?setSession(false):open(mode);
      actions.append(btn);
    }
    profile.querySelector('strong span').textContent=signedIn?'LV. 0':'WOG';
    profile.querySelector('strong b').textContent=signedIn?'123':'비회원';
    const label=signedIn?'정보수정':'로그인';
    profileButton.firstChild.textContent=label;
    profileButton.setAttribute('aria-label',label);
    amount.textContent=signedIn?demoBalance.toLocaleString('ko-KR')+' 원':'—';
  }
  function setSession(value){
    signedIn=value;
    saveData('demo-login',signedIn);
    render();
    const button=actions.firstElementChild;
    (button.offsetWidth?button:document.querySelector('.tab-member'))?.focus({preventScroll:true});
    if(!signedIn)leaveMemberView();
  }
  function leaveMemberView(){
    beginNavigation();
    if(servicePage){
      viewController.abort();
      document.querySelector('.g-service')?.replaceChildren();
      goToPage(routes.home,true);
    }else if(document.querySelector('.gd-tabs [data-tab="내 글"][aria-pressed=true]')){
      document.querySelector('.gd-tabs [data-tab="전체"]').click();
    }
  }
  control(profileButton,()=>signedIn?previewOnly('정보수정'):open('login'));
  profileButton.setAttribute('aria-haspopup','dialog');
  render();
  window.addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    signedIn=loadData('demo-login',false)===true;
    render();
    if(!signedIn)leaveMemberView();
  });
  return action=>signedIn?action():open('login',action);
}

function setupHeaderHover(){
  const wave=graphiteLayout?null:headerWave(),header=first('app-header');
  for(const el of named('gnbLink',header)){
    const title=paragraphs(el)[0],icon=headerIcons[title];
    if(!icon)continue;
    const zone=el.parentElement,anchor=el.querySelector('a.route-link');
    if(primarySkin && anchor)anchor.tabIndex=0;
    const badges=first('badges',el),label=document.createElement('span');
    zone.classList.add('nav-zone');el.classList.add('nav-motion');
    if(anchor?.hasAttribute('aria-current') && glassSkin!=='yamato')zone.classList.add('nav-current');
    label.className='nav-title';label.textContent=title;label.dataset.label=title;
    if(graphiteLayout){
      const mark=document.createElement('i');
      mark.className='g-nav-icon';mark.dataset.mark=icon;mark.setAttribute('aria-hidden','true');
      const atlas=dowonSkin?'dowon/murim-menu':'header/nav-private-club';
      mark.innerHTML='<span><img src="assets/'+atlas+'.png" alt="" draggable="false"></span>';
      el.replaceChildren(...[mark,label,badges,anchor].filter(Boolean));
    }else{
      const marker=first('현재 메뉴 표시',el);
      const overseasArt=useWogClips?'assets/glass/'+glassSkin+'-overseas.png':'assets/image-figma-gnb-overseas-png-49bebbac3767d0.png';
      const art=icon==='overseas'?overseasArt:'assets/header/figma-gnb-'+icon+'.png';
      el.style.setProperty('--header-icon','url("'+new URL(art,document.baseURI).href+'")');
      const sweep=document.createElement('b'),sparks=document.createElement('span');
      sweep.className='nav-sweep';sweep.setAttribute('aria-hidden','true');
      sparks.className='nav-sparks';sparks.setAttribute('aria-hidden','true');
      el.replaceChildren(...[marker,label,badges,sweep,sparks,anchor].filter(Boolean));
      function prepareSparks(){if(!sparks.firstChild)sparks.append(wave.cloneNode(true))}
      zone.addEventListener('pointerenter',prepareSparks,{once:true});
      zone.addEventListener('focusin',prepareSparks,{once:true});
      if(zone.classList.contains('nav-current'))prepareSparks();
    }
    const items=headerSubmenus[icon];
    if(!items)continue;
    const layer=first('accordionLayer',zone)||document.createElement('div');
    if(!layer.parentElement)zone.append(layer);
    layer.className='nav-sub-layer';layer.removeAttribute('style');
    const panel=document.createElement('div');panel.className='nav-sub-panel';
    panel.id='header-sub-'+icon;el.setAttribute('aria-controls',panel.id);
    panel.style.height=(items.length*26+(items.length-1)*8+16)+'px';
    for(const item of items){
      const button=document.createElement('button'),text=document.createElement('span');button.type='button';text.textContent=item;
      button.append(text);button.addEventListener('click',()=>previewOnly(item));panel.append(button);
    }
    layer.replaceChildren(panel);
    const setOpen=open=>{
      zone.classList.toggle('nav-open',open);panel.inert=!open;
      el.setAttribute('aria-expanded',String(open));
    };
    setOpen(false);
    zone.addEventListener('pointerenter',()=>setOpen(true));
    zone.addEventListener('pointerleave',()=>{if(!zone.contains(document.activeElement))setOpen(false)});
    zone.addEventListener('focusin',()=>setOpen(true));
    zone.addEventListener('focusout',e=>{if(!zone.contains(e.relatedTarget)&&!zone.matches(':hover'))setOpen(false)});
    zone.addEventListener('keydown',e=>{
      if(e.key==='Escape'){(anchor||el).focus();setOpen(false)}
    });
  }
  if(primarySkin)return;
  const accountButtons=['authLogoutButton','로그인','회원가입','무기명 회원가입'];
  for(const name of accountButtons)for(const button of named(name,header)){
    button.classList.add('nav-account');
    if(!button.classList.contains('wog-control'))control(button,()=>previewOnly(name),name);
  }
}

const withMember=primarySkin?setupMemberControls(first('app-header')):action=>action();
setupHeight();routeMenus();setupRailVideos();setupHeaderHover();setupProviders();setupSlip();accountActions();syncSlip();

// Deferred view scripts declare their initializers once. Only the center is remounted.
function setupCenter(view) {
  // A direct link or a history traversal has already changed the address.
  // Show only the public board until this particular login succeeds.
  if(servicePage && !signedIn){
    const target=location.href;
    history.replaceState(history.state,'',routes.board+'?skin=1');
    readRoute();
    withMember(()=>goToPage(target,true));
  }
  if (page==='home' || page==='european' || page==='results') setupLiveFeed();
  if (page==='home') setupGraphiteHome();
  if (page==='domestic') {
    setupSports();
    setupDomesticView();
  }
  if (page==='european') setupOverseas(view===undefined ? undefined : view?.sports || null);
  if (page==='casino' || page==='slots') {
    setupProviderMotion();
    setupLounge();
  }
  if (page==='board' || page==='results') setupLists(view?.directory);
  syncSlip();
  document.dispatchEvent(new Event('wog:view'));
}
if (primarySkin) document.addEventListener('DOMContentLoaded', () => {
  setupCenter();
  import('./graphite-spa.js?v=38c8d48c27ae');
}, {once:true});
