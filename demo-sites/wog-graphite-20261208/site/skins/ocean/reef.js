/* Ocean Paradise | Transparent Cycles renders of three deforming reef fish.
   Six 240×468 frames per row, with yellow tang / clownfish / blue tang stacked. */
(() => {
  'use strict';
  const school = new Image();
  const source = new URL('reef/shoal.webp', document.currentScript.src);
  const tau = Math.PI * 2;
  const min = Math.min, max = Math.max, sin = Math.sin, cos = Math.cos;
  const clamp = (x, lo, hi) => min(hi, max(lo, x));

  // An offset, size and depth for every fish. Formation rather than repeated pairs.
  const tangs = [[0,0,1],[.84,-.69,.74],[1.22,.67,.88],[1.85,-.13,.63],[2.57,.53,.78]];
  const trio = [[0,0,1],[.92,.66,.79],[1.43,-.56,.67]];
  const couple = [[0,0,1],[1.14,.51,.73]];
  // Species, direction, initial position, size, speed, opacity, companions.
  const schools = [
    [2,-1,.59,.14,56,44,.66,tangs],
    [0,1,.865,.56,56,48,.78,tangs],
    [1,1,.31,.40,64,32,.79,trio],
    [2,-1,.115,.62,90,61,.92,trio],
    [0,1,.161,.22,104,67,.96,trio],
    [1,-1,.887,.81,136,57,.97,couple]
  ];
  // In the shallow strips the large residents hover at the reef's edges.
  // Keep the central 53% free of silhouettes even on small screens.
  const residents = [
    [0,1,.045,.34,52,.86],[0,1,.087,.234,67,.91],[2,-1,.17,.74,80,.94],
    [2,-1,.913,.24,64,.91],[1,-1,.949,.685,84,.97],
    [1,1,.087,.637,111,1],[0,-1,.857,.468,118,1]
  ];
  // Both render paths follow the same routes and species order.
  window.OceanSchools = {schools,residents};
  window.OceanReef = function OceanReef(canvas, options = {}) {
    const hero = options.kind === 'hero';
    const nook = options.kind === 'nook', current = options.kind === 'current';
    const anemone = options.kind === 'anemone';
    const local = hero || nook || current || anemone;
    const ctx = canvas.getContext('2d');
    if (!ctx) return () => {};
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let w=0, h=0, scale=1, t=0, last=0, next=0, raf=0, visible=false, closed=false;
    let mx=-1e4, my=-1e4;
    const avoidance = [];
    function point(e) {
      const b = canvas.getBoundingClientRect();
      mx = (e.clientX-b.left)*w/b.width;
      my = (e.clientY-b.top)*h/b.height;
    }
    function out() { mx=my=-1e4; }

    function drawFish(type, direction, x, y, width, alpha, pitch, phase) {
      if (x<-.55*width || x>w+.55*width || y<-.35*width || y>h+.35*width) return;
      const frame = Math.floor(phase*24) % 24;
      const height = width*.65;
      ctx.globalAlpha = alpha;
      ctx.setTransform(-direction*cos(pitch),-sin(pitch),-direction*sin(pitch),cos(pitch),x,y);
      ctx.drawImage(school,(frame%6)*240,Math.floor(frame/6)*468+type*156,
        240,156,-width*.5,-height*.5,width,height);
    }
    // Narrow leaves bend at their tips while their bases stay rooted.
    function seaGrass(side) {
      ctx.save();
      ctx.translate(side ? w : 0,h);
      ctx.scale((side ? -1 : 1)*h/150,h/150);
      for (let i=0; i<23; i++) {
        const x=i*1.7, v=i*2.44, lean=sin(v)*12;
        const length=(40+29*cos(v*.7))*(1.1-i*.026);
        const tide=7*sin(t*1.29+side*2+i*.08)+2*cos(2.7*t+v);
        ctx.beginPath();
        ctx.moveTo(x,1);
        ctx.bezierCurveTo(x-6,-length*.35,x+lean+tide*.4,-length*.7,x+lean+tide,-length);
        ctx.bezierCurveTo(x+lean+tide*.38+5,-length*.68,x+1,-length*.5,x+5,1);
        ctx.fillStyle=['#39b693','#02748c','#68d67b','#08779d','#4cdbbb'][i%5];
        ctx.globalAlpha=.58+(i%4)*.08;
        ctx.fill();
      }
      ctx.restore();
    }
    function paint(dt) {
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,w,h);
      if (anemone) {
        seaGrass(false);
        seaGrass(true);
        const size = h*.35;
        drawFish(1,1,w*(.2+.074*sin(t*.94)),h*(.31+.105*cos(t*.85)),size,1,.125*sin(t*.82),t*1.17);
        drawFish(2,-1,w*(.808+.085*cos(t*.74)),h*(.25+.08*sin(t*.91)),size*.86,.9,.05*cos(t),t*.91);
        return;
      }
      if (nook) {
        // Hover around the living coral, staying clear of the logo and headings.
        const pulse = .8*t;
        drawFish(0,-1,w*(.79+.085*sin(pulse*.6)),h*(.36+.092*sin(pulse)),h*.55,.96,-.09*cos(pulse),t*1.03);
        drawFish(1,1,w*(.35+.11*sin(pulse*.7)),h*(.61+.087*cos(pulse)),h*.95,1,.08*cos(pulse*.82),t*1.15);
        return;
      }
      if (current) {
        for(let j=0;j<2;j++) {
          const x = ((.27+.52*j+t*(.046+.014*j))%1)*1.22-.11;
          for(let i=0;i<4;i++) {
            const a = .9*t+j*3+i*1.8, dx = x*w-i*h*.88;
            drawFish(j?0:2,1,dx,h*(.5+.21*sin(a)),h*(.98-i*.097),.89,.12*cos(a),t*(1+i*.071)+j*.43+i*.172);
          }
        }
        return;
      }
      if (hero) {
        for (const [i, [kind,dir,u,v,L,alpha]] of residents.entries()) {
          const a = .93*t+i*4.31;
          const x = w*u+scale*(12*sin(.66*a)+3*sin(1.51*a));
          const y = h*v+scale*(6*sin(a)+4*sin(.58*a));
          drawFish(kind,dir,x,y,scale*L,alpha,.105*cos(a)-.043,t*(1.18+.04*i)+i*.271);
        }
        return;
      }
      let index=0;
      for (const [j,[kind,dir,u,v,L,speed,alpha,shoal]] of schools.entries()) {
        const size = L*scale;
        const span = w+size*(2+shoal[shoal.length-1][0]);
        const travel = speed*scale*t;
        const a = .48*t+4.7*j;
        const front = dir>0 ? (w*u+size+travel)%span-size :
          w+size-((1-u)*w+size+travel)%span;
        for (const [i,[trail,dip,r]] of shoal.entries()) {
          const id=index++;
          const phase=.86*t+id*2.43;
          let x=front-dir*size*(trail+.088*sin(phase));
          let y=h*v+size*(dip+.39*sin(a-.29*i)+.124*sin(phase));
          const body=size*r;
          const dx=x-mx, dy=y-my, radius=body+scale*90;
          const pressure=max(0,1-(dx*dx+dy*dy)/(radius*radius));
          const s=avoidance[id] || (avoidance[id]={x:0,y:0});
          const approach=1-Math.exp(-dt*(pressure?7:2.7));
          const drift=pressure*pressure*radius;
          s.x+=(drift*dir*.61-s.x)*approach;
          s.y+=(drift*(dy>=0 ? .74 : -.74)-s.y)*approach;
          const pitch=clamp(.18*cos(a-.29*i)+.089*cos(phase)+s.y/radius*.55,-.48,.48);
          drawFish(kind,dir,x+s.x,y+s.y,body,alpha,pitch,
            t*(1.12+.42*(1-r)+.06*(id%3))+id*.283+.002*Math.abs(s.x));
        }
      }
    }
    function tick(now) {
      raf=0;
      if (closed || !visible || document.hidden || motion.matches) return;
      if (now+.5>=next) {
        const dt=min((now-last)*.001,.06);
        t+=dt;
        last=now;
        next=now-next>1000/30 ? now+1000/30 : next+1000/30;
        paint(dt);
      }
      raf=requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(raf);
      raf=0;
      if (closed || !visible || document.hidden || !w || !h || !school.naturalWidth) return;
      paint(0);
      if (!motion.matches) {
        last=performance.now();
        next=last+1000/30;
        raf=requestAnimationFrame(tick);
      }
    }
    function resize() {
      const b=canvas.getBoundingClientRect();
      if (!b.width || !b.height) return;
      const d=min(window.devicePixelRatio || 1, hero?2:1.35,2400/b.width);
      w=canvas.width=Math.round(b.width*d);
      h=canvas.height=Math.round(b.height*d);
      scale=hero?min(w/1226,h/224):clamp(w/1780,.58*d,1.25*d);
      sync();
    }
    const sizeWatch=new ResizeObserver(resize);
    const viewWatch=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      sync();
    });
    if (!local) {
      window.addEventListener('pointermove',point,{passive:true});
      window.addEventListener('blur',out);
      document.documentElement.addEventListener('pointerleave',out);
    }
    sizeWatch.observe(canvas);
    viewWatch.observe(canvas);
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
    school.addEventListener('load',sync);
    if (!school.src) school.src=source.href;
    return () => {
      closed=true;
      sizeWatch.disconnect();
      viewWatch.disconnect();
      cancelAnimationFrame(raf);
      school.removeEventListener('load',sync);
      document.removeEventListener('visibilitychange',sync);
      motion.removeEventListener('change',sync);
      window.removeEventListener('pointermove',point);
      window.removeEventListener('blur',out);
      document.documentElement.removeEventListener('pointerleave',out);
      ctx.setTransform(1,0,0,1,0,0);
      ctx.clearRect(0,0,w,h);
    };
  };
})();

