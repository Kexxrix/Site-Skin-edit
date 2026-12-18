(() => {
  // Key by the still so repeated placements always use the same footage.
  const clips = {
    'image-casino-poster-webp-0f79a7de33db76.png': 'game-rain',
    'image-casino-evolution-c83ab9c840dc11.png': 'game-soot',
    'image-shortcut-inplay-688c1c078f8092.png': 'game-catbus',
    'image-shortcut-esports-f6b78a761451c4.png': 'acorn-sprouts',
    'image-shortcut-casino-c17afaefeab35c.png': 'rainy-veranda',
    'image-shortcut-minigame-38c9cbaab01865.png': 'dew-garden',
    'image-slot-microgaming-cba0ded68d6070.png': 'mei-grass-tunnel'
  };
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const desktop = matchMedia('(min-width: 1025px) and (hover: hover) and (pointer: fine)');
  const loops = [];
  let active;
  function play(video) {
    if (!video.hasAttribute('src') || video.error) video.src = video.dataset.clip;
    video.play().catch(() => {});
  }
  function stop() {
    if (!active) return;
    active.classList.remove('is-playing');
    active.pause();
    if (active.readyState) active.currentTime = 0;
    active = null;
  }
  for (const img of document.querySelectorAll('img[src^="assets/totoro/"]')) {
    const clip = clips[img.getAttribute('src').split('/').pop()];
    if (!clip) continue;
    const shortcut = img.closest('[data-name^="IMAGE · shortcut-"]');
    const card = img.closest('.provider-card');
    const loop = img.closest('[data-name="quick-movie-video"], [data-name="06 · 카지노 및 슬롯"]');
    if (!shortcut && !card && !loop) continue;
    const video = document.createElement('video');
    video.className = img.className + ' forest-scene-video';
    video.dataset.clip = 'assets/totoro/video/' + clip + '.mp4';
    video.setAttribute('aria-hidden', 'true');
    video.defaultMuted = video.muted = video.loop = video.playsInline = true;
    video.preload = 'none';
    // Share the still's crop and keep all lettering and gradients above it.
    img.after(video);
    if (shortcut) continue; // home.js uses the existing WOG hover interaction.
    video.addEventListener('playing', () => {
      if (!video.paused) video.classList.add('is-playing');
    });
    for (const event of ['pause', 'waiting', 'error']) {
      video.addEventListener(event, () => video.classList.remove('is-playing'));
    }
    if (loop) { loops.push(video); continue; }
    function start() {
      if (active === video || !motion.matches || !desktop.matches || document.hidden || document.querySelector('dialog[open]')) return;
      stop();
      active = video;
      play(video);
    }
    const leave = () => { if (active === video) stop(); };
    card.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') start(); });
    card.addEventListener('focus', () => { if (card.matches(':focus-visible')) start(); });
    for (const event of ['pointerleave', 'pointercancel', 'blur', 'click']) card.addEventListener(event, leave);
  }
  function sync() {
    stop();
    for (const video of loops) {
      if (motion.matches && !document.hidden) play(video);
      else { video.pause(); video.classList.remove('is-playing'); }
    }
  }
  motion.addEventListener('change', sync);
  desktop.addEventListener('change', stop);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { stop(); for (const video of loops) video.pause(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();
})();
