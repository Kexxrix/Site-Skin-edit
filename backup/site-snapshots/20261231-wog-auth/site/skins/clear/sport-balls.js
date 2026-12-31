'use strict';

function sportBall(id) {
  const img = new Image(22, 22);
  img.className = 'sport-ball';
  img.alt = '';
  img.draggable = false;
  img.src = 'skins/clear/balls/' + id + '.webp';
  return img;
}

// Request the vector sprite only if a sport image actually fails to load.
(() => {
  function fallback(img) {
    if (!img.matches('img.sport-ball')) return;
    const id = img.getAttribute('src')?.match(/^skins\/clear\/balls\/([a-z-]+)\.webp$/)?.[1];
    if (!id) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'sport-glyph');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    use.setAttribute('href', 'skins/clear/sport-icons.svg?v=295797c00dd5#' + id);
    svg.append(use);
    img.replaceWith(svg);
  }
  document.addEventListener('error', e => {
    if (e.target instanceof HTMLImageElement) fallback(e.target);
  }, true);
  for (const img of document.querySelectorAll('img.sport-ball')) {
    if (img.complete && !img.naturalWidth) fallback(img);
  }
})();
