(()=>{
  'use strict';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=document.querySelector('.e-hero');
  const running=()=>hero.dataset.paused!=='true'&&!reduce.matches;
  const cards=all('.e-match');
  for(const button of all('.e-filters button'))button.dataset.ball=button.textContent;
  for(const art of all('.e-art')){
    const cap=document.createElement('div');
    cap.className='mc-bed';
    art.prepend(cap);
    cap.append(art.querySelector('.e-paint'));
  }

  // Only the home page needs video playback for the two rows of cards.
  const base=new URL('.',document.currentScript.src);
  const menu=document.querySelector('.e-portals');
  const slip=first('아직 선택 내역 없음')||first('bet-empty');
  const gallery=document.querySelector('.e-features');
  const visible=new Set();
  function sync(){
    const playing=!document.hidden&&hero.dataset.paused!=='true';
    for(const clip of visible){
      if(playing&&clip.paused)clip.play().catch(()=>{});
      else if(!playing)clip.pause();
    }
  }
  const viewport=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)visible.add(target);
      else {visible.delete(target);target.pause();}
    }
    sync();
  });
  new MutationObserver(sync).observe(hero,{attributes:true,attributeFilter:['data-paused']});
  document.addEventListener('visibilitychange',sync);

  // Keep the next cycle buffered. Native loop seeks can stall when
  // several decoders restart at the same time.
  function setLoop(clip,path,cycle){
    const url=new URL(path,base);
    clip.muted=true;
    clip.loop=true;
    clip.playsInline=true;
    clip.preload='auto';
    clip.addEventListener('error',()=>{
      viewport.unobserve(clip);
      visible.delete(clip);
      clip.parentElement.querySelector('.e-paint').classList.add('mc-still');
      clip.remove();
    },{once:true});
    viewport.observe(clip);
    const type='video/webm; codecs="vp9"';
    if(location.protocol==='file:'||!window.MediaSource?.isTypeSupported(type)){
      clip.src=url;
      return;
    }
    const source=new MediaSource();
    const id=URL.createObjectURL(source);
    let buffer,bytes;
    function direct(){
      clip.removeEventListener('timeupdate',queue);
      buffer?.removeEventListener('updateend',queue);
      clip.src=url;
      sync();
    }
    function queue(){
      if(source.readyState!=='open'||buffer.updating)return;
      try{
        const ranges=buffer.buffered,t=clip.currentTime;
        if(ranges.length&&t-ranges.start(0)>2*cycle)buffer.remove(0,t-cycle);
        else if(!ranges.length||ranges.end(ranges.length-1)-t<cycle)buffer.appendBuffer(bytes);
      }catch{direct();}
    }
    source.addEventListener('sourceopen',async()=>{
      URL.revokeObjectURL(id);
      try{
        const res=await fetch(url);
        if(!res.ok)throw Error(res.status);
        bytes=await res.arrayBuffer();
        buffer=source.addSourceBuffer(type);
        buffer.mode='sequence';
        buffer.addEventListener('updateend',queue);
        buffer.addEventListener('error',direct,{once:true});
        clip.addEventListener('timeupdate',queue);
        queue();
      }catch{direct();}
    },{once:true});
    clip.src=id;
  }
  function playCards(row,folder,files,cycle){
    row.dataset.render='webm';
    for(const [i,card] of row.querySelectorAll('.e-art').entries()){
      const clip=document.createElement('video');
      clip.setAttribute('aria-hidden','true');
      card.querySelector('.mc-bed').append(clip);
      setLoop(clip,folder+'/'+(files[card.dataset.entry]||files[i])+'.webm',cycle);
    }
  }
  playCards(menu,'menu-loops',{'스포츠':'sports','인플레이':'inplay','E스포츠':'esports','카지노':'casino','슬롯':'slots','미니게임':'mini'},2.8);
  // The sixth portal is in the standard left slot shortcut.
  const slot=document.querySelector('.mc-rail-slot .mc-bed');
  const reel=slot.appendChild(document.createElement('video'));
  reel.setAttribute('aria-hidden','true');
  setLoop(reel,'menu-loops/slots.webm',2.8);
  const near=new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting)return;
    near.disconnect();
    playCards(gallery,'gallery-loops',['roulette','chess','reels','diamond'],4.8);
  },{rootMargin:'320px 0px'});
  near.observe(gallery);

  for(const card of cards){
    const teams=all('.e-team',card);
    const duel=document.createElement('div');
    duel.className='mc-duel';
    const digits=document.createElement('div');
    digits.className='mc-score';
    card.querySelector('.e-summary').after(duel);
    duel.append(teams[0],digits,teams[1]);
    const scores=teams.map(t=>t.querySelector('strong'));
    const numbers=scores.map(x=>x.textContent);
    scores.forEach((s,i)=>{
      s.className='mc-number';
      if(numbers[i].length>1)s.classList.add('mc-double');
      s.setAttribute('aria-hidden','true');
      digits.append(s.cloneNode(true));
      s.className='mc-score-value';
    });
    digits.setAttribute('aria-label',numbers.join(' 대 '));
    for(const btn of all('.e-market button',card)){
      const sw=document.createElement('i');sw.className='mc-toggle';sw.setAttribute('aria-hidden','true');
      btn.querySelector('b').before(sw);
    }
  }
  const flip=card=>{
    if(!running())return;
    all('.mc-number',card).forEach((number,i)=>{
      const flap=number.cloneNode(false);
      flap.textContent=number.firstChild.textContent;
      flap.classList.add('mc-flap');
      flap.setAttribute('aria-hidden','true');
      number.append(flap);
      const turn=flap.animate([
        {transform:'perspective(240px) rotateX(0deg)',clipPath:'inset(0 0 50% 0)',filter:'brightness(1.4)'},
        {transform:'perspective(240px) rotateX(-90deg)',clipPath:'inset(0 0 50% 0)',filter:'brightness(.6)',offset:.48},
        {transform:'perspective(240px) rotateX(90deg)',clipPath:'inset(50% 0 0 0)',filter:'brightness(1.6)',offset:.5},
        {transform:'perspective(240px) rotateX(0deg)',clipPath:'inset(50% 0 0 0)',filter:'brightness(1)'}
      ],{duration:490,delay:95*i,easing:'ease-in-out'});
      turn.onfinish=()=>flap.remove();
    });
  };
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){flip(e.target);observer.unobserve(e.target)}
  },{threshold:.25});
  for(const card of cards){
    observer.observe(card);
    card.addEventListener('pointerenter',()=>{
      if(!card.querySelector('.mc-flap'))flip(card)
    });
    card.addEventListener('pointermove',event=>{
      if(!running()||event.pointerType==='touch')return;
      const r=card.getBoundingClientRect();
      card.style.setProperty('--lit',((event.clientX-r.x)/r.width)*100+'%');
    });
  }
  for(const btn of all('.e-market button'))btn.addEventListener('click',()=>{
    if(!running()||btn.dataset.picked!=='true')return;
    const origin=btn.getBoundingClientRect(),target=slip.getBoundingClientRect();
    const x=origin.left+origin.width*.66,y=origin.top+origin.height/2;
    const dx=target.left+target.width/2-x,dy=target.top+target.height/2-y;
    const dot=document.createElement('i');dot.className='mc-pulse';
    dot.style.left=x+'px';dot.style.top=y+'px';
    document.body.append(dot);
    const flight=dot.animate([{transform:'translate(0,0) scale(1.3)'},{transform:'translate('+dx*.42+'px,'+dy*.75+'px) scale(.9)'},{transform:'translate('+dx+'px,'+dy+'px) scale(.5)'}],{duration:520,easing:'cubic-bezier(.2,.35,.34,1)'});
    flight.onfinish=()=>{dot.remove();slip.animate([{scale:1.025,filter:'drop-shadow(0 0 6px orange)'},{scale:1,filter:'none'}],{duration:350})};
  });
})();
