// Red Mesa · Riders on the horizon. Loaded only by the second event.
const view = `
uniform vec4 camera; // banner x, ground y, pixels per metre, orbit angle
uniform float distanceToHorse;

uniform float haze;
const float horizon = 218.;
float depthOf(vec3 p){ return p.y*cos(camera.w)-p.x*sin(camera.w); }
vec4 project(vec3 p) {
  float z = depthOf(p), w = 1.+z/distanceToHorse;
  float u = dot(p.xy,vec2(cos(camera.w),sin(camera.w)));
  return vec4((camera.x/622.-1.)*w+u*camera.z/622.,
    (1.-horizon/160.)*w+(horizon-camera.y+p.z*camera.z)/160.,z*.066,w);
}
float rand(float a) {
  vec3 j=fract(vec3(a)*vec3(.1031,.11369,.13787));
  j+=dot(j,j.yzx+19.19);
  return fract((j.x+j.y)*j.z);
}
`;
const skin = `#version 300 es
precision highp float;
layout(location=0) in vec3 bind;
layout(location=1) in vec3 joints;
layout(std140) uniform Rig { mat4 bone[96]; };
uniform bool shadow;
uniform bool scarf;
${view}
out float height,farLimb;
void main(){
  // Joints 40–47 are the separate silk streamers on the Red Mesa rig.
  if(!scarf && joints.x>=40. && joints.x<48.){gl_Position=vec4(2.,2.,2.,1.);return;}
  mat4 transform=bone[int(joints.x)]*(1.-joints.z/255.)+bone[int(joints.y)]*(joints.z/255.);
  vec3 p=(transform*vec4(bind/8192.,1)).xyz;
  // Positive Y is the far side. Separate the two pairs only below the body.
  farLimb=smoothstep(.03,.13,p.y);
  height=p.z;
  if(shadow) p=vec3(p.xy+vec2((camera.x-715.)*.002,-1.6)*p.z,-.004);
  gl_Position=project(p);
}`;
const shade = `#version 300 es
precision highp float;
in float height,farLimb;
uniform float haze;
uniform bool shadow;
out vec4 pixel;
void main(){
  if(shadow){pixel=vec4(.15,.04,.02,.37-.24*haze);return;}
  // Backlight keeps the outline solid. Only the dust at hoof level catches the sun.
  vec3 ink=mix(vec3(.079,.028,.032),vec3(.457,.171,.076),haze);
  float dust=(1.-smoothstep(.0,.85,height))*(.17+.24*haze);
  dust+=farLimb*(1.-smoothstep(.61,1.08,height))*(.195-.074*haze);
  pixel=vec4(mix(ink,vec3(.96,.527,.194),dust),1.);
}`;

// World-space ground details share the hoof velocity. Tall brush is kept out of the rider's path.
const prairie = `#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec3 paint;
layout(location=2) in float origin;
uniform float travel;
${view}
out vec4 color;
void main(){
  vec3 p=point;
  p.x+=mod(origin-travel+29.,48.)-29.;
  float fade=clamp(.147+(p.y-2.)*.041,0.,.911);
  color=vec4(mix(paint,vec3(.95,.49,.141),fade),1.);
  gl_Position=project(p);
}`;
const flat = `#version 300 es
precision highp float;
in vec4 color;
out vec4 pixel;
void main(){pixel=color;}`;

