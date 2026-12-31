// Skin 1 only. Keep the existing rail, match list, market panel and ticket alive on resize.
(() => {
  const rail = document.querySelector('.g-left');
  const header = document.querySelector('[data-name="GNB v8"]');
  if (!rail || !header) return;
  const collapsed = matchMedia('(width < 1680px)');
  const toggle = document.createElement('button');
  toggle.className = 'desk-menu';
  toggle.type = 'button';
  toggle.title = '바로가기 및 검색';
  toggle.setAttribute('aria-label', toggle.title);
  toggle.popoverTargetElement = rail;
  function syncMenu() {
    if (collapsed.matches) {
      rail.popover = 'auto';
      header.prepend(toggle);
    } else {
      rail.removeAttribute('popover');
      toggle.remove();
    }
  }
  collapsed.addEventListener('change', syncMenu);
  syncMenu();
  // Hidden popovers report scrollTop as zero. Remember the offset while still visible.
  let menuTop = 0;
  rail.addEventListener('beforetoggle', event => {
    if (event.newState === 'closed') menuTop = rail.scrollTop;
  });
  rail.addEventListener('toggle', event => {
    if (event.newState === 'open') rail.scrollTop = menuTop;
  });
  function closeMenu() {
    if (rail.matches(':popover-open')) rail.hidePopover();
  }
  rail.addEventListener('click', event => {
    if (event.target.closest('a,.wog-control')) closeMenu();
  });
  rail.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.target.matches('input')) closeMenu();
  });

  function setupColumns() {
    const board = document.querySelector('.wog-center');
    if (!board) return;
    const signal = viewController.signal;
    const single = matchMedia('(width < 1248px)');
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'desk-back';
    back.textContent = '경기 목록';
    const showList = () => board.classList.remove('desk-detail');
    function syncColumns() {
      showList();
      if (single.matches) board.querySelector('.details .toolbar').prepend(back);
      else back.remove();
    }
    single.addEventListener('change', syncColumns, {signal});
    syncColumns();
    back.onclick = () => {
      showList();
      board.querySelector('#games .current .versus')?.focus({preventScroll:true});
    };
    // Selecting an odd stays in the list. Only a match or its more-markets link opens detail.
    board.addEventListener('click', event => {
      if (!single.matches) return;
      if (event.target.closest('.sport-bar [data-sport]')) showList();
      if (event.target.closest('#games .versus,#games .o-more,#games .markets-link')) {
        board.classList.add('desk-detail');
        back.focus({preventScroll:true});
      }
    });
    board.addEventListener('keydown', event => {
      if (event.key === 'Escape' && board.classList.contains('desk-detail') &&
          !event.target.matches('input') && !event.defaultPrevented) back.click();
    });
    rail.addEventListener('input', showList, {signal});
    rail.addEventListener('click', event => {
      if (event.target.closest('[data-highlight]')) showList();
    }, {signal});
  }
  document.addEventListener('wog:view', setupColumns);
  setupColumns();
})();
