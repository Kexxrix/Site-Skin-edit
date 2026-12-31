'use strict';

// Use the Arena fixture list inside the Graphite shell. The header, search fields,
// member panel and ticket stay in the WOG page and keep their existing handlers.
function createArenaUI() {
  const signal = viewController.signal;
  const $ = id => document.getElementById(id);
  const hybrid = document.documentElement.dataset.hybrid;
  const prefix = 'wog-hybrid-';
  const paths = {
    next: '<path d="m9 5 7 7-7 7"/>',
    pin: '<path d="m10 3 11 11m-2-2-6 3-1 4-7-7 4-1 3-6M8.5 15.5 3 21"/>',
    down: '<path d="m5 9 7 7 7-7"/>',
    search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>'
  };
  const icon = id => '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+paths[id]+'</svg>';
  const field = document.querySelector('[data-name=search-row] input[aria-label*="해외형"]');
  field.id = 'find';

  let timer;
  onViewExit(() => clearTimeout(timer));
  function notify(text) {
    clearTimeout(timer);
    $('board-notice').textContent = text;
    $('board-notice').hidden = false;
    timer = setTimeout(() => $('board-notice').hidden = true, 2100);
  }
  function load(name, fallback, persistent=false) {
    try { return JSON.parse((persistent ? localStorage : sessionStorage).getItem(prefix+name)) ?? fallback; }
    catch { return fallback; }
  }
  function save(name, value, persistent=false) {
    try { (persistent ? localStorage : sessionStorage).setItem(prefix+name,JSON.stringify(value)); }
    catch { notify('선택 상태를 저장하지 못했습니다.'); }
  }

  const trigger = $('expand-sports');
  const menu = $(trigger.getAttribute('aria-controls'));
  function open(show, focus=false) {
    menu.hidden = !show;
    trigger.setAttribute('aria-expanded',String(show));
    if (!focus) return;
    if (!show) trigger.focus({preventScroll:true});
    else (menu.querySelector('[aria-pressed=true]') || menu.querySelector('button'))?.focus({preventScroll:true});
  }
  trigger.onclick = event => open(menu.hidden,event.detail===0);
  menu.addEventListener('click',event=>{
    if (event.target.closest('[data-sport]')) open(false,true);
  });
  document.addEventListener('keydown',event=>{
    if (event.key==='Escape' && !menu.hidden && !event.isComposing) {
      event.preventDefault();
      open(false,true);
    }
  },{signal});
  for (const event of ['pointerdown','focusin']) document.addEventListener(event,e=>{
    if (!menu.hidden && !menu.contains(e.target) && !trigger.contains(e.target)) open(false);
  },{signal});
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  const saved = load('view-sports',null);
  const previous = ['back_forward','reload'].includes(navigation) && saved?.route===location.search ? saved : null;
  return { $, icon, notify, load, save, previous, hybrid };
}

