/* Hong Kong Noir. Rain and reflected lights share a 30 fps clock. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const street = document.createElement('div');
  street.className = 'night-street';
  street.setAttribute('aria-hidden','true');
  const rain = document.createElement('canvas');
  rain.className = 'night-rain';
  street.append(rain);
  document.body.prepend(street);
  const hero = document.querySelector('.noir-events');
  const front = hero?.querySelector('.event-rain');
  let heroVisible = !!hero;
  let frame, due, last, streetTime = 0, sceneTime = 0, scene = 0;

  function setupEvents(hero) {
    const copy = hero.querySelector('.event-copy');
    const seal = copy.querySelector('h1 span'), line = copy.querySelector('p');
    const offers = [
      ['九龍', line.innerHTML, '첫충전 이벤트', '신규 회원 첫 충전 특별 보너스\n첫 충전 시 최대 100% 보너스 지급!'],
      ['追擊', '스포츠 <strong>시리즈</strong> 이벤트', '스포츠 시리즈 이벤트', '스포츠 연속 이벤트'],
      ['密會', '첫 입금 시 <strong>특별 보너스</strong> 지급', '첫충전 이벤트', '첫 입금 시 특별 보너스 지급!']
    ];
    const dots = all('.event-pager button',hero);
    const motion = hero.querySelector('.event-motion');
    function pause(value) {
      hero.dataset.paused = String(value);
      motion.title = value ? '장면 재생' : '장면 일시정지';
      motion.setAttribute('aria-label',motion.title);
      sync();
    }
    pause(reduced.matches);
    motion.onclick = () => pause(hero.dataset.paused !== 'true');
    reduced.addEventListener('change',() => pause(reduced.matches));

    function show(next) {
      if (next === scene) return;
      scene = (next + offers.length) % offers.length;
      hero.dataset.event = scene;
      dots.forEach((dot,i) => i === scene ? dot.setAttribute('aria-current','true') : dot.removeAttribute('aria-current'));
      seal.textContent = offers[scene][0];
      foreground?.clearRect(0,0,front.width,front.height);
      line.innerHTML = offers[scene][1];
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
    hero.querySelector('.event-detail').onclick = () => message(offers[scene][2],offers[scene][3]);
    hero.querySelector('.event-all').onclick = () => message('진행중 이벤트',
      offers.map(([, ,name,description]) => name + '\n' + description).join('\n\n'));
  }

  // A shallow card tilt follows the pointer without shifting the surrounding layout.
  for (const card of all('.shortcut-card')) {
    function tilt(x,y) {
      card.style.setProperty('--tilt-x',(-y*3.4)+'deg');
      card.style.setProperty('--tilt-y',(x*4.5)+'deg');
      card.style.setProperty('--label-x',(x*3)+'px');
      card.style.setProperty('--label-y',(y*1.6)+'px');
    }
    card.addEventListener('pointermove',event => {
      if(reduced.matches || event.pointerType==='touch')return;
      const rect=card.getBoundingClientRect();
      tilt((event.clientX-rect.left)/rect.width*2-1,(event.clientY-rect.top)/rect.height*2-1);
    });
    for(const kind of ['pointerleave','pointercancel','blur'])card.addEventListener(kind,()=>tilt(0,0));
  }

  const back = rain.getContext('2d');
  const foreground = front?.getContext('2d');
  function fit() {
    const scale = Math.min(1,1536/innerWidth,960/innerHeight);
    rain.width = Math.round(innerWidth * scale);
    rain.height = Math.round(innerHeight * scale);
  }
  // Stagger speeds and travel distances so consecutive passes do not repeat as a sheet.
  const drops = Array.from({length:420},() => ({
    x:Math.random(),y:Math.random(),speed:0.42+Math.random()*.68,len:5+Math.random()*17
  }));
  function shower(ctx,time,amount,slant,heroShot) {
    const {width:w,height:h} = ctx.canvas;
    for(let layer=0;layer<3;layer++){
      ctx.beginPath();
      ctx.strokeStyle = ['#9ccad432','#c5e5ea46','#ffe4c456'][layer];
      ctx.lineWidth = .65+layer*.24;
      for(let i=layer;i<amount;i+=3){
        const d=drops[i];
        const y=(d.y*(h+54)+time*d.speed*(340+layer*132))%(h+54)-26;
        const x=(d.x*(w+100)+w+100-y*slant)%(w+100)-44;
        if(heroShot && (x<340 || scene===0 && x>712 && x<954 && y<256 && layer>0))continue;
        const len=d.len*(.74+layer*.57);
        ctx.moveTo(x,y);ctx.lineTo(x-slant*len,y+len);
      }
      ctx.stroke();
    }
  }
  function light(ctx,x,y,rx,ry,color,power) {
    ctx.save();
    ctx.translate(x,y);ctx.scale(rx,ry);
    const fade=ctx.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,color);fade.addColorStop(1,'transparent');
    ctx.fillStyle=fade;ctx.globalAlpha=power;
    ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function paintHero(t) {
    const ctx=foreground;
    ctx.clearRect(0,0,1244,320);
    if(scene!==2)shower(ctx,t,143,scene===1 ? .42 : .13,true);
    ctx.globalCompositeOperation='lighter';
    if(scene===0){
      const flare=Math.pow(Math.max(0,Math.sin(t*1.38)),6);
      light(ctx,797+Math.sin(t*.7)*31,105,88,4,'#ff3215',flare*.62);
      light(ctx,616,87,144,195,'#2dffde',.11+.07*Math.cos(t*.92));
      light(ctx,1175,214,84,12,'#ff8d46',.2+.15*Math.sin(t*2.8));
    }else if(scene===1){
      const pulse=Math.sin(t*5.6);
      light(ctx,1110,104,165,82,'#ff1b19',.29+.26*pulse);
      light(ctx,1186,115,139,94,'#3764ff',.26-.24*pulse);
      light(ctx,756,157,460,10,'#ffae53',.23+.13*Math.cos(5*t));
    }else{
      for(let i=0;i<47;i++){
        const d=drops[i];
        const y=330-(d.y*340+t*18*d.speed)%340;
        const x=d.x*1244+Math.sin(t*.48+i)*12;
        if(x>772 && x<1055)continue;
        ctx.fillStyle='#ffbe6a';ctx.globalAlpha=.46*Math.sin(y*Math.PI/320)**2;
        ctx.beginPath();ctx.arc(x,y,d.len*.082,0,2*Math.PI);ctx.fill();
      }
      ctx.globalAlpha=1;
      light(ctx,631,43,204,173,'#ff5016',.17+.09*Math.cos(t*1.3));
    }
    ctx.globalCompositeOperation='source-over';
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(now<due)return;
    const dt=Math.min(.08,(now-last)/1000);
    due=Math.max(now,due+1000/30);
    last=now;
    if(!reduced.matches && back){
      streetTime+=dt;
      back.clearRect(0,0,rain.width,rain.height);
      shower(back,streetTime,420,.12,false);
    }
    if(heroVisible && foreground && hero.dataset.paused==='false'){
      sceneTime+=dt;
      paintHero(sceneTime);
    }
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(reduced.matches)back?.clearRect(0,0,rain.width,rain.height);
    if(document.hidden || (reduced.matches && (!heroVisible || hero?.dataset.paused!=='false')))return;
    last=due=performance.now();
    frame=requestAnimationFrame(tick);
  }
  fit();
  if(hero){
    setupEvents(hero);
    const observer=new IntersectionObserver(([entry])=>{
      heroVisible=entry.isIntersecting;
      if(reduced.matches)sync();
    });
    observer.observe(hero);
  }
  window.addEventListener('resize',fit,{passive:true});
  document.addEventListener('visibilitychange',sync);
  if(!hero)reduced.addEventListener('change',sync);
  sync();
})();
