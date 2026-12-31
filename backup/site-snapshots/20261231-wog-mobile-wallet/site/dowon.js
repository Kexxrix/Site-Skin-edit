// 무릉도원 paint layers, adapted to the hybrid page's existing empty areas.
// No controls or layout nodes are replaced.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Only decode the hybrid preview clips while the themed painting is lifted.
  for(const card of document.querySelectorAll('[data-name$=" 바로가기 영상"],.galleries .provider')){
    function preview(){
      const video=card.querySelector('video');
      if(!video)return;
      if(!reduced.matches&&!document.hidden&&card.matches(':hover,:focus-within')){
        video.play().catch(()=>{});
      }else video.pause();
    }
    for(const type of ['pointerenter','pointerleave','focusin','focusout'])card.addEventListener(type,preview);
    document.addEventListener('visibilitychange',preview);
    reduced.addEventListener('change',preview);
    preview();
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
    const scale=Math.min(devicePixelRatio,2);
    const ctx=layer(lintel,'murim-breeze',Math.round(scale*w),Math.round(scale*h));
    ctx.scale(scale,scale);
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
      const x=284+28*Math.sin(t*.64)+8*Math.sin(t*1.52);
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
  const sky=document.querySelector('#inplay .match-heading,.d-toolbar,.fixtures .toolbar,[data-name="페이지 제목"]');
  if(sky){
    const compact=sky.classList.contains('toolbar');
    const start=compact ? 168 : 300;
    const end=sky.dataset.name==='페이지 제목' ? 94 : 214;
    const width=sky.clientWidth-start-end,height=sky.clientHeight;
    // Keep the two toolbar children (heading and view switch) unchanged.
    const pen=layer(sky.querySelector('h1') || sky,'murim-flight',width*2,height*2);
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
          pen.fillStyle=far?'#d6b275':'#fff1c9';
          pen.beginPath();pen.moveTo(3,0);
          pen.quadraticCurveTo(1,elbow,-3,elbow);
          pen.quadraticCurveTo(-8,elbow+Math.cos(beat)*2,far?-9:-15,tip);
          pen.quadraticCurveTo(-11,tip*.53,-9,elbow*.5);
          pen.lineTo(-11,elbow*.4);pen.lineTo(-5,1);
          pen.fill();
        }
        wing(true);
        pen.fillStyle='#ffe1a0';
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

  const view=document.querySelector('.offer-window,.g-lounge-scene');
  if(!view)return;
  const w=view.clientWidth,h=view.clientHeight;
  const brush=layer(view,'murim-wind',w,h);
  const carousel=view.classList.contains('offer-window');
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
      mist.addColorStop(0,carousel?'rgba(231,247,223,.1)':'rgba(231,247,223,.23)');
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
      const y=f*(h+24)-12+10*Math.cos(phase+clock*1.17);
      brush.save();brush.globalAlpha=carousel ? .68 : 1;brush.translate(x,y);
      brush.rotate(phase+Math.sin(clock+phase)*1.2);
      brush.scale(.6+size,.25+size*Math.abs(Math.sin(phase+clock*1.6)));
      brush.fillStyle=size>.56?'#ffb9acdd':'#fff1cbcd';
      brush.beginPath();brush.moveTo(-4,0);brush.bezierCurveTo(-2,-3,4,-4,4,0);
      brush.bezierCurveTo(4,2,0,2,-4,0);brush.fill();brush.restore();
    }
  });
})();
