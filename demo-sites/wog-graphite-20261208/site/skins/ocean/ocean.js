/* Layer the ecosystem outside the 1920-wide artwork. The home hero shares the main WebGL context. */
(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sea = document.createElement('div');
  sea.className = 'ocean-water';
  sea.setAttribute('aria-hidden','true');
  document.body.prepend(sea);
  function layer(parent, name) {
    const el = document.createElement('canvas');
    el.className = 'ocean-' + name;
    el.setAttribute('aria-hidden','true');
    parent.append(el);
    return el;
  }
  const strip = first('종목 필터');
  const banner = document.querySelector('[data-name^="원본 영상 포스터"]');
  const empty = first('아직 선택 내역 없음') || first('bet-empty');
  const menu = first('02 · 컨텐츠 바로가기');
  const lane = menu ? first('패널 헤더 면',menu) : strip;
  const events = document.querySelector('.ocean-events');
  const habitats = [
    [events?.querySelector('.event-water'),'passage'],
    [strip,'strip'],[banner,'hero'],[first('gnbBg'),'nook'],
    [empty?.firstElementChild,'anemone'],[lane,'current']
  ].filter(([parent])=>parent);
  const world = layer(sea,'world');
  let live, failed=false;
  function fallback(error){
    if(failed)return;
    failed=true;
    live=null;
    if(error) console.warn('Ocean Paradise • switching to prerendered swimmers',error.message);
    document.body.classList.remove('ocean-live');
    document.body.classList.add('ocean-static');
    world.remove();
    window.OceanVisitors?.(layer(sea,'visitors'), {kind:'ocean'});
    window.OceanReef?.(layer(sea,'school'), {kind:'ocean'});
    for(const [parent,kind] of habitats){
      parent.querySelector('.ocean-'+kind)?.remove();
      if(kind==='passage')continue;
      const start=kind==='strip'?window.OceanVisitors:window.OceanReef;
      start?.(layer(parent,kind),{kind});
    }
  }

  async function startScene(){
    const gl=world.getContext('webgl2',{antialias:true,alpha:true,depth:true});
    if(!gl)return fallback();
    world.addEventListener('webglcontextlost',()=>fallback(),{once:true});
    const swimmers=await window.OceanSwim(gl);
    if(failed)return;
    const lagoon=window.OceanLagoon(gl);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const pools=habitats.map(([parent,kind])=>{
      const canvas=layer(parent,kind);
      const ctx=canvas.getContext('2d');
      return {canvas,ctx,kind,visible:true};
    });
    let passageTime=0, previous=0, passageDrawn=false;
    function fit(){
      // Resizing clears the canvases. Restore even a paused school at its frozen time.
      passageDrawn=false;
      const scale=Math.min(devicePixelRatio||1,1920/innerWidth,1200/innerHeight,1.4);
      world.width=Math.max(1,Math.round(innerWidth*scale));
      world.height=Math.max(1,Math.round(innerHeight*scale));
      for(const {canvas} of pools){
        canvas.width=Math.min(world.width,Math.max(1,canvas.clientWidth||canvas.parentElement.clientWidth));
        canvas.height=Math.min(world.height,Math.max(1,canvas.clientHeight||canvas.parentElement.clientHeight));
      }
    }
    // Pack the small schools into the same drawing buffer before drawing the
    // open ocean. The clipped canvases inherit their original stacking contexts.
    function paint(t){
      const moving = events?.dataset.paused === 'false';
      if(moving)passageTime+=t-previous;
      previous=t;
      const W=world.width,H=world.height;
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.enable(gl.SCISSOR_TEST);
      for(const pool of pools){
        const {canvas,ctx,kind}=pool;
        const rect=canvas.getBoundingClientRect();
        pool.visible=rect.width>0 && rect.top<innerHeight && rect.bottom>0 && rect.left<innerWidth && rect.right>0;
        if(!pool.visible)continue;
        if(kind==='passage'){
          if(!moving && passageDrawn)continue;
          passageDrawn=true;
        }
        const w=canvas.width,h=canvas.height;
        gl.scissor(0,0,w,h);
        gl.viewport(0,0,w,h);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
        swimmers.habitat(kind,kind==='passage'?passageTime:t,rect.width/rect.height);
        ctx.globalCompositeOperation='copy';
        ctx.drawImage(world,0,H-h,w,h,0,0,w,h);
      }
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0,0,W,H);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const gold=Math.sin(Math.PI*Math.min(1,Math.max(0,(t%128-65)/30)));
      const projection=lagoon(t,W/H,gold);
      // Small windows on the same reef, with the live local swimmers in front.
      for(const {canvas,ctx,kind,visible} of pools){
        if(!visible || kind==='passage' || kind==='nook' || kind==='current')continue;
        const w=canvas.width,h=canvas.height;
        const sourceW=Math.min(W,H*w/h),sourceH=sourceW*h/w;
        ctx.globalCompositeOperation='destination-over';
        ctx.drawImage(world,(W-sourceW)*.5,(H-sourceH)*(kind==='hero'?.6:.75),sourceW,sourceH,0,0,w,h);
      }
      swimmers.ocean(t,projection);
    }
    live={fit,paint};
    fit();
    paint(time);
    if(gl.getError()!==gl.NO_ERROR)throw new Error('Ocean WebGL initialization');
    document.body.classList.add('ocean-live');
  }

  function setupEvents(hero) {
    const copy = hero.querySelector('.event-copy');
    const title = copy.querySelector('h1'), line = copy.querySelector('p');
    const offers = [
      [title.textContent, line.innerHTML, '첫충전 이벤트', '신규 회원 첫 충전 특별 보너스\n첫 충전 시 최대 100% 보너스 지급!'],
      ['Sports Series', '스포츠 <strong>시리즈</strong> 이벤트', '스포츠 시리즈 이벤트', '스포츠 연속 이벤트'],
      ['Welcome Bonus', '첫 입금 시 <strong>특별 보너스</strong> 지급', '첫충전 이벤트', '첫 입금 시 특별 보너스 지급!']
    ];
    const dots = all('.event-pager button',hero);
    const motion = hero.querySelector('.event-motion');
    function pause(value) {
      hero.dataset.paused = String(value);
      motion.title = value ? '장면 재생' : '장면 일시정지';
      motion.setAttribute('aria-label',motion.title);
    }
    pause(reduced.matches);
    motion.onclick = () => pause(hero.dataset.paused !== 'true');
    reduced.addEventListener('change',() => pause(reduced.matches));

    let index = 0;
    function show(next) {
      if (next === index) return;
      index = (next + offers.length) % offers.length;
      hero.dataset.event = index;
      dots.forEach((dot,i) => i === index ? dot.setAttribute('aria-current','true') : dot.removeAttribute('aria-current'));
      title.textContent = offers[index][0];
      line.innerHTML = offers[index][1];
      if (!reduced.matches && hero.dataset.paused !== 'true') {
        copy.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'});
      }
    }
    dots.forEach((dot,i) => dot.onclick = () => show(i));
    hero.querySelector('.event-prev').onclick = () => show(index-1);
    hero.querySelector('.event-next').onclick = () => show(index+1);
    hero.addEventListener('keydown',event => {
      if (event.altKey || event.ctrlKey || event.metaKey || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      show(index + (event.key === 'ArrowLeft' ? -1 : 1));
      if (dots.includes(event.target)) dots[index].focus({preventScroll:true});
    });
    hero.querySelector('.event-detail').onclick = () => message(offers[index][2],offers[index][3]);
    hero.querySelector('.event-all').onclick = () => message('진행중 이벤트',
      offers.map(([, ,name,description]) => name + '\n' + description).join('\n\n'));
  }

  if (page === 'home') {
    if (events) setupEvents(events);
    const header = first('app-header');
    const shade = () => header.classList.toggle('ocean-scrolled', scrollY > 4);
    window.addEventListener('scroll',shade,{passive:true});
    shade();
  }
  const icons = Object.values(headerIcons);
  for (const item of document.querySelectorAll('.nav-motion')) {
    const index = icons.indexOf(headerIcons[item.querySelector('.nav-title').dataset.label]);
    if(index < 0) continue;
    item.style.setProperty('--ix', (index % 5 * 25)+'%');
    item.style.setProperty('--iy', (index < 5 ? 0 : 100)+'%');
  }

  const film = layer(document.body,'film');
  const ctx = film.getContext('2d');
  if (!ctx) return;
  // Cache the refracted rim and two specular highlights once, at a large size.
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 48;
  const pen = sprite.getContext('2d');
  const gradient = pen.createRadialGradient(23,24,4,24,24,22);
  [['0','#0276ba08'],['.67','#279ce529'],['.86','#d5fdff85'],['.94','#abf9ffbd'],['1','#e0ffff26']].forEach(([f,c]) => gradient.addColorStop(+f,c));
  pen.fillStyle=gradient;
  pen.fillRect(0,0,48,48);
  pen.lineCap='round';
  pen.strokeStyle='#fff';
  pen.lineWidth=3.7;
  pen.beginPath();
  pen.arc(24,24,16,3.7,4.53);
  pen.stroke();
  pen.lineWidth=2;
  pen.beginPath();
  pen.arc(24,24,18,.7,1.55);
  pen.stroke();

  let w, h, frame, last=0, due=0, time=0;
  const rings=[];
  const bubbles = Array.from({length:76},(_,i)=>({
    x:Math.random(),y:Math.random(),phase:i*3.41,
    size:i%7===0?8+Math.random()*7:1.5+Math.random()*4,
    rise:11+Math.random()*49
  }));
  function resize(){
    w=innerWidth; h=innerHeight;
    const scale=Math.min(1,1920/w);
    film.width=Math.round(w*scale);film.height=Math.round(h*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    live?.fit();
    if(reduced.matches)live?.paint(time);
  }
  function tick(now) {
    frame=requestAnimationFrame(tick);
    if(now < due) return;
    due = Math.max(due + 1000 / (live ? 30 : 24), now);
    const dt=Math.min(.1,(now-last)*.001);
    time+=dt;
    last=now;
    live?.paint(time);
    ctx.clearRect(0,0,w,h);
    for(const b of bubbles){
      const y=h-((b.y*h+time*b.rise)%(h+26))+12;
      const x=b.x*w+Math.sin(time*.87+b.phase)*11+Math.cos(time*.32+b.phase)*16;
      ctx.globalAlpha=(b.size<6 ? .46 : .33)+.14*Math.sin(time*1.9+b.phase);
      ctx.drawImage(sprite,x,y,b.size,b.size);
    }
    for(let i=rings.length-1;i>=0;i--){
      const r=rings[i], t=(time-r.start)/.67;
      if(t>1){rings.splice(i,1);continue}
      ctx.globalAlpha=.72*(1-t)*(1-t);
      ctx.strokeStyle='#e2ffff';
      ctx.lineWidth=1.75-1.34*t;
      ctx.beginPath();ctx.ellipse(r.x,r.y,4+t*46,3+t*24,0,0,Math.PI*2);ctx.stroke();
      for(let j=0;j<5;j++){
        const sz=(2+j*1.6)*(1-.42*t);
        ctx.drawImage(sprite,r.x+(j-2)*17*t,r.y-(j%3+1)*13*t,sz,sz);
      }
    }
  }
  function sync() {
    cancelAnimationFrame(frame);
    if(reduced.matches || document.hidden){
      ctx.clearRect(0,0,w,h);
      if(reduced.matches && !document.hidden)live?.paint(time);
      return;
    }
    due=last=performance.now();
    frame=requestAnimationFrame(tick);
  }
  document.addEventListener('pointerdown',e=>{
    if(!reduced.matches && e.isPrimary && e.target.closest('.wog-control,.route-link,button')){
      if(rings.length>=6) rings.shift();
      rings.push({x:e.clientX,y:e.clientY,start:time});
    }
  },{capture:true,passive:true});
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  resize();
  sync();
  startScene().catch(fallback);
})();
