(() => {
  const skins = { '1': 'graphite', '2': 'clear', '3': 'hybrid', '0': 'arena' };
  // Slot 0 stays reserved for Arena. Only the three released skins can be opened.
  const selectable = new Set([skins['1'], skins['2'], skins['3']]);
  const template = document.documentElement.dataset.skin || 'graphite';
  const root = new URL('.', document.currentScript.src);
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  const choiceKey = 'wog-display-skin';
  const scrollKey = 'wog-skin-scroll';
  // Skin 3 shares Graphite's pages and the two-pane overseas shell from skin 2.
  const overseasPage = page === 'sports-overseas';
  const hybridTemplate = overseasPage ? 'clear' : 'graphite';
  const requested = new URLSearchParams(location.search).get('skin') === '3';
  let current = requested && template === hybridTemplate ? 'hybrid' : template;

  function destination(skin) {
    const layout = skin === 'hybrid' ? hybridTemplate : skin;
    const folder = layout === 'graphite' ? '' : 'skins/' + layout + '/';
    if (skin==='arena' && !page && location.hash==='#events') return new URL(folder+'events',root);
    const url = skin!=='arena' && page==='events' ? new URL(folder+'#events',root) :
      new URL(folder + page + location.search + location.hash, root);
    if (skin==='hybrid') url.searchParams.set('skin','3');
    else if (requested) url.searchParams.delete('skin');
    return url;
  }

  function navigate(url) {
    // Graphite and skin 3 can share the same home URL, including #events.
    if (url.href===location.href) location.reload();
    else location.replace(url);
  }

  function restorePreference(directEntry = false) {
    let saved;
    try { saved = localStorage.getItem(choiceKey); } catch {}
    if (directEntry && template==='graphite') {
      if (requested && overseasPage) {
        location.replace(destination('hybrid'));
        return true;
      }
      if (!overseasPage && saved==='hybrid') current='hybrid';
    }
    // Migrate the old second slot, including bookmarks to individual pages.
    if (saved === 'light' || current === 'light') {
      saved = skins['2'];
      try { localStorage.setItem(choiceKey, saved); } catch {}
    }
    // Ignore a preference left over from an archived skin.
    if (saved && !selectable.has(saved)) {
      saved = null;
      try { localStorage.removeItem(choiceKey); } catch {}
    }
    if (!selectable.has(current)) {
      navigate(destination(saved || skins['1']));
      return true;
    }
    if (directEntry && current !== skins['1'] && saved !== current) {
      try { localStorage.setItem(choiceKey, current); } catch {}
      return false;
    }
    if (saved && saved !== current) {
      navigate(destination(saved));
      return true;
    }
    return false;
  }
  if (restorePreference(true)) return;
  if (current==='hybrid') document.documentElement.dataset.hybrid = '';
  window.addEventListener('pageshow', event => { if (event.persisted) restorePreference(); });

  window.addEventListener('keydown', event => {
    const skin = skins[event.key];
    if (!selectable.has(skin) || skin === current || event.repeat || event.defaultPrevented || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest('input, textarea, select, [role="textbox"]'))) return;
    if (current==='arena' && document.querySelector('dialog[open]')) return;

    event.preventDefault();
    const target = destination(skin);
    // Skin 1 changes the domestic sport in place. Carry the active tab, not a stale query.
    if (page==='sports-domestic' && template==='graphite' && !target.searchParams.has('league')) {
      const tab = document.querySelector('.g-filter .g-sport[aria-pressed=true]');
      if (tab) {
        const sport = tab.dataset.name.split(' · ')[0];
        if (sport==='전체') target.searchParams.delete('sport');
        else target.searchParams.set('sport',sport);
      }
    }
    try { localStorage.setItem(choiceKey, skin); } catch {}
    const panels = [...document.querySelectorAll('[data-name]')]
      .filter(el => el.scrollTop || el.scrollLeft)
      .map(el => [el.dataset.name, el.scrollLeft, el.scrollTop]);
    try {
      const overseas = typeof overseasBoard !== 'undefined' && overseasBoard.snapshot();
      if (skin==='arena' && overseas?.fixture) target.searchParams.set('match',overseas.fixture);
      let domestic;
      const list = domesticList();
      if (list?.scrollTop) {
        const top = list.getBoundingClientRect().top;
        const card = [...list.querySelectorAll('.dom-card,.fixture-card')].find(el=>el.getBoundingClientRect().bottom>top);
        if (card) domestic = {id:card.dataset.nodeId, offset:card.getBoundingClientRect().top-top};
      }
      sessionStorage.setItem(scrollKey, JSON.stringify({ url:target.href, x:scrollX, y:scrollY, panels, overseas, domestic }));
    } catch {}
    navigate(target);
  });

  function domesticList() {
    if (page==='sports-domestic') return document.querySelector('#domestic-games,[data-name="SCROLL · 국내형 리그 및 경기 목록"]');
  }

  window.addEventListener('pageshow', () => {
    let state;
    try {
      state = JSON.parse(sessionStorage.getItem(scrollKey));
      sessionStorage.removeItem(scrollKey);
    } catch {}
    if (state?.url !== location.href) return;
    // Rebuild the same fixture and visible groups before applying their scroll offsets.
    if (state.overseas && typeof overseasBoard !== 'undefined') overseasBoard.restore(state.overseas);
    for (const [name, x, y] of state.panels) {
      document.querySelector('[data-name="' + CSS.escape(name) + '"]')?.scrollTo(x, y);
    }
    // The two card grids use different row heights, so restore relative to the match.
    if (state.domestic) {
      const list = domesticList();
      const card = list?.querySelector('[data-node-id="'+CSS.escape(state.domestic.id)+'"]');
      if (card?.offsetWidth) list.scrollTop += card.getBoundingClientRect().top-list.getBoundingClientRect().top-state.domestic.offset;
    }
    window.scrollTo(state.x, state.y);
  });
})();

