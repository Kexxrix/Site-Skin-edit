'use strict';

(() => {
  const { $, icon, page, notify }=arenaUI;
  const { mark, sportIcon, normalize }=arenaFixtures;
  const reader=$('reader'), body=$('reader-body');
  $('reader-close').onclick=()=>reader.close();
  function show(title) {
    $('reader-title').textContent=title;
    reader.showModal();
    body.scrollTop=0;
  }

  if (page==='events') {
    const games=[
      ['EPL','67′','맨시티','manchester-city','2 : 1','리버풀','liverpool'],
      ['MLB','3회초','LA 다저스','los-angeles-dodgers','0 : 0','뉴욕 양키스','new-york-yankees'],
      ['NBA','4Q 06:24','LA 레이커스','los-angeles-lakers','78 : 82','보스턴 셀틱스','boston-celtics']
    ];
    $('feature-games').innerHTML=games.map(([league,time,home,h,score,away,a])=>
      `<span aria-label="${league} ${time} ${home} ${score} ${away}">
        <small><b>${league}</b> ${time}</small>
        ${mark('teams/'+h)}<b>${score}</b>${mark('teams/'+a)}
      </span>`).join('');
    for (const button of document.querySelectorAll('.campaign')) button.onclick=()=>{
      const key=button.dataset.event;
      if (key==='match') {
        body.innerHTML=games.map(([league,time,home,h,score,away,a])=>
          `<div class="feature-line"><small>${league} · ${time}</small>
            <span>${home}${mark('teams/'+h)}</span><b>${score}</b><span>${mark('teams/'+a)}${away}</span>
          </div>`).join('')+'<a class="primary" href="sports-overseas.html">해외형 스포츠 보기'+icon('next')+'</a>';
      } else {
        body.innerHTML=`<div class="feature-art ${key}"></div><p>${key==='welcome'
          ? '첫 입금 시 특별 보너스를 드립니다.' : '멤버십 전용 이벤트와 혜택은 고객센터에서 안내해 드립니다.'}</p>`;
      }
      show(button.querySelector('strong').textContent);
    };
    return;
  }

  // Same local list records as the Graphite community and results pages.
  const posts=[
    ['공지사항','등급별 베팅상한 및 베팅규정 안내','','WOG','관리자','2023-10-31'],
    ['공지사항','스포츠 규정 안내','','WOG','관리자','2021-02-05'],
    ['공지사항','미니게임 규정 안내','','WOG','관리자','2021-02-05'],
    ['공지사항','충환전 / 롤링 / 보너스 포인트 이용안내 (신규회원 필독)','','WOG','관리자','2021-02-05'],
    ['공지사항','충전포인트 사용 안내','','WOG','관리자','2021-02-05'],
    ['공지사항','크로스 관련 베팅 규정 안내','','WOG','관리자','2021-02-03'],
    ['공지사항','게시판 이용 및 악성베팅 및 양방베팅 제한 안내','','WOG','관리자','2021-02-02'],
    ['공지사항','축베팅, 중복IP 관련 안내','','WOG','관리자','2021-02-01'],
    ['2060532','오늘 경기 이야기','BET','LV2','회원01','2026-06-18'],
    ['2060531','오늘 경기 모두 수고하셨습니다','BET','LV2','회원02','2026-06-18'],
    ['2060530','좋은 하루 보내세요','','LV3','회원03','2026-06-18'],
    ['2060527','다음 경기 일정이 기대되네요','BET','LV2','회원04','2026-06-18'],
    ['2060526','오늘 경기 관전 후기','BET','LV2','회원05','2026-06-18'],
    ['2060524','이번 주말 경기 전망','BET','LV2','회원06','2026-06-18'],
    ['2060522','경기 결과 확인했습니다','BET','LV5','회원07','2026-06-18'],
    ['2060520','어제 경기 보신 분 계세요?','BET','LV3','회원08','2026-06-18'],
    ['2060519','응원팀 소식 공유해요','','LV4','회원09','2026-06-18'],
    ['2060518','출석체크합니다','','LV1','회원10','2026-06-18'],
    ['2060517','오늘도 반갑습니다','','LV2','회원11','2026-06-18'],
    ['2060516','오늘 경기 정리','BET','LV3','회원12','2026-06-18'],
    ['2060515','다음 경기에서 만나요','','LV2','회원13','2026-06-18'],
    ['2060514','주말 경기 응원합니다','[1]','LV1','회원14','2026-06-18'],
    ['2060513','다들 편안한 저녁 보내세요','BET','LV2','회원15','2026-06-18']
  ].map(([number,title,tag,level,author,date])=>({number,title,tag,level,author,date,notice:number==='공지사항'}));
  const results=[
    ['11:00','WNBA','포틀랜드 파이어 (W)','시애틀 스톰 (W)','94:89','1.54','0.00','2.16','홈','portland-fire','seattle-storm'],
    ['11:00','WNBA','골든스테이트 발키리스 (W)','댈러스 윙스 (W)','91:80','1.62','0.00','2.08','홈','golden-state-valkyries','dallas-wings'],
    ['11:00','WNBA','피닉스 머큐리 (W)','라스베이거스 에이시스 (W)','76:86','2.35','0.00','1.35','원정','phoenix-mercury','las-vegas-aces'],
    ['11:00','WNBA','로스앤젤레스 스파크스 (W)','미네소타 링크스 (W)','83:99','2.52','0.00','1.18','원정','los-angeles-sparks','minnesota-lynx'],
    ['11:00','월드컵','우즈베키스탄','콜롬비아','1:3','8.87','4.72','1.35','원정','flags/circle/uz','flags/circle/co'],
    ['10:40','MLB','시애틀','볼티모어','3:5','1.70','0.00','2.00','원정','seattle-mariners','baltimore-orioles'],
    ['10:40','MLB','애슬레틱스','피츠버그','4:12','1.95','0.00','1.75','원정','athletics','pittsburgh-pirates'],
    ['10:35','MLB 1이닝','[1이닝 득점] 시애틀','볼티모어 [1이닝 무득점]','0:1','2.05','0.00','1.55','원정','seattle-mariners','baltimore-orioles'],
    ['10:35','MLB 1이닝','[1이닝 득점] 애슬레틱스','피츠버그 [1이닝 무득점]','1:0','1.80','0.00','1.80','홈','athletics','pittsburgh-pirates'],
    ['10:00','미국 리그원','포워드 매디슨 FC','포트웨인 FC','1:1','1.84','3.13','3.68','무','FM','FW'],
    ['09:30','미국 USL 챔피언','FC 털사','몬터레이 베이 FC','2:0','1.74','3.61','4.02','홈','TUL','MB'],
    ['09:05','MLB','시카고 컵스','콜로라도','8:6','1.50','0.00','2.20','홈','chicago-cubs','colorado-rockies'],
    ['09:00','WNBA','시카고 스카이 (W)','뉴욕 리버티 (W)','95:96','2.51','0.00','1.19','원정','chicago-sky','new-york-liberty'],
    ['08:00','미국 USL 챔피언','[연기] 인디 일레븐','브루클린 FC [연기]','—','1.71','3.50','4.50','취소','IND','BK']
  ].map(([time,league,home,away,score,win,draw,loss,outcome,h,a])=>({
    time,league,home,away,score,win,draw,loss,outcome,h,a,
    sport:league==='WNBA'?'basketball':league.startsWith('MLB')?'baseball':'soccer'
  }));
  const notices=page==='notices', board=page!=='results';
  const tabs=$('kinds'), query=$('query'), entries=$('entries'), pager=$('pager');
  const storageKey='wog-graphite-posts';
  let kind=0, number=1;
  function readPosts() {
    const stored=JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!Array.isArray(stored)) throw new TypeError();
    return stored;
  }
  function localPosts() {
    try {
      return readPosts().filter(p=>typeof p?.title==='string' && typeof p.body==='string' && typeof p.date==='string')
        .reverse().map(p=>({title:p.title,body:p.body,date:p.date,number:'로컬',author:'내 글',local:true}));
    } catch { return []; }
  }
  function write() {
    body.innerHTML=`<form id="composer">
      <label>제목<input name="subject" required maxlength="100" placeholder="제목을 입력하세요" autocomplete="off"></label>
      <label>내용<textarea name="message" required maxlength="5000" rows="7" placeholder="내용을 입력하세요"></textarea></label>
      <p id="storage-note" role="status">이 브라우저에 저장됩니다.</p>
      <footer><button type="button" class="secondary">취소</button><button class="primary">저장</button></footer>
    </form>`;
    const form=$('composer');
    const note=$('storage-note'), hint=note.textContent;
    form.querySelector('.secondary').onclick=()=>reader.close();
    form.oninput=()=>{ if (note.textContent!==hint) note.textContent=hint; };
    form.onsubmit=e=>{
      e.preventDefault();
      const { subject,message }=form.elements;
      for (const field of [subject,message]) if (!field.value.trim()) {
        field.focus();
        note.textContent=field===subject?'제목을 입력하세요.':'내용을 입력하세요.';
        return;
      }
      const post={title:subject.value.trim(),body:message.value.trim(),date:new Date().toLocaleDateString('sv-SE')};
      try { localStorage.setItem(storageKey,JSON.stringify([...readPosts(),post])); }
      catch { note.textContent='이 브라우저에 저장하지 못했습니다. 저장 공간을 확인해 주세요.'; return; }
      reader.close();
      query.value='';
      switchKind(2);
      notify('내 글에 저장했습니다.');
    };
    show('글쓰기');
    form.elements.subject.focus();
  }

  function postRow(post) {
    const {notice,local,level,author,tag,title,date,number}=post;
    const row=document.createElement('button');
    row.className='entry'+(notice?' pinned':'');
    row.innerHTML=`<span class="post-id">${notice ? icon('announce')+'공지' : number}</span>
      <span class="subject"><strong></strong>${tag?`<small>${tag}</small>`:''}</span>
      <span class="author">${local?'':`<small>${level}</small>`}${author}</span><time></time>${icon('next')}`;
    row.querySelector('strong').textContent=title;
    row.querySelector('time').textContent=date;
    row.onclick=()=>{
      body.innerHTML='<div class="post-meta"></div><h3></h3><p></p>';
      body.querySelector('.post-meta').textContent=author+' · '+date;
      body.querySelector('h3').textContent=title;
      body.querySelector('p').textContent=post.body || '이 게시글은 목록 정보만 제공됩니다.';
      show(notice?'공지사항':'자유게시판');
    };
    return row;
  }

  function team(name,key) {
    const logo=/^[A-Z]+$/.test(key) ? `<i class="monogram" aria-hidden="true">${key}</i>`
      : mark(key.startsWith('flags/')?key:'teams/'+key);
    return `<span class="result-team">${logo}<span>${name}</span></span>`;
  }
  function resultRow(r) {
    const row=document.createElement('button');
    const [left,right]=r.score.split(':');
    const score=right ? `<b class="${r.outcome==='홈'?'winner':''}">${left}</b><i>:</i><b class="${r.outcome==='원정'?'winner':''}">${right}</b>` : '—';
    const outcome=`<strong class="${['홈','원정'].includes(r.outcome)?'winner':''}">${r.outcome}</strong>`;
    const matchup=team(r.home,r.h)+`<span class="result-score">${score}</span>`+team(r.away,r.a);
    const prices=[r.win,r.draw==='0.00'?'—':r.draw,r.loss];
    row.className='entry';
    row.setAttribute('aria-label',`${r.league} ${r.time} ${r.home} ${r.score} ${r.away} · ${r.outcome} 경기결과`);
    row.innerHTML=`<time>26/06/18<b>${r.time}</b></time>
      <span class="league-name">${sportIcon(r.sport)}${r.league}</span>
      ${matchup}${prices.map(p=>`<span class="${p==='—'?'unavailable':''}">${p}</span>`).join('')}${outcome}`;
    row.onclick=()=>{
      body.innerHTML=`<div class="post-meta">2026.06.18 · ${r.time} · 승무패</div>
        <div class="result-detail">${matchup}</div>
        <div class="final-prices">${['홈','무','원정','결과'].map((title,i)=>
          `<div>${title}<b>${prices[i] || outcome}</b></div>`).join('')}</div>`;
      show(r.league+' 경기결과');
    };
    return row;
  }

  function draw() {
    const term=normalize(query.value.trim());
    let rows, pinned=[];
    if (board) {
      const own=notices ? [] : localPosts();
      const pool=notices ? posts.filter(p=>p.notice) : kind===2 ? own : own.concat(posts.filter(p=>!kind || !p.notice));
      rows=pool.filter(p=>normalize(p.title).includes(term));
      $('total').textContent=(term?'검색 결과 ':notices?'공지사항 ':tabs.children[kind].textContent+' ')+rows.length+'건';
      if (!notices && !kind && !term) {
        pinned=posts.filter(p=>p.notice).slice(0,2);
        rows=rows.filter(p=>!p.notice);
        $('total').textContent='일반글 '+rows.length+'건';
      }
    } else {
      rows=kind ? [] : results.filter(r=>normalize([r.league,r.home,r.away].join(' ')).includes(term));
    }
    const size=12-pinned.length;
    const count=Math.ceil(rows.length/size);
    number=Math.max(1,Math.min(number,count));
    const visible=pinned.concat(rows.slice((number-1)*size,number*size));
    entries.replaceChildren(...visible.map(board?postRow:resultRow));
    entries.scrollTop=0;
    if (!visible.length) {
      const message=term ? '검색 결과가 없습니다.' : board ? '작성한 글이 없습니다.' :
        '이 날짜에 표시할 '+tabs.children[kind].textContent+' 경기결과가 없습니다.';
      entries.innerHTML=`<div class="list-empty">${icon(term?'search':board?'talk':'trophy')}${message}
        <button class="secondary">${term?'검색 초기화':board?'글쓰기':'승무패 보기'}</button></div>`;
      entries.querySelector('button').onclick=()=>{
        if (term) { query.value=''; draw(); query.focus(); }
        else if (board) write();
        else switchKind(0);
      };
    }
    pager.replaceChildren();
    if (count<=1) return;
    function pageButton(to,content,label,active=false) {
      const button=document.createElement('button');
      button.innerHTML=content;
      button.setAttribute('aria-label',label);
      if (active) button.setAttribute('aria-current','page');
      button.disabled=to<1 || to>count;
      button.onclick=()=>{
        number=to;
        draw();
        pager.querySelector('[aria-current]')?.focus({preventScroll:true});
      };
      pager.append(button);
    }
    pageButton(number-1,icon('next'),'이전 페이지');
    const first=Math.max(1,Math.min(number-3,count-6));
    for (let i=first;i<=Math.min(first+6,count);i++) pageButton(i,i,i+'페이지',number===i);
    pageButton(number+1,icon('next'),'다음 페이지');
  }
  function switchKind(index) {
    kind=index;
    number=1;
    [...tabs.children].forEach((tab,i)=>tab.setAttribute('aria-pressed',i===kind));
    draw();
  }
  if (notices) {
    document.title='공지사항 · WOG ARENA';
    document.querySelector('main').setAttribute('aria-label','WOG ARENA 공지사항');
    entries.setAttribute('aria-label','공지사항 목록');
    $('page-title').innerHTML=icon('announce')+'공지사항';
    $('write').hidden=true;
    tabs.hidden=true;
    $('board-link').href='community.html';
    $('board-link').innerHTML='자유게시판'+icon('next');
    document.querySelector('.community').classList.add('notices');
    $('write').after($('board-link'));
    $('kinds').before($('total'));
    document.querySelector('.board-info').remove();
  } else if (board) {
    $('write').onclick=write;
    window.addEventListener('storage',e=>{ if (!e.key || e.key===storageKey) draw(); });
    window.addEventListener('pageshow',e=>{ if (e.persisted) draw(); });
  }
  [...tabs.children].forEach((tab,i)=>tab.onclick=()=>switchKind(i));
  query.oninput=()=>{ number=1; draw(); };
  draw();
})();
