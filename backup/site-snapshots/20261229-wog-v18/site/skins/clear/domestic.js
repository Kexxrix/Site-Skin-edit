'use strict';

// Skin 2 uses the original domestic fixture and price IDs, including unpriced games.
(() => {
  const $ = id => document.getElementById(id);
  const list = $('domestic-games');
  const tabs = [...$('categories').children];
  const search = document.querySelector('[data-name=search-row] input[aria-label*="국내형"]');
  const params = new URLSearchParams(location.search);
  const cards = all('.dom-card',list);
  const starsKey = 'wog-clear-domestic-stars';
  function readStars() {
    try {
      const value = JSON.parse(localStorage.getItem(starsKey));
      return new Set(Array.isArray(value) ? value : []);
    } catch { return new Set(); }
  }
  let stars = readStars(), favorites = params.get('favorites')==='1';
  let league = params.get('league'), single = params.get('match');
  const linked = cards.find(c => c.dataset.nodeId===single || (!single && c.dataset.league===league));
  const sportTab = tabs.find(t => [t.dataset.sport,t.dataset.label].includes(params.get('sport')));
  let sport = linked?.dataset.sport || sportTab?.dataset.sport || 'all';
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[\s._\-·/]/g,'');
  const terms = new Map();
  for (const card of cards) {
    const match = card.getAttribute('aria-label');
    const mark = card.querySelector('.dom-meta img').dataset.mark.split('/').pop();
    const label = tabs.find(t => t.dataset.sport===card.dataset.sport).dataset.label;
    terms.set(card,normalize([match,words(card.querySelector('h2')),label,card.dataset.keywords].join('|')));
    // Include the full selection label in the WOG slip even when the card says 홈 / 원정.
    for (const button of all('.odd',card)) {
      const row=button.closest('.dom-row');
      const detail={ id:mark, league:card.dataset.league, market:row.dataset.market,
        title:row.getAttribute('aria-label'), choice:button.dataset.choice };
      const item = { match, detail, label:button.dataset.label, odd:Number(words(button.querySelector('b'))),
        group:ticketNodeId(card), key:ticketNodeId(card)+'|'+ticketNodeId(button) };
      const aria = button.getAttribute('aria-label');
      bindOdds(button,()=>item);
      button.setAttribute('aria-label',aria);
    }
  }
  function render(keepPosition=false) {
    const term=search.value.trim(), needle=normalize(term);
    const top=keepPosition ? list.scrollTop : 0;
    const counts=new Map();
    let visible=0, saved=0;
    for (const card of cards) {
      const data=card.dataset, checked=stars.has(data.nodeId);
      if (checked) saved++;
      const star=card.querySelector('.star');
      star.setAttribute('aria-pressed',checked);
      star.title=checked?'관심 경기에서 제외':'관심 경기에 추가';
      const include=(!favorites || checked) && terms.get(card).includes(needle);
      if (include) {
        counts.set('all',(counts.get('all') || 0)+1);
        counts.set(data.sport,(counts.get(data.sport) || 0)+1);
      }
      card.hidden=!include || (sport!=='all' && sport!==data.sport) ||
        !!(league && league!==data.league) || !!(single && single!==data.nodeId);
      if (!card.hidden) visible++;
    }
    for (const tab of tabs) {
      tab.setAttribute('aria-pressed',tab.dataset.sport===sport);
      tab.querySelector('span').textContent = counts.get(tab.dataset.sport) || 0;
    }
    $('favorite').setAttribute('aria-pressed',favorites);
    $('star-count').textContent=saved || '';
    const scope=[favorites?'관심 경기':'',league,single?'선택 경기':'',term?'“'+term+'” 검색 결과':''].filter(Boolean).join(' · ');
    $('selection-scope').hidden=!scope || !visible;
    $('scope-title').textContent=scope;
    $('result-count').textContent=visible+'경기';
    $('empty-list').hidden=!!visible;
    $('empty-label').textContent=favorites && !saved ? '아직 관심 경기가 없습니다' : '조건에 맞는 경기가 없습니다';
    list.scrollTop=top;
  }
  function change(id='all', onlyStars=false) {
    sport=id; favorites=onlyStars;
    league=single=null;
    all('.g-league[aria-current],.g-popular-match[aria-current]').forEach(a=>a.removeAttribute('aria-current'));
    const query = new URLSearchParams();
    if (sport!=='all') query.set('sport',tabs.find(t=>t.dataset.sport===sport).dataset.label);
    if (search.value.trim()) query.set('q',search.value.trim());
    if (favorites) query.set('favorites','1');
    history.replaceState(null,'',location.pathname+(query.size?'?'+query:''));
    render();
  }
  $('categories').onclick=e=>{
    const tab=e.target.closest('[data-sport]');
    if (tab) change(tab.dataset.sport,favorites);
  };
  $('favorite').onclick=()=>{
    search.value='';
    change('all',!favorites);
  };
  $('reset-scope').onclick=$('reset-list').onclick=()=>{
    search.value='';
    change();
  };
  search.oninput=()=>change();
  list.addEventListener('click',event=>{
    const star=event.target.closest('.star');
    if (!star) return;
    const id=star.closest('.dom-card').dataset.nodeId;
    if (stars.has(id)) stars.delete(id); else stars.add(id);
    try { localStorage.setItem(starsKey,JSON.stringify([...stars])); } catch {}
    render(true);
  });
  function syncStars() {
    stars=readStars();
    render(true);
  }
  window.addEventListener('storage',event=>{ if (!event.key || event.key===starsKey) syncStars(); });
  window.addEventListener('pageshow',event=>{ if (event.persisted) syncStars(); });
  render();
  syncSlip();
})();