// Dust wakes originate at each foot strike, then lag behind in world space.
const gravel = `#version 300 es
precision highp float;
${view}
uniform float cycle;
uniform float stride;
uniform float resolution;
uniform vec3 hoof[4];
out vec4 color;
out float grit;
out float seed;
void main(){
  int leg=gl_VertexID%4;
  float i=float(gl_VertexID), trail=floor(i/4.);
  float r=rand(i+10.),s=rand(i+43.),k=rand(i+953.);
  float offset=vec4(0.,.145,.322,.477)[leg];
  float age=fract(cycle-offset);
  vec3 p=hoof[leg];
  grit=step(17.,trail);seed=k;
  float dt=age-.043*r;
  p.x-=stride*age;
  p.x+=.098+r*.17;
  p.y+=.16+(k-.47)*age*2.3;
  float size;
  if(grit<.5){
    p.x+=s*.26-age*(r*1.63);
    p.z=.015+s*.037+sqrt(age)*(.055+s*.371);
    size=(.14+.23*k+sqrt(age)*(.436+1.18*r));
    float a=(.18+.25*k)*smoothstep(-.05,.042,dt)*(1.-smoothstep(.166,.94,age));
    color=vec4(mix(vec3(.786,.336,.139),vec3(1.,.824,.435),k),a);
  }else{
    p.x-=age*(3.75*s);
    p.z=.015+age*(1.+3.4*k)-age*age*6.2;
    size=.008+.026*r;
    color=vec4(mix(vec3(.237,.061,.011),vec3(1.,.727,.36),s),.86*step(.003,p.z));
  }
  gl_Position=project(p);
  gl_PointSize=clamp(size*camera.z*resolution/gl_Position.w,1.,228.);
}`;
const grains = `#version 300 es
precision highp float;
in vec4 color;
in float grit;
in float seed;
uniform sampler2D field;
out vec4 pixel;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  q.y*=1.26;
  float t=dot(q,q);
  if(t>=1.)discard;
  float a=1.-t;
  vec2 tex=vec2(seed,.77-seed*.3)+q*vec2(.025,.017);
  float wisps=texture(field,tex).r*.83+texture(field,tex*3.51).r*.3+texture(field,tex*9.4).r*.21;
  float density=smoothstep(.14,1.,wisps*a*1.3);
  pixel=vec4(color.rgb,color.a*mix(a*density,.9,grit));
}`;

function makePlain(){
  let seed=131788;
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const rand=(a,b)=>a+(b-a)*random();
  const verts=[];
  let x=0;
  function put(p,c,k){
    verts.push(...p,c[0]*k,c[1]*k,c[2]*k,x);
  }
  function triangle(a,b,d,c,k=1){
    put(a,c,k*.87);put(b,c,k);put(d,c,k*1.13);
  }
  const dark=[.235,.082,.039],clay=[.6,.232,.086],straw=[1,.61,.19];
  function stone(y,r){
    const h=rand(.12,.485)*r;
    const dx=rand(-.42,.4)*r;
    const peak=[dx,y+.048*r,h], color=random()<.235?dark:clay;
    const foot=[],rim=[];
    for(let j=0;j<7;j++){
      const a=j*Math.PI*2/7;
      const x0=r*Math.cos(a)*rand(.95,1.416),y0=r*.71*Math.sin(a);
      foot.push([x0,y+y0,-.003]);
      rim.push([dx+x0*.61,y+y0*.57,h*rand(.43,1.03)]);
    }
    for(let j=0;j<7;j++){
      const k=(j+1)%7,lit=.67-.23*Math.cos(j*.897);
      triangle(foot[j],foot[k],rim[j],color,lit);
      triangle(rim[j],foot[k],rim[k],color,lit*.92);
      triangle(rim[j],rim[k],peak,color,lit+rand(.3,.54));
    }
  }
  function stems(y,r){
    const color=random()>.68?straw:dark;
    for(let i=0;i<12;i++){
      let q=rand(-1,1),d=rand(-1,1);
      const tip=[q*r,y+d*r,(1.-Math.abs(q)*.4)*r*rand(.39,1.2)];
      triangle([q*r*.24-.048*r,y,0],[q*r*.24+.056*r,y+.021,0],tip,color,rand(.52,1.13));
      const m=[tip[0]*.53,y+d*r*.53,tip[2]*.53];
      triangle(m,[m[0]+.045*r,m[1],m[2]],[m[0]+.27*r,m[1],m[2]+.26*r],color);
    }
  }
  function saguaro(y,h){
    function branch(shape){
      let prev;
      for(const [dx,dz,w] of shape){
        const ring=[];
        for(let j=0;j<6;j++){
          const a=j*Math.PI/3;
          ring.push([(dx+w*Math.cos(a))*h,y+h*w*Math.sin(a),dz*h]);
        }
        if(prev)for(let j=0;j<6;j++){
          const k=(j+1)%6;
          const u=.76-.35*Math.cos(j*Math.PI/3);
          triangle(prev[j],prev[k],ring[j],dark,u);
          triangle(ring[j],prev[k],ring[k],dark,u);
        }
        prev=ring;
      }
    }
    branch([[0,0,.036],[.014,.79,.044],[.013,.97,.035],[.013,1,.002]]);
    for(const s of [-1,1]){
      const f=rand(.26,.46),ext=rand(.16,.274)*s;
      const top=f+rand(.2,.42);
      branch([[0,f,.036],[ext*.79,f+.02,.045],[ext,f+.077,.034],[ext,top,.034],[ext,top+.035,.002]]);
    }
  }
  for(let i=0;i<1520;i++){
    x=random()*48;
    const y=rand(-2.1,12),r=rand(.029,.232);
    triangle([-r,y,0],[r*1.8,y,.004],[r*.31,y+.068,.005],random()<.7?clay:straw,rand(.76,1.05));
    if(i%12===0 && Math.abs(y)>.52)stone(y,r*.513);
  }
  for(let i=0;i<73;i++){
    x=random()*48;
    const y=rand(4,15);
    const h=rand(.14,.59);
    if(i%9===1)saguaro(y,rand(.32,.72));else if(i%3===1)stone(y,h);else stems(y,h*.59);
  }
  for(let i=0;i<34;i++){
    x=random()*48;
    if(i%3===1)stone(rand(-3.3,-2.26),rand(.09,.38));
    else stems(rand(-3.84,-2.32),rand(.11,.3));
  }
  return new Float32Array(verts);
}

