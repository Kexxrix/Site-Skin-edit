/* Gold Rush · Dry Creek Express, Red Mesa and 30 fps dust effects. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const street = document.createElement('div');
  street.className = 'gr-view';
  street.setAttribute('aria-hidden','true');
  const haze = document.createElement('canvas');
  haze.className = 'gr-haze';
  street.append(haze);
  document.body.prepend(street);
  const hero = document.querySelector('.rush-events');
  const front = hero?.querySelector('.event-dust');
  const train = hero?.querySelector('.express-film');
  const mesa = hero?.querySelector('.event-scene i:nth-child(2)');
  const rideModule = new URL('red-mesa.js?v=85b5c9fe3d74',document.currentScript.src);
  let startRide, ride;
  const motion = hero?.querySelector('.event-motion');
  let heroVisible = false;
  let frame, due, last, windTime = 0, sceneTime = 0, scene = 0;

  const relics = new Image();
  relics.src = new URL('relics.png',document.currentScript.src);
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

  // The mounted decoration never receives clicks or participates in the bet controls.
  for(const target of all('.shortcut-card,.event-detail,[data-name*="베팅하기"].wog-control,[data-name=bet-submit]')){
    const cylinder=document.createElement('span');
    cylinder.className='gr-cylinder';
    cylinder.setAttribute('aria-hidden','true');
    for(let i=0;i<6;i++){
      const round=document.createElement('i');
      round.style.setProperty('--angle', (i*60)+'deg');
      round.style.setProperty('--delay', (i*72+60)+'ms');
      cylinder.append(round);
    }
    target.append(cylinder);
  }
  document.addEventListener('click',event=>{
    const pick=event.target.closest('[data-picked=true],.match-markets button[aria-pressed=true]');
    if(!pick || reduced.matches)return;
    const rect=pick.getBoundingClientRect();
    const stamp=document.createElement('span');
    stamp.className='gr-stamp';
    stamp.setAttribute('aria-hidden','true');
    stamp.style.left=(rect.left+rect.width/2-27)+'px';
    stamp.style.top=(rect.top+rect.height/2-27)+'px';
    document.body.append(stamp);
    const impression=stamp.animate([
      {transform:'scale(1.7) rotate(-42deg)',opacity:0},
      {transform:'scale(.75) rotate(8deg)',opacity:1,offset:.32},
      {transform:'translateY(-5px) scale(.9) rotate(-6deg)',opacity:.92,offset:.55},
      {transform:'translateY(-19px) scale(.63)',opacity:0}
    ],{duration:520,easing:'ease-out'});
    impression.onfinish=impression.oncancel=()=>stamp.remove();
  });

  function pause(value) {
    hero.dataset.paused = String(value);
    motion.title = value ? '장면 재생' : '장면 일시정지';
    motion.setAttribute('aria-label',motion.title);
    sync();
  }
  function syncTrain() {
    if (!train || train.hidden) return;
    if (scene !== 0 || !heroVisible || document.hidden || hero.dataset.paused === 'true') {
      train.pause();
      return;
    }
    train.muted = true;
    train.play().catch(error => {
      if (error.name === 'AbortError') return;
      // Keep the poster visible if playback is unavailable. The play button can retry a blocked start.
      if (error.name === 'NotAllowedError') pause(true);
      else train.hidden = true;
    });
  }

  function loadRide() {
    if (startRide || scene !== 1 || !heroVisible || document.hidden) return;
    // Leave the same horizon behind the live riders, even during loading or context loss.
    const sky = 'radial-gradient(ellipse 36% 19% at 64% 66%,#ffe39188,#ffb44466 58%,transparent),#913215 url("'+new URL('red-mesa.png',rideModule)+'") center 54%/cover no-repeat';
    const still = () => {
      mesa.style.background = 'url("'+new URL('gallop-still-v3.png',rideModule)+'") center/100% 100% no-repeat,'+sky;
    };
    mesa.style.background = sky;
    startRide = import(rideModule.href).then(module => module.mount(mesa)).then(draw => {
      if (!draw) return still();
      const canvas = mesa.querySelector('.mesa');
      canvas.addEventListener('webglcontextlost',still);
      canvas.addEventListener('webglcontextrestored',()=>{mesa.style.background = sky;});
      ride = draw;
      foreground?.clearRect(0,0,front.width,front.height);
    }).catch(error => {still();console.warn('Red Mesa',error);});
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
      foreground?.clearRect(0,0,front.width,front.height);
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

  const back=haze.getContext('2d');
  const foreground=front?.getContext('2d');
  function fit(){
    const scale=Math.min(.75,1300/innerWidth,820/innerHeight);
    haze.width=Math.round(innerWidth*scale);
    haze.height=Math.round(innerHeight*.54*scale);
  }

  // Cache the wisps in soft sprites so the hot path only blends small bitmaps.
  function plume(rgb){
    const tile=document.createElement('canvas');
    tile.width=tile.height=96;
    const ctx=tile.getContext('2d');
    const gradient=ctx.createRadialGradient(48,48,0,48,48,48);
    for(const [at,opacity] of [[0,1],[.46,.6],[1,0]])gradient.addColorStop(at,'rgba('+rgb+','+opacity+')');
    ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96);
    return tile;
  }
  const dust=plume('255,162,70');
  const seeds=Array.from({length:106},()=>({
    x:Math.random(),y:Math.random(),speed:.58+Math.random()*.9,size:.55+Math.random()
  }));
  function puff(ctx,tile,x,y,w,h,alpha){
    ctx.globalAlpha=alpha;
    ctx.drawImage(tile,x-w/2,y-h/2,w,h);
  }
  function wind(t){
    const w=haze.width,h=haze.height;
    back.clearRect(0,0,w,h);
    for(const d of seeds){
      const x=(d.x*w+t*41*d.speed)%w, y=h*(d.y+.043*Math.sin(t*1.5+d.x*70));
      back.fillStyle='#ffd887';back.globalAlpha=d.size*.4;
      back.fillRect(x,y,d.size*1.6,d.size);
    }
    for(let i=0;i<9;i++){
      const d=seeds[i];
      puff(back,dust,(d.x*(w+450)+t*d.speed*58)%(w+450)-225,h*(.55+d.y*.42),300*d.size,h*.42,.13);
    }
    back.globalAlpha=1;
    if(!relics.naturalWidth)return;
    const phase=(t+4)%24/12;
    if(phase>1)return;
    const size=Math.min(112,h*.31);
    back.save();
    back.translate(phase*(w+size*2)-size,h*.81-size*.32*Math.abs(Math.sin(phase*30)));
    back.rotate(phase*(w/size)*2);
    back.drawImage(relics,1024,0,512,492,-size/2,-size/2,size,size);
    back.restore();
  }
  function light(ctx,x,y,rx,ry,color,power) {
    ctx.save();
    ctx.translate(x,y);ctx.scale(rx,ry);
    const fade=ctx.createRadialGradient(0,0,0,0,0,1);
    fade.addColorStop(0,color);fade.addColorStop(1,'transparent');
    ctx.fillStyle=fade;ctx.globalAlpha=power;
    ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  function paintHero(t){
    const ctx=foreground;
    ctx.clearRect(0,0,front.width,front.height);
    if(scene===1){
      for(let i=0;i<24;i++){
        const d=seeds[i],p=(t*.38+i/24)%1;
        puff(ctx,dust,642-340*d.x-110*p,302-60*p*d.speed+9*Math.sin(i+4*t),
          50+p*146,32+p*100,.45*Math.sin(p*Math.PI));
      }
    }
    ctx.globalCompositeOperation='lighter';
    if(scene===2){
      for(const [x,y] of [[509,42],[629,147],[1115,87]]){
        light(ctx,x,y,94,84,'#ff9c2a',.3+.12*Math.sin(1.8*t+x)+.04*Math.sin(11*t+y));
      }
      const flash=Math.pow(Math.max(0,Math.cos(1.5*t)),8);
      light(ctx,1041,134,28,3,'#ffedbc',flash);
      light(ctx,1041,134,3,26,'#ffedbc',flash);
    }
    ctx.fillStyle='#ffbf57';
    for(const [i,d] of seeds.entries()){
      const rise=(d.y+t*(scene===2 ? .049 : .136)*d.speed)%1;
      const x=(d.x*1300+rise*(scene===2?33:218)+8*Math.sin(i+t*1.3))%1300;
      if(scene===2 && x>754 && x<968)continue;
      const y=328-rise*355-Math.sin(i)*12;
      ctx.globalAlpha=Math.sin(rise*Math.PI)*(.65+.34*Math.sin(t*5+i));
      ctx.fillRect(x,y,d.size*(scene===2?1.3:2.4),d.size);
      if(i%4===0)puff(ctx,dust,x,y,10,8,ctx.globalAlpha*.68);
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  }
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(now<due)return;
    const dt=Math.min(.08,(now-last)/1000);
    due=Math.max(now,due+1000/30);
    last=now;
    if(!reduced.matches && back){
      windTime+=dt;
      wind(windTime);
    }
    if(scene !== 0 && heroVisible && foreground && hero.dataset.paused==='false'){
      sceneTime+=dt;
      if(scene === 1 && ride)ride(sceneTime);
      else paintHero(sceneTime);
    }
  }
  function sync(){
    cancelAnimationFrame(frame);
    syncTrain();
    loadRide();
    if(reduced.matches)back?.clearRect(0,0,haze.width,haze.height);
    if(document.hidden || (reduced.matches && (scene === 0 || !heroVisible || hero?.dataset.paused!=='false')))return;
    last=due=performance.now();
    frame=requestAnimationFrame(tick);
  }
  fit();
  if(hero){
    train?.addEventListener('error',()=>{train.hidden=true;});
    setupEvents(hero);
    const observer=new IntersectionObserver(([entry])=>{
      heroVisible=entry.isIntersecting;
      hero.classList.toggle('offstage',!heroVisible);
      sync();
    });
    observer.observe(hero);
  }
  window.addEventListener('resize',fit,{passive:true});
  document.addEventListener('visibilitychange',sync);
  if(!hero)reduced.addEventListener('change',sync);
  sync();
})();
