// The same loading treatment covers the changing center on entry and on soft navigation.
const centerSelector = '[data-name=app-body] > :is(main.g-home,[data-name$=" · 메인 패널"],[data-name="SCROLL · center-content"],[data-name$=" 콘텐츠"])';
// Keep the initial, unbound markup too. Returning to this entry should not
// need a second HTML request or clone an already initialized list of fixtures.
const entryCenter = document.documentElement.dataset.hybrid === '1' ? {
  title:document.title, html:document.querySelector(centerSelector).outerHTML
} : null;
let finishLoader;
function showPageLoader(page = document.body.dataset.page, query = new URLSearchParams(location.search), pending = false) {
  const section = query.get('section');
  const messages = {
    home:'메인 화면을 준비하고 있습니다',
    domestic:'국내형 스포츠를 준비하고 있습니다',
    european:'해외형 스포츠를 준비하고 있습니다',
    esports:'E스포츠 경기를 불러오고 있습니다',
    inplay:'실시간 경기 정보를 불러오고 있습니다',
    casino:'카지노 테이블을 준비하고 있습니다',
    slots:'슬롯 게임을 불러오고 있습니다',
    board:'게시글을 불러오고 있습니다',
    notices:'공지사항을 불러오고 있습니다',
    results:'경기 결과를 불러오고 있습니다',
    deposit:'충전 화면을 준비하고 있습니다',
    withdraw:'환전 화면을 준비하고 있습니다',
    inquiry:'고객센터를 준비하고 있습니다',
    payback:'페이백 혜택을 불러오고 있습니다',
    notes:'쪽지함을 불러오고 있습니다',
    'bet-history':'베팅 내역을 불러오고 있습니다'
  };
  let key = page;
  if (page === 'european' && ['esports','inplay'].includes(section)) key = section;
  if (page === 'board') {
    if (['deposit','withdraw','inquiry','payback','notes','bet-history'].includes(section)) key = section;
    else if (query.get('notices') === '1') key = 'notices';
  }

  let content = document.querySelector(centerSelector);
  if (!content) return;
  const loader = document.createElement('div');
  loader.className = 'g-page-loader';
  loader.setAttribute('role','status');
  loader.setAttribute('aria-atomic','true');
  loader.innerHTML = `
    <div class="g-load-dial" aria-hidden="true">
      <i class="g-load-dust"></i>
      <i class="g-load-track"></i>
      <i class="g-load-orbit"></i>
      <i class="g-load-orbit g-load-echo"></i>
      <div class="g-load-coin">
        <img src="assets/image-all-png-a68996f3811300.png" width="185" height="185" fetchpriority="high" alt="">
      </div>
    </div>
    <div class="g-load-brand" aria-hidden="true">WAY OF GLORY</div>
    <div class="g-load-status">${messages[key] || '화면을 준비하고 있습니다'}<span aria-hidden="true"><i></i><i></i><i></i></span></div>`;
  content.parentElement.append(loader);
  content.inert = true;
  content.setAttribute('aria-busy','true');

  // Count the demo interval from the first visible frame, not from script download.
  const mounted = performance.now();
  let observer;
  let fallback = pending ? null : setTimeout(finish, 5000);
  function start(painted) {
    if (!loader.isConnected) return;
    observer?.disconnect();
    const elapsed = performance.now() - Math.max(mounted, painted);
    const hold = Math.max(0, 1550 - elapsed);
    loader.style.animationDelay = hold + 'ms';
    loader.classList.add('g-load-started');
    clearTimeout(fallback);
    fallback = setTimeout(finish, hold + 350);
  }
  if (!pending && window.PerformanceObserver?.supportedEntryTypes?.includes('paint')) {
    observer = new PerformanceObserver(list => start(list.getEntries()[0].startTime));
    observer.observe({type:'paint',buffered:true});
  } else {
    if (!pending) requestAnimationFrame(() => start(mounted));
  }
  function finish() {
    observer?.disconnect();
    clearTimeout(fallback);
    window.removeEventListener('pagehide', finish);
    finishLoader = null;
    loader.remove();
    content.inert = false;
    content.removeAttribute('aria-busy');
  }
  loader.addEventListener('animationend', event => {
    if (event.target === loader) finish();
  });
  finishLoader = finish;
  window.addEventListener('pagehide', finish);
  return next => {
    content = next;
    content.inert = true;
    content.setAttribute('aria-busy','true');
    start(mounted);
  };
}
if (document.documentElement.dataset.hybrid === '1' &&
    performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') showPageLoader();

// Graphite and Clear use the same rails before app.js binds controls.
const graphiteSlip = (() => {
  const find = (name, root = document) => root.querySelector('[data-name="' + name + '"]');
  const text = el => el?.textContent.trim().replace(/\s+/g, ' ') || '';
  const page = document.body.dataset.page;
  // Retry a local image once after a transient load failure if it is still in use.
  const retried = new WeakSet();
  function retryLocalImage(img) {
    const src = img.getAttribute('src');
    if (img.dataset.railFallback && src !== img.dataset.railFallback) {
      img.src = img.dataset.railFallback;
      return;
    }
    if (!src?.startsWith('assets/') || retried.has(img)) return;
    retried.add(img);
    setTimeout(() => {
      if (img.isConnected && !img.naturalWidth && img.getAttribute('src') === src) img.src = src;
    }, 350);
  }
  document.addEventListener('error', e => {
    if (e.target instanceof HTMLImageElement) retryLocalImage(e.target);
  }, true);
  for (const img of document.images) if (img.complete && !img.naturalWidth) retryLocalImage(img);

  const account = find('회원 정보') || find('user-card') || find('계정 바로가기 · 비로그인');
  const slip = find('베팅 슬립') || find('bet-card');
  const rail = account.parentElement;
  const profile = find('bet-head', account);
  const balance = find('balance-row', account);
  const limits = Array.from(slip.querySelectorAll('[data-name="베팅 요약"] p'), text).slice(4);
  const actions = [
    ['충전','lucide-f9b1d94702fe31'], ['환전','lucide1-f7fb01919636dd'],
    ['페이백','lucide2-f723a21d0d6167'], ['쪽지','lucide3-208cd5279eafba'],
    ['베팅내역','lucide5-391b9685657b0c']
  ];
  const presets = ['5,000', '10,000', '50,000', '100,000', '1,000,000'];

  rail.classList.add('g-rail');
  if (page === 'european') rail.parentElement.style.height = 'auto';
  account.className = 'g-account';
  account.dataset.name = '회원 정보';
  account.innerHTML = `
    <div class="g-line g-profile">
      <strong><span>${profile ? 'LV. 0' : 'WOG'}</span><b></b></strong>
      <button data-name="clear">${profile ? '정보수정' : '로그인'}<i></i></button>
    </div>
    <div class="g-balances">
      <div class="g-line" data-name="balance-row">보유머니<strong data-name="value"></strong></div>
      <div class="g-line">보너스 전환<button data-name="convertButton">전환</button></div>
    </div>
    <div data-name="user-actions" class="g-actions">
      ${actions.map(([title, icon]) => `<button data-name="${title}"><img alt="" src="assets/${icon}.svg">${title}</button>`).join('')}
    </div>`;
  account.querySelector('.g-profile b').textContent = profile ? text(find('title',profile)) : '비회원';
  find('value', account).textContent = balance ? text(find('value', balance)).replace(/\s*원$/, ' 원') : '—';

  // Sports layout: keep/delete, folder status, selections, stake, summary and submit.
  // Keep the existing input, session storage and market bindings used by app.js.
  slip.className = 'g-slip';
  slip.dataset.name = '베팅 슬립';
  slip.setAttribute('role','region');
  slip.setAttribute('aria-label','베팅 슬립');
  slip.innerHTML = `
    <div class="g-slip-body">
    <div class="g-line g-slip-title">
      <div><button data-name="슬립 유지 · OFF"><p>OFF</p></button>슬립 유지</div>
      <button data-name="Delete All"><img alt="" src="assets/icon1-7361f8f08c94ea.svg">전체 삭제</button>
    </div>
    <div class="g-line g-fold"><span><span class="g-origin"></span> 폴더선택<span class="o-sim" hidden>모의</span></span><b>0폴더</b></div>
    <div data-name="아직 선택 내역 없음" class="g-picks">
      <div class="g-empty"><img alt="" src="assets/art-cab9e9b6cd98a1.svg">
        <strong>선택된 베팅내역이 없습니다</strong><span>경기를 선택하여 베팅을 시작하세요</span>
      </div>
    </div>
    <div data-name="베팅 금액" class="g-amount">
      <div class="g-line"><h3><span>BET</span>베팅 금액</h3><button data-name="↺ 초기화"><span aria-hidden="true">↺</span> 초기화</button></div>
      <div class="g-field" data-name="Amount input"></div>
      <div class="g-presets">
        ${presets.map(n => `<button data-name="+ ${n}">+ ${n}</button>`).join('')}
        <button data-name="MAX">MAX</button>
      </div>
    </div>
    <div data-name="베팅 요약" class="g-totals">
      <div class="g-line"><p>총 배당</p><p>0.00 배</p></div>
      <div class="g-line"><p>총 당첨금</p><p>0 원</p></div>
    </div>
    </div>
    <button data-name="⌁  베팅하기" class="g-submit">베팅하기</button>`;
  const slipBody = slip.querySelector('.g-slip-body');
  if (limits.length) {
    const details = document.createElement('details');
    const tallWindow = matchMedia('(min-height: 1070px)');
    details.open = tallWindow.matches;
    tallWindow.addEventListener('change', event => { details.open = event.matches; });
    details.innerHTML = '<summary>베팅 한도</summary>';
    for (let i = 0; i < limits.length; i += 2) {
      const row = document.createElement('div');
      row.className = 'g-line';
      for (const value of limits.slice(i, i + 2)) {
        const span = document.createElement('span');
        span.textContent = value;
        row.append(span);
      }
      details.append(row);
    }
    slipBody.append(details);
    details.addEventListener('toggle', () => {
      if (details.open) slipBody.scrollTop = slipBody.scrollHeight;
    });
  }
  const banners = find('우측 배너 · 6장',rail) || document.createElement('div');
  banners.dataset.name = '우측 배너 · 6장';
  banners.className = 'g-banners';
  const notices = [
    ['support','텔레그램 ','고객센터','제휴 파트너 모집'],
    ['notice','텔레그램 ','공지채널','이벤트 진행 및 공지사항 사전 안내'],
    ['domain','WOG','사이트.com','WOG 평생도메인'],
    ['live','실시간 ','무료시청','WOG 전용 실시간 LIVE 중계'],
    ['lineup','실시간 스포츠 ','라인업','실시간 라인업 확인'],
    ['adults','미성년자 ','이용불가','WOG는 성인분들만 이용 가능합니다']
  ];
  banners.innerHTML = notices.map(([art, title, accent, caption]) => `
    <div class="g-banner" data-art="${art}">
      <img src="assets/graphite-rail/${art}.webp" alt="" loading="lazy" decoding="async" fetchpriority="low">
      <strong>${title}<em>${accent}</em></strong>
      <span>${caption}</span>
    </div>`).join('');
  rail.append(banners);

  for (const item of find('topbar-right').querySelectorAll('[data-name="item"]')) {
    item.replaceChildren(item.querySelector('img'), item.querySelector('p'));
    item.className = 'g-utility';
  }
  const quick = find('퀵 메뉴 바로가기');
  for (const button of quick.querySelectorAll(':scope > [data-name$=" 바로가기"]')) {
    const icon = button.querySelector('img');
    button.replaceChildren(...[icon,button.querySelector('p')].filter(Boolean));
    button.classList.add('g-quick');
  }
  // app.js marks page routes when it inserts the links. These two target a section or filter.
  if (document.documentElement.dataset.hybrid !== '1' && (page === 'home' || page === 'board')) {
    function markShortcut() {
      const link = quick.querySelector(page === 'home' ? 'a[href$="#events"]' : 'a[href$="?notices=1"]');
      const current = page === 'home' ? location.hash === '#events' : new URLSearchParams(location.search).has('notices');
      if (current) link?.setAttribute('aria-current','page');
      else link?.removeAttribute('aria-current');
    }
    document.addEventListener('DOMContentLoaded',markShortcut,{once:true});
    if (page === 'home') window.addEventListener('hashchange',markShortcut);
  }

  // The local domestic sample has 54 fixtures. Each league uses the exact card title.
  const directory = {
    축구: [
      ['잉글랜드', 'gb-eng', ['프리미어리그', 'premier-league', 4]],
      ['스페인', 'es', ['라리가', 'la-liga', 2]],
      ['독일', 'de', ['분데스리가', 'bundesliga', 2]],
      ['이탈리아', 'it', ['세리에 A', 'serie-a', 2]],
      ['프랑스', 'fr', ['리그 1', 'ligue-1', 2]],
      ['대한민국', 'kr', ['K리그1', 'k-league-1', 2]],
      ['미국', 'us', ['MLS', 'mls', 1]],
      ['유럽', '', ['UEFA 챔피언스리그', 'uefa-champions-league', 9]]
    ],
    농구: [
      ['미국', 'us', ['NBA', 'nba', 2]],
      ['대한민국', 'kr', ['KBL', 'kbl', 2]]
    ],
    야구: [
      ['대한민국', 'kr', ['KBO', 'kbo', 5]],
      ['미국', 'us', ['MLB', 'mlb', 2]]
    ],
    배구: [
      ['대한민국', 'kr', ['V리그 남자', 'v-league-men', 1], ['V리그 여자', 'v-league-women', 2]]
    ],
    아이스하키: [
      ['북미', 'us ca', ['NHL', 'nhl', 16]]
    ]
  };
  // These links point to fixed domestic fixtures, not the rolling overseas schedule.
  const popular = [
    ['3566:584', '2026-12-08', '18:30', 'premier-league', '맨체스터 시티', 'manchester-city', '리버풀', 'liverpool'],
    ['3566:656', '2026-12-08', '19:00', 'la-liga', '레알 마드리드', 'real-madrid', 'FC 바르셀로나', 'barcelona'],
    ['3566:690', '2026-12-08', '19:00', 'v-league-men', '대한항공', 'korean-air-jumbos', '현대캐피탈', 'hyundai-capital-skywalkers'],
    ['3566:1022', '2026-12-09', '00:30', 'nhl', '오타와 세너터스', 'ottawa-senators', '토론토 메이플리프스', 'toronto-maple-leafs'],
    ['3566:1158', '2026-12-09', '01:00', 'nhl', '뉴저지 데블스', 'new-jersey-devils', '디트로이트 레드윙스', 'detroit-red-wings'],
    ['3566:1648', '2026-12-09', '08:00', 'mlb', 'LA 다저스', 'los-angeles-dodgers', '샌프란시스코 자이언츠', 'san-francisco-giants'],
    ['3566:1712', '2026-12-09', '09:00', 'nba', '골든스테이트 워리어스', 'golden-state-warriors', 'LA 레이커스', 'los-angeles-lakers']
  ];
  const sports = find('sidebar-section');
  const latest = find('latest-game-list').parentElement;
  const leftRail = sports.parentElement;
  leftRail.classList.add('g-left');
  leftRail.append(quick, find('search-card', leftRail), sports, latest);
  const current = new URLSearchParams(page === 'domestic' ? location.search : '');
  const leagues = new Map();
  const domesticUrl = new URL('sports-domestic.html', document.documentElement.hasAttribute('data-hybrid') ? document.baseURI : location.href);
  const leagueUrl = title => domesticUrl.pathname + '?league=' + encodeURIComponent(title);
  const leagueMark = key => `<img class="g-league-mark" src="assets/sports/leagues/${key}.png" alt="">`;
  const heading = (badge, title) => `<h2 class="g-left-heading"><span>${badge}</span>${title}</h2>`;
  const branches = [...sports.querySelectorAll('[data-name="sport-row"]')].map(row => {
    const sport = text(find('label', row));
    const image = row.querySelector('img');
    const icon = image.getAttribute('src');
    const slipIcon = image.dataset.railFallback || icon;
    let total = 0;
    let expanded = false;
    const countries = directory[sport].map(([country, flags, ...items]) => {
      const count = items.reduce((sum, item) => sum + item[2], 0);
      total += count;
      const open = items.some(([title]) => current.get('league') === title);
      if (open) expanded = true;
      const marks = flags ? flags.split(' ').map(code =>
        `<img src="assets/sports/flags/square/${code}.png" alt="">`).join('') : leagueMark(items[0][1]);
      const links = items.map(([title, key, size]) => {
        leagues.set(key, { sport, title, icon: slipIcon });
        const selected = current.get('league') === title;
        return `<a class="g-league" href="${leagueUrl(title)}"${selected ? ' aria-current="page"' : ''}>
          ${leagueMark(key)}${title}<b>${size}</b></a>`;
      }).join('');
      return `<details class="g-country"${open ? ' open' : ''}>
        <summary><span class="g-flags">${marks}</span>${country}<b>${count}</b></summary>
        ${links}</details>`;
    }).join('');
    return `<details class="g-branch"${expanded ? ' open' : ''}>
      <summary><img src="${icon}" data-rail-fallback="${slipIcon}" alt="">${sport}<b>${total}</b></summary>
      <div class="g-countries">${countries}</div></details>`;
  });
  sports.innerHTML = heading('SPORTS', '국내형 인기 스포츠') + branches.join('');
  latest.innerHTML = heading('HOT', '국내형 인기 경기') + '<div data-name="latest-game-list">' +
    popular.map(([id, day, time, key, home, homeKey, away, awayKey]) => {
      const { sport, title } = leagues.get(key);
      const selected = current.get('match') === id && current.get('league') === title;
      return `<a class="g-popular-match" href="${leagueUrl(title)}&amp;match=${encodeURIComponent(id)}"${selected ? ' aria-current="page"' : ''}>
        <time class="g-match-time" datetime="${day}T${time}:00+09:00" title="${day} ${time}">${day.slice(5).replace('-', '.')}<strong>${time}</strong><small>프리매치</small></time>
        <span class="g-match-league"><span>${sport}</span>${leagueMark(key)}${title}</span>
        <span class="g-match-team"><img src="assets/sports/teams/${homeKey}.png" alt="">${home}</span>
        <span class="g-match-team"><img src="assets/sports/teams/${awayKey}.png" alt="">${away}</span>
      </a>`;
    }).join('') + '</div>';

  function prepareContent(page) {
    // Keep the original control nodes and market row positions. Row offsets group related prices.
    const filter = find('종목 필터');
    if (filter && page === 'domestic') {
      filter.classList.add('g-filter');
      for (const tab of filter.children) {
        const count = tab.querySelector('[data-name$=" 경기 수"] p');
        if (!count) continue;
        const title = [...tab.querySelectorAll('p')].find(el => el !== count);
        tab.replaceChildren(tab.querySelector('img'), title, count);
        tab.className = 'g-sport';
        tab.setAttribute('aria-pressed', String(tab.dataset.name === '전체 · 선택'));
      }
    }
    if (page === 'european') {
      const tabs = document.querySelectorAll('[data-name="sportTab"]');
      tabs.forEach((el, i) => el.setAttribute('aria-pressed', String(i === 0)));
      const prices = [...document.querySelectorAll('[data-name="oddsButton"]')].map(el => {
        const label = find('oddsLabel', el), price = find('oddsValue', el);
        return {el, label, price, away: price.offsetLeft < label.offsetLeft};
      });
      for (const {el, label, price, away} of prices) {
        el.classList.add('g-odd');
        el.classList.toggle('g-away',away);
        label.className = 'g-outcome';
        price.className = 'g-price';
        label.replaceChildren(label.querySelector('p'));
        price.replaceChildren(price.querySelector('p'));
        el.replaceChildren(label, ' ', price);
      }
    }
    for (const card of document.querySelectorAll('.fixture-card:not([data-name="eventCard"])')) {
      card.querySelector('.fixture-league').previousElementSibling.classList.add('g-kickoff');
      card.querySelector('.fixture-home').nextElementSibling.classList.add('g-score');
      for (const el of card.children) {
        if (/ · [\d.]+$/.test(el.dataset.name)) {
          const [label, price] = el.querySelectorAll('p');
          el.classList.add('g-odd');
          if (label.parentElement.classList.contains('text-right')) el.classList.add('g-away');
          if (text(label) === '무') el.classList.add('g-draw');
          label.className = 'g-outcome';
          price.className = 'g-price';
          el.replaceChildren(label, ' ', price);
        }
        const status = text(el).match(/^InProgress\s+(\d+)m$/);
        if (status) {
          el.classList.add('g-live');
          el.querySelector('p').textContent = status[1] + '분 진행 중';
        }
      }
    }
    // Pad short prices for consistent columns without changing the underlying odds.
    for (const value of document.querySelectorAll('p.g-price, .g-price p')) {
      if (/^\d+(?:\.\d)?$/.test(text(value))) value.textContent = Number(text(value)).toFixed(2);
    }
  }
  prepareContent(page);

  // The three views use different labels for the same markets. Carry the displayed
  // selection with the ticket so it survives a page change or a restored slip.
  function describe(button, ticket) {
    const row = button.closest('.market');
    if (!row) return;
    const card = button.closest('.match') || document.querySelector('.o-board .match[data-current]');
    const league = card?.querySelector('.game-info h3');
    const logo = league?.querySelector('img')?.getAttribute('src');
    if (!logo) return;
    const id = logo.split('/').pop().split('.')[0];
    const group = button.closest('.o-group');
    const title = text(group?.querySelector('.o-heading')) || row.getAttribute('aria-label') ||
      text(find('marketTitle', row)) || '승무패';
    const basis = text(row.querySelector('.market-line b, [data-name="marketLine"], .o-basis'));
    const [home, away] = ticket.match.split(' vs ');
    const team = button === row.firstElementChild ? home : away;
    let market = title;
    let choice = ticket.label;
    if (title === '승무패' || title === '승패') {
      choice = /^(무|무승부)$/.test(choice) ? '무승부' : team + ' 승';
    } else if (title.includes('핸디캡')) {
      market = '핸디캡';
      const points = Number(basis.replace(/^H\s*/, '')) * (team === home ? 1 : -1);
      choice = team + ' ' + (points > 0 ? '+' : '') + points;
    } else if (title.includes('언더/오버')) {
      market = '언더/오버';
      choice = ticket.label.split(' ')[0] + ' ' + basis;
    } else if (title === '첫 득점팀') {
      choice = { '1': home, '2': away, 'No Goal': '득점 없음' }[choice] || choice;
    } else if (title === '더블 찬스') {
      choice = { '1X': '홈승 또는 무승부', 'X2': '무승부 또는 원정승', '12': '홈승 또는 원정승' }[choice] || choice;
    }
    return { id, league: text(league), market, title, choice };
  }

  // Home keys start with the section and fixture, domestic keys with the card ID.
  // New overseas prices start with the fixture ID. Legacy prices used the match name.
  function onePerMatch(items) {
    const latest = new Map();
    for (const item of items) {
      const parts = item.key.split('|');
      const fixture = parts[0] === 'graphite-home' ? parts.slice(0, 3).join('|')
        : parts.length > 1 ? parts[0] : item.match;
      latest.delete(fixture);
      latest.set(fixture, item);
    }
    // Preserve the list reference and scroll position on amount-only updates.
    return latest.size === items.length ? items : [...latest.values()];
  }

  const picks = slip.querySelector('.g-picks');
  const list = document.createElement('div');
  list.className = 'slip-list';
  list.setAttribute('role', 'list');
  list.setAttribute('aria-label', '선택한 베팅 내역');
  list.addEventListener('focusin', e => {
    if (e.target.matches('.g-pick-remove:focus-visible')) {
      e.target.closest('.g-pick').scrollIntoView({block:'nearest',inline:'nearest'});
    }
  });
  // Keep the newest pick in view when the available height changes, unless the
  // user scrolled back. A resize can itself emit a scroll before its observer.
  let atEnd = true, listHeight = 0;
  const atLastPick = () => list.scrollHeight - list.clientHeight - list.scrollTop <= 1;
  list.addEventListener('scroll', () => {
    if (list.clientHeight === listHeight) atEnd = atLastPick();
  });
  new ResizeObserver(() => {
    listHeight = list.clientHeight;
    if (atEnd && listHeight) list.scrollTop = list.scrollHeight;
  }).observe(list);
  function pickCard(ticket, remove) {
    const { id, league, market, title, choice } = ticket.detail || {
      league: '스포츠', market: '선택', choice: ticket.label
    };
    const card = document.createElement('div');
    card.className = 'g-pick';
    card.setAttribute('role', 'listitem');
    card.innerHTML = '<div class="g-pick-league"><span></span></div>' +
      '<button type="button" class="g-pick-remove">×</button>' +
      '<div class="g-pick-teams"></div>' +
      '<div class="g-pick-result"><span></span><strong></strong><b></b></div>';
    const sport = ticket.detail?.sport;
    const mark = ticket.detail?.section==='esports' ? 'skins/clear/balls/esports.webp' : leagues.get(id)?.icon ||
      (sport && /^[a-z-]+$/.test(sport) ? 'assets/sports/icons/'+sport+'.png' : '');
    if (mark) {
      const img = new Image(16, 16);
      img.alt = '';
      img.src = mark;
      card.querySelector('.g-pick-league').prepend(img);
    }
    card.querySelector('.g-pick-league span').textContent = league;
    if (ticket.detail?.section==='inplay') {
      const badge = document.createElement('small');
      badge.className = 'g-pick-live';
      badge.textContent = ticket.hold ? ticket.status : 'LIVE';
      badge.title = ticket.hold || '현재 라이브 배당';
      badge.classList.toggle('held',!!ticket.hold);
      card.querySelector('.g-pick-league').append(badge);
    }
    const [home, away] = ticket.match.split(' vs ');
    const teams = card.querySelector('.g-pick-teams');
    teams.append(home);
    if (away) {
      const vs = document.createElement('small');
      vs.textContent = 'vs';
      teams.append(vs, away);
    }
    const result = card.querySelector('.g-pick-result');
    const price = ticket.hold ? '—' : ticket.odd.toFixed(2);
    result.children[0].textContent = market;
    result.children[1].textContent = choice;
    result.children[2].textContent = price;
    result.title = (title || market) + ' · ' + choice;
    const close = card.querySelector('button');
    close.setAttribute('aria-label', [league, ticket.match, title || market, choice, price, '삭제'].join(' '));
    close.onclick = () => remove(ticket.key);
    return card;
  }

  // Keep the slip and local review identical across pages, including whole-won rounding.
  function totals(items, amount) {
    const scale = 100n ** BigInt(items.length);
    const product = items.reduce((p,t)=>p*BigInt(Math.round(t.odd*100)),items.length?1n:0n);
    const rounded = (product*100n + scale/2n) / scale;
    const odds = (rounded/100n).toLocaleString('ko-KR')+'.'+String(rounded%100n).padStart(2,'0')+' 배';
    const payout = (product*BigInt(amount)/scale).toLocaleString('ko-KR')+' 원';
    const fraction = String(product % scale).padStart(2*items.length,'0').replace(/0+$/,'').padEnd(2,'0');
    const precise = (product/scale).toLocaleString('ko-KR')+'.'+fraction+' 배';
    return {odds,payout,precise};
  }
  const amounts = slip.querySelectorAll('.g-totals .g-line p+p');
  function setTotal(field, value) {
    // Wrap long totals only between thousands groups without changing the copied value.
    const groups = value.split(',');
    field.textContent = groups.shift();
    for (const group of groups) field.append(',', document.createElement('wbr'), group);
  }

  let shown = [];
  let ready = false;
  function render(items, remove, amount) {
    const {odds,payout,precise} = totals(items, amount);
    const held = items.find(t=>t.hold);
    setTotal(amounts[0], held ? '—' : odds);
    amounts[0].title = held ? held.hold : '합산 배당 '+precise;
    setTotal(amounts[1], held ? '—' : payout);
    // The slip follows the user between pages, including mixed selections.
    const overseas = items.filter(t => t.group?.startsWith('eu:')).length;
    const sections = {esports:'E스포츠',inplay:'인플레이'};
    let origin = sections[document.body.dataset.section] || (document.body.dataset.page === 'european' ? '해외형' : '국내형');
    if (items.length) {
      const names = new Set(items.map(t=>sections[t.detail?.section] || (t.group?.startsWith('eu:')?'해외형':'국내형')));
      origin = names.size > 2 ? '혼합' : [...names].join(' · ');
    }
    const caption = slip.querySelector('.g-origin');
    if (caption.textContent !== origin) caption.textContent = origin;
    slip.querySelector('.o-sim').hidden = document.body.dataset.page !== 'european' && !overseas;
    // Amount changes must not reset the scroller or detach a focused remove button.
    if (shown === items || (!ready && items.some(t => !t.detail))) return;
    const added = items.length && !shown.some(t => t.key === items.at(-1).key);
    const top = list.scrollTop;
    const index = Array.from(list.querySelectorAll('button')).indexOf(document.activeElement);
    shown = items;
    slip.querySelector('.g-fold b').textContent = items.length + '폴더';
    if (!items.length) {
      list.replaceChildren();
      list.remove();
      return;
    }
    list.replaceChildren(...items.map(t => pickCard(t, remove)));
    if (!list.isConnected) picks.append(list);
    if (added) {
      atEnd = true;
      slipBody.scrollTop = 0;
    }
    list.scrollTop = added ? list.scrollHeight : top;
    if (index >= 0) list.children[Math.min(index, items.length - 1)].querySelector('button').focus({preventScroll: true});
  }

  // Previously saved selections need the page's market rows before their first render.
  document.addEventListener('DOMContentLoaded', () => {
    ready = true;
    if (shown !== tickets) syncSlip();
  }, { once: true });
  return {
    prepareContent, describe, onePerMatch, render, totals, setTotal,
    get scrollTop() { return list.scrollTop; },
    set scrollTop(top) {
      list.scrollTop = top;
      // A skin switch can restore the position before the first resize callback.
      atEnd = atLastPick();
    }
  };
})();
