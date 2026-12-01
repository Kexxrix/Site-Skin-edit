(() => {
  'use strict';

  const routes = ['home', 'live', 'slots', 'notice'];
  const names = ['おすすめゲーム', 'ライブカジノ', 'スロットゲーム', 'お知らせ'];
  const navSelector = '[data-name="Navigation / four image menus"]';
  const headerSelector = '[data-name="P45 / Shared account header"]';
  const cardSelector = '[data-name="Visual / generated imagery and editable labels"]';
  const pages = new Map();
  const backgroundHost = document.querySelector('#background-host');
  const pageHost = document.querySelector('#page-host');
  const navHost = document.querySelector('#navigation-host');
  const headerHost = document.querySelector('#header-host');
  const guide = document.querySelector('#account-guide');
  const status = document.querySelector('#status');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = '';

  function sizeStage() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty('--stage-scale', String(scale));
  }
  sizeStage();
  window.addEventListener('resize', sizeStage);

  async function loadTemplate(path) {
    const response = await fetch('./screens/' + path + '.html');
    if (!response.ok) throw new Error('Screen ' + path + ': ' + response.status);
    const template = document.createElement('template');
    template.innerHTML = await response.text();
    return template.content;
  }

  function addHomeStarlight(background) {
    // Centres of individual stars in the 1920×1080 home backdrop, in source pixels.
    const stars = [
      [72, 115], [204, 128], [457, 122], [715, 143], [972, 183], [1055, 275],
      [896, 300], [527, 383], [39, 504], [1838, 558], [1860, 731],
      [867, 226], [27, 243], [1191, 109], [107, 585], [1129, 196]
    ];
    const sky = document.createElement('div');
    sky.className = 'home-starlight';
    for (const [index, [x, y]] of stars.entries()) {
      const star = document.createElement('span');
      star.style.left = x + 'px';
      star.style.top = y + 'px';
      star.style.animationDuration = (3.9 + (index % 5) * .5) + 's';
      star.style.animationDelay = -(index * 2.37) + 's';
      sky.append(star);
    }
    background.append(sky);
  }

  function syncNavigation(nav) {
    let dock = navHost.firstElementChild;
    if (!dock) {
      dock = nav.cloneNode(false);
      for (const [index, route] of routes.entries()) {
        const link = document.createElement('a');
        link.href = '#' + route;
        link.setAttribute('aria-label', names[index]);
        dock.append(link);
      }
      navHost.append(dock);
    }
    Array.from(nav.children).forEach((model, index) => {
      const link = dock.children[index];
      link.className = model.className;
      link.dataset.nodeId = model.dataset.nodeId;
      if (routes[index] === current) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
      link.replaceChildren(...model.childNodes);
    });
    nav.remove();
  }

  function wireCards(scene, route) {
    scene.querySelectorAll(cardSelector).forEach(visual => {
      let role = 'featured';
      if (route === 'slots') role = visual.classList.contains('h-[146px]') ? 'slot-wide' : 'slot-portrait';
      if (route === 'live') {
        if (visual.classList.contains('h-[540px]')) role = 'live-tall';
        else role = visual.classList.contains('w-[440px]') ? 'live-wide' : 'live-small';
      }
      const button = visual.parentElement;
      button.dataset.yamatoCardRole = role;
      window.YamatoGallery.wireCard(button);
    });
  }

  function showRoute() {
    const hash = location.hash.slice(1);
    const route = routes.includes(hash) ? hash : 'home';
    if (!routes.includes(hash)) history.replaceState(null, '', '#home');
    if (current === route) return;
    if (guide.open) guide.close();
    const preview = document.querySelector('#featured-preview');
    if (preview.open) preview.close();
    pageHost.querySelectorAll(':scope > .scene[inert]').forEach(scene => scene.remove());
    const old = pageHost.lastElementChild;
    const backwards = routes.indexOf(route) < routes.indexOf(current);
    current = route;
    const scene = document.createElement('section');
    scene.className = 'scene';
    scene.dataset.route = route;
    scene.setAttribute('aria-label', names[routes.indexOf(route)]);
    scene.append(pages.get(route).cloneNode(true));
    const background = scene.querySelector('[data-name^="Background /"]');
    if (route === 'home') addHomeStarlight(background);
    const lastBackground = backgroundHost.lastElementChild;
    if (lastBackground) backgroundHost.replaceChildren(lastBackground);
    backgroundHost.append(background);
    const header = scene.querySelector(headerSelector);
    if (headerHost.firstElementChild) header.remove();
    else headerHost.append(header);
    syncNavigation(scene.querySelector(navSelector));
    wireCards(scene, route);
    window.YamatoGallery.mount(scene, route);
    pageHost.append(scene);
    document.title = names[routes.indexOf(route)] + ' | 宇宙戦艦ヤマト2199';
    if (!old) return;
    old.inert = true;
    old.setAttribute('aria-hidden', 'true');
    if (motion.matches) {
      old.remove();
      lastBackground.remove();
      return;
    }
    const offset = backwards ? -1080 : 1080;
    background.animate([{opacity: 0}, {opacity: 1}], {duration: 700, easing: 'ease-in-out'})
      .finished.then(() => lastBackground.remove());
    old.animate([{translate: '0 0', opacity: 1}, {translate: '0 ' + -offset + 'px', opacity: 0.15}],
      {duration: 380, easing: 'cubic-bezier(.65,0,.35,1)', fill: 'forwards'})
      .finished.then(() => old.remove());
    scene.animate([{translate: '0 ' + offset + 'px', opacity: 0.4}, {translate: '0 0', opacity: 1}],
      {duration: 460, easing: 'cubic-bezier(.22,1,.36,1)'});
  }

  headerHost.addEventListener('click', event => {
    if (event.target.closest('button') && !guide.open) guide.showModal();
  });
  guide.addEventListener('click', event => {
    if (event.target === guide || event.target.closest('[data-name="Close overlay"]')) guide.close();
  });

  async function start() {
    const [screens, account] = await Promise.all([
      Promise.all(routes.map(route => loadTemplate(route))),
      loadTemplate('variants/account-guide')
    ]);
    routes.forEach((route, index) => pages.set(route, screens[index]));
    guide.append(account);
    window.addEventListener('hashchange', showRoute);
    showRoute();
  }
  start().catch(error => {
    console.error(error);
    status.textContent = '画面を読み込めませんでした。ページを再読み込みしてください。';
  });
})();
