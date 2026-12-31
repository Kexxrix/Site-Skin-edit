// Graphite 1. The original rails and their bindings survive orientation changes.
(() => {
  const tablet = matchMedia('(width < 1024px)');
  const phone = matchMedia(document.getElementById('graphite-mobile').media);
  const stage = document.querySelector('.stage');
  const header = stage.querySelector('[data-name="GNB v8"]');
  const menu = stage.querySelector('.g-left');
  const rail = stage.querySelector('.g-rail');
  const count = rail.querySelector('.g-fold b');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  // Hidden WebMs can hold the load event open in WebKit. Keep their posters
  // until the menu or gallery actually enters the viewport.
  if (tablet.matches && document.readyState !== 'complete') {
    const pending = new Map();
    const reveal = (video, visible) => {
      const src = pending.get(video);
      if (!src) return;
      clips.unobserve(video);
      pending.delete(video);
      if (!video.isConnected) return;
      video.src = src;
      if (visible && motion.matches) {
        video.play().catch(() => {});
      }
    };
    const clips = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) reveal(entry.target, true);
    });
    for (const video of stage.querySelectorAll(':is(.g-left,.provider) video[src$=".webm"]')) {
      if (video.readyState) continue;
      pending.set(video, video.getAttribute('src'));
      video.removeAttribute('src');
      video.load();
    }
    // On phones the gallery is already in view on the first paint. WebKit
    // can wait for these WebMs indefinitely if we restore them during load.
    const startClips = () => {
      for (const video of pending.keys()) clips.observe(video);
    };
    if (phone.matches) {
      window.addEventListener('load', startClips, {once:true});
    } else startClips();
    tablet.addEventListener('change', () => {
      for (const video of pending.keys()) reveal(video, false);
    }, {once:true});
  }

  function railPlayback() {
    for (const video of menu.querySelectorAll('video[src]')) {
      if (tablet.matches && !menu.matches(':popover-open')) video.pause();
      else if (motion.matches) video.play().catch(() => {});
    }
  }

  const icons = {
    member: '<circle cx="12" cy="7.5" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/>',
    home: '<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
    sports: '<path d="M6 3h12v5a6 6 0 0 1-12 0zM6 5H2v2a5 5 0 0 0 5 5m11-7h4v2a5 5 0 0 1-5 5m-5 2v6m-5 1h10"/>',
    casino: '<path d="M12 2c-2 3-9 6-9 11a4.5 4.5 0 0 0 8 2.8C11 18 10 20 9 21h6c-1-1-2-3-2-5.2A4.5 4.5 0 0 0 21 13c0-5-7-8-9-11z"/>',
    slots: '<rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M4.5 10h3l-2 4.5m5-4.5h3l-2 4.5m5-4.5h3l-2 4.5"/>',
    slip: '<path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6m-6 4h4"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;

  const member = document.createElement('button');
  member.className = 'tab-member';
  member.type = 'button';
  member.innerHTML = icon('member') + '내 정보';
  const dock = document.createElement('nav');
  dock.className = 'tab-dock';
  dock.setAttribute('aria-label', '주요 메뉴');
  const links = [
    ['home', '홈', routes.home],
    ['sports', '스포츠', routes.european],
    ['casino', '카지노', routes.casino],
    ['slots', '슬롯', routes.slots]
  ];
  for (const [name, label, href] of links) {
    const link = document.createElement('a');
    link.href = href;
    link.innerHTML = icon(name) + label;
    dock.append(link);
  }
  function selectTab() {
    const current = ['domestic', 'european'].includes(page) ? 'sports' : page;
    links.forEach(([name],i) => {
      if (current === name) dock.children[i].setAttribute('aria-current','page');
      else dock.children[i].removeAttribute('aria-current');
    });
  }
  document.addEventListener('wog:view', selectTab);
  selectTab();
  const ticket = document.createElement('button');
  ticket.type = 'button';
  ticket.className = 'tab-ticket';
  ticket.innerHTML = icon('slip') + '베팅슬립<b aria-live="polite"></b>';
  const account = document.createElement('button');
  account.className = 'phone-account';
  account.type = 'button';
  account.textContent = '내 정보';
  // Move the original trigger so the dock and floating button share one slip.
  function syncDock() {
    if (!dock.isConnected) return;
    if (phone.matches) {
      dock.append(account);
      dock.after(ticket);
    } else {
      account.remove();
      dock.append(ticket);
    }
  }
  const badge = ticket.querySelector('b');
  function updateCount() {
    const value = parseInt(count.textContent, 10) || 0;
    const previous = Number(badge.textContent);
    if (badge.textContent === String(value)) return;
    badge.textContent = value;
    ticket.classList.toggle('has-picks', value > 0);
    if (phone.matches && motion.matches && previous && value > previous) {
      badge.animate([{transform:'scale(1)'},{transform:'scale(1.22)'},{transform:'scale(1)'}], 240);
    }
  }
  const observer = new MutationObserver(updateCount);
  // WebKit light-dismiss happens before its synthetic click, which can hit an odd below.
  const shade = document.createElement('div');
  shade.className = 'tab-shade';
  shade.addEventListener('touchend', event => {
    event.preventDefault();
    stage.querySelector(':is(.g-left,.g-rail):popover-open')?.hidePopover();
  }, {passive:false});
  function sheetHeading(panel, name) {
    const heading = document.createElement('div');
    heading.className = 'tab-rail-title';
    heading.innerHTML = `<strong>${name}</strong><button type="button" aria-label="닫기">${icon('close')}</button>`;
    heading.querySelector('button').onclick = () => panel.hidePopover();
    return heading;
  }
  const menuTitle = sheetHeading(menu, '바로가기 및 검색');
  const title = sheetHeading(rail, '');
  const sheetTop = {account:0, slip:0};
  let slipPosition;
  const opening = [];
  function expandSlip(from) {
    const box = rail.getBoundingClientRect();
    const label = title.querySelector('strong');
    const text = label.getBoundingClientRect();
    const move = (x,y) => `translate(${x}px,${y}px)`;
    const timing = {duration:300, easing:'cubic-bezier(.32,.42,.20,1)'};
    // The shell grows in both directions. Scale the form uniformly to keep its type legible.
    opening.push(
      rail.animate([{
        transform:move(from.left - box.left, from.top - box.top),
        clipPath:`inset(0px ${box.width - from.width}px ${box.height - from.height}px 0px round ${from.height / 2}px)`
      }, {
        offset:.994, transform:move(0,0), clipPath:'inset(0px round 14px)'
      }, {transform:move(0,0),clipPath:'inset(-64px round 14px)'}], timing),
      label.animate([{
        transform:move(from.width / 2 - (text.left - box.left + text.width / 2),
          from.height / 2 - (text.top - box.top + text.height / 2)) + ' scale(.89)',
        color:'#231706'
      }, {offset:.31,color:'#231706'}, {offset:.38,color:'#ffe3ab'}, {transform:'none',color:'#ffe3ab'}], timing),
      title.animate({boxShadow:['inset 0 0 0 60px #efd183','inset 0 0 0 60px #efd18300']}, {duration:96,easing:'ease-in-out'}),
      title.querySelector('button').animate({transform:[move(from.width - box.width,0),'none'],opacity:[0,0,1]}, timing),
      rail.querySelector('.g-slip').animate({
        transformOrigin:[`${from.width / 2}px 0`,`${from.width / 2}px 0`],
        transform:['scale(0)','scale(1)'], opacity:[0,0,.28,1]
      }, timing),
      shade.animate({opacity:[0,1]}, {duration:220,easing:'ease-out'})
    );
  }
  rail.addEventListener('beforetoggle', event => {
    if (event.newState !== 'closed') return;
    for (const animation of opening.splice(0)) animation.cancel();
    sheetTop[rail.dataset.sheet] = rail.scrollTop;
    if (rail.dataset.sheet === 'slip') {
      slipPosition = {items:tickets, picks:graphiteSlip.scrollTop, panel:rail.querySelector('.g-slip-body').scrollTop};
    }
  });
  function show(sheet) {
    const from = sheet === 'slip' && phone.matches && motion.matches && ticket.getBoundingClientRect();
    rail.dataset.sheet = sheet;
    title.querySelector('strong').textContent = sheet === 'slip' ? '베팅슬립' : '내 정보';
    rail.showPopover();
    rail.scrollTop = sheetTop[sheet];
    if (sheet === 'slip' && slipPosition?.items === tickets) {
      rail.querySelector('.g-slip-body').scrollTop = slipPosition.panel;
      graphiteSlip.scrollTop = slipPosition.picks;
    }
    title.querySelector('button').focus({preventScroll:true});
    if (from?.width) expandSlip(from);
  }
  member.onclick = account.onclick = () => show('account');
  ticket.onclick = () => show('slip');
  rail.addEventListener('toggle', () => {
    const open = rail.matches(':popover-open');
    member.setAttribute('aria-expanded', open && rail.dataset.sheet === 'account');
    account.setAttribute('aria-expanded', open && rail.dataset.sheet === 'account');
    ticket.setAttribute('aria-expanded', open && rail.dataset.sheet === 'slip');
  });

  function sync() {
    if (tablet.matches) {
      menu.addEventListener('toggle', railPlayback);
      header.append(member);
      stage.append(dock, shade);
      syncDock();
      menu.prepend(menuTitle);
      rail.prepend(title);
      rail.popover = 'auto';
      updateCount();
      observer.observe(count, {childList:true, characterData:true, subtree:true});
    } else {
      menu.removeEventListener('toggle', railPlayback);
      observer.disconnect();
      rail.removeAttribute('popover');
      delete rail.dataset.sheet;
      member.remove();
      dock.remove();
      ticket.remove();
      shade.remove();
      menuTitle.remove();
      title.remove();
    }
    railPlayback();
  }
  tablet.addEventListener('change', sync);
  phone.addEventListener('change', syncDock);
  sync();
})();
