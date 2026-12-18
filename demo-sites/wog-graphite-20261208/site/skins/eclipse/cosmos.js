(()=>{
  'use strict';
  const hero = document.querySelector('.e-hero') || document.body;
  if (document.querySelector('.e-cosmos')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const paused = () => hero.dataset.paused === 'true' || (reduced.matches && hero.dataset.paused !== 'false');
  const sky = document.createElement('canvas');
  sky.className = 'e-cosmos';
  sky.setAttribute('aria-hidden', 'true');
  const lights = sky.cloneNode();
  document.body.prepend(sky, lights);
  const gl = sky.getContext('webgl2', {alpha:false, depth:false, antialias:false});
  const ctx = lights.getContext('2d');
  const vertex = `#version 300 es
    out vec2 uv;
    void main() {
      uv = vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position = vec4(uv*2.-1.,0.,1.);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    precision highp sampler3D;
    in vec2 uv;
    out vec4 color;
    uniform sampler3D noise3;
    uniform float t, aspect;
    uniform vec2 eye, phase;

    // Animated 3D density sampled through two different distances in the sky.
    float n(vec3 p) { return texture(noise3,p/64.).r-.5; }
    float clouds(vec3 p) {
      const mat3 shift = mat3(.8,.6,0.,-.48,.64,.6,.36,-.48,.8);
      float f = 0.;
      float a = 1.;
      for(int i=0;i<6;i++){
        f += n(p)*a;
        p = (shift*p)*2.15 + 4.7;
        a *= .56;
      }
      return f;
    }
    float fall(float q) { return exp(-q*q); }
    void main() {
      vec2 s = uv-.5;
      float h = max(.67,aspect);
      vec2 p = vec2(s.x*h,s.y);
      vec3 ray = normalize(vec3(p + eye*.24,1.55));
      vec3 point = ray*5.1 + vec3(2.,t*.048,7.1+t*.052);
      float curl = clouds(point);
      float haze = clouds(point*1.68 + vec3(curl*.81,1.9*curl,5.5));
      float ridge = .56*curl + .44*haze;
      float bank = p.y -.24*p.x-.11*sin(5.*p.x+t*.21)+.58*ridge+eye.y*.38;
      float dust = fall(3.7*bank)*(.7+.9*haze);
      float vein = fall((bank+.08)*28.) + .34*fall((bank-.03)*62.);
      vec3 aqua = mix(vec3(.005,.50,.52),vec3(.09,.30,.78),phase.y);
      aqua = mix(aqua,vec3(.58,.052,.18),phase.x*.69);
      vec3 blue = mix(vec3(.055,.095,.54),vec3(.44,.025,.14),phase.x);
      vec3 iris = mix(vec3(.295,.038,.62),vec3(.89,.20,.035),phase.x);
      vec3 amber = mix(vec3(1.,.515,.116),vec3(.66,.77,1.),phase.y);
      vec3 mist = mix(blue, iris, smoothstep(-.48,.42,haze+s.x*.78));
      mist = mix(mist, aqua, smoothstep(-.15,.23,-s.x*.76+.12*sin(3.*p.y+t*.18)+ridge*.5));
      vec3 c = vec3(.007,.025,.065) + .16*aqua*max(0.,.6+curl);
      c += mist*(.35+1.35*dust)*max(0.,.56+1.3*haze);
      c += amber*(.1*vein + .41*dust*dust)*max(.02,.3+ridge*1.75);
      c *= .48+.51*smoothstep(-.49,.19,haze);

      // Split the aurora into shifting folds with distinct vertical emission rays.
      vec2 v = p+eye;
      float sway = .25*sin(v.x*3.7+t*.34) + .095*sin(v.x*7.3-t*.44);
      float wave = .26*sin(v.x*3.3+t*.23+.9) + .057*sin(v.x*9.+t*.48) + .026*sin(v.x*20.+t*.74);
      float filament = v.x + .053*sin(v.y*5.4+t*.43) -.085*v.y;
      float beams = .55 + n(vec3(filament*190.,v.y*4.,t*.49))*.65 + n(vec3(filament*610.,.6*v.y,t))*.44;
      float fold = v.y + .045 + wave + .045*sin(filament*13.+t*.75);
      float rays = fall(fold*(fold<0.?67.:7.2))*(.35+beams*1.3);
      float band = .36*fall(fold*17.)+.43*fall(fold*136.);
      float tint = .5+.5*sin(5.8*v.x+t*.41);
      vec3 curtain = mix(aqua,iris,tint);
      float exposure = .25+.70*smoothstep(.12,.52,abs(s.x))+.3*smoothstep(-.23,.31,ridge);
      c += (curtain+vec3(.04,.03,.035))*(band+.41*rays)*exposure;
      float ribbon = v.y-.26*s.x+.095-sway+.08*curl;
      float strand = ribbon+.012*sin(22.*v.x+t)+.004*sin(44.*v.x-t);
      float intensity = .14+.86*fall(1.7*sin(v.x*3.2-t*.45));
      c += amber*(.55*fall(ribbon*225.)+.19*fall(strand*345.)+.16*fall(ribbon*26.))*intensity;
      c += aqua*fall((v.y+sway+.28)*8.)*max(0.,.34+ridge);
      c *= .64+.41*smoothstep(.12,.51,abs(s.x));
      color = vec4(.80*(1.-exp(-c)),1.);
    }`;

  let seed = 9831, uniforms;
  function random() {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    return seed/4294967296;
  }
  function initialize() {
    if(!gl) return;
    const prog = gl.createProgram();
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader = gl.createShader(kind);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(prog,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)){
      console.warn('Eclipse sky',gl.getProgramInfoLog(prog));
      sky.hidden = true;
      return;
    }
    gl.useProgram(prog);
    uniforms = Object.fromEntries(['eye','t','phase','aspect'].map(k=>[k,gl.getUniformLocation(prog,k)]));
    seed = 9831;
    const volume = new Uint8Array(64**3);
    for(let i=0;i<volume.length;i++) volume[i] = random()*256;
    gl.bindTexture(gl.TEXTURE_3D,gl.createTexture());
    gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,64,64,64,0,gl.RED,gl.UNSIGNED_BYTE,volume);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    sky.hidden = false;
  }
  // Full-resolution glints remain razor sharp independently of the gas render.
  function spark(rgb){
    const stamp = document.createElement('canvas');
    stamp.width=stamp.height=96;
    const c=stamp.getContext('2d');
    const glow=c.createRadialGradient(48,48,0,48,48,48);
    for(const [stop,alpha] of [[0,1],[.07,.83],[.18,.26],[.45,.085],[1,0]]){
      glow.addColorStop(stop,`rgba(${rgb},${alpha})`);
    }
    c.fillStyle=glow;
    c.fillRect(0,0,96,96);
    c.fillStyle='#fffcf1';
    c.translate(48,48);
    for(let i=0;i<4;i++){
      c.beginPath();
      c.moveTo(-3,0);c.quadraticCurveTo(0,4,0,i%2?25:33);c.quadraticCurveTo(0,4,3,0);
      c.fill();
      c.rotate(Math.PI/2);
    }
    return stamp;
  }
  const jewels=['255,179,67','82,236,255','184,142,255'].map(spark);
  const stars = Array.from({length:1600},()=>[random(),random(),random(),6.28*random()]);
  const lines=[[.015,.53],[.07,.46],[.049,.36],[.125,.40],[.165,.31],[.214,.35],[.27,.26]];
  let width,height,count,quality=1,slow=0;
  let frame=0,last=0,lastGas=0,clock=0,px=0,py=0,x=0,y=0,warm=0,cold=0;
  function meteors(){
    for(let i=0;i<4;i++){
      const f=(clock*.14+i*.25+.1)%1;
      if(f>.21)continue;
      const u=f/.21,side=i%2===0?1:-1;
      const ax=width*(side===1 ? .2 : .8)-side*(u-.5)*Math.min(width*.6,640);
      const ay=height*(.28+i*.062+u*.49);
      ctx.save();
      ctx.translate(ax,ay);
      ctx.rotate(Math.atan2(-.49*height,side*Math.min(width*.6,640)));
      ctx.globalAlpha=.93*Math.sin(Math.PI*u);
      const tail=ctx.createLinearGradient(0,0,155,0);
      tail.addColorStop(0,'#fff8e1');
      tail.addColorStop(.14,side===1?'#ffd785af':'#94edffaf');
      tail.addColorStop(1,'#adadff00');
      ctx.fillStyle=tail;
      ctx.beginPath();
      ctx.moveTo(0,-1.25);ctx.lineTo(155,0);ctx.lineTo(0,1.25);
      ctx.fill();
      ctx.drawImage(jewels[i%2],-28,-28,56,56);
      ctx.restore();
    }
  }
  function paintStars() {
    ctx.clearRect(0,0,width,height);
    ctx.globalCompositeOperation='lighter';
    if(!uniforms){
      for(let i=0;i<4;i++){
        const ax=width*(.15+.22*i+.15*Math.sin(clock*.4+i));
        const ay=height*(.5+.3*Math.cos(clock*.5+i));
        const haze=ctx.createRadialGradient(ax,ay,0,ax,ay,height*.62);
        haze.addColorStop(0,['#08d6cc59','#224cc344','#6843cd66','#ffae3e4a'][i]);
        haze.addColorStop(1,'#00296300');
        ctx.fillStyle=haze;
        ctx.fillRect(0,0,width,height);
      }
    }
    meteors();
    ctx.fillStyle='#d8edff';
    for(let i=0;i<count;i++){
      const [u,v,z,r]=stars[i], near=z*z;
      const ax=((u+(x*near*.27+clock*(.001+.005*near))*height/width+2)%1)*width;
      const ay=((v-y*.28*near-clock*(.002+.018*near)+100)%1)*height;
      const twinkle=.52+.45*Math.sin(clock*(1+z)+r);
      ctx.globalAlpha=twinkle*(.28+.65*z);
      if(i%12===0){
        const size=7+23*near+twinkle*10;
        ctx.drawImage(jewels[i%5<3?0:i%5-2],ax-size*.5,ay-size*.5,size,size);
      }else{
        const size=.45+1.23*near;
        ctx.fillRect(ax,ay,size,size);
      }
    }
    const unit=Math.min(width/1.6,height);
    for(let side=0;side<2;side++){
      ctx.strokeStyle='#ffe2aa';
      ctx.lineWidth=.65;
      ctx.beginPath();
      for(const [a,b] of lines){
        const ax=(side?width-a*unit*1.55:a*unit*1.55) + x*unit*.52;
        const ay=(side ? .18+b : 1.10-b)*height-y*.45*unit+Math.sin(a*22+clock*.33)*11;
        ctx.lineTo(ax,ay);
        ctx.globalAlpha=.65+.28*Math.sin(14*b+clock*1.7);
        ctx.drawImage(jewels[side],ax-18,ay-18,36,36);
      }
      ctx.globalAlpha=.28;
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    ctx.globalCompositeOperation='source-over';
  }
  function resizeGas(){
    if(!uniforms)return;
    const scale=Math.min(1,Math.sqrt(1050000/(width*height)))*quality;
    sky.width=Math.round(width*scale);sky.height=Math.round(height*scale);
    gl.viewport(0,0,sky.width,sky.height);
    gl.uniform1f(uniforms.aspect,width/height);
  }
  function resizeStars(){
    const dpr=quality>.43?Math.min(devicePixelRatio,1.5):.75;
    lights.width=Math.round(width*dpr);lights.height=Math.round(height*dpr);
    ctx.scale(dpr,dpr);
    count=Math.max(320,Math.min(stars.length,Math.ceil(width*height/(quality>.43?1120:2500))));
  }
  function draw(now) {
    frame=0;
    const dt=last?now-last:0;
    if(dt>0 && dt<30){frame=requestAnimationFrame(draw);return}
    last=now;
    const still=paused();
    if(!still) clock+=Math.min(90,dt)*.001;
    const ease=dt&&!still?1-Math.exp(-dt*.0055):1;
    x+=(px-x)*ease;
    y+=((py+Math.min(2,scrollY/height)*.074)-y)*ease;
    warm+=((hero.dataset.phase==='1'?1:0)-warm)*ease;
    cold+=((hero.dataset.phase==='2'?1:0)-cold)*ease;
    // Keep independent full-resolution glints when heavy software WebGL
    // needs a smaller, slower nebula pass.
    if(uniforms && (!dt || quality>.43 || now-lastGas>=165)){
      lastGas=now;
      slow=dt>57?slow+(dt>115?3:1):Math.max(0,slow-1);
      if(slow>7&&quality>.43){
        slow=0;
        quality=dt>115 ? .33 : quality*.69;
        resizeGas();
        resizeStars();
      }
      gl.uniform1f(uniforms.t,clock);
      gl.uniform2f(uniforms.eye,x,y);
      gl.uniform2f(uniforms.phase,warm,cold);
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    paintStars();
    if(!still) frame=requestAnimationFrame(draw);
  }
  function refresh(){
    cancelAnimationFrame(frame);
    frame=last=0;
    if(!document.hidden)frame=requestAnimationFrame(draw);
  }
  function resize(){
    width=lights.clientWidth;height=lights.clientHeight;
    if(!width||!height)return;
    resizeStars();
    resizeGas();
    refresh();
  }
  document.addEventListener('pointermove',e=>{
    if(paused()||e.pointerType==='touch')return;
    px=(.5-e.clientX/width)*.15;
    py=(e.clientY/height-.5)*.10;
  },{passive:true});
  document.addEventListener('pointerleave',()=>{px=py=0});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener('change',refresh);
  new MutationObserver(()=>{if(!frame||paused())refresh()}).observe(hero,{attributeFilter:['data-paused','data-phase']});
  sky.addEventListener('webglcontextlost',e=>{
    e.preventDefault();uniforms=null;sky.hidden=true;
  });
  sky.addEventListener('webglcontextrestored',()=>{initialize();resize()});
  initialize();
  if(!gl)sky.hidden=true;
  new ResizeObserver(resize).observe(lights);
  resize();
})();