const sportsImage = path => 'assets/sports/'+path+(path.endsWith('.ico')?'':'.png');
let arenaFixtures;
function createArenaFixtures(fixtureSchedule) {
  const { sports, countries, fixtures, leagues } = fixtureSchedule;
  const mark = path => `<img alt="" data-mark="${path}" src="${sportsImage(path)}" draggable="false">`;
  const byId = new Map(fixtures.map(f=>[f.id,f]));
  const mainSports = Object.keys(sports).slice(0,5);
  function sportIcon(id) {
    if (sportsPage==='esports') return id==='all' ? `<img class="sport-ball" src="skins/clear/balls/esports.webp" alt="">` : mark(esportsSchedule.marks(id));
    return `<img class="sport-ball" src="skins/clear/balls/${id}.webp" alt="" draggable="false">`;
  }
  const fixtureName = f => f.home.name+' vs '+f.away.name;
  const onDate = f => f.stamp.slice(0,10);
  const shortDate = d => d.slice(5).replace('-','.');
  const dayName = d => shortDate(d)+' ('+'일월화수목금토'[new Date(d+'T00:00:00Z').getUTCDay()]+')';
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\s._\-·/]/g,'');
  const aliases = {
    'manchester-city':'맨시티 Man City','manchester-united':'맨유 Man Utd','paris-saint-germain':'PSG 파리생제르망',
    arsenal:'아스날',barcelona:'바르사 바르샤','atletico-madrid':'AT마드리드',internazionale:'인테르',
    'tottenham-hotspur':'스퍼스 토트넘 핫스퍼','los-angeles-dodgers':'엘에이 다저스 LAD',
    'new-york-yankees':'NYY','los-angeles-lakers':'LAL 엘에이 레이커스','golden-state-warriors':'GSW 골스',
    'oklahoma-city-thunder':'OKC 오클라호마시티 썬더',gen:'젠지 geng',t1:'티원',dk:'디플러스 담원',
    hle:'한화생명 e스포츠',prx:'페이퍼 렉스',fnc:'프나틱',drx:'디알엑스',kt:'케이티'
  };
  const clubs = new Map();
  const terms = new Map(fixtures.map(f=>{
    for (const team of [f.home,f.away]) if (team.image.startsWith('teams/')) {
      clubs.set(normalize(team.name),team.key);
      clubs.set(normalize(team.key),team.key);
    }
    const l = f.league;
    const names = [l.title,l.place,l.id,l.keywords,sports[l.sport],l.sport,f.home.name,f.away.name,
      f.home.key,f.away.key,aliases[f.home.key],aliases[f.away.key],countries[f.home.key],countries[f.away.key]];
    if ([l.flag,f.home.key,f.away.key].includes('kr')) names.push('한국');
    return [f,normalize(names.join('|'))];
  }));
  // Exact names win over substrings, e.g. 축구 should not include 미식축구.
  function matchQuery(term,scope=leagues) {
    const q=normalize(term);
    if (!q) return ()=>true;
    const sport=Object.keys(sports).find(id=>normalize(id)===q || normalize(sports[id])===q);
    if (sport) return f=>f.league.sport===sport;
    if (sportsPage==='esports') {
      if (q==='esports' || q==='e스포츠') return ()=>true;
      const game=Object.keys(sports).find(id=>esportsSchedule.keywords[id].split(' ').some(k=>normalize(k)===q));
      if (game) return f=>f.league.game===game;
    }
    const league=scope.find(l=>normalize(l.id)===q || normalize(l.title)===q ||
      /^[a-z0-9]+$/.test(q) && l.keywords.toLowerCase().split(' ').includes(q));
    if (league) return f=>f.league.id===league.id;
    // Do not match '레알 마드리드' by taking '레알' and '마드리드' from two different clubs.
    const club=clubs.get(q);
    if (club) return f=>f.home.key===club || f.away.key===club;
    const words=term.split(/\s+/).map(normalize);
    return f=>words.every(word=>terms.get(f).includes(word));
  }
  const dateLabel = f => f.live ? liveClock(f) :
    `<time datetime="${onDate(f)}T${f.stamp.slice(-5)}:00+09:00">${shortDate(onDate(f))}<strong>${f.stamp.slice(-5)}</strong>${f.league.game?'<small>BO'+f.league.best+'</small>':''}</time>`;
  function teams(f) {
    return `<span class="teams">${[f.home,f.away].map((t,i)=>
      `<span class="${t.name.length>9?'long':''}">${mark(t.image)}${t.name}${f.live?livePoint(f,i):''}</span>`).join('')}</span>`;
  }

  // The full 30-sport feed has over 200,000 selections. Only create price rows in view.
  const priceCache = new Map();
  function markets(f) {
    if (f.live) return f.offers;
    if (!priceCache.has(f)) {
      if (priceCache.size >= 48) priceCache.delete(priceCache.keys().next().value);
      priceCache.set(f,overseasMarkets(f));
    }
    return priceCache.get(f);
  }
  function readPick(id) {
    if (typeof id!=='string') return;
    const [gameId,m,r,o] = id.split(':');
    const game = byId.get(gameId);
    if (!game || !/^\d+:\d+:\d+$/.test([m,r,o].join(':'))) return;
    const offer = markets(game)[m];
    const option = offer?.rows[r]?.options[o];
    if (!option || id!==[gameId,m,r,o].join(':')) return;
    return {game,id,market:offer.title,choice:option.choice,odd:option.odd};
  }
  function price(picks,f,m,r,o,label) {
    const market=markets(f)[m], opt=market.rows[r].options[o];
    const id=[f.id,m,r,o].join(':');
    const text=label ?? opt.label;
    const caption=fixtureName(f)+' · '+market.title+' · '+opt.choice+' '+opt.odd.toFixed(2);
    const size=text.length>=10?' class="long"':'';
    return `<button class="odd" title="${caption}" aria-label="${caption}" data-price="${id}" aria-pressed="${picks.get(f.id)?.id===id}">${text?'<span'+size+'>'+text+'</span>':''}<b>${opt.odd.toFixed(2)}</b></button>`;
  }
  function syncPrices(picks) {
    for (const el of document.querySelectorAll('.wog-center [data-price]')) {
      const active = picks.get(el.dataset.price.split(':')[0])?.id===el.dataset.price;
      if (el.getAttribute('aria-pressed')!==String(active)) el.setAttribute('aria-pressed',active);
      if (el.hasAttribute('data-picked')) el.dataset.picked=String(active);
    }
  }
  return { mark, byId, mainSports, sportIcon, fixtureName, onDate, dayName, normalize, matchQuery,
    dateLabel, teams, markets, readPick, price, syncPrices };
}

