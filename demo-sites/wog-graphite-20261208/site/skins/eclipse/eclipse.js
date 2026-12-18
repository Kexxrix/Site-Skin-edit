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
      if(e.pointerType==='touch'||reduce.matches)return;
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
      ['ECLIPSE','첫 충전 시 최대 <strong>100%</strong> 보너스 지급','첫충전 이벤트','신규 회원 첫 충전 특별 보너스\n첫 충전 시 최대 100% 보너스 지급!'],
      ['SOLSTICE','스포츠 시리즈 이벤트','스포츠 시리즈 이벤트','스포츠 연속 이벤트'],
      ['LUNA','첫 입금 시 특별 보너스 지급','첫충전 이벤트','첫 입금 시 특별 보너스 지급!']
    ];
    const skies=all('.e-sky',hero),copy=hero.querySelector('.e-copy');
    let target=0;
    async function switchTo(delta){
      target=(target+delta+events.length)%events.length;
      const i=target, sky=skies[i];
      if(!sky.hasAttribute('src'))sky.src=sky.dataset.src;
      try{await sky.decode()}catch{if(i===target)target=Number(hero.dataset.phase);return}
      if(i!==target)return;
      hero.dataset.phase=i;
      skies.forEach(el=>el.classList.toggle('is-active',el===sky));
      hero.querySelector('.e-pager b').textContent=`0${i+1}`;
      copy.querySelector('h1').textContent=events[i][0];
      copy.querySelector('p').innerHTML=events[i][1];
      if(!reduce.matches)copy.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],{duration:520,easing:'ease-out'});
    }
    all('.e-pager button').forEach((btn,i)=>btn.onclick=()=>switchTo(i?1:-1));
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

  // Two depth planes of drifting glints and fine reflected highlights on the water.
  const air=hero.querySelector('.e-air'),ctx=air.getContext('2d');
  const motes=Array.from({length:page==='home'?120:48},()=>[Math.random(),Math.random(),Math.random(),Math.random()*Math.PI*2]);
  let time=0,frame=0,last=0,visible=true,x=0,y=0,tx=0,ty=0;
  const world=hero.querySelector('.e-world');
  hero.addEventListener('pointermove',e=>{
    if(reduce.matches||e.pointerType==='touch')return;
    const rect=hero.getBoundingClientRect();
    tx=1-2*(e.clientX-rect.left)/rect.width; ty=1-2*(e.clientY-rect.top)/rect.height;
  });
  hero.addEventListener('pointerleave',()=>tx=ty=0);
  function draw(now){
    if(last&&now-last<30){frame=requestAnimationFrame(draw);return}
    time+=last?Math.min(.08,(now-last)*.001):0;
    last=now;
    x+=(tx-x)*.09;y+=(ty-y)*.09;
    world.style.transform=`translate3d(${x*7}px,${y*4}px,0)`;
    const w=air.width,h=air.height;
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle=hero.dataset.phase==='2'?'#b6ebff':'#ffe5a4';
    for(const [a,b,z,k] of motes){
      const px=a*w+Math.sin(time*.35+k)*17+x*z*25,py=h-((b*h+time*(4+z*12))%h)+y*z*12;
      ctx.globalAlpha=(.42+.38*Math.sin(time*1.6+k))*Math.min(1,py/38,(h-py)/35);
      ctx.beginPath();ctx.arc(px,py,.45+z*z*1.35,0,Math.PI*2);ctx.fill();
      ctx.globalAlpha*=.16;ctx.beginPath();ctx.arc(px,py,1+z*3.3,0,Math.PI*2);ctx.fill();
      if(page==='home'&&w>780){
        const waterX=w*(.685+(.5-a)*(.05+b*.27))+Math.cos(time+k)*10;
        ctx.globalAlpha=.38*Math.pow(.5+.5*Math.sin(time*2+k),3);
        ctx.fillRect(waterX,h*(.825+.13*b),1+z*z*14,.45+b);
      }
    }
    frame=requestAnimationFrame(draw);
  }
  function refresh(){
    cancelAnimationFrame(frame);last=0;
    if(visible&&!document.hidden&&motionOn())frame=requestAnimationFrame(draw);
  }
  new ResizeObserver(()=>{
    air.width=hero.clientWidth;air.height=hero.clientHeight;refresh();
  }).observe(hero);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(hero);
  new MutationObserver(refresh).observe(hero,{attributes:true,attributeFilter:['data-paused']});
  document.addEventListener('visibilitychange',refresh);
})();
