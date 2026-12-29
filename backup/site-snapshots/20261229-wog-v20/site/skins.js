(() => {
  const skins = { '1': 'graphite', '2': 'clear', '3': 'hybrid', '4': 'dowon', '0': 'arena' };
  // Slot 0 stays reserved for Arena.
  const selectable = new Set([skins['1'], skins['2'], skins['3'], skins['4']]);
  const template = document.documentElement.dataset.skin || 'graphite';
  const root = new URL('.', document.currentScript.src);
  const page = location.pathname.split('/').pop().replace(/\.html$/, '');
  const choiceKey = 'wog-display-skin';
  const scrollKey = 'wog-skin-scroll';
  // Skins 3 and 4 share one layout and the same card/list controls.
  const hybridSlots = new Map([[skins['3'], '3'], [skins['4'], '4']]);
  const overseasPage = page === 'sports-overseas';
  const hybridTemplate = overseasPage ? 'clear' : 'graphite';
  const param = skins[new URLSearchParams(location.search).get('skin')];
  const requested = hybridSlots.has(param) ? param : null;
  let current = requested && template === hybridTemplate ? requested : template;

  function destination(skin) {
    const layout = hybridSlots.has(skin) ? hybridTemplate : skin;
    const folder = layout === 'graphite' ? '' : 'skins/' + layout + '/';
    if (skin==='arena' && !page && location.hash==='#events') return new URL(folder+'events',root);
    const url = skin!=='arena' && page==='events' ? new URL(folder+'#events',root) :
      new URL(folder + page + location.search + location.hash, root);
    if (hybridSlots.has(skin)) url.searchParams.set('skin',hybridSlots.get(skin));
    else if (requested) url.searchParams.delete('skin');
    return url;
  }

  function navigate(url) {
    // Several skins can share the same home URL, including #events.
    if (url.href===location.href) location.reload();
    else location.replace(url);
  }

  function restorePreference(directEntry = false) {
    let saved;
    try { saved = localStorage.getItem(choiceKey); } catch {}
    if (directEntry && requested && template!==hybridTemplate) {
      navigate(destination(requested));
      return true;
    }
    if (directEntry && !requested && template==='graphite' && !overseasPage && hybridSlots.has(saved)) {
      current=saved;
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
  if (hybridSlots.has(current)) document.documentElement.dataset.hybrid = hybridSlots.get(current);
  if (current===skins['4']) {
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('dowon.css?v=329db3bdcdc2',root);
    style.setAttribute('blocking','render');
    document.head.append(style);
    document.addEventListener('DOMContentLoaded', () => {
      const art = document.createElement('script');
      art.src = new URL('dowon.js?v=d249b2e51976',root);
      document.head.append(art);
    }, {once:true});
  }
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

