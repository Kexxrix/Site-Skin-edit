'use strict';

// Replay a local exhibition round from one tab clock. Reopening the page and
// background tab throttling must not restart a match or slow down its clock.
function createLiveFeed() {
  const {countries}=overseasSchedule;
  const sports=Object.fromEntries(Object.entries(overseasSchedule.sports).slice(0,5));
  const fixtures=[], leagues=[], indexes=new Map();
  const now=Date.now();
  let epoch=loadData('live-start',0);
  if (!Number.isFinite(epoch) || epoch>now || now-epoch>=3600000) {
    epoch=now;
    saveData('live-start',epoch);
  }
  const clock=seconds=>[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  const stamp=t=>new Date(t+32400000).toISOString().slice(0,16).replace('T',' ');
  // club indexes, score, phase, remaining phase seconds, first scoring event.
  function add(id,rows) {
    const source=overseasSchedule.leagues.find(l=>l.id===id);
    const league={...source,games:[]};
    leagues.push(league);
    rows.forEach(([h,a,home,away,phase,left,first],i)=>{
      const sport=league.sport;
      const duration={soccer:2700,basketball:id==='kbl'?600:720,'ice-hockey':1200}[sport];
      const periods={soccer:2,basketball:4,'ice-hockey':3}[sport];
      const elapsed=duration?phase*duration-left:0;
      const start=epoch+32400000-elapsed*1000;
      const live={home,away,phase,left,first,duration,periods,index:fixtures.length,epoch};
      const f={id:'live-'+id+'-'+i,league,home:source.teams[h],away:source.teams[a],
        start,stamp:stamp(epoch-elapsed*1000),live};
      fixtures.push(f);
      league.games.push(f);
      indexes.set(f.id,f);
    });
  }
  add('premier-league',[[4,0,2,1,2,1372,16],[2,3,0,0,1,513,118]]);
  add('nba',[[5,0,78,82,4,384,7],[2,3,57,52,3,598,11]]);
  add('mlb',[[0,1,0,0,3,0,28],[2,3,4,2,6,0,54]]);
  add('k-league-1',[[0,1,1,1,2,684,74],[2,3,1,0,2,2124,264]]);
  add('la-liga',[[1,2,0,1,1,732,48]]);
  add('kbl',[[1,7,65,58,4,241,9],[2,3,32,37,2,184,18]]);
  add('kbo',[[0,1,4,3,7,0,13],[2,3,2,2,5,0,81]]);
  add('v-league-men',[[0,1,18,16,3,0,8],[2,3,9,11,2,0,14]]);
  add('v-league-women',[[0,1,12,10,1,0,5]]);
  add('nhl',[[0,1,2,1,3,742,37],[2,3,1,2,2,365,58]]);

  function stateAt(f,seconds) {
    const {sport}=f.league;
    const {first,duration,periods,index}=f.live;
    let {home,away,phase,left}=f.live;
    let title,display,progress,closed=false,point=-1,last=-30,sets;
    const ball=sport==='baseball', volley=sport==='volleyball',basket=sport==='basketball';
    if (duration) {
      const remaining=Math.max(0,(periods-phase)*duration+left-seconds);
      phase=periods-Math.max(0,Math.ceil(remaining/duration)-1);
      left=remaining?remaining%duration||duration:0;
      closed=!remaining;
      progress=1-remaining/(duration*periods);
      title=sport==='soccer'?(phase===1?'전반':'후반'):phase+(basket?'Q':'P');
      display=clock(left);
      seconds=Math.min(seconds,(periods-f.live.phase)*duration+f.live.left);
    }
    const regulation=ball?(10-phase)*2*104:Infinity;
    if (volley) sets=phase===3?[1,1]:phase===2?[0,1]:[0,0];
    // Scripted points are sparse in field sports and more frequent on the court.
    const interval={soccer:498,basketball:17,baseball:117,volleyball:19,'ice-hockey':216}[sport];
    for (let t=first,j=0;t<=seconds && t<regulation;j++,t+=interval+(index*7+j*13)%11) {
      if (ball && t>=regulation-104 && home>away) break;
      point=ball?1-Math.floor(t/104)%2:Number((j*7+index*3+Math.floor(j/3))%10<5);
      const value=basket?[2,3,2,2,1,2][(j+index)%6]:1;
      if (point) away+=value; else home+=value;
      last=t;
      if (volley && Math.max(home,away)>=(phase===5?15:25) && Math.abs(home-away)>=2) {
        sets[home>away?0:1]++;
        if (sets.includes(3)) {closed=true;break;}
        phase++;
        home=away=0;
      }
    }
    if (ball) {
      // No bottom of the ninth when the home side already leads. A tie in this
      // exhibition goes to a scoreless top tenth and a walk-off hit in the bottom.
      if (seconds>=regulation+147 && home===away) home++;
      closed=(seconds>=regulation-104 && home>away) || (seconds>=regulation && home<away);
      const half=(phase-1)*2+Math.floor(seconds/104);
      progress=closed?1:Math.min(.99,(half+seconds%104/104)/18);
      title=(Math.floor(half/2)+1)+'회'+(half%2?'말':'초');
      display=Math.floor(seconds%104/35)+' OUT';
    }
    if (volley) {
      progress=closed?1:Math.min(1,Math.max(home,away)/(phase===5?15:25));
      title=phase+'세트';
      display=sets.join(' : ');
      if (closed) [home,away]=sets;
    }
    if (closed) { title='경기 종료';display=''; }
    const paused=!closed && seconds-last<3;
    return {home,away,title,display,clock:!!duration,progress,closed,paused,
      scorer:!closed && seconds-last<6?point:-1,revision:Math.floor((seconds+index%5)/6),
      key:[home,away,title,closed].join(':')};
  }

  // Each offer is quoted once. The card, table, market pane and ticket all use it.
  function offersFor(f) {
    const {sport}=f.league, {index}=f.live;
    const s=f.state, a=f.home.name,b=f.away.name;
    const volley=sport==='volleyball',basket=sport==='basketball',baseball=sport==='baseball';
    const draw=sport==='soccer'||sport==='ice-hockey';
    const lead=s.home-s.away, total=s.home+s.away;
    const left=1-s.progress;
    const margin=volley?5:basket?9:baseball?3:sport==='soccer'?1.15:1.7;
    const edge=(lead/(margin*Math.sqrt(.22+left)) + Math.sin(index+1)*.33);
    const logistic=x=>1/(1+Math.exp(-x));
    const sign=n=>n>0?'+'+n:String(n);
    const offers=[];
    let slot=0;
    function quote(weights) {
      const offset=Math.sin(index*13+ ++slot*4.1+s.revision*1.7)*.055;
      const prices=weights.map((w,i)=>w*(1+offset*(i?-1:1)));
      const sum=prices.reduce((n,w)=>n+w,0);
      return prices.map(w=>Math.max(1.02,Math.min(48,Math.round(95*sum/w)/100)));
    }
    function row(names,weights,choices=names,line='',main=false) {
      const prices=quote(weights);
      return {line,main,options:names.map((label,i)=>({label,odd:prices[i],choice:choices[i]}))};
    }
    function offer(type,title,rows,compact=title) { offers.push({type,title,rows,compact,market:title}); }
    const unit=volley?s.title+' ':'';
    const p=logistic(edge*1.2);
    const tie=draw?Math.min(.92,(sport==='soccer'?.31:.2)/(.38+left)*Math.exp(-Math.abs(lead)*.6)):0;
    const result=draw?row([a,'무승부',b],[p*(1-tie),tie,(1-p)*(1-tie)],[a+' 승','무승부',b+' 승']):
      row([a,b],[p,1-p],[a+' 승',b+' 승']);
    const remainingPoints=volley?Math.max(1,(s.title==='5세트'?15:25)-Math.max(s.home,s.away))*1.8:
      left*({soccer:3,basketball:f.league.id==='kbl'?155:218,baseball:9,'ice-hockey':5}[sport]);
    const goal=total+Math.floor(remainingPoints)+.5;
    const handicap=-lead+(Math.sin(index+1)>0?-.5:.5);
    function lines(center,spread,minimum=-Infinity) {
      const levels=[-2,-1,0,1,2].map(i=>center+i).filter(n=>n>minimum);
      return levels.map(n=>{
        const q=logistic((n-center)*(basket?.25:volley?.6:.9)+.04);
        return spread ? row([a,b],[q,1-q],[a+' '+sign(n),b+' '+sign(-n)],'H '+sign(n),n===center)
          : row(['언더','오버'],[q,1-q],['언더 '+n,'오버 '+n],String(n),n===center);
      });
    }
    offer('승무패',unit+(draw?'승무패':'승패'),[result]);
    offer('핸디캡',unit+'핸디캡',lines(handicap,true),'핸디캡');
    offer('언더/오버',unit+'언더/오버',lines(goal,false,total),'언더/오버');
    const next=logistic(Math.sin(index)*.32);
    const noMore=draw||baseball;
    offer('기타',unit+'다음 득점팀 ('+total+'점 기준)',[noMore?
      row(['홈','득점 없음','원정'],[next,Math.max(.03,.5-left),1-next],[a,'득점 없음',b]):
      row([a,b],[next,1-next])]);
    if (draw) {
      offer('기타','더블 찬스',[row(['홈 / 무','홈 / 원정','무 / 원정'],[p*(1-tie)+tie,1-tie,(1-p)*(1-tie)+tie])]);
    }
    for (const [i,name] of [a,b].entries()) {
      const score=i?s.away:s.home;
      offer('언더/오버',unit+name+' 득점 언더/오버',lines(score+Math.floor(remainingPoints/2)+.5,false,score));
      offer('기타',unit+name+' 득점 홀/짝',[row(['홀','짝'],[.5,.5])]);
    }
    offer('기타',unit+'합산 득점 홀/짝',[row(['홀','짝'],[.49,.51])]);
    return offers;
  }
  function advance() {
    const seconds=Math.max(0,Math.floor((Date.now()-epoch)/1000));
    for (const f of fixtures) {
      const previous=f.state;
      if (previous?.closed) continue;
      f.state=stateAt(f,seconds);
      if (f.state.key!==previous?.key || f.state.revision!==previous?.revision) f.offers=offersFor(f);
    }
  }
  advance();
  return {fixtures,leagues,sports,countries,indexes,advance};
}
let inplayFeed;
function setupLiveFeed() {
  inplayFeed = (primarySkin && page==='home') || (page==='european' && (sportsPage==='inplay' ||
  tickets.some(t=>t.detail?.section==='inplay'))) ? createLiveFeed() : null;
  onViewExit(() => { inplayFeed = null; });
}
if (!primarySkin) setupLiveFeed();

// Suspend painting in the background. Resuming always uses the elapsed wall time.
function watchLive(feed,paint) {
  let timer;
  function tick(){
    clearTimeout(timer);
    if(document.hidden) return;
    const prior=new Map(feed.fixtures.map(f=>[f,f.offers]));
    feed.advance();
    paint(prior);
    timer=setTimeout(tick,1000-(Date.now()-feed.fixtures[0].live.epoch)%1000+12);
  }
  feed.refresh=tick;
  const signal=viewController.signal;
  document.addEventListener('visibilitychange',tick,{signal});
  window.addEventListener('pagehide',()=>clearTimeout(timer),{signal});
  window.addEventListener('pageshow',tick,{signal});
  onViewExit(()=>clearTimeout(timer));
  // A slow rail video can keep the first document's load event pending on a later view.
  if (primarySkin) queueMicrotask(()=>{ if (!signal.aborted) tick(); });
}

function liveTicket(f,offer,row,option) {
  const group='eu:'+f.id;
  const detail={id:f.league.id,sport:f.league.sport,league:f.league.title,market:offer.market,
    title:offer.title,choice:option.choice,stamp:f.stamp,section:'inplay',epoch:f.live.epoch};
  return {match:f.home.name+' vs '+f.away.name, label:option.label, odd:option.odd, group, detail,
    key:[group,offer.title,row.line,option.label,f.live.epoch].join('|')};
}

function liveClock(f,extra='') {
  const s=f.state;
  return `<time class="live-clock ${extra}"><small>${s.closed?'종료':'LIVE'}</small><span>${s.title}</span><strong>${s.display}</strong></time>`;
}
function livePoint(f,i) {
  return `<b class="live-point" data-side="${i}">${i?f.state.away:f.state.home}</b>`;
}
function liveCenter(f) {
  return `<div class="live-center"><span class="live-league">${arenaFixtures.mark(f.league.mark)}${f.league.title}</span>
    <div class="live-score">${livePoint(f,0)}<span>:</span>${livePoint(f,1)}</div>
    ${liveClock(f)}<span class="live-caption"></span></div>`;
}
function livePaint(box,f) {
  const s=f.state;
  const mode=s.closed?'closed':s.paused?'paused':'open';
  const setText=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
  if (box.dataset.trading!==mode) {
    box.dataset.trading=mode;
    for (const b of box.querySelectorAll('[data-price]')) b.disabled=mode!=='open';
  }
  for (const node of box.querySelectorAll('.live-point')) {
    const side=+node.dataset.side;
    setText(node,String(side?s.away:s.home));
    node.classList.toggle('scored',s.scorer===side);
  }
  for (const time of box.querySelectorAll('.live-clock')) {
    setText(time.firstElementChild,s.closed?'경기 종료':s.paused?'확인 중':'LIVE');
    setText(time.children[1],s.closed?'':s.title);
    setText(time.lastElementChild,s.display);
    time.title=s.closed?'종료된 경기':s.clock?'현재 구간 남은 시간':f.league.sport==='baseball'?'이닝과 아웃 수':'세트 스코어';
  }
  const caption=box.querySelector('.live-caption');
  if (caption) {
    setText(caption,s.closed?'배당 마감':s.paused?'득점 · 배당 조정 중':s.scorer>=0?(s.scorer?f.away:f.home).name+' 득점':
      s.clock?'남은 시간':f.league.sport==='baseball'?'이닝 진행 중':'세트 스코어');
  }
  if (box.classList.contains('details') || box.classList.contains('match')) {
    box.style.setProperty('--played',(s.progress*100).toFixed(2)+'%');
  }
}

// A moving line is a new selection. Only reprice the same market, line and outcome.
function liveQuote(t) {
  const f=inplayFeed.indexes.get(t.group.slice(3));
  if (!f || f.live.epoch!==t.detail.epoch || f.state.closed) return {error:'종료된 경기입니다. 해당 항목을 삭제해 주세요.',status:'마감'};
  const offer=f.offers.find(o=>o.title===t.detail.title);
  const choice=offer?.rows.flatMap(r=>r.options).find(o=>o.choice===t.detail.choice);
  if (!choice) return {error:'배당 기준이 변경됐습니다. 새 기준을 선택해 주세요.',status:'재선택'};
  if (f.state.paused) return {error:'득점 확인 후 배당이 다시 열립니다.',status:'확인 중'};
  return {odd:choice.odd,status:'LIVE'};
}
function liveWarning(items) {
  for (const t of items) {
    if (t.detail?.section!=='inplay') continue;
    const q=liveQuote(t);
    if (q.error) return t.match+' · '+q.error;
    if (q.odd!==t.odd) return '현재 배당을 확인해 주세요.';
  }
  return '';
}
function liveReviewStatus(submit,items) {
  if (sportsPage!=='inplay') return;
  for (const t of items) {
    if (t.detail?.section!=='inplay') continue;
    const q=liveQuote(t);
    if (q.error) {
      submit.disabled=true;
      submit.title=q.error;
      return;
    }
  }
}
function liveReprice() {
  const next=tickets.map(t=>{
    if (t.detail?.section!=='inplay') return t;
    const q=liveQuote(t);
    if (t.hold===q.error && (q.error || q.odd===t.odd)) return t;
    return {...t,odd:q.odd??t.odd,hold:q.error,status:q.status};
  });
  if (next.every((t,i)=>t===tickets[i])) return false;
  tickets=next;
  syncSlip();
  return true;
}
function refreshPrices(box,f) {
  const flashed=[];
  for (const btn of box.querySelectorAll('[data-price]')) {
    const [,m,r,o]=btn.dataset.price.split(':');
    const offer=f.offers[m],option=offer.rows[r].options[o];
    const label=btn.querySelector('b');
    const price=option.odd.toFixed(2);
    if (label.textContent===price) continue;
    const caption=arenaFixtures.fixtureName(f)+' · '+offer.title+' · '+option.choice+' '+price;
    btn.title=caption;
    btn.setAttribute('aria-label',caption);
    const diff=option.odd-Number(label.textContent);
    label.textContent=price;
    if (btn.getAttribute('aria-pressed')==='true' || Math.abs(diff)<.035) continue;
    if (+m && (!box.matches('#markets') || !offer.rows[r].main)) continue;
    btn.dataset.trend=diff>0?'up':'down';
    flashed.push(btn);
    // A finite highlight, never a cascading animation across the entire grid.
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      label.animate([{color:diff>0?'#ff897b':'#8fc8ff'},{}],{duration:1450});
    }
  }
  if (flashed.length) setTimeout(()=>{for(const btn of flashed) delete btn.dataset.trend;},1650);
}
