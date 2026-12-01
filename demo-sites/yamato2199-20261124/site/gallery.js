(() => {
  // Move the original card buttons so their artwork, selection and handlers travel together.
  function cardLayout(gallery) {
    const cards = [...gallery.querySelectorAll(':scope > button:not([data-name])')];
    const positions = cards.map(card =>
      [...card.classList].filter(token => token.startsWith('left-') || token.startsWith('top-'))
    );
    const afterCards = cards.at(-1).nextElementSibling;
    return {
      arrange(order) {
        order.forEach((index, position) => {
          const card = cards[index];
          for (const token of [...card.classList]) {
            if (token.startsWith('left-') || token.startsWith('top-')) card.classList.remove(token);
          }
          card.classList.add(...positions[position]);
          gallery.insertBefore(card, afterCards);
        });
      }
    };
  }

  const featuredPreview = document.querySelector('#featured-preview');
  featuredPreview.addEventListener('click', event => {
    if (event.target === featuredPreview) featuredPreview.close();
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let nextLightId = 0;

  function wireCardTilt(button, artwork) {
    const face = button.firstElementChild;
    const picture = artwork.querySelector('img');
    const frame = face.querySelector('[data-name="Image / ornate generated frame"]');
    face.classList.add('featured-face');
    const prism = document.createElement('div');
    prism.className = 'featured-prism';
    picture.replaceWith(prism);
    prism.append(picture);
    artwork.style.setProperty('--art-mask', 'url("' + picture.getAttribute('src') + '")');

    // Each card's reflection fades independently when the pointer moves to its neighbour.
    const lighting = document.querySelector('#featured-frame-light').content.cloneNode(true);
    const filter = lighting.querySelector('filter');
    filter.id = 'yamato-frame-light-' + ++nextLightId;
    const matrix = filter.querySelector('feColorMatrix');
    const normal = new Image();
    normal.className = 'featured-frame-relief';
    normal.alt = '';
    normal.src = './assets/states/' + button.dataset.yamatoCardRole + '-frame-normal.png';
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
    button.addEventListener('click', release);
  }

  function wireCard(button) {
    const isLive = button.dataset.yamatoCardRole.startsWith('live-');
    const artwork = button.querySelector(isLive ? '[data-name="Image / separated character"]' : '[data-name="Image / independent animation scene"]');
    const picture = artwork.querySelector('img');
    if (!isLive) wireCardTilt(button, artwork);
    const title = button.querySelector('p').textContent.trim();
    const logo = button.querySelector('[data-name="Provider / original supplied logo"] img');
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => {
      button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
      featuredPreview.querySelector('h2').textContent = title;
      featuredPreview.querySelector('.preview-art').src = picture.getAttribute('src');
      const previewLogo = featuredPreview.querySelector('.preview-provider-logo');
      previewLogo.hidden = !logo;
      if (logo) previewLogo.src = logo.getAttribute('src');
      featuredPreview.showModal();
    });
  }

  function mountFeatured(gallery) {
    const viewport = gallery.querySelector('[data-featured-pages]');
    const pages = Array.from(viewport.children);
    let index = 0;
    let steps = 0;
    let sliding = false;
    gallery.dataset.yamatoSlide = '1';
    async function turn(step) {
      steps += step;
      if (sliding) return;
      sliding = true;
      while (steps && gallery.isConnected && !gallery.closest('[inert]')) {
        const direction = Math.sign(steps);
        steps -= direction;
        const outgoing = pages[index];
        index = (index + direction + pages.length) % pages.length;
        const incoming = pages[index];
        outgoing.inert = true;
        incoming.inert = false;
        gallery.dataset.yamatoSlide = String(index + 1);
        if (!reducedMotion.matches) {
          outgoing.classList.add('sliding-out');
          const timing = {duration: 450, easing: 'cubic-bezier(.25,.1,.25,1)'};
          const leave = outgoing.animate([{transform:'translateX(0)'}, {transform:'translateX(' + -direction * 100 + '%)'}], timing);
          const enter = incoming.animate([{transform:'translateX(' + direction * 100 + '%)'}, {transform:'translateX(0)'}], timing);
          await Promise.allSettled([leave.finished, enter.finished]);
          outgoing.classList.remove('sliding-out');
        }
      }
      sliding = false;
    }
    const previous = gallery.querySelector('[data-name="Previous recommended scenes"]');
    const next = gallery.querySelector('[data-name="Next recommended scenes"]');
    previous.setAttribute('aria-label', '前のおすすめゲーム');
    next.setAttribute('aria-label', '次のおすすめゲーム');
    previous.addEventListener('click', () => turn(-1));
    next.addEventListener('click', () => turn(1));
  }

  function categoryButton(element) {
    if (element.tagName === 'BUTTON') return element;
    // Figma exports the initially selected category as a frame. It becomes selectable
    // after visiting another category and needs the same keyboard behavior as its peers.
    const button = document.createElement('button');
    for (const { name, value } of element.attributes) button.setAttribute(name, value);
    button.type = 'button';
    button.append(...element.childNodes);
    element.replaceWith(button);
    return button;
  }

  function mountSlots(gallery) {
    const orders = [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13],
      [9, 8, 7, 6, 5, 4, 3, 2, 1, 0, 13, 12, 11, 10],
      [2, 4, 6, 8, 0, 1, 3, 5, 7, 9, 12, 13, 10, 11]
    ];
    const layout = cardLayout(gallery);
    const buttons = [...gallery.querySelectorAll(':scope > [data-name^="Category button / "]')].map(categoryButton);
    const surfaces = buttons.map(button => button.querySelector('[data-name^="category-"]'));
    const selectedImage = surfaces[0].querySelector('img').getAttribute('src');
    const normalImage = surfaces[1].querySelector('img').getAttribute('src');

    function activate(index) {
      buttons.forEach((button, i) => {
        const selected = i === index;
        button.setAttribute('aria-pressed', String(selected));
        surfaces[i].dataset.name = selected ? 'category-selected' : 'category-normal';
        surfaces[i].querySelector('img').setAttribute('src', selected ? selectedImage : normalImage);
      });
      gallery.dataset.yamatoCategory = buttons[index].textContent.trim();
    }
    activate(0);
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      layout.arrange(orders[index]);
      activate(index);
    }));
  }

  function mountNotices(board, section) {
    const rows = [...board.querySelectorAll(':scope > [data-name^="Notice row / "]')];
    const templates = [...section.querySelectorAll('template[data-notice-article]')];
    board.dataset.yamatoNoticeView = 'list';
    rows.forEach((row, index) => row.addEventListener('click', () => {
      const fragment = templates[index].content.cloneNode(true);
      const back = fragment.querySelector('[data-name="Back to notice list"]');
      back.addEventListener('click', () => {
        board.replaceChildren(...rows);
        board.dataset.yamatoNoticeView = 'list';
        row.focus({ preventScroll: true });
      });
      board.replaceChildren(fragment);
      board.dataset.yamatoNoticeView = 'article-' + (index + 1);
      back.focus({ preventScroll: true });
    }));
  }

  const galleries = {
    home: ['3187:630', mountFeatured],
    slots: ['3188:967', mountSlots],
    notice: ['3189:1433', mountNotices]
  };

  window.YamatoGallery = {
    wireCard,
    mount(section, route) {
      const entry = galleries[route];
      if (!entry) return;
      const gallery = section.querySelector('[data-node-id="' + entry[0] + '"]');
      if (!gallery || gallery.dataset.yamatoGallery) return;
      entry[1](gallery, section);
      gallery.dataset.yamatoGallery = route;
    }
  };
})();
