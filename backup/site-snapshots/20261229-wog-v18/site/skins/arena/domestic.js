'use strict';

(() => {
  const { $, icon, save, notify, previous }=arenaUI;
  const { sports }=overseasSchedule;
  const { fixtures, leagues, popular }=domesticSchedule;
  const { mark, mainSports, sportIcon, fixtureName, roundKey, savedStars, starCount, matchQuery,
    readPick, markets, price, syncPrices, matchUrl, teams, dateLabel, rememberGame }=arenaFixtures;
  const list=$('domestic-games'), directory=document.querySelector('.directory'), search=$('find');
  const params=new URLSearchParams(location.search);
  const findMatch=id=>fixtures.find(f=>f.source===id || f.id===id);
  const findLeague=id=>leagues.find(l=>l.id===id || l.title===id);
  let clubMatch=findMatch(previous?.single || params.get('match'));
  let league=clubMatch?.league || findLeague(previous?.league || params.get('league'));
  const requested=previous?.sport || params.get('sport');
  let sport=league?.sport || mainSports.find(id=>[id,sports[id]].includes(requested)) || 'all';
  let favorites=savedStars(), onlyStars=previous?.onlyStars ?? params.get('favorites')==='1';
  let current=findMatch(previous?.match) || clubMatch;
  search.value=previous?.term ?? params.get('q') ?? '';
  const slip=createArenaSlip({ $, icon, mark, readPick, reveal, notify, sync:syncPrices });

  // The left tree opens in two stages. Only the leaf changes the list of matches.
  const ids=['all',...mainSports];
  $('categories').innerHTML=ids.map(id=>`<button data-sport="${id}">${sportIcon(id)}${sports[id]||'전체'}<span></span></button>`).join('');
  function branches(id) {
    const places=new Map();
    for (const l of leagues.filter(l=>l.sport===id)) {
      if (!places.has(l.place)) places.set(l.place,[]);
      places.get(l.place).push(l);
    }
    return [...places].map(([place,items])=>{
      const first=items[0], country='place-'+first.id;
      const flags=id==='ice-hockey'?['us','ca']:first.flag?[first.flag]:[];
      const flag=flags.length?flags.map(key=>mark('flags/square/'+key)).join(''):mark(first.mark);
      return `<button class="nav-line country" aria-expanded="false" aria-controls="${country}">
        <i>${flag}</i>${place}<span>${items.reduce((sum,l)=>sum+l.games.length,0)}</span>${icon('next')}</button>
        <div id="${country}" hidden>${items.map(l=>`<a href="sports-domestic.html?league=${encodeURIComponent(l.title)}" class="nav-line leaf" data-league="${l.id}">
          ${mark(l.mark)}${l.title}<span>${l.games.length}</span></a>`).join('')}</div>`;
    }).join('');
  }
  $('sports').innerHTML=ids.map(id=>{
    const all=id==='all', count=all?fixtures.length:fixtures.filter(f=>f.league.sport===id).length;
    return `<button class="nav-line" data-sport="${id}" ${all?'':`aria-controls="places-${id}" aria-expanded="false"`}>
        ${sportIcon(id)}${sports[id]||'전체 종목'}<span>${count}</span>${all?'':icon('next')}</button>
      ${all?'':`<div id="places-${id}" class="branches" hidden>${branches(id)}</div>`}`;
  }).join('');
  $('popular').innerHTML=popular.map(f=>`<a href="${matchUrl(f)}" data-popular="${f.id}" title="${fixtureName(f)}">
    ${dateLabel(f)}<span class="popular-pair"><small>${mark(f.league.mark)}${f.league.title}</small>${teams(f)}</span></a>`).join('');
  function expand(btn,on) {
    btn.setAttribute('aria-expanded',on);
    $(btn.getAttribute('aria-controls')).hidden=!on;
  }
  function openLeague(l) {
    const leaf=$('sports').querySelector('[data-league="'+l.id+'"]');
    expand(leaf.closest('.branches').previousElementSibling,true);
    expand(leaf.parentElement.previousElementSibling,true);
  }
  $('popular-toggle').onclick=e=>expand(e.currentTarget,$('popular').hidden);
  if (previous?.expanded) {
    for (const btn of directory.querySelectorAll('[aria-controls]')) expand(btn,previous.expanded.includes(btn.getAttribute('aria-controls')));
  } else if (league) openLeague(league);

  function marketRow(f,m,index) {
    const {line,options}=m.rows[0];
    if (!options.length) return '<div class="unavailable">핸디캡 배당 미제공</div>';
    const cells=options.map((_,i)=>price(slip.picks,f,index,0,i));
    if (line) {
      const title=m.title.replace(/(\(.*\))$/,' <small>$1</small>');
      cells.splice(1,0,`<span class="reference"><span>${title}</span><b>${line}</b></span>`);
    }
    return `<div class="dom-row" role="group" aria-label="${m.title}">${cells.join('')}</div>`;
  }
  function card(f) {
    const l=f.league, name=fixtureName(f);
    const art=l.sport==='ice-hockey'?'hockey':l.sport;
    const team=t=>`<div>${mark(t.image)}<b>${t.name}</b></div>`;
    const offers=markets(f);
    return `<article data-game="${f.id}" data-node-id="${f.source}" aria-label="${name}" class="dom-card">
      <div class="dom-stage" style="background-image:url('../../assets/graphite-sports/${art}.webp')">
        <div class="dom-meta"><h2>${mark(l.mark)}${l.place} · ${l.title}</h2>
          <time datetime="${f.stamp.replace(' ','T')}:00+09:00">${f.stamp.slice(0,10)} <b>${f.stamp.slice(-5)}</b></time>
          <button class="star" aria-label="${name} 관심 경기" aria-pressed="${favorites.has(roundKey(f))}">${icon('star')}</button>
        </div>
        <div class="dom-teams">${team(f.home)}<img alt="VS" src="../../assets/graphite-home/korea88/VS.png">${team(f.away)}</div>
      </div>
      <div class="dom-odds">${offers.length ? offers.map((m,index)=>marketRow(f,m,index)).join('') :
        '<div class="unavailable"><b>배당 미제공</b><span>승패(연장) · 핸디캡(연장) · 오버언더(연장)</span></div>'}</div>
    </article>`;
  }

  function recent(f) {
    const games=rememberGame(f);
    if (f) {
      current=f;
      $('recent').scrollTop=0;
    }
    $('recent').innerHTML=games.map(g=>`<a class="recent-row" href="${matchUrl(g)}" title="${g.domestic?'국내형':'해외형'} · ${fixtureName(g)}">
      ${dateLabel(g)}${teams(g)}${icon('next')}</a>`).join('');
  }
  function syncRoute() {
    const query=new URLSearchParams();
    if (league) query.set('league',league.title);
    else if (sport!=='all') query.set('sport',sports[sport]);
    if (clubMatch) query.set('match',clubMatch.source);
    if (search.value.trim()) query.set('q',search.value.trim());
    const path='sports-domestic.html'+(query.size?'?'+query:'');
    $('original').href='../../'+path;
    if (onlyStars) query.set('favorites','1');
    const target=location.pathname+(query.size?'?'+query:'');
    if (location.pathname+location.search!==target) history.replaceState(null,'',target);
  }
  function render(preserve=false) {
    const accepts=matchQuery(search.value.trim(),leagues);
    const pool=fixtures.filter(f=>(!onlyStars||favorites.has(roundKey(f))) && accepts(f));
    const visible=pool.filter(f=>(sport==='all'||sport===f.league.sport) && (!league||league===f.league) && (!clubMatch||clubMatch===f));
    const stars=starCount(favorites,true);
    $('favorite').setAttribute('aria-pressed',onlyStars);
    $('star-count').textContent=stars;
    $('reset').hidden=!search.value && !onlyStars && sport==='all';
    for (const tab of $('categories').children) {
      const id=tab.dataset.sport;
      tab.setAttribute('aria-pressed',id===sport);
      tab.querySelector('span').textContent=id==='all'?pool.length:pool.filter(f=>f.league.sport===id).length;
    }
    for (const btn of $('sports').querySelectorAll('[data-sport]')) btn.setAttribute('aria-pressed',btn.dataset.sport===sport);
    for (const leaf of $('sports').querySelectorAll('[data-league]')) {
      if (league?.id===leaf.dataset.league) leaf.setAttribute('aria-current','true');
      else leaf.removeAttribute('aria-current');
    }
    for (const el of $('popular').children) {
      if (clubMatch?.id===el.dataset.popular) el.setAttribute('aria-current','true');
      else el.removeAttribute('aria-current');
    }
    const scope=[onlyStars?'관심 경기':'',league?.title,clubMatch?'선택 경기':'',
      search.value.trim()?'“'+search.value.trim()+'” 검색 결과':''].filter(Boolean).join(' · ');
    $('selection-scope').hidden=!scope || !visible.length;
    $('scope-title').textContent=scope;
    $('result-count').textContent=visible.length+'경기';
    const top=preserve?list.scrollTop:0;
    const emptyStars=onlyStars && !stars;
    list.innerHTML=visible.map(card).join('') || `<div class="empty">${icon(emptyStars?'star':'search')}
      <b>${emptyStars?'아직 관심 경기가 없습니다':'조건에 맞는 경기가 없습니다'}</b>
      ${emptyStars?'<span>경기 옆 별을 눌러 관심 경기에 추가하세요.</span>':''}
      <button data-reset-list>전체 경기 보기</button></div>`;
    list.scrollTop=top;
    if (!visible.includes(current)) current=visible[0];
    syncRoute();
  }

  function choose(id='all',l,match) {
    sport=id; league=l; clubMatch=match;
    onlyStars=false;
    search.value='';
    if (l) openLeague(l);
    render();
    if (match) recent(match);
  }
  $('reset').onclick=$('reset-scope').onclick=()=>choose();
  $('categories').onclick=e=>{
    const btn=e.target.closest('button');
    if (!btn) return;
    sport=btn.dataset.sport;
    league=clubMatch=null;
    render();
  };
  $('sports').onclick=e=>{
    const btn=e.target.closest('button,a');
    if (!btn) return;
    if (btn.hasAttribute('aria-controls')) return expand(btn,btn.getAttribute('aria-expanded')!=='true');
    if (btn.dataset.league) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const l=findLeague(btn.dataset.league);
      choose(l.sport,l);
    } else choose();
  };
  $('popular').onclick=e=>{
    const btn=e.target.closest('[data-popular]');
    if (!btn || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const f=findMatch(btn.dataset.popular);
    choose(f.league.sport,f.league,f);
  };
  $('favorite').onclick=()=>{
    onlyStars=!onlyStars;
    sport='all'; league=clubMatch=null; search.value='';
    render();
  };
  search.oninput=()=>{
    sport='all'; league=clubMatch=null;
    render();
  };
  list.onclick=e=>{
    const btn=e.target.closest('button');
    if (!btn) return;
    if (btn.hasAttribute('data-reset-list')) return choose();
    const f=findMatch(btn.closest('[data-game]').dataset.game);
    if (btn.classList.contains('star')) {
      const key=roundKey(f);
      if (favorites.has(key)) favorites.delete(key); else favorites.add(key);
      save('stars',[...favorites],true);
      if (onlyStars) return render(true);
      btn.setAttribute('aria-pressed',favorites.has(key));
      $('star-count').textContent=starCount(favorites,true);
    } else if (btn.dataset.price) {
      recent(f);
      slip.toggle(btn.dataset.price);
    }
  };
  function reveal(id) {
    const pick=readPick(id);
    if (!pick) return;
    const f=pick.game;
    if (!f.domestic) {
      location.href=matchUrl(f)+'&pick='+encodeURIComponent(id);
      return;
    }
    if (!list.querySelector('[data-game="'+f.id+'"]')) choose(f.league.sport,f.league);
    const target=list.querySelector('[data-price="'+id+'"]');
    target.closest('.dom-card').scrollIntoView({block:'nearest'});
    target.focus({preventScroll:true});
    recent(f);
  }
  window.addEventListener('pagehide',()=>save('view-domestic',{
    route:location.search,sport,league:league?.id,single:clubMatch?.id,onlyStars,match:current?.id,term:search.value,
    expanded:[...directory.querySelectorAll('[aria-expanded=true]')].map(el=>el.getAttribute('aria-controls')),
    directory:directory.scrollTop,list:list.scrollTop,recent:$('recent').scrollTop,picks:$('picks').scrollTop
  }));
  function syncFavorites() {
    favorites=savedStars();
    render(true);
  }
  window.addEventListener('storage',e=>{ if (!e.key || e.key==='wog-arena-stars') syncFavorites(); });
  window.addEventListener('pageshow',e=>{
    if (e.persisted) { syncFavorites(); recent(); }
  });
  render();
  recent(previous ? null : clubMatch);
  if (previous) {
    list.scrollTop=previous.list||0;
    directory.scrollTop=previous.directory||0;
    $('recent').scrollTop=previous.recent||0;
    $('picks').scrollTop=previous.picks||0;
  } else if (clubMatch && slip.picks.get(clubMatch.id)?.id===params.get('pick')) reveal(params.get('pick'));
})();