function setupFixtureList({ticket,review,betHistory,rescheduled,drawCard}, view) {
  const fixtureSchedule = sportsPage==='esports' ? esportsSchedule : sportsPage==='inplay' ? inplayFeed : overseasSchedule;
  const arenaUI = createArenaUI();
  arenaFixtures = createArenaFixtures(fixtureSchedule);
  const { sports, leagues, fixtures } = fixtureSchedule;
  const { $, icon, notify, previous, hybrid } = arenaUI;
  const { mark, byId, fixtureName, onDate, dayName, normalize, matchQuery,
    dateLabel, teams, markets, readPick, price, syncPrices } = arenaFixtures;
  const { mainSports, sportIcon } = arenaFixtures;
  const categories = ['승무패','핸디캡','언더/오버'];
  const compare = categories.length;
  const types = ['전체',...categories,'기타'];
  const savedPins=arenaUI.load('pins',[],true);
  const pins = new Set(Array.isArray(savedPins) ? savedPins : []);
  const params = new URLSearchParams(location.search);
  const requested = params.get('sport');
  const requestedLeagues = params.getAll('league').map(term=>leagues.find(l=>l.title===term || l.id===term)).filter(Boolean);
  let sport = Object.keys(sports).find(k=>k===requested || sports[k]===requested) ||
    (requestedLeagues.length===1 ? requestedLeagues[0].sport : 'all');
  const checked = new Set(requestedLeagues.map(l=>l.id));
  $('find').value = params.get('q') || '';
  let quick=0, type=0;
  let current=null, visible=[], matches=[], includeDraw=false;
  const closedMarkets=new Set();
  const folded = new Set();
  const main = document.querySelector('.wog-center');
  const list = $('games'), detail = $('markets');
  const matchFirst = primarySkin && !sportsPage;
  if (matchFirst) {
    // Keep the locate action and the small-screen back button on the match itself.
    const details=main.querySelector('.details');
    details.classList.add('match-first');
    const toolbar=details.querySelector('.toolbar');
    toolbar.replaceChildren($('locate'));
    details.querySelector('.broadcast').prepend(toolbar);
  }
  const marketSearch = $('market-search');
  let cards = arenaUI.load('overseas-layout','card',true)!=='list';
  const compactList = () => $('fold').getAttribute('aria-expanded')==='false';
  const syncCompact = () => main.classList.toggle('compact',!matchFirst && (!cards || sportsPage==='inplay') && compactList());
  const fixtureDate = f => cards && !matchFirst ? onDate(f) : dayName(onDate(f));
  const highlights=document.querySelector('.g-left [data-name="latest-game-list"]');
  const nowKst=()=>Date.now()+9*3600000;
  const atKickoff=(start,fn)=>setTimeout(fn,Math.min(start-nowKst()+100,2147483647));
  const directoryTitle=document.querySelector('.g-left [data-name="sidebar-section"] .g-left-heading').lastChild;
  const hotTitle=highlights.previousElementSibling.lastChild;
  const previousDirectory=directoryTitle.textContent, previousTitle=hotTitle.textContent;
  const previousGames=[...highlights.childNodes];
  let highlightsTimer;
  directoryTitle.textContent='국내형 바로가기';
  const channel = sportsPage==='esports' ? 'E스포츠' : sportsPage==='inplay' ? '인플레이' : '해외형';
  hotTitle.textContent=channel+' 주요 경기';
  if (sportsPage) {
    const bar=main.querySelector('.sport-bar');
    bar.setAttribute('aria-label',channel+' 종목');
    $('games').setAttribute('aria-label',channel+' 경기 목록');
    $('expand-sports').hidden=true;
    $('find').setAttribute('aria-label',$('find').placeholder);
    $('matchup').setAttribute('aria-live',sportsPage==='inplay'?'off':'polite');
    const caption=document.createElement('span');
    caption.textContent=sportsPage==='inplay'?'모의 LIVE':'E스포츠';
    caption.className='feed-tag';
    $('count').parentElement.append(caption);
  }

  // The feed stores KST wall-clock times. Keep the seven quick links on the same
  // rolling fixtures as the board instead of the fixed domestic demo dates.
  function showHighlights() {
    const now=nowKst();
    const games=sportsPage ? leagues.map(l=>l.games[0]).slice(0,7) :
      ['premier-league','la-liga','nba','mlb','v-league-men','nhl','kbo']
      .map(id=>leagues.find(l=>l.id===id)?.games.find(f=>f.start>now)).filter(Boolean)
      .sort((a,b)=>a.start-b.start);
    highlights.innerHTML=games.map(f=>{
      const day=onDate(f), time=f.stamp.slice(-5);
      return `<a class="g-popular-match" data-highlight="${f.id}" href="${routes[sportsPage||'european']}&amp;match=${f.id}"${f===current?' aria-current="true"':''}>
        ${f.live ? liveClock(f,'g-match-time') : `<time class="g-match-time" datetime="${day}T${time}:00+09:00" title="${f.stamp}">${day.slice(5).replace('-','.')}<strong>${time}</strong><small>${f.league.best?'BO'+f.league.best:'프리매치'}</small></time>`}
        <span class="g-match-league"><span>${sports[f.league.sport]}</span><img class="g-league-mark" src="${sportsImage(f.league.mark)}" alt="">${f.league.title}</span>
        <span class="g-match-team">${mark(f.home.image)}${f.home.name}${f.live?livePoint(f,0):''}</span>
        <span class="g-match-team">${mark(f.away.image)}${f.away.name}${f.live?livePoint(f,1):''}</span>
      </a>`;
    }).join('');
    if (games.length && !sportsPage) highlightsTimer=atKickoff(games[0].start,showHighlights);
  }
  showHighlights();
  highlights.onclick=event=>{
    const link=event.target.closest('[data-highlight]');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    locate(byId.get(link.dataset.highlight));
  };

  const dates = [...new Set(fixtures.map(onDate))].sort();

  // Preserve the view across lobby visits without overriding explicit URL filters.
  const transfer=loadData('skin-scroll',null);
  const arriving=transfer?.url===location.href ? transfer.overseas?.fixture : null;
  const resume = view!==undefined ? view : !arriving && previous?.day===dates[0] ? previous : null;
  function applyView(view) {
    if (view.sport==='all' || Object.hasOwn(sports,view.sport)) sport=view.sport;
    $('find').value=view.term || '';
    if (marketSearch) marketSearch.value=view.market || '';
    if (Number.isInteger(view.quick) && view.quick>=0 && view.quick<=compare) quick=view.quick;
    if (Number.isInteger(view.type) && types[view.type]) type=view.type;
    folded.clear();
    for (const id of Array.isArray(view.folded) ? view.folded : []) folded.add(id);
  }
  if (resume) applyView(resume);
  const captureView=()=>({
    sport, term:$('find').value, quick, type, match:current?.id, market:marketSearch?.value,
    // The previous compact row setting is independent of the new card's optional logos.
    ...(matchFirst ? {showLogos:!compactList()} : {compact:compactList()}),
    folded:[...folded], closed:[...closedMarkets], cards,
    list:list.scrollTop, detail:detail.scrollTop
  });
  window.addEventListener('pagehide',()=>arenaUI.save('view-sports',{
    ...captureView(), route:location.search, day:dates[0], picks:graphiteSlip.scrollTop
  }),{signal:viewController.signal});

  const submit=document.querySelector('.g-slip .g-submit');
  const submitLabel=submit.textContent, submitAria=submit.getAttribute('aria-label');
  submit.textContent='선택 내역 확인';
  submit.setAttribute('aria-label',submit.textContent);
  const picks = new Map();
  // The schedule rolls at midnight. Never mark a prior day's selection on a new game.
  for (const t of tickets) {
    if (rescheduled(t) && !t.key.endsWith('|'+t.detail.stamp)) t.key+='|'+t.detail.stamp;
  }
  let kickoffTimer;
  function updateReview() {
    // Preserve the existing review dialog's corrective messages for invalid entries.
    clearTimeout(kickoffTimer);
    const balance=Number(words(first('value',first('balance-row'))).replace(/\D/g,''));
    const kickoff=Math.min(...tickets.filter(t=>t.group?.startsWith('eu:') && t.detail?.section!=='inplay')
      .map(t=>rescheduled(t)?0:Date.parse(t.detail.stamp.replace(' ','T')+'Z')));
    const warning=kickoff<=nowKst()?'경기 일정을 확인해 주세요.':balance && stake>balance?'보유머니 범위에서 금액을 입력해 주세요.':'';
    submit.disabled=!tickets.length || !stake;
    submit.toggleAttribute('data-correction',!!warning);
    submit.title=!tickets.length?'배당을 선택해 주세요.':!stake?'베팅 금액을 입력해 주세요.':warning || '모의 베팅 확인';
    if (inplayFeed) liveReviewStatus(submit,tickets);
    if (Number.isFinite(kickoff) && !warning && !submit.disabled) kickoffTimer=atKickoff(kickoff,updateReview);
  }
  function update(active) {
    updateReview();
    picks.clear();
    all('.g-pick').forEach((card,i)=>card.toggleAttribute('data-rescheduled',!!rescheduled(tickets[i])));
    for (const t of active.values()) {
      if (!t.group?.startsWith('eu:') || rescheduled(t)) continue;
      const f=byId.get(t.group.slice(3));
      if (!f) continue;
      const offers=markets(f), index=offers.findIndex(m=>m.title===t.detail.title);
      const offer=offers[index];
      if (!offer) continue;
      for (const [r,row] of offer.rows.entries()) {
        const o=row.options.findIndex(opt=>ticket(f,offer,row,opt).key===t.key);
        if (o<0) continue;
        picks.set(f.id,readPick([f.id,index,r,o].join(':')));
        break;
      }
    }
    syncPrices(picks);
    for (const row of list.querySelectorAll('.fixture.loaded')) {
      const picked=picks.has(row.dataset.game);
      row.classList.toggle('has-pick',picked);
      if (cards) row.toggleAttribute('data-has-bet',picked);
    }
  }
  function toggle(id) {
    const pick=readPick(id);
    if (!pick) return;
    if (pick.game.state?.paused || pick.game.state?.closed) return;
    const [,m,r,o]=id.split(':');
    const offer=markets(pick.game)[m], row=offer.rows[r];
    toggleOdd(ticket(pick.game,offer,row,row.options[o]));
  }

  const mainRow=offer=>Math.max(0,offer.rows.findIndex(r=>r.main));
  function choices(f,m,r,mini=false) {
    const offer=markets(f)[m], row=offer.rows[r];
    const parts=row.options.map((_,i)=>price(picks,f,m,r,i,mini ? '' : undefined));
    if (row.line) parts.splice(1,0,`<span class="basis">${row.line}</span>`);
    if (mini && !m && parts.length===2 && quick===compare) {
      parts.splice(1,0,'<span class="no-draw" aria-label="무승부 없음">—</span>');
    }
    return `<div class="${mini?'prices':'choices'}${row.line?' with-line':''}${offer.tiles?' tiles':''}">${parts.join('')}</div>`;
  }
  function renderTabs(node,labels,index) {
    node.innerHTML = labels.map((label,i)=>`<button data-index="${i}" aria-pressed="${i===index}">${label}</button>`).join('');
  }
  renderTabs($('quick'),[...categories,'3종 비교'],quick);
  renderTabs($('filters'),types,type);

  // Keep a way back to the active fixture after the list scrolls away or its group closes.
  const position=new IntersectionObserver(entries=>{
    const entry=entries.findLast(e=>e.target.isConnected && e.target.dataset.game===current?.id);
    if (entry) $('locate').hidden=entry.isIntersecting;
  },{root:list,rootMargin:'-76px 0px -12px'});
  function watchCurrent() {
    position.disconnect();
    $('locate').hidden=true;
    if (!current) return;
    const row=list.querySelector('[data-game="'+current.id+'"]');
    if (!row) return;
    $('locate').title=fixtureName(current)+' 목록에서 보기';
    $('locate').setAttribute('aria-label',$('locate').title);
    position.observe(row);
  }
  $('locate').onclick=()=>{
    if (!current) return;
    locate(current);
    list.querySelector('.current .versus')?.focus({preventScroll:true});
  };
  function showMatch(f,restoring=null) {
    if (!restoring && current===f && $('matchup').firstElementChild) return;
    current = f;
    highlights.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if (f) highlights.querySelector('[data-highlight="'+f.id+'"]')?.setAttribute('aria-current','true');
    watchCurrent();
    closedMarkets.clear();
    if (f && f.id===restoring?.match && Array.isArray(restoring.closed)) {
      for (const id of restoring.closed) closedMarkets.add(id);
    }
    for (const row of list.querySelectorAll('.current')) {
      row.classList.remove('current');
      row.removeAttribute('data-current');
      row.querySelector('.o-more')?.removeAttribute('aria-current');
    }
    const art = $('art');
    const key = sportsPage==='esports' ? 'esports-stage' : f && mainSports.includes(f.league.sport) ? f.league.sport : 'other';
    if (art.dataset.sport!==key) {
      art.dataset.sport=key;
      art.src='assets/graphite-sports/'+(key==='esports-stage'?'esports-stage.png':(key==='ice-hockey'?'hockey':key)+'.webp');
    }
    if (f) {
      const row = list.querySelector('[data-game="'+f.id+'"]');
      if (row) {
        row.classList.add('current');
        fillRow(row);
        if (cards) {
          row.setAttribute('data-current','');
          row.querySelector('.o-more').setAttribute('aria-current','true');
        }
      }
      const team = t => {
        const width = [...t.name].reduce((n,c)=>n+(/[가-힣]/.test(c)?1:.56),0);
        const size = Math.min(2.6,27/Math.max(width,1));
        return `<div class="side">${mark(t.image)}<b style="font-size:clamp(12px,${size}cqw,16px)">${t.name}</b></div>`;
      };
      $('matchup').innerHTML = team(f.home)+(f.live ? liveCenter(f) :
        `<div class="kick"><span class="competition${f.league.title.length>10?' long':''}">${mark(f.league.mark)}${f.league.title}</span>
          <span class="when">${fixtureDate(f)}</span><strong>${f.stamp.slice(-5)}</strong><span class="state">${f.league.game ? 'BO'+f.league.best+' · '+sports[f.league.game] : '경기 전'}</span></div>`)+
        team(f.away);
    } else {
      $('matchup').innerHTML='<span class="empty-stage">선택된 경기가 없습니다</span>';
    }
    const resultLabel=f && !allowsDraw(f)?'승패':'승무패';
    if (matchFirst) {
      // Count each market once per fixture, independent of the active filter, pins and lines.
      const offers=f ? markets(f) : [];
      const counts=new Map([[types[0],offers.length]]);
      for (const {type} of offers) counts.set(type,(counts.get(type)||0)+1);
      types.forEach((key,i)=>{
        $('filters').children[i].textContent=(i===1?resultLabel:key)+'('+(counts.get(key)||0)+')';
      });
    } else $('filters').children[1].textContent=resultLabel;
    drawMarkets(!restoring);
    if (f?.live) livePaint(main.querySelector('.details'),f);
  }

  // Both panes use the very same market and row index, even when decimal prices repeat.
  function markListLines(follow) {
    for (const tag of detail.querySelectorAll('.list-line')) tag.remove();
    if (!current || type || marketSearch?.value.trim()) return;
    const offers=markets(current);
    for (const i of cards || quick===compare?[1,2]:[quick]) {
      const group=detail.querySelector('[data-group="'+i+'"]');
      const row=group?.querySelector('.rows')?.children[mainRow(offers[i])];
      if (!row) continue;
      row.querySelector('.basis')?.insertAdjacentHTML('afterbegin','<small class="list-line">목록 기준</small>');
      if (!follow || cards || quick===compare || row.parentElement.hidden) continue;
      const area=detail.getBoundingClientRect(), box=row.getBoundingClientRect();
      if (box.top<area.top+38 || box.bottom>area.bottom-10) {
        const start=group.getBoundingClientRect().top;
        detail.scrollTop+=Math.max(start-10,box.top-(area.height-box.height)/2)-area.top;
      }
    }
  }
  function pinKey(offer) { return current.league.sport+':'+offer.title; }
  function drawMarkets(follow=false) {
    detail.scrollTop=0;
    const needle=normalize(marketSearch?.value || '');
    const visibleOffers = current ? markets(current).map((offer,index)=>({offer,index,pinned:pins.has(pinKey(offer))}))
      .filter(({offer})=>(!type || offer.type===types[type]) && (!needle || normalize(offer.title).includes(needle)))
      .sort((a,b)=>Number(b.pinned)-Number(a.pinned)) : [];
    if (!matchFirst) $('market-count').textContent=visibleOffers.length;
    for (const b of $('filters').children) b.setAttribute('aria-pressed',Number(b.dataset.index)===type);
    const html=[];
    for (const {offer,index,pinned} of visibleOffers) {
      const open=!closedMarkets.has(index);
      const title=offer.title.replace(/(\(.*\))$/,'<small>$1</small>');
      const label=offer.title+(pinned?' 고정 해제':' 상단 고정');
      html.push(`<section class="market" data-group="${index}"><div class="market-head">
          <button class="square pin" aria-label="${label}" title="${label}" aria-pressed="${pinned}">${icon('pin')}</button>
          <button class="disclosure" aria-expanded="${open}">${title}${icon('down')}</button></div>
          <div class="rows" ${open?'':'hidden'}>${offer.rows.map((_,i)=>choices(current,index,i)).join('')}</div></section>`);
    }
    detail.innerHTML=html.join('') || (current ?
      `<div class="empty">${icon('search')}<b>일치하는 배당 항목이 없습니다</b><button data-reset-markets>전체 배당 보기</button></div>` :
      '<div class="empty">경기를 선택하면 상세 배당이 표시됩니다.</div>');
    markListLines(follow);
    if (current?.live) {
      delete detail.dataset.trading;
      livePaint(detail,current);
    }
  }
  function focusChoice(id) {
    const index=Number(id.split(':')[1]);
    const key='[data-price="'+id+'"]';
    const btn=detail.querySelector(key);
    if (!btn) return; // A manually chosen detail tab or search takes precedence.
    const group=btn.closest('.market');
    closedMarkets.delete(index);
    group.lastElementChild.hidden=false;
    group.querySelector('.disclosure').setAttribute('aria-expanded',true);
    const area=detail.getBoundingClientRect(), box=btn.getBoundingClientRect();
    if (box.top<area.top+6 || box.bottom>area.bottom-6) {
      detail.scrollTop+=box.top-area.top-area.height/2;
    }
  }
  $('filters').onclick = event=>{
    const button=event.target.closest('button');
    if (!button) return;
    type=Number(button.dataset.index);
    drawMarkets(true);
  };
  if (marketSearch) marketSearch.oninput=()=>drawMarkets(!marketSearch.value);
  detail.onclick=event=>{
    const btn=event.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-reset-markets')) {
      type=0;
      if (marketSearch) marketSearch.value='';
      drawMarkets(true);
      return;
    }
    const group=btn.closest('.market');
    const index=Number(group.dataset.group);
    if (btn.dataset.price) {
      toggle(btn.dataset.price);
    }
    else if (btn.classList.contains('pin')) {
      const key=pinKey(markets(current)[index]);
      const removing=pins.has(key);
      if (removing) pins.delete(key); else pins.add(key);
      arenaUI.save('pins',[...pins],true);
      drawMarkets();
      const pin=detail.querySelector('[data-group="'+index+'"] .pin');
      pin.scrollIntoView({block:'nearest'});
      pin.focus({preventScroll:true});
      notify(removing?'고정을 해제했습니다.':'이 종목의 같은 배당 항목을 상단에 고정했습니다.');
    } else {
      const rows=group.lastElementChild;
      rows.hidden=!rows.hidden;
      if (rows.hidden) closedMarkets.add(index); else closedMarkets.delete(index);
      btn.setAttribute('aria-expanded',!rows.hidden);
    }
  };

  // The shared layout keeps the row placeholders and selection when scrolling. Release heavy
  // off-screen contents so switching views never has to discard a whole season.
  const ahead = new IntersectionObserver(entries=>{
    for (const {target:row,isIntersecting} of entries) {
      if (!row.isConnected) continue;
      if (isIntersecting) fillRow(row);
      else if (row.classList.contains('loaded')) {
        if (row.contains(document.activeElement)) {
          ahead.unobserve(row);
          row.addEventListener('focusout',()=>queueMicrotask(()=>{
            if (row.isConnected) ahead.observe(row);
          }),{once:true});
        } else {
          row.replaceChildren();
          row.classList.remove('loaded');
        }
      }
    }
  },{root:list,rootMargin:'370px 0px'});
  function fillRow(row) {
    if (row.classList.contains('loaded')) return;
    const f=byId.get(row.dataset.game), offers=markets(f);
    if (f.live) delete row.dataset.trading;
    row.classList.add('loaded');
    row.classList.toggle('has-pick',picks.has(f.id));
    if (cards) {
      drawCard(row,f,offers,current===f,(button,m,r,o)=>{
        button.dataset.price=[f.id,m,r,o].join(':');
        return picks.get(f.id)?.id===button.dataset.price;
      });
      row.toggleAttribute('data-has-bet',picks.has(f.id));
      if (f.live) livePaint(row,f);
      return;
    }
    const name=fixtureName(f);
    const featured=index=>choices(f,index,mainRow(offers[index]),true);
    const prices=quick===compare?
      '<div class="comparison">'+categories.map((label,i)=>
        '<span>'+(!i && !allowsDraw(f)?'승패':label)+'</span>'+featured(i)).join('')+'</div>':featured(quick);
    row.innerHTML=`
      <button class="versus" aria-label="${name} 상세 배당" title="${name} · ${f.stamp}">${dateLabel(f)}${teams(f)}</button>
      ${prices}
      <button class="markets-link" aria-controls="markets" aria-label="${name} 배당 ${offers.length}개 보기">+${offers.length}${icon('next')}</button>`;
    if (f.live) livePaint(row,f);
  }
  const hasDraw = new Map();
  function allowsDraw(f) {
    if (!hasDraw.has(f.league)) hasDraw.set(f.league,markets(f)[0].rows[0].options.length===3);
    return hasDraw.get(f.league);
  }
  function headers(f) {
    if (quick===compare) return ['홈 · 언더',includeDraw?'무 · 기준':'기준','원정 · 오버'];
    if (quick===0) return allowsDraw(f)?['홈','무승부','원정']:['홈','원정'];
    return quick===1?['홈','핸디캡','원정']:['언더','기준점','오버'];
  }
  function drawList(preserve=false,anchor) {
    const top=preserve?list.scrollTop:0;
    ahead.disconnect();
    list.classList.toggle('compare',!cards && quick===compare);
    const groups=new Map();
    for (const f of visible) {
      const key=f.league.id;
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(f);
    }
    const blocks=[];
    let placed=0;
    for (const [key,matches] of groups) {
      const first=matches[0], l=first.league;
      const heading=mark(l.flag?'flags/square/'+l.flag:l.mark)+l.place+' · '+l.title;
      const closed=folded.has(key);
      const titles=headers(first).map(title=>'<span>'+title+'</span>').join('');
      const start=placed;
      if (!closed) placed+=matches.length;
      const rows=matches.map((f,i)=>{
        const style=cards?' match '+f.league.id:'';
        const data=cards?` data-name="eventCard" data-sport="${sports[f.league.sport]}" aria-label="${fixtureName(f)}"`:'';
        return `<article data-game="${f.id}" class="fixture${style}${f===current?' current':''}"${data}${!closed && start+i<(cards?4:12)?' data-first':''}></article>`;
      }).join('');
      blocks.push(`<section class="league" data-section="${key}" data-collapsed="${closed}">
        <div class="group-top">
          <button class="league-info" aria-expanded="${!closed}">${heading}<small>${matches.length}경기</small>${icon('down')}</button>
          <div class="list-heading"><div>${titles}</div></div>
        </div>
        <div class="group-games">${cards?`<div class="g-home o-board"><div class="d-fixtures" data-name="eventList">${rows}</div></div>`:rows}</div>
      </section>`);
    }
    list.innerHTML=blocks.join('') || `<div class="empty">${icon('search')}
      <b>조건에 맞는 경기가 없습니다</b>
      <button data-reset-list>전체 경기 보기</button></div>`;
    for (const row of list.querySelectorAll('.fixture')) {
      if (row.hasAttribute('data-first') || row.classList.contains('current')) fillRow(row);
      ahead.observe(row);
    }
    list.scrollTop=top;
    watchCurrent();
    if (anchor) {
      const row=list.querySelector('[data-game="'+anchor.id+'"]');
      fillRow(row);
      list.scrollTop+=row.getBoundingClientRect().top-anchor.y;
    }
  }
  function locate(f) {
    if (!visible.includes(f)) return resetFilters(f);
    const row=list.querySelector('[data-game="'+f.id+'"]');
    const group=row.closest('.league');
    if (group.dataset.collapsed==='true') group.querySelector('.league-info').click();
    showMatch(f);
    fillRow(row);
    const area=list.getBoundingClientRect(), box=row.getBoundingClientRect();
    const gap=group.firstElementChild.offsetHeight;
    if (box.top<area.top+gap || box.bottom>area.bottom) list.scrollTop+=box.top-area.top-gap;
  }

  // The two views share current, filters, detailed markets and the live slip.
  // A pixel offset is not portable between row heights.
  function alignCurrent() {
    const row=list.querySelector('.current');
    if (!row) return;
    const group=row.closest('.league');
    const folded=group.dataset.collapsed==='true';
    const area=list.getBoundingClientRect(), box=(folded?group:row).getBoundingClientRect();
    const gap=folded?0:group.firstElementChild.getBoundingClientRect().height;
    if (box.top<area.top+gap || box.bottom>area.bottom) {
      // Keep the selection near the middle, starting with a complete row below the sticky heading.
      const target=box.top-Math.max(0,(area.height-gap-box.height)/2);
      let first=folded?group:row;
      while (!folded && first.previousElementSibling) {
        const previous=first.previousElementSibling.getBoundingClientRect();
        if (previous.top+previous.height/2<target) break;
        first=first.previousElementSibling;
      }
      list.scrollTop+=first.getBoundingClientRect().top-area.top-gap;
    }
  }
  {
    const switcher=$('fixture-view');
    const setMode=()=>{
      main.dataset.view=cards?'card':'list';
      syncCompact();
      if (current && !current.live) $('matchup').querySelector('.when').textContent=fixtureDate(current);
      for (const button of switcher.children) button.setAttribute('aria-pressed',button.dataset.mode===main.dataset.view);
    };
    switcher.hidden=false;
    setMode();
    switcher.onclick=event=>{
      const button=event.target.closest('[data-mode]');
      if (!button || button.dataset.mode===main.dataset.view) return;
      const top=detail.getBoundingClientRect().top;
      const anchor=detail.scrollTop && [...detail.querySelectorAll('.market-head,.choices')]
        .find(el=>el.getBoundingClientRect().bottom>top);
      const offset=anchor && anchor.getBoundingClientRect().top-top;
      cards=button.dataset.mode==='card';
      setMode();
      // Rebuild only the match list. Leave the selected market and ticket in place.
      drawList();
      alignCurrent();
      markListLines(false);
      if (anchor) detail.scrollTop+=anchor.getBoundingClientRect().top-detail.getBoundingClientRect().top-offset;
      if (matchMedia('(prefers-reduced-motion:no-preference)').matches) {
        main.querySelector('.center').animate([{opacity:.72},{opacity:1}],{duration:150,easing:'ease-out'});
      }
      arenaUI.save('overseas-layout',main.dataset.view,true);
    };
  }
  $('quick').onclick=event=>{
    const button=event.target.closest('button');
    if (!button || quick===Number(button.dataset.index)) return;
    // Keep the first readable fixture in place while switching row heights.
    let anchor;
    if (list.scrollTop>0 && (quick===compare || Number(button.dataset.index)===compare)) {
      const area=list.getBoundingClientRect();
      for (const row of list.querySelectorAll('.fixture.loaded')) {
        const box=row.getBoundingClientRect();
        if (!box.height || box.top<area.top) continue;
        const start=area.top+row.closest('.league').firstElementChild.getBoundingClientRect().height;
        if (box.top>=start-1 && box.top<area.bottom) {
          anchor={id:row.dataset.game,y:Math.max(start,box.top)};
          break;
        }
      }
    }
    quick=Number(button.dataset.index);
    for (const b of $('quick').children) b.setAttribute('aria-pressed',b===button);
    drawList(true,anchor);
    markListLines(true);
  };
  list.onclick=event=>{
    const button=event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-reset-list')) return resetFilters();
    if (button.classList.contains('league-info')) {
      const group=button.closest('.league');
      const closed=group.dataset.collapsed!=='true';
      const offset=group.getBoundingClientRect().top-button.getBoundingClientRect().top;
      if (closed && offset<0) list.scrollTop+=offset;
      group.dataset.collapsed=closed;
      button.setAttribute('aria-expanded',!closed);
      if (closed) folded.add(group.dataset.section); else folded.delete(group.dataset.section);
      return;
    }
    const row=button.closest('.fixture'), f=byId.get(row.dataset.game);
    if (button.classList.contains('markets-link') || button.classList.contains('o-more')) {
      type=0;
      if (marketSearch) marketSearch.value='';
      closedMarkets.clear();
      if (f===current) drawMarkets(); else showMatch(f);
      detail.focus({preventScroll:true});
      return;
    }
    if (f===current && button.classList.contains('versus')) markListLines(true);
    showMatch(f);
    if (button.dataset.price) {
      toggle(button.dataset.price);
      if (button.getAttribute('aria-pressed')==='true') focusChoice(button.dataset.price);
    }
  };

  // Keep the primary tabs fixed while search changes the counts.
  const more = $('expand-sports');
  const sportButton = id => `<button type="button" data-sport="${id}" aria-pressed="false">${sportIcon(id)}${sports[id] || '전체'}<span></span></button>`;
  more.insertAdjacentHTML('beforebegin',['all',...mainSports].map(sportButton).join(''));
  $('sports').innerHTML = Object.keys(sports).filter(id=>!mainSports.includes(id)).map(sportButton).join('');
  const sportButtons = [...main.querySelectorAll('.sport-bar [data-sport]')];
  for (const button of $('sports').children) button.className='nav-line';

  function directoryView() {
    const counts=new Map();
    for (const {league} of matches) {
      counts.set(league.sport,(counts.get(league.sport)||0)+1);
    }
    for (const button of sportButtons) {
      const id=button.dataset.sport;
      button.setAttribute('aria-pressed',sport===id);
      button.querySelector('span').textContent=id==='all' ? matches.length : counts.get(id)||0;
    }
    const extra=sport!=='all' && !mainSports.includes(sport);
    more.classList.toggle('selected',extra);
    const selectedSport=extra && $('sports').querySelector('[aria-pressed=true]');
    more.innerHTML=(selectedSport ? selectedSport.innerHTML : '더보기')+icon('down');
    more.title=extra ? sports[sport]+' · 다른 종목 보기' : '종목 더보기';
  }

  let initialized=false;
  function refresh(preserve=false,preferred=current,restoring=null) {
    const term=$('find').value.trim();
    matches=fixtures.filter(matchQuery(term));
    directoryView();
    visible=matches.filter(f=>(sport==='all'||sport===f.league.sport) && (!checked.size||checked.has(f.league.id)));
    includeDraw=visible.some(allowsDraw);
    $('quick').firstElementChild.textContent=visible.length && !includeDraw?'승패':'승무패';
    $('count').textContent=visible.length;
    const next=visible.includes(preferred)?preferred:visible[0]||null;
    drawList(preserve);
    showMatch(next,restoring);
    if (restoring) {
      list.scrollTop=restoring.list || 0;
      detail.scrollTop=restoring.detail || 0;
      if (restoring.cards!==cards) alignCurrent();
    } else if (next && !preserve && next!==visible[0] && !folded.size) locate(next);
    if (initialized) {
      const query=new URLSearchParams();
      if (sportsPage) query.set('section',sportsPage);
      if (sport!=='all') query.set('sport',sports[sport]);
      if (checked.size===1) query.set('league',[...checked][0]);
      if (term) query.set('q',term);
      query.set('skin',hybrid);
      if (checked.size>1) for (const id of checked) query.append('league',id);
      const path=location.pathname+(query.size?'?'+query:'');
      if (location.pathname+location.search!==path) history.replaceState(history.state,'',path);
    }
    initialized=true;
  }
  function resetFilters(preferred) {
    sport='all'; checked.clear();
    $('find').value=''; folded.clear();
    refresh(false,preferred || null);
  }
  $('categories').onclick=$('sports').onclick=event=>{
    const btn=event.target.closest('[data-sport]');
    if (!btn) return;
    sport=btn.dataset.sport;
    checked.clear();
    folded.clear();
    refresh(false,null);
  };
  $('find').oninput=()=>{ folded.clear(); refresh(false,null); };
  $('fold').onclick=()=>{
    const small=!compactList();
    $('fold').setAttribute('aria-expanded',!small);
    syncCompact();
    $('fold').title=small?'경기 정보 펼치기':'경기 정보 접기';
    $('fold').setAttribute('aria-label',$('fold').title);
  };
  if (matchFirst ? !resume?.showLogos : resume?.compact) $('fold').click();
  refresh(false,byId.get(arriving || resume?.match || params.get('match')),resume);
  if (resume?.picks!=null) graphiteSlip.scrollTop=resume.picks;

  if (sportsPage==='inplay') {
    // Keep focus, scroll, open markets and a typed query stable as the clock ticks.
    const details=main.querySelector('.details');
    watchLive(inplayFeed,prior=>{
      if (fixtures.every(f=>f.state.closed) && main.querySelector('span.feed-tag')) {
        const replay=document.createElement('button');
        replay.className='feed-tag replay';
        replay.textContent='모의 경기 다시 시작';
        replay.onclick=()=>{saveData('live-start',0);goToPage(location.href);};
        main.querySelector('span.feed-tag').replaceWith(replay);
      }
      const shifted=new Set();
      for (const f of fixtures) {
        const last=prior.get(f);
        if (last===f.offers) continue;
        if (f.offers.some((o,i)=>o.title!==last[i].title || o.rows.length!==last[i].rows.length ||
            o.rows.some((r,j)=>r.line!==last[i].rows[j].line))) shifted.add(f);
      }
      // Remap the selection by its exact line before rebuilding changed rows.
      if (!liveReprice()) {
        if (shifted.size) update(new Map(tickets.map(t=>[t.key,t])));
        else updateReview();
      }
      const focused=document.activeElement;
      const focusKey=focused?.dataset.price;
      const focusArea=focused?.closest('#markets') ? detail : list;
      for (const link of highlights.querySelectorAll('[data-highlight]')) livePaint(link,byId.get(link.dataset.highlight));
      for (const row of list.querySelectorAll('.fixture.loaded')) {
        const f=byId.get(row.dataset.game);
        if (shifted.has(f)) {
          row.replaceChildren();
          row.classList.remove('loaded');
          fillRow(row);
        } else {
          livePaint(row,f);
          if (prior.get(f)!==f.offers) refreshPrices(row,f);
        }
      }
      if (current) {
        if (shifted.has(current)) {
          const top=detail.scrollTop;
          drawMarkets();
          detail.scrollTop=top;
        } else if (prior.get(current)!==current.offers) refreshPrices(detail,current);
        livePaint(details,current);
      }
      if (focusKey && !focused.isConnected) {
        focusArea.querySelector('[data-price="'+focusKey+'"]')?.focus({preventScroll:true});
      }
    });
  } else if (inplayFeed) {
    watchLive(inplayFeed,liveReprice);
  }

  // Keep the same match and market visible when switching WOG themes.
  function snapshot() {
    return {
      fixture:current?.id, fromList:true, type:types[type], slipTop:graphiteSlip.scrollTop,
      leagues:[...folded],
      markets:all('.disclosure[aria-expanded=false]',detail).map(words)
    };
  }
  function restore(state) {
    graphiteSlip.scrollTop=state.slipTop;
    if (state.fixture && current) locate(current);
    const target=types.indexOf(state.type);
    if (target>=0 && target!==type) { type=target; drawMarkets(); }
    for (const group of list.querySelectorAll('.league')) {
      if (state.leagues.includes(group.dataset.section)) group.querySelector('.league-info').click();
    }
    for (const b of detail.querySelectorAll('.disclosure')) if (state.markets.includes(words(b))) b.click();
  }
  // Release only this screen's bindings on the shared search, shortcuts and submit button.
  onViewExit(()=>{
    clearTimeout(highlightsTimer);
    clearTimeout(kickoffTimer);
    position.disconnect();
    ahead.disconnect();
    const field=$('find');
    field.oninput=null;
    field.removeAttribute('id');
    highlights.onclick=null;
    highlights.replaceChildren(...previousGames);
    directoryTitle.textContent=previousDirectory;
    hotTitle.textContent=previousTitle;
    submit.textContent=submitLabel;
    submit.setAttribute('aria-label',submitAria);
    submit.disabled=false;
    submit.removeAttribute('title');
    submit.removeAttribute('data-correction');
    arenaFixtures=null;
  });
  return { update, review, betHistory, snapshot, restore, captureView };
}