// Inverse-project the track onto the X/Y ground plane. The sand and hoof contacts
// use the same distance variable, including when the camera orbits.
const quad = `#version 300 es
out vec2 location;
void main(){
  vec2 corner=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  location=vec2(corner.x*1244.,320.-corner.y*92.);
  gl_Position=vec4(2.*corner.x-1.,corner.y*(92./160.)-1.,0.,1.);
}`;
const trackSurface = `#version 300 es
precision highp float;
in vec2 location;
uniform vec4 camera;
uniform float travel;
uniform float distanceToHorse;
uniform sampler2D field;
out vec4 pixel;
void main(){
  float w=(camera.y-218.)/(location.y-218.);
  float along=(location.x-camera.x)*w/camera.z;
  float depth=(w-1.)*distanceToHorse;
  float s=sin(camera.w),c=cos(camera.w);
  vec2 p=vec2(travel+along*c-depth*s,along*s+depth*c);
  float tintNoise=texture(field,p*vec2(.008,.021)).r;
  float ripples=texture(field,p*vec2(.058,.241)).r;
  float grain=texture(field,p*vec2(.12,.51)).r;
  float light=.68+.383*tintNoise+.199*ripples+.112*grain;
  vec3 sand=mix(vec3(1.,.633,.205),vec3(.596,.187,.051),smoothstep(236.,333.,location.y));
  sand*=light;
  sand+=vec3(.23,.15,.082)*smoothstep(.52,.85,grain)*smoothstep(.61,.84,ripples);
  pixel=vec4(sand,.835*smoothstep(237.,266.,location.y));
}`;

