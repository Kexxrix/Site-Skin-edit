'use strict';

// Graphite and Clear share this board. Other skins keep sports.js.
const overseasBoard = (() => {
  const {sports,countries,leagues,fixtures} = overseasSchedule;
  const board = first('layoutGrid');
  const byId = new Map(fixtures.map(f => [f.id,f]));
  const matchName = f => f.home.name + ' vs ' + f.away.name;
  const rescheduled = t => t.group?.startsWith('eu:') && byId.get(t.group.slice(3))?.stamp!==t.detail?.stamp;
  const node = (tag, cls, value) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value != null) el.textContent = value;
    return el;
  };
  const button = (cls,label,action) => {
    const el = node('button',cls);
    el.type = 'button';
    el.setAttribute('aria-label',label);
    if (action) el.addEventListener('click',action);
    return el;
  };
  const saved = () => loadData('european-demo-receipts',[]);
  const source = path => 'assets/sports/' + path + '.png';
  const image = (url,cls='') => {
    const img = node('img',cls);
    img.alt = '';
    img.src = url;
    img.draggable = false;
    return img;
  };
  const crest = team => image(source(team.image),team.key);
  const mark = path => image(source(path),path.startsWith('icons/')?'o-symbol':'');
  const caption = title => {
    const [name,note] = title.split('(');
    const label = node('span','',name);
    if (note) label.append(node('small','','('+note));
    return label;
  };
  const mainRow = offer => offer.rows.find(row=>row.main) || offer.rows[0];
  const selectedPrice = (button,on) => {
    button.dataset.picked = String(on);
    button.setAttribute('aria-pressed',String(on));
  };
  // Both layouts use the same ticket keys, schedule checks and local receipts.
  if (board.querySelector('.wog-center')) {
    return setupFixtureList({ ticket, review, betHistory, rescheduled, drawCard });
  }

  const list = first('SCROLL · leagueList',board);
  const detail = first('SCROLL · marketList',board);
  const left = list.parentElement;
  const right = detail.parentElement.parentElement;
  const head = first('headerTop',board);
  const tabs = first('sportList',board);
  const sportBar = first('sportBar',board);
  const kinds = first('detailTabs',board);
  const arrowSrc = first('marketGroupHeader',detail).querySelector('img').getAttribute('src');
  const mainSports = ['all','soccer','basketball','baseball','volleyball','ice-hockey'];
  const visibleCards = new Map();
  const buttons = new WeakMap();
  const searchBox = document.querySelector('[data-name=search-row] input[aria-label*="해외형"]');
  const highlights = document.querySelector('.g-left [data-name="latest-game-list"]');
  const submit = document.querySelector('.g-slip .g-submit');
  const nowKst = () => Date.now() + 9 * 3600000;
  const atKickoff = (start,fn) => setTimeout(fn,Math.min(start-nowKst()+100,2147483647));
  let picks = new Set();
  let selected = null, marketType = '전체';
  let sport = 'all', leagueFilter = '', term = '';
  let queried = fixtures;
  const sportName = id => sports[id] || '전체';
  const forGame = f => tickets.some(t=>t.group==='eu:'+f.id && t.detail?.stamp===f.stamp);
  const normalize = value => value.normalize('NFKC').toLowerCase().replace(/[\s.\-_·]/g,'');
  const aliases = {
    'manchester-city':'맨시티 Man City', 'manchester-united':'맨유 Man Utd', 'paris-saint-germain':'PSG 파리생제르망',
    'arsenal':'아스날', 'barcelona':'바르사 바르샤', 'atletico-madrid':'AT마드리드',
    'internazionale':'인테르', 'tottenham-hotspur':'스퍼스 토트넘 핫스퍼',
    'los-angeles-dodgers':'엘에이 다저스 LAD', 'new-york-yankees':'NYY', 'los-angeles-lakers':'LAL 엘에이 레이커스',
    'golden-state-warriors':'GSW 골스', 'oklahoma-city-thunder':'OKC 오클라호마시티 썬더'
  };
  // A league code (NBA, KBL) takes priority over partial team or other league names.
  const exactLeague = q => q && !sports[q] && leagues.find(l=>normalize(l.id)===q || normalize(l.title)===q ||
    /^[a-z0-9]+$/.test(q) && l.keywords.toLowerCase().split(' ').includes(q));
  const keywords = new Map(fixtures.map(f => {
    const l = f.league;
    return [f,normalize([l.title,l.place,l.id,l.keywords,sports[l.sport],l.sport,f.home.name,f.away.name,
      l.flag==='kr' || f.home.key==='kr' || f.away.key==='kr' ? '한국' : '',
      f.home.key,f.away.key,aliases[f.home.key],aliases[f.away.key],countries[f.home.key],countries[f.away.key]].join('/'))];
  }));
  const arrow = () => image(arrowSrc,'o-chevron');
  const locate = button('o-locate','상세 경기 목록에서 보기',()=>locateMatch(true));
  locate.append(arrow(),'목록');
  locate.hidden = true;
  head.insertBefore(locate,first('startTime',head));
  const position = new IntersectionObserver(entries=>{
    const entry = entries.findLast(e=>e.target.dataset.fixture===selected?.id);
    if (entry) locate.hidden = entry.isIntersecting;
  },{root:list,rootMargin:'-46px 0px -30px'});
  function stamp(f,short=false) {
    const [date,hour] = f.stamp.split(' ');
    const time = node('time',short?'g-match-time':'g-kickoff',short?date.slice(5).replace('-','.'):date+' ');
    time.dateTime = date+'T'+hour+':00+09:00';
    time.append(node('strong','',hour));
    time.title = short ? f.stamp : '한국시간 · 모의 일정';
    return time;
  }
  // Keep the domestic shortcuts, but link the seven featured games to this board.
  document.querySelector('.g-left [data-name="sidebar-section"] .g-left-heading').lastChild.textContent='국내형 바로가기';
  highlights.previousElementSibling.lastChild.textContent='해외형 주요 경기';
  function showHighlights() {
    const now=nowKst();
    const games=['premier-league','la-liga','nba','mlb','v-league-men','nhl','kbo']
      .map(id=>leagues.find(l=>l.id===id)?.games.find(f=>f.start>now)).filter(Boolean)
      .sort((a,b)=>a.start-b.start);
    highlights.replaceChildren(...games.map(f=>{
      const link=node('a','g-popular-match');
      link.href=location.pathname+'?match='+f.id;
      link.dataset.highlight=f.id;
      if (selected===f) link.setAttribute('aria-current','true');
      const time=stamp(f,true);
      time.append(node('small','','프리매치'));
      const league=node('span','g-match-league');
      league.append(node('span','',sports[f.league.sport]),image(source(f.league.mark),'g-league-mark'),f.league.title);
      link.append(time,league);
      for (const team of [f.home,f.away]) {
        const line=node('span','g-match-team');
        line.append(crest(team),team.name);
        link.append(line);
      }
      return link;
    }));
    if (games.length) atKickoff(games[0].start,showHighlights);
  }
  showHighlights();
  highlights.addEventListener('click',event=>{
    const link=event.target.closest('[data-highlight]');
    if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const f=byId.get(link.dataset.highlight);
    if (!list.querySelector('[data-fixture="'+f.id+'"]')) choose();
    if (selected!==f) showMatch(f);
    locateMatch();
  });

  submit.textContent='선택 내역 확인';
  submit.setAttribute('aria-label',submit.textContent);
  let kickoffTimer;
  function updateReview() {
    clearTimeout(kickoffTimer);
    const balance=Number(words(first('value',first('balance-row'))).replace(/\D/g,''));
    const kickoff=Math.min(...tickets.filter(t=>t.group?.startsWith('eu:'))
      .map(t=>rescheduled(t)?0:byId.get(t.group.slice(3))?.start || 0));
    const warning=kickoff<=nowKst()?'경기 일정을 확인해 주세요.':balance && stake>balance?'보유머니 범위에서 금액을 입력해 주세요.':'';
    submit.disabled=!tickets.length || !stake;
    // Invalid entries keep their existing explanatory dialog but lose gold emphasis.
    submit.toggleAttribute('data-correction',!!warning);
    submit.title=!tickets.length?'배당을 선택해 주세요.':!stake?'베팅 금액을 입력해 주세요.':warning || '모의 베팅 확인';
    if (Number.isFinite(kickoff) && !warning && !submit.disabled) kickoffTimer=atKickoff(kickoff,updateReview);
  }
  function ticket(f,offer,row,option) {
    const id = 'eu:'+f.id;
    const detail = { id:f.league.id, sport:f.league.sport, league:f.league.title, market:offer.market,
      title:offer.title, choice:option.choice, stamp:f.stamp };
    return { match:matchName(f), label:option.label, odd:option.odd, group:id, detail,
      key:[id,offer.title,row.line,option.label].join('|') };
  }

  // Map previously saved NHL card and detail IDs to their shared market keys.
  function upgradePicks() {
    // The rolling demo reuses the pairing ID on the next day. Keep the old
    // pick visible in the slip, but never highlight it on a different date.
    for (const t of tickets) {
      if (rescheduled(t) && !t.key.endsWith('|'+t.detail.stamp)) t.key += '|'+t.detail.stamp;
    }
    if (!tickets.some(t=>t.key.startsWith('clubs-3476:'))) return;
    const replacements = new Map();
    for (const [index,el] of named('eventCard',list).entries()) {
      const f = byId.get('nhl-0-'+index);
      if (!f || !tickets.some(t=>t.match===matchName(f))) continue;
      const offers = overseasMarkets(f);
      function mapRow(original,market,marketRow) {
        if (!marketRow) return;
        named('oddsButton',original).forEach((b,i)=>{
          const option = marketRow.options[i];
          if (option) replacements.set(ticketNodeId(b),ticket(f,market,marketRow,option));
        });
      }
      named('marketRow',el).forEach((r,i)=>{
        const m=offers[i];
        mapRow(r,m,m.rows.find(line=>line.main)||m.rows[0]);
      });
      if (index===0) for (const group of named('marketGroup',detail)) {
        const m = offers.find(o=>normalize(o.title)===normalize(words(first('marketGroupHeader',group))));
        if (!m) continue;
        for (const r of named('marketRow',group)) {
          const basis = words(first('lineBox',r)).replace(/^H\s*/, '');
          mapRow(r,m,basis ? m.rows.find(line=>Number(line.line.replace(/^H\s*/,''))===Number(basis)) : m.rows[0]);
        }
      }
    }
    tickets=tickets.map(t=>{
      const item = replacements.get(t.key);
      return item && item.match===t.match && item.odd===t.odd ? item : t;
    });
  }
  upgradePicks();
  board.classList.add('g-home','o-board');
  sportBar.classList.add('d-panel');
  board.prepend(sportBar,left);
  left.classList.add('d-panel');
  right.classList.add('o-detail');
  head.setAttribute('aria-live','polite');
  for (const [el,label] of [[tabs,'종목 선택'],[kinds,'상세배당 유형'],[list,'해외형 경기 목록'],[detail,'상세배당 목록']]) {
    el.setAttribute('aria-label',label);
    el.setAttribute('role',el===tabs||el===kinds?'group':'region');
    el.replaceChildren();
  }
  tabs.className = 'g-filter';
  list.tabIndex = detail.tabIndex = 0;
  for (const label of ['전체','승무패','핸디캡','언더/오버','기타']) {
    const tab = button('o-type wog-control',label,()=>filterMarkets(label));
    tab.dataset.name = 'detailTab';
    tab.dataset.type = label;
    tab.append(node('span','',label));
    kinds.append(tab);
  }

  function sync(active) {
    updateReview();
    picks = new Set(active.keys());
    for (const price of board.querySelectorAll('.g-odd')) {
      const on = picks.has(buttons.get(price)?.key);
      if (price.dataset.picked!==String(on)) selectedPrice(price,on);
    }
    for (const [id,article] of visibleCards) article.toggleAttribute('data-has-bet',forGame(byId.get(id)));
    for (const [index,card] of document.querySelectorAll('.g-pick').entries()) {
      card.toggleAttribute('data-rescheduled',!!rescheduled(tickets[index]));
    }
  }
  function drawRow(f,offer,r,card=false,bindPrice) {
    const el = node('div','market');
    el.dataset.name = 'marketRow';
    el.setAttribute('aria-label',offer.title + (r.line?' '+r.line:''));
    for (const [i,option] of r.options.entries()) {
      if (i===1 && r.line) {
        const center = node('span',card?'market-line':'o-basis');
        if (card) center.append(caption(offer.compact),node('b','g-price',r.line));
        else center.textContent = r.line;
        el.append(center);
      }
      const choice = ticket(f,offer,r,option);
      const label = card && option.label===f.home.name ? '홈' : card && option.label===f.away.name ? '원정' : option.label;
      const amount = option.odd.toFixed(2);
      const b = button('g-odd',offer.title+' · '+choice.detail.choice+' '+amount);
      b.dataset.name = 'oddsButton';
      b.title = choice.match+' · '+offer.title+' · '+choice.detail.choice;
      const side = node('span','g-outcome',label);
      const price = node('b','g-price',amount);
      if (label.length>=10) side.classList.add('o-long');
      side.dataset.name = 'oddsLabel';
      price.dataset.name = 'oddsValue';
      b.append(side,price);
      if (bindPrice) selectedPrice(b,bindPrice(b,i));
      else {
        buttons.set(b,choice);
        selectedPrice(b,picks.has(choice.key));
      }
      el.append(b);
    }
    return el;
  }
  board.addEventListener('click',event=>{
    const b = event.target.closest('.g-odd');
    const item = buttons.get(b);
    if (!item) return;
    const card = b.closest('.match');
    if (card) {
      if (card.dataset.fixture!==selected?.id) showMatch(byId.get(card.dataset.fixture));
      if (!picks.has(item.key)) {
        const mirror = Array.from(detail.querySelectorAll('.g-odd')).find(el=>buttons.get(el).key===item.key);
        const group = mirror.closest('.o-group');
        if (!group.hidden) {
          if (group.lastElementChild.hidden) group.firstElementChild.click();
          const panel = detail.getBoundingClientRect(), box = mirror.getBoundingClientRect();
          if (box.top<panel.top || box.bottom>panel.bottom) detail.scrollTop+=box.top-panel.top-panel.height/2;
        }
      }
    }
    toggleOdd(item);
  });

  function filterMarkets(type) {
    marketType = type;
    detail.classList.toggle('o-all',type==='전체');
    for (const tab of kinds.children) tab.setAttribute('aria-pressed',String(tab.dataset.type===type));
    for (const group of detail.children) group.hidden = type !== '전체' && group.dataset.type !== type;
    detail.scrollTop = 0;
  }
  function locateMatch(focus=false) {
    const card = list.querySelector('[data-fixture="'+selected.id+'"]');
    const section = card.closest('[data-league]');
    const heading = section.querySelector('.d-category');
    if (card.parentElement.hidden) heading.click();
    fillCard(card);
    const sticky = list.querySelector('.o-search-state') || section.querySelector('.o-filter-row');
    const offset = (sticky?.offsetHeight || 0) +
      (sticky?.contains(heading) || card.previousElementSibling ? 0 : heading.offsetHeight);
    const area=list.getBoundingClientRect(), box=card.getBoundingClientRect();
    if (focus || box.top<area.top+(sticky?.offsetHeight || 0) || box.bottom>area.bottom) list.scrollTop+=box.top-area.top-offset;
    if (focus) card.querySelector('.o-more').focus({preventScroll:true});
  }
  function showMatch(f) {
    const old = visibleCards.get(selected?.id);
    old?.removeAttribute('data-current');
    old?.querySelector('.o-more')?.removeAttribute('aria-current');
    selected = f;
    highlights.querySelector('[aria-current]')?.removeAttribute('aria-current');
    highlights.querySelector('[data-highlight="'+f.id+'"]')?.setAttribute('aria-current','true');
    const target = list.querySelector('[data-fixture="'+f.id+'"]');
    list.querySelector('[data-current-league]')?.removeAttribute('data-current-league');
    target.closest('[data-league]').setAttribute('data-current-league','');
    position.disconnect();
    position.observe(target);
    locate.hidden = true;
    locate.title = matchName(f)+' 목록에서 보기';
    locate.setAttribute('aria-label',locate.title);
    const card = visibleCards.get(f.id);
    card?.setAttribute('data-current','');
    card?.querySelector('.o-more')?.setAttribute('aria-current','true');
    const title = first('title',head);
    title.title = matchName(f);
    title.replaceChildren(crest(f.home),node('b','',f.home.name),node('span','','vs'),node('b','',f.away.name),crest(f.away));
    const context = node('span','o-context');
    const kind = sportName(f.league.sport);
    context.append(mark('icons/'+f.league.sport),f.league.title.includes(kind) ? f.league.title : kind+' · '+f.league.title);
    first('startTime',head).replaceChildren(context,stamp(f));
    const fragment = document.createDocumentFragment();
    for (const [index,offer] of overseasMarkets(f).entries()) {
      const group = node('section','d-fixtures o-group');
      group.dataset.name = 'marketGroup';
      group.dataset.type = offer.type;
      const rows = node('div','markets'+(offer.tiles?' o-tiles':''));
      const heading = button('o-heading wog-control',offer.title,()=>{
        rows.hidden = !rows.hidden;
        heading.setAttribute('aria-expanded',String(!rows.hidden));
      });
      heading.dataset.name = 'marketGroupHeader';
      heading.setAttribute('aria-expanded','true');
      heading.append(caption(offer.title),arrow());
      // A card shows the first three markets together. Match the exact lines, not the prices.
      const reference = index<3 && mainRow(offer);
      for (const r of offer.rows) {
        const row = drawRow(f,offer,r);
        if (r===reference && r.line) row.querySelector('.o-basis').prepend(node('small','o-list-line','목록 기준'));
        rows.append(row);
      }
      group.append(heading,rows);
      fragment.append(group);
    }
    detail.replaceChildren(fragment);
    filterMarkets(marketType);
  }

  function fillCard(article) {
    if (article.hasChildNodes()) return;
    const f = byId.get(article.dataset.fixture);
    drawCard(article,f,overseasMarkets(f),selected===f,()=>showMatch(f));
    article.toggleAttribute('data-has-bet',forGame(f));
    visibleCards.set(f.id,article);
  }

  // Use the same card art and main lines in both boards. The active board owns selection.
  function drawCard(article,f,offers,current,open,bindPrice) {
    const info = node('div','game-info');
    const league = node('h3');
    const logo = mark(f.league.mark);
    logo.classList.add('league-crest');
    const name = node('span','',f.league.title);
    name.dataset.name = 'leagueName';
    league.append(logo,name);
    const more = button('o-more',matchName(f)+' 상세배당 '+offers.length+'개',open);
    more.dataset.name = 'marketOpenButton';
    more.textContent = offers.length;
    more.title = '상세배당 '+offers.length+'개 보기';
    if (current) more.setAttribute('aria-current','true');
    info.append(league,stamp(f),more);
    const vs = button('versus',matchName(f)+' 상세',open);
    vs.dataset.name = 'scoreRow';
    const team = t=>{
      const wrap = node('span','team');
      const label = node('span','',t.name);
      label.dataset.name = 'teamName';
      if (t.name.length>=12) label.classList.add('o-long');
      wrap.append(crest(t),label);
      return wrap;
    };
    const score = node('span','score');
    score.append(image('assets/graphite-home/korea88/VS.png'));
    vs.append(team(f.home),score,team(f.away));
    const scoreboard = node('div','scoreboard');
    const markets = node('div','markets');
    scoreboard.append(info,vs);
    for (const [m,o] of offers.slice(0,3).entries()) {
      const row=mainRow(o);
      const bind=bindPrice && ((button,i)=>bindPrice(button,m,o.rows.indexOf(row),i));
      markets.append(drawRow(f,o,row,true,bind));
    }
    article.append(scoreboard,markets);
    article.toggleAttribute('data-current',current);
  }

  // Reserve exact card heights; build images, outcomes and listeners only near the viewport.
  const observer = new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!target.isConnected) continue;
      if (isIntersecting) fillCard(target);
      else if (target.contains(document.activeElement)) {
        // Keep keyboard focus while scrolling, then recheck the card at its new position.
        observer.unobserve(target);
        target.addEventListener('focusout',()=>queueMicrotask(()=>{
          if (target.isConnected) observer.observe(target);
        }),{once:true});
      } else {
        visibleCards.delete(target.dataset.fixture);
        target.removeAttribute('data-current');
        target.removeAttribute('data-has-bet');
        target.replaceChildren();
      }
    }
  },{root:list,rootMargin:'850px 0px'});
  function clearFilter() {
    const clear = button('','필터 초기화',()=>choose());
    clear.textContent = '전체 보기 ×';
    return clear;
  }
  function leagueSection(l,games) {
    const section = node('section','d-fixtures');
    section.dataset.name = 'leagueSection';
    section.dataset.league = l.id;
    const body = node('div');
    body.dataset.name = 'eventList';
    const heading = button('d-category',l.place+' '+l.title+' '+games.length+'경기',()=>{
      body.hidden = !body.hidden;
      heading.setAttribute('aria-expanded',String(!body.hidden));
    });
    heading.setAttribute('aria-expanded','true');
    heading.dataset.name = 'leagueHeader';
    heading.append(mark(l.flag?'flags/square/'+l.flag:l.mark),l.place,node('span','','('+l.title+')'),
      node('b','',games.length+'경기'),arrow());
    for (const f of games) {
      const card = node('article','match '+l.id);
      card.dataset.name = 'eventCard';
      card.dataset.sport = sports[l.sport];
      card.dataset.fixture = f.id;
      card.setAttribute('aria-label',matchName(f));
      body.append(card);
      observer.observe(card);
    }
    if (leagueFilter && !term) {
      const tools = node('header','o-filter-row');
      tools.append(heading,clearFilter());
      section.append(tools,body);
    } else section.append(heading,body);
    return section;
  }


  // Keep the original five direct tabs. The last sports slot follows any extra
  // sport selected in the directory, so the current count is always visible.
  const picker = node('div','o-picker d-panel');
  picker.id = 'o-directory';
  picker.hidden = true;
  picker.setAttribute('role','region');
  picker.setAttribute('aria-label','전체 종목 및 리그');
  const pickerHead = node('div','o-picker-head');
  const pickerBody = node('div','o-picker-body');
  const more = button('g-sport o-directory-toggle wog-control','종목 및 리그 더보기',()=>{
    if (picker.hidden) openPicker('sport'); else closePicker(true);
  });
  more.setAttribute('aria-controls',picker.id);
  more.setAttribute('aria-expanded','false');
  more.append(node('span','','더보기'));
  const lookup = node('input','o-lookup');
  lookup.type = 'search';
  const directoryTabs = ['종목','리그'].map((label,i)=>{
    const b = button('',label+' 목록',()=>openPicker(i?'league':'sport'));
    b.append(label,node('b','',i?leagues.length:Object.keys(sports).length));
    return b;
  });
  const close = button('o-close','목록 닫기',()=>closePicker(true));
  close.textContent = '×';
  pickerHead.append(...directoryTabs,lookup,close);
  picker.append(pickerHead,pickerBody);
  sportBar.after(picker);
  function closePicker(focus=false) {
    picker.hidden = true;
    more.setAttribute('aria-expanded','false');
    if (focus) more.focus({preventScroll:true});
  }
  function openPicker(view) {
    picker.hidden = false;
    picker.dataset.view = view;
    lookup.value = '';
    lookup.placeholder = view==='league' ? '국가 · 리그 검색' : '종목 · 국가 · 리그 검색';
    lookup.setAttribute('aria-label',lookup.placeholder);
    more.setAttribute('aria-expanded','true');
    fillPicker();
    lookup.focus({preventScroll:true});
  }
  function fillPicker() {
    const q=normalize(lookup.value);
    const parts=lookup.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    const exact = exactLeague(q);
    const choices = [];
    const ordered = Object.keys(sports);
    const bySport = picker.dataset.view==='sport' && (!q || ordered.some(id=>normalize(sports[id]+'/'+id).includes(q)));
    directoryTabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===(bySport?0:1))));
    const filtered = exact ? [exact] : leagues.filter(l=>{
      const fields=normalize([l.title,l.place,l.id,l.sport,l.keywords,
        l.flag==='kr'?'한국':l.flag?.startsWith('gb-')?'영국':'',sports[l.sport]].join('/'));
      return parts.every(part=>fields.includes(part));
    });
    const pinned = !bySport && leagueFilter && leagues.find(l=>l.id===leagueFilter);
    const options = pinned && !filtered.includes(pinned) ? [pinned,...filtered] : filtered;
    function entry(id,title,total,logo,sub,current,select) {
      const b=button('o-option',title+' '+total+'경기',()=>{
        closePicker();
        select();
        tabs.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
      });
      b.dataset.option = id;
      b.setAttribute('aria-pressed',String(current));
      const text = node('span','',title);
      if (sub) text.prepend(node('small','',sub));
      b.append(logo,text,node('b','',total));
      if (current && !bySport) {
        b.classList.add('o-pinned');
        b.setAttribute('aria-label',title+' '+total+'경기 선택 해제');
        b.append(node('span','o-remove','선택 해제 ×'));
        choices.unshift(b);
      } else choices.push(b);
    }
    for (const key of ordered) {
      const group = options.filter(l=>l.sport===key);
      if (bySport && group.length) {
        const count = queried.filter(f=>f.league.sport===key).length;
        entry(key,sports[key],count,sportBall(key),'',key===sport,()=>choose(key,'',term));
      } else if (!bySport) for (const l of group) {
        const count = term ? queried.filter(f=>f.league===l).length : l.games.length;
        const active = leagueFilter===l.id;
        entry(l.id,l.title,count,mark(l.mark),sports[key]+' · '+l.place,active,()=>choose(key,active?'':l.id,term));
      }
    }
    pickerBody.classList.toggle('o-by-league',!bySport);
    if (!filtered.length) choices.push(node('p','o-zero','검색 결과가 없습니다.'));
    pickerBody.replaceChildren(...choices);
    pickerBody.scrollTop=0;
  }
  lookup.addEventListener('input',fillPicker);
  lookup.addEventListener('keydown',e=>{
    if (e.key==='Enter' && !e.isComposing) {
      e.preventDefault();
      pickerBody.querySelector('button:not(.o-pinned)')?.click();
    }
  });
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !e.isComposing && !picker.hidden) {e.preventDefault();closePicker(true);}
  });
  const outside = e=>{
    if (!picker.hidden && !picker.contains(e.target) && !more.contains(e.target)) closePicker();
  };
  document.addEventListener('pointerdown',outside);
  document.addEventListener('focusin',outside);

  function renderTabs(games) {
    const keys = mainSports.slice();
    if (!keys.includes(sport)) keys[keys.length-1]=sport;
    const counters = {all:games.length};
    for (const {league:l} of games) counters[l.sport]=(counters[l.sport]||0)+1;
    tabs.replaceChildren(...keys.map(key=>{
      const count = counters[key] || 0;
      const tab = button('g-sport wog-control',sportName(key)+' '+count+'경기',()=>{
        const focused = tab.matches(':focus-visible');
        choose(key,'',term);
        if (focused) tabs.querySelector('[aria-pressed=true]').focus({preventScroll:true});
      });
      tab.dataset.name='sportTab';
      tab.dataset.sport=key;
      tab.setAttribute('aria-pressed',String(key===sport));
      const inner = node('span','d-tab');
      const logo = sportBall(key);
      const label = node('span','d-label',sportName(key));
      const counter = node('span','d-count',count);
      label.dataset.name='sportTabLabel';
      inner.append(logo,label,counter);
      tab.append(inner);
      return tab;
    }),more);
  }
  function choose(key='all',league='',query='',write=true) {
    sport=key;
    leagueFilter=league;
    term=query.trim();
    if (searchBox) searchBox.value=term;
    if (write) {
      const url = new URL(location.href);
      for (const name of ['sport','league','q','match']) url.searchParams.delete(name);
      if (sport!=='all') url.searchParams.set('sport',sports[sport]);
      if (league) url.searchParams.set('league',league);
      if (term) url.searchParams.set('q',term);
      history.replaceState(null,'',url);
    }
    const needle = normalize(term);
    const exact = exactLeague(needle);
    queried = exact ? exact.games : needle ? fixtures.filter(f=>keywords.get(f).includes(needle)) : fixtures;
    renderTabs(queried);
    const filtered = queried.filter(f=>(sport==='all'||f.league.sport===sport) && (!league||f.league.id===league));
    observer.disconnect();
    visibleCards.clear();
    const fragment=document.createDocumentFragment();
    if (term) {
      const bar=node('div','o-search-state');
      const label = league && league!==exact?.id ? leagues.find(l=>l.id===league).title+' · '+term : term;
      bar.append(node('strong','',label),node('span','',filtered.length+'경기'),clearFilter());
      fragment.append(bar);
    }
    const grouped = new Map();
    for (const game of filtered) {
      if (!grouped.has(game.league)) grouped.set(game.league,[]);
      grouped.get(game.league).push(game);
    }
    for (const [l,games] of grouped) fragment.append(leagueSection(l,games));
    list.replaceChildren(fragment);
    list.scrollTop=0;
    right.classList.toggle('no-match',!filtered.length);
    empty(list,filtered.length?'':'조건에 맞는 해외형 경기가 없습니다.');
    empty(right,filtered.length?'':'표시할 경기가 없습니다.');
    if (filtered.length) {
      const cards = list.querySelectorAll('.match');
      for (let i=0;i<Math.min(cards.length,5);i++) fillCard(cards[i]);
      showMatch(filtered[0]);
    } else {
      selected=null;
      highlights.querySelector('[aria-current]')?.removeAttribute('aria-current');
      position.disconnect();
      locate.hidden=true;
      detail.replaceChildren();
    }
  }
  function snapshot() {
    return {
      fixture:selected?.id, type:marketType, slipTop:graphiteSlip.scrollTop,
      leagues:Array.from(list.querySelectorAll('[data-name=eventList][hidden]'),body=>body.parentElement.dataset.league),
      markets:Array.from(detail.querySelectorAll('.o-heading[aria-expanded=false]'),b=>b.getAttribute('aria-label'))
    };
  }
  function restore(state) {
    graphiteSlip.scrollTop=state.slipTop;
    if (state.type!==marketType) filterMarkets(state.type);
    if (!selected) return;
    const f=byId.get(state.fixture);
    if (!f || !list.querySelector('[data-fixture="'+f.id+'"]')) return;
    if (selected!==f) showMatch(f);
    if (state.fromList && !state.leagues.includes(f.league.id)) locateMatch();
    for (const section of list.querySelectorAll('[data-league]')) {
      if (state.leagues.includes(section.dataset.league)) section.querySelector('.d-category').click();
    }
    for (const heading of detail.querySelectorAll('.o-heading')) {
      if (state.markets.includes(heading.getAttribute('aria-label'))) heading.click();
    }
  }
  const params=new URLSearchParams(location.search);
  const requested=params.get('sport');
  const league=leagues.find(l=>[l.id,l.title].includes(params.get('league')));
  const initialSport=league?.sport || Object.keys(sports).find(k=>k===requested || sports[k]===requested) || 'all';
  choose(initialSport,league?.id,params.get('q')||'',false);
  const linked = byId.get(params.get('match'));
  if (linked && list.querySelector('[data-fixture="'+linked.id+'"]')) {
    showMatch(linked);
    locateMatch();
  }
  // Resume the same search and scroll positions only on a return to this schedule.
  const previous=loadData('graphite-overseas-view',null);
  if (['reload','back_forward'].includes(performance.getEntriesByType('navigation')[0]?.type) &&
      previous?.route===location.search && previous.day===fixtures[0].stamp) {
    restore(previous);
    list.scrollTop=previous.list;
    detail.scrollTop=previous.detail;
  }
  window.addEventListener('pagehide',()=>saveData('graphite-overseas-view',{
    ...snapshot(),route:location.search,day:fixtures[0].stamp,list:list.scrollTop,detail:detail.scrollTop
  }));

  function summary(box,entry) {
    const games=node('div','o-review');
    for (const pick of entry.picks) {
      const row=node('div','o-review-line');
      if (pick.game) row.append(node('small','',pick.game));
      row.append(node('strong','',pick.match),node('span','',pick.pick),node('b','',pick.odd));
      games.append(row);
    }
    const total=node('div','o-review-total');
    const payout=node('strong');
    graphiteSlip.setTotal(payout,'예상 당첨금 '+entry.payout);
    total.append(node('span','',entry.amount+' 원 × '+(entry.precise || entry.odds)),payout);
    games.append(total);
    box.append(games);
  }
  function checkSchedule() {
    for (const t of tickets) {
      if (!t.group?.startsWith('eu:')) continue;
      if (rescheduled(t)) {
        message('경기 일정 변경',t.match+'의 모의 일정이 변경됐습니다. 목록에서 새 일정을 선택하거나 해당 항목을 삭제해 주세요.');
        return false;
      }
      if (Date.parse(t.detail.stamp.replace(' ','T')+':00+09:00')<=Date.now()) {
        message('경기 시작',t.match+'의 시작 시각이 지났습니다. 해당 항목을 삭제하고 새로고침해 주세요.');
        return false;
      }
    }
    return true;
  }
  function review() {
    if (!tickets.length) return message('베팅 슬립','먼저 경기의 배당을 선택하세요.');
    if (!checkSchedule()) return;
    if (!stake) return message('베팅 금액','금액을 입력한 후 다시 확인해 주세요.');
    const balance = Number(words(first('value',first('balance-row'))).replace(/\D/g,''));
    if (balance && stake>balance) return message('베팅 금액','보유머니 범위에서 금액을 입력해 주세요.');
    const entry = { ...graphiteSlip.totals(tickets,stake), amount:stake.toLocaleString('ko-KR'), picks:tickets.map(t=>({
      game:[t.detail?.league,t.detail?.stamp].filter(Boolean).join('  ·  '),
      match:t.match, pick:[t.detail?.title,t.detail?.choice || t.label].filter(Boolean).join(' · '), odd:t.odd.toFixed(2)
    })) };
    message('모의 베팅 확인','선택한 '+tickets.length+'경기를 확인하세요. 실제 금액은 차감되지 않습니다.',(box,actions)=>{
      summary(box,entry);
      const confirm=button('o-confirm','모의 접수',()=>{
        if (!checkSchedule()) return;
        const records = saved();
        entry.time = new Date().toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
        records.unshift(entry);
        saveData('european-demo-receipts',records);
        if (saved().length!==records.length) return message('저장 실패','이 브라우저에 모의 내역을 저장하지 못했습니다. 선택 내용은 유지했습니다.');
        if (!loadData('keep-slip',Boolean(previousSlip))) { tickets=[]; stake=0; syncSlip(); }
        message('모의 접수 완료','해외형 스포츠의 베팅내역에서 이 탭의 모의 기록을 확인할 수 있습니다.',(panel,buttons)=>{
          summary(panel,entry);
          const view=button('o-confirm','모의 내역 보기',betHistory);
          view.textContent='모의 내역 보기';
          buttons.append(view);
        });
      });
      confirm.textContent='모의 접수';
      actions.append(confirm);
    });
  }
  function betHistory() {
    const entries=saved();
    message('모의 베팅내역',entries.length?'이 탭에서 접수한 모의 내역입니다.':'아직 접수한 모의 베팅이 없습니다.',box=>{
      for (const [i,entry] of entries.entries()) {
        const block=node('details','o-receipt');
        block.open=!i;
        block.append(node('summary','',entry.time+' · '+entry.picks.length+'경기 · '+entry.amount+' 원'));
        summary(block,entry);
        box.append(block);
      }
    });
  }
  return { update:sync, review, betHistory, snapshot, restore };
})();
syncSlip();
