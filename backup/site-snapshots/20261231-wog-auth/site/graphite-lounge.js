function setupLounge() {
  const video = document.querySelector('.g-lounge-scene video');
  if (!video) return;

  const signal = viewController.signal;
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
    if (signal.aborted) return;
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
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  });
  // Let smaller screens paint the first frame even if the WebM decoder is slow to start.
  if (document.documentElement.dataset.hybrid === '1' && matchMedia('(width < 1024px)').matches) {
    showPoster();
    if (document.readyState === 'complete') observer.observe(video);
    else window.addEventListener('load', () => observer.observe(video), {once:true,signal});
  } else observer.observe(video);
  motion.addEventListener('change', sync, {signal});
  document.addEventListener('visibilitychange', sync, {signal});
  onViewExit(() => { observer.disconnect(); video.pause(); });
}
if (!primarySkin) setupLounge();
