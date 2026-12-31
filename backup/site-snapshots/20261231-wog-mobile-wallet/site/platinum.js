// Only move the reflection over the lacquer. Layout and input belong to the hybrid skin.
(() => {
  const panel = document.querySelector('[data-name=gnbBgGradient]');
  if (!panel) return;
  const motion = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  let frame = 0, pointer;
  function reflect(event) {
    pointer = event.clientX;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const { left, width } = panel.getBoundingClientRect();
      if (width) panel.style.setProperty('--pt-light', Math.round((pointer - left) * panel.offsetWidth / width) + 'px');
    });
  }
  function sync() {
    if (motion.matches) {
      document.addEventListener('pointermove', reflect, { passive:true });
    } else {
      document.removeEventListener('pointermove', reflect);
      cancelAnimationFrame(frame);
      frame = 0;
      panel.style.removeProperty('--pt-light');
    }
  }
  motion.addEventListener('change', sync);
  sync();
})();
