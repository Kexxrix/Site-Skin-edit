(() => {
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const loops = [];
  function addVideo(layer, clip) {
    const img = first('YAMATO ART · ' + layer)?.querySelector('img');
    if (!img) return;
    const video = document.createElement('video');
    video.className = img.className + ' yamato-scene-video';
    video.dataset.clip = 'assets/yamato/video/' + clip + '.mp4';
    video.setAttribute('aria-hidden', 'true');
    video.defaultMuted = video.muted = video.loop = video.playsInline = true;
    video.preload = 'none';
    img.after(video);
    return video;
  }

  // home.js owns hover playback, the light effect and the reset on pointer leave.
  if (page === 'home') {
    for (const key of ['sports', 'inplay', 'esports', 'casino', 'minigame']) {
      addVideo('홈 바로가기 ' + key, 'shortcut-' + key);
    }
  }
  for (const [name, clip] of [['카지노', 'rail-casino'], ['슬롯', 'rail-slot']]) {
    const video = addVideo('좌측 레일 ' + name, clip);
    if (!video) continue;
    video.addEventListener('playing', () => {
      if (!video.paused) video.classList.add('is-playing');
    });
    for (const event of ['pause', 'waiting', 'error']) {
      video.addEventListener(event, () => video.classList.remove('is-playing'));
    }
    loops.push(video);
  }
  function sync() {
    for (const video of loops) {
      if (motion.matches && !document.hidden) {
        if (!video.hasAttribute('src') || video.error) video.src = video.dataset.clip;
        video.play().catch(() => {});
      } else {
        video.pause();
        video.classList.remove('is-playing');
      }
    }
  }
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { for (const video of loops) video.pause(); });
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();
})();
