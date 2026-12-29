'use strict';

// Home and both sports pages resolve a fixture, a selection and a favorite against the same round.
const arenaFixtures = (() => {
  const { sports, countries, fixtures, leagues } = overseasSchedule;
  const mark = path => `<img alt="" data-mark="${path}" src="../../assets/sports/${path}.png" draggable="false">`;
  const allFixtures = fixtures.concat(domesticSchedule.fixtures);
  const byId = new Map(allFixtures.map(f=>[f.id,f]));
  const matchUrl = f => f.domestic
    ? 'sports-domestic.html?league='+encodeURIComponent(f.league.title)+'&match='+encodeURIComponent(f.source)
    : 'sports-overseas.html?match='+encodeURIComponent(f.id);
  const mainSports = ['soccer','basketball','baseball','volleyball','ice-hockey'];
  const sportIcon = id => `<img alt="" src="../clear/balls/${id}.webp" draggable="false">`;
  const fixtureName = f => f.home.name+' vs '+f.away.name;
  const onDate = f => f.stamp.slice(0,10);
  const shortDate = d => d.slice(5).replace('-','.');
  const dayName = d => shortDate(d)+' ('+'일월화수목금토'[new Date(d+'T00:00:00Z').getUTCDay()]+')';
  const roundKey = f => f.id+'@'+f.stamp;
  const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\s._\-·/]/g,'');
  const aliases = {
    'manchester-city':'맨시티 Man City','manchester-united':'맨유 Man Utd','paris-saint-germain':'PSG 파리생제르망',
    arsenal:'아스날',barcelona:'바르사 바르샤','atletico-madrid':'AT마드리드',internazionale:'인테르',
    'tottenham-hotspur':'스퍼스 토트넘 핫스퍼','los-angeles-dodgers':'엘에이 다저스 LAD',
    'new-york-yankees':'NYY','los-angeles-lakers':'LAL 엘에이 레이커스','golden-state-warriors':'GSW 골스',
    'oklahoma-city-thunder':'OKC 오클라호마시티 썬더'
  };
  const clubs = new Map();
  const terms = new Map(allFixtures.map(f=>{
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
    const league=scope.find(l=>normalize(l.id)===q || normalize(l.title)===q ||
      /^[a-z0-9]+$/.test(q) && l.keywords.toLowerCase().split(' ').includes(q));
    if (league) return f=>f.league.id===league.id;
    // Do not match '레알 마드리드' by taking '레알' and '마드리드' from two different clubs.
    const club=clubs.get(q);
    if (club) return f=>f.home.key===club || f.away.key===club;
    const words=term.split(/\s+/).map(normalize);
    return f=>words.every(word=>terms.get(f).includes(word));
  }
  const rounds = new Map(allFixtures.map(f=>[roundKey(f),f]));
  const savedGames = (name, local=false) => {
    const keys=arenaUI.load(name,[],local);
    return Array.isArray(keys) ? keys.filter(key=>rounds.has(key)) : [];
  };
  const savedStars = () => new Set(savedGames('stars',true));
  const starCount = (keys,domestic=false) => [...keys].filter(key=>!!rounds.get(key)?.domestic===domestic).length;
  const recentGames = () => savedGames('recent').map(key=>rounds.get(key));
  function rememberGame(f) {
    const games=recentGames();
    if (!f || f===games[0]) return games;
    const next=[f,...games.filter(g=>g!==f)].slice(0,8);
    arenaUI.save('recent',next.map(roundKey));
    return next;
  }
  const dateLabel = f => `<time datetime="${onDate(f)}T${f.stamp.slice(-5)}:00+09:00">${shortDate(onDate(f))}<strong>${f.stamp.slice(-5)}</strong></time>`;
  function teams(f,includeLeague=false) {
    return `<span class="teams">${includeLeague?'<small>'+f.league.title+'</small>':''}${[f.home,f.away].map(t=>
      `<span class="${t.name.length>9?'long':''}">${mark(t.image)}${t.name}</span>`).join('')}</span>`;
  }

  // The full 30-sport feed has over 200,000 selections. Only create price rows in view.
  const priceCache = new Map();
  function markets(f) {
    if (!priceCache.has(f)) {
      if (priceCache.size >= 48) priceCache.delete(priceCache.keys().next().value);
      priceCache.set(f,f.domestic ? domesticSchedule.markets(f) : overseasMarkets(f));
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
    return `<button class="odd" title="${caption}" aria-label="${caption}" data-price="${id}" aria-pressed="${picks.get(f.id)?.id===id}">${text?'<span>'+text+'</span>':''}<b>${opt.odd.toFixed(2)}</b></button>`;
  }
  function syncPrices(picks) {
    for (const el of document.querySelectorAll('.odd')) {
      const active = picks.get(el.dataset.price.split(':')[0])?.id===el.dataset.price;
      if (el.getAttribute('aria-pressed')!==String(active)) el.setAttribute('aria-pressed',active);
    }
  }
  return { mark, byId, matchUrl, mainSports, sportIcon, starCount, rememberGame, fixtureName, onDate, dayName, roundKey, normalize, matchQuery,
    savedStars, recentGames, dateLabel, teams, markets, readPick, price, syncPrices };
})();
