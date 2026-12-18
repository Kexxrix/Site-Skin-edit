// The camera tracks the locomotive. World space is Z-up with the consist along +X.
const TAU = Math.PI * 2;
const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a => { const len=Math.hypot(...a); return a.map(x => x/len); };
const view = `
uniform vec3 eye, forward, right, up;
uniform vec2 origin;
uniform float focal, clock, travel;
uniform int scene;
`;
const background = `
out vec2 pixel;
void main(){
 vec2 corner=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(corner*2.-1.,0.,1.);
 pixel=corner*vec2(1244,320);
}`;
const space = view + `
uniform sampler2D milky;
in vec2 pixel;
out vec4 color;
float hash(vec2 p) {
 vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float cloud(vec2 p) {
 vec2 a=floor(p), b=fract(p); b=b*b*(3.-2.*b);
 return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
vec3 universe(){
 vec2 uv=pixel/vec2(1244,320);
 vec2 sky=vec2(.12+uv.x*.83,.68-.43*uv.y)+.018*vec2(sin(clock*.15),cos(clock*.11));
 vec3 c=texture(milky,sky).rgb;
 c=scene==1?c.bgr*vec3(1.,.83,1.)+.22*c:scene==2?c.brg*.56+c*.84:c;
 // The globe and its tilted ring plane share the same depth coordinate.
 vec3 globe=scene==0?vec3(869,235,103):scene==1?vec3(678,286,145):vec3(913,145,138);
 vec2 p=(pixel-globe.xy+vec2(16.*sin(clock*.135),5.*cos(clock*.11)))/globe.z;
 if (abs(p.x)>3.) return c;
 float a=scene==1?.33:-.35;
 p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
 float r=length(p);
 float z=sqrt(max(0.,1.-r*r));
 vec3 n=vec3(p,z);
 vec3 sunlight=normalize(vec3(-.85,.45,-.08));
 float d=dot(sunlight,n);
 vec3 air=scene==0?vec3(.15,.59,1.):scene==1?vec3(1.,.46,.09):vec3(.61,.36,1.);
 c+=air*exp(-abs(r-1.)*4.)*(.16+max(d,0.)*.64);
 if(r<1.) {
  float u=atan(p.x,z)+clock*.016;
  float v=p.y*.972-z*.235;
  vec2 xy=vec2(u*2.,v*12.);
  float storm=cloud(xy)*.64+.22*cloud(xy*2.4)+.14*cloud(xy*7.);
  float bands=sin(v*47.+storm*4.)*.12+.1*sin(v*97.+storm*3.)+storm*.65;
  vec3 tint=mix(air*.31,vec3(1.,.94,.77),bands);
  vec3 day=tint*(.25+.84*max(d,0.))+.15*air;
  vec3 night=vec3(.018,.034,.105)+air*.048*bands;
  c=mix(night,day,smoothstep(-.24,.4,d));
  c+=pow(1.-z,2.5)*(air+vec3(.45))*clamp(d+.55,.13,1.);
 }
 c+=vec3(.67,.79,1.)*exp(-abs(r-1.)*73.)*clamp(d+.48,.16,1.);
 float ringZ=-p.y*4.45;
 float q=length(vec3(p,ringZ));
 if(q>1.23 && q<2.23 && (r>=1. || ringZ>z)){
  float bands=.54+.15*sin(q*94.)+.11*sin(q*241.)+.13*cos(q*40.);
  float dust=smoothstep(1.23,1.52,q)*(1.-smoothstep(1.72,2.23,q));
  dust*=1.-.91*smoothstep(1.75,1.77,q)*(1.-smoothstep(1.80,1.82,q));
  c=mix(c,vec3(.99,.83,.63)+air*.34,bands*dust*(p.x>.3&&ringZ<0.?.46:.95));
 }
 return c;
}
void main(){
 vec3 c=universe();
 vec2 xy=pixel-origin;
 vec3 ray=forward*focal+right*xy.x+up*xy.y;
 // Ray/plane intersection, two continuous rails and regularly spaced ties.
 if(ray.z<-.001){
  vec3 hit=eye-ray*eye.z/ray.z;
  float x=hit.x,y=abs(hit.y);
  if(x>-18. && x<95. && y<5.){
   float dist=x-eye.x;
   float depth=1.-smoothstep(20.,94.,x);
   float rail=abs(y-.761);
   float width=clamp(dist*.0017,.006,.07);
   float ties=abs(fract((x-travel)/.68)-.5);
   float edge=1.-smoothstep(1.13,1.2,y);
   float beam=1.-smoothstep(.105-width,.14+width,ties);
   vec3 blue=scene==1?vec3(1.,.55,.15):vec3(.12,.59,1.);
   c+=blue*.18*exp(-rail*2.5)*depth;
   c=mix(c,vec3(.021,.048,.14)+blue*(.36*exp(-15.*abs(ties-.102))+.2*y),beam*edge*depth);
   c+=blue*depth*(.8*exp(-9.*rail)+.12*exp(-2.*rail));
   c+=vec3(.95,1.,1.)*(1.-smoothstep(.044-width,.044+width,rail))*depth;
   c+=blue*.72*exp(-48.*abs(y-1.088))*depth;
  }
 }
 color=vec4(c,1.);
}`;
const locomotive = view + `
layout(location=0) in vec3 vertex;
layout(location=1) in vec3 normal;
layout(location=2) in uvec3 ids;
uniform mat4 pose[40];
uniform vec4 palette[20];
out vec3 N, P;
out float light;
flat out vec4 paint;
void main(){
 mat4 model=pose[int(ids.y)+gl_InstanceID];
 P=(model*vec4(vertex/480.,1.)).xyz;
 N=mat3(model)*normal;
 light=float(ids.z)/255.;
 paint=palette[int(ids.x)];
 vec3 rel=P-eye;
 float z=dot(rel,forward);
 vec2 proj=(origin/vec2(622.,160.)-1.)*z+vec2(dot(rel,right),dot(rel,up))*focal/vec2(622.,160.);
 gl_Position=vec4(proj,.99*z-1.,z);
}`;
const steel = view + `
in vec3 N,P;
in float light;
flat in vec4 paint;
out vec4 color;
void main(){
 vec3 n=normalize(N);
 vec3 v=normalize(eye-P);
 vec3 ref=reflect(-v,n);
 float incidence=abs(dot(n,v));
 float metal=paint.a;
 vec3 albedo=pow(paint.rgb,vec3(.52));
 float sky=dot(n,normalize(vec3(-.56,-.41,1.)));
 float deck=smoothstep(-.87,-.15,ref.z);
 float rim=pow(1.-incidence,3.);
 vec3 cold=scene==1?vec3(1.,.54,.22):vec3(.31,.61,1.);
 vec3 warm=vec3(1.,.56,.18);
 vec3 c=albedo*(.28+.26*deck+.46*max(0.,sky))*vec3(.86,.94,1.);
 c+=mix(vec3(.42,.65,1.),cold,.54)*(.105*max(-n.z,0.)+.09*max(0.,n.z)+rim*.34);
 // Narrow painted reflections pick out the cylindrical jacket and rods.
 float streak=exp(-26.*abs(ref.z-.42))+.4*exp(-58.*abs(ref.z+.16));
 float sparkle=pow(max(dot(ref,normalize(vec3(-.5,-.48,.72))),0.),25.);
 float hot=pow(max(dot(ref,normalize(vec3(.72,-.65,.25))),0.),21.);
 float blueLine=exp(-42.*abs(ref.z+.3))*smoothstep(.3,1.,abs(ref.y));
 c+=metal*((.52*cold+.31*albedo)*(streak+.56*sparkle)+.82*warm*hot);
 c+=warm*max(0.,n.z)*.16*(1.-smoothstep(.15,1.6,distance(P,vec3(-.389,0.,3.886))));
 c+=cold*exp(-2.*max(0.,P.z))*.28;
 c+=metal*blueLine*cold*.53;
 float dark=1.-smoothstep(.14,.32,albedo.r);
 c*=mix(1.,.82,dark)*(.23+.82*pow(light,1.38));
 c+=cold*.063*smoothstep(2.6,3.5,P.z)*pow(light,2.);
 // Small moving highlights sweep along the wheel backs and blue side plates.
 float reflected=.5+.5*sin(3.*P.x-1.04*travel+.8*P.y);
 c+=cold*.18*metal*reflected*pow(light,2.)*(1.-smoothstep(.51,1.68,P.z));
 c+=vec3(.65,.78,1.)*smoothstep(3.,3.36,P.z)*.09*pow(light,3.);
 c+=vec3(.27,.51,.97)*.085*(.5+.5*cos(P.x*2.+.79*clock))*abs(n.y)*light;
 c=c*(1.14-.15*dark);
 
 if(metal==1.) c=vec3(1.,.842,.412);
 if(metal==2.) c=vec3(1.,.747,.332);
 if(metal==3.) c=vec3(1.,1.,.91);
 if(metal==4.){
  float enamel=smoothstep(1.26,2.34,P.z);
  c=mix(vec3(.56,.025,.039),vec3(.993,.115,.062),enamel);
  c+=vec3(.083,.066,.045)*smoothstep(.08,.104,P.z-1.79+P.y*.19);
 }
 if(metal==5.) c=mix(vec3(1.,.717,.096),vec3(1.,.927,.271),smoothstep(1.51,2.127,P.z));
 if(metal==6.) c=vec3(.047,.137,.438);
 color=vec4(mix(c,cold,.36*smoothstep(9.,64.,P.x)),1.);
}`;

