// Skin 1 · local preview only. No form data leaves this dialog.
const sheet=document.createElement('link');
sheet.rel='stylesheet';
sheet.media='all'; // Shared by every SPA view, outside the centre stylesheet set.
sheet.href=new URL('graphite-auth.css?v=55a88e555146',import.meta.url);
await new Promise((resolve,reject)=>{
  sheet.onload=resolve;
  sheet.onerror=()=>reject(new Error('회원 창 스타일을 불러오지 못했습니다.'));
  document.head.append(sheet);
});

const icons={
  close:'M5 5l14 14M5 19 19 5',
  person:'M16.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM3.5 21a8.5 7 0 0 1 17 0',
  lock:'M7 10V7a5 5 0 1 1 10 0v3M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2Zm6 5v2',
  eye:'M1.5 12s3.8-7 10.5-7 10.5 7 10.5 7-3.8 7-10.5 7S1.5 12 1.5 12ZM15.2 12a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0Z',
  hide:'M3 3l18 18M9.8 5.3a11 11 0 0 1 2.2-.3c6.7 0 10.5 7 10.5 7a20 20 0 0 1-3.1 3.8M6 6.8A18 18 0 0 0 1.5 12s3.8 7 10.5 7a11 11 0 0 0 5.2-1.4M9.7 9.7a3.2 3.2 0 0 0 4.6 4.6',
  refresh:'M21 4v6h-6M3 20v-6h6M21 10A9.2 9.2 0 0 0 5 6M3 14a9.2 9.2 0 0 0 16 4',
  tick:'M4 12l5 5L20 6',
  down:'M6 9l6 6 6-6'
};
const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
const titles={login:'로그인',join:'회원가입',anonymous:'무기명 회원가입'};
const brand=`<div class="ga-brand">
  <span class="ga-orbits" aria-hidden="true"><i></i><i></i><i></i></span>
  <i class="g-load-dust" aria-hidden="true"></i>
  <picture><source type="image/avif" srcset="assets/offer/wog-lion.avif"><img src="assets/offer/wog-lion.png" alt="WOG · Way of Glory"></picture>
</div>`;
const divider='<div class="ga-divider" aria-hidden="true"><i></i></div>';
const testAccount='<p class="ga-demo">모의 로그인 <span>아이디 <b>123</b></span><span>비밀번호 <b>123</b></span></p>';
const field=(name,label,content)=>`<div class="ga-field"><label for="ga-${name}">${label}</label><div class="ga-control">${content}</div></div>`;
const textInput=(name,placeholder,attrs='')=>`<input id="ga-${name}" placeholder="${placeholder}" autocomplete="off" autocapitalize="none" spellcheck="false" ${attrs}>`;
const numeric=(name,placeholder,size,label='')=>textInput(name,placeholder,`inputmode="numeric" maxlength="${size}" ${label?'aria-label="'+label+'"':''}`);
const password=(name,placeholder,label)=>`<input id="ga-${name}" type="password" placeholder="${placeholder}" autocomplete="new-password" maxlength="64">
  <button class="ga-reveal" type="button" aria-label="${label} 표시" aria-pressed="false">${icon('eye')}</button>`;
const select=(name,options,label='')=>`<div class="ga-select"><select id="ga-${name}" ${label?'aria-label="'+label+'"':''}>${options.map(value=>value?`<option>${value}</option>`:'<option value="">선택하세요</option>').join('')}</select>${icon('down')}</div>`;
function digits(length,previous){
  const start=10**(length-1);
  const value=start+Math.floor(Math.random()*9*start);
  return String(value)===previous?String(value===start?value+1:value-1):String(value);
}

function loginForm(){
  return `<div class="ga-crest">${brand}${divider}</div>
    <form method="dialog" autocomplete="off" novalidate>
      ${field('login-id','아이디',icon('person')+textInput('login-id','아이디 입력','maxlength="40" enterkeyhint="next"'))}
      ${field('login-pw','비밀번호',icon('lock')+password('login-pw','비밀번호 입력','비밀번호'))}
      ${field('security','보안코드',`<output class="ga-code" aria-label="표시된 보안코드"></output>
        <button type="button" class="ga-refresh" aria-label="보안코드 새로고침" title="보안코드 새로고침">${icon('refresh')}</button>
        ${numeric('security','보안코드 입력',4)}`)}
      <button class="ga-primary" type="submit">로그인</button>
      <button type="button" data-mode="join">회원가입</button>
      <button type="button" data-mode="anonymous">무기명 회원가입</button>
      ${testAccount}
    </form>`;
}

