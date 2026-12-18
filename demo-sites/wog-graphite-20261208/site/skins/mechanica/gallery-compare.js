// Both sides use the production renderer, with one time source and camera offset.
export async function compare(gallery,load,optimized){
  const models=[...document.querySelectorAll('#models button')];
  const modes=[...document.querySelectorAll('#modes button')];
  const timeline=document.querySelector('#timeline');
  const readout=document.querySelector('#time');
  const play=document.querySelector('#play');
  const hint=document.querySelector('#hint');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const format=n=>n.toLocaleString('ko-KR');
  const saving=(a,b)=>'−'+((1-b/a)*100).toFixed(1)+'%';
  const delta=(a,b)=>format(a)+' <i>→</i> <em>'+format(b)+'</em>';
  const hasEngine=gallery.classList.contains('e-portals');
  const cards=models.slice(1).map((button,index)=>{
    const card=document.querySelector('#pair').content.firstElementChild.cloneNode(true);
    if(hasEngine&&index===0)card.classList.add('engine-art');
    card.querySelector('h2').textContent=button.textContent;
    const wipe=card.querySelector('.wipe');
    wipe.setAttribute('aria-label',button.textContent+' 비교선');
    wipe.addEventListener('input',()=>{
      wipe.parentElement.style.setProperty('--cutoff',wipe.value+'%');
    });
    gallery.append(card);
    return card;
  });
  async function version(original){
    const selector=original?'.before':'.after';
    const menu=load(gallery,original?(hasEngine?'portals.bin':'gallery.bin'):optimized,selector);
    if(!hasEngine)return menu;
    const canvas=document.createElement('canvas');
    cards[0].querySelector(selector).append(canvas);
    const [engine,bank]=await Promise.all([gallery.loadEngine(canvas,original),menu]);
    if(!bank)return;
    return {
      bytes:engine.bytes+bank.bytes,
      triangles:[engine.triangles,...bank.triangles],
      resize(){
        if(!cards[0].hidden)engine.resize();
        if(single!==0)bank.resize();
      },
      frame(t,x,y){
        if(!cards[0].hidden)engine.frame(t,x,y);
        if(single!==0)bank.frame(t,x,y);
      }
    };
  }
  const [before,after]=await Promise.all([version(true),version(false)]);
  if(!before||!after)return;
  const total=version=>version.triangles.reduce((a,b)=>a+b,0);
  const a=total(before),b=total(after);
  document.querySelector('#triangles').innerHTML=delta(a,b)+' <strong>'+saving(a,b)+'</strong>';
  const size=n=>(n/1e6).toFixed(2)+' MB';
  document.querySelector('#bytes').innerHTML=size(before.bytes)+' <i>→</i> <em>'+size(after.bytes)+'</em> <strong>'+saving(before.bytes,after.bytes)+'</strong>';
  let single=-1,overlay=false,time=0,last=0,raf=0,playing=!reduced.matches;
  let yaw=0,pitch=0;
  function render(){
    before.frame(time,yaw,pitch);
    after.frame(time,yaw,pitch);
    timeline.value=time;
    readout.textContent=time.toFixed(2);
  }
  function resize(){
    before.resize();
    after.resize();
    render();
  }
  function tick(now){
    if(!last||now-last>=1000/32){
      time+=last?Math.min(90,now-last)/1000:0;
      if(time>=timeline.max)time-=Number(timeline.max);
      last=now;
      render();
    }
    raf=requestAnimationFrame(tick);
  }
  function playback(on){
    playing=on;
    cancelAnimationFrame(raf);
    last=0;
    play.textContent=on?'Ⅱ':'▶';
    play.setAttribute('aria-label',on?'일시정지':'재생');
    if(on&&!document.hidden)raf=requestAnimationFrame(tick);
  }
  function select(index,split){
    single=index;
    if(hasEngine){
      // A complete gear cycle takes 40 seconds, the menu takes 12.
      const duration=single<0?120:single===0?40:12;
      timeline.max=duration;
      timeline.nextElementSibling.textContent=duration+'초';
      if(time>duration)time%=duration;
    }
    overlay=split;
    yaw=pitch=0;
    gallery.classList.toggle('single',single>=0);
    gallery.classList.toggle('overlay',overlay);
    cards.forEach((card,i)=>{card.hidden=single>=0&&i!==single;});
    models.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===single+1)));
    modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(overlay))));
    hint.textContent=overlay?'비교선을 끌면 왼쪽은 최적화 전, 오른쪽은 최적화 후입니다.':
      single>=0?'마우스로 각도를 바꾸고 카드를 누르면 전체로 돌아갑니다.':'카드를 선택하면 확대됩니다.';
    resize();
  }
  cards.forEach((card,i)=>{
    const frames=card.querySelector('.frames');
    const a=before.triangles[i],b=after.triangles[i];
    card.querySelector('h2').insertAdjacentHTML('beforeend','<strong>'+saving(a,b)+'</strong>');
    card.querySelector('.readout').innerHTML='<small>삼각형</small> '+delta(a,b);
    frames.addEventListener('click',()=>{if(!overlay)select(single===i?-1:i,false);});
    frames.addEventListener('pointermove',e=>{
      if(overlay||single<0||e.pointerType==='touch')return;
      const r=e.target.closest('.mc-bed')?.getBoundingClientRect();
      if(!r)return;
      const turbine=hasEngine&&i===0;
      yaw=((e.clientX-r.left)/r.width-.5)*(turbine ? .48 : hasEngine ? .38 : .26);
      pitch=((e.clientY-r.top)/r.height-.5)*(turbine ? .38 : hasEngine ? .25 : .14);
      if(!playing)render();
    });
    frames.addEventListener('pointerleave',()=>{
      if(!yaw&&!pitch)return;
      yaw=pitch=0;
      if(!playing)render();
    });
  });
  models.forEach((b,i)=>b.onclick=()=>select(i-1,overlay));
  modes.forEach((b,i)=>b.onclick=()=>select(single,i===1));
  timeline.oninput=()=>{playback(false);time=Number(timeline.value);render();};
  play.onclick=()=>playback(!playing);
  document.querySelector('#reset').onclick=()=>{time=0;last=0;render();};
  document.addEventListener('visibilitychange',()=>playback(playing));
  reduced.addEventListener('change',()=>playback(!reduced.matches));
  new ResizeObserver(resize).observe(gallery);
  select(-1,false);
  gallery.dataset.render='webgl';
  playback(playing);
}
