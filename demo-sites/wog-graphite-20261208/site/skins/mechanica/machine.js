(()=>{
  'use strict';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=document.querySelector('.e-hero');
  const motion=hero.querySelector('.e-motion');
  const motionOn=()=>hero.dataset.paused!=='true';
  const setMotion=enabled=>{
    hero.dataset.paused=String(!enabled);
    motion.setAttribute('aria-label',enabled?'장면 일시정지':'장면 재생');
    motion.title=motion.getAttribute('aria-label');
  };
  setMotion(!reduce.matches);
  reduce.addEventListener('change',()=>setMotion(!reduce.matches));
  motion.onclick=()=>setMotion(!motionOn());
  // The standard header and right rail own navigation and the slip.
  for(const a of all('.e-switch a')){
    if(a.href===new URL(routes[page],document.baseURI).href)a.setAttribute('aria-current','page');
  }
  for(const card of all('[data-entry]'))menu(card,card.dataset.entry);
  for(const group of all('.e-scores')){
    const buttons=all('.e-filters button',group);
    for(const btn of buttons)btn.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      all('.e-match',group).forEach(el=>el.hidden=btn!==buttons[0]&&el.dataset.sport!==btn.textContent);
    };
    for(const card of all('.e-match',group)){
      const match=card.dataset.match;
      card.querySelector('.e-summary').onclick=()=>{
        const score=all('.e-team strong',card).map(words).join('  :  ');
        const lines=[words(card.querySelector('.e-summary time')),score,''];
        for(const row of all('.e-market, .e-lines p',card)){
          lines.push(row.matches('p')?words(row):all('button',row).map(btn=>btn.dataset.label+'  '+words(btn.querySelector('b'))).join('   /   '));
        }
        message(match,lines.join('\n'));
      };
      card.querySelector('.e-odds-detail').onclick=card.querySelector('.e-summary').onclick;
      for(const pick of all('[data-market]',card)){
        bindOdds(pick,()=>({match,label:pick.dataset.label,odd:Number(pick.querySelector('b').textContent),key:ticketNodeId(pick),group:pick.dataset.market}));
      }
    }
  }
  if(page==='home')syncSlip();
  // Pointer-lit surfaces return to their resting pose on exit and on blur.
  for(const card of all('.e-art')){
    card.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||reduce.matches||!motionOn())return;
      const box=card.getBoundingClientRect(),x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height;
      card.style.setProperty('--light-x',x*100+'%');
      card.style.setProperty('--light-y',y*100+'%');
      card.style.transform=`perspective(700px) translateY(-1px) rotateY(${(x-.5)*6}deg) rotateX(${(.5-y)*5}deg)`;
    });
    const reset=()=>card.style.removeProperty('transform');
    for(const evt of ['pointerleave','pointercancel','blur'])card.addEventListener(evt,reset);
  }
  if(page==='home'){
    const events=[
      ['MECHANICA','첫 충전 시 최대 <strong>100%</strong> 보너스 지급','첫충전 이벤트','신규 회원 첫 충전 특별 보너스\n첫 충전 시 최대 100% 보너스 지급!'],
      ['SPORTS','스포츠 시리즈 이벤트','스포츠 시리즈 이벤트','스포츠 연속 이벤트'],
      ['BONUS','첫 입금 시 특별 보너스 지급','첫충전 이벤트','첫 입금 시 특별 보너스 지급!']
    ];
    const copy=hero.querySelector('.e-copy');
    let target=0;
    function switchTo(delta){
      target=(target+delta+events.length)%events.length;
      const i=target;
      hero.dataset.phase=i;
      document.dispatchEvent(new Event('mechanica-boost'));
      markers.forEach((pip,n)=>pip.toggleAttribute('aria-current',i===n));
      markers[i].setAttribute('aria-current','true');
      copy.querySelector('h1').textContent=events[i][0];
      copy.querySelector('p').innerHTML=events[i][1];
      if(!reduce.matches&&motionOn())copy.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:520,easing:'ease-out'});
    }
    const pager=hero.querySelector('.e-pager');
    for(const [i,btn] of all('button',pager).entries()){
      btn.classList.add(i?'e-next':'e-prev');
      btn.querySelector('path').setAttribute('d','M8 4l8 8-8 8');
      btn.onclick=()=>switchTo(i?1:-1);
      hero.append(btn);
    }
    hero.append(pager);
    const markers=events.map(([title],i)=>{
      const pip=document.createElement('button');
      pip.className='e-pip';
      pip.setAttribute('aria-label',title+' 이벤트');
      if(!i)pip.setAttribute('aria-current','true');
      pip.onclick=()=>switchTo(i-target);
      return pip;
    });
    pager.replaceChildren(...markers);
    hero.querySelector('.e-detail').onclick=()=>{
      const selected=events[Number(hero.dataset.phase)];
      message(selected[2],selected[3],(box,actions)=>{
        const more=document.createElement('button');
        more.textContent='전체 이벤트';
        more.onclick=()=>message('진행중 이벤트',events.map(e=>`${e[0]}   ·   ${e[2]}\n${e[3]}`).join('\n\n'));
        actions.append(more);
      });
    };
  }

  // The menu, selection switches and the rotor share one feedback pulse.
  document.addEventListener('click',event=>{
    if(event.target.closest('.wog-control,.e-market button,.e-art,.e-detail,.e-filters button'))
      document.dispatchEvent(new Event('mechanica-boost'));
  },true);
  const plant=document.querySelector('.mc-plant');
  let dx=0,dy=0,raf;
  document.addEventListener('pointermove',e=>{
    if(!motionOn()||e.pointerType==='touch')return;
    dx=1-e.clientX/innerWidth*2;dy=1-e.clientY/innerHeight*2;
    if(!raf)raf=requestAnimationFrame(()=>{
      plant.style.setProperty('--dx',dx*17+'px');
      plant.style.setProperty('--dy',dy*14+'px');
      raf=0;
    });
  },{passive:true});
  const glass=hero.querySelector('.e-air'),ctx=glass.getContext('2d');
  const sky=hero.querySelector('.e-sky');
  let rect=sky.getBoundingClientRect();
  const sparks=Array.from({length:104},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
  let clock=0,frame=0,visible=true,previous=0,burst=0;
  document.addEventListener('mechanica-boost',()=>{
    if(!motionOn())return;
    burst=1;
    plant.animate([{filter:'brightness(1)'},{filter:'brightness(1.75)'},{filter:'brightness(1)'}],{duration:470});
  });
  function run(now){
    frame=requestAnimationFrame(run);
    if(now-previous<32)return;
    const dt=Math.min(.07,(now-previous)*.001);
    previous=now;clock+=dt;burst=Math.max(0,burst-dt*1.35);
    const w=glass.width,h=glass.height;
    ctx.clearRect(0,0,w,h);
    const cool=page==='home'&&hero.dataset.phase==='1';
    ctx.strokeStyle=cool?'#62deff':'#ff7712';
    ctx.lineCap='round';
    for(const [u,v,k,s] of sparks){
      const p=(v+clock*(.09+.19*k))%1;
      const x=u*w+Math.sin(s+clock)*7+dx*k*18-70*p*p;
      const y=h*(1-p)+dy*k*5;
      ctx.globalAlpha=Math.sin(p*Math.PI)*(.45+.4*Math.cos(clock*4+s))*(x<w*.42 ? .42 : 1);
      ctx.lineWidth=.5+1.25*k;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+k*2,y+1+k*k*4);
      ctx.stroke();
    }
    // Power flows along the two physical conduits in the backing plate.
    const sw=Math.max(rect.width,rect.height*3),sh=sw/3;
    const align=w<=510 ? .66 : w<=720 ? .61 : .5;
    const ox=(w-rect.width)*.5+(rect.width-sw)*align,oy=(h-rect.height)*.5+(rect.height-sh)*.49;
    ctx.save();ctx.translate(ox,oy);ctx.scale(sw/2172,sh/724);
    ctx.lineWidth=10;ctx.shadowBlur=16;ctx.shadowColor=ctx.strokeStyle;
    ctx.globalAlpha=.83;
    ctx.strokeStyle=cool?'#cbfaff':'#ffbd52';
    ctx.setLineDash([3,14,4,10,35,220]);ctx.lineDashOffset=-clock*240+burst*120;
    ctx.beginPath();ctx.moveTo(2180,14);ctx.lineTo(1455,93);ctx.quadraticCurveTo(1357,107,1342,206);ctx.lineTo(1329,263);
    ctx.moveTo(2190,680);ctx.lineTo(1460,602);ctx.quadraticCurveTo(1365,591,1344,513);ctx.lineTo(1332,446);
    ctx.stroke();ctx.restore();
    if(burst){
      const glow=ctx.createRadialGradient(w*.72,h*.5,4,w*.72,h*.5,h*.85);
      glow.addColorStop(0,cool?'#40dbff':'#ff6c11');glow.addColorStop(1,'transparent');
      ctx.globalAlpha=burst*.55;ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    }
  }
  function refresh(){
    cancelAnimationFrame(frame);previous=0;
    if(visible&&!document.hidden&&motionOn())frame=requestAnimationFrame(run);
  }
  new ResizeObserver(()=>{
    glass.width=hero.clientWidth;glass.height=hero.clientHeight;
    rect=sky.getBoundingClientRect();
    refresh();
  }).observe(hero);
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;refresh()}).observe(hero);
  new MutationObserver(refresh).observe(hero,{attributes:true,attributeFilter:['data-paused']});
  document.addEventListener('visibilitychange',refresh);
})();
