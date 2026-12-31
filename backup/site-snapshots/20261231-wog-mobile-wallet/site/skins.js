(() => {
  // Stable preference names survive a change to the keyboard slots.
  const skins = { '1': 'hybrid', '2': 'dowon', '3': 'platinum' };
  const slots = Object.keys(skins);
  const root = new URL('.', document.currentScript.src);
  const page = () => location.pathname.split('/').pop() || 'index.html';
  const choiceKey = 'wog-display-skin';
  const scrollKey = 'wog-skin-scroll';

  function savedSlot() {
    try {
      const saved = localStorage.getItem(choiceKey);
      return slots.find(slot => skins[slot] === saved);
    } catch {}
  }

  function destination(slot) {
    const url = new URL(page() === 'events.html' ? 'index.html#events' : page() + location.search + location.hash, root);
    url.searchParams.set('skin', slot);
    return url;
  }

  const requested = new URLSearchParams(location.search).get('skin');
  const saved = savedSlot();
  const current = slots.includes(requested) ? requested :
    requested === '4' ? '2' : requested === '5' ? '3' : saved || '1';

  // Keep archived page links working without mounting their retired layouts.
  if (document.documentElement.dataset.skin) {
    location.replace(destination(current));
    return;
  }
  if (requested !== null && requested !== current) history.replaceState(null, '', destination(current));
  if (current !== saved) {
    try { localStorage.setItem(choiceKey, skins[current]); } catch {}
  }
  document.documentElement.dataset.hybrid = current;
  if (current === '1') {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.media = '(width < 1920px)';
    style.href = new URL('graphite-desktop.css?v=eb1df578de27', root);
    style.setAttribute('blocking','render');
    document.head.append(style);
    const tablet = style.cloneNode();
    tablet.media = '(width < 1024px)';
    tablet.href = new URL('graphite-tablet.css?v=d1e1b40495dc', root);
    document.head.append(tablet);
    const mobile = style.cloneNode();
    mobile.media = '(width < 768px), (width < 1024px) and (height <= 500px) and (orientation: landscape) and (pointer: coarse)';
    mobile.id = 'graphite-mobile';
    mobile.href = new URL('graphite-mobile.css?v=e293e6e4c5f1', root);
    document.head.append(mobile);
    function loadOnMatch(query, file) {
      const media = matchMedia(query);
      function loadControls() {
        if (!media.matches) return;
        media.removeEventListener('change', loadControls);
        const controls = document.createElement('script');
        controls.src = new URL(file, root);
        document.head.append(controls);
      }
      media.addEventListener('change', loadControls);
      loadControls();
    }
    document.addEventListener('DOMContentLoaded', () => {
      loadOnMatch('(width < 1680px)', 'graphite-desktop.js?v=b29de1f69cf9');
      loadOnMatch(tablet.media, 'graphite-tablet.js?v=169dd2b7b357');
      loadOnMatch(mobile.media, 'graphite-mobile.js?v=55d88e0ab926');
    }, {once:true});
  }
  if (current === '2' || current === '3') {
    const platinum = current === '3';
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL(platinum ? 'platinum.css?v=e7d3545e8783' : 'dowon.css?v=49f06866b923',root);
    style.setAttribute('blocking','render');
    document.head.append(style);
    document.addEventListener('DOMContentLoaded', () => {
      const art = document.createElement('script');
      art.src = new URL(platinum ? 'platinum.js?v=d978f0cc27f8' : 'dowon.js?v=d249b2e51976',root);
      document.head.append(art);
    }, {once:true});
  }
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    const saved = savedSlot();
    if (saved && saved !== current) location.replace(destination(saved));
  });

  window.addEventListener('keydown', event => {
    const slot = event.key;
    if (!slots.includes(slot) || slot === current || event.repeat || event.defaultPrevented || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest('input, textarea, select, [role="textbox"]'))) return;

    event.preventDefault();
    const target = destination(slot);
    // Carry the active domestic tab when the sport changed in place.
    if (page()==='sports-domestic.html' && !target.searchParams.has('league')) {
      const tab = document.querySelector('.g-filter .g-sport[aria-pressed=true]');
      if (tab) {
        const sport = tab.dataset.name.split(' · ')[0];
        if (sport==='전체') target.searchParams.delete('sport');
        else target.searchParams.set('sport',sport);
      }
    }
    try { localStorage.setItem(choiceKey, skins[slot]); } catch {}
    const panels = [...document.querySelectorAll('[data-name]')]
      .filter(el => el.scrollTop || el.scrollLeft)
      .map(el => [el.dataset.name, el.scrollLeft, el.scrollTop]);
    try {
      const overseas = overseasBoard && overseasBoard.snapshot();
      let domestic;
      const list = domesticList();
      if (list?.scrollTop) {
        const top = list.getBoundingClientRect().top;
        const card = [...list.querySelectorAll('.fixture-card')].find(el=>el.getBoundingClientRect().bottom>top);
        if (card) domestic = {id:card.dataset.nodeId, offset:card.getBoundingClientRect().top-top};
      }
      sessionStorage.setItem(scrollKey, JSON.stringify({ url:target.href, x:scrollX, y:scrollY, panels, overseas, domestic }));
    } catch {}
    location.replace(target);
  });

  function domesticList() {
    if (page()==='sports-domestic.html') return document.getElementById('domestic-games');
  }

  window.addEventListener('pageshow', () => {
    let state;
    try {
      state = JSON.parse(sessionStorage.getItem(scrollKey));
      sessionStorage.removeItem(scrollKey);
    } catch {}
    if (state?.url !== location.href) return;
    // Rebuild the same fixture and visible groups before applying their scroll offsets.
    if (state.overseas && overseasBoard) overseasBoard.restore(state.overseas);
    for (const [name, x, y] of state.panels) {
      document.querySelector('[data-name="' + CSS.escape(name) + '"]')?.scrollTo(x, y);
    }
    // Keep the partially visible match anchored when changing themes.
    if (state.domestic) {
      const list = domesticList();
      const card = list?.querySelector('[data-node-id="'+CSS.escape(state.domestic.id)+'"]');
      if (card?.offsetWidth) list.scrollTop += card.getBoundingClientRect().top-list.getBoundingClientRect().top-state.domestic.offset;
    }
    window.scrollTo(state.x, state.y);
  });
})();

