'use strict';

// Skin 1 · local member pages, cashier and private inquiries in the directory panel.
function setupServices(kind) {
  const signal=viewController.signal;
  const panel=first('자유게시판 · 메인 패널');
  const support=kind==='inquiry',withdraw=kind==='withdraw';
  const payback=kind==='payback',notes=kind==='notes',bets=kind==='bet-history';
  const attendance=kind==='attendance';
  const title=notes?'쪽지함':services[kind];
  const subtitle=attendance?'ATTENDANCE':payback?'PAYBACK':notes?'MESSAGES':bets?'BET HISTORY':support?'SUPPORT':'CASHIER';
  const cashierPage=kind==='deposit' || withdraw;
  const balance=demoBalance; // The cashier preview never moves money.
  const number=n=>n.toLocaleString('ko-KR');
  const money=n=>number(n)+'원';
  const usdt=micros=>(micros/1000000).toLocaleString('ko-KR',{maximumFractionDigits:6})+' USDT';
  const find=(selector,root=panel)=>root.querySelector(selector);
  const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const paths={
    back:'M20 12H4m7-7-7 7 7 7',
    next:'M9 6l6 6-6 6',prev:'M15 6l-6 6 6 6',down:'M6 9l6 6 6-6',
    bank:'M2 9h20L12 3 2 9Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
    wallet:'M20 8H5a2 2 0 0 1 0-4h12v4M3 6v12c0 1.1.9 2 2 2h15V8m1 4h-5a2 2 0 0 0 0 4h5z',
    gift:'M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8c0-4-6-8-7-4-1 3 3 4 7 4Zm0 0c0-4 6-8 7-4 1 3-3 4-7 4Z',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v5m0-9v.5',
    alert:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 7v6m0 3v.4',
    coin:'M3 6c0-4 18-4 18 0S3 10 3 6Zm0 0v12c0 4 18 4 18 0V6M3 12c0 4 18 4 18 0',
    reset:'M3 4v6h6m-6 0a9 9 0 1 1 1.8 7',
    history:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6m-6 4h5',
    copy:'M9 8h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM4 16H3V3h13v2',
    trash:'M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7',
    write:'M14 5l4 4M4 15 17 2l4 4L8 19l-5 1 1-5Zm9 6h8',
    mail:'M3 5h18v14H3zM3 6l9 7 9-7',
    read:'M2 9l10-6 10 6v12H2zM2 9l10 6 10-6',
    check:'M3 12l5 5L21 4',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
    calendar:'M7 2v4M17 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 15l2 2 4-4',
    flame:'M12 22a8 8 0 0 0 8-8c0-5-4-8-8-12 0 3.6 2.2 6.5-1 9.8C9 11 8 9.4 8 7.5 5.7 10 4 12.2 4 15a7.6 7.6 0 0 0 8 7Z',
    stamp:'M9.5 14v-2.5C9.5 9 7.8 8 7.8 6a4.2 4.2 0 1 1 8.4 0c0 2-1.7 3-1.7 5.5V14M5 14h14a2 2 0 0 1 2 2v2H3v-2a2 2 0 0 1 2-2ZM5 21h14',
    chat:'M8 9h8m-8 4h5M5 18l-2 3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H5Z',
    headset:'M3 15v-4a9 9 0 0 1 18 0v6a4 4 0 0 1-4 4h-5M3 11h4v7H5a2 2 0 0 1-2-2zm18 0h-4v7h3',
    list:'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
    chart:'M12 2a10 10 0 1 0 10 10H12zM16 2.8A10 10 0 0 1 21.2 8H16z',
    close:'M6 6l12 12M18 6 6 18'
  };
  const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const heading=(name,text)=>`<h2>${icon(name)}${text}</h2>`;
  const button=(name,text,style='')=>`<button type="button" class="svc-btn ${style}">${name?icon(name):''}${text}</button>`;
  const states=bets?['전체','진행중','당첨','낙첨']:['전체','접수','처리중','답변완료'];
  const categories={sports:['국내형/해외형','domestic'],inplay:['인플레이','inplay'],casino:['카지노','casino'],slots:['슬롯','slot'],etc:['기타','']};
  let category=bets && new URLSearchParams(location.search).get('tab')==='inplay'?'inplay':'sports';
  const key='service-'+kind;
  function recordsForPage(){
    if(bets)return betRecords();
    if(payback || attendance)return [];
    const saved=loadData(key,null);
    if(notes && saved===null)return sampleNotes();
    return Array.isArray(saved)?saved.filter(row=>row && Number.isFinite(row.id) &&
      (notes || support?typeof row.title==='string' && typeof row.body==='string' &&
        (notes?typeof row.read==='boolean':states.includes(row.state)):Number.isSafeInteger(row.amount))):[];
  }
  let records=recordsForPage();
  let filter='전체',current=1;
  const selected=new Set();
  const modal=document.createElement('dialog');
  if(cashierPage || support || notes){
    modal.className='wog-dialog svc-modal';
    modal.setAttribute('aria-labelledby','svc-caption');
    document.body.append(modal);
    onViewExit(()=>{modal.close();modal.remove()});
  }

  document.title=title+' | WOG · Way of Glory';
  document.body.dataset.section=kind;
  panel.className='view-grow g-directory g-service';
  panel.dataset.service=kind;
  panel.setAttribute('role','main');
  panel.setAttribute('aria-label',title);
  const bar=`<div class="svc-bar">
      <a class="svc-back" href="${routes.home}" aria-label="뒤로" title="뒤로">${icon('back')}</a>
      <h1>${title}</h1><span class="svc-en">${subtitle}</span>
      <small class="svc-demo">모의</small>
      ${attendance? `<span class="att-reset">${icon('clock')}매일 00:00 갱신 (한국 시간)</span>`:''}
      ${support?`<div class="svc-inquiry-actions">${button('bank','계좌 문의','svc-account')}${button('write','문의하기','svc-compose svc-primary')}</div>`:
       cashierPage?`<div class="svc-balance">${icon('wallet')}보유 머니 <b>${number(balance)} 원</b></div>`:''}
    </div>`;
  panel.innerHTML=bar+(attendance?'<div class="svc-scroll" role="region" aria-label="월별 출석 현황" tabindex="0"></div>':payback?paybackContent():`
    ${notes?noteTools():bets?betTools():support?`<div class="svc-filters">
      <div class="svc-tabs" role="group" aria-label="문의 상태">${states.map(label=>`<button type="button" aria-pressed="${label===filter}">${label}</button>`).join('')}</div>
      ${deletions()}</div>`:
     `<nav class="svc-tabs" aria-label="충전 및 환전">
        <a href="${routes.deposit}" ${!withdraw?'aria-current="page"':''}>충전신청</a>
        <a href="${routes.withdraw}" ${withdraw?'aria-current="page"':''}>환전신청</a>
        <button class="svc-convert" type="button">보너스전환</button>
        <button class="svc-jump" type="button">${icon('history')}${title} 내역${icon('down')}</button>
      </nav>`}
    <div class="svc-status" role="status"></div>
    <div class="svc-scroll" tabindex="0" role="region" aria-label="${title} ${cashierPage?'신청 및 내역':'목록'}">
      ${cashierPage?'<div class="svc-body"></div>':''}
      <section class="svc-records" aria-label="${support?'1대1 문의':cashierPage?title+' 내역':title}">
        ${cashierPage?`<div class="svc-row">${heading('history',title+' 내역')}${deletions()}</div>`:''}
        <div class="svc-table"></div><nav class="svc-pages" aria-label="내역 페이지"></nav>
      </section>
    </div>`);
  if (history.state?.wogBack || (document.referrer && new URL(document.referrer).origin===location.origin && history.length>1)) {
    find('.svc-back').onclick=e=>{e.preventDefault();history.back()};
  }
  if(payback)return;
  const scroller=find('.svc-scroll');
  if(attendance)return setupAttendance();
  // A software keyboard also covers the desktop-style layout on large tablets.
  // Use the visible area after the actual toolbar, including any status message.
  const viewport=window.visualViewport;
  let editor;
  function fitEditor(){
    const field=document.activeElement;
    const area=viewport.scale===1 && viewport.height<innerHeight-1 &&
      field?.matches('textarea,input[type=text],input[type=password]') && field.closest('.svc-scroll,.svc-modal');
    if(editor && editor!==area){
      editor.classList.remove('svc-editing');
      editor.style.removeProperty('--svc-room');
      editor.style.removeProperty('--svc-top');
    }
    editor=area;
    if(!area)return;
    area.classList.add('svc-editing');
    const top=area===modal?viewport.offsetTop+6:area.getBoundingClientRect().top;
    area.style.setProperty('--svc-top',top+'px');
    area.style.setProperty('--svc-room',Math.max(0,viewport.offsetTop+viewport.height-top-6)+'px');
    const rect=field.getBoundingClientRect(),bottom=area.getBoundingClientRect().bottom;
    const start=Math.max(viewport.offsetTop,top)+6;
    if(rect.top<start)area.scrollTop+=rect.top-start;
    else if(rect.bottom>bottom-6)area.scrollTop+=rect.bottom-bottom+6;
  }
  if(viewport && (cashierPage || support)){
    for(const event of ['resize','scroll'])viewport.addEventListener(event,fitEditor,{signal});
    for(const event of ['focusin','focusout'])document.addEventListener(event,fitEditor,{signal});
  }
  if(support){
    find('.svc-account').onclick=()=>inquiry(true);
    find('.svc-compose').onclick=()=>inquiry(false);
  }
  if(support || bets){
    const group=find(bets?'.svc-bet-states':'.svc-tabs');
    for(const tab of group.children)tab.onclick=()=>{
      filter=tab.textContent;
      for(const item of tab.parentElement.children)item.setAttribute('aria-pressed',String(item===tab));
      current=1;selected.clear();renderTable();scroller.scrollTop=0;
    };
  }
  if(notes)find('.svc-mark-all').onclick=readAll;
  if(bets){
    for(const tab of find('.svc-bet-tabs').children)tab.onclick=()=>{
      if(category===tab.dataset.category)return;
      category=tab.dataset.category;
      for(const item of tab.parentElement.children)item.setAttribute('aria-pressed',String(item===tab));
      find('.svc-bet-states').hidden=!isSports();
      records=betRecords();
      find('.svc-bet-states button').click();
    };
  }
  if(cashierPage){
    find('.svc-convert').onclick=()=>previewOnly('보너스전환');
    find('.svc-jump').onclick=()=>jumpToRecords();
    cashier();
  }
  if(!bets){
    find('.svc-remove').onclick=()=>remove(false);
    find('.svc-clear').onclick=()=>remove(true);
  }
  renderTable();
  window.addEventListener('pageshow',e=>{
    if(!e.persisted)return;
    records=recordsForPage();
    selected.clear();renderTable();
  },{signal});
  function jumpToRecords(){
    const box=find('.svc-records');
    scroller.scrollTop+=box.getBoundingClientRect().top-scroller.getBoundingClientRect().top-10;
    box.tabIndex=-1;
    box.focus({preventScroll:true});
  }

  function deletions(){
    return `<div class="svc-deletions">${button('trash','선택 삭제','svc-remove')}${button('','전체 삭제','svc-clear')}</div>`;
  }
  function tell(text){
    const status=find('.svc-status');
    status.textContent=text;
    clearTimeout(status.hide);
    status.hide=setTimeout(()=>{status.textContent=''},3000);
  }
  // All data belongs to this preview tab. Never submit forms to an external service.
  function show(caption,content,confirm,onSubmit){
    modal.innerHTML=`<div class="svc-popup">
      <header><h2 id="svc-caption">${caption}</h2><small class="svc-demo">모의</small>
        <button type="button" class="svc-close" aria-label="닫기">${icon('close')}</button></header>
      <form novalidate autocomplete="off">
        ${content}
        <p class="svc-error" role="alert"></p>
        <div class="svc-buttons">${button('',confirm?'취소':'닫기','svc-cancel')}
        ${confirm?`<button type="submit" class="svc-btn svc-primary">${confirm}</button>`:''}</div>
      </form></div>`;
    modal.querySelector('.svc-close').onclick=modal.querySelector('.svc-cancel').onclick=()=>modal.close();
    modal.querySelector('form').oninput=e=>{
      find('.svc-error',modal).textContent='';
      e.target.removeAttribute('aria-invalid');
    };
    modal.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      if(!confirm || onSubmit()!==false)modal.close();
    };
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    modal.querySelector('input:not([readonly]),.svc-copy,.svc-cancel').focus({preventScroll:true});
  }
  function dialogError(text,field){
    const error=find('.svc-error',modal);
    error.textContent=text;
    if(field){field.setAttribute('aria-invalid','true');field.focus()}
    else error.scrollIntoView({block:'nearest'});
    return false;
  }
  function inquiry(account){
    show('1대1 문의 등록',`
      <label>제목<input class="svc-subject" type="text" autocomplete="off" placeholder="제목을 입력해주세요." value="${account?'계좌 문의':''}" required></label>
      <label>문의 내용<textarea rows="6" placeholder="문의 내용을 상세하게 입력해주세요." required></textarea></label>
      <p class="svc-note">※ 욕설, 상대방 비방글, 타사이트 언급, 홍보 등은 경고없이 삭제되며 사이트 이용에 제한을 받을 수 있습니다.</p>
      <p class="svc-local">이 탭에만 저장되는 모의 문의입니다. 개인정보나 계좌번호를 입력하지 마세요.</p>`,
    '등록',()=>{
      const subject=find('.svc-subject',modal),content=find('textarea',modal);
      if(!subject.value.trim())return dialogError(subject.placeholder,subject);
      if(!content.value.trim())return dialogError(content.placeholder,content);
      const row={id:Date.now(),title:subject.value.trim(),body:content.value.trim(),state:'접수'};
      if(!add('inquiry',row))return false;
      if(support){
        find('.svc-tabs button').click();
        tell('모의 문의를 이 탭에 저장했습니다.');
      }else{
        tell('고객센터 문의 목록에 모의 문의를 저장했습니다.');
      }
    });
    if(account)find('textarea',modal).focus();
  }
  function add(type,row){
    const dest='service-'+type;
    const list=loadData(dest,[]);
    const updated=[row,...(Array.isArray(list)?list:[])];
    saveData(dest,updated);
    if(loadData(dest,[])[0]?.id!==row.id)return dialogError('이 탭에 내역을 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.');
    if(type===kind)records=updated;
    return true;
  }
  function remove(every){
    const target=every?'전체':`선택한 ${selected.size}건의`;
    const what=notes?'쪽지':support?'문의':title;
    const object=notes?'쪽지를':what+' 내역을';
    show(every?'전체 삭제':'선택 삭제',`<p>${target} ${object} 삭제하시겠습니까?</p>`,'삭제',()=>{
      const keep=every?[]:records.filter(row=>!selected.has(row.id));
      saveData(key,keep);
      if(loadData(key,null)?.length!==keep.length)return dialogError('내역을 삭제하지 못했습니다.');
      records=keep;selected.clear();renderTable();
      tell(object+' 삭제했습니다.');
    });
  }
  function view(row){
    show('1대1 문의 내역',`<div class="svc-row"><span class="svc-state">${esc(row.state)}</span><time>${stamp(row.id)}</time></div>
      <h3 class="svc-subject-text">${esc(row.title)}</h3><p class="svc-content">${esc(row.body)}</p>
      ${row.answer?`<h3 class="svc-answer">답변</h3><p class="svc-content">${esc(row.answer)}</p>`:''}`);
  }
  function stamp(id){
    const time=new Date(id);
    return time.toLocaleDateString('sv-SE')+' '+time.toTimeString().slice(0,5);
  }
  function renderTable(){
    const table=find('.svc-table'),pages=find('.svc-pages');
    const matches=filter==='전체'?records:records.filter(row=>row.state===filter);
    const perPage=10,count=Math.max(1,Math.ceil(matches.length/perPage));
    current=Math.min(current,count);
    const rows=matches.slice((current-1)*perPage,current*perPage);
    if(bets)renderBets(table,rows);
    else{
      if(notes)renderNotes(table,rows);
      else renderRequests(table,rows,perPage);
      bindSelection(table,rows);
    }
    renderPages(pages,count);
  }
  function renderRequests(table,rows,perPage){
    const nothing=support?'1대1 문의 내역이 없습니다.':'거래 내역이 존재하지 않습니다.';
    const type=support?'문의':title;
    table.innerHTML=`<div class="svc-columns">
      <input type="checkbox" class="svc-check-all" aria-label="현재 페이지 ${type} 전체 선택" ${rows.length?'':'disabled'}>
      <span>${support?'제목':'신청일시'}</span><span>${support?'등록일':title+' 금액'}</span>${!withdraw&&!support?'<span>보너스 선택</span>':''}<span>상태</span>
    </div><div class="svc-lines">
      ${rows.length?rows.map((row,index)=>`<div class="svc-line">
        <input type="checkbox" aria-label="${type} ${(current-1)*perPage+index+1}번 선택" ${selected.has(row.id)?'checked':''}>
        ${support?`<button type="button" class="svc-read"><span>${esc(row.title)}</span>${icon('next')}</button><time>${stamp(row.id)}</time>`:
        `<time>${stamp(row.id)}</time><b>${money(row.amount)}${withdraw && Number.isSafeInteger(row.usdtMicros)?`<small class="svc-coin-history">${usdt(row.usdtMicros)}</small>`:''}</b>${withdraw?'':`<span class="svc-chosen">${esc(row.bonus)}</span>`}`}
        <span class="svc-state" data-done="${row.state==='답변완료'}">${support?esc(row.state):'모의 접수'}</span>
      </div>`).join(''):`<div class="svc-empty">${icon(support?'chat':'history')}<p>${nothing}</p></div>`}
    </div>`;
  }
  function bindSelection(table,rows){
    const master=find('.svc-check-all'),checks=all('.svc-lines input',table);
    const refresh=()=>{
      const n=checks.filter(c=>c.checked).length;
      master.checked=n>0 && n===rows.length;
      master.indeterminate=n>0 && n<rows.length;
      find('.svc-remove').disabled=selected.size===0;
      find('.svc-clear').disabled=records.length===0;
    };
    checks.forEach((input,i)=>{
      input.onchange=()=>{selected[input.checked?'add':'delete'](rows[i].id);refresh()};
      if(support)find('.svc-read',input.parentElement).onclick=()=>view(rows[i]);
    });
    master.onchange=()=>{
      checks.forEach((input,i)=>{input.checked=master.checked;selected[input.checked?'add':'delete'](rows[i].id)});
      refresh();
    };
    refresh();
  }
  function renderPages(pages,count){
    const start=Math.max(1,Math.min(count-4,current-2));
    pages.replaceChildren();
    function pageButton(label,html,target,disabled=false){
      const btn=document.createElement('button');
      btn.type='button';btn.innerHTML=html;btn.setAttribute('aria-label',label);
      if(!disabled && target===current)btn.setAttribute('aria-current','page');
      btn.disabled=disabled;
      btn.onclick=()=>{
        if(current===target)return;
        current=target;renderTable();
        if(cashierPage)jumpToRecords();
        else scroller.scrollTop=0;
        find('[aria-current="page"]',pages).focus({preventScroll:true});
      };
      pages.append(btn);
    }
    pageButton('이전',icon('prev'),current-1,current===1);
    for(let n=start;n<=Math.min(start+4,count);n++)pageButton(n+'페이지',String(n),n);
    pageButton('다음',icon('next'),current+1,current===count);
  }

  function setupAttendance(){
    // This preview has one member. Persist only that member's checked dates, not the session.
    const storageKey='wog-attendance-123';
    const dayMs=86400000, koreaOffset=9*3600000;
    const localDay=()=>Math.floor((Date.now()+koreaOffset)/dayMs);
    const iso=day=>new Date(day*dayMs).toISOString().slice(0,10);
    const monthOf=day=>{
      const date=new Date(day*dayMs);
      return date.getUTCFullYear()*12+date.getUTCMonth();
    };
    let today=localDay(),month=monthOf(today),timer;
    scroller.innerHTML=`<div class="att-page">
      <div class="att-summary">
        <img src="assets/graphite-attendance.webp" width="1188" height="440" alt="">
        <dl>
          <div><dt>${icon('calendar')}<span>이번 달 출석</span></dt><dd class="att-total"></dd></div>
          <div><dt>${icon('flame')}연속 출석</dt><dd class="att-streak"></dd></div>
        </dl>
        ${button('stamp','오늘 출석하기','svc-primary att-submit')}
      </div>
      <div class="att-nav">
        <button type="button" class="att-prev" aria-label="이전 달">${icon('prev')}</button>
        <h2 id="att-month" aria-live="polite"></h2>
        <button type="button" class="att-next" aria-label="다음 달">${icon('next')}</button>
        ${button('calendar','오늘','att-today')}
      </div>
      <table class="att-grid" aria-labelledby="att-month">
        <thead><tr>${[...'일월화수목금토'].map(d=>`<th scope="col">${d}</th>`).join('')}</tr></thead>
        <tbody></tbody>
      </table>
      <p class="att-message" role="status" aria-atomic="true"></p>
    </div>`;
    const submit=find('.att-submit'),message=find('.att-message'),days=find('.att-grid tbody');
    function readDays(){
      const data=JSON.parse(localStorage.getItem(storageKey) || '[]');
      if(!Array.isArray(data))throw new Error('출석 기록 형식 오류');
      return new Set(data.filter(d=>typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d)));
    }
    function notice(state,text){
      message.dataset.state=state;
      message.innerHTML=icon(state==='done'?'check':state==='error'?'alert':'info')+text;
    }
    function render(fresh=false){
      let history;
      try{history=readDays()}catch{history=null}
      const year=Math.floor(month/12),m=month%12;
      const start=Date.UTC(year,m,1)/dayMs,firstWeekday=new Date(start*dayMs).getUTCDay();
      const count=Date.UTC(year,m+1,1)/dayMs-start;
      const done=history?.has(iso(today));
      // Yesterday's streak stays active until the end of today in Korea.
      let streak=0;
      for(let d=done?today:today-1;history?.has(iso(d));d--)streak++;
      find('.att-streak').textContent=history?streak+'일':'—';
      find('.att-summary dt span').textContent=month===monthOf(today)?'이번 달 출석':(m+1)+'월 출석';
      find('#att-month').textContent=`${year}년 ${m+1}월`;
      submit.disabled=!history || done;
      submit.innerHTML=done?icon('check')+'오늘 출석 완료':icon('stamp')+'오늘 출석하기';
      const cells=[];
      let total=0;
      for(let i=0;i<Math.ceil((firstWeekday+count)/7)*7;i++){
        const index=i-firstWeekday;
        if(index<0 || index>=count){cells.push('<td></td>');continue}
        const day=start+index,date=iso(day),isToday=day===today,checked=day<=today && history?.has(date);
        if(checked)total++;
        const label=`<time datetime="${date}">${index+1}${isToday?'<small>오늘</small>':''}</time>`;
        const stamp=`<span class="att-seal${fresh && isToday?' just-stamped':''}">${icon('check')}출석</span>`;
        const action=`<button type="button" aria-label="${m+1}월 ${index+1}일 출석하기">${icon('stamp')}<span>출석하기</span></button>`;
        cells.push(`<td${isToday?' aria-current="date" tabindex="-1"':''}>${label}${checked?stamp:isToday && history?action:''}</td>`);
      }
      find('.att-total').textContent=history?total+'일':'—';
      days.innerHTML=cells.map((cell,i)=>(i%7===0?'<tr>':'')+cell+(i%7===6?'</tr>':'')).join('');
      if(!history)notice('error','출석 기록을 불러올 수 없습니다. 브라우저 저장 설정을 확인해 주세요.');
      else if(done)notice('done','오늘 출석이 완료되었습니다. 내일 또 만나요!');
      else notice('info','하루에 한 번, 오늘 날짜에만 출석할 수 있습니다.');
    }
    function goToday(){
      if(month!==monthOf(today)){month=monthOf(today);render()}
      const cell=find('td[aria-current="date"]');
      if(cell){
        (cell.querySelector('button')||cell).focus({preventScroll:true});
        cell.scrollIntoView({block:'nearest',inline:'nearest'});
      }
    }
    function checkIn(){
      if(!signedIn || signal.aborted)return;
      if(today!==localDay()){refreshDay();goToday();return}
      const date=iso(today);
      let fresh=false;
      try{
        const history=readDays();
        if(!history.has(date)){
          history.add(date);
          localStorage.setItem(storageKey,JSON.stringify([...history]));
          fresh=true;
        }
      }catch{
        notice('error','출석을 저장하지 못했습니다. 브라우저 저장 설정을 확인해 주세요.');
        message.scrollIntoView({block:'nearest'});
        return;
      }
      month=monthOf(today);
      render(fresh);
      goToday();
    }
    function refreshDay(){
      const next=localDay();
      if(next!==today){
        if(month===monthOf(today))month=monthOf(next);
        today=next;
        render();
      }
      clearTimeout(timer);
      timer=setTimeout(refreshDay,(today+1)*dayMs-koreaOffset-Date.now()+50);
    }
    submit.onclick=checkIn;
    days.onclick=event=>{if(event.target.closest('button'))checkIn()};
    find('.att-prev').onclick=()=>{month--;render()};
    find('.att-next').onclick=()=>{month++;render()};
    find('.att-today').onclick=goToday;
    window.addEventListener('storage',event=>{if(event.key===storageKey || event.key===null)render()},{signal});
    document.addEventListener('visibilitychange',refreshDay,{signal});
    window.addEventListener('pageshow',refreshDay,{signal});
    onViewExit(()=>clearTimeout(timer));
    render();
    refreshDay();
  }

  function paybackContent(){
    const levels=[[5,100],[5,100],[6,150],[7,250],[8,300],[10,500]];
    const rules=[
      '페이백은 매주 화요일 지급되며, 당일 문의 시 확인 후 지급됩니다.',
      '지난 한 주간(화요일~월요일) 입금액에서 출금액을 제외한 차액 기준으로 산정됩니다.',
      '정산·이벤트 중복 적용 시 운영진 판단 하에 지급이 제한될 수 있습니다.',
      '주간 일정 횟수 이상 환전 내역이 있는 경우 지급이 제한될 수 있습니다.',
      '부정 이용(어뷰징) 적발 시 페이백 회수 및 이용이 제한될 수 있습니다.'
    ];
    const rolling=[[100,'스포츠','2폴더 이상'],[200,'실시간'],[300,'미니게임'],[300,'카지노']];
    return `<div class="svc-scroll" tabindex="0" role="region" aria-label="페이백 이벤트 안내">
      <div class="svc-payback">
        <div class="svc-pay-art">
          <img class="svc-pay-image" alt="" src="assets/graphite-home/art/payback.png" width="1536" height="1024">
          <img class="svc-pay-logo" alt="WOG" src="assets/offer/wog-lion.png">
          <h2><span>페이백</span> 이벤트</h2>
        </div>
        <section class="svc-box svc-benefits">
          ${heading('gift','이벤트 혜택')}
          <ol>${levels.map(([percent,limit],i)=>`<li>
            <h3>${i===5?'VIP':i+1}레벨</h3>
            <div>페이백 <b>${percent}<small>%</small></b></div>
            <p>최대지급액 <strong>${limit}만원</strong></p>
          </li>`).join('')}</ol>
          <p class="svc-note">(매주 화요일 ~월요일까지 입출금차액 5% 지급됩니다)</p>
        </section>
        <section class="svc-box svc-pay-rules">
          ${heading('info','주의사항')}
          <ul>${rules.map(rule=>`<li>${rule}</li>`).join('')}</ul>
        </section>
        <section class="svc-box svc-pay-roll">
          ${heading('chart','롤링 규정')}
          <dl>${rolling.map(([percent,label,detail])=>`<div>
            <dt>${label}${detail?` <small>(${detail})</small>`:''}</dt><dd>${percent}%</dd>
          </div>`).join('')}</dl>
          <p>${icon('check')}해당 롤링 조건을 충족한 후 출금이 가능합니다.</p>
        </section>
      </div>
    </div>`;
  }

  // Local examples only. An empty saved inbox must stay empty after deletion.
  function sampleNotes(){
    const now=Date.now();
    const sample=[
      {id:now-1800000,title:'페이백 지급 안내',body:'페이백은 매주 화요일 지급되며, 당일 문의 시 확인 후 지급됩니다.\n자세한 내용은 페이백 이벤트의 주의사항과 롤링 규정을 확인해 주세요.',read:false},
      {id:now-86400000,title:'고객센터 이용 안내',body:'회원님, 안녕하세요.\n이용 중 궁금하신 사항은 고객센터에서 1대1 문의를 등록해 주세요.',read:false},
      {id:now-172800000,title:'회원가입',body:'WOG 회원가입을 환영합니다.\n안전한 이용을 위해 계정 정보를 다른 사람과 공유하지 마세요.',read:true}
    ];
    saveData(key,sample);
    return sample;
  }
  function noteTools(){
    return `<div class="svc-note-tools">
      <div class="svc-unread" role="status">${icon('mail')}읽지 않은 쪽지 <b></b></div>
      <div class="svc-deletions">${button('check','전체읽음처리','svc-mark-all svc-primary')}
        ${button('trash','선택 삭제','svc-remove')}${button('','전체 삭제','svc-clear')}</div>
    </div>`;
  }
  function unreadCount(){
    const count=records.filter(row=>!row.read).length;
    find('.svc-unread b').textContent=number(count)+'건';
    find('.svc-mark-all').disabled=!records.length;
  }
  function saveReads(updated){
    saveData(key,updated);
    if(JSON.stringify(loadData(key,null))!==JSON.stringify(updated)){
      tell('쪽지 읽음 상태를 저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.');
      return false;
    }
    records=updated;
    unreadCount();
    return true;
  }
  function readAll(){
    if(records.every(row=>row.read))return tell('읽지 않은 쪽지가 없습니다.');
    if(!saveReads(records.map(row=>({...row,read:true}))))return;
    for(const btn of all('.svc-open-note',panel))markRead(btn);
    tell('모든 쪽지를 읽음 처리했습니다.');
  }
  function markRead(btn){
    btn.dataset.unread='false';
    find('.svc-state',btn).textContent='읽음';
    find('.svc-envelope',btn).innerHTML=icon('read');
  }
  function renderNotes(table,rows){
    unreadCount();
    table.innerHTML=`<div class="svc-mail-head">
        <label class="svc-mail-check"><input type="checkbox" class="svc-check-all" aria-label="현재 페이지 쪽지 전체 선택" ${rows.length?'':'disabled'}></label>
        <span>내용</span><span>받은시간</span><span>상태</span>
      </div><div class="svc-lines">
      ${rows.length?rows.map((row,i)=>`<article class="svc-mail-row">
        <label class="svc-mail-check"><input type="checkbox" aria-label="쪽지 선택 · ${esc(row.title)}" ${selected.has(row.id)?'checked':''}></label>
        <button type="button" class="svc-open-note" aria-expanded="false" aria-controls="note-${i}" data-unread="${!row.read}">
          <span class="svc-mail-title"><span class="svc-envelope">${icon(row.read?'read':'mail')}</span>${esc(row.title)}</span>
          <time>${stamp(row.id)}</time><span class="svc-state">${row.read?'읽음':'안읽음'}</span>${icon('down')}
        </button>
        <p class="svc-mail-body" id="note-${i}" hidden>${esc(row.body)}</p>
      </article>`).join(''):`<div class="svc-empty">${icon('mail')}<p>받은 쪽지가 없습니다.</p></div>`}
      </div>`;
    all('.svc-open-note',table).forEach((btn,i)=>{
      btn.onclick=()=>{
        const body=btn.nextElementSibling;
        const open=body.hidden;
        body.hidden=!open;
        btn.setAttribute('aria-expanded',String(open));
        if(open && btn.dataset.unread==='true' && saveReads(records.map(row=>row.id===rows[i].id?{...row,read:true}:row)))markRead(btn);
        if(open)body.scrollIntoView({block:'nearest'});
      };
    });
  }

  function isSports(){
    return category==='sports' || category==='inplay';
  }
  function betTools(){
    return `<nav class="svc-tabs svc-bet-tabs" aria-label="베팅내역 탭">
        ${Object.entries(categories).map(([code,[label,mark]])=>`<button type="button" data-category="${code}" aria-pressed="${category===code}">
          ${mark?`<i class="g-nav-icon" data-mark="${mark}" aria-hidden="true"><span><img src="assets/header/nav-private-club.png" alt=""></span></i>`:icon('list')}${label}
        </button>`).join('')}
      </nav>
      <div class="svc-bet-states" role="group" aria-label="베팅 상태 필터">
        ${states.map(label=>`<button type="button" aria-pressed="${label===filter}">${label}</button>`).join('')}
      </div>`;
  }
  function betRecords(){
    if(isSports()){
      // Pre-existing receipts have no section. Preserve them in the combined sports tab.
      const receipts=loadData('european-demo-receipts',[]);
      if(!Array.isArray(receipts))return [];
      return receipts.filter(row=>row && (row.section==='inplay')===(category==='inplay') &&
        Array.isArray(row.picks) && row.picks.length && row.picks.every(p=>p && typeof p.match==='string'))
        .map(row=>({...row,state:row.state==='당첨' || row.state==='낙첨'?row.state:'진행중'}));
    }
    if(category!=='slots')return [];
    // The preview has no game server. Keep sample slot rounds separate from actual session receipts.
    const games=['게이츠 오브 올림푸스','스위트 보난자','더 도그 하우스'];
    return [0,80,0,0,150,0,50,0,0,100,0,0].map((paid,i)=>({
      game:games[Math.floor(i/4)],amount:50,paid,state:paid?'당첨':'낙첨',
      time:'2026-12-29 19:'+String(38-i).padStart(2,'0')+':'+String((47+31*i)%60).padStart(2,'0')
    }));
  }
  function renderBets(table,rows){
    if(!rows.length){
      table.innerHTML=`<div class="svc-empty">${icon('history')}<p>베팅 내역이 존재하지 않습니다.</p></div>`;
      return;
    }
    const sports=isSports();
    const grouped=value=>esc(value).replaceAll(',',',<wbr>');
    const result=row=>`<span class="svc-state" data-result="${row.state}">${row.state}</span>`;
    const columns=sports?['경기','베팅금','배당률','예상 당첨금','일자','결과']:['게임','베팅금','당첨금','일자','결과'];
    table.innerHTML=`<div class="svc-ledger" data-sports="${sports}">
      <div class="svc-ledger-head">${columns.map(label=>`<span>${label}</span>`).join('')}</div>
      ${rows.map(row=>sports?`<details class="svc-ticket">
        <summary class="svc-ledger-row">
          <span class="svc-game"><small>${row.picks.length}폴더</small>${esc(row.picks[0].match)}${row.picks.length>1?' 외 '+(row.picks.length-1)+'경기':''}</span>
          <span class="svc-wager"><small>베팅금</small>${grouped(row.amount)} 원</span>
          <span class="svc-multiple"><small>배당률</small>${grouped(row.odds)}</span>
          <b class="svc-return"><small>예상 당첨금</small>${grouped(row.payout)}</b>
          <time>${esc(row.time)}</time>${result(row)}${icon('down')}
        </summary>
        <div class="svc-picks">
          ${row.picks.map(p=>`<div><div>${p.game?`<small>${esc(p.game)}</small>`:''}<b>${esc(p.match)}</b></div>
            <span>${esc(p.pick)}</span><strong>${esc(p.odd)}</strong></div>`).join('')}
          <p>${grouped(row.amount)} 원 × ${grouped(row.precise || row.odds)}<b>예상 당첨금 ${grouped(row.payout)}</b></p>
        </div>
      </details>`:`<div class="svc-ledger-row">
        <span class="svc-game"><small>${categories[category][0]}</small>${esc(row.game)}</span>
        <span class="svc-wager"><small>베팅금</small>${money(row.amount)}</span>
        <b class="svc-return"><small>당첨금</small>${money(row.paid)}</b>
        <time>${esc(row.time)}</time>${result(row)}
      </div>`).join('')}
    </div>`;
  }

  function cashier(){
    const root=find('.svc-body');
    const method=withdraw?'출금':'입금';
    const methods=`<div class="svc-method" role="group" aria-label="${method} 방식">
      <button type="button" aria-pressed="true">${icon('bank')}계좌${method}</button>
      <button type="button" aria-pressed="false">${icon('coin')}가상화폐${method}</button></div>`;
    const rolling=`<section class="svc-box svc-rolling">
      <div class="svc-row">${heading('chart','보유 롤링 현황')}<b>총 <strong>0원</strong></b></div>
      <table><thead><tr><th>구분</th><th>보유 비중</th><th>보유 롤링</th></tr></thead>
      <tbody>${['프리매치','인플레이','미니게임','카지노','슬롯','기타'].map(label=>`<tr>
        <th scope="row">${label}</th><td><div><i></i>0.00%</div></td><td>0원</td></tr>`).join('')}</tbody></table>
      </section>`;
    const ask=`<section class="svc-box svc-ask">
      <div>${heading('headset','환전 문의')}<p>30분이상 입금이 지연될 경우 1:1 문의 부탁드립니다.</p></div>
      ${button('chat','1:1 문의','svc-contact')}</section>`;
    const deposit=`<section class="svc-box svc-ask">
      <div>${heading('bank','입금 계좌 안내')}<p>'입금 계좌 요청' 버튼 클릭 시 입금 계좌를 안내해 드립니다.</p></div>
      ${button('','입금 계좌 요청'+icon('next'),'svc-request')}</section>
      <section class="svc-offers" aria-labelledby="svc-offer-caption">
        <div class="svc-row"><h2 id="svc-offer-caption">${icon('gift')}보너스 선택</h2>
          <button type="button" class="svc-skip">충전 금액${icon('down')}</button></div>
        <div class="svc-options" role="radiogroup" aria-labelledby="svc-offer-caption"></div></section>`;
    const box=`<form class="svc-amount svc-box" autocomplete="off" novalidate>
      <div class="svc-row">${heading('coin',title+' 금액')}${withdraw?'<span>최소 환전 금액 <b>10,000 원</b></span>':'<button type="button" class="svc-change" aria-label="보너스 선택 변경"></button>'}</div>
      <p>${withdraw?'환전하실 금액을 입력하신 후 [환전 신청] 버튼을 눌러 주세요':'안내 드린 계좌로 이체 후 입금액 기입 뒤 [충전 요청] 버튼을 눌러 주세요'}</p>
      <label class="svc-field"><input type="text" class="svc-value" inputmode="numeric" autocomplete="off" placeholder="${title} 금액을 입력하세요" aria-label="${title} 금액" aria-describedby="svc-amount-error" required><span>원</span></label>
      <div class="svc-presets">${[1,3,5,10,50,100,500].map(v=>`<button type="button" data-add="${v*10000}">${v}만원</button>`).join('')}
        <button type="button" data-add="0">${icon('reset')}초기화</button></div>
      ${withdraw?`<label class="svc-password">환전 비밀번호<input type="password" aria-describedby="svc-pass-hint svc-amount-error" inputmode="numeric" autocomplete="new-password" placeholder="환전 비밀번호를 입력해 주세요" required></label>
        <p class="svc-note" id="svc-pass-hint">테스트 번호 <b>0000</b>만 사용하세요. 실제 비밀번호를 입력하지 마세요.</p>`:
        `<p class="svc-note">※ 충전 요청 시 반드시 회원님 성함으로 이체해 주시기 바랍니다.</p>`}
      <p class="svc-error" role="alert" id="svc-amount-error"></p>
      <button type="submit" class="svc-btn svc-primary" ${withdraw?'':'disabled'}>${title} 요청</button>
    </form>`;
    // Fixed preview quotes and non-transferable wallet examples.
    const rate=withdraw?1345:1347,minimum=10,maximum=10000;
    const limits=minimum+' ~ '+maximum+' USDT';
    const personalWallet='T7pK39sH5W••••••••6zCmX4Rr2Y';
    const wallet=`<section class="svc-box svc-wallet">
      ${heading('wallet',withdraw?'수신 USDT(TRC20) 지갑주소':'등록된 송신 지갑')}
      <div class="svc-address">${personalWallet}</div>
      ${withdraw?'':`<p>표시되는 회사 지갑으로 반드시 위 등록 지갑에서 전송해 주세요.</p>
        ${button('','입금 지갑주소 보기','svc-primary svc-show-wallet')}`}
    </section>`;
    const coinIntro=`<section class="svc-box svc-coin-intro">
      ${heading('coin','USDT 원클릭 충전 안내')}
      <p>등록한 개인 지갑에서 회사 지갑으로 USDT(TRC20)를 전송하면 확인 후 자동 충전됩니다. 별도 충전신청 없이 아래에서 입금 지갑주소를 확인해 주세요.</p>
    </section>`;
    const rateBox=`<div><dt>현재 KRW-USDT 환율</dt><dd>${money(rate)}</dd></div>`;
    const coinCalc=`<section class="svc-box svc-coin-calc">
      <div class="svc-row">${heading(withdraw?'coin':'chart',withdraw?'USDT 환전 신청':'참고용 예상 충전액 계산 (선택)')}<small class="svc-demo">모의 환율</small></div>
      ${withdraw?`<p>신청 금액은 현재 환율로 다시 계산되며 수수료는 회사가 부담합니다. 신청 후 승인 및 전송까지 시간이 걸릴 수 있습니다.</p>
        <dl class="svc-rates"><div><dt>환전 가능금액</dt><dd>${money(balance)}</dd></div>${rateBox}</dl>
        <p class="svc-rate-info">1회 한도: ${limits}</p>
        ${balance<minimum*rate?'<p class="svc-error">현재 환율 기준 잔액이 최소 환전 한도보다 부족합니다.</p>':''}
        <div class="svc-basis" role="group" aria-label="환전 금액 기준">
          <button type="button" aria-pressed="false" data-unit="KRW">KRW 기준</button>
          <button type="button" aria-pressed="true" data-unit="USDT">USDT 기준</button>
        </div>`:
        `<dl class="svc-rates">${rateBox}<div><dt>1회 충전 한도</dt><dd>${limits}</dd></div></dl>
        <p class="svc-rate-info">환율 기준시각: <time datetime="2026-12-30T17:13:38+09:00">2026. 12. 30. 오후 5:13:38</time></p>
        <div class="svc-chain"><span>전송 네트워크</span><b>TRON · USDT (TRC20)</b><small>MAINNET</small></div>`}
      <label class="svc-coin-label" for="svc-coin-input">${withdraw?'USDT 환전 신청금액':'전송 예정 수량 (선택)'}</label>
      <div class="svc-field"><input id="svc-coin-input" class="svc-coin-input" type="text" inputmode="decimal" autocomplete="off"
        placeholder="${withdraw?'USDT 금액 입력':'USDT 수량 입력'}" aria-describedby="svc-coin-error" ${withdraw?'required':''}><span>USDT</span></div>
      <p class="svc-error" role="alert" id="svc-coin-error"></p>
      <dl class="svc-estimate" aria-live="polite" aria-atomic="true">
        <div><dt>${withdraw?'원화 차감 예정액':'예상 충전금액'}</dt><dd class="svc-krw">-</dd></div>
        ${withdraw?`${icon('next')}<div><dt>최종 수령 예정수량</dt><dd class="svc-usdt">-</dd></div>`:''}
      </dl>
      ${withdraw?'':'<p>예상 금액은 현재 환율 기준이며 실제 입금 확인 시점의 환율에 따라 달라질 수 있습니다.</p>'}
    </section>`;
    const coinForm=`<form class="svc-coin-form" autocomplete="off" novalidate>
      ${coinCalc}
      <div class="svc-box svc-coin-auth">
        <label class="svc-password">환전비밀번호<input class="svc-coin-pin" type="password" inputmode="numeric" autocomplete="new-password"
          aria-describedby="svc-coin-hint svc-pin-error" placeholder="환전 비밀번호 입력" required></label>
        <button type="submit" class="svc-btn svc-primary svc-coin-submit" disabled>USDT 환전신청</button>
        <p class="svc-note" id="svc-coin-hint">테스트 번호 <b>0000</b>만 사용하세요. 실제 비밀번호를 입력하지 마세요.</p>
        <p class="svc-error" role="alert" id="svc-pin-error"></p>
      </div>
    </form>`;
    const coinHelp=withdraw?notes('USDT 환전 주의사항',[
      '반드시 USDT를 지원하는 TRON(TRC20) 지갑주소를 입력해 주세요.',
      '입력한 지갑주소가 잘못된 경우 전송된 자산을 복구할 수 없습니다.',
      '서버가 신청 시점의 최신 환율로 수량과 차감액을 다시 계산합니다.',
      '환전 승인 및 체인 전송 완료까지 시간이 걸릴 수 있습니다.'
    ]):steps('USDT 충전 절차',[
      ['','가입 시 등록한 개인 TRON 지갑주소를 확인합니다.'],
      ['','필요하면 전송 예정 USDT 수량을 입력해 예상 원화 금액을 확인합니다.'],
      ['','입금 지갑주소 보기 버튼을 눌러 회사 지갑주소를 요청합니다.'],
      ['','등록된 개인 지갑에서 회사 지갑으로 USDT(TRC20)를 전송합니다.']
    ]);
    const coinNotes=notes('이용 안내사항',[
      '반드시 TRON(TRC20) 네트워크를 사용해 주세요.',
      '등록되지 않은 송신 지갑에서 전송하면 자동 충전되지 않을 수 있습니다.',
      '예상 충전금액은 참고값이며 실제 확인 시점 환율에 따라 달라질 수 있습니다.'
    ]);
    const help=withdraw?steps('환전 방법',[
      ['24시간 자유 환전','24시간 자유롭게 환전이 가능하며 신청 후 최장 3~5분 정도 소요됩니다. [단, 환전 업무가 집중적으로 발생하는 시간에는 다소 지연될 수 있습니다.]'],
      ['입금 계좌 정보 검증','환전 신청이 지연되는 경우 회원님의 가입 계좌 정보가 불일치하는 사례가 대다수입니다. [지연 시 고객센터에 문의하시면 신속히 처리해 드립니다.]'],
      ['환전 계좌 변경 요청','보안 계좌 변경은 고객센터 1:1 문의를 통해 본인 확인 완료 후 변경할 수 있습니다. [보유머니 또는 포인트 잔액이 남아있을 때는 변경이 불가할 수 있습니다.]'],
      ['환전 금액 단위','환전은 10,000원 단위로 신청할 수 있습니다. [최소 10,000원 이상 신청 가능하며 10,000원 미만 단위는 환전이 불가합니다.]']
    ]):steps('입금 절차 안내',[
      ['계좌 문의',"좌측의 '입금 계좌 요청' 버튼을 클릭하여 안전하게 전용 계좌번호를 실시간으로 안내 받습니다."],
      ['안내 계좌 입금','반드시 가입하신 회원 예금주명과 동일한 명의의 계좌를 통해 안내된 계좌로 안전한 계좌이체를 진행합니다.'],
      ['보너스 선택','이용하실 콘텐츠 성격에 알맞은 보너스를 선택하여 추가 혜택을 사전에 미리 설정합니다.'],
      ['충전 신청',"이체를 완료한 입금액을 충전 금액란에 입력하신 후 '충전 요청 완료' 버튼을 클릭하시면 즉시 자동 충전 처리됩니다."]
    ]);
    const caution=withdraw?notes('환전 시 주의사항',[
      '<strong>베팅 내역 검토 필수</strong>정상적인 베팅 완료 내역 확인 후 환전이 진행됩니다. [베팅 오류나 부정 베팅이 감지되면 환전이 정중히 취소될 수 있습니다.]',
      '<strong>롤링 조건 충족 여부</strong>선택하신 충전 옵션의 롤링 요구 사항을 충족하지 못하면 환전 신청이 취소됩니다. [진행 전 좌측의 롤링 충족 현황을 다시 한 번 확인해 주십시오.]',
      '<strong>주요 경기 종료 직후 혼잡</strong>주요 경기나 정규 시즌 리그 종료 직후에는 거래가 일시 몰릴 수 있습니다. [접수 순서대로 지연 없이 신속하게 입금 처리를 완료해 드리겠습니다.]'
    ]):notes('이용상 안내사항',[
      "<strong>실명 예금주 이체 의무</strong>안전한 거래 처리를 위해 '반드시 가입 시 등록하신 예금주 성함'과 완전히 일치하는 명의로만 입금해 주시기 바랍니다. 성함이 다를 경우 자동 처리가 되지 않아 승인이 극히 지연될 수 있습니다.",
      '가상자산(암호화폐) 입금의 경우, 이체 하시기 전 반드시 가입자 고유의 해당 코인 주소 발급을 갱신 받으셔야 수령인 식별이 정확히 진행됩니다.',
      '충전 신청은 최소 10,000원 이상부터 가능하며, 오입금된 자산은 복구가 불가능할 수 있으니 신청 시 신중을 기해주시기 바랍니다.'
    ]);
    // Keep the same reading and tab order in the two-column and stacked layouts.
    root.innerHTML=`<div class="svc-col svc-conditions">
        ${methods}
        <div class="svc-bank">${withdraw?ask:deposit}</div>
        <div class="svc-coins" hidden>${withdraw?'':coinIntro}${wallet}</div>
        ${withdraw?rolling:''}
      </div>
      <div class="svc-col svc-entry">
        <div class="svc-bank">${box}${help}</div>
        <div class="svc-coins" hidden>${withdraw?coinForm:coinCalc}</div>
      </div>
      <div class="svc-bank svc-guide">${caution}</div>
      <div class="svc-coins svc-guide" hidden>${coinHelp}${withdraw?'':coinNotes}</div>`;

    const form=find('.svc-amount'),input=find('.svc-value'),password=find('.svc-password input',form);
    const error=find('.svc-amount .svc-error'),submit=find('[type=submit]',form);
    const tabs=all('.svc-method button',root);
    const resetCoinPin=setupCoin();
    let choice=null;
    tabs.forEach((btn,i)=>btn.onclick=()=>{
      if(btn.getAttribute('aria-pressed')==='true')return;
      for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab===btn));
      for(const el of all('.svc-bank',root))el.hidden=i===1;
      for(const el of all('.svc-coins',root))el.hidden=i!==1;
      if(password)password.value='';
      resetCoinPin();
      resetError();
    });
    if(withdraw){
      find('.svc-contact').onclick=()=>inquiry(false);
      // Transient demo PIN only. Never keep it in a record or in page history.
      password.oninput=resetError;
      window.addEventListener('pagehide',()=>{password.value='';resetCoinPin()},{signal});
    }else{
      find('.svc-skip').onclick=()=>{
        input.focus({preventScroll:true});
        form.scrollIntoView({block:'start'});
      };
      find('.svc-change').onclick=()=>{
        find('.svc-bonus input:checked')?.focus({preventScroll:true});
        find('.svc-offers').scrollIntoView({block:'start'});
      };
      find('.svc-request').onclick=()=>show('입금 계좌 안내',
        '<p>모의 화면에서는 실제 입금 계좌가 발급되지 않습니다.</p><p class="svc-local">계좌 문의를 작성하면 이 탭의 고객센터에서 확인할 수 있습니다.</p>',
        '계좌 문의',()=>{inquiry(true);return false});
      loadBonuses();
    }
    function showDepositWallet(){
      // This intentionally invalid demo address and its offline QR are a pair.
      const address='T8vC2kYs6G-WOG-DEMO-4dPkF7eW5s';
      show('입금 지갑주소',`
        <div class="svc-row"><b>TRON · USDT (TRC20)</b><small class="svc-demo">MAINNET</small></div>
        <div class="svc-deposit-wallet">
          <img src="assets/graphite-deposit-demo.svg" width="185" height="185" alt="모의 입금 지갑주소 QR 코드">
          <div>
            <label for="svc-deposit-address">회사 지갑주소</label>
            <input id="svc-deposit-address" class="svc-address" readonly inputmode="none" dir="ltr" value="${address}">
            <button type="button" class="svc-btn svc-primary svc-copy" aria-live="polite">${icon('copy')}주소 복사</button>
            <p class="svc-local">모의 화면의 예시 주소입니다. <span>실제 입금이나 송금에 사용할 수 없습니다.</span></p>
          </div>
        </div>`);
      const field=find('#svc-deposit-address',modal),copy=find('.svc-copy',modal);
      let reset;
      copy.onclick=async()=>{
        let copied=false;
        try{
          if(navigator.clipboard?.writeText){
            await navigator.clipboard.writeText(field.value);
            copied=true;
          }else{
            field.select();
            copied=document.execCommand('copy');
          }
        }catch{ /* Keep manual selection available when clipboard access is denied. */ }
        if(!modal.open || !copy.isConnected)return;
        if(!copied){
          field.focus({preventScroll:true});
          field.select();
        }
        copy.innerHTML=copied?icon('check')+'복사 완료':'선택된 주소를 직접 복사해 주세요';
        clearTimeout(reset);
        reset=setTimeout(()=>{copy.innerHTML=icon('copy')+'주소 복사'},copied?1800:4000);
      };
    }
    function setupCoin(){
      const field=find('.svc-coin-input'),won=find('.svc-krw'),received=find('.svc-usdt');
      const message=find('#svc-coin-error'),pin=find('.svc-coin-pin'),apply=find('.svc-coin-submit');
      const units=all('.svc-basis button',root);
      let krw=false,quote=null;
      function updatePin(){
        if(!pin)return;
        find('#svc-pin-error').textContent='';
        pin.removeAttribute('aria-invalid');
        apply.disabled=!quote || !pin.value;
      }
      function clearPin(){
        if(pin)pin.value='';
        updatePin();
      }
      function display(result,error=''){
        quote=error?null:result;
        won.textContent=result?money(result.amount):'-';
        if(received)received.textContent=result?usdt(result.usdtMicros):'-';
        message.textContent=error;
        if(error)field.setAttribute('aria-invalid','true');
        else field.removeAttribute('aria-invalid');
        updatePin();
      }
      function calculate(event){
        // Editing an already grouped amount must not disturb a selection on focus.
        if(field.value.includes(',') && (/^\d+$/.test(event.data) || event.inputType?.startsWith('delete'))){
          const next=field.value.slice(0,field.selectionStart).replaceAll(',','').length;
          field.value=field.value.replaceAll(',','');
          field.setSelectionRange(next,next);
        }
        const raw=field.value.trim();
        if(!raw)return display(null);
        if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?$/.test(raw))
          return display(null,'금액을 숫자로 입력해 주세요.');
        const [whole,fraction='']=raw.replaceAll(',','').split('.');
        if(krw && raw.includes('.'))return display(null,'원화는 1원 단위로 입력해 주세요.');
        if(fraction.length>6)return display(null,'USDT 수량은 소수점 이하 6자리까지 입력해 주세요.');
        // Bound the input before conversion. Store integer millionths of USDT.
        const entered=krw?Number(whole):Number(whole)*1000000+Number(fraction.padEnd(6,'0'));
        const scale=krw?rate:1000000;
        if(entered<minimum*scale || entered>maximum*scale)
          return display(null,`1회 ${title} 한도는 ${limits}입니다.${krw?' ('+money(minimum*rate)+' ~ '+money(maximum*rate)+')':''}`);
        const usdtMicros=krw?Math.floor(entered*1000000/rate):entered;
        const converted=usdtMicros*rate/1000000;
        const amount=krw?entered:withdraw?Math.ceil(converted):Math.round(converted);
        if(withdraw && amount>balance)return display(null,'환전 가능금액을 초과했습니다. 금액을 확인해 주세요.');
        display({amount,usdtMicros});
      }
      field.addEventListener('input',calculate);
      field.onblur=()=>{if(quote && krw)field.value=number(quote.amount)};
      if(!withdraw){
        find('.svc-show-wallet').onclick=showDepositWallet;
        return clearPin;
      }
      for(const tab of units)tab.onclick=()=>{
        if(tab.getAttribute('aria-pressed')==='true')return;
        const unit=tab.dataset.unit;
        krw=unit==='KRW';
        for(const btn of units)btn.setAttribute('aria-pressed',String(btn===tab));
        find('.svc-coin-label').textContent=unit+' 환전 신청금액';
        field.inputMode=krw?'numeric':'decimal';
        field.placeholder=unit+' 금액 입력';
        field.nextElementSibling.textContent=krw?'원':'USDT';
        // Keep the same reviewed pair across unit switches until the user edits it.
        field.value=quote?(krw?number(quote.amount):String(quote.usdtMicros/1000000)):'';
        if(!quote)display(null);
        clearPin();
      };
      pin.oninput=updatePin;
      find('.svc-coin-form').onsubmit=e=>{
        e.preventDefault();
        if(!quote || apply.disabled)return;
        const valid=pin.value==='0000';
        clearPin();
        if(!valid){
          find('#svc-pin-error').textContent='모의 환전은 테스트 번호 0000을 입력해 주세요.';
          pin.setAttribute('aria-invalid','true');
          pin.focus();
          return;
        }
        const {amount,usdtMicros}=quote;
        show('USDT 환전 신청 확인',`<dl class="svc-review">
          <div><dt>현재 KRW-USDT 환율</dt><dd>${money(rate)}</dd></div>
          <div><dt>원화 차감 예정액</dt><dd>${money(amount)}</dd></div>
          <div><dt>최종 수령 예정수량</dt><dd>${usdt(usdtMicros)}</dd></div></dl>
          <p class="svc-local">수신 USDT(TRC20) 지갑주소</p><div class="svc-address">${personalWallet}</div>
          <p class="svc-local">모의 신청은 이 탭에만 저장되며 실제 전송이나 잔액 변경은 발생하지 않습니다.</p>`,
        '모의 신청',()=>{
          if(!add(kind,{id:Date.now(),amount,usdtMicros}))return false;
          field.value='';display(null);selected.clear();current=1;
          renderTable();tell('USDT 환전 요청을 모의 내역에 저장했습니다.');jumpToRecords();
        });
      };
      return clearPin;
    }
    function steps(label,lines){
      return `<section class="svc-box svc-steps">${heading('list',label)}<ol>${lines.map(([name,text],i)=>
        `<li><span>${i+1}</span><div>${name?`<strong>${name}</strong>`:''}<p>${text}</p></div></li>`).join('')}</ol></section>`;
    }
    function notes(label,items){
      return `<section class="svc-box svc-notes">${heading('info',label)}<ul>${items.map(t=>`<li>${t}</li>`).join('')}</ul></section>`;
    }
    function resetError(){
      error.textContent='';
      for(const field of [input,password])field?.removeAttribute('aria-invalid');
    }
    function invalid(text,field=input){
      error.textContent=text;
      field.setAttribute('aria-invalid','true');
      field.focus();
    }

    // The copy and quantitative rules come from the same selected record.
    async function loadBonuses(){
      const list=find('.svc-options');
      list.innerHTML='<p role="status">보너스 정보를 불러오는 중입니다.</p>';
      try{
        const response=await fetch('graphite-bonuses.json',{cache:'no-cache',signal});
        if(!response.ok)throw new Error();
        const offers=await response.json();
        const text=value=>typeof value==='string' && value.trim();
        if(!Array.isArray(offers) || !offers.length || !offers.every(o=>o && text(o.title) && text(o.tag) &&
            (o.description==null || typeof o.description==='string') &&
            (o.id==='none' || (Number.isSafeInteger(o.minimum) && o.minimum>=0 && Number.isFinite(o.percent) && o.percent>=0 &&
              Number.isSafeInteger(o.limit) && o.limit>=0 && text(o.rolling) && text(o.restricted)))))throw new Error();
        // Keep the percentage with its game group, even on narrow WebKit screens.
        const rolling=value=>value.split(', ').map(group=>`<span>${esc(group)}</span>`).join(', ');
        list.innerHTML=offers.map((o,i)=>`<label class="svc-bonus">
          <input type="radio" name="bonus" value="${i}" ${i===0?'checked':''}>
          <span class="svc-offer">
            <span class="svc-title"><b>${esc(o.title)}</b><small>${esc(o.tag)}</small></span>
            ${o.description?`<span class="svc-desc">${esc(o.description)}</span>`:''}
            ${o.id==='none'?'':`<span class="svc-terms">
              <span>최소 <b>${money(o.minimum)}</b></span><span>보너스 <b>${o.percent}%</b></span><span>최대지급 <b>${money(o.limit)}</b></span>
              </span><span class="svc-rule">롤링 조건: ${rolling(o.rolling)}</span>
              <span class="svc-restricted">${icon('alert')}<span>제한 게임그룹: ${esc(o.restricted)}</span></span>`}
          </span></label>`).join('');
        function syncChoice(){
          choice=offers[find('input:checked',list).value];
          find('.svc-change').innerHTML=esc(choice.title)+icon('down');
          resetError();
        }
        syncChoice();
        list.onchange=syncChoice;
        submit.disabled=false;
      }catch{
        if(signal.aborted)return;
        list.innerHTML=`<div class="svc-failure" role="alert">보너스 정보를 불러오지 못했습니다.${button('reset','다시 시도','svc-retry')}</div>`;
        find('.svc-retry').onclick=loadBonuses;
      }
    }

    const value=()=>Number(input.value.replace(/,/g,''));
    const setAmount=n=>{
      resetError();
      if(!Number.isSafeInteger(n))return invalid('금액이 너무 큽니다. 다시 입력해 주세요.');
      input.value=n?number(n):'';
    };
    input.addEventListener('input',e=>{
      if(e.isComposing)return;
      const digits=s=>s.replace(/[^0-9]/g,'');
      const after=digits(input.value.slice(input.selectionStart)).length;
      const n=Number(digits(input.value));
      if(!Number.isSafeInteger(n)){
        input.value=digits(input.value);invalid('금액이 너무 큽니다. 다시 입력해 주세요.');return;
      }
      setAmount(n);
      let pos=input.value.length;
      for(let i=0;i<after && pos;i++)if(input.value[--pos]===',')i--;
      input.setSelectionRange(pos,pos);
    });
    for(const btn of all('.svc-presets button',form))btn.onclick=()=>{
      const add=Number(btn.dataset.add);
      setAmount(add?value()+add:0);
    };
    form.onsubmit=e=>{
      e.preventDefault();
      resetError();
      if(!withdraw&&!choice)return;
      const amount=value();
      if(!Number.isSafeInteger(amount) || amount<10000)return invalid(title+' 금액은 10,000원 이상 입력해 주세요.');
      if(withdraw && amount%10000!==0)return invalid('환전은 10,000원 단위로 신청할 수 있습니다.');
      if(withdraw && amount>balance)return invalid('보유 머니를 초과했습니다. 금액을 확인해 주세요.');
      if(withdraw && password.value!=='0000'){
        password.value='';
        return invalid('모의 환전은 테스트 번호 0000을 입력해 주세요.',password);
      }
      if(password)password.value='';
      if(!withdraw && amount<choice.minimum)return invalid(choice.title+'의 최소 충전 금액은 '+money(choice.minimum)+'입니다.');
      const bonus=withdraw?'':choice.title;
      const reward=withdraw || choice.id==='none'?0:Math.min(choice.limit,Math.floor(amount*choice.percent/100));
      show(title+' 요청 확인',`<dl class="svc-review"><div><dt>${title} 금액</dt><dd>${money(amount)}</dd></div>
        ${withdraw?'':`<div><dt>보너스 선택</dt><dd>${esc(bonus)}</dd></div><div><dt>예상 보너스</dt><dd>${money(reward)}</dd></div>`}</dl>
        <p class="svc-local">모의 신청은 이 탭에만 저장되며 실제 ${title}이나 잔액 변경은 발생하지 않습니다.</p>`,
      '모의 신청',()=>{
        if(!add(kind,{id:Date.now(),amount,bonus}))return false;
        form.reset();selected.clear();current=1;
        renderTable();tell(title+' 요청을 모의 내역에 저장했습니다.');jumpToRecords();
      });
    };
  }
}
