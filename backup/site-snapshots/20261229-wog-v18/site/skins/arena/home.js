'use strict';

(() => {
  const { $, icon, services, previous, notify, save } = arenaUI;
  const { sports, fixtures, leagues } = overseasSchedule;
  const { mark, sportIcon, fixtureName, onDate, dayName, roundKey, normalize, matchQuery, savedStars,
    dateLabel, teams, markets, readPick, price, syncPrices } = arenaFixtures;
  const providers = arenaProviders;
  const content=document.querySelector('.home-content');
  const search=$('find'), shortcuts=$('shortcuts');
  const sportsUrl='sports-overseas.html';
  const { matchUrl }=arenaFixtures;
  const slip=createArenaSlip({ $, icon, mark, readPick, notify, sync:syncPrices, reveal(id) {
    const pick=readPick(id);
    if (pick) location.href=matchUrl(pick.game)+'&pick='+encodeURIComponent(id);
  }});
  let favorites=savedStars(), bookmarks=providers.savedStars();
  let starred=!!previous?.starred;
  search.value=previous?.query || '';

  // Keep the opening row mixed, with a real fixture and the same price IDs as the sportsbook.
  const sportTabs=['all','soccer','basketball','baseball','volleyball','ice-hockey'];
  let sport=sportTabs.includes(previous?.sport) ? previous.sport : 'all';
  const offsets={sports:0,casino:0,slots:0};
  const highlightLeagues=['premier-league','nba','mlb','kbo','v-league-men','nhl',
    'la-liga','kbl','k-league-1','v-league-women','bundesliga','serie-a'];
  const highlights=highlightLeagues.map(id=>leagues.find(l=>l.id===id)?.games[0]).filter(Boolean);
  const rows={sports:highlights};
  const sizes={};
  for (const key of ['casino','slots']) {
    const first=key==='casino' ? ['evolution','pragmatic-live','microgaming-live','tg-speed','dreamgame']
      : ['pragmatic-play','lgd-gaming','nolimit-city','pg-soft','fast-spin'];
    const list=providers.catalog.filter(p=>p.lobby===key);
    rows[key]=[...first.map(id=>providers.byId.get(id)),...list.filter(p=>!first.includes(p.id))];
    if (content) $(key+'-count').textContent=list.length;
  }
  if (content) {
    const { stopVideo }=providers.attachMedia(content);
    function chooseSport(id) {
      sport=id;
      rows.sports=id==='all' ? highlights : fixtures.filter(f=>f.league.sport===id).sort((a,b)=>a.start-b.start);
      offsets.sports=0;
      $('sports-count').textContent=id==='all' ? fixtures.length : rows.sports.length;
      $('sports-count').title=id==='all' ? '전체 경기 수' : sports[id]+' 경기 수';
      const link=$('sports-cards').closest('section').querySelector('.all-link');
      link.href=sportsUrl+(id==='all' ? '?view=all' : '?sport='+id);
      link.setAttribute('aria-label',(sports[id] || '스포츠')+' 전체보기');
      for (const tab of $('home-sports').children) tab.setAttribute('aria-pressed',tab.dataset.sport===id);
    }
    function matchCard(f) {
      const league=f.league;
      const offers=markets(f);
      const name=fixtureName(f);
      const team=t=>`<span class="home-team">${mark(t.image)}<strong>${t.name}</strong></span>`;
      const options=offers[0].rows[0].options;
      const labels=options.length===3 ? ['홈','무','원정'] : ['홈','원정'];
      const odds=options.map((_,i)=>price(slip.picks,f,0,0,i,labels[i])).join('');
      const art=league.sport==='ice-hockey' ? 'hockey' : league.sport;
      return `<article class="match-card" data-game="${f.id}">
        <a class="match-link" href="${matchUrl(f)}" aria-label="${name} 상세 배당 ${offers.length}개 보기">
          <img class="match-scene" alt="" src="../../assets/graphite-sports/${art}.webp">
          <span class="match-league">${mark(league.mark)}${league.title}</span>
          <span class="more-odds">+${offers.length}${icon('next')}</span>
          <span class="match-teams">${team(f.home)}
            <time datetime="${onDate(f)}T${f.stamp.slice(-5)}:00+09:00">
              ${dayName(onDate(f))}<b>${f.stamp.slice(-5)}</b><small>경기 전</small>
            </time>${team(f.away)}</span>
        </a>
        <button class="square match-star" aria-pressed="${favorites.has(roundKey(f))}" aria-label="${name} 관심 경기" data-star="${f.id}">${icon('star')}</button>
        <div class="prices" role="group" aria-label="${name} ${offers[0].title}">${odds}</div>
      </article>`;
    }
    function renderRow(key) {
      const list=rows[key], holder=$(key+'-cards');
      const count=sizes[key]=Number(getComputedStyle(holder).getPropertyValue('--columns'));
      const start=offsets[key]=Math.max(0,Math.min(offsets[key],list.length-count));
      if (key!=='sports') stopVideo();
      holder.innerHTML=list.slice(start,start+count).map(item=>
        key==='sports' ? matchCard(item) : providers.card(item,bookmarks)).join('');
    }
    $('home-sports').innerHTML=sportTabs.map(id=>
      `<button data-sport="${id}">${sportIcon(id)}${sports[id] || '주요 경기'}</button>`).join('');
    chooseSport(sport);
    for (const key of Object.keys(rows)) {
      const offset=previous?.offsets?.[key];
      if (Number.isInteger(offset)) offsets[key]=offset;
      renderRow(key);
    }
    new ResizeObserver(()=>{
      for (const key of Object.keys(rows)) {
        if (Number(getComputedStyle($(key+'-cards')).getPropertyValue('--columns'))!==sizes[key]) renderRow(key);
      }
    }).observe(content);

    content.addEventListener('click',event=>{
      const button=event.target.closest('button');
      if (!button) return;
      const { sport:id, step, price:pick }=button.dataset;
      if (id && id!==sport) {
        chooseSport(id);
        renderRow('sports');
      } else if (step) {
        const key=button.getAttribute('aria-controls').split('-')[0];
        const count=sizes[key], last=rows[key].length-count, current=offsets[key];
        if (step==='1') offsets[key]=current===last ? 0 : Math.min(last,current+count);
        else offsets[key]=current===0 ? last : Math.floor((current-1)/count)*count;
        renderRow(key);
      } else if (pick) {
        slip.toggle(pick);
        const f=readPick(pick).game;
        if (slip.picks.has(f.id)) updateRecent(f);
      }
    });
  }

  function updateRecent(f) {
    const games=arenaFixtures.rememberGame(f);
    if (f) $('recent').scrollTop=0;
    $('recent').innerHTML=games.map(item=>
      `<a class="recent-row" href="${matchUrl(item)}" title="${fixtureName(item)} 경기 보기">${dateLabel(item)}${teams(item)}${icon('next')}</a>`).join('');
  }

  // The directory stays in its own rail, so searching never replaces the three shelves.
  const topLeagues=['premier-league','nba','kbo','mlb','la-liga'].map(id=>leagues.find(l=>l.id===id));
  const quickTeams=f=>`<div class="short-match">
    <a href="${matchUrl(f)}"><time>${f.stamp.slice(5,10).replace('-','.')}<b>${f.stamp.slice(-5)}</b></time>${teams(f)}</a>
    <button class="square match-star" aria-label="${fixtureName(f)} 관심 경기" aria-pressed="${favorites.has(roundKey(f))}" data-star="${f.id}">${icon('star')}</button></div>`;
  const quickLeague=l=>`<a class="short-link league-link" href="${sportsUrl}?league=${l.id}">
    ${mark(l.mark)}${l.title}<span>${l.games.length}</span>${icon('next')}</a>`;
  const quickProvider=p=>`<div class="short-provider">
    <a class="short-link" href="${providers.url(p)}" data-provider="${p.id}">${providers.image(p.logo,'mini-mark')}${p.name}</a>
    ${providers.starButton(p,bookmarks)}</div>`;
  const group=(title,html,key)=>html ?
    `<details data-group="${key}" open><summary>${title}${icon('down')}</summary>${html}</details>` : '';

  function directory(reset=false) {
    const term=search.value.trim(), q=normalize(term);
    const previousY=shortcuts.scrollTop;
    const closed=reset ? [] : [...shortcuts.querySelectorAll('details:not([open])')].map(el=>el.dataset.group);
    $('favorite').setAttribute('aria-pressed',starred);
    $('star-count').textContent=favorites.size+bookmarks.size;
    const overview=!q && !starred;
    shortcuts.classList.toggle('overview',overview);
    let html='';
    if (overview) html=group('스포츠 리그',topLeagues.map(quickLeague).join(''),'leagues');
    else {
      const words=term.split(/\s+/).map(normalize);
      const accepts=matchQuery(term);
      const source=starred ? fixtures.concat(domesticSchedule.fixtures) : fixtures;
      const games=source.filter(f=>(!starred || favorites.has(roundKey(f))) && accepts(f));
      if (!starred) {
        const found=leagues.filter(l=>{
          const title=normalize([l.title,l.place,l.id,l.keywords,sports[l.sport],l.sport].join('|'));
          return words.every(word=>title.includes(word)) && l.games.some(accepts);
        });
        html=group('스포츠 리그',found.slice(0,4).map(quickLeague).join(''),'leagues');
      }
      const more=!starred && games.length>1
        ? `<a class="other-results" href="${sportsUrl}?q=${encodeURIComponent(term)}">경기 ${games.length}건 전체보기${icon('next')}</a>` : '';
      html+=group(starred?'관심 경기':'경기',games.slice(0,starred ? games.length : 5).map(quickTeams).join('')+more,'games');
    }
    for (const lobby of ['casino','slots']) {
      const all=rows[lobby].filter(p=>(!starred || bookmarks.has(p.id)) && providers.matches(p,providers.clean(term)));
      const shown=overview ? all.slice(0,topLeagues.length) : all;
      html+=group(services[lobby][0]+' 제공사',shown.map(quickProvider).join(''),lobby);
    }
    if (!html) {
      const message=term ? '검색 결과가 없습니다' : '등록한 즐겨찾기가 없습니다';
      html=`<div class="empty">${icon(term?'search':'star')}<b>${message}</b>
        <button data-reset>바로가기 보기</button></div>`;
    }
    shortcuts.innerHTML=html;
    for (const el of shortcuts.querySelectorAll('details')) if (closed.includes(el.dataset.group)) el.open=false;
    shortcuts.scrollTop=reset ? 0 : previousY;
  }
  function syncFavorites() {
    for (const el of document.querySelectorAll('[data-star]')) {
      el.setAttribute('aria-pressed',favorites.has(roundKey(arenaFixtures.byId.get(el.dataset.star))));
    }
    for (const el of document.querySelectorAll('[data-save]')) el.setAttribute('aria-pressed',bookmarks.has(el.dataset.save));
    if (starred) {
      const active=shortcuts.contains(document.activeElement);
      const items=[...shortcuts.querySelectorAll('button')];
      const index=items.indexOf(document.activeElement);
      directory();
      if (active) {
        const buttons=shortcuts.querySelectorAll('button');
        (buttons[Math.max(0,Math.min(index,buttons.length-1))] || $('favorite')).focus({preventScroll:true});
      }
    } else $('star-count').textContent=favorites.size+bookmarks.size;
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if (!button) return;
    const { star, save:id }=button.dataset;
    if (star) {
      const key=roundKey(arenaFixtures.byId.get(star));
      if (favorites.has(key)) favorites.delete(key); else favorites.add(key);
      save('stars',[...favorites],true);
      syncFavorites();
    } else if (id) {
      bookmarks=providers.updateStars(id,bookmarks);
      syncFavorites();
    } else if (button.hasAttribute('data-reset')) {
      starred=false;
      search.value='';
      directory(true);
      search.focus();
    }
  });
  $('favorite').onclick=()=>{
    starred=!starred;
    directory(true);
  };
  search.oninput=()=>directory(true);
  search.onkeydown=e=>{
    if (e.key!=='Enter' || e.isComposing || !search.value.trim()) return;
    const link=shortcuts.querySelector('.other-results') || shortcuts.querySelector('a');
    link?.click();
  };
  function refreshStars() {
    favorites=savedStars();
    bookmarks=providers.savedStars();
    syncFavorites();
  }
  providers.onStarsChange(refreshStars);
  window.addEventListener('storage',e=>{ if (!e.key || e.key==='wog-arena-stars') refreshStars(); });
  window.addEventListener('pagehide',()=>save('view-'+arenaUI.page,{
    offsets, sport, starred, query:search.value, scroll:shortcuts.scrollTop,
    closed:[...shortcuts.querySelectorAll('details:not([open])')].map(el=>el.dataset.group)
  }));
  window.addEventListener('pageshow',e=>{
    if (!e.persisted) return;
    refreshStars();
    updateRecent();
  });
  updateRecent();
  directory();
  for (const el of shortcuts.querySelectorAll('details')) if (previous?.closed?.includes(el.dataset.group)) el.open=false;
  shortcuts.scrollTop=previous?.scroll || 0;
})();