function program(gl,vertex,fragment){
 const p=gl.createProgram();
 for (const [stage,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(stage);
  gl.shaderSource(shader,'#version 300 es\nprecision highp float;\nprecision highp int;\n'+source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
  gl.attachShader(p,shader);
  gl.deleteShader(shader);
 }
 gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
 const u={};
 for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
  const {name}=gl.getActiveUniform(p,i);
  u[name.split('[')[0]]=gl.getUniformLocation(p,name);
 }
 return {p,u};
}
function geometry(gl,data,u){
 const [magic,vertices,count,first,instances,bones,samples,colors]=new Uint32Array(data,0,8);
 if(magic!==0x31305847 || bones>40 || colors>20) throw Error('Invalid GX01 model');
 const palette=new Float32Array(data,32,4*colors);
 const poses=new Float32Array(data,32+palette.byteLength,bones*16*samples);
 const matrix=new Float32Array(bones*16);
 const start=poses.byteOffset+poses.byteLength;
 const vao=gl.createVertexArray();
 gl.bindVertexArray(vao);
 for(const [target,values] of [[gl.ARRAY_BUFFER,new Uint8Array(data,start,vertices*12)],
    [gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(data,start+vertices*12,count)]]){
  gl.bindBuffer(target,gl.createBuffer());
  gl.bufferData(target,values,gl.STATIC_DRAW);
 }
 for(const i of [0,1,2])gl.enableVertexAttribArray(i);
 gl.vertexAttribPointer(0,3,gl.SHORT,false,12,0);
 gl.vertexAttribPointer(1,3,gl.BYTE,true,12,6);
 gl.vertexAttribIPointer(2,3,gl.UNSIGNED_BYTE,12,9);
 gl.uniform4fv(u.palette,palette);
 gl.bindVertexArray(null);
 return distance=>{
  const phase=(distance/(TAU*.875)%1)*samples, j=Math.floor(phase);
  const a=j*matrix.length,b=(j+1)%samples*matrix.length,w=phase-j;
  for(let i=0;i<matrix.length;i++)matrix[i]=poses[a+i]*(1-w)+poses[b+i]*w;
  gl.uniformMatrix4fv(u.pose,false,matrix);
  gl.bindVertexArray(vao);
  gl.drawElements(gl.TRIANGLES,first,gl.UNSIGNED_INT,0);
  gl.drawElementsInstanced(gl.TRIANGLES,count-first,gl.UNSIGNED_INT,first*4,instances);
  gl.bindVertexArray(null);
 };
}

function effects(canvas) {
 const g=canvas.getContext('2d');
 const glow=(x,y,size,stops)=>{
  const grad=g.createRadialGradient(x,y,0,x,y,size);
  for(const [pos,color] of stops)grad.addColorStop(pos,color);
  g.fillStyle=grad;
  g.fillRect(x-size,y-size,size*2,size*2);
 };
 const white=[[0,'#fff'],[.15,'#fffddb'],[.26,'#fff69ecc'],[.52,'#ffb43851'],[1,'#ff902000']];
 const gold=[[0,'#ffe49ccc'],[.34,'#ffb02e55'],[1,'#ffa32000']];
 const steam=[[0,'#d2eaff7a'],[.5,'#aacdff55'],[.92,'#78aaff09'],[1,'#7397ff00']];
 const rand=n=>Math.abs(Math.sin(n*9.637)*4723.319)%1;
 return (t,scene,project)=>{
  g.setTransform(canvas.width/1244,0,0,canvas.height/320,0,0);
  g.clearRect(0,0,1244,320);
  g.globalCompositeOperation='lighter';
  const speed=[1,.78,1.55][scene];
  for(let j=0;j<205;j++){
   const r=rand(j+7),z=(rand(j+91)+t*speed*(.032+.054*r))%1;
   const a=TAU*rand(3*j+502),radius=44+945*z*z;
   const dx=Math.cos(a),dy=Math.sin(a)*.58;
   const x=1032+dx*radius,y=113+dy*radius;
   if(x<0||x>1244||y<0||y>320)continue;
   const length=(1.5+z*z*11)*speed*speed;
   g.globalAlpha=.75*Math.sin(Math.PI*z)*r;
   g.strokeStyle=j%4?'#88d7ff':'#ffe6a3';
   g.lineWidth=.6+1.25*r;
   g.beginPath();g.moveTo(x,y);g.lineTo(x-dx*length,y-dy*length);g.stroke();
  }
  for(let j=0;j<41;j++){
   const s=(j/41+t*speed*.58)%1;
   const [x,y,k]=project(.765+s*11,-.07,4.025+s*(1.74+.34*Math.sin(6*s+t*2)));
   g.globalAlpha=(1-s)*(.14+rand(j)*.19);
   glow(x,y+Math.sin(j*3.17+s*2)*s*16,k*(.16+1.72*s)*(.8+rand(j)),steam);
  }
  for(let j=0;j<34;j++){
   const f=(j/34+t*.92*speed)%1;
   const [x,y,k]=project(.942+6.8*f,-1.44,.57+.45*f+(.5-rand(j))*f*.78);
   g.globalAlpha=.24*Math.sin(f*Math.PI)*(.5+.5*Math.sin(t*speed*7-5*f));
   glow(x,y,k*(.27+.58*f),steam);
  }
  for(const px of [8.972,10.735]){
   const [x,y,k]=project(px,-1.446,3.234);
   g.globalAlpha=.38;glow(x,y,k*.82,gold);
  }
  if(scene!==1){
   const [vx,vy]=project(63,0,2.7);
   g.globalAlpha=.56;
   glow(vx,vy,63,[[0,'#fbfcff'],[.32,'#9cdfff9f'],[1,'#1485ff00']]);
  }
  const [x,y,k]=project(-.403,0,3.886);
  g.globalAlpha=.92+.08*Math.cos(t*6);
  glow(x,y,k*.892,white);
  g.save();g.translate(x,y);g.rotate(-.09);g.scale(1,.022);
  glow(0,0,k*1.84,white);
  g.restore();
  g.globalAlpha=.232;glow(x,y,k*1.64,gold);
  g.globalAlpha=1;
 };
}

export async function mount(canvas,overlay){
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'});
 if(!gl) return null;
 const sky=new Image();
 sky.src=new URL('sky.png',import.meta.url);
 const [data]=await Promise.all([
  fetch(new URL('express-v2.bin',import.meta.url)).then(response=>{
   if(!response.ok)throw Error('Express model '+response.status);
   return response.arrayBuffer();
  }),sky.decode()
 ]);
 const detail=Math.min(1.75,Math.max(1,devicePixelRatio*canvas.clientWidth/1244*1.5));
 canvas.width=overlay.width=Math.round(1244*detail);
 canvas.height=overlay.height=Math.round(320*detail);
 gl.viewport(0,0,canvas.width,canvas.height);
 const cosmos=program(gl,background,space),engine=program(gl,locomotive,steel);
 gl.useProgram(engine.p);
 const draw=geometry(gl,data,engine.u);
 const composite=effects(overlay);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sky);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 const views=[
  [-9.5,-7.9,2.88,655,577,165,.103,6.15],
  [-5.97,-8.62,2.88,455,533,155,.068,4.7],
  [-9.2,-4.12,1.58,532,635,169,.158,8.4]
 ];
 return (t,scene,pan)=>{
  const [x,y,z,f,cx,cy,bank,speed]=views[scene];
  const travel=speed*t;
  const eye=[x+.2*Math.sin(t*.69),y+.38*Math.cos(t*.48)+pan*.62,z+.12*Math.sin(t*.7)];
  const aim=unit([-eye[0],-eye[1],2.07-eye[2]]);
  const base=unit(cross(aim,[0,0,1])),vertical=cross(base,aim);
  const roll=bank+.014*Math.sin(t*.5)+pan*.02;
  const right=base.map((value,i)=>value*Math.cos(roll)-vertical[i]*Math.sin(roll));
  const up=cross(right,aim);
  const origin=[cx+8*Math.cos(t*.64)+pan*8,cy+Math.sin(t*6.3)*.9+3*Math.sin(t*.78)];
  const focal=f*(1+.024*Math.sin(t*.58));
  const project=(X,Y,Z)=>{
   const q=[X-eye[0],Y-eye[1],Z-eye[2]],k=focal/dot(q,aim);
   return [origin[0]+dot(q,right)*k,320-origin[1]-dot(q,up)*k,k];
  };
  function camera({p,u}){
   gl.useProgram(p);
   gl.uniform3fv(u.eye,eye); gl.uniform3fv(u.forward,aim);
   gl.uniform3fv(u.right,right);gl.uniform3fv(u.up,up);
   gl.uniform2fv(u.origin,origin);
   gl.uniform1f(u.focal,focal); gl.uniform1f(u.clock,t);gl.uniform1f(u.travel,travel);
   gl.uniform1i(u.scene,scene);
  }
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.DEPTH_TEST);camera(cosmos);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enable(gl.DEPTH_TEST);camera(engine);
  draw(travel);
  composite(t,scene,project);
 };
}
