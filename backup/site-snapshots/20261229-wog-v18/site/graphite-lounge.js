(() => {
  const video = document.querySelector('.g-lounge-scene video');
  if (!video) return;

  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let inView = false;
  let unavailable = false;
  let retried = false;

  function showPoster() {
    if (!video.poster) video.poster = video.dataset.poster;
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
  }

  function fallback() {
    unavailable = true;
    showPoster();
  }

  function sync() {
    if (unavailable || !motion.matches) return showPoster();
    if (!inView || document.hidden) return video.pause();
    if (!video.hasAttribute('src')) {
      video.preload = 'auto';
      video.src = video.dataset.src;
      return;
    }
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
    video.play().catch(error => {
      if (error.name !== 'AbortError') fallback();
    });
  }

  // Let the page paint the first frame before starting the playback clock.
  video.addEventListener('loadeddata', () => {
    const start = () => requestAnimationFrame(() => requestAnimationFrame(sync));
    if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 350 });
    else start();
  });
  video.addEventListener('error', () => {
    const code = video.error?.code;
    if (!retried && (code === MediaError.MEDIA_ERR_NETWORK || code === MediaError.MEDIA_ERR_DECODE)) {
      retried = true;
      video.load();
    } else {
      fallback();
    }
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }).observe(video);
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
})();