function joinForm(){
  const check=name=>`<button type="button" class="ga-small" data-check="${name}">중복검사</button>`;
  return `<header class="ga-heading">${brand}<h2></h2></header>
    <div class="ga-guide"><p><kbd>Tab</kbd> 키로 예시 입력 <span>실제 개인정보는 입력하지 마세요.</span></p>
      <button type="button" class="ga-fill">예시 전체 입력</button></div>
    <form method="dialog" autocomplete="off" novalidate>
      <div class="ga-fields">
        <div class="ga-column">
          ${field('id','아이디',textInput('id','영문+숫자 4~12자','maxlength="12"')+check('id'))}
          ${field('nick','닉네임',textInput('nick','닉네임 입력','maxlength="20"')+check('nick'))}
          ${field('pwd','비밀번호',password('pwd','비밀번호 입력','비밀번호'))}
          ${field('confirm','비밀번호 확인',password('confirm','비밀번호 재입력','비밀번호 확인'))}
          ${field('birth','생년월일',numeric('birth','8자리 숫자 (예: 19900503)',8))}
          ${field('carrier','통신사',select('carrier',['','SKT','KT','LG U+','SKT 알뜰폰','KT 알뜰폰','LG U+ 알뜰폰']))}
          ${field('prefix','전화번호',select('prefix',['010','011','016','017','018','019'],'전화번호 앞자리')+
            numeric('phone','0000',4,'전화번호 가운데 자리')+numeric('last','0000',4,'전화번호 끝자리'))}
        </div>
        <div class="ga-column">
          ${field('bank','은행명',select('bank',['','국민은행','신한은행','우리은행','하나은행','NH농협은행','IBK기업은행','카카오뱅크','케이뱅크','토스뱅크','SC제일은행','부산은행','iM뱅크','광주은행','새마을금고','우체국']))}
          ${field('account','계좌번호',numeric('account','숫자만 입력 (- 제외)',20))}
          ${field('owner','예금주',textInput('owner','계좌 명의 예금주 입력'))}
          ${field('telegram','텔레그램 아이디',textInput('telegram','텔레그램 ID를 입력하세요'))}
          ${field('wallet','크립토 지갑주소',textInput('wallet','크립토 지갑주소를 입력하세요'))}
          ${field('withdraw','환전 비밀번호',password('withdraw','영문+숫자+특수문자 6~12자','환전 비밀번호'))}
          ${field('ref','추천코드',textInput('ref','추천코드 입력 (선택)'))}
        </div>
        <div class="ga-mail">
          ${field('mail','이메일 인증',textInput('mail','email','aria-label="이메일 아이디"')+'<span>@</span>'+
            select('domain',['gmail.com','naver.com','daum.net','kakao.com','example.com'],'이메일 도메인')+
            '<button type="button" class="ga-small ga-send">코드받기</button>')}
          ${field('verify','이메일 인증 코드',numeric('verify','인증코드 입력',6)+'<button type="button" class="ga-small ga-resend" disabled>재전송</button>')}
          <p class="ga-sent" role="status"></p>
        </div>
      </div>
      <footer>
        <p class="ga-warning">※ 가입 후 24시간 내에 충전 이력이 없는 경우 자동탈퇴 처리됩니다.</p>
        <button class="ga-primary" type="submit"></button>
        <button type="button" class="ga-switch"></button>
      </footer>
    </form>`;
}

