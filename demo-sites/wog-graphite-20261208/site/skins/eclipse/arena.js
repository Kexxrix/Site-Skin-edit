(()=>{
  'use strict';
  const arena=document.querySelector('.e-scores,.e-panel');
  if(!arena)return;
  const hero=document.querySelector('.e-hero')||document.body;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const animating=()=>!reduced.matches && hero.dataset.paused!=='true';
  const svg=(name,box='0 0 100 100')=>`<svg aria-hidden="true" focusable="false" viewBox="${box}"><use href="#arena-${name}"/></svg>`;
  // The fixture frames and lighter ranking panels share the same engraved corners.
  document.body.insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" focusable="false" style="position:absolute;pointer-events:none;width:0;height:0"><defs>
    <linearGradient id="arena-gold" x1=".05" x2=".85" y2="1">
      <stop stop-color="#fffce1"/><stop offset=".12" stop-color="#ffcf71"/><stop offset=".27" stop-color="#ae5b18"/>
      <stop offset=".4" stop-color="#ffe59c"/><stop offset=".49" stop-color="#fffcea"/><stop offset=".55" stop-color="#db9744"/>
      <stop offset=".69" stop-color="#844315"/><stop offset=".86" stop-color="#fdd26f"/><stop offset="1" stop-color="#fff2ab"/>
    </linearGradient>
    <g id="arena-corner" fill="url(#arena-gold)">
      <path d="M-3 39Q-8 17 6 8 18-8 44-2 22-1 8 11 0 20-3 39M0 15Q-2 5 5 1q9-5 10 2-4-3-8 0-5 4-7 12" stroke="#753b0f" stroke-width=".7"/>
      <path d="M0 58V12L12 0h67L58 3H17L4 16ZM4 6l2-2h1L4 7Z"/>
      <path d="M5 17 17 5h39L36 7l-9 6-5-3-7 5-5 8 3 5-6 9Z"/>
      <path d="M9 43q14-17 13-29l12 4 13-8h14L46 8 33 15l-13-3q-1 15-11 31"/>
      <path d="M4 25C-1 13 25 2 24 11q0 6-4 4c-3-1-1-5 1-3q-1-6-12 6C4 25 9 31 9 31ZM28 6Q43-4 55 2 45 2 43 8q-6-3-15-2ZM5 31Q1 44 5 55l1-14 6-8Q5 36 5 31"/>
      <path d="M19 5Q35-1 43 4M8 11Q-.5 23 2 36" fill="none" stroke="#ffeb9a" stroke-width="1.5"/>
      <path d="m8 9 2-3 3 2-3 3zM67 6l5-2 13 1-13 3zm-62 44 2-5 2 5-2 6z" fill="#ffefab"/>
      <path d="m10 12 4-6 4 2-3 5-6 5-2-3z" fill="currentColor" stroke="#ffdc91" stroke-width=".9"/>
      <path d="m8 12 2-1 2-5v5l7 1-6 1-1 6-1-6-6-1z" fill="white"/>
    </g>
    <g id="arena-pin">
      <path d="M10 10C22-1 40 2 39 8L34 9Q31 2 10 10ZM90 10C78-1 60 2 61 8L66 9Q69 2 90 10ZM22 11Q39 23 43 14L38 12Q37 19 22 11ZM78 11Q61 23 57 14L62 12Q63 19 78 11Z" fill="url(#arena-gold)" stroke="#783816" stroke-width=".55"/>
      <path d="M1 10h25L42 3h16l16 7h25l-29 2L57 19H43l-13-7Z" fill="url(#arena-gold)" stroke="#7a3c0e"/>
      <path d="M24 11h12l8 5 5-6-4-4zm52 0H64l-8 5-5-6 4-4z" fill="#5d3214"/>
      <path d="m50 0 10 10-10 10-10-10z" fill="currentColor" stroke="#ffecd2" stroke-width="1.3"/>
      <path d="m50 3 6 7-6-1-7 1z" fill="#fff" fill-opacity=".8"/><path d="m50 9 6 1-6 7z" fill="#000" fill-opacity=".45"/>
    </g>
  </defs></svg>`);
  const corner=svg('corner','0 0 86 58');
  const frame=`<span class="a-gild" aria-hidden="true">${corner.repeat(4)}${svg('pin','0 0 100 20')}</span>`;
  for(const panel of document.querySelectorAll('.e-ranks>div')){
    panel.insertAdjacentHTML('beforeend',frame.replace('a-gild','a-trim'));
  }
  const cards=document.querySelectorAll('.e-match,[data-name="리그별 경기 목록 · 전체"] [data-name*=" vs "],[data-name="eventCard"]');
  for(const [index,card] of cards.entries()){
    card.classList.add('a-arena');
    card.style.setProperty('--delay',`${-(index*1.39)%6}s`);
    card.insertAdjacentHTML('beforeend',frame);
    if(!card.matches('.e-match'))continue;
    const duel=document.createElement('div');
    duel.className='a-duel';
    card.querySelector('.e-summary').after(duel);
    duel.append(...card.querySelectorAll('.e-team'));
    duel.insertAdjacentHTML('beforeend','<i class="a-versus" aria-hidden="true">VS</i>');
  }

  // Track one illuminated surface. Keep transforms away from absolute-positioned betting controls.
  let focused=null, frameID=0;
  function clear(){
    if(!focused)return;
    cancelAnimationFrame(frameID);
    for(const prop of ['--beam-x','--beam-y','--rise-x','--rise-y'])focused.style.removeProperty(prop);
    focused.classList.remove('a-lit');
    focused=null;
  }
  document.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||!animating()){clear();return}
    const card=event.target.closest('.a-arena');
    if(card!==focused)clear();
    if(!card)return;
    focused=card;
    cancelAnimationFrame(frameID);
    frameID=requestAnimationFrame(()=>{
      const bounds=card.getBoundingClientRect();
      const x=(event.clientX-bounds.left)/bounds.width, y=(event.clientY-bounds.top)/bounds.height;
      card.style.setProperty('--beam-x',`${x*100}%`);
      card.style.setProperty('--beam-y',`${y*100}%`);
      card.style.setProperty('--rise-x',`${(x-.5)*5}deg`);
      card.style.setProperty('--rise-y',`${(.5-y)*5}deg`);
      card.classList.add('a-lit');
    });
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',clear);
  window.addEventListener('scroll',clear,{capture:true,passive:true});
  // The shared handler owns selection. These sparks only play after a successful pick.
  document.addEventListener('click',event=>{
    const button=event.target.closest('.a-arena [data-picked],.e-panel [data-name="marketGroup"] [data-picked]');
    if(!button||!animating())return;
    requestAnimationFrame(()=>{
      if(button.dataset.picked!=='true')return;
      const box=button.getBoundingClientRect();
      const origin=event.detail?[event.clientX,event.clientY]:[box.x+box.width/2,box.y+box.height/2];
      for(let i=0;i<15;i++){
        const dot=document.createElement('i');
        dot.className='a-spark';
        dot.style.left=`${origin[0]}px`;
        dot.style.top=`${origin[1]}px`;
        const angle=i*2.4,r=28+i%5*12;
        document.body.append(dot);
        const sparkle=dot.animate([{opacity:1,transform:'scale(1.2)'},{opacity:0,transform:`translate(${r*Math.sin(angle)}px,${r*Math.cos(angle)}px) rotate(215deg) scale(.15)`}],{duration:460+11*i,easing:'cubic-bezier(.1,.72,.34,1)'});
        sparkle.onfinish=sparkle.oncancel=()=>dot.remove();
      }
    });
  },true);
})();
