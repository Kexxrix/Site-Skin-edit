(() => {
  'use strict';
  // The shared app handles click, keyboard activation, focus and dismissal.
  for (const card of document.querySelectorAll('.e-providers .e-art')) {
    const frame = document.createElement('div');
    frame.className = 'mc-hardware';
    frame.setAttribute('aria-hidden', 'true');
    for (const part of ['pin', 'pin', 'pin', 'pin', 'lightbar', 'vent', 'vent', 'rail']) {
      const piece = document.createElement('i');
      piece.className = 'mc-' + part;
      frame.append(piece);
    }
    card.append(frame);

    // Render the exact same sheet region in the provider preview, using the logo supplied by app.js.
    card.addEventListener('click', () => {
      const logo = document.querySelector('.wog-dialog[open] > img');
      if (!logo) return;
      const panel = document.createElement('div');
      panel.className = 'mc-preview';
      panel.style.setProperty('--facets', card.style.getPropertyValue('--facets'));
      const scene = card.querySelector('.lx-window').cloneNode(true);
      const brand = document.createElement('div');
      brand.className = 'lx-signet';
      logo.replaceWith(panel);
      brand.append(logo);
      const bezel = frame.cloneNode(true);
      bezel.querySelector('.mc-rail').remove();
      panel.append(scene, brand, bezel);
    });
  }
})();

