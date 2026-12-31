'use strict';
// The featured games share the in-play feed. Stakes and selections stay in app.js.
function setupGraphiteHome() {
  const fixtures = [
    {
      group: 'inplay', sport: '축구', league: '잉글랜드 프리미어리그', id: 'premier-league', time: '67′',
      home: ['맨시티', 'manchester-city'], away: ['리버풀', 'liverpool'], score: [2, 1],
      win: [1.48, 4.20, 5.60], spread: [-1.5, 2.04, 1.77], total: [3.5, 1.89, 1.95],
      oddsState: { 홈: 'up', 원정: 'down' }
    },
    {
      group: 'inplay', sport: '야구', league: 'MLB 정규시즌', id: 'mlb', time: '3회초',
      home: ['LA 다저스', 'los-angeles-dodgers'], away: ['뉴욕 양키스', 'new-york-yankees'], score: [0, 0],
      win: [1.80, 2.00], spread: [-1.5, 2.15, 1.75], total: [8.5, 1.88, 1.96]
    },
    {
      group: 'inplay', sport: '농구', league: 'NBA 정규시즌', id: 'nba', time: '4Q 06:24',
      home: ['LA 레이커스', 'los-angeles-lakers'], away: ['보스턴 셀틱스', 'boston-celtics'], score: [78, 82],
      win: [2.40, 1.58], spread: [4.5, 1.92, 1.88], total: [213.5, 1.90, 1.90],
      oddsState: { 홈: 'down', 원정: 'up' }
    },
    {
      group: 'closing', sport: '야구', league: 'KBO 리그', id: 'kbo', time: '18:30',
      home: ['삼성 라이온즈', 'samsung-lions'], away: ['키움 히어로즈', 'kiwoom-heroes'],
      win: [1.72, 2.38], spread: [-1.5, 1.83, 1.97], total: [9.5, 1.88, 1.95],
      oddsState: { '언더 9.5': 'up', '오버 9.5': 'down' }
    },
    {
      group: 'closing', sport: '축구', league: 'K리그 1', id: 'k-league-1', time: '19:00',
      home: ['울산 HD', 'ulsan-hd'], away: ['전북 현대', 'jeonbuk-hyundai-motors'],
      win: [2.05, 3.32, 3.45], spread: [-0.5, 1.96, 1.84], total: [2.5, 1.90, 1.90]
    },
    {
      group: 'closing', sport: '농구', league: 'KBL 정규시즌', id: 'kbl', time: '19:30',
      home: ['서울 SK', 'seoul-sk-knights'], away: ['안양 정관장', 'anyang-jung-kwan-jang'],
      win: [2.30, 1.62], spread: [5.5, 1.86, 1.94], total: [145.5, 2.02, 1.78]
    },
    {
      group: 'popular', sport: '축구', league: '스페인 라리가', id: 'la-liga', time: '22:15',
      home: ['레알 마드리드', 'real-madrid'], away: ['바르셀로나', 'barcelona'],
      win: [2.14, 3.70, 2.92], spread: [-0.5, 2.14, 1.71], total: [3.5, 1.75, 2.05]
    },
    {
      group: 'popular', sport: '축구', league: '독일 분데스리가', id: 'bundesliga', time: '23:30',
      home: ['바이에른 뮌헨', 'bayern-munich'], away: ['도르트문트', 'borussia-dortmund'],
      win: [1.62, 4.10, 4.70], spread: [-1.5, 2.25, 1.64], total: [3.5, 1.93, 1.87]
    },
    {
      group: 'popular', sport: '농구', league: 'NBA 정규시즌', id: 'nba', time: '내일 09:00',
      home: ['골든스테이트', 'golden-state-warriors'], away: ['밀워키 벅스', 'milwaukee-bucks'],
      win: [1.94, 1.88], spread: [1.5, 1.87, 1.93], total: [224.5, 1.91, 1.89]
    }
  ];

  const offer = document.querySelector('.offer');
  const featuredLeagues = { 'premier-league': 'EPL', mlb: 'MLB', nba: 'NBA' };
  const featuredGames = fixtures.filter(game => game.group === 'inplay' && featuredLeagues[game.id]);
  const offerScores = offer.querySelector('.offer-scores');
  offerScores.innerHTML = featuredGames.map(({ id, time, home, away, score }) => `
    <div class="${id}" title="${home[0]} vs ${away[0]}">
      <small><b>${featuredLeagues[id]}</b> ${time}</small>
      <img class="${home[1]}" src="assets/sports/teams/${home[1]}.png" alt="${home[0]}">
      <strong>${score.join(' : ')}</strong>
      <img class="${away[1]}" src="assets/sports/teams/${away[1]}.png" alt="${away[0]}">
    </div>`).join('');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const slides = all('.offer-slide', offer);
  const dots = all('.carousel-dot', offer);
  const playSlide = offer.querySelector('.toggle');
  const details = [
    featuredGames.map(game => game.league + '  ·  ' + game.time + '\n' +
      game.home[0] + '  ' + game.score.join(' : ') + '  ' + game.away[0]).join('\n\n'),
    '첫 입금 시 특별 보너스를 드립니다.',
    '멤버십 전용 이벤트와 혜택은 고객센터에서 안내해 드립니다.'
  ];
  let currentSlide = 0;
  let playing = true;
  let rotation;
  function scheduleSlide() {
    clearTimeout(rotation);
    if (playing && !document.hidden) rotation = setTimeout(() => {
      // Inert slides cannot retain keyboard focus or receive focus back from a dialog.
      if (!dialog.open && !offer.querySelector('.offer-link:focus-visible')) showEvent(currentSlide + 1);
    }, 6000);
  }
  function showEvent(index, direction = 1) {
    const next = (index + slides.length) % slides.length;
    if (next !== currentSlide) {
      const outgoing = slides[currentSlide];
      const incoming = slides[next];
      for (const slide of slides) slide.getAnimations().forEach(animation => animation.cancel());
      outgoing.inert = true;
      incoming.inert = false;
      dots[currentSlide].removeAttribute('aria-current');
      dots[next].setAttribute('aria-current', 'true');
      currentSlide = next;
      if (motion.matches) {
        const timing = { duration: 560, easing: 'cubic-bezier(.4, 0, .2, 1)' };
        outgoing.animate([
          { transform: 'translateX(0)', visibility: 'visible' },
          { transform: 'translateX(' + direction * 100 + '%)', visibility: 'visible' }
        ], timing);
        incoming.animate([
          { transform: 'translateX(' + direction * -100 + '%)' },
          { transform: 'translateX(0)' }
        ], timing);
      }
    }
    scheduleSlide();
  }
  slides.forEach((slide, index) => {
    slide.querySelector('.offer-link').onclick = () => !index && routes.inplay
      ? goToPage(routes.inplay) : message(slide.querySelector('h1').textContent, details[index]);
    dots[index].onclick = () => showEvent(index, index < currentSlide ? -1 : 1);
  });
  offer.querySelector('.previous').onclick = () => showEvent(currentSlide - 1, -1);
  offer.querySelector('.next').onclick = () => showEvent(currentSlide + 1);
  playSlide.onclick = () => {
    playing = !playing;
    playSlide.setAttribute('aria-label', playing ? '일시 정지' : '자동 재생');
    playSlide.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
    scheduleSlide();
  };
  offer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const direction = event.key === 'ArrowLeft' ? -1 : 1;
    showEvent(currentSlide + direction, direction);
    if (event.target.matches('.carousel-dot')) dots[currentSlide].focus();
    if (event.target.matches('.offer-link')) slides[currentSlide].querySelector('.offer-link').focus({ preventScroll: true });
  });
  document.addEventListener('visibilitychange', scheduleSlide, {signal:viewController.signal});
  offer.addEventListener('focusout', event => {
    if (event.target.matches('.offer-link')) scheduleSlide();
  });
  dialog.addEventListener('close', scheduleSlide, {signal:viewController.signal});
  onViewExit(() => clearTimeout(rotation));
  scheduleSlide();

  if (routes.inplay) {
    document.querySelector('.shortcuts .inplay').href = routes.inplay;
    document.querySelector('#inplay .match-more').href = routes.inplay;
    for (const [kind, href] of [['esports', routes.esports], ['mini', routes.slots]]) {
      const tile = document.querySelector('.shortcuts .' + kind);
      const link = document.createElement('a');
      link.href = href;
      link.className = tile.className;
      link.append(...tile.childNodes);
      if (kind === 'mini') {
        link.querySelector('small').textContent = 'SLOT';
        link.querySelector('span').textContent = '슬롯';
      }
      tile.replaceWith(link);
    }
  }
  for (const shortcut of all('.shortcuts button[data-info]')) {
    shortcut.onclick = () => previewOnly(shortcut.dataset.info);
  }
  for (const heading of all('.g-home .match-heading')) {
    const options = all('[data-view]', heading);
    const more = heading.querySelector('.match-more');
    for (const option of options) {
      option.onclick = () => {
        if (option.dataset.view==='esports' && routes.esports) return goToPage(routes.esports);
        for (const item of options) item.setAttribute('aria-pressed', item === option);
        const view = option.dataset.view;
        more.href = routes[view] || '#';
        more.onclick = view === 'esports' && !routes.esports ? event => {
          event.preventDefault();
          previewOnly('E스포츠');
        } : null;
      };
    }
  }

  const signed = number => (number > 0 ? '+' : '') + number;
  const arrows = { up: ['OddsUp.svg', '상승'], down: ['OddsDown.svg', '하락'] };

  function team([name, key]) {
    return `<div class="team"><img class="${key}" src="assets/sports/teams/${key}.png" alt="">${name}</div>`;
  }

  function market(game, title, labels, prices, line) {
    const cells = labels.map((pick, i) => {
      const change = game.oddsState?.[pick];
      const arrow = change && arrows[change];
      const marker = arrow
        ? `<img class="movement ${change}" src="assets/graphite-home/korea88/${arrow[0]}" alt="${arrow[1]}">`
        : '';
      return `<button type="button" data-pick="${pick}" data-price="${prices[i]}">
        <span>${pick.split(' ')[0]}</span>${marker}<b>${prices[i].toFixed(2)}</b>
      </button>`;
    });
    if (line != null) {
      const basis = title === '핸디캡' ? '홈 핸디캡' : title;
      cells.splice(1, 0, `<div class="market-line"><span>${basis}</span><b>${line}</b></div>`);
    }
    return `<div class="market" role="group" aria-label="${title}">${cells.join('')}</div>`;
  }

  const scorecards=[];
  function bindLiveCard(game,card,rows){
    const f=inplayFeed.indexes.get('live-'+game.id+'-0');
    const header=offerScores.querySelector('.'+game.id);
    const bannerTime=header.querySelector('small').lastChild;
    const caption=card.querySelector('.game-info');
    const badge=caption.querySelector('.live');
    const score=card.querySelector('.score');
    const prices=[];
    card.querySelectorAll('.movement').forEach(img=>img.remove());
    rows.forEach((row,m)=>{
      const basis=row.querySelector('.market-line b');
      for (const [i,button] of all('button',row).entries()){
        const pick=()=>{
          const offer=f.offers[m];
          const line=offer.rows.find(r=>r.main) || offer.rows[0];
          return liveTicket(f,offer,line,line.options[i]);
        };
        bindOdds(button,pick);
        prices.push(()=> {
          const t=pick();
          if (basis) basis.textContent=f.offers[m].rows.find(r=>r.main).line.replace(/^H /,'');
          button.dataset.price=button.querySelector('b').textContent=t.odd.toFixed(2);
          button.dataset.pick=t.detail.choice;
          button.title=t.detail.title+' · '+t.detail.choice+' '+button.dataset.price;
          button.setAttribute('aria-label',button.title);
          button.disabled=f.state.paused || f.state.closed;
          const selected=tickets.some(item=>item.key===t.key);
          button.dataset.picked=String(selected);
          button.setAttribute('aria-pressed',String(selected));
        });
      }
    });
    function paint(changed){
      const s=f.state;
      const time=s.title+(s.clock?' '+s.display:'');
      bannerTime.textContent=' '+time;
      caption.lastChild.textContent=time;
      const status=s.closed?'종료':s.paused?'확인 중':'LIVE';
      if (changed || badge.textContent!==status){
        badge.textContent=status;
        badge.hidden=s.closed;
        header.querySelector('strong').textContent=s.home+' : '+s.away;
        score.innerHTML=s.home+'<span>:</span>'+s.away;
        prices.forEach(p=>p());
      }
    }
    paint(true);
    scorecards.push(prior=>paint(prior.get(f)!==f.offers));
  }

  for (const game of fixtures) {
    const [line, ...spread] = game.spread;
    const [points, ...totals] = game.total;
    const threeWay = game.win.length === 3;
    const match = game.home[0] + ' vs ' + game.away[0];
    const card = document.createElement('article');
    card.className = 'match ' + game.id;
    card.dataset.sport = game.sport;
    card.setAttribute('aria-label', match);
    card.innerHTML = `
      <div class="scoreboard">
        <div class="game-info">
          <h3><img src="assets/sports/leagues/${game.id}.png" alt=""><span>${game.league}</span></h3>
          ${game.score ? '<span class="live">LIVE</span>' : ''}${game.time}
        </div>
        <div class="versus">
          ${team(game.home)}
          <div class="score">${game.score ? game.score.join('<span>:</span>') : '<img src="assets/graphite-home/korea88/VS.png" alt="VS">'}</div>
          ${team(game.away)}
        </div>
      </div>
      <div class="markets">
        ${market(game, threeWay ? '승무패' : '승패', threeWay ? ['홈', '무승부', '원정'] : ['홈', '원정'], game.win)}
        ${market(game, '핸디캡', ['홈 ' + signed(line), '원정 ' + signed(-line)], spread, signed(line))}
        ${market(game, '언더/오버', ['언더 ' + points, '오버 ' + points], totals, points)}
      </div>`;
    document.querySelector('#' + game.group + ' .matches').append(card);
    const rows = all('.market', card);
    control(card.querySelector('.scoreboard'), () => {
      if (game.group==='inplay' && routes.inplay) return goToPage(routes.inplay+'&match=live-'+game.id+'-0');
      const lines = rows.map(row => row.getAttribute('aria-label') + '   ' +
        all('button', row).map(b => b.dataset.pick + ' ' + b.querySelector('b').textContent).join('   /   '));
      message(match, [game.league + '   ' + game.time, ...lines].join('\n'));
    }, match + ' 경기 상세');
    if (game.group==='inplay' && routes.inplay){
      bindLiveCard(game,card,rows);
      continue;
    }
    for (const row of rows) {
      const group = ['graphite-home', game.group, game.id, row.getAttribute('aria-label')].join('|');
      for (const button of all('button', row)) {
        const { pick, price } = button.dataset;
        const key = group + '|' + pick;
        bindOdds(button, () => ({ match, label: pick, odd: Number(price), key, group }));
        button.setAttribute('aria-label', pick + ' ' + Number(price).toFixed(2));
      }
    }
  }
  syncSlip();
  if (scorecards.length) watchLive(inplayFeed,prior=>{
    liveReprice();
    for (const paint of scorecards) paint(prior);
  });

  if (dowonSkin) return; // The ink paintings reveal their clips on hover or focus.
  const galleryVideos = document.querySelectorAll('.provider video');
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && motion.matches) target.play().catch(() => {});
      else target.pause();
    }
  });
  galleryVideos.forEach(video => observer.observe(video));
  onViewExit(() => {
    observer.disconnect();
    motion.onchange = null;
    galleryVideos.forEach(video => video.pause());
  });
  motion.onchange = () => {
    observer.disconnect();
    galleryVideos.forEach(video => observer.observe(video));
  };
}
if (!primarySkin) setupGraphiteHome();
