/* Ocean Paradise • 24 individual Blender poses per species, six across.
   The schedules offset encounters, keeping most of the water open between passes. */
(() => {
  'use strict';
  const base = new URL('visitors/', document.currentScript.src);
  const sin = Math.sin, tau = Math.PI * 2;
  const speeds = { turtle:2.28, dolphin:1.36, shark:1.84, manta:2.55, jelly:3.05, whale:3.27, gold:3.27 };
  // Species, start, crossing time, vertical centre, width, direction and opacity.
  // The narrow sports landscape keeps all swimmers away from the league buttons.
  const strip = [
    ['turtle', -6.0, 18, .466, 1.19, -1, 1],
    ['dolphin', 8, 9.3, .44, 1.17, 1, .94],
    ['dolphin', 9.4, 9.6, .63, .82, 1, .79],
    ['manta', 15, 16.5, .53, 1.28, -1, .96],
    ['shark', 27, 13, .5, 1.74, -1, .89],
    ['jelly', 37, 15, .56, 1.28, 1, .90],
    ['jelly', 38.6, 15, .37, .86, 1, .74],
    ['turtle', 48, 15.8, .47, 1.13, 1, .95],
    ['whale', 60, 14.4, .50, 1.74, -1, .95],
    ['dolphin', 71, 8.5, .58, 1.28, 1, .92],
    ['dolphin', 72.3, 8.8, .36, .84, 1, .83]
  ];
  const ocean = [
    ['whale', -11, 31, .39, .55, -1, .91],
    ['jelly', -4, 20, .69, .148, 1, .94],
    ['jelly', -1.6, 21, .76, .094, 1, .71],
    ['dolphin', 12, 16, .59, .238, 1, .90],
    ['dolphin', 14.7, 16.4, .64, .178, 1, .80],
    ['manta', 23, 28, .35, .29, -1, .83],
    ['turtle', 32, 29, .72, .151, 1, .98],
    ['shark', 47, 22, .32, .32, 1, .78],
    ['jelly', 54, 24, .63, .127, -1, .91],
    ['jelly', 57.4, 21.5, .70, .091, -1, .76],
    ['gold', 65, 30, .42, .525, 1, .91],
    ['turtle', 75, 28, .68, .163, -1, .93],
    ['manta', 90, 24, .27, .24, 1, .86],
    ['dolphin', 98, 14.8, .74, .235, -1, .94],
    ['dolphin', 100.1, 14.5, .59, .193, -1, .85],
    ['shark', 106, 20, .55, .272, -1, .76]
  ];

  // Both render paths follow the same routes and species order.
  window.OceanRoutes = {speeds,strip,ocean};
  window.OceanVisitors = (canvas, options = {}) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const ribbon = options.kind === 'strip';
    const route = ribbon ? strip : ocean;
    const period = ribbon ? 84 : 128;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const images = new Map();
    let visible = false, closed = false, w = 0, h = 0;
    let seconds = 0, last = 0, frame = 0, due = 0;

    function sheet(species) {
      if (!images.has(species)) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => { if (motion.matches && visible && !closed) paint(); };
        img.src = new URL(species + '.webp', base).href;
        images.set(species, img);
      }
      return images.get(species);
    }

    function paint() {
      ctx.clearRect(0, 0, w, h);
      const active = new Set();
      for (const [species, start, length, level, size, direction, opacity] of route) {
        const t = (seconds - start + period) % period;
        // Fetch shortly before entering. Release completed atlases to limit decoded memory.
        if (t > length && (motion.matches || t < period - 1.2)) continue;
        active.add(species);
        const img = sheet(species);
        if (t > length || !img.complete || !img.naturalWidth) continue;

        const age = t / length;
        const progress = direction > 0 ? age : 1 - age;
        const sw = img.naturalWidth / 6, sh = img.naturalHeight / 4;
        const dw = size * (ribbon ? h : Math.min(w, 2.1*h)) * (.92 + .08*sin(age*Math.PI));
        const dh = dw * sh / sw;
        const phase = (t / speeds[species] + Math.abs(start) * .134) % 1;
        const f = Math.floor(phase * 24);
        const cetacean = species === 'dolphin';
        const jelly = species === 'jelly';
        const arc = tau * age * (cetacean ? 1.4 : .68) + start;
        const x = ribbon ? w * (.458 + .566 * progress) : (w + dw) * progress - dw/2;
        const y = level * h + sin(arc)*h*(ribbon ? .034 : .061) +
          sin(phase*tau) * dh * (cetacean ? .055 : .016) - (jelly && !ribbon ? (age-.5)*.45*h : 0);
        const rotation = jelly ? -.34 + .11*sin(arc) : .052*Math.cos(arc) + (cetacean ? .088 : .026)*sin(phase*tau);
        const fade = Math.min(1, age*7.5, (1-age)*7.5);
        ctx.save();
        ctx.globalAlpha = opacity * fade;
        ctx.translate(x, y);
        ctx.scale(jelly ? direction : -direction, 1);
        ctx.rotate(rotation);
        // Only the golden visitor scatters warm caustic light through the water.
        if (species === 'gold') {
          ctx.save();
          ctx.scale(dw, dh);
          const bloom = ctx.createRadialGradient(0, 0, .08, 0, 0, .66);
          bloom.addColorStop(0, 'rgba(255,206,78,.36)');
          bloom.addColorStop(.55, 'rgba(255,204,76,.18)');
          bloom.addColorStop(1, 'rgba(252,192,57,0)');
          ctx.fillStyle = bloom;
          ctx.fillRect(-.67, -.67, 1.34, 1.34);
          ctx.fillStyle = '#fffac2';
          for (let n = 0; n < 29; n++) {
            const d = (n * .613 + t * .162) % 1;
            const xe = -.39 + d * 1.08;
            const ye = sin(n * 3.8 + t * .35) * (.19 + .29 * d) - .19 * d;
            ctx.globalAlpha = fade * sin(d * Math.PI) * (.57 + .4 * sin(t * 2.9 + n));
            ctx.beginPath();
            ctx.ellipse(xe, ye, .002, .004, 0, 0, tau);
            ctx.fill();
          }
          ctx.restore();
        }
        ctx.drawImage(img, (f%6)*sw, Math.floor(f/6)*sh, sw, sh, -dw/2, -dh/2, dw, dh);
        ctx.restore();
      }
      for (const [key, img] of images) {
        if (!active.has(key)) {
          img.onload = null;
          images.delete(key);
        }
      }
    }

    function tick(now) {
      if (closed || !visible || document.hidden || motion.matches) return;
      if (now >= due) {
        seconds = (seconds + Math.min(120, now-last)/1000) % period;
        last = now;
        due += 1000 / 24;
        if (due < now) due = now + 1000 / 24;
        paint();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      if (closed || !visible || document.hidden || !w || !h) return;
      paint();
      if (!motion.matches) {
        last = performance.now();
        due = last + 1000 / 24;
        frame = requestAnimationFrame(tick);
      }
    }
    function resize() {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, ribbon ? 1.8 : 1.2, 2048 / Math.max(1,rect.width));
      w = canvas.width = Math.round(rect.width * ratio);
      h = canvas.height = Math.round(rect.height * ratio);
      sync();
    }
    const size = new ResizeObserver(resize);
    const view = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    size.observe(canvas);
    view.observe(canvas);
    motion.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      closed = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      for (const img of images.values()) img.onload = null;
      images.clear();
      ctx.clearRect(0,0,w,h);
      motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  };
})();
