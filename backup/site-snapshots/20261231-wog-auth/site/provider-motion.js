function setupProviderMotion() {
  const signal = viewController.signal;
  const page = document.body.dataset.page;
  const adaptive = document.documentElement.dataset.hybrid === '1';
  const desktop = matchMedia(`(min-width: ${adaptive ? 1024 : 1025}px) and (hover: hover) and (pointer: fine)`);
  if (!desktop.matches) {
    if (adaptive) desktop.addEventListener('change', setupProviderMotion, {once:true, signal});
    return;
  }

  // Coordinates in the original 268 × 250 casino card. The logo and the
  // transparent character clip have independent anchors for each provider.
  const casino = {
    'TG Speed':         ['TG-Speed_pop', 46, 0, 54],
    'Cock Fight':       ['Cock-Fight_pop', 38, 8, 64],
    'Dowinn':           ['Dowinn_final_pop', 46, 0, 59],
    'DreamGame':        ['DreamGame_pop', 36, -8, 56, 1.05],
    'Royal Casino':     ['Royal-Casino_pop', 25, 0, 68],
    'Microgaming Live': ['Microgaming-Live_pop', 39, 44, 64],
    'Betgames.tv':      ['Betgames.tv_pop', 36, 0, 71],
    'BigGaming':        ['BigGaming_pop', 36, 0, 59],
    'SA Gaming':        ['SA-Gaming_pop', 41, 6, 51],
    'Sexy Casino':      ['Sexy-Casino_pop', 43, 0, 54],
    'Skywind':          ['Skywind_pop', 33, 0, 68],
    'XPG':              ['XPG_pop', 39, -6, 54],
    'Oriental Gaming':  ['Oriental-Gaming_pop', 22, 0, 52, 1.06],
    'Allbet Live':      ['Allbet Live_pop', 24, 0, 46],
    'Winfinity':        ['Winfinity_pop', 36, 2, 60],
    'Ezugi':            ['Ezugi_pop', 46, -8, 53, 1.07],
    'Pretty Gaming':    ['Pretty-Gaming_pop', 13, 0, 58],
    'Playtech Live':    ['Playtech-Live_pop', 41, 0, 62],
    'Hot Road':         ['Hot-Road_pop', 36, 0, 68],
    'HoGaming':         ['HoGaming_pop', 41, 0, 63]
  };
  const featuredFiles = { '에볼루션': 'evolution', '프라그마틱 플레이': 'pragmatic', 'PG소프트': 'pgsoft' };
  let active = null;

  function layer(parent, className, tag = 'div') {
    const el = document.createElement(tag);
    el.className = className;
    el.setAttribute('aria-hidden', 'true');
    parent.append(el);
    return el;
  }

  function stop() {
    if (!active) return;
    const { card, video } = active;
    active = null;
    card.classList.remove('motion-on', 'motion-playing');
    video.pause();
    if (video.readyState) video.currentTime = 0;
  }

  function casinoLayers(card, logo, title, featured, config, scale) {
    const bar = layer(card, 'motion-cta');
    if (featured) layer(bar, 'motion-live-dot', 'i');
    layer(bar, 'motion-cta-label', 'span').textContent = featured ? 'Live Play' : 'PLAY';
    const [, popoutX, brandX, logoY, logoScale = 1] = config || [];
    const box = featured ? [54, 27, 166, 69] :
      [84 + brandX - 92 * logoScale, logoY, 184 * logoScale, 76 * logoScale];
    for (const [i, key] of ['left', 'top', 'width', 'height'].entries()) {
      logo.style.setProperty('--hover-' + key, box[i] * scale + 'px');
    }
    title.style.setProperty('--brand-center', ((featured ? 137 : 93.5 + brandX) * scale) + 'px');

    if (featured) return card;
    const depth = layer(card, 'motion-depth');
    const print = layer(depth, 'motion-print');
    for (const child of [...card.children]) {
      if (![logo, title, bar, depth].includes(child)) print.append(child);
    }
    card.style.setProperty('--pop-x', popoutX * scale + 'px');
    if (card.offsetLeft + card.offsetWidth >= card.parentElement.clientWidth - 16) {
      card.style.setProperty('--pop-right', '-88');
    }
    return layer(card, 'motion-popout');
  }

  for (const card of document.querySelectorAll('.provider-card')) {
    const logo = card.querySelector('[data-name^="원본 제공사 로고"]');
    const title = [...card.children].find(el => el.querySelector(':scope > p'));
    const key = decodeURIComponent(logo.dataset.name.split(' · ').pop()).replace(/\.png$/i, '');
    const featured = key === 'logo';
    const config = casino[key];
    const filename = featured ? featuredFiles[card.dataset.name] : page === 'casino' ? config?.[0] : key;
    if (!filename || !title) continue;

    const scale = page === 'casino' ? card.offsetWidth / (featured ? 545 : 268) : 1;
    const style = getComputedStyle(card);
    card.style.setProperty('--frame-color', style.borderTopColor);
    card.style.setProperty('--frame-shadow', style.boxShadow);
    card.style.setProperty('--u', scale + 'px');
    card.dataset.motion = page + (featured ? '-featured' : '-standard');
    logo.classList.add('motion-logo');
    title.classList.add('motion-title');
    const host = page === 'casino' ? casinoLayers(card, logo, title, featured, config, scale) : card;
    const video = layer(host, 'motion-video', 'video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'none';
    video.addEventListener('playing', () => {
      if (active?.card === card && !video.paused) card.classList.add('motion-playing');
    });
    video.addEventListener('error', () => card.classList.remove('motion-playing'));

    function start() {
      if (active?.card === card || !desktop.matches || document.hidden || document.querySelector('dialog[open]')) return;
      stop();
      // The last column changes as the lobby reflows between four and six columns.
      if (adaptive && page === 'casino' && !featured) {
        const edge = card.parentElement.getBoundingClientRect().right - card.getBoundingClientRect().right;
        card.style.setProperty('--pop-right', edge <= 16 ? '-88' : '-64');
      }
      active = { card, video };
      card.classList.add('motion-on');
      if (!video.hasAttribute('src')) video.src = 'assets/card-hover/' + page + '/' + encodeURIComponent(filename) + '.webm';
      video.play().catch(() => {});
    }
    const leave = () => { if (active?.card === card) stop(); };
    card.addEventListener('pointerenter', start);
    card.addEventListener('pointerleave', leave);
    card.addEventListener('focus', () => { if (card.matches(':focus-visible')) start(); });
    card.addEventListener('blur', leave);
    card.addEventListener('click', leave);
  }
  onViewExit(stop);
  window.addEventListener('pagehide', stop, {signal});
  if (adaptive) desktop.addEventListener('change', stop, {signal});
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); }, {signal});
}
if (!primarySkin) setupProviderMotion();
