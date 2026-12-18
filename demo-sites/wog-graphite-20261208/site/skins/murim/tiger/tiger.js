(() => {
  const art = document.querySelector('[data-name="카지노 타이틀 배너"] [data-name^="원본 영상 포스터"]');
  if (!art) return;
  const source = new URL('baekho.webp', document.currentScript.src).href;
  const sheet = new Image();
  sheet.onload = () => {
    const view = document.createElement('canvas');
    view.className = 'murim-baekho';
    view.setAttribute('aria-hidden', 'true');
    view.width = 552;
    view.height = 448;
    const ctx = view.getContext('2d');
    if (!ctx) return;
    ctx.scale(2,2);
    art.append(view);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let inView = false, timer, origin = 0, time = 0;
    const draw = frame => {
      // Keep the supporting paws fixed over the ledge, matching the Blender stride.
      const u = Math.min(1, (frame + 1) / 48);
      const x = 18 + (u * (1.2 - .2 * u)) * 47.7;
      ctx.clearRect(0,0,276,224);
      ctx.globalAlpha = Math.min(1, (frame + 1) / 14, (180 - frame) / 20);
      ctx.fillStyle = '#031b1a7a';
      ctx.beginPath();
      ctx.ellipse(x + 99, 174, 53, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(sheet, frame % 10 * 384, Math.floor(frame / 10) * 200, 384, 200,
                    x, 91.5, 180, 93.75);
    };
    const tick = () => {
      const frame = (performance.now() - origin) * 18 / 1000;
      draw(Math.floor(frame) % 180);
      timer = setTimeout(tick, (1 - frame % 1) * 1000 / 18 + 1);
    };
    const sync = () => {
      if (timer) {
        clearTimeout(timer);
        timer = 0;
        time = performance.now() - origin;
      }
      if (reduced.matches) draw(105);
      else if (inView && !document.hidden) {
        origin = performance.now() - time;
        tick();
      }
    };
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    }).observe(art);
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
  };
  sheet.src = source;
})();
