(()=>{
  'use strict';
  const stage=document.querySelector('.e-panel');
  if(!stage)return;
  // Keep the exported DOM in place. sports.js has already recorded the odds rows by their original offset.
  for(const card of stage.querySelectorAll('[data-name="리그별 경기 목록 · 전체"] [data-name*=" vs "]')){
    card.classList.add('mc-fixture');
    const choices=[...card.querySelectorAll('[data-picked]')];
    const draw=choices[1]?.dataset.name.startsWith('무 ·');
    if(!draw)card.classList.add('mc-two-way');
    for(const [i,choice] of choices.entries()){
      if(draw&&i===1)choice.classList.add('mc-mid');
      else if((i-(draw&&i>1?1:0))%2===0)choice.classList.add('mc-left');
    }
  }
  // Count actual fixtures with the league classifier from sports.js.
  if(['domestic','european'].includes(document.body.dataset.page)){
    const cards=stage.querySelectorAll('.mc-fixture,[data-name=eventCard]');
    const totals=new Map([['전체',cards.length]]);
    for(const card of cards){
      const section=card.closest('[data-name=leagueSection]');
      const league=section?first('leagueName',section):all(':scope > div > p',card)[1];
      const sport=leagueSport(words(league));
      totals.set(sport,(totals.get(sport)||0)+1);
    }
    for(const badge of stage.querySelectorAll('[data-name$=" 경기 수"],[data-name=sportCount]')){
      const tab=badge.closest('[data-name=sportTab]');
      const label=tab?words(first('sportTabLabel',tab)):badge.dataset.name.split(' ')[0];
      badge.querySelector('p').textContent=totals.get(label)||0;
    }
  }
  for(const row of stage.querySelectorAll('[data-name=marketRow]')){
    const choices=row.querySelectorAll('[data-picked]');
    choices[0]?.classList.add('mc-left');
    if(choices.length===3)choices[1].classList.add('mc-mid');
  }
  for(const label of stage.querySelectorAll('.mc-fixture>div:nth-child(5) p,.mc-fixture>div:nth-child(7) p,[data-name=teamName] p,[data-picked]')){
    label.title=label.getAttribute('aria-label')||label.textContent.trim();
  }
  const dock=first('우측 레일 · 스크롤')||first('SCROLL · 우측 사이드바');
  if(!dock)return;
  const dial=first('아직 선택 내역 없음',dock)||first('bet-empty',dock);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const animate=()=>!reduced.matches;
  // The overseas detail panel duplicates a fixture's switches. Keep their state aligned on replacement or removal.
  let mirrors=[];
  function syncDetail(){
    for(const [copy,key] of mirrors)copy.setAttribute('aria-pressed',key.dataset.picked);
  }
  if(stage.querySelector('[data-name=detailPanel]')){
    new MutationObserver(syncDetail).observe(dial,{childList:true});
  }
  for(const opener of stage.querySelectorAll('[data-name=scoreRow],[data-name=marketOpenButton]')){
    opener.addEventListener('click',()=>{
      const detail=stage.querySelector('[data-name=detailPanel]').parentElement;
      const keys=opener.closest('[data-name=eventCard]').querySelectorAll('[data-picked]');
      mirrors=Array.from(detail.querySelectorAll('.match-markets button'),(copy,i)=>[copy,keys[i]]);
      syncDetail();
      if(detail.getBoundingClientRect().top>innerHeight*.6){
        detail.scrollIntoView({block:'start',behavior:animate()?'smooth':'instant'});
      }
    });
  }
  // One packet of light follows a routed wire from the selected switch to the slip.
  function connect(source){
    const a=source.getBoundingClientRect(),b=dial.getBoundingClientRect();
    const x=a.right-5,y=a.bottom-3,X=b.left+b.width*.5,Y=b.top+b.height*.5;
    const sidebar=dock.getBoundingClientRect(),rail=stage.getBoundingClientRect().right+5;
    const corridor=sidebar.left>=rail?sidebar.left-6:rail;
    const ns='http://www.w3.org/2000/svg';
    const circuit=document.createElementNS(ns,'svg');
    circuit.classList.add('mc-transfer');
    circuit.setAttribute('aria-hidden','true');
    const path=document.createElementNS(ns,'path');
    path.setAttribute('d',`M ${x} ${y} V ${y+7} H ${corridor} V ${b.bottom+5} H ${X} V ${Y}`);
    path.setAttribute('pathLength','1');
    const spark=path.cloneNode();
    spark.setAttribute('stroke-dasharray','.12 1');
    circuit.append(path,spark);
    document.body.append(circuit);
    spark.animate([{strokeDashoffset:'.12'},{strokeDashoffset:'-1'}],{duration:440,easing:'ease-in-out'});
    circuit.animate([{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.78},{opacity:0}],460).onfinish=()=>circuit.remove();
    dial.animate([
      {transform:'perspective(90px) rotateX(0)',filter:'brightness(1)'},
      {transform:'perspective(90px) rotateX(-65deg)',filter:'brightness(2.8)'},
      {transform:'perspective(90px) rotateX(15deg)',filter:'brightness(1.5)'},
      {transform:'perspective(90px) rotateX(0)',filter:'brightness(1)'}
    ],{duration:310,delay:335});
  }
  let pending=false;
  stage.addEventListener('click',event=>{
    const choice=event.target.closest('[data-picked],.match-markets button');
    if(!choice||pending||!animate())return;
    pending=true;
    requestAnimationFrame(()=>{
      pending=false;
      if(choice.getAttribute('aria-pressed')==='true'&&choice.isConnected&&animate())connect(choice);
    });
  },true);
})();
