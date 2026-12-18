// Galaxy Express 999. The train and portrait have independent animation clocks.
(() => {
  'use strict';
  const hero=document.querySelector('.orbit-events');
  const frame=hero?.querySelector('.event-scene');
  const motion=hero?.querySelector('.event-motion');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const moduleURL=new URL('express.js?v=59ba49f413e9',document.currentScript.src);
  const space=document.createElement('div');
  space.className='star-ocean';
  space.setAttribute('aria-hidden','true');
  const field=document.createElement('canvas');
  space.append(field);
  document.body.prepend(space);
  const ctx=field.getContext('2d');
  let scene=0,sceneTime=0,starTime=0,visible=false,draw=null,loading=false;
  let portrait=null;
  let last=0,lastSky=0,ticket=0,pan=0,target=0;

  if(hero){
    const engravings = {MLB:'batter',KBO:'pitch',NBA:'basketball',KBL:'basketball','K리그1':'football'};
    for(const match of all('.border[data-name*=" vs "]')){
      const league = words(match.querySelector(':scope > .bg-clip-text p'));
      if(engravings[league])match.dataset.art=engravings[league];
    }
  }

  if(page==='domestic'||page==='european'){
    const art={'아이스하키':'hockey','배구':'volleyball','야구':'batter','농구':'basketball','축구':'football'};
    for(const match of all('.border[data-name*=" vs "],[data-name=eventCard]')){
      const league=words(match.querySelector(':scope > .bg-clip-text p,[data-name=leagueName] p'));
      match.dataset.art=art[leagueSport(league)];
    }
  }


  function pause(value) {
    hero.dataset.paused = String(value);
    if(value)portrait?.(0);
    motion.title = value ? '장면 재생' : '장면 일시정지';
    motion.setAttribute('aria-label',motion.title);
    sync();
  }

  function setupEvents(hero) {
    const copy = hero.querySelector('.event-copy');
    const line = copy.querySelector('p');
    const offers = [
      [line.innerHTML, '첫충전 이벤트', '신규 회원 첫 충전 특별 보너스\n첫 충전 시 최대 100% 보너스 지급!'],
      ['스포츠 <strong>시리즈</strong> 이벤트', '스포츠 시리즈 이벤트', '스포츠 연속 이벤트'],
      ['첫 입금 시 <strong>특별 보너스</strong> 지급', '첫충전 이벤트', '첫 입금 시 특별 보너스 지급!']
    ];
    const dots = all('.event-pager button',hero);
    pause(reduced.matches);
    motion.onclick = () => pause(hero.dataset.paused !== 'true');
    reduced.addEventListener('change',() => pause(reduced.matches));

    function show(next) {
      if (next === scene) return;
      scene = (next + offers.length) % offers.length;
      hero.dataset.event = scene;
      dots.forEach((dot,i) => i === scene ? dot.setAttribute('aria-current','true') : dot.removeAttribute('aria-current'));
      sceneTime = 0;
      line.innerHTML = offers[scene][0];
      sync();
      if (!reduced.matches && hero.dataset.paused !== 'true') {
        line.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'});
      }
    }
    dots.forEach((dot,i) => dot.onclick = () => show(i));
    hero.querySelector('.event-prev').onclick = () => show(scene-1);
    hero.querySelector('.event-next').onclick = () => show(scene+1);
    hero.addEventListener('keydown',event => {
      if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(scene + (event.key === 'ArrowLeft' ? -1 : 1));
      if (dots.includes(event.target)) dots[scene].focus({preventScroll:true});
    });
    hero.querySelector('.event-detail').onclick = () => message(offers[scene][1],offers[scene][2]);
    hero.querySelector('.event-all').onclick = () => message('진행중 이벤트',
      offers.map(([,name,description]) => name + '\n' + description).join('\n\n'));
  }
  // Points have a fixed world position and wrap in camera depth.
  const stars=Array.from({length:480},()=>[
    Math.random()*2-1,Math.random()*2-1,Math.random(),Math.random()*6
  ]);
  function fit(){
    const ratio=Math.min(1,1600/innerWidth);
    field.width=Math.round(innerWidth*ratio);
    field.height=Math.round(innerHeight*ratio);
    paintStars();
  }
  function paintStars(){
    const w=field.width,h=field.height;
    ctx.clearRect(0,0,w,h);
    for(const [u,v,z,seed] of stars){
      const distance=.12+(z+starTime*.033)%1;
      const x=w*(.5+u*.52/distance),y=h*(.46+v*.51/distance);
      if(x<0||x>w||y<0||y>h)continue;
      const r=Math.min(2.8,.68/distance);
      ctx.globalAlpha=Math.min(1,Math.max(0,(1.12-distance)*3))*(.69+.3*Math.sin(seed*3+starTime*1.6));
      ctx.fillStyle=seed>4?'#ffd893':'#c7edff';
      ctx.fillRect(x,y,r,r);
      if(seed<.7){
        ctx.fillRect(x-4*r,y,9*r,.64);
        ctx.fillRect(x,y-4*r,.64,9*r);
      }
    }
  }
  function active(){return hero ? hero.dataset.paused==='false' : !reduced.matches;}
  function tick(now){
    if(now-last>=((draw||portrait)&&visible?32:64)){
      const dt=Math.min(.08,(now-last)/1000);
      last=now;
      starTime+=dt;
      if(now-lastSky>64){paintStars();lastSky=now;}
      if(visible)portrait?.(dt);
      if(visible&&draw){
        sceneTime+=dt;
        pan+=(target-pan)*Math.min(1,dt*4);
        draw(sceneTime,scene,pan);
      }
    }
    ticket=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(ticket);
    if(document.hidden)return;
    if(draw&&visible)draw(sceneTime,scene,pan);
    if(active()){
      last=performance.now();
      ticket=requestAnimationFrame(tick);
    }
  }
  async function mount(){
    if(draw||loading||!visible||document.hidden)return;
    loading=true;
    try{
      const renderer=await import(moduleURL.href);
      draw=await renderer.mount(frame.querySelector('.cosmos'),frame.querySelector('.steam'));
      if(draw){
        sync();
        frame.classList.add('running');
      }
    }catch(error){console.warn('Express poster fallback',error);}
  }
  if(hero){
    setupEvents(hero);
    const image=frame.querySelector('.portrait');
    const portraitURL=new URL('maetel.js?v=e9fc4768424c',document.currentScript.src);
    Promise.all([import(portraitURL.href),image.decode()])
      .then(([art])=>{portrait=art.bindPortrait(image);})
      .catch(error=>console.warn('Static portrait fallback',error));
    const canvas=frame.querySelector('.cosmos');
    canvas.addEventListener('webglcontextlost',event=>{
      event.preventDefault();
      frame.classList.remove('running');
      draw=null;
      sync();
    });
    canvas.addEventListener('webglcontextrestored',()=>{loading=false;mount();});
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      hero.classList.toggle('offstage',!visible);
      mount();sync();
    }).observe(hero);
    hero.addEventListener('pointermove',event=>{
      const rect=hero.getBoundingClientRect();
      target=2*(event.clientX-rect.left)/rect.width-1;
    });
    hero.addEventListener('pointerleave',()=>{target=0;});
  }else reduced.addEventListener('change',sync);
  addEventListener('resize',fit,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(hero)mount();sync();});
  fit();
  sync();
})();