// Only the fixed preview account can sign in. Registration never creates an account.
export function openAuth(mode,onLogin){
  if(document.querySelector('.ga-dialog[open]'))return;
  const popup=document.createElement('dialog');
  popup.className='ga-dialog';
  const origin=document.activeElement;
  const drawer=origin?.closest('.g-rail:popover-open');
  drawer?.hidePopover();
  const abort=new AbortController();
  const {signal}=abort;
  const view=window.visualViewport;
  const get=selector=>popup.querySelector(selector);
  const input=name=>get('#ga-'+name);
  popup.innerHTML=`<button type="button" class="ga-close" aria-label="닫기">${icon('close')}</button><div class="ga-content"></div>`;
  const content=get('.ga-content');
  document.body.append(popup);
  let savedMode=mode, timer;

  function fit(){
    if(!popup.open)return;
    const height=view?.height||innerHeight;
    popup.style.setProperty('--ga-height',height+'px');
    popup.style.setProperty('--ga-top',(view?.offsetTop||0)+'px');
    popup.classList.toggle('ga-short',height<510);
    const active=document.activeElement;
    if(!popup.contains(active)||!active.matches('input,select'))return;
    const container=active.closest('.ga-fields');
    const scroller=container?.clientHeight<container?.scrollHeight?container:content;
    const field=active.closest('.ga-field').getBoundingClientRect();
    const area=scroller.getBoundingClientRect();
    const top=area.top+(height<510?get('.ga-heading,.ga-crest').offsetHeight:0)+6;
    const follow=active===input('security')?get('.ga-primary'):active===input('verify')&&get('.ga-sent');
    const bottom=follow?.offsetHeight?follow.getBoundingClientRect().bottom:field.bottom;
    if(field.top<top)scroller.scrollTop+=field.top-top;
    else if(bottom>area.bottom-6)scroller.scrollTop+=Math.min(bottom-area.bottom+6,field.top-top);
  }
  function clearError(){
    get('.ga-error')?.remove();
    const marked=get('[aria-invalid=true]');
    if(marked){
      marked.removeAttribute('aria-invalid');
      marked.removeAttribute('aria-describedby');
    }
  }
  function error(el,text){
    clearError();
    const hint=document.createElement('p');
    hint.className='ga-error';
    hint.id='ga-problem';
    hint.setAttribute('role','alert');
    hint.textContent=text;
    el.setAttribute('aria-invalid','true');
    el.setAttribute('aria-describedby',hint.id);
    el.closest('.ga-field').append(hint);
    el.focus({preventScroll:true});
    if(el.matches('input'))el.select();
    fit();
    return false;
  }
  function show(next){
    savedMode=next;
    const login=next==='login';
    popup.dataset.mode=next;
    popup.setAttribute('aria-label',titles[next]);
    content.innerHTML=login?loginForm():joinForm();
    content.scrollTop=0;
    const form=get('form');
    if(login){
      const id=input('login-id'),pw=input('login-pw'),code=input('security');
      const display=get('.ga-code');
      function refresh(){
        display.textContent=digits(4,display.textContent);
        code.value='';
        clearError();
      }
      refresh();
      get('.ga-refresh').onclick=()=>{refresh();code.focus()};
      form.onsubmit=event=>{
        event.preventDefault();
        if(id.value!=='123'||pw.value!=='123'){
          return error(pw,'아이디 또는 비밀번호가 올바르지 않습니다.');
        }
        if(code.value!==display.textContent)return error(code,code.value?'보안코드가 일치하지 않습니다.':'화면에 표시된 보안코드 4자리를 입력해 주세요.');
        popup.close();
        onLogin();
      };
    }else{
      function setType(type){
        savedMode=type;
        popup.dataset.mode=type;
        popup.setAttribute('aria-label',titles[type]);
        get('h2').textContent=titles[type];
        get('.ga-warning').hidden=type!=='anonymous';
        get('.ga-primary').textContent=titles[type]+' 신청';
        get('.ga-switch').textContent=type==='anonymous'?'일반 회원가입':titles.anonymous;
        fit();
      }
      setType(next);
      get('.ga-switch').onclick=()=>setType(savedMode==='anonymous'?'join':'anonymous');
      setupSignup(form,input,error,clearError,()=>{
        const title=titles[savedMode]+' 신청 완료';
        form.inert=true;
        get('.ga-primary').textContent='신청 중…';
        get('.ga-primary').setAttribute('aria-busy','true');
        timer=setTimeout(()=>{
          if(!popup.open)return;
          popup.dataset.mode='done';
          popup.setAttribute('aria-label',title);
          content.innerHTML=`<div class="ga-crest">${brand}${divider}</div>
            <div class="ga-done" role="status"><span>${icon('tick')}</span><h2>${title}</h2>
            <p>모의 신청이 완료되었습니다.<br>입력한 정보는 저장되지 않습니다.</p></div>
            <button type="button" class="ga-primary" data-mode="login">로그인</button>${testAccount}`;
          content.scrollTop=0;
          get('.ga-primary').focus({preventScroll:true});
        },450);
      });
    }
    if(!popup.open)popup.showModal();
    if(matchMedia('(pointer:fine)').matches)get('input').focus({preventScroll:true});
    else get('.ga-close').focus({preventScroll:true});
    fit();
  }
  get('.ga-close').onclick=()=>popup.close();
  popup.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(button?.dataset.mode)return show(button.dataset.mode);
    if(button?.classList.contains('ga-reveal')){
      const pw=button.previousElementSibling;
      const reveal=pw.type==='password';
      pw.type=reveal?'text':'password';
      button.setAttribute('aria-pressed',String(reveal));
      button.innerHTML=icon(reveal?'hide':'eye');
    }
    if(event.target!==popup)return;
    const rect=popup.getBoundingClientRect();
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)popup.close();
  });
  popup.addEventListener('keydown',event=>event.stopPropagation());
  popup.addEventListener('focusin',fit);
  popup.addEventListener('input',event=>{
    if(event.target.inputMode==='numeric')event.target.value=event.target.value.replace(/\D/g,'');
    clearError();
  });
  for(const type of ['resize','scroll'])view?.addEventListener(type,fit,{signal});
  const close=()=>popup.close();
  window.addEventListener('popstate',close,{signal});
  window.addEventListener('pagehide',close,{signal});
  popup.addEventListener('close',()=>{
    abort.abort();
    clearTimeout(timer);
    popup.remove();
    if(drawer && document.activeElement===document.body)document.querySelector('.tab-member')?.focus({preventScroll:true});
  },{once:true});
  show(mode);
}

