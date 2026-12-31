'use strict';

// Shared overseas match cards and local slip actions for the three themes.
function setupOverseas(view) {
  // The slip can contain fixtures from different feeds even when one is filtered out.
  const byId = new Map([...overseasSchedule.fixtures,...esportsSchedule.fixtures,...(inplayFeed?.fixtures||[])].map(f=>[f.id,f]));
  const matchName = f => f.home.name + ' vs ' + f.away.name;
  const rescheduled = t => t.group?.startsWith('eu:') && byId.get(t.group.slice(3))?.stamp!==t.detail?.stamp;
  const node = (tag, cls, value) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value != null) el.textContent = value;
    return el;
  };
  const button = (cls,label,action) => {
    const el = node('button',cls);
    el.type = 'button';
    el.setAttribute('aria-label',label);
    if (action) el.addEventListener('click',action);
    return el;
  };
  const saved = () => loadData('european-demo-receipts',[]);
  const source = sportsImage;
  const image = (url,cls='') => {
    const img = node('img',cls);
    img.alt = '';
    img.src = url;
    img.draggable = false;
    return img;
  };
  const crest = team => image(source(team.image),team.key);
  const mark = path => image(source(path),path.startsWith('icons/')?'o-symbol':'');
  const caption = title => {
    const [name,note] = title.split('(');
    const label = node('span','',name);
    if (note) label.append(node('small','','('+note));
    return label;
  };
  const mainRow = offer => offer.rows.find(row=>row.main) || offer.rows[0];
  const selectedPrice = (button,on) => {
    button.dataset.picked = String(on);
    button.setAttribute('aria-pressed',String(on));
  };

  function stamp(f) {
    if (f.live) {
      const live=node('div','g-kickoff');
      live.innerHTML=liveClock(f);
      return live;
    }
    const [date,hour] = f.stamp.split(' ');
    const time = node('time','g-kickoff',date+' ');
    time.dateTime = date+'T'+hour+':00+09:00';
    time.append(node('strong','',hour));
    time.title = '한국시간 · 모의 일정';
    return time;
  }

  function ticket(f,offer,row,option) {
    if (f.live) return liveTicket(f,offer,row,option);
    const id = 'eu:'+f.id;
    const detail = { id:f.league.id, sport:f.league.sport, league:f.league.title, market:offer.market,
      title:offer.title, choice:option.choice, stamp:f.stamp };
    if (f.league.game) detail.section='esports';
    return { match:matchName(f), label:option.label, odd:option.odd, group:id, detail,
      key:[id,offer.title,row.line,option.label].join('|') };
  }

  function drawRow(f,offer,r,bindPrice) {
    const el = node('div','market');
    el.dataset.name = 'marketRow';
    el.setAttribute('aria-label',offer.title + (r.line?' '+r.line:''));
    for (const [i,option] of r.options.entries()) {
      if (i===1 && r.line) {
        const center = node('span','market-line');
        center.append(caption(offer.compact),node('b','g-price',r.line));
        el.append(center);
      }
      const choice = ticket(f,offer,r,option);
      const label = option.label===f.home.name ? '홈' : option.label===f.away.name ? '원정' : option.label;
      const amount = option.odd.toFixed(2);
      const b = button('g-odd',offer.title+' · '+choice.detail.choice+' '+amount);
      b.dataset.name = 'oddsButton';
      b.title = choice.match+' · '+offer.title+' · '+choice.detail.choice;
      const side = node('span','g-outcome',label);
      const price = node('b','g-price',amount);
      if (label.length>=10) side.classList.add('o-long');
      side.dataset.name = 'oddsLabel';
      price.dataset.name = 'oddsValue';
      b.append(side,price);
      selectedPrice(b,bindPrice(b,i));
      el.append(b);
    }
    return el;
  }

  function drawCard(article,f,offers,current,bindPrice) {
    const info = node('div','game-info');
    const league = node('h3');
    const logo = mark(f.league.mark);
    logo.classList.add('league-crest');
    const name = node('span','',f.league.title);
    name.dataset.name = 'leagueName';
    league.append(logo,name);
    if (f.league.game) {
      const game=esportsSchedule.sports[f.league.game];
      if (!f.league.title.includes(game)) league.append(node('small','series-game',game));
      league.append(node('small','series-format','BO'+f.league.best));
    }
    const more = button('o-more',matchName(f)+' 상세배당 '+offers.length+'개');
    more.dataset.name = 'marketOpenButton';
    more.textContent = offers.length;
    more.title = '상세배당 '+offers.length+'개 보기';
    if (current) more.setAttribute('aria-current','true');
    info.append(league,stamp(f),more);
    const vs = button('versus',matchName(f)+' 상세');
    vs.dataset.name = 'scoreRow';
    const team = t=>{
      const wrap = node('span','team');
      const label = node('span','',t.name);
      label.dataset.name = 'teamName';
      if (t.name.length>=12) label.classList.add('o-long');
      wrap.append(crest(t),label);
      return wrap;
    };
    const score = node('span','score');
    if (f.live) score.innerHTML=livePoint(f,0)+'<span>:</span>'+livePoint(f,1);
    else score.append(image('assets/graphite-home/korea88/VS.png'));
    vs.append(team(f.home),score,team(f.away));
    const scoreboard = node('div','scoreboard');
    const markets = node('div','markets');
    scoreboard.append(info,vs);
    for (const [m,o] of offers.slice(0,3).entries()) {
      const row=mainRow(o);
      const bind=(button,i)=>bindPrice(button,m,o.rows.indexOf(row),i);
      markets.append(drawRow(f,o,row,bind));
    }
    article.append(scoreboard,markets);
    article.toggleAttribute('data-current',current);
  }

  function summary(box,entry) {
    const games=node('div','o-review');
    for (const pick of entry.picks) {
      const row=node('div','o-review-line');
      if (pick.game) row.append(node('small','',pick.game));
      row.append(node('strong','',pick.match),node('span','',pick.pick),node('b','',pick.odd));
      games.append(row);
    }
    const total=node('div','o-review-total');
    const payout=node('strong');
    graphiteSlip.setTotal(payout,'예상 당첨금 '+entry.payout);
    total.append(node('span','',entry.amount+' 원 × '+(entry.precise || entry.odds)),payout);
    games.append(total);
    box.append(games);
  }
  function checkSchedule() {
    if (tickets.some(t=>t.detail?.section==='inplay')) {
      if (sportsPage!=='inplay') {
        message('인플레이 배당 확인','진행 중인 경기가 포함되어 있습니다. 인플레이에서 현재 배당을 확인해 주세요.',(_,actions)=>{
          const go=button('o-confirm','인플레이로 이동',()=>goToPage('sports-overseas.html?skin=1&section=inplay'));
          go.textContent='인플레이로 이동';
          actions.append(go);
        });
        return false;
      }
      inplayFeed.refresh();
      const issue=liveWarning(tickets);
      if (issue) {message('인플레이 배당 확인',issue);return false;}
    }
    for (const t of tickets) {
      if (!t.group?.startsWith('eu:')) continue;
      if (t.detail?.section==='inplay') continue;
      if (rescheduled(t)) {
        message('경기 일정 변경',t.match+'의 모의 일정이 변경됐습니다. 목록에서 새 일정을 선택하거나 해당 항목을 삭제해 주세요.');
        return false;
      }
      if (Date.parse(t.detail.stamp.replace(' ','T')+':00+09:00')<=Date.now()) {
        message('경기 시작',t.match+'의 시작 시각이 지났습니다. 해당 항목을 삭제하고 새로고침해 주세요.');
        return false;
      }
    }
    return true;
  }
  function review() {
    if (!tickets.length) return message('베팅 슬립','먼저 경기의 배당을 선택하세요.');
    if (!checkSchedule()) return;
    if (!stake) return message('베팅 금액','금액을 입력한 후 다시 확인해 주세요.');
    const balance = Number(words(first('value',first('balance-row'))).replace(/\D/g,''));
    if (balance && stake>balance) return message('베팅 금액','보유머니 범위에서 금액을 입력해 주세요.');
    const entry = { ...graphiteSlip.totals(tickets,stake), amount:stake.toLocaleString('ko-KR'), picks:tickets.map(t=>({
      game:[t.detail?.league,t.detail?.stamp].filter(Boolean).join('  ·  '),
      match:t.match, pick:[t.detail?.title,t.detail?.choice || t.label].filter(Boolean).join(' · '), odd:t.odd.toFixed(2)
    })) };
    message('모의 베팅 확인','선택한 '+tickets.length+'경기를 확인하세요. 실제 금액은 차감되지 않습니다.',(box,actions)=>{
      summary(box,entry);
      const confirm=button('o-confirm','모의 접수',()=>{
        if (!checkSchedule()) return;
        if (entry.picks.some((pick,i)=>tickets[i]?.odd.toFixed(2)!==pick.odd)) {
          message('배당이 변경됐습니다','선택한 경기의 최신 배당과 예상 금액을 다시 확인해 주세요.',(_,buttons)=>{
            const again=button('o-confirm','최신 배당 확인',review);
            again.textContent='최신 배당 확인';
            buttons.append(again);
          });
          return;
        }
        const records = saved();
        entry.time = new Date().toLocaleString('ko-KR',{timeZone:'Asia/Seoul'});
        if (primarySkin && tickets.some(t=>t.detail?.section==='inplay')) entry.section='inplay';
        records.unshift(entry);
        saveData('european-demo-receipts',records);
        if (saved().length!==records.length) return message('저장 실패','이 브라우저에 모의 내역을 저장하지 못했습니다. 선택 내용은 유지했습니다.');
        if (!loadData('keep-slip',Boolean(previousSlip))) { tickets=[]; stake=0; syncSlip(); }
        const historyLocation=document.querySelector('.tab-member')?'내 정보의 베팅내역':'우측 베팅내역';
        message('모의 접수 완료',historyLocation+'에서 이 탭의 모의 기록을 확인할 수 있습니다.',(panel,buttons)=>{
          summary(panel,entry);
          const view=button('o-confirm','모의 내역 보기',betHistory);
          view.textContent='모의 내역 보기';
          buttons.append(view);
        });
      });
      confirm.textContent='모의 접수';
      actions.append(confirm);
    });
  }
  function betHistory() {
    const entries=saved();
    if (primarySkin) return goToPage(routes['bet-history']+(entries[0]?.section==='inplay'?'&tab=inplay':''));
    message('모의 베팅내역',entries.length?'이 탭에서 접수한 모의 내역입니다.':'아직 접수한 모의 베팅이 없습니다.',box=>{
      for (const [i,entry] of entries.entries()) {
        const block=node('details','o-receipt');
        block.open=!i;
        block.append(node('summary','',entry.time+' · '+entry.picks.length+'경기 · '+entry.amount+' 원'));
        summary(block,entry);
        box.append(block);
      }
    });
  }
  overseasBoard = setupFixtureList({ ticket, review, betHistory, rescheduled, drawCard }, view);
  syncSlip();
}
if (!primarySkin) setupOverseas();
