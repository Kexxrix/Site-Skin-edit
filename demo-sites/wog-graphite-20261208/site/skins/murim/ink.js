/* Paint only into the existing scenic layers. Controls, timing and navigation stay with app.js. */
(() => {
  if(document.referrer.startsWith(new URL('skins/murim/',document.baseURI).href)&&document.referrer!==location.href){
    document.body.classList.add('murim-enter');
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Display width and height, then the source rectangle in the 1983 × 793 atlas.
  const inlays={
    domestic:   [35,33,  45, 38,333,314],
    overseas:   [32,33, 409,  5,368,379],
    esports:    [45,31, 794, 60,390,269],
    inplay:     [35,33,1205, 21,364,343],
    casino:     [37,33,1602, 35,365,326],
    slot:       [32,33,  19,399,362,374],
    minigame:   [38,33, 406,447,353,308],
    virtual:    [39,33, 762,413,413,348],
    bbs:        [36,33,1202,412,372,340],
    scoreboard: [36,33,1597,423,371,340]
  };
  // Use the shared decorative layer for two mirrored strokes, leaving anchors and badges alone.
  const cloud=document.createElement('template');
  cloud.innerHTML=`<svg viewBox="0 0 60 62" fill="none" stroke="currentColor" stroke-linecap="round" focusable="false">
    <path d="M60 4C48 4 40 12 39 23C38 28 35 30 31 30H15C8 30 8 24 13 24H20C24 24 24 28 21 28H18"/>
    <path d="M48 33H25C20 33 20 36 16 36H5M37 27H31C25 27 25 21 29 21C33 21 33 24 31 24"/>
    <path fill="currentColor" stroke="none" d="M8 18L9 21L12 22L9 23L8 26L7 23L4 22L7 21Z"/>
  </svg>`;
  for(const menu of document.querySelectorAll('.nav-motion')){
    const icon=inlays[headerIcons[menu.querySelector('.nav-title').dataset.label]];
    if(!icon)continue;
    const [width,height,x,y,w,h]=icon;
    menu.style.setProperty('--inlay-width',width+'px');
    menu.style.setProperty('--inlay-height',height+'px');
    menu.style.setProperty('--atlas-x',-x*width/w+'px');
    menu.style.setProperty('--atlas-y',-y*height/h+'px');
    menu.style.setProperty('--atlas-width',1983*width/w+'px');
    menu.style.setProperty('--atlas-height',793*height/h+'px');
    const inlay=document.createElement('span'),art=new Image();
    inlay.className='murim-inlay';
    art.alt='';art.crossOrigin='anonymous';art.src='skins/murim/murim-menu.png';
    inlay.append(art);
    menu.querySelector('.nav-sparks').replaceChildren(cloud.content.cloneNode(true),cloud.content.cloneNode(true),inlay);
  }

  // Each painting keeps its own time, including when a scroll rail leaves the viewport.
  function animate(surface, draw){
    let clock=0,last=0,frame=0,shown=false;
    function tick(now){
      frame=requestAnimationFrame(tick);
      if(now-last<40)return;
      clock+=Math.min(70,now-last)*.001;
      last=now;
      draw(clock);
    }
    function refresh(){
      cancelAnimationFrame(frame);
      if(shown&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick);
    }
    new IntersectionObserver(([entry])=>{shown=entry.isIntersecting;refresh()}).observe(surface);
    document.addEventListener('visibilitychange',refresh);
    reduced.addEventListener('change',refresh);
  }
  function layer(host,name,w,h){
    const el=document.createElement('canvas');
    el.className=name;
    el.setAttribute('aria-hidden','true');
    el.width=w;el.height=h;
    host.append(el);
    return el.getContext('2d');
  }

  // Paint behind the navigation, in the gap between the seal and the first menu.
  const lintel=document.querySelector('[data-name=gnbBgGradient]');
  if(lintel){
    const header=lintel.closest('[data-name=app-header]');
    const w=lintel.clientWidth,h=lintel.clientHeight;
    const ctx=layer(lintel,'murim-breeze',2*w,2*h);
    ctx.scale(2,2);
    const wing=new Path2D('M0 0 Q4 -10 15 -10 Q15 -3 10 0 C13 3 9 9 6 8 Q3 8 0 1Z');
    const veins=new Path2D('M0 0 Q7 -3 14 -9 M0 0 Q7 -1 12 -4 M0 0 L10 0 M0 1 Q7 1 9 6 M0 1 L6 7');
    const enamel=ctx.createLinearGradient(0,3,12,-7);
    enamel.addColorStop(0,'#448d82');
    enamel.addColorStop(.42,'#a4d6bb');
    enamel.addColorStop(.55,'#d78d3e');
    enamel.addColorStop(1,'#fff2ab');
    function glow(x,y,rx,ry,color){
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const light=ctx.createRadialGradient(0,0,0,0,0,1);
      light.addColorStop(0,color);light.addColorStop(1,'transparent');
      ctx.fillStyle=light;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    let target=-1,halo=0,lightX=0;
    header.addEventListener('pointermove',event=>{
      if(reduced.matches||event.pointerType==='touch')return;
      const rect=lintel.getBoundingClientRect();
      target=event.clientY<rect.bottom?event.clientX-rect.left:-1;
      if(halo<.02)lightX=target;
    },{passive:true});
    header.addEventListener('pointerleave',()=>{target=-1});

    animate(ctx.canvas,t=>{
      ctx.clearRect(0,0,w,h);
      // A subdued reflection follows the pointer through the jade lacquer.
      halo+=((target<0?0:1)-halo)*.18;
      if(target>=0)lightX+=(target-lightX)*.26;
      if(halo>.01){
        ctx.globalAlpha=halo;
        glow(lightX,h,145,64,'#ffe6a544');
      }
      ctx.globalAlpha=1;
      glow(820+370*Math.sin(t*.27),h+12,310,55,'#61c6ad3b');
      // Loose gold leaf and pale petals drift away from the flowering branch.
      for(let i=0;i<49;i++){
        const petal=i<7,phase=i*2.4;
        const u=(i*.618+t*(.088+.01*(i%6)))%1;
        const x=petal?1280+i*93-u*135+15*Math.sin(phase+t):202+(i*173%1610)+u*74;
        const y=petal?u*h:h*(1-u);
        const edge=Math.min(1,Math.abs(y-h/2)/21);
        ctx.globalAlpha=Math.sin(u*Math.PI)*(.18+.61*edge)*(.7+.3*Math.cos(phase+t*2.2));
        ctx.fillStyle=petal?'#ffebc9':'#ffda86';
        ctx.beginPath();
        const radius=petal ? .48+Math.abs(Math.sin(t+phase))*1.38 : .72;
        ctx.ellipse(x,y,petal?3.9:1.35,radius,phase+t*1.3,0,Math.PI*2);
        ctx.fill();
      }
      ctx.globalAlpha=1;
      const x=280+43*Math.sin(t*.64)+9*Math.sin(t*1.52);
      const y=31+8*Math.cos(t*1.24)+3.5*Math.sin(t*2.58);
      const beat=.5+.5*Math.sin(t*11+1.4*Math.sin(t*1.6));
      const spread=1-(1-beat)*(.51+.26*Math.cos(t*1.6));
      glow(x,y,33,28,'#ffc97446');
      ctx.save();ctx.translate(x,y);ctx.rotate(.73*Math.cos(t*.64)+.21*Math.sin(t*1.55));
      for(const side of [-1,1]){
        ctx.save();
        ctx.scale(side*spread,.93);
        ctx.fillStyle=enamel;ctx.fill(wing);
        ctx.strokeStyle='#fff1b5';ctx.lineWidth=.85;ctx.stroke(wing);
        ctx.strokeStyle='#6a3b16ba';ctx.lineWidth=.58;ctx.stroke(veins);
        ctx.fillStyle='#21534c';ctx.beginPath();ctx.arc(7.8,4,1.24,0,Math.PI*2);ctx.fill();
        ctx.restore();
      }
      ctx.strokeStyle='#fce7a1';ctx.lineWidth=.65;
      ctx.beginPath();ctx.moveTo(-4,-7);ctx.quadraticCurveTo(0,-5,0,-2);
      ctx.quadraticCurveTo(0,-5,4,-7);ctx.stroke();
      ctx.fillStyle='#ffdf83';ctx.beginPath();ctx.ellipse(0,1,1,5,0,0,Math.PI*2);ctx.fill();
      ctx.restore();
    });
  }

  // A single flight across the open sky in the lacquer painting, clear of the labels.
  const sky=document.querySelector('[data-name="02 · 컨텐츠 바로가기"] [data-name="패널 헤더 면"], [data-name="종목 필터"], [data-name=sportBar], [data-name="페이지 제목"]');
  if(sky){
    const compact=sky.dataset.name==='sportBar';
    const paper=sky.dataset.name==='페이지 제목';
    const start=compact?457:sky.dataset.name==='종목 필터'?480:314;
    const end=paper?90:10;
    const width=sky.clientWidth-start-end,height=sky.clientHeight;
    const pen=layer(sky,'murim-flight',width*2,height*2);
    pen.canvas.style.left=start+'px';
    pen.canvas.style.width=width+'px';
    pen.scale(2,2);
    const unit=compact ? .64 : Math.min(1.28,height/46);
    const flock=compact?[[0,0,1],[-48,14,.72]]:[[0,0,1],[-52,-7,.76],[-89,9,.61]];
    animate(pen.canvas,t=>{
      pen.clearRect(0,0,width,height);
      const span=width+150*unit;
      const lead=(span*.46+t*(compact?15:36))%(span*1.12)-25*unit;
      for(const [dx,dy,size] of flock){
        const x=lead+dx*unit;
        if(x<0||x>width)continue;
        const beat=t*(3.25+size*.51)+dx;
        const glide=.5+.5*Math.cos(t*.93+dy);
        const lift=.36+(.36+.52*glide)*Math.sin(beat);
        pen.save();
        pen.globalAlpha=.88*size*Math.min(1,x/(width*.11),(width-x)/(width*.11));
        pen.translate(x,height*.5+unit*(dy+2*Math.sin(t*.78+dx*.02)+.72*lift));
        pen.scale(unit*size,unit*size);
        // The far wing leads the nearer one. The wrist and trailing feathers lag the stroke.
        function wing(far){
          const tip=-11*lift+(far?-3:2),elbow=-3-4*lift;
          pen.fillStyle=paper?(far?'#ac8150':'#2b5954'):(far?'#d6b275':'#fff1c9');
          pen.beginPath();pen.moveTo(3,0);
          pen.quadraticCurveTo(1,elbow,-3,elbow);
          pen.quadraticCurveTo(-8,elbow+Math.cos(beat)*2,far?-9:-15,tip);
          pen.quadraticCurveTo(-11,tip*.53,-9,elbow*.5);
          pen.lineTo(-11,elbow*.4);pen.lineTo(-5,1);
          pen.fill();
        }
        wing(true);
        pen.fillStyle=paper?'#143831':'#ffe1a0';
        pen.beginPath();pen.moveTo(-20,2);pen.lineTo(-5,0);
        pen.quadraticCurveTo(-1,-3,5,-.7);pen.lineTo(13,-2.2);
        pen.lineTo(19,-1.5);pen.lineTo(4,.9);
        pen.quadraticCurveTo(0,3,-6,1);pen.fill();
        wing(false);
        pen.fillStyle='#ed8258';pen.beginPath();pen.arc(12.7,-2,.94,0,Math.PI*2);pen.fill();
        pen.restore();
      }
    });
  }

  const view = document.querySelector('[data-name="IMAGE · event-bg"], [data-name^="원본 영상 포스터"]');
  if (!view) return;

  const w=view.clientWidth,h=view.clientHeight;
  const brush=layer(view,'murim-wind',w,h);
  const carousel=document.querySelector('[data-name^="이벤트 캐러셀"]');
  // Keep the mist behind the posters. Only a few blossoms pass in front of the artwork.
  const fall=carousel?layer(carousel,'murim-blossoms',w,180):brush;
  const petals=Array.from({length:carousel?18:29},()=>[Math.random(),Math.random(),Math.random(),Math.random()*6.28]);
  // Trace only the white water in the two original 1226 × 224 views.
  const falls=carousel?[]:document.body.dataset.page==='slots'
    ? [[1099,48,17,71],[1147,56,43,104],[1169,61,22,65],[1190,61,12,68],[1038,138,19,72],[1067,150,16,44]]
    : [[1070,147,19,67]];
  let mouseX=-1, mouseY=0;
  const scene=view.parentElement;
  scene.addEventListener('pointermove',e=>{
    if(reduced.matches||e.pointerType==='touch')return;
    const rect=view.getBoundingClientRect();
    mouseX=e.clientX-rect.left;
    mouseY=e.clientY-rect.top;
  },{passive:true});
  scene.addEventListener('pointerleave',()=>{mouseX=-1});

  animate(view,clock=>{
    brush.clearRect(0,0,w,h);
    if(carousel)fall.clearRect(0,0,w,fall.canvas.height);
    for(const [startX,startY,drift,drop] of falls){
      brush.save();
      brush.lineCap='round';
      for(let i=0;i<14;i++){
        const u=(clock*(.68+i%3*.13)+i*.618+startX*.13)%1;
        const v=Math.min(1,u+.16), x=startX+Math.sin(i*7.3)*7;
        brush.lineWidth=.65+i%4*.53;
        brush.strokeStyle=i%3?'#fffef1':'#8bbdba';
        brush.globalAlpha=.35*Math.sin(u*Math.PI);
        brush.beginPath();
        brush.moveTo(x-drift*u,startY+drop*u*u);
        brush.lineTo(x-drift*v,startY+drop*v*v);
        brush.stroke();
      }
      brush.restore();
    }
    // Layers of fog descend the slopes. A passing pointer parts the mist.
    for(let i=0;i<12;i++){
      brush.save();
      brush.translate(((i*353+clock*(9+i%3*5))%(w+590))-295,h*(.51+.29*Math.sin(i*2.28+clock*.24)));
      brush.scale(1,.13+.04*Math.cos(i));
      const mist=brush.createRadialGradient(0,0,0,0,0,238);
      mist.addColorStop(0,'rgba(231,247,223,.27)');
      mist.addColorStop(1,'rgba(255,252,220,0)');
      brush.fillStyle=mist;brush.fillRect(-240,-240,480,480);
      brush.restore();
    }
    if(mouseX>=0){
      brush.save();
      brush.globalCompositeOperation='destination-out';
      const gap=brush.createRadialGradient(mouseX,mouseY,0,mouseX,mouseY,124);
      gap.addColorStop(0,'#000');gap.addColorStop(1,'transparent');
      brush.fillStyle=gap;brush.fillRect(mouseX-124,mouseY-124,248,248);
      brush.restore();
    }
    for(const [a,b,size,phase] of petals){
      const f=(b+clock*(.033+.056*size))%1;
      const x=(a*(w+80)+f*236+30*Math.cos(phase+clock*.86))%(w+80)-40;
      const y=f*(fall.canvas.height+24)-12+10*Math.cos(phase+clock*1.17);
      fall.save();fall.translate(x,y);
      fall.rotate(phase+Math.sin(clock+phase)*1.2);
      fall.scale(.6+size,.25+size*Math.abs(Math.sin(phase+clock*1.6)));
      fall.fillStyle=size>.56?'#ffb9acdd':'#fff1cbcd';
      fall.beginPath();fall.moveTo(-4,0);fall.bezierCurveTo(-2,-3,4,-4,4,0);
      fall.bezierCurveTo(4,2,0,2,-4,0);fall.fill();fall.restore();
    }
  });
})();
