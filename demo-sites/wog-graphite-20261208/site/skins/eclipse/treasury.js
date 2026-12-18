(()=>{
  'use strict';
  const hero=document.querySelector('.e-hero')||document.body;
  const header=first('app-header');
  const pageId=document.body.dataset.page;
  const node=(type,style,parent)=>{
    const el=document.createElement(type);
    el.className=style;
    el.setAttribute('aria-hidden','true');
    parent.append(el);
    return el;
  };
  // The compass is independent of the links, so dropdowns can open across its wings.
  const crown=node('div','lx-crown',hero===document.body?header:hero);
  crown.innerHTML=`<svg viewBox="-220 -38 440 113" fill="none">
    <defs>
      <linearGradient id="lxMetal" x1="0" y1="0" x2=".2" y2="1">
        <stop stop-color="#fff9b2"/><stop offset=".16" stop-color="#b45504"/><stop offset=".32" stop-color="#ffdf8f"/><stop offset=".44" stop-color="#fffbd2"/><stop offset=".55" stop-color="#8d4205"/><stop offset=".67" stop-color="#ffab26"/><stop offset=".75" stop-color="#ffefbf"/><stop offset="1" stop-color="#ad5b06"/>
      </linearGradient>
      <radialGradient id="lxSea"><stop stop-color="#10eeff"/><stop offset=".52" stop-color="#00424a"/><stop offset=".85" stop-color="#002822"/><stop offset="1" stop-color="#029899"/></radialGradient>
      <g id="lxFeather" stroke="url(#lxMetal)" stroke-linecap="round" stroke-linejoin="round">
        <path d="M16 10C51-26 109-3 144 1C91-4 77 10 61 18Q28 34 16 10Z" fill="#230e00" stroke-width="2.3"/>
        <path d="M27 14C56-15 90 4 126 2Q78 3 68 13Q44 32 27 14Z" fill="url(#lxMetal)"/>
        <path d="M18 15C59 33 80-22 112 6C130 22 160 9 207-1C160 10 125 12 113 1M40 8C67-6 83 24 66 30C54 35 54 19 62 20" stroke-width="3"/>
        <path d="M31 20Q49 48 80 32Q46 42 50 18M72 10Q104-7 154 29Q149 9 110 8M138 14Q163 24 190 1" fill="url(#lxMetal)"/>
        <path d="M31 2Q83-18 116 0T208 0M35 17Q59 11 66 5M67 8Q94-4 147 21" stroke="#fff2ac" stroke-width="1.4"/>
        <path d="M2 13L29-9 25 7 56-1 37 16 49 29 25 23 31 51Z" fill="url(#lxMetal)"/>
      </g>
      <g id="lxRay">
        <path d="M0 -34L5 -6 0 0 -5 -6Z" fill="#a54300" stroke="#ffdc74" stroke-width="1"/>
        <path d="M0 -34L0 0 -5 -6Z" fill="#fff4ad"/>
        <path d="M0 -32L2 -8 0 -2Z" fill="#f69a0a"/>
      </g>
    </defs>
    <use href="#lxFeather"/><use href="#lxFeather" transform="scale(-1,1)"/>
    <g transform="translate(0 8)">
      <path d="M-11 27L0 65 11 27" fill="url(#lxMetal)"/>
      <circle r="35" fill="#231003" stroke="url(#lxMetal)" stroke-width="5"/>
      <circle r="31" fill="url(#lxSea)" stroke="#dda74f" stroke-width="2"/>
      <circle r="27" stroke="#fece69" stroke-width="4" stroke-dasharray="1 2.53"/>
      <circle r="23.5" stroke="#ffc04f"/>
      <g class="lx-needle">${Array.from({length:8},(_,i)=>`<use href="#lxRay" transform="rotate(${45*i}) scale(${i%2?.72:1})"/>`).join('')}</g>
      <circle r="6" fill="url(#lxSea)" stroke="#fff4a1" stroke-width="2"/>
    </g>
  </svg>`;
  const flare=parent=>node('i','lx-glint',parent);
  flare(crown);
  const title=hero.querySelector('h1');
  if(hero.matches('.e-lobby')||pageId==='home'){
    const sparks=node('div','lx-corona',title.parentElement);
    flare(sparks);
    flare(sparks);
    title.after(sparks);
  }
  if(hero.matches('.e-lobby')){
    const figure=node('img','lx-figure',hero);
    figure.alt='';
    figure.src=pageId==='casino'?'skins/eclipse/celestine.png':'skins/eclipse/stormking.png';
    hero.querySelector('.e-system').after(figure);
  }
  // Keep the original click/keyboard target. Only the scene is clipped, not the gilded rim.
  const tones=['#09faff','#ff2859','#bf73ff','#ffbf41','#57eeff','#64ff99'];
  const watch=new IntersectionObserver(entries=>{
    for(const entry of entries)entry.target.classList.toggle('lx-lit',entry.isIntersecting);
  },{rootMargin:'80px'});
  document.querySelectorAll('.e-art').forEach((card,index)=>{
    const signet=card.querySelector('.lx-signet');
    if(signet){
      signet.style.setProperty('--stamp','url("'+signet.firstElementChild.src+'")');
      // The shared local preview supplies the actual logo and the close controls.
      card.addEventListener('click',()=>{
        const logo=document.querySelector('.wog-dialog[open]>img');
        if(!logo)return;
        const art=card.querySelector('.lx-window img');
        const enlarged=document.createElement('div');
        enlarged.className='lx-expanded';
        enlarged.style.setProperty('--jewel',card.style.getPropertyValue('--jewel'));
        enlarged.style.setProperty('--facets',card.style.getPropertyValue('--facets'));
        const scene=node('div','lx-window',enlarged);
        scene.style.backgroundImage='url("'+art.src+'")';
        scene.style.backgroundSize=art.style.width+' '+art.style.height;
        scene.style.backgroundPosition=Math.abs(parseFloat(art.style.left))+'% '+Math.abs(parseFloat(art.style.top))+'%';
        logo.replaceWith(enlarged);
        enlarged.append(logo);
        const edge=node('div','lx-rim',enlarged);
        flare(edge);
        flare(edge);
      });
    }
    const paint=card.querySelector('.e-paint');
    if(paint){
      const windowLayer=node('div','lx-window',card);
      windowLayer.append(paint);
      card.style.setProperty('--jewel',tones[index%tones.length]);
    }
    const rim=node('div','lx-rim',card);
    for(let j=0;j<3;j++)flare(rim);
    card.style.setProperty('--beat',`${(index%11)*-0.83}s`);
    watch.observe(card);
  });
  // The crest follows the banner inside the center column.
  if(hero!==document.body)new IntersectionObserver(([entry])=>{
    header.classList.toggle('lx-fold',!entry.isIntersecting);
  },{rootMargin:'-110px 0px 0px'}).observe(hero);

  // One shared, transparent surface for the card under the pointer.
  // Bright points follow a rounded rectangle. The sparks tumble away in perspective.
  if(!document.querySelector('.e-art,.a-arena'))return;
  const film=node('canvas','lx-fire',document.body);
  const pen=film.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let lit=null,frame,begin;
  const stop=()=>{
    cancelAnimationFrame(frame);
    film.hidden=true;
    lit=null;
  };
  stop();
  const sparks=Array.from({length:42},(_,i)=>({
    x:i%2,offset:(i*.618)%1,v:0.48+(i*13%15)/25,y:(i*17%43)/43,
    angle:i*2.41,z:(i%9)*.16
  }));
  function ignite(card){
    if(lit===card||reduced.matches||hero.dataset.paused==='true')return;
    stop();
    lit=card;
    const ratio=Math.min(devicePixelRatio,2);
    const w=card.offsetWidth,h=card.offsetHeight,margin=52;
    const gem=getComputedStyle(card).getPropertyValue('--jewel').trim()||'#4fddff';
    film.width=(w+2*margin)*ratio;
    film.height=(h+2*margin)*ratio;
    film.style.width=w+2*margin+'px';
    film.style.height=h+2*margin+'px';
    pen.scale(ratio,ratio);
    pen.translate(margin,margin);
    begin=performance.now();
    const point=angle=>Math.sign(angle)*Math.pow(Math.abs(angle),.32);
    const draw=now=>{
      if(!lit||document.hidden||hero.dataset.paused==='true'||reduced.matches||document.querySelector('dialog[open]'))return stop();
      const t=(now-begin)*.001,box=card.getBoundingClientRect();
      film.style.transform='translate3d('+(box.x-margin)+'px,'+(box.y-margin)+'px,0)';
      film.hidden=false;
      pen.clearRect(-margin,-margin,w+2*margin,h+2*margin);
      pen.globalCompositeOperation='lighter';
      for(let i=0;i<2;i++){
        const progress=t*1.57+Math.PI*i;
        pen.shadowColor=i?gem:'#ff9c09';
        pen.shadowBlur=7;
        for(let j=0;j<29;j++){
          const a=progress-j*.023;
          const x=w*(.5+.512*point(Math.cos(a))),y=h*(.5+.52*point(Math.sin(a)));
          if(j){
            pen.lineWidth=(1-j/30)*2;
            pen.strokeStyle=i?gem:'#fff2ae';
            pen.globalAlpha=(1-j/30)**2;
            pen.lineTo(x,y);
            pen.stroke();
          }else{
            pen.globalAlpha=1;pen.fillStyle='#fffee4';
            pen.beginPath();pen.arc(x,y,3,0,Math.PI*2);pen.fill();
            pen.fillRect(x-14,y-.5,28,1);pen.fillRect(x-.6,y-9,1.2,18);
          }
          pen.beginPath();pen.moveTo(x,y);
        }
      }
      pen.shadowBlur=0;
      for(const p of sparks){
        const age=(t*p.v+p.offset)%1,phi=t*3.1+p.angle;
        const zoom=1/(1.55-age*p.z*.58);
        const x=p.x*w+(p.x?1:-1)*(Math.sin(phi)*13+age*25)*zoom;
        const y=p.y*h+30-66*age;
        const r=(1.5+3*p.z)*zoom;
        pen.globalAlpha=Math.sin(Math.PI*age);
        pen.save();pen.translate(x,y);pen.rotate(phi*.58);
        pen.scale(Math.abs(Math.cos(phi))*r+.2,r*1.55);
        pen.fillStyle=p.y<.5?gem:'#ffb02f';
        pen.beginPath();pen.moveTo(0,-1);pen.lineTo(1,0);pen.lineTo(0,1);pen.lineTo(-1,0);pen.fill();
        pen.fillStyle='#fffad4';
        pen.beginPath();pen.moveTo(0,-1);pen.lineTo(-1,0);pen.lineTo(0,.7);pen.fill();
        pen.restore();
      }
      frame=requestAnimationFrame(draw);
    };
    draw(begin);
  }
  document.addEventListener('pointerover',event=>{
    const card=event.target.closest('.e-art,.a-arena');
    if(card===lit)return;
    if(card&&event.pointerType!=='touch')ignite(card);
    else stop();
  },{passive:true});
  document.addEventListener('focusin',event=>{
    const card=event.target.closest('.e-art,.a-arena');
    if(card&&event.target.matches(':focus-visible'))ignite(card);
    else stop();
  });
  window.addEventListener('scroll',stop,{passive:true,capture:true});
  window.addEventListener('resize',stop);
  document.documentElement.addEventListener('pointerleave',stop);
})();
