'use strict';

const overseasBoard = (() => {
  const { sports, leagues, fixtures } = overseasSchedule;
  const { $, icon, notify, previous } = arenaUI;
  const { mark, byId, fixtureName, onDate, dayName, roundKey, normalize, matchQuery,
    savedStars, recentGames, dateLabel, teams, markets, readPick, price, syncPrices } = arenaFixtures;
  const { mainSports, sportIcon, starCount, matchUrl }=arenaFixtures;
  const leagueIds = ['premier-league','la-liga','bundesliga','serie-a','nba','kbo','v-league-men','nhl','k-league-1'];
  const directory = [...leagueIds.map(id=>leagues.find(l=>l.id===id)),...leagues.filter(l=>!leagueIds.includes(l.id))];
  const categories = ['승무패','핸디캡','언더/오버'];
  const compare = categories.length;
  const types = ['전체',...categories,'기타'];
  let favorites = savedStars();
  const savedPins=arenaUI.load('pins',[],true);
  const pins = new Set(Array.isArray(savedPins) ? savedPins : []);
  let recent = recentGames();
  const params = new URLSearchParams(location.search);
  const requested = params.get('sport');
  const requestedLeagues = params.getAll('league').map(term=>leagues.find(l=>l.title===term || l.id===term)).filter(Boolean);
  let sport = Object.keys(sports).find(k=>k===requested || sports[k]===requested) ||
    (requestedLeagues.length===1 ? requestedLeagues[0].sport : 'all');
  const checked = new Set(requestedLeagues.map(l=>l.id));
  $('find').value = params.get('q') || '';
  let onlyStars=params.get('favorites')==='1', showSports=false, showLeagues=false, quick=0, type=0;
  let current=null, visible=[], matches=[], includeDraw=false;
  const closedMarkets=new Set();
  const folded = new Set();
  const main = document.querySelector('main');
  const list = $('games'), detail = $('markets');

  const dates = [...new Set(fixtures.map(onDate))].sort();
  for (const d of dates) $('date').add(new Option(dayName(d),d));

  // Preserve the view across lobby visits without overriding explicit URL filters.
  const resume = previous?.day===dates[0] ? previous : null;
  if (resume) {
    if (resume.sport==='all' || Object.hasOwn(sports,resume.sport)) sport=resume.sport;
    checked.clear();
    for (const id of Array.isArray(resume.leagues) ? resume.leagues : []) if (leagues.some(l=>l.id===id)) checked.add(id);
    $('find').value=resume.term || '';
    $('market-search').value=resume.market || '';
    if (dates.includes(resume.date)) $('date').value=resume.date;
    if (resume.order==='time') $('order').value='time';
    onlyStars=!!resume.onlyStars; showSports=!!resume.showSports; showLeagues=!!resume.showLeagues;
    if (Number.isInteger(resume.quick) && resume.quick>=0 && resume.quick<=compare) quick=resume.quick;
    if (Number.isInteger(resume.type) && types[resume.type]) type=resume.type;
    for (const id of Array.isArray(resume.folded) ? resume.folded : []) folded.add(id);
  }
  window.addEventListener('pagehide',()=>arenaUI.save('view-sports',{
    route:location.search,day:dates[0], sport, leagues:[...checked], term:$('find').value, date:$('date').value, order:$('order').value,
    onlyStars, showSports, showLeagues, quick, type, match:current?.id, market:$('market-search').value,
    compact:main.classList.contains('compact'), folded:[...folded], closed:[...closedMarkets],
    directory:document.querySelector('.directory').scrollTop, list:list.scrollTop, detail:detail.scrollTop,
    recent:$('recent').scrollTop, picks:$('picks').scrollTop
  }));

  const slip = createArenaSlip({ $, icon, mark, readPick, reveal, notify, sync });
  function sync(picks) {
    syncPrices(picks);
    for (const row of list.querySelectorAll('.fixture.loaded')) row.classList.toggle('has-pick',picks.has(row.dataset.game));
  }
  function choices(f,m,r,mini=false) {
    const offer=markets(f)[m], row=offer.rows[r];
    const parts=row.options.map((_,i)=>price(slip.picks,f,m,r,i,mini ? '' : undefined));
    if (row.line) parts.splice(1,0,`<span class="basis">${row.line}</span>`);
    if (mini && !m && parts.length===2 && (quick===compare || includeDraw && $('order').value==='time')) {
      parts.splice(1,0,'<span class="no-draw" aria-label="무승부 없음">—</span>');
    }
    return `<div class="${mini?'prices':'choices'}${row.line?' with-line':''}${offer.tiles?' tiles':''}">${parts.join('')}</div>`;
  }
  function renderTabs(node,labels,index) {
    node.innerHTML = labels.map((label,i)=>`<button data-index="${i}" aria-pressed="${i===index}">${label}</button>`).join('');
  }
  renderTabs($('quick'),[...categories,'3종 비교'],quick);
  renderTabs($('filters'),types,type);

  function remember(f) {
    if (f && recent[0]!==f) {
      recent=arenaFixtures.rememberGame(f);
      $('recent').scrollTop=0;
    }
    $('recent').innerHTML=recent.map(match=>`<button class="recent-row" data-recent="${match.id}" title="${fixtureName(match)} 경기 보기">${dateLabel(match)}${teams(match)}${icon('next')}</button>`).join('');
  }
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
  function showMatch(f,record=true) {
    if (record && ((f && recent[0]!==f) || !$('recent').firstChild)) remember(f);
    if (current===f && $('matchup').firstElementChild) return;
    current = f;
    watchCurrent();
    closedMarkets.clear();
    if (f && f.id===resume?.match && !$('matchup').firstChild) {
      for (const id of Array.isArray(resume.closed) ? resume.closed : []) closedMarkets.add(id);
    }
    for (const row of list.querySelectorAll('.current')) row.classList.remove('current');
    const art = $('art');
    const key = f && mainSports.includes(f.league.sport) ? f.league.sport : 'other';
    if (art.dataset.sport!==key) {
      art.dataset.sport=key;
      art.src='../../assets/graphite-sports/'+(key==='ice-hockey'?'hockey':key)+'.webp';
    }
    if (f) {
      const row = list.querySelector('[data-game="'+f.id+'"]');
      if (row) { row.classList.add('current'); fillRow(row); }
      const team = t => {
        const width = [...t.name].reduce((n,c)=>n+(/[가-힣]/.test(c)?1:.56),0);
        const size = Math.min(2.6,27/Math.max(width,1));
        return `<div class="side">${mark(t.image)}<b style="font-size:clamp(12px,${size}cqw,16px)">${t.name}</b></div>`;
      };
      $('matchup').innerHTML = team(f.home)+
        `<div class="kick"><span class="competition${f.league.title.length>10?' long':''}">${mark(f.league.mark)}${f.league.title}</span>
          <span class="when">${dayName(onDate(f))}</span><strong>${f.stamp.slice(-5)}</strong><span class="state">경기 전</span></div>`+
        team(f.away);
    } else {
      $('matchup').innerHTML='<span class="empty-stage">선택된 경기가 없습니다</span>';
    }
    drawMarkets();
  }

  function pinKey(offer) { return current.league.sport+':'+offer.title; }
  function drawMarkets() {
    detail.scrollTop=0;
    $('filters').children[1].textContent=current && !allowsDraw(current)?'승패':'승무패';
    const needle=normalize($('market-search').value);
    const visibleOffers = current ? markets(current).map((offer,index)=>({offer,index,pinned:pins.has(pinKey(offer))}))
      .filter(({offer})=>(!type || offer.type===types[type]) && normalize(offer.title).includes(needle))
      .sort((a,b)=>Number(b.pinned)-Number(a.pinned)) : [];
    $('market-count').textContent=visibleOffers.length;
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
  }
  function focusChoice(id) {
    const index=Number(id.split(':')[1]);
    const key='[data-price="'+id+'"]';
    if (!detail.querySelector(key)) {
      type=0;
      $('market-search').value='';
      drawMarkets();
    }
    const btn=detail.querySelector(key);
    const group=btn.closest('.market');
    closedMarkets.delete(index);
    group.lastElementChild.hidden=false;
    group.querySelector('.disclosure').setAttribute('aria-expanded',true);
    const area=detail.getBoundingClientRect(), box=btn.getBoundingClientRect();
    if (box.top<area.top+6 || box.bottom>area.bottom-6) {
      detail.scrollTop+=box.top-area.top-area.height/2;
    }
  }
  function reveal(id) {
    const pick=readPick(id);
    if (!pick) return;
    if (pick.game.domestic) {
      location.href=matchUrl(pick.game)+'&pick='+encodeURIComponent(id);
      return;
    }
    locate(pick.game);
    focusChoice(id);
    detail.querySelector('[data-price="'+id+'"]').focus({preventScroll:true});
  }
  $('filters').onclick = event=>{
    const button=event.target.closest('button');
    if (!button) return;
    type=Number(button.dataset.index);
    drawMarkets();
  };
  $('market-search').oninput=drawMarkets;
  detail.onclick=event=>{
    const btn=event.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-reset-markets')) {
      type=0; $('market-search').value=''; drawMarkets(); return;
    }
    const group=btn.closest('.market');
    const index=Number(group.dataset.group);
    if (btn.dataset.price) {
      if (recent[0]!==current) remember(current);
      slip.toggle(btn.dataset.price);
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

  const ahead = new IntersectionObserver(entries=>{
    for (const entry of entries) if (entry.isIntersecting && entry.target.isConnected) fillRow(entry.target);
  },{root:list,rootMargin:'370px 0px'});
  function fillRow(row) {
    if (row.classList.contains('loaded')) return;
    ahead.unobserve(row);
    const f=byId.get(row.dataset.game), offers=markets(f);
    const featured=index=>choices(f,index,Math.max(0,offers[index].rows.findIndex(r=>r.main)),true);
    const prices=quick===compare?
      '<div class="comparison">'+categories.map((label,i)=>
        '<span>'+(!i && !allowsDraw(f)?'승패':label)+'</span>'+featured(i)).join('')+'</div>':featured(quick);
    const name=fixtureName(f), star=favorites.has(roundKey(f));
    const title=star?'관심 경기에서 제외':'관심 경기에 추가';
    row.classList.add('loaded');
    row.classList.toggle('has-pick',slip.picks.has(f.id));
    row.innerHTML=`<button class="star" title="${title}" aria-label="${name} ${title}" aria-pressed="${star}">${icon('star')}</button>
      <button class="versus" aria-label="${name} 상세 배당" title="${name} · ${f.stamp}">${dateLabel(f)}${teams(f,$('order').value==='time')}</button>
      ${prices}
      <button class="markets-link" aria-controls="markets" aria-label="${name} 배당 ${offers.length}개 보기">+${offers.length}${icon('next')}</button>`;
  }
  const hasDraw = new Map();
  function allowsDraw(f) {
    if (!hasDraw.has(f.league)) hasDraw.set(f.league,markets(f)[0].rows[0].options.length===3);
    return hasDraw.get(f.league);
  }
  function headers(f) {
    if (quick===compare) return ['홈 · 언더',includeDraw?'무 · 기준':'기준','원정 · 오버'];
    if (quick===0 && $('order').value==='time') return includeDraw?['홈','무승부','원정']:['홈','원정'];
    if (quick===0) return allowsDraw(f)?['홈','무승부','원정']:['홈','원정'];
    return quick===1?['홈','핸디캡','원정']:['언더','기준점','오버'];
  }
  function drawList(preserve=false,anchor) {
    const top=preserve?list.scrollTop:0;
    ahead.disconnect();
    const byTime=$('order').value==='time';
    list.classList.toggle('by-time',byTime);
    list.classList.toggle('compare',quick===compare);
    const groups=new Map();
    for (const f of visible) {
      const key=byTime ? onDate(f) : f.league.id;
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push(f);
    }
    const blocks=[];
    let placed=0;
    for (const [key,matches] of groups) {
      const first=matches[0], l=first.league;
      const heading=byTime ? icon('calendar')+dayName(key) :
        mark(l.flag?'flags/square/'+l.flag:l.mark)+l.place+' · '+l.title;
      const closed=folded.has(key);
      const titles=headers(first).map(title=>'<span>'+title+'</span>').join('');
      const start=placed;
      if (!closed) placed+=matches.length;
      blocks.push(`<section class="league" data-section="${key}" data-collapsed="${closed}">
        <div class="group-top">
          <button class="league-info" aria-expanded="${!closed}">${heading}<small>${matches.length}경기</small>${icon('down')}</button>
          <div class="list-heading"><div>${titles}</div></div>
        </div>
        <div class="group-games">${matches.map((f,i)=>`<article data-game="${f.id}" class="fixture${f===current?' current':''}"${!closed && start+i<12?' data-first':''}></article>`).join('')}</div>
      </section>`);
    }
    list.innerHTML=blocks.join('') || `<div class="empty">${icon(onlyStars?'star':'search')}
      <b>${onlyStars && !starCount(favorites)?'아직 관심 경기가 없습니다':'조건에 맞는 경기가 없습니다'}</b>
      ${onlyStars && !starCount(favorites)?'<span>경기 옆 별을 눌러 관심 경기에 추가하세요.</span>':''}
      <button data-reset-list>전체 경기 보기</button></div>`;
    for (const row of list.querySelectorAll('.fixture')) {
      if (row.hasAttribute('data-first') || row.classList.contains('current')) fillRow(row);
      else ahead.observe(row);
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
    if (f.domestic) {
      location.href=matchUrl(f);
      return;
    }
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
  $('recent').onclick=event=>{
    const btn=event.target.closest('[data-recent]');
    if (btn) locate(byId.get(btn.dataset.recent));
  };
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
    if (button.classList.contains('star')) {
      const key=roundKey(f);
      if (favorites.has(key)) favorites.delete(key); else favorites.add(key);
      arenaUI.save('stars',[...favorites],true);
      $('star-count').textContent=starCount(favorites);
      if (onlyStars) return refresh(true);
      button.setAttribute('aria-pressed',favorites.has(key));
      button.title=favorites.has(key)?'관심 경기에서 제외':'관심 경기에 추가';
      button.setAttribute('aria-label',fixtureName(f)+' '+button.title);
      return;
    }
    if (button.classList.contains('markets-link')) {
      type=0;
      $('market-search').value='';
      closedMarkets.clear();
      if (f===current) drawMarkets(); else showMatch(f);
      detail.focus({preventScroll:true});
      return;
    }
    showMatch(f);
    if (button.dataset.price) {
      slip.toggle(button.dataset.price);
      if (button.getAttribute('aria-pressed')==='true') focusChoice(button.dataset.price);
    }
  };

  function directoryView() {
    const focused=document.activeElement;
    const counts=new Map(), numbers=new Map();
    for (const {league} of matches) {
      counts.set(league.sport,(counts.get(league.sport)||0)+1);
      numbers.set(league.id,(numbers.get(league.id)||0)+1);
    }
    $('star-count').textContent=starCount(favorites);
    $('favorite').setAttribute('aria-pressed',onlyStars);
    const ids=showSports ? Object.keys(sports) : [...mainSports];
    if (sport!=='all' && !ids.includes(sport)) ids.push(sport);
    $('sports').innerHTML=['all',...ids].map(id=>
      `<button class="nav-line" data-sport="${id}" aria-pressed="${sport===id}">${sportIcon(id)}
      ${sports[id]||'전체 종목'}<span>${id==='all'?matches.length:counts.get(id)||0}</span></button>`).join('');
    $('expand-sports').setAttribute('aria-expanded',showSports);
    $('expand-sports').firstElementChild.textContent=showSports?'종목 접기':'종목 더보기';
    const candidates=directory.filter(l=>(sport==='all'||l.sport===sport) && (numbers.has(l.id)||checked.has(l.id)));
    const shownLeagueIds=candidates.filter((l,i)=>showLeagues||i<5||checked.has(l.id));
    $('league-heading').parentElement.hidden=!shownLeagueIds.length;
    $('league-heading').textContent=sport==='all'&&!showLeagues?'주요 리그':'리그 목록';
    $('leagues').innerHTML=shownLeagueIds.map(l=>
      `<label class="league-toggle" title="${sports[l.sport]} · ${l.place} · ${l.title} · ${numbers.get(l.id)||0}경기">
        ${mark(l.mark)}<span>${l.title}</span><input type="checkbox" value="${l.id}" ${checked.has(l.id)?'checked':''}>
        <span class="checkbox">${icon('check')}</span></label>`).join('');
    $('expand-leagues').hidden=candidates.length<=5;
    $('expand-leagues').setAttribute('aria-expanded',showLeagues);
    $('expand-leagues').firstElementChild.textContent=showLeagues?'리그 접기':'리그 더보기';
    $('uncheck').hidden=!checked.size;
    $('reset').hidden=!(sport!=='all'||checked.size||$('date').value||$('find').value||onlyStars);
    if (focused.dataset.sport) $('sports').querySelector('[data-sport="'+focused.dataset.sport+'"]')?.focus({preventScroll:true});
    if (focused.type==='checkbox') $('leagues').querySelector('[value="'+focused.value+'"]')?.focus({preventScroll:true});
  }

  let initialized=false;
  function refresh(preserve=false,preferred=current,record=true) {
    const term=$('find').value.trim(), date=$('date').value, accepts=matchQuery(term);
    matches=fixtures.filter(f=>(!onlyStars || favorites.has(roundKey(f))) && (!date||onDate(f)===date) && accepts(f));
    directoryView();
    visible=matches.filter(f=>(sport==='all'||sport===f.league.sport) && (!checked.size||checked.has(f.league.id)));
    if ($('order').value==='time') visible.sort((a,b)=>a.start-b.start);
    includeDraw=visible.some(allowsDraw);
    $('quick').firstElementChild.textContent=visible.length && !includeDraw?'승패':'승무패';
    $('count').textContent=visible.length;
    const next=visible.includes(preferred)?preferred:visible[0]||null;
    drawList(preserve);
    showMatch(next,record);
    if (next && !preserve && next!==visible[0] && !folded.size) locate(next);
    const original=new URL('../../sports-overseas.html',location.href);
    if (sport!=='all') original.searchParams.set('sport',sports[sport]);
    if (checked.size===1) original.searchParams.set('league',[...checked][0]);
    if (term) original.searchParams.set('q',term);
    $('original').href=original.href;
    if (initialized) {
      const query=new URLSearchParams(original.search);
      if (checked.size>1) for (const id of checked) query.append('league',id);
      if (onlyStars) query.set('favorites','1');
      const path=location.pathname+(query.size?'?'+query:'');
      if (location.pathname+location.search!==path) history.replaceState(null,'',path);
    }
    initialized=true;
  }
  function resetFilters(preferred) {
    sport='all'; checked.clear(); onlyStars=false;
    $('find').value=''; $('date').value=''; folded.clear();
    refresh(false,preferred || null);
  }
  $('reset').onclick=()=>resetFilters();
  $('favorite').onclick=()=>{
    onlyStars=!onlyStars; sport='all'; checked.clear(); folded.clear();
    $('date').value=''; $('find').value=''; refresh();
  };
  $('sports').onclick=event=>{
    const btn=event.target.closest('button');
    if (!btn) return;
    sport=btn.dataset.sport;
    checked.clear();
    if (showSports) { showSports=false; document.querySelector('.directory').scrollTop=0; }
    folded.clear(); showLeagues=false;
    refresh(false,null);
  };
  $('leagues').onchange=event=>{
    const input=event.target;
    if (input.checked) checked.add(input.value); else checked.delete(input.value);
    folded.clear();
    refresh();
  };
  $('uncheck').onclick=()=>{ checked.clear(); refresh(); };
  $('expand-sports').onclick=()=>{
    showSports=!showSports;
    directoryView();
    $('sports').scrollIntoView({block:'start'});
  };
  $('expand-leagues').onclick=()=>{
    showLeagues=!showLeagues;
    directoryView();
    if (showLeagues) $('league-heading').scrollIntoView({block:'start'});
  };
  $('find').oninput=()=>{ folded.clear(); refresh(false,null,false); };
  $('date').onchange=()=>{ folded.clear(); refresh(false,null); };
  $('order').onchange=()=>{ folded.clear(); refresh(false,null); };
  $('fold').onclick=()=>{
    const small=main.classList.toggle('compact');
    $('fold').setAttribute('aria-expanded',!small);
    $('fold').title=small?'경기 정보 펼치기':'경기 정보 접기';
    $('fold').setAttribute('aria-label',$('fold').title);
  };
  function syncFavorites() {
    favorites=savedStars();
    $('star-count').textContent=starCount(favorites);
    if (onlyStars) return refresh(true);
    for (const row of list.querySelectorAll('.fixture.loaded')) {
      const f=byId.get(row.dataset.game);
      const button=row.querySelector('.star');
      const on=favorites.has(roundKey(f));
      button.setAttribute('aria-pressed',on);
      button.title=on?'관심 경기에서 제외':'관심 경기에 추가';
      button.setAttribute('aria-label',fixtureName(f)+' '+button.title);
    }
  }
  window.addEventListener('storage',e=>{ if (!e.key || e.key==='wog-arena-stars') syncFavorites(); });
  window.addEventListener('pageshow',e=>{
    if (!e.persisted) return;
    syncFavorites();
    recent=recentGames();
    remember(null);
  });
  if (resume?.compact) $('fold').click();
  refresh(false,byId.get(resume?.match || params.get('match')));
  const linkedPick=params.get('pick');
  if (!resume && linkedPick && current && slip.picks.get(current.id)?.id===linkedPick) reveal(linkedPick);
  if (resume) {
    list.scrollTop=resume.list || 0;
    detail.scrollTop=resume.detail || 0;
    document.querySelector('.directory').scrollTop=resume.directory || 0;
    $('recent').scrollTop=resume.recent || 0;
    $('picks').scrollTop=resume.picks || 0;
  }

  // Translate the shared fixture and market names, without mixing the two mock slips.
  function snapshot() {
    return {
      fixture:current?.id, fromList:true, type:types[type], slipTop:0, leagues:[...folded],
      markets:[...detail.querySelectorAll('.disclosure[aria-expanded=false]')].map(el=>el.textContent.trim())
    };
  }
  function restore(state) {
    const match=byId.get(state.fixture);
    if (match && visible.includes(match)) locate(match);
    const next=types.indexOf(state.type);
    if (next>=0 && next!==type) { type=next; drawMarkets(); }
    for (const group of list.querySelectorAll('.league')) {
      if (state.leagues.includes(group.dataset.section) && !folded.has(group.dataset.section)) group.querySelector('.league-info').click();
    }
    for (const button of detail.querySelectorAll('.disclosure[aria-expanded=true]')) {
      if (state.markets.includes(button.textContent.trim())) button.click();
    }
  }
  return { snapshot, restore };
})();
