'use strict';

// sports.js has already attached the original match, market and ticket keys.
(() => {
  const list = first('리그별 경기 목록 · 전체');
  const filters = first('종목 필터');
  const tabs = all('.g-sport', filters);
  const cards = all('.fixture-card', list);
  const scroller = list.parentElement;
  const panel = scroller.parentElement;
  const hybrid = document.documentElement.hasAttribute('data-hybrid');
  const search = query.get('q')?.trim().toLocaleLowerCase();
  const results = [];
  const node = (tag, className, content) => {
    const el = document.createElement(tag);
    el.className = className;
    if (content) el.textContent = content;
    return el;
  };
  const slug = img => img.getAttribute('src').split('/').pop().split('.')[0];

  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', '종목 선택');

  function team(card, side) {
    const source = card.querySelector('.fixture-' + side);
    const name = words(source);
    const crest = source.querySelector('img');
    crest.classList.remove('crest-contrast');
    crest.classList.add(slug(crest));
    const club = node('div', 'team');
    club.append(crest, node('span', 'fixture-' + side, name));
    return club;
  }

  function scoreboard(card, league, emblem) {
    const board = node('div', 'scoreboard');
    const info = node('div', 'game-info');
    const title = node('h3', '');
    const [day, hour] = words(card.querySelector('.g-kickoff')).split(' ');
    const time = node('time', 'g-kickoff', day + ' ');
    time.dateTime = day + 'T' + hour;
    time.append(node('strong', '', hour));
    title.append(emblem, node('span', 'fixture-league', league));
    info.append(title, time);
    const versus = node('div', 'versus');
    const score = node('div', 'score');
    const vs = node('img', '');
    vs.alt = 'VS';
    vs.src = 'assets/graphite-home/korea88/VS.png';
    score.append(vs);
    versus.append(team(card, 'home'), score, team(card, 'away'));
    board.append(info, versus);
    return board;
  }

  function markets(card) {
    const rows = node('div', 'markets');
    const odds = all('.g-odd', card);
    if (!odds.length) {
      const missing = all('[data-name$="배당 미표시"]', card).map(words);
      rows.classList.add('d-no-odds');
      rows.append(node('strong', '', '배당 미제공'), node('span', '', missing.join('   ·   ')));
      return rows;
    }
    const handicap = card.querySelector('[data-name*="핸디캡"]');
    const total = card.querySelector('[data-name^="언더/오버"]');

    // Keep the live controls, their unabridged team names and the original decimal values.
    function pick(el, label) {
      el.className = 'g-odd wog-control';
      const price = words(el.querySelector('.g-price'));
      if (label === '홈' || label === '원정') el.setAttribute('aria-label', label + ' ' + el.getAttribute('aria-label'));
      if (label === '무승부') el.setAttribute('aria-label', label + ' ' + price);
      el.replaceChildren(node('span', 'g-outcome', label), node('b', 'g-price', price));
      return el;
    }
    function row(label, choices, line) {
      const market = node('div', 'market');
      market.setAttribute('role', 'group');
      market.setAttribute('aria-label', label);
      if (!choices.length) {
        market.classList.add('d-unavailable');
        market.append(node('span', '', label), node('span', '', '배당 미제공'));
      } else {
        const totals = line && line === total;
        market.append(pick(choices[0], totals ? '언더' : '홈'));
        if (choices.length === 3) market.append(pick(choices[1], '무승부'));
        if (line) {
          const [title, basis] = paragraphs(line);
          const center = node('div', 'market-line');
          const [kind, condition] = title.split('(');
          const caption = node('span', '', kind);
          if (condition) caption.append(node('small', '', '(' + condition));
          center.append(caption, node('b', '', basis));
          market.append(center);
        }
        market.append(pick(choices.at(-1), totals ? '오버' : '원정'));
      }
      rows.append(market);
    }
    const winCount = odds.some(el => el.classList.contains('g-draw')) ? 3 : 2;
    row(winCount === 3 ? '승무패' : '승패', odds.slice(0, winCount));
    row(nameOf(handicap) || '핸디캡', handicap ? odds.slice(winCount, winCount + 2) : [], handicap);
    row(nameOf(total) || '언더/오버', total ? odds.slice(-2) : [], total);
    return rows;
  }

  for (const group of list.children) {
    const headings = paragraphs(first('리그 구분', group));
    for (const card of all('.fixture-card', group)) {
      const source = card.querySelector('.fixture-league');
      const league = words(source);
      const emblem = source.querySelector('img');
      const category = headings.find(text => text.includes(league)) || league;
      const [country, detail] = category.split(' (');
      const heading = node('h2', 'd-category', country);
      if (detail) heading.append(node('span', '', ' (' + detail));
      const match = node('article', 'match ' + slug(emblem));
      match.dataset.sport = leagueSport(league);
      if (search && (nameOf(card) + ' ' + category).toLocaleLowerCase().includes(search)) {
        results.push(match.dataset.sport);
      }
      match.setAttribute('aria-label', nameOf(card));
      match.append(scoreboard(card, league, emblem), markets(card));
      if (hybrid) {
        match.querySelector('h3').dataset.context = match.dataset.sport + ' · ' + country;
        for (const line of all('.market-line', match)) {
          const label = words(line.firstElementChild);
          line.dataset.rule = label.includes('연장미포함') ? '연장 제외' :
            label.includes('연장포함') ? '연장 포함' : label.includes('득점') ? '득점' : '';
        }
      }
      card.className = 'fixture-card';
      card.replaceChildren(heading, match);
    }
  }

  const sportIds = { '전체': 'all', '축구': 'soccer', '농구': 'basketball', '야구': 'baseball', '배구': 'volleyball', '아이스하키': 'ice-hockey' };
  for (const tab of tabs) {
    const [label, total] = paragraphs(tab);
    const count = search ? String(label === '전체' ? results.length : results.filter(sport => sport === label).length) : total;
    const inner = node('div', 'd-tab');
    inner.append(sportBall(sportIds[label]));
    inner.append(node('span', 'd-label', label), node('span', 'd-count', count));
    tab.replaceChildren(inner);
    tab.setAttribute('aria-label', label + ' ' + count + '경기');
  }

  // The original fixed-height groups remain available to sport, league and search filters.
  // A continuous two-column grid keeps the next match beside odd-sized groups.
  function categories() {
    const visible = cards.filter(card => !card.hidden);
    if (hybrid) panel.querySelector('.d-total').textContent = visible.length;
    list.classList.toggle('d-single', visible.length === 1);
    let previous = '';
    for (let i = 0; i < visible.length; i += 2) {
      const left = visible[i].firstElementChild;
      const right = visible[i + 1]?.firstElementChild;
      const league = words(left);
      const next = right ? words(right) : league;
      const shared = league === next;
      left.hidden = shared && previous === league;
      if (right) right.hidden = shared;
      previous = next;
    }
  }
  list.classList.add('g-home', 'd-fixtures');
  panel.classList.add('d-panel');
  if (hybrid) {
    const template = document.getElementById('domestic-views');
    const board = template.content.firstElementChild;
    template.replaceWith(board);
    scroller.id = 'domestic-games';
    board.append(scroller);
    const switcher = board.querySelector('#fixture-view');
    const key = 'wog-hybrid-domestic-layout';
    function setView(mode) {
      panel.dataset.view = mode;
      for (const button of switcher.children) {
        button.setAttribute('aria-pressed', button.dataset.mode === mode);
      }
    }
    let saved;
    try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
    setView(saved === 'list' ? 'list' : 'card');

    // Change only the layout. Keep all original price controls and the current match in sight.
    let lastPick, previous;
    panel.addEventListener('click', event => {
      const control = event.target.closest('.g-odd, .g-sport');
      if (!control) return;
      lastPick = control.closest('.fixture-card');
      previous = null;
    }, true);
    switcher.addEventListener('click', event => {
      const mode = event.target.closest('[data-mode]')?.dataset.mode;
      if (!mode || mode === panel.dataset.view) return;
      const {top, bottom} = scroller.getBoundingClientRect();
      const from = scroller.scrollTop;
      const atEnd = from && from + scroller.clientHeight >= scroller.scrollHeight - 1;
      const visible = cards.filter(card => {
        const box = card.getBoundingClientRect();
        return box.bottom > top + 1 && box.top < bottom - 1;
      });
      const picked = card => card.querySelector('[data-picked=true]');
      const selected = visible.includes(lastPick) && picked(lastPick) ? lastPick : visible.find(picked);
      const anchor = selected || visible.find(card => card.getBoundingClientRect().top >= top - 1) || visible[0];
      const offset = anchor && anchor.getBoundingClientRect().top - top;
      setView(mode);
      // Reversing a switch without scrolling must not drift by one row on a two-column grid.
      if (previous?.to === from && previous.height === panel.clientHeight) {
        scroller.scrollTop = previous.from;
      } else if (atEnd && !selected) {
        scroller.scrollTop = scroller.scrollHeight;
      } else if (anchor) {
        const rect = anchor.getBoundingClientRect();
        const start = rect.top - scroller.getBoundingClientRect().top + scroller.scrollTop;
        const target = Math.max(0, Math.min(from ? offset : start, scroller.clientHeight - rect.height));
        scroller.scrollTop = start - target;
      }
      previous = {from, to: scroller.scrollTop, height: panel.clientHeight};
      try { localStorage.setItem(key, JSON.stringify(mode)); } catch {}
    });
  }
  for (const tab of tabs) tab.addEventListener('click', categories);
  categories();
})();
