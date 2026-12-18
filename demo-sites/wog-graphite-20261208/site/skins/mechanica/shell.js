(()=>{
  'use strict';
  const {page,balance}=document.body.dataset;
  const root='skins/mechanica/';
  if(document.referrer.startsWith(new URL(root,document.baseURI).href)&&document.referrer!==location.href){
    document.body.classList.add('mc-arrive');
    document.body.addEventListener('animationend',function release(event){
      if(event.animationName!=='mc-release')return;
      document.body.classList.remove('mc-arrive');
      document.body.removeEventListener('animationend',release);
    });
  }
  const routes={'홈':'index','국내형 스포츠':'sports-domestic','해외형 스포츠':'sports-overseas','카지노':'casino','슬롯':'slots','자유게시판':'community','경기결과':'results','공지사항':'community.html?notices=1','이벤트':'index.html#events'};
  const navItem=(name,label=name)=>routes[name]
    ? `<a href="${root+routes[name]+(routes[name].includes('.html')?'':'.html')}">${label}</a>`
    : `<button data-preview="${name}">${label}</button>`;
  const logo=`<a class="e-brand" href="${root}index.html" aria-label="WOG 홈"><img alt="" width="200" height="40" src="${root}mark.svg"></a>`;
  const dropdown=(link,names)=>`<div class="e-drop">${link}<div>${names.map(n=>navItem(n)).join('')}</div></div>`;
  const sports=['국내형 스포츠','해외형 스포츠','가상 스포츠','경기결과'];
  const games=['EOS파워볼','PBG','슈퍼게임','슈어맨','MGM','로터스'];
  const community=['자유게시판','공지사항','이벤트','고객센터'];
  const icon=(path)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const slipIcon=icon('M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21zM9 8h6m-6 5h6');
  const auth=page==='home'?'<button data-preview="로그인" class="e-login">로그인</button><button data-preview="회원가입" class="e-gold">회원가입</button>':`<button class="e-login" data-preview="로그아웃">로그아웃</button>`;
  document.querySelector('.e-header').innerHTML=`${logo}
    <nav aria-label="주 메뉴">
      ${dropdown(navItem('국내형 스포츠','스포츠'),sports)}
      ${['인플레이','E스포츠','카지노','슬롯'].map(n=>navItem(n)).join('')}
      ${dropdown(navItem('미니게임'),games)}
      ${dropdown(navItem('자유게시판','커뮤니티'),community)}
    </nav>
    <div class="e-tools">${auth}
      <button class="e-ticket" data-open="slip" aria-label="베팅 슬립">${slipIcon}<b hidden></b></button>
      <button data-open="menu" aria-label="전체 메뉴">${icon('M2 5h20M2 12h20M2 19h20')}</button>
    </div>`;
  const links=items=>`<div class="e-links">${items.map(n=>navItem(n)).join('')}</div>`;
  const search=(key,name)=>`<form action="${root}sports-${key}.html" role="search"><input type="search" name="q" aria-label="${name} 스포츠 검색" placeholder="${name} 스포츠 검색"><button aria-label="${name} 검색 실행">${icon('M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l6 6')}</button></form>`;
  const sheet=(id,title,content)=>`<dialog class="e-sheet" id="${id}" aria-label="${title}"><div class="e-sheet-top"><h2>${title}</h2><button aria-label="닫기" data-close>${icon('M5 5l14 14M5 19 19 5')}</button></div>${content}</dialog>`;
  const menu=`${search('domestic','국내형')}${search('overseas','해외형')}
    <h3>스포츠</h3>${links([...sports,'인플레이','E스포츠'])}
    <div class="e-sports">${['축구','농구','야구','배구','아이스하키'].map(n=>`<a href="${root}sports-domestic.html?sport=${n}">${n}</a>`).join('')}</div>
    <h3>게임</h3>${links(['카지노','슬롯','미니게임'])}
    <details><summary>미니게임 목록</summary>${links(games)}</details>
    <details><summary>가상 스포츠 목록</summary>${links(['축구','농구','개경주','경마'])}</details>
    <h3>커뮤니티</h3>${links([...community,'출석부','이용규정'])}
    <h3>내 계정</h3>${links(['충전','환전','페이백','쪽지','베팅내역','보너스 전환',...(page==='home'?['로그인','회원가입','무기명 회원가입']:['정보수정','로그아웃'])])}
    <button class="e-gold" data-open="slip">베팅 슬립 ${slipIcon}</button>`;
  // Reuse the site's session, selection and local preview handlers.
  const slip=`<div class="e-row">슬립 유지 <button data-name="toggle"><p>OFF</p></button><button data-name="Delete All">전체 삭제</button></div>
    <div data-name="아직 선택 내역 없음"><p>선택된 베팅내역이 없습니다.</p></div>
    ${balance?`<div class="e-row" data-name="balance-row">보유머니 <span data-name="value">${balance}</span></div>`:''}
    <div class="e-row">베팅 금액 <button data-name="reset">초기화</button></div>
    <div data-name="Amount input"></div>
    <div class="e-links">${['5,000','10,000','50,000','100,000','200,000'].map(v=>`<button data-name="+ ${v}">+ ${v}</button>`).join('')}<button data-name="MAX">MAX</button></div>
    <div data-name="베팅 요약"><p>총 배당률</p><p>0.00 배</p><p>예상 적중금</p><p>0 원</p></div>
    <button class="e-gold" data-name="⌁  베팅하기">베팅하기</button>`;
  document.body.insertAdjacentHTML('beforeend',sheet('menu','전체 메뉴',menu));
  if(page==='domestic'||page==='european'){
    document.querySelector('.e-content').insertAdjacentHTML('beforeend',`<aside class="e-sheet e-dock" id="slip" aria-label="베팅 슬립">
      <div class="e-sheet-top"><h2>베팅 슬립</h2><b class="e-slip-count" aria-live="polite"></b>
        <span class="e-slip-rate"></span>
        <button data-slip-toggle aria-label="베팅 슬립" aria-controls="slip-controls" aria-expanded="false">${icon('M5 15l7-7 7 7')}</button>
      </div>
      <div id="slip-controls">${slip}</div>
    </aside>`);
  }else document.body.insertAdjacentHTML('beforeend',sheet('slip','베팅 슬립',slip));
  document.querySelector('.e-footer').innerHTML=`${logo}<div>${[...community,'출석부','이용규정'].map(n=>navItem(n)).join('')}</div><button data-top aria-label="맨 위로">${icon('M5 11l7-7 7 7M12 5v16')}</button>`;
})();