function setupSignup(form,input,error,clearError,complete){
  const find=selector=>form.querySelector(selector);
  const fields=[...form.querySelectorAll('input,select')];
  const value=name=>input(name).value.trim();
  const sample=digits(4);
  const examples={
    id:'wog'+sample,nick:'골드'+sample,pwd:'Demo!'+sample,birth:'199'+sample[0]+'0503',
    carrier:['SKT','KT','LG U+'][Number(sample)%3],phone:'0000',last:sample,
    bank:['국민은행','신한은행','우리은행'][Number(sample)%3],account:'00000000'+sample,
    owner:'홍길동',telegram:'demo_'+sample,wallet:'DEMO-WALLET-'+sample,
    withdraw:'Test!'+digits(4),ref:'WOG'+sample,mail:'w'+sample
  };
  const sent=find('.ga-sent');
  const resend=find('.ga-resend');
  let mailCode='',domainChosen=false;
  function valid(name){
    const v=value(name);
    const fail=text=>error(input(name),text);
    if(!v&&name!=='ref'){
      const label=input(name).getAttribute('aria-label')||input(name).closest('.ga-field').querySelector('label').textContent;
      return fail(label+(input(name).matches('select')?' 선택이 필요합니다.':' 입력이 필요합니다.'));
    }
    switch(name){
      case 'id':
      case 'nick':
        if(['123','dev06','admin','운영자'].includes(v.toLowerCase()))return fail('이미 사용 중인 '+(name==='id'?'아이디':'닉네임')+'입니다.');
        if(name==='id'&&!/^(?=.*[a-z])(?=.*\d)[a-z\d]{4,12}$/i.test(v))return fail('영문과 숫자를 조합해 4~12자로 입력해 주세요.');
        break;
      case 'confirm':
        if(input(name).value!==input('pwd').value)return fail('비밀번호가 일치하지 않습니다.');
        break;
      case 'birth': {
        const date=v.slice(0,4)+'-'+v.slice(4,6)+'-'+v.slice(6);
        const birth=new Date(date);
        if(v.length!==8||isNaN(birth)||birth>Date.now()||birth.toISOString().slice(0,10)!==date)return fail('생년월일 8자리를 확인해 주세요.');
        break;
      }
      case 'phone':
      case 'last':
        if(!/^\d{4}$/.test(v))return fail('전화번호를 4자리씩 입력해 주세요.');
        break;
      case 'account':
        if(!/^\d+$/.test(v))return fail('계좌번호는 숫자만 입력해 주세요.');
        break;
      case 'withdraw':
        if(!/^(?=.*[a-z])(?=.*\d)(?=.*[^\da-z\s])\S{6,12}$/i.test(input(name).value))return fail('영문, 숫자, 특수문자를 포함해 6~12자로 입력해 주세요.');
        break;
      case 'mail':
        if(!/^[a-z\d._+-]+$/i.test(v))return fail('@ 앞의 이메일 아이디만 입력해 주세요.');
        break;
      case 'verify':
        if(!mailCode)return fail('먼저 코드받기를 눌러 주세요.');
        if(v!==mailCode)return fail('인증코드가 일치하지 않습니다.');
        break;
    }
    return true;
  }
  function check(name){
    if(!valid(name))return false;
    const button=find('[data-check="'+name+'"]');
    button.classList.add('ga-checked');
    button.innerHTML=icon('tick')+'사용 가능';
    return true;
  }
  function issueCode(){
    clearError();
    if(!valid('mail'))return;
    mailCode=digits(6,mailCode);
    input('verify').value='';
    resend.disabled=false;
    sent.textContent='모의 인증코드 '+mailCode+' · 실제 이메일은 발송되지 않습니다.';
  }
  function send(){
    issueCode();
    if(mailCode)input('verify').focus();
  }
  find('.ga-send').onclick=send;
  resend.onclick=send;
  for(const button of form.querySelectorAll('[data-check]')){
    button.onclick=()=>{clearError();check(button.dataset.check)};
  }
  form.oninput=event=>{
    const name=event.target.id.slice(3);
    if(name==='domain')domainChosen=true;
    if(name==='mail'||name==='domain'){
      input('verify').value='';
      sent.textContent=mailCode?'이메일이 변경되었습니다. 인증코드를 다시 받아 주세요.':'';
      mailCode='';
      resend.disabled=true;
    }
    if(name==='id'||name==='nick'){
      const button=find('[data-check="'+name+'"]');
      button.classList.remove('ga-checked');
      button.textContent='중복검사';
    }
  };
  function fill(el){
    const name=el.id.slice(3);
    if(!el.value){
      if(name==='confirm'&&!input('pwd').value)input('pwd').value=examples.pwd;
      if(name==='verify'&&!mailCode){
        if(!fill(input('mail')))return false;
        issueCode();
      }
      if(name==='mail'&&!domainChosen)input('domain').value='example.com';
      el.value=name==='confirm'?input('pwd').value:name==='verify'?mailCode:examples[name]||'';
    }
    return name==='id'||name==='nick'?check(name):valid(name);
  }
  form.onkeydown=event=>{
    if(event.key!=='Tab'||event.shiftKey||event.ctrlKey||event.altKey||event.metaKey||event.isComposing)return;
    const el=event.target;
    const i=fields.indexOf(el);
    if(i<0||el.value)return;
    event.preventDefault();
    clearError();
    if(fill(el))(fields[i+1]||find('.ga-primary')).focus();
  };
  form.closest('.ga-content').querySelector('.ga-fill').onclick=()=>{
    clearError();
    for(const el of fields)if(!fill(el))return;
    find('.ga-primary').focus();
  };
  form.onsubmit=event=>{
    event.preventDefault();
    clearError();
    for(const el of fields){
      const name=el.id.slice(3);
      if(name==='id'||name==='nick'){if(!check(name))return}
      else if(!valid(name))return;
    }
    complete();
  };
}
