// Mobile navigation shares the page routes and the tablet's existing panels.
(() => {
  const phone = matchMedia(document.getElementById('graphite-mobile').media);
  const header = first('GNB v8');
  const rail = document.querySelector('.g-left');
  let home, shortcuts, domestic, label, destinations, sections;
  // Keep the built-in symbols until the matching density strip has actually loaded.
  const stage = header.closest('.stage');
  for (const name of ['dock','quick']) {
    const art = new Image();
    art.onload = () => {
      stage.style.setProperty('--' + name + '-art', 'url("' + art.currentSrc + '")');
      stage.classList.add('has-' + name + '-art');
    };
    art.srcset = [1,2,3,4].map(d => 'assets/header/mobile-gold/' + name + '-' + d + 'x.webp ' + d + 'x').join(', ');
  }
  const tools = first('topbar-right');
  const toolsParent = tools.parentElement;
  const toolsNext = tools.nextSibling;
  const refresh = document.createElement('button');
  refresh.type = 'button';
  refresh.className = 'phone-refresh';
  refresh.setAttribute('aria-label','새로고침');
  refresh.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M20 4v6h-6M20 10a8 8 0 1 0-.5 5"/></svg>';
  refresh.onclick = () => location.reload();

  function links(className, title, entries) {
    const nav = document.createElement('nav');
    nav.className = className;
    nav.setAttribute('aria-label', title);
    for (const [key, name] of entries) {
      const a = document.createElement('a');
      a.textContent = name;
      a.href = className === 'phone-sections' ? '#' + key : routes[key];
      if ((servicePage || sportsPage || page) === key) a.setAttribute('aria-current','page');
      nav.append(a);
    }
    return nav;
  }
  const extra = links('phone-extra','게시판 및 경기결과',[['board','자유게시판'],['results','경기결과']]);
  const rules = document.createElement('button');
  rules.type = 'button';
  rules.textContent = '이용규정';
  rules.onclick = () => {
    rail.hidePopover();
    previewOnly(rules.textContent);
  };
  extra.append(rules);
  const feeds = links('phone-feeds','스포츠 페이지',[
    ['domestic','국내형'],['european','해외형'],['esports','E스포츠'],['inplay','인플레이'],['results','경기결과']
  ]);
  const board = document.createElement('a');
  board.className = 'g-utility';
  board.href = routes.board;
  board.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2zM8 9h8m-8 4h5"/></svg><p>자유게시판</p>';
  const zone = document.createElement('div');
  zone.id = 'game-zone';
  zone.innerHTML = '<h2>게임존</h2><button type="button" aria-label="이전 게임 보기"></button><button type="button" aria-label="다음 게임 보기"></button>';
  const [previousGame, nextGame] = zone.querySelectorAll('button');
  function gameControls() {
    previousGame.disabled = shortcuts.scrollLeft < 1;
    nextGame.disabled = shortcuts.scrollLeft + shortcuts.clientWidth >= shortcuts.scrollWidth - 1;
  }
  // The responsive styles may finish after the first viewport measurement.
  const zoneSize = new ResizeObserver(() => {
    if (!home || !phone.matches) return;
    gameControls();
    indicate();
  });
  for (const button of [previousGame, nextGame]) {
    button.onclick = () => {
      const [firstTile, secondTile] = shortcuts.children;
      const step = secondTile.offsetLeft - firstTile.offsetLeft;
      shortcuts.scrollBy({
        left:button === previousGame ? -step : step,
        behavior:matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth'
      });
    };
  }
  function tile(kind, title, url) {
    const el = document.createElement(url ? 'a' : 'button');
    el.className = 'feature ' + kind;
    if (url) el.href = url;
    else {
      el.type = 'button';
      el.onclick = () => previewOnly(title);
    }
    el.append(document.createElement('span'));
    el.firstChild.textContent = title;
    return el;
  }
  const overseas = tile('overseas', '해외형 스포츠', routes.european);
  const virtual = tile('virtual', '가상 스포츠');
  const results = tile('results', '경기결과', routes.results);
  // Use the actual section boundaries, including the late-loaded partner artwork.
  function bindHome() {
    home = document.querySelector('main.g-home');
    if (!home) return;
    shortcuts = home.querySelector('.shortcuts');
    shortcuts.addEventListener('scroll',gameControls,{passive:true,signal:viewController.signal});
    domestic = shortcuts.querySelector('.sports span');
    label = domestic.textContent;
    sections = links('phone-sections','홈 바로가기',[
      ['game-zone','게임존'],['events','이벤트'],['casino','카지노'],['slots','슬롯'],['inplay','스포츠'],['ranking','랭킹']
    ]);
    destinations = [...sections.children].map(a => {
      const id = a.getAttribute('href').slice(1);
      return [a, id === zone.id ? zone : document.getElementById(id)];
    });
    sections.scrollToSection = scrollToSection;
    onViewExit(releaseHome);
  }
  function releaseHome() {
    scrolling?.abort();
    window.removeEventListener('scroll',indicate);
    window.removeEventListener('resize',indicate);
    zoneSize.disconnect();
    if (home.contains(tools)) toolsParent.insertBefore(tools,toolsNext);
    domestic.textContent = label;
    for (const el of [sections, board, zone, overseas, virtual, results]) el.remove();
    home = null;
    shortcuts = domestic = sections = destinations = null;
  }
  let scrolling;
  function markSection(active) {
    if (active.hasAttribute('aria-current')) return;
    sections.querySelector('[aria-current]')?.removeAttribute('aria-current');
    active.setAttribute('aria-current','location');
  }
  function indicate() {
    if (scrolling) return;
    const edge = sections.getBoundingClientRect().bottom + 24;
    const last = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let active = destinations[0][0];
    for (const [a,target] of destinations) {
      if (last || target.getBoundingClientRect().top <= edge) active = a;
    }
    markSection(active);
  }
  // Keep the tapped tab selected while passing other sections. A touch takes over immediately.
  function scrollToSection(target) {
    scrolling?.abort();
    const tab = destinations.find(([,el]) => el === target)?.[0];
    if (!tab || matchMedia('(prefers-reduced-motion:reduce)').matches) return false;
    const start = scrollY;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const end = Math.min(start + target.getBoundingClientRect().top - margin, document.scrollingElement.scrollHeight - innerHeight);
    const distance = Math.max(0,end) - start;
    if (Math.abs(distance) < 1) return false;
    const duration = Math.min(440,280 + Math.abs(distance) * .05);
    const request = navigationId;
    const started = performance.now();
    const control = new AbortController();
    scrolling = control;
    function stop(event) {
      // A touch that brakes moving content must not also activate the match under the finger.
      if (event?.pointerType === 'touch' && home.contains(event.target) && !sections.contains(event.target)) {
        const touch = new AbortController();
        const release = e => {
          if (e.cancelable) e.preventDefault();
          touch.abort();
        };
        for (const type of ['touchend','touchcancel']) {
          home.addEventListener(type,release,{passive:false,signal:touch.signal});
        }
      }
      control.abort();
    }
    let frame, t = 0;
    markSection(tab);
    control.signal.onabort = () => {
      cancelAnimationFrame(frame);
      scrolling = null;
      indicate();
    };
    for (const type of ['pointerdown','wheel','keydown','resize']) {
      window.addEventListener(type,stop,{passive:true,signal:control.signal});
    }
    function step(time) {
      if (request !== navigationId) return stop();
      // WebKit may coalesce the first paint. Keep intermediate positions even on a slow frame.
      t = Math.min(1,t + 1 / 3,Math.max(0,time - started) / duration);
      window.scrollTo({top:Math.round(start + distance * t * t * (3 - 2 * t)),behavior:'instant'});
      if (t < 1) frame = requestAnimationFrame(step);
      else stop();
    }
    frame = requestAnimationFrame(step);
    return true;
  }
  // A portrait card and a landscape card have different heights. Retain a
  // visible row across rotation, even while its list is behind match details.
  function rememberGames() {
    const games = document.querySelector('#games,#domestic-games');
    if (games) {
      let width = innerWidth, wasPhone = phone.matches, anchor, chosen;
      function remember(event) {
        if (width !== innerWidth || wasPhone !== phone.matches) return;
        const box = games.getBoundingClientRect();
        if (!box.height) return;
        if (event?.type === 'click') chosen = event.target.closest('.fixture,.fixture-card');
        if (chosen) {
          const r = chosen.getBoundingClientRect();
          const visible = Math.min(box.bottom, r.bottom) - Math.max(box.top, r.top);
          if (!r.height || visible < Math.min(box.height, r.height) / 2) chosen = null;
        }
        if (!games.scrollTop && !chosen) { anchor = null; return; }
        const row = chosen ||
          document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)?.closest('.fixture,.fixture-card,.group-top,.d-category');
        if (!row || !games.contains(row)) return;
        const bounds = row.getBoundingClientRect();
        anchor = { row, fraction:(bounds.top + bounds.height / 2 - box.top) / box.height };
      }
      games.addEventListener('scroll', remember, {passive:true});
      games.addEventListener('click', remember, true);
      window.addEventListener('resize', () => {
        // WebKit can dispatch resize before the existing MediaQueryList updates.
        const isPhone = matchMedia(phone.media).matches;
        if (width === innerWidth && wasPhone === isPhone) return;
        const restore = wasPhone || isPhone;
        width = innerWidth;
        wasPhone = isPhone;
        if (restore && anchor && games.contains(anchor.row) && anchor.row.offsetHeight) {
          const box = games.getBoundingClientRect();
          const bounds = anchor.row.getBoundingClientRect();
          const head = anchor.row.closest('.league')?.firstElementChild;
          const inset = head && head !== anchor.row && getComputedStyle(head).position === 'sticky' ? head.offsetHeight : 0;
          const position = anchor.fraction * box.height - bounds.height / 2;
          let top = Math.max(inset, Math.min(position, box.height - bounds.height));
          if (chosen && bounds.height > box.height - inset) {
            const pick = chosen.querySelector('[aria-pressed="true"]')?.getBoundingClientRect();
            if (pick?.height) top = Math.min(top, box.height - (pick.bottom - bounds.top) - 4);
          }
          games.scrollTop += bounds.top - box.top - top;
        }
        remember();
      }, {signal:viewController.signal});
      remember();
    }
  }
  // A phone keyboard can cover a fixed sheet without resizing the layout.
  // Keep the active field in its own scroll area, without moving the page.
  const viewport = window.visualViewport;
  let inputPanel;
  function fitInput() {
    const input = document.activeElement;
    const panel = phone.matches && viewport?.scale === 1 && viewport.height < innerHeight - 1 &&
      input?.matches('input,textarea') && input.closest('.g-left,.g-rail,.wog-dialog:not(.svc-modal)');
    if (inputPanel && inputPanel !== panel) {
      inputPanel.classList.remove('phone-input');
      inputPanel.style.removeProperty('--input-top');
      inputPanel.style.removeProperty('--input-height');
    }
    inputPanel = panel;
    if (!panel) return;
    panel.style.setProperty('--input-top', viewport.offsetTop + 'px');
    panel.style.setProperty('--input-height', viewport.height + 'px');
    panel.classList.add('phone-input');
    const scroller = input.closest('.g-slip-body') || panel;
    const box = scroller.getBoundingClientRect();
    const field = input.getBoundingClientRect();
    const top = box.top + (scroller.querySelector('.tab-rail-title')?.offsetHeight || 0) + 6;
    if (field.top < top) scroller.scrollTop += field.top - top;
    else if (field.bottom > box.bottom - 6) scroller.scrollTop += field.bottom - box.bottom + 6;
  }
  function sync() {
    for (const type of ['resize','scroll']) {
      if (phone.matches) viewport?.addEventListener(type,fitInput);
      else viewport?.removeEventListener(type,fitInput);
    }
    for (const type of ['focusin','focusout']) {
      if (phone.matches) document.addEventListener(type,fitInput);
      else document.removeEventListener(type,fitInput);
    }
    fitInput();
    if (phone.matches) {
      if (!refresh.isConnected) header.append(refresh);
      if (!extra.isConnected) first('퀵 메뉴 바로가기',rail).after(extra);
      if (page === 'domestic' || page === 'european') {
        if (!feeds.isConnected) header.after(feeds);
      } else feeds.remove();
      if (!home) return;
      tools.append(board);
      home.prepend(tools, sections);
      shortcuts.before(zone);
      domestic.textContent = '국내형 스포츠';
      domestic.parentElement.after(overseas);
      shortcuts.querySelector('.inplay').before(shortcuts.querySelector('.esports'));
      shortcuts.append(virtual, results);
      window.addEventListener('scroll',indicate,{passive:true});
      window.addEventListener('resize',indicate);
      zoneSize.observe(shortcuts);
      gameControls();
      indicate();
    } else {
      refresh.remove();
      extra.remove();
      feeds.remove();
      if (!home) return;
      window.removeEventListener('scroll',indicate);
      window.removeEventListener('resize',indicate);
      zoneSize.disconnect();
      toolsParent.insertBefore(tools,toolsNext);
      domestic.textContent = label;
      shortcuts.querySelector('.inplay').after(shortcuts.querySelector('.esports'));
      for (const el of [sections, board, zone, overseas, virtual, results]) el.remove();
    }
  }
  function setupPhone() {
    bindHome();
    rememberGames();
    for (const a of [...feeds.children,...extra.querySelectorAll('a')]) {
      if (a.getAttribute('href') === routes[servicePage || sportsPage || page]) a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
    sync();
  }
  document.addEventListener('wog:view', setupPhone);
  phone.addEventListener('change', sync);
  setupPhone();
})();
