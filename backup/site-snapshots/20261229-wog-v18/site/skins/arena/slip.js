'use strict';

// This skin is a local simulator. Its selections and receipts never touch the main site's slip.
function createArenaSlip({ $, icon, mark, readPick, reveal, notify, sync }) {
  const money = n => n.toLocaleString('ko-KR') + ' 원';
  const storage = 'wog-arena-slip';
  const archive = 'wog-arena-receipts';
  const retained = 'wog-arena-kept-slip';
  const domestic = arenaUI.page==='domestic';
  const picks = new Map();
  // Same sample wallet as the existing overseas page. No account or payment endpoint.
  const wallet = 1017630;
  const dialog = $('receipt');
  document.querySelector('.slip').innerHTML = `
        <header>${icon('ticket')}<h2>베팅슬립 <b id="pick-count">0</b></h2><span class="demo">모의</span>
          <button id="keep" aria-label="슬립 유지" aria-pressed="false">유지<span></span></button>
          <button id="records" class="square" aria-label="모의 내역" title="모의 내역">${icon('history')}</button><button id="clear" class="square" aria-label="전체 삭제" title="전체 삭제">${icon('trash')}</button></header>
        <div class="modes" role="group" aria-label="모의 베팅 방식"><button aria-pressed="true" data-mode="single">단일</button><button aria-pressed="false" data-mode="combo">조합</button></div>
        <div id="picks" class="scroll" aria-label="선택 항목"></div>
        <div class="amount">
          <label for="stake" id="stake-title">베팅 금액</label>
          <button class="small-action" id="limits" aria-haspopup="dialog">베팅 한도</button>
          <button class="small-action" id="erase">초기화</button>
        </div>
        <label class="money"><input type="text" id="stake" inputmode="numeric" autocomplete="off" aria-label="베팅 금액" placeholder="0">원</label>
        <div class="increments">
          <button data-add="5000">+5,000</button><button data-add="10000">+10,000</button><button data-add="50000">+50,000</button>
          <button data-add="100000">+100,000</button><button data-add="1000000">+1,000,000</button><button data-add="max">최대</button>
        </div>
        <div id="summary" aria-live="polite"></div>
        <button class="primary" id="review">모의 베팅 확인</button>`;
  dialog.innerHTML = `
    <header><h2 id="dialog-title"></h2><button id="close" class="square" title="닫기" aria-label="닫기">${icon('x')}</button></header>
    <div id="review-content" class="scroll"></div>
    <footer id="actions"></footer>`;
  let mode = 'single', stake = 0, keep = false, manualMode = false;

  function load(key) {
    try { return JSON.parse((key===retained?localStorage:sessionStorage).getItem(key)); } catch { return null; }
  }
  function save(key, value) {
    try {
      if (key===retained && !value) localStorage.removeItem(key);
      else (key===retained?localStorage:sessionStorage).setItem(key,JSON.stringify(value));
      return true;
    }
    catch { return false; }
  }
  function restore() {
    picks.clear();
    mode='single';
    stake=0;
    const persisted=load(retained);
    keep=Array.isArray(persisted?.entries);
    const saved=keep ? persisted : load(storage);
    manualMode=saved?.manualMode===true;
    if (Array.isArray(saved?.entries)) {
      for (const item of saved.entries) {
        const pick = readPick(item?.id);
        if (pick && pick.game.stamp === item.stamp && pick.odd === item.odd) picks.set(pick.game.id,pick);
      }
      if (saved.mode === 'combo') mode = 'combo';
      if ((picks.size || !saved.entries.length) && Number.isInteger(saved.stake) && saved.stake > 0 && saved.stake<=999999999) stake = saved.stake;
      if (saved.entries.length>picks.size) notify('일정이나 배당이 바뀐 항목을 모의 슬립에서 제외했습니다.');
    }
    draw();
  }

  function toggle(id) {
    const pick = readPick(id);
    if (!pick) return;
    const game = pick.game.id, previous = picks.get(game);
    if (previous?.id === id) picks.delete(game);
    else {
      picks.set(game,pick);
      if (previous) notify('같은 경기의 선택을 변경했습니다.');
    }
    draw();
    const item = Array.from($('picks').children).find(el=>el.dataset.ticket===id);
    item?.scrollIntoView({block:'nearest'});
  }

  function ticket({game, market, choice, odd, id}, editable) {
    const side=game.domestic?'국내형':'해외형';
    const control = editable ? 'button' : 'div';
    return `<article class="ticket" data-ticket="${id}">
      <div class="ticket-top">${mark(game.league.mark)}${game.league.title}<small>${side}</small>
        ${editable ? `<button class="square" data-remove aria-label="${game.home.name} 대 ${game.away.name} 삭제">${icon('x')}</button>` : `<time>${game.stamp}</time>`}
      </div>
      <${control} class="ticket-link" ${editable?`title="${side} 스포츠에서 이 항목 보기"`:''}>
        <span class="ticket-name">${game.home.name} <small>vs</small> ${game.away.name}</span>
        <span class="outcome"><span>${market}</span><strong>${choice}</strong><b>${odd.toFixed(2)}</b></span>
      </${control}>
    </article>`;
  }

  const unitCount = () => mode === 'single' ? Math.max(picks.size,1) : 1;
  const maxStake = () => Math.floor(wallet / unitCount());
  function validation() {
    if (!picks.size) return '먼저 경기의 배당을 선택해 주세요.';
    if (mode === 'combo' && picks.size < 2) return '서로 다른 경기를 2개 이상 선택해 주세요.';
    if (!stake) return '베팅 금액을 입력해 주세요.';
    if (stake * unitCount() > wallet) return '모의 한도는 총 ' + money(wallet) + '입니다.';
    for (const {game} of picks.values()) {
      if (!game.domestic && game.start - 9 * 3600000 <= Date.now()) return '시작한 경기가 있습니다. 새로고침해 주세요.';
    }
    return '';
  }

  function line(name, value) {
    return `<div class="summary-line"><span>${name}</span><strong class="${value.length>17?'long-value':''}" title="${value}">${value}</strong></div>`;
  }
  function totals(items = [...picks.values()], value = stake, type = mode) {
    // Compute in hundredths. Singles round per fixture, combinations only at the end.
    const odds = items.map(p=>BigInt(Math.round(p.odd * 100)));
    const amount = BigInt(value);
    if (type === 'single' && odds.length > 1) {
      const total = odds.reduce((sum,rate)=>sum + amount * rate / 100n,0n);
      return line('총 베팅 금액',money(amount * BigInt(odds.length))) + line('예상 적중금 합계',money(total));
    }
    const product = odds.reduce((a,b)=>a*b,odds.length ? 1n : 0n);
    const scale = 100n ** BigInt(odds.length);
    // Keep the exact product for short combinations; mark any rounded display.
    const places = 1000000n;
    const rate = (product * places + scale/2n) / scale;
    const approx = rate * scale === product * places ? '' : '≈ ';
    const fraction = String(rate%places).padStart(6,'0').replace(/0+$/,'').padEnd(2,'0');
    const total = approx + (rate/places).toLocaleString('ko-KR') + '.' + fraction + ' 배';
    return line('총 배당',total) + line('예상 적중금',money(product * amount / scale));
  }

  function update() {
    $('keep').setAttribute('aria-pressed',keep);
    $('keep').title=keep?'슬립 유지 켜짐 · 이 브라우저에 선택과 금액 저장':'슬립 유지 꺼짐 · 이 탭에서만 보관';
    const single = mode === 'single', many = single && picks.size > 1;
    const stakeName = many ? '경기당 금액' : '베팅 금액';
    for (const el of document.querySelectorAll('[data-mode]')) el.setAttribute('aria-pressed',el.dataset.mode===mode);
    $('stake-title').textContent = stakeName;
    $('stake').setAttribute('aria-label',stakeName);
    $('stake').value = stake ? stake.toLocaleString('ko-KR') : '';
    $('erase').disabled = !stake;
    $('summary').innerHTML = totals();
    const problem = validation();
    if (picks.size && problem && (stake || !single && picks.size<2)) {
      $('summary').insertAdjacentHTML('afterbegin','<p class="warn">'+problem+'</p>');
    }
    $('review').disabled = !picks.size || !!problem;
    $('review').title = problem;
    const state={mode,manualMode,stake,entries:[...picks.values()].map(p=>({id:p.id,stamp:p.game.stamp,odd:p.odd}))};
    save(storage,state);
    if (keep && !save(retained,state)) {
      keep=false;
      $('keep').setAttribute('aria-pressed',false);
      notify('이 브라우저에 슬립을 보관하지 못했습니다.');
    }
  }
  function draw() {
    // The original domestic card combines different fixtures unless the user explicitly chose singles.
    if (!picks.size) manualMode=false;
    if (!manualMode) mode=picks.size>1 && [...picks.values()].some(p=>p.game.domestic)?'combo':'single';
    const scroll = $('picks').scrollTop;
    $('picks').innerHTML = picks.size ? [...picks.values()].map(p=>ticket(p,true)).join('') :
      `<div class="empty">${icon('ticket')}<b>선택한 경기가 없습니다</b><span>${domestic?'경기 카드에서 배당을 선택하세요.':'목록이나 상세 배당에서 항목을 선택하세요.'}</span></div>`;
    $('picks').scrollTop = scroll;
    $('pick-count').textContent = picks.size;
    $('pick-count').title = picks.size+'폴더';
    $('clear').disabled = !picks.size;
    update();
    sync(picks);
  }

  function show(title, body, actions) {
    $('dialog-title').textContent = title;
    $('review-content').innerHTML = body;
    $('actions').replaceChildren();
    for (const [label,fn] of actions) {
      const action = document.createElement('button');
      action.textContent = label;
      action.className = fn ? 'primary' : 'secondary';
      action.onclick = fn || (()=>dialog.close());
      $('actions').append(action);
    }
    if (!dialog.open) dialog.showModal();
    $('review-content').scrollTop = 0;
    $('close').focus();
  }
  function review() {
    const problem = validation();
    if (problem) { update(); notify(problem); return; }
    const label = mode === 'single' ? '단일' : '조합';
    const body = [...picks.values()].map(p=>ticket(p,false)).join('') +
      line($('stake-title').textContent,money(stake)) + totals();
    const intro = '<p>이 탭에만 저장되는 모의 내역입니다. 실제 결제나 베팅은 발생하지 않습니다.</p>';
    show(label + ' · 모의 베팅 확인',intro+body,[['돌아가기'],['모의 내역 저장',()=>{
      const issue = validation();
      if (issue) { dialog.close(); update(); notify(issue); return; }
      const entry = { time:new Date().toLocaleString('ko-KR',{timeZone:'Asia/Seoul'}), mode, stake,
        entries:[...picks.values()].map(p=>({id:p.id,stamp:p.game.stamp,odd:p.odd})) };
      const history=load(archive);
      if (!save(archive,[entry,...(Array.isArray(history)?history:[])])) {
        show('저장 실패','모의 내역을 저장하지 못해 선택 항목을 유지했습니다.',[['닫기']]);
        return;
      }
      if (!keep) { picks.clear(); stake=0; draw(); }
      show('모의 내역 저장 완료','<p>현재 탭의 모의 내역에서 다시 확인할 수 있습니다.</p>'+body,[['닫기'],['모의 내역 보기',historyView]]);
    }]]);
  }
  function historyView() {
    const records = load(archive);
    const body = document.createElement('div');
    if (Array.isArray(records)) for (const entry of records) {
      if (!Number.isInteger(entry?.stake) || !Array.isArray(entry.entries)) continue;
      const group = document.createElement('details');
      const summary = document.createElement('summary');
      const singles = entry.mode === 'single';
      summary.textContent = entry.time + ' · ' + (singles?'단일':'조합') + ' ' + entry.entries.length + '경기';
      group.append(summary);
      const items = [];
      for (const saved of entry.entries) {
        const p = readPick(saved?.id);
        if (!p || !/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(saved.stamp) || !Number.isFinite(saved.odd)) continue;
        items.push({...p, game:{...p.game,stamp:saved.stamp}, odd:saved.odd});
      }
      group.insertAdjacentHTML('beforeend',items.map(p=>ticket(p,false)).join('') +
        line(singles && items.length>1 ? '경기당 금액':'베팅 금액',money(entry.stake)) + totals(items,entry.stake,entry.mode));
      group.open = !body.children.length;
      body.append(group);
    }
    show('모의 내역',body.innerHTML || '<p>이 탭에 저장한 모의 내역이 없습니다.</p>',[['닫기']]);
  }

  $('limits').onclick = ()=>{
    const limits = ['최소 배당','최대 배당','최소 베팅금액','최대 베팅금액','최대 당첨금액'];
    const rules = limits.map(name=>line(name,'제한 없음')).join('');
    const budget = line('모의 잔액',money(wallet)) +
      line(unitCount()>1?'경기당 입력 가능 금액':'입력 가능 금액',money(maxStake()));
    show('베팅 한도','<div class="limit-list">'+rules+'</div>'+budget,[['닫기']]);
  };
  $('records').onclick = historyView;
  $('review').onclick = review;
  $('close').onclick = ()=>dialog.close();
  $('keep').onclick=()=>{
    if (keep && !save(retained,null)) return notify('슬립 저장 설정을 바꾸지 못했습니다.');
    keep=!keep;
    update();
  };
  $('clear').onclick = ()=>{ picks.clear(); draw(); };
  $('erase').onclick = ()=>{ stake=0; update(); $('stake').focus(); };
  $('picks').onclick = event=>{
    const card = event.target.closest('[data-ticket]');
    if (!card) return;
    if (event.target.closest('[data-remove]')) toggle(card.dataset.ticket);
    else if (event.target.closest('.ticket-link')) reveal(card.dataset.ticket);
  };
  document.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{
    manualMode=true; mode=button.dataset.mode; update();
  });
  document.querySelectorAll('[data-add]').forEach(button=>button.onclick=()=>{
    const max = maxStake();
    const adding = button.dataset.add;
    if (adding === 'max') stake=max;
    else if (stake + Number(adding) > max) { notify('모의 한도는 총 '+money(wallet)+'입니다.'); return; }
    else stake+=Number(adding);
    update();
  });
  $('stake').oninput = event=>{
    const input = event.target;
    const right = input.value.slice(input.selectionStart).replace(/\D/g,'').length;
    const value = input.value.normalize('NFKC').trim().replace(/원$/,'').replace(/[\s,]/g,'');
    if (!/^\d{0,9}$/.test(value)) {
      stake=0;
      update();
      notify('모의 금액은 원 단위의 정수로 입력해 주세요.');
      return;
    }
    stake = Number(value);
    update();
    let pos=input.value.length, n=right;
    while (pos && n>0) if (/\d/.test(input.value[--pos])) n--;
    input.setSelectionRange(pos,pos);
  };
  restore();
  window.addEventListener('pageshow',e=>{ if (e.persisted) restore(); });
  return { toggle, picks };
}
