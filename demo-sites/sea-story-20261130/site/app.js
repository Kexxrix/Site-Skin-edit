(() => {
  'use strict';

  const screen = document.getElementById('screen');
  const guide = document.getElementById('account-guide');
  const backdrops = document.getElementById('backdrops');
  const outgoing = document.getElementById('outgoing');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const titles = {home: 'おすすめゲーム', live: 'ライブカジノ', slots: 'スロットゲーム', notice: 'お知らせ'};
  // The three orders are the Popular, New and Demo variants of the Figma gallery.
  const slotOrders = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 13, 12, 11, 10],
    [2, 4, 6, 8, 0, 1, 3, 5, 7, 9, 12, 13, 10, 11]
  ];
  let route, places, cards, slide, activeArticle;
  let listRows, carousel, nextLightId = 0;
  let stopPortraitRotation;

  function resize() {
    document.documentElement.style.setProperty('--scale', Math.min(innerWidth / 1920, innerHeight / 1080));
  }

  function syncDock(scene) {
    const model = scene.querySelector('nav');
    const dock = document.querySelector('#stage > nav');
    if (!dock) {
      screen.after(model);
      return;
    }
    Array.from(model.children).forEach((next, index) => {
      const link = dock.children[index];
      if (link.hasAttribute('aria-current') === next.hasAttribute('aria-current')) return;
      link.className = next.className;
      if (next.hasAttribute('aria-current')) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
      link.replaceChildren(...next.childNodes);
      if (link.hasAttribute('aria-current') && !reducedMotion.matches) {
        link.firstElementChild.animate([{scale: '.985', filter: 'brightness(1.38)'}, {scale: '1.04', offset: .36}, {scale: '1'}],
          {duration: 500, easing: 'ease-out'});
      }
    });
    model.remove();
  }

  function addBubbles(background) {
    const layer = document.createElement('div');
    layer.className = 'sea-bubbles';
    const bubbles = [[65,315,10], [136,550,15], [219,470,7], [339,537,11],
      [621,528,8], [867,347,11], [957,511,7], [1057,394,14], [1150,234,8],
      [1580,201,9], [1727,434,13], [1818,290,8], [1860,575,15], [1901,392,6]];
    bubbles.forEach(([x, y, size], i) => {
      const bubble = document.createElement('i');
      bubble.style.left = x + 'px';
      bubble.style.top = y + 'px';
      bubble.style.width = bubble.style.height = size + 'px';
      bubble.style.animationDuration = (5 + i % 4) + 's';
      bubble.style.animationDelay = -(i * 1.31) + 's';
      layer.append(bubble);
    });
    background.append(layer);
  }

  function startPortraitRotation(hero) {
    const portraits = Array.from(hero.children);
    const pick = options => options[Math.floor(Math.random() * options.length)];
    let current = pick(portraits);
    const shown = new Set([current]);
    let timer;
    current.classList.add('is-current');

    function schedule() {
      clearTimeout(timer);
      if (!document.hidden) timer = setTimeout(swap, 10_000);
    }

    function swap() {
      const available = portraits.filter(image => image !== current && image.complete && image.naturalWidth > 0);
      if (available.length) {
        if (available.every(image => shown.has(image))) shown.clear();
        const next = pick(available.filter(image => !shown.has(image)));
        hero.classList.add('rotating');
        current.classList.remove('is-current');
        next.classList.add('is-current');
        current = next;
        shown.add(next);
      }
      schedule();
    }

    document.addEventListener('visibilitychange', schedule);
    const firstFrame = requestAnimationFrame(schedule);
    return () => {
      cancelAnimationFrame(firstFrame);
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', schedule);
    };
  }

  function switchScene(scene, previousRoute) {
    const old = screen.firstElementChild;
    const background = scene.querySelector('[data-name^="Background /"]');
    if (route === 'home') addBubbles(background);
    const lastBackground = backdrops.lastElementChild;
    if (lastBackground) {
      for (const animation of lastBackground.getAnimations()) animation.finish();
      backdrops.replaceChildren(lastBackground);
    }
    backdrops.append(background);
    outgoing.replaceChildren();
    if (old) outgoing.append(old);
    screen.replaceChildren(scene);
    if (!old || reducedMotion.matches) {
      outgoing.replaceChildren();
      lastBackground?.remove();
      return;
    }
    const routes = Object.keys(titles);
    const offset = routes.indexOf(route) < routes.indexOf(previousRoute) ? -1080 : 1080;
    const fade = background.animate([{opacity: 0}, {opacity: 1}], {duration: 700, easing: 'ease-in-out'});
    fade.finished.then(() => lastBackground.remove(), () => lastBackground.remove());
    const exit = old.animate([{translate: '0 0', opacity: 1}, {translate: '0 ' + -offset + 'px', opacity: .15}],
      {duration: 380, easing: 'cubic-bezier(.65,0,.35,1)'});
    exit.finished.then(() => old.remove(), () => old.remove());
    scene.animate([{translate: '0 ' + offset + 'px', opacity: .4}, {translate: '0 0', opacity: 1}],
      {duration: 460, easing: 'cubic-bezier(.22,1,.36,1)'});
  }

  function render() {
    const key = location.hash.slice(1);
    const previousRoute = route;
    route = Object.hasOwn(titles, key) ? key : 'home';
    if (route === previousRoute) return;
    stopPortraitRotation?.();
    if (guide.open) guide.close();
    const template = document.getElementById('screen-' + route);
    const scene = template.content.firstElementChild.cloneNode(true);
    syncDock(scene);
    switchScene(scene, previousRoute);
    screen.dataset.route = route;
    document.title = titles[route] + ' | 海物語 SEA STORY';
    places = Array.from(screen.querySelectorAll('[data-place]'));
    cards = places.map(place => place.firstElementChild);
    for (const card of cards) wireCardTilt(card);
    carousel = route === 'home' ? mountCarousel() : null;
    slide = 0;
    activeArticle = 0;
    listRows = null;
    stopPortraitRotation = route === 'home' ? startPortraitRotation(scene.querySelector('.featured-hero')) : null;
  }

  function wireCardTilt(button) {
    const artwork = button.querySelector('[data-name="Image / independent animation scene"]');
    const face = button.firstElementChild;
    const picture = artwork.querySelector('img');
    const frame = face.querySelector('[data-frame]');
    face.classList.add('featured-face');
    const prism = document.createElement('div');
    prism.className = 'featured-prism';
    picture.replaceWith(prism);
    prism.append(picture);

    // Each card's reflection fades independently when the pointer moves to its neighbour.
    const lighting = document.querySelector('#frame-light').content.cloneNode(true);
    const filter = lighting.querySelector('filter');
    filter.id = 'sea-frame-light-' + ++nextLightId;
    const matrix = filter.querySelector('feColorMatrix');
    const normal = new Image();
    normal.className = 'frame-relief';
    normal.alt = '';
    normal.src = 'assets/' + button.dataset.card + '-frame-relief.png';
    normal.style.filter = 'url(#' + filter.id + ')';
    frame.after(normal);
    face.append(lighting);

    let pendingFrame = 0, pointerX = 0, pointerY = 0;
    function paint() {
      pendingFrame = 0;
      const bounds = button.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, 2 * (pointerX - bounds.left) / bounds.width - 1));
      const y = Math.max(-1, Math.min(1, 2 * (pointerY - bounds.top) / bounds.height - 1));
      const radius = Math.max(1, Math.hypot(x, y));
      face.style.setProperty('--tilt-x', 16 * y / radius + 'deg');
      face.style.setProperty('--tilt-y', -16 * x / radius + 'deg');
      face.style.setProperty('--light-x', (50 + 50 * x) + '%');
      face.style.setProperty('--light-y', (50 + 50 * y) + '%');
      face.style.setProperty('--spectrum-x', (50 + (42 * x + 18 * y) / radius) + '%');
      const lx = .87 * x - .16, ly = -.87 * y + .22, lz = .88;
      const length = Math.hypot(lx, ly, lz);
      const channel = [2*lx/length, 2*ly/length, 2*lz/length, 0, -(lx+ly+lz)/length].join(' ');
      matrix.setAttribute('values', [channel, channel, channel, '0 0 0 1 0'].join(' '));
      button.classList.add('tracking-light');
    }
    function track(event) {
      if (!event.isPrimary || event.pointerType === 'touch' || reducedMotion.matches) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!pendingFrame) pendingFrame = requestAnimationFrame(paint);
    }
    function release() {
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
      button.classList.remove('tracking-light');
    }
    button.addEventListener('pointerenter', track);
    button.addEventListener('pointermove', track);
    button.addEventListener('pointerleave', release);
    button.addEventListener('pointercancel', release);
  }

  function mountCarousel() {
    const first = places[0], last = places.at(-1);
    const step = places[1].offsetLeft - first.offsetLeft;
    const viewport = document.createElement('div');
    viewport.className = 'carousel-window';
    Object.assign(viewport.style, {left: first.offsetLeft + 'px', top: first.offsetTop + 'px',
      width: (last.offsetLeft + last.offsetWidth - first.offsetLeft) + 'px', height: first.offsetHeight + 'px'});
    const track = document.createElement('div');
    track.className = 'carousel-track';
    track.style.gap = (step - first.offsetWidth) + 'px';
    first.before(viewport);
    viewport.append(track);
    track.append(...places);
    return {track, viewport, step};
  }

  function orderCards(order) {
    for (const [slot, index] of order.entries()) {
      const card = cards[index];
      card.setAttribute('aria-pressed', 'false');
      places[slot].append(card);
    }
  }

  function stepCarousel(direction) {
    const {track, viewport, step} = carousel;
    const edge = direction > 0 ? places[0] : places.at(-1);
    const visual = reducedMotion.matches ? null : edge.firstElementChild.firstElementChild.cloneNode(true);
    for (const animation of track.getAnimations()) animation.cancel();
    track.querySelector('.carousel-ghost')?.remove();
    slide = (slide + direction + cards.length) % cards.length;
    orderCards(cards.map((_, i) => (i + slide) % cards.length));
    if (!visual) {
      viewport.classList.remove('sliding');
      return;
    }
    visual.querySelectorAll('svg, .frame-relief').forEach(node => node.remove());
    visual.className = 'carousel-ghost';
    visual.setAttribute('aria-hidden', 'true');
    visual.style.left = (direction > 0 ? -step : places.length * step) + 'px';
    track.append(visual);
    viewport.classList.add('sliding');
    const movement = track.animate([{translate: direction * step + 'px 0'}, {translate: '0 0'}],
      {duration: 450, easing: 'cubic-bezier(.25,.1,.25,1)'});
    const finish = () => {
      if (visual.parentElement === track) viewport.classList.remove('sliding');
      visual.remove();
    };
    movement.finished.then(finish, finish);
  }

  function category(index) {
    for (const button of screen.querySelectorAll('[data-category]')) {
      const active = Number(button.dataset.category) === index;
      button.setAttribute('aria-pressed', String(active));
      button.querySelector('[data-category-art]').src = active ? 'assets/category-selected.png' : 'assets/category-normal.png';
    }
    orderCards(slotOrders[index]);
  }

  function article(number) {
    const board = screen.querySelector('#notice-board');
    if (number) {
      activeArticle = number;
      listRows = Array.from(board.children);
      const template = document.querySelector('template[data-notice-article="' + number + '"]');
      board.replaceChildren(template.content.cloneNode(true));
      board.querySelector('[data-back]').focus({preventScroll:true});
    } else {
      board.replaceChildren(...listRows);
      board.querySelector('[data-article="' + activeArticle + '"]').focus({preventScroll:true});
      activeArticle = 0;
    }
  }

  screen.addEventListener('click', event => {
    const control = event.target.closest('button');
    if (!control) return;
    if (control.hasAttribute('data-card')) {
      control.setAttribute('aria-pressed', String(control.getAttribute('aria-pressed') !== 'true'));
    } else if (control.hasAttribute('data-step')) {
      stepCarousel(Number(control.dataset.step));
    } else if (control.hasAttribute('data-category')) {
      category(Number(control.dataset.category));
    } else if (control.hasAttribute('data-article')) {
      article(Number(control.dataset.article));
    } else if (control.hasAttribute('data-back')) {
      article(0);
    }
  });

  document.getElementById('account-header').addEventListener('click', event => {
    if (event.target.closest('button')) guide.showModal();
  });
  guide.addEventListener('click', event => {
    if (event.target === guide || event.target.closest('[data-close]')) guide.close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && activeArticle && !guide.open) article(0);
  });
  window.addEventListener('resize', resize);
  window.addEventListener('hashchange', render);
  resize();
  render();
})();
