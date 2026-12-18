'use strict';
{
  const hero=first('01 · 진행중 이벤트');
  hero.id='events';
  if(hero.classList.contains('wide-events')){
    const offers=[
      ['첫 충전','이벤트','첫 입금 시 ','특별 보너스',' 지급!'],
      ['신규 회원','첫 충전','첫 충전 시 최대 ','100%',' 보너스 지급!'],
      ['스포츠','시리즈','스포츠 ','연속 이벤트','']
    ];
    const dots=all('.event-pager button',hero);
    const copy=hero.querySelector('.wide-copy');
    const caption=([title,sub])=>title+' '+sub;
    const detail=offer=>offer.slice(2).join('');
    let index=0;
    function show(i){
      index=(i+offers.length)%offers.length;
      hero.dataset.event=index;
      const [title,sub,before,accent,after]=offers[index];
      const strong=copy.querySelector('strong'),bold=copy.querySelector('b');
      strong.textContent=title;
      bold.textContent=accent;
      copy.querySelector('h1').replaceChildren(strong,' '+sub);
      copy.querySelector('div').replaceChildren(before,bold,after);
      dots.forEach((dot,k)=>dot.setAttribute('aria-current',String(index===k)));
    }
    dots.forEach((dot,i)=>dot.onclick=()=>show(i));
    hero.querySelector('.event-prev').onclick=()=>show(index-1);
    hero.querySelector('.event-next').onclick=()=>show(index+1);
    hero.onkeydown=e=>{
      if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
      e.preventDefault();
      show(index+(e.key==='ArrowLeft'?-1:1));
      if(dots.includes(e.target))dots[index].focus();
    };
    hero.querySelector('.event-detail').onclick=()=>message(caption(offers[index]),detail(offers[index]));
    hero.querySelector('.event-all').onclick=()=>message('진행중 이벤트',offers.map(o=>caption(o)+' · '+detail(o)).join('\n'));
  }
}
const shortcuts=first('02 · 컨텐츠 바로가기');
const shortcutMotion=matchMedia('(any-hover:hover) and (prefers-reduced-motion:no-preference)');
let releaseShortcut=null;
function setupShortcutPrism(card,clip) {
  const surface=card.querySelector('[data-name^="IMAGE · shortcut-"]:not([data-name$="-mark"]),[data-name^="YAMATO ART · 홈 바로가기"]');
  if(!surface)return;
  card.classList.add('shortcut-card');
  surface.classList.add('prism-surface');
  const video=useWogClips?document.createElement('video'):surface.querySelector('video');
  if(video){
    if(useWogClips){
      video.className='absolute inset-0 size-full object-cover pointer-events-none';
      video.setAttribute('aria-hidden','true');
      video.defaultMuted=video.muted=true;
      video.loop=video.playsInline=true;
      video.preload='none';
      surface.append(video);
    }
    video.addEventListener('playing',()=>{
      if(releaseShortcut===release&&!video.paused)video.classList.add('is-playing');
    });
    for(const event of ['pause','waiting','error']){
      video.addEventListener(event,()=>video.classList.remove('is-playing'));
    }
  }
  const lettering=card.querySelector('[data-name$="-mark"] img, .forest-shortcut-lettering img');
  if(lettering){
    lettering.parentElement.classList.add('shortcut-lettering');
    lettering.parentElement.style.setProperty('--lettering-mask',`url("${lettering.src}")`);
  }
  let pendingFrame=0, pointerX, pointerY;
  function paint() {
    pendingFrame=0;
    const rect=card.getBoundingClientRect();
    const x=Math.max(-1,Math.min(1,2*(pointerX-rect.left)/rect.width-1));
    const y=Math.max(-1,Math.min(1,2*(pointerY-rect.top)/rect.height-1));
    const radius=Math.max(1,Math.hypot(x,y));
    surface.style.setProperty('--light-x',`${50+50*x}%`);
    surface.style.setProperty('--light-y',`${50+50*y}%`);
    surface.style.setProperty('--prism-spectrum-x',`${50+(42*x+18*y)/radius}%`);
    surface.classList.add('tracking-light');
  }
  function track(event) {
    if(event.pointerType==='touch'||!event.isPrimary||document.hidden||!shortcutMotion.matches)return;
    if(event.pointerType==='mouse'&&releaseShortcut!==release){
      releaseShortcut?.();
      releaseShortcut=release;
      if(video){
        if(!video.hasAttribute('src')||video.error)video.src=video.dataset.clip||`assets/shortcut-${clip}.webm`;
        video.play().catch(()=>{}); // The photo stays visible until playback starts.
      }
    }
    pointerX=event.clientX;
    pointerY=event.clientY;
    if(!pendingFrame)pendingFrame=requestAnimationFrame(paint);
  }
  function release() {
    cancelAnimationFrame(pendingFrame);
    pendingFrame=0;
    surface.classList.remove('tracking-light');
    if(releaseShortcut===release)releaseShortcut=null;
    if(video){
      video.classList.remove('is-playing');
      video.pause();
      if(video.readyState)video.currentTime=0;
    }
  }
  card.addEventListener('pointerenter',track);
  card.addEventListener('pointermove',track);
  card.addEventListener('pointerleave',release);
  card.addEventListener('pointercancel',release);
  card.addEventListener('click',release);
}
for(const [name,clip] of [['스포츠','sports'],['인플레이','inplay'],['E스포츠','esports'],['카지노','casino'],['미니게임','minigame']]){
  for(const card of named(name,shortcuts)){
    menu(card,name);
    setupShortcutPrism(card,clip);
  }
}
shortcutMotion.addEventListener('change',()=>releaseShortcut?.());
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseShortcut?.()});
window.addEventListener('pagehide',()=>releaseShortcut?.());
const gallery=first('06 · 카지노 및 슬롯');
for(const name of ['카지노','슬롯'])link(first(name,gallery),routes[labels[name]],name+' 전체보기');
for(const clip of ['casino-evolution','casino-microgaming','slot-pragmatic','slot-microgaming']){
  const layer=first('IMAGE · '+clip,gallery);
  if(!layer || !useWogClips)continue;
  const mark=first('IMAGE · '+clip+'-mark',gallery);
  if(mark){
    const logo=new Image();
    logo.className='gallery-logo';
    logo.alt=nameOf(layer.parentElement);
    logo.onload=()=>mark.prepend(logo);
    logo.src=`assets/gallery-logo-${clip.split('-')[1]}.png`;
  }
  const video=document.createElement('video');
  video.className='absolute inset-0 size-full object-cover pointer-events-none';
  video.setAttribute('aria-hidden','true');
  video.defaultMuted=video.muted=true;
  video.autoplay=video.loop=video.playsInline=true;
  // Keep Chromium painting the photo underneath while the first video frame arrives.
  video.style.opacity='.999';
  // The casino footage has no branding. Keep it separate from the slot artwork.
  const footage=clip==='casino-microgaming'?'casino-pragmatic':clip;
  video.src=`assets/gallery-${footage}.webm`;
  video.addEventListener('error',()=>video.remove());
  layer.append(video);
  // Start below the fold as well, without waiting for a hover or scroll.
  video.play().catch(()=>video.remove());
}
for(const box of ['03 · 실시간 스포츠','04 · 마감임박','05 · 인기게임']){
 const panel=first(box);
 const more=all('p',panel).find(p=>words(p).includes('전체보기'));if(more)link(more.parentElement,routes.domestic,'스포츠 전체보기');
 for(const card of all('[data-name*=" vs "]',panel)){
   for(const el of [...card.children].filter(e=>/ · [\d.]+$/.test(nameOf(e)))){
     const [label,price]=nameOf(el).split(' · ');bindOdds(el,()=>({match:nameOf(card),label,odd:Number(price),key:ticketNodeId(el),group:ticketNodeId(card)+'|'+el.offsetTop}));
   }
   for(const el of [...card.children].filter(e=>/›$/.test(nameOf(e))))control(el,()=>message(nameOf(card),paragraphs(card).join(' · ')),'경기 상세');
 }
}
syncSlip();

