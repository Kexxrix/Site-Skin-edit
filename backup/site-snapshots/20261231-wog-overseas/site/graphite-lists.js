'use strict';

// Keep the existing panel and its two surrounding rails. Read the exported rows
// once, so the same notice titles, match scores and saved posts survive the switch.
function setupDirectory(isBoard,source,view) {
  const title=isBoard?'자유게시판':'경기결과';
  const panel=first(title+' · 메인 패널');
  const query=new URL(location.href);
  let tab=isBoard ? (query.searchParams.has('notices')?'공지사항':'전체') : (query.searchParams.get('tab')==='live'?'라이브':'승무패');
  let number=1,feed,clock;
  const perPage=isBoard?14:12;
  const tabs=isBoard?['전체','공지사항','일반','내 글']:['승무패','핸디캡','언더/오버','라이브'];
  const term=isBoard?'제목 검색':'리그 또는 팀명 검색';
  const icon=path=>`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const back=icon('M15 6l-6 6 6 6'),next=icon('M9 6l6 6-6 6');
  const glass=icon('M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5');
  const pencil=icon('M4 16l13-13 4 4-13 13-5 1zM14 6l4 4M13 21h8');
  const horn=icon('M3 9h4l13-5v15L7 14H3zM7 9v5l2 6h3l-2-5');
  const calendar=icon('M4 5h16v16H4zM4 10h16M8 3v4m8-4v4');
  panel.className='view-grow g-directory '+(isBoard?'g-community':'g-results');
  panel.innerHTML=`<div class="gd-toolbar">
    <a href="${routes.home}" aria-label="홈으로">${back}</a><h1>${title}</h1><b class="gd-total"></b>
    <label class="gd-search">${glass}<input type="search" placeholder="${term}" aria-label="${isBoard?'게시글 ':''}${term}"></label>
    ${isBoard?`<button type="button" class="gd-write">${pencil}글쓰기</button>`:''}
    </div>
    <div class="gd-tools"><div class="gd-tabs" role="group" aria-label="${title} 분류">
    ${tabs.map(name=>`<button type="button" data-tab="${name}">${name}${name==='공지사항'?'<b></b>':''}</button>`).join('')}
    </div><div class="gd-context"></div></div>
    <div class="gd-head"></div><div class="gd-rows"></div>
    <div class="gd-footer"><nav aria-label="${title} 페이지"></nav></div>`;
  const el=sel=>panel.querySelector(sel);
  const search=el('input'),rows=el('.gd-rows'),head=el('.gd-head'),context=el('.gd-context'),pager=el('nav');
  const clean=s=>s.toLowerCase().replace(/[\s._·-]/g,'');
  const own=post=>({...post,number:'내 글',author:'내 글',badge:'나',own:true});
  const data=isBoard?source.map(row=>{
    const p=paragraphs(row);
    return {number:p[0],notice:nameOf(row).startsWith('고정 공지'),title:p[1],bet:p.includes('BET'),
      badge:p.at(-3),author:p.at(-2),date:p.at(-1)};
  }):source.map(row=>readResult(paragraphs(row)));
  const notices=data.filter(d=>d.notice);
  const threads=isBoard?[...savedPosts().reverse().map(own),...data.filter(d=>!d.notice)]:[];
  if(isBoard){
    el('[data-tab="공지사항"] b').textContent=notices.length;
    el('.gd-write').onclick=()=>withMember(()=>writePost(post=>{
      threads.unshift(own(post));
      search.value='';
      choose('전체');
    }));
    head.innerHTML='<span>번호</span><span>제목</span><span>작성자</span><span>작성일</span>';
  }

  function postRow(d) {
    const item=document.createElement('button');
    item.type='button';
    item.className='gd-row'+(d.notice?' gd-notice':'');
    item.innerHTML=`<span class="gd-id">${d.notice?horn+'공지':d.number}</span>
      <span class="gd-topic"><b></b>${d.bet?'<small>BET</small>':''}</span>
      <span class="gd-author"><small>${d.badge}</small>${d.author}</span><time></time>`;
    item.querySelector('b').textContent=d.title;
    item.querySelector('time').textContent=d.date;
    item.title=d.title;
    item.onclick=()=>message(d.title,d.author+'   ·   '+d.date+'\n\n'+(d.body||'이 게시글은 목록 정보만 제공됩니다.'));
    return item;
  }
  function choose(name){
    tab=name;
    if(isBoard){
      if(tab==='공지사항')query.searchParams.set('notices','1');
      else query.searchParams.delete('notices');
      const current=first('퀵 메뉴 바로가기').querySelector('a[href$="?notices=1"]');
      if(tab==='공지사항')current?.setAttribute('aria-current','page');
      else current?.removeAttribute('aria-current');
    }else{
      if(tab==='라이브')query.searchParams.set('tab','live');
      else query.searchParams.delete('tab');
    }
    history.replaceState(history.state,'',query);
    number=1;
    draw();
  }
  function draw(){
    clearTimeout(clock);
    const live=tab==='라이브';
    const q=clean(search.value);
    let found;
    for(const btn of el('.gd-tabs').children)btn.setAttribute('aria-pressed',String(btn.dataset.tab===tab));
    if(isBoard){
      const items=tab==='내 글'?threads.filter(d=>d.own):tab==='일반'?threads:tab==='공지사항'?notices:
        [...(q?notices:notices.slice(0,2)),...threads];
      found=items.filter(d=>clean(d.title).includes(q));
      context.textContent=q?'검색 결과 '+found.length+'건':tab==='내 글'?'이 브라우저에 저장한 글':'최신순';
    }else{
      if(live){
        feed??=createLiveFeed();
        feed.advance();
      }
      const category=tab==='승무패'?data:live?feed.fixtures:data.filter(d=>!d.inning && !d.cancelled);
      found=category.filter(d=>clean(live?[feed.sports[d.league.sport],d.league.title,d.home.name,d.away.name].join(' '):
        [d.sportLabel,d.league,d.home,d.away].join(' ')).includes(q));
      panel.classList.toggle('gd-realtime',live);
      const type=tab==='승무패'?'승 · 무 · 패':tab==='핸디캡'?'홈 핸디캡':'합산 기준점';
      head.innerHTML=`<span>${live?'진행 상황':'경기 시간'}</span><span>종목 · 리그</span><span>홈</span><span>스코어</span><span>원정</span>
        <span>${live?'경기 진행':type}</span><span>${live?'상세':'결과'}</span>`;
      context.innerHTML=live?'<i></i>모의 실시간 경기':(tab==='승무패'?'':'<b>모의 기준</b>')+calendar+data[0].date;
    }
    el('.gd-total').textContent=found.length;
    const pages=Math.max(1,Math.ceil(found.length/perPage));
    number=Math.max(1,Math.min(number,pages));
    const slice=found.slice((number-1)*perPage,number*perPage);
    rows.replaceChildren(...slice.map(d=>isBoard?postRow(d):live?liveRow(d):resultRow(d,tab)));
    if(!slice.length){
      const empty=document.createElement('div');
      empty.className='gd-none';
      empty.textContent=q?'검색 결과가 없습니다.':isBoard?'아직 작성한 글이 없습니다.':'표시할 경기가 없습니다.';
      rows.append(empty);
    }
    rows.scrollTop=0;
    pager.replaceChildren();
    pager.hidden=pages===1;
    if(pages>1){
      const start=Math.min(Math.max(1,number-2),Math.max(1,pages-4));
      const button=(label,go,content)=>{
        const b=document.createElement('button');
        b.type='button';
        b.setAttribute('aria-label',label);
        b.innerHTML=content;
        if(go===number)b.setAttribute('aria-current','page');
        b.disabled=go<1 || go>pages;
        b.onclick=()=>{number=go;draw();};
        pager.append(b);
      };
      button('이전 페이지',number-1,back);
      for(let i=start;i<=Math.min(start+4,pages);i++)button(i+'페이지',i,String(i));
      button('다음 페이지',number+1,next);
    }
    if(live && slice.length) pulse();
  }
  function liveRow(f){
    const row=document.createElement('a');
    row.className='gd-row';
    row.dataset.game=f.id;
    row.href=routes.inplay+'&match='+encodeURIComponent(f.id);
    row.innerHTML=`<time></time>${leagueCell(f.league.sport,f.league.title)}
      ${teamCell(f.home.name,f.home.image,true)}<strong></strong>${teamCell(f.away.name,f.away.image,false)}
      <span class="gd-progress"><i></i></span><span class="gd-result">경기 보기 ${next}</span>`;
    return row;
  }
  function pulse(){
    clearTimeout(clock);
    if(tab!=='라이브' || document.hidden)return;
    feed.advance();
    for(const row of all('[data-game]',rows)){
      const s=feed.indexes.get(row.dataset.game).state;
      row.querySelector('time').textContent=s.title+' '+s.display;
      row.querySelector('strong').textContent=s.home+' : '+s.away;
      row.querySelector('i').style.width=(100*s.progress)+'%';
      row.classList.toggle('gd-finished',s.closed);
    }
    clock=setTimeout(pulse,1000-(Date.now()-feed.fixtures[0].live.epoch)%1000+15);
  }
  if(!isBoard){
    const signal=viewController.signal;
    document.addEventListener('visibilitychange',pulse,{signal});
    window.addEventListener('pagehide',()=>clearTimeout(clock),{signal});
    window.addEventListener('pageshow',pulse,{signal});
    onViewExit(()=>clearTimeout(clock));
  }
  for(const btn of el('.gd-tabs').children){
    const name=btn.dataset.tab;
    btn.onclick=()=>name==='내 글'?withMember(()=>choose(name)):choose(name);
  }
  search.oninput=()=>{number=1;draw();};
  if(view && (view.tab!=='내 글' || signedIn)){
    tab=view.tab;
    number=view.number;
    search.value=view.term;
  }
  draw();
}

function readResult([day,time,league,,a,h,d,v,b,score,outcome]){
  const home=a.replace(/^\[.+?\]\s*/,'').replace(' (W)','');
  const away=b.replace(/\s*\[.+?\]$/,'').replace(' (W)','');
  const sport=league==='WNBA'?'basketball':league.startsWith('MLB')?'baseball':'soccer';
  const sportLabel={basketball:'농구',baseball:'야구',soccer:'축구'}[sport];
  const [left,right]=score.split(':').map(Number);
  const date='20'+day.replaceAll('/','.');
  return {date,time,league,sport,sportLabel,home,away,left,right,score,outcome,inning:league.includes('1이닝'),
    odds:[h,d,v],cancelled:outcome==='취소'};
}
function leagueCell(sport,league){
  return `<span class="gd-league"><img alt="" src="skins/clear/balls/${sport}.webp">${league}</span>`;
}
function teamCell(name,image,home){
  return `<span class="gd-team ${home?'gd-home':''}">${image?`<img alt="" src="assets/sports/${image}.png">`:''}${name}</span>`;
}
function resultRow(d,tab){
  const marks={'포틀랜드 파이어':'portland-fire','시애틀 스톰':'seattle-storm','골든스테이트 발키리스':'golden-state-valkyries',
    '댈러스 윙스':'dallas-wings','피닉스 머큐리':'phoenix-mercury','라스베이거스 에이시스':'las-vegas-aces',
    '로스앤젤레스 스파크스':'los-angeles-sparks','미네소타 링크스':'minnesota-lynx','시애틀':'seattle-mariners',
    '볼티모어':'baltimore-orioles','애슬레틱스':'athletics','피츠버그':'pittsburgh-pirates','시카고 컵스':'chicago-cubs',
    '콜로라도':'colorado-rockies','시카고 스카이':'chicago-sky','뉴욕 리버티':'new-york-liberty',
    '포워드 매디슨 FC':'forward-madison-fc','포트웨인 FC':'fort-wayne-fc','FC 털사':'fc-tulsa',
    '몬터레이 베이 FC':'monterey-bay-fc','인디 일레븐':'indy-eleven','브루클린 FC':'brooklyn-fc'};
  const mark=name=>marks[name]?'teams/'+marks[name]:({'우즈베키스탄':'flags/circle/uz','콜롬비아':'flags/circle/co'})[name];
  const row=document.createElement('button');
  row.type='button';
  row.className='gd-row'+(d.cancelled?' gd-cancelled':'');
  const win=['홈','무','원정'].indexOf(d.outcome);
  let verdict=d.cancelled?'취소':d.inning?(win===0?'득점':'무득점'):['홈 승','무승부','원정 승'][win];
  let field=`<span class="gd-odds">${d.odds.map((odd,i)=>`<span class="${i===win?'gd-hit':''}">${odd==='0.00'?'–':odd}</span>`).join('')}</span>`;
  let description='승무패';
  if(tab==='핸디캡' || tab==='언더/오버'){
    // The archive only contains 1X2 prices. Alternative lines are explicitly
    // labelled examples, never presented as captured bookmaker odds.
    const handicap=tab==='핸디캡';
    const n=handicap?({basketball:4.5,baseball:1.5,soccer:1.5}[d.sport])*(+d.odds[0]<+d.odds[2]?-1:1):
      {basketball:171.5,baseball:8.5,soccer:2.5}[d.sport];
    const line=handicap?'H '+(n>0?'+':'')+n:String(n);
    verdict=handicap?(d.left+n>d.right?'홈 승':'원정 승'):(d.left+d.right>n?'오버':'언더');
    field=`<span class="gd-line">${line}</span>`;
    description=tab+'  ·  모의 기준 '+line;
  }
  const score=d.cancelled?'—':d.score.replace(':',' : ');
  row.innerHTML=`<time>${d.time}</time>${leagueCell(d.sport,d.league)}
    ${teamCell(d.home,mark(d.home),true)}<strong>${score}</strong>${teamCell(d.away,mark(d.away),false)}
    ${field}<span class="gd-result">${verdict}</span>`;
  row.onclick=()=>message(d.home+' vs '+d.away,[d.date+'  '+d.time+'   ·   '+d.league,score,
    (d.inning?'1이닝 득점 여부':description)+'   ·   '+verdict].join('\n'));
  return row;
}