function program(gl,vert,frag){
  const id=gl.createProgram();
  for(const [kind,text] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
    const shader=gl.createShader(kind);
    gl.shaderSource(shader,text);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(id,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(id);
  if(!gl.getProgramParameter(id,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(id));
  const p={id};
  for(const k of ['camera','distanceToHorse','haze','travel','stride','resolution','cycle','shadow','hoof','scarf'])
    p[k]=gl.getUniformLocation(id,k);
  return p;
}
function setup(gl,file){
  const info=new DataView(file);
  if(info.getUint32(0)!==0x524d4731)throw Error('Bad Red Mesa mesh');
  const count=info.getUint16(4,true),samples=info.getUint16(6,true),vertices=info.getUint32(8,true);
  const indices=info.getUint32(12,true),stride=info.getFloat32(16,true),rate=info.getFloat32(20,true);
  const end=24+vertices*16,offset=(end+indices*2+3)&~3;
  const track=new Float32Array(file,offset,count*16*samples);
  const hoof=new Float32Array(file,offset+track.byteLength,12*samples);
  const distant=new Uint16Array(file,hoof.byteOffset+hoof.byteLength);
  const strikes=new Float32Array(12);
  for(const [j,t] of [0,.145,.322,.477].entries()){
    const k=Math.round(samples*t)*12+j*3;
    strikes.set(hoof.subarray(k,k+3),3*j);
  }
  function buffer(type,data,mode=gl.STATIC_DRAW){
    const id=gl.createBuffer();
    gl.bindBuffer(type,id);gl.bufferData(type,data,mode);return id;
  }
  function array(data,layout){
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);buffer(gl.ARRAY_BUFFER,data);
    layout.forEach((attrib,i)=>{
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,...attrib);
    });
    return vao;
  }
  const actor=program(gl,skin,shade),sand=program(gl,gravel,grains),ground=program(gl,prairie,flat);
  const trail=program(gl,quad,trackSurface);
  const noise=new Uint8Array(256*256);
  let seed=927;
  for(let i=0;i<noise.length;i++){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    noise[i]=seed>>>24;
  }
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,256,256,0,gl.RED,gl.UNSIGNED_BYTE,noise);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const bones=new Float32Array(count*16);
  const ubo=buffer(gl.UNIFORM_BUFFER,96*64,gl.DYNAMIC_DRAW);
  gl.uniformBlockBinding(actor.id,gl.getUniformBlockIndex(actor.id,'Rig'),0);
  gl.bindBufferBase(gl.UNIFORM_BUFFER,0,ubo);
  // The silhouette uses only positions and joint weights from the shared mesh.
  const horse=array(new Uint8Array(file,24,vertices*16),[
    [3,gl.SHORT,false,16,0],[3,gl.UNSIGNED_BYTE,false,16,13]
  ]);
  buffer(gl.ELEMENT_ARRAY_BUFFER,distant);
  const plain=makePlain();
  const desert=array(plain,[[3,gl.FLOAT,false,28,0],[3,gl.FLOAT,false,28,12],[1,gl.FLOAT,false,28,24]]);
  gl.bindVertexArray(null);
  gl.useProgram(sand.id);
  gl.uniform3fv(sand.hoof,strikes);
  gl.uniform1f(sand.stride,stride);
  gl.uniform1f(sand.resolution,gl.drawingBufferWidth/1244);
  gl.clearColor(0,0,0,0);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  function setView(p,v){
    gl.useProgram(p.id);
    gl.uniform4f(p.camera,v.x,v.y,v.scale,v.yaw);
    gl.uniform1f(p.distanceToHorse,v.distance);
    gl.uniform1f(p.haze,v.haze);
  }
  function rider(v,cycle){
    // Interpolate the 40 joint samples per stride in model space. Skinning is on the GPU.
    const a=(cycle%1)*samples,j=Math.floor(a),q=a-j;
    const lo=j*bones.length,hi=((j+1)%samples)*bones.length;
    for(let i=0;i<bones.length;i++)bones[i]=track[lo+i]*(1-q)+track[hi+i]*q;
    gl.bindBuffer(gl.UNIFORM_BUFFER,ubo);
    gl.bufferSubData(gl.UNIFORM_BUFFER,0,bones);
    gl.clear(gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
    setView(actor,v);
    gl.uniform1i(actor.scarf,v.scarf);
    gl.bindVertexArray(horse);
    gl.enable(gl.BLEND);
    // Stamp each shadow pixel once even when folded limbs overlap.
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.STENCIL_TEST);
    gl.stencilFunc(gl.EQUAL,0,1);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
    gl.uniform1i(actor.shadow,1);
    gl.drawElements(gl.TRIANGLES,distant.length,gl.UNSIGNED_SHORT,0);
    gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.uniform1i(actor.shadow,0);
    gl.drawElements(gl.TRIANGLES,distant.length,gl.UNSIGNED_SHORT,0);
    gl.bindVertexArray(null);
    setView(sand,v);
    gl.uniform1f(sand.cycle,cycle);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.drawArrays(gl.POINTS,0,160);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
  // Far to near. Keep the sun behind the pack and the gaps irregular as the camera tracks.
  // Centre, pixels per metre, footfall phase, heading, trailing scarf.
  const riders=[
    [852,17,.064,.22,false],
    [533,20,.829,.16,true],
    [939,24,.685,.31,true],
    [627,25,.201,.37,false],
    [1048,31,.548,.22,false],
    [747,34,.391,.04,true]
  ];
  return (t,pan)=>{
    const cycle=t*rate+1;
    t+=10; // Offset the camera path so the pack begins in front of the sun.
    const yaw=.09+.048*Math.sin(.38*t)+.093*pan;
    const v={x:805+15*pan,y:284,scale:76,yaw,distance:12,haze:0};
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    setView(trail,v);
    gl.uniform1f(trail.travel,cycle*stride);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.bindVertexArray(desert);
    setView(ground,v);
    gl.uniform1f(ground.travel,cycle*stride);
    gl.drawArrays(gl.TRIANGLES,0,plain.length/7);
    const drift=20*Math.sin(.37*t)+7*pan;
    for(const [centre,scale,phase,heading,scarf] of riders){
      // A rider gains a little ground with a quicker stride, without synchronising with its neighbours.
      const advance=3*Math.sin(t*.61+phase*6);
      const x=centre+drift+advance+pan*(scale-25)*.26;
      rider({x,y:218+scale*.87,scale,yaw:yaw+heading,distance:912/scale,haze:(35-scale)/22,scarf},cycle+phase+advance/(scale*stride));
    }
  };
}

export async function mount(scene){
  const canvas=document.createElement('canvas');
  canvas.className='mesa';
  const density=Math.min(1.5,window.devicePixelRatio||1);
  canvas.width=Math.round(1244*density);canvas.height=Math.round(320*density);
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,stencil:true,powerPreference:'low-power'});
  if(!gl)return null;
  const plate=new Image();
  plate.src=new URL('red-mesa.png',import.meta.url);
  const response=await fetch(new URL('gallop-v3.bin',import.meta.url));
  if(!response.ok)throw Error('Gallop mesh '+response.status);
  const [file]=await Promise.all([response.arrayBuffer(),plate.decode()]);
  let draw=setup(gl,file),pan=0,target=0;
  const banner=scene.closest('.rush-events');
  banner.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||banner.dataset.event!=='1')return;
    const bounds=banner.getBoundingClientRect();
    target=2*(event.clientX-bounds.left)/bounds.width-1;
  });
  banner.addEventListener('pointerleave',()=>{target=0;});
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();draw=null;canvas.hidden=true;
  });
  canvas.addEventListener('webglcontextrestored',()=>{
    draw=setup(gl,file);
    draw(0,pan);canvas.hidden=false;
  });
  canvas.style.background='transparent';
  scene.append(canvas);
  draw(0,0);
  return time=>{
    pan+=(target-pan)*.085;
    if(draw)draw(time,pan);
  };
}
