(() => {
  const skins = { '1': 'graphite', '2': 'galaxy', '3': 'clear', '4': 'totoro', '5': 'yamato', '6': 'eclipse', '7': 'mechanica', '8': 'murim', '9': 'ocean', '0': 'noir', '-': 'goldrush' };
  const current = document.documentElement.dataset.skin || 'graphite';
  const root = new URL('.', document.currentScript.src);
  const page = location.pathname.split('/').pop() || 'index.html';
  const choiceKey = 'wog-display-skin';
  const scrollKey = 'wog-skin-scroll';

  function destination(skin) {
    const folder = skin === 'graphite' ? '' : 'skins/' + skin + '/';
    return new URL(folder + page + location.search + location.hash, root);
  }

  function restorePreference(directEntry = false) {
    let saved;
    try { saved = localStorage.getItem(choiceKey); } catch {}
    // Migrate the old second slot, including bookmarks to individual pages.
    if (saved === 'light' || current === 'light') {
      saved = skins['2'];
      try { localStorage.setItem(choiceKey, saved); } catch {}
    }
    // Opening a themed illustration directly should honor that URL.
    if (directEntry && ['galaxy', 'totoro', 'yamato', 'eclipse', 'mechanica', 'murim', 'ocean', 'noir', 'goldrush'].includes(current) && saved !== current) {
      try { localStorage.setItem(choiceKey, current); } catch {}
      return false;
    }
    if (saved && Object.values(skins).includes(saved) && saved !== current) {
      location.replace(destination(saved));
      return true;
    }
    return false;
  }
  if (restorePreference(true)) return;
  window.addEventListener('pageshow', event => { if (event.persisted) restorePreference(); });

  window.addEventListener('keydown', event => {
    const skin = skins[event.key];
    if (!skin || skin === current || event.repeat || event.defaultPrevented || event.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest('input, textarea, select, [role="textbox"]'))) return;

    event.preventDefault();
    const target = destination(skin);
    try { localStorage.setItem(choiceKey, skin); } catch {}
    const panels = [...document.querySelectorAll('[data-name]')]
      .filter(el => el.scrollTop || el.scrollLeft)
      .map(el => [el.dataset.name, el.scrollLeft, el.scrollTop]);
    try {
      sessionStorage.setItem(scrollKey, JSON.stringify({ url:target.href, x:scrollX, y:scrollY, panels }));
    } catch {}
    location.replace(target);
  });

  window.addEventListener('pageshow', () => {
    let state;
    try {
      state = JSON.parse(sessionStorage.getItem(scrollKey));
      sessionStorage.removeItem(scrollKey);
    } catch {}
    if (state?.url !== location.href) return;
    for (const [name, x, y] of state.panels) {
      document.querySelector('[data-name="' + CSS.escape(name) + '"]')?.scrollTo(x, y);
    }
    window.scrollTo(state.x, state.y);
  });
})();

