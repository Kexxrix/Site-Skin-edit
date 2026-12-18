/* Ocean Paradise | Blender's three reef species in real time. No textures or pose sheets. */
(() => {
  'use strict';
  const file = new URL('reef3d/reef.bin', document.currentScript.src);
  const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 cage;
layout(location=1) in vec4 packedNormal;
layout(location=2) in vec2 uv;
uniform mat4 mvp;
uniform mat3 rotation;
uniform float phase;
out vec3 surface;
out vec3 normal;
out vec2 patchUV;
flat out int part;
mat2 spin(float a){
  float c=cos(a), s=sin(a);
  return mat2(c,s,-s,c);
}
void main(){
  // The stored rest pose uses Blender coordinates. Bend each transverse ring
  // around the tangent of a wave travelling from the gills to the caudal fin.
  vec3 p=cage.xyz*1.1;
  vec3 n=packedNormal.xyz/127.;
  surface=p;
  part=int(packedNormal.w);
  patchUV=uv;
  // Pinch the first and last body rings closed for frontal and rear views.
  if(part==0 && uv.x<.00001){p.yz=vec2(0.,.003);n=vec3(-1.,0.,0.);}
  if(part==0 && uv.x>.99999)p.y=0.;
  float t=phase*6.28318530718;
  float a=(p.x+1.04)/2.09;
  float phi=t-3.7*a;
  float amp=.029+.365*a*a*a;
  float bend=.523*a*a*sin(phi)-1.77*amp*cos(phi);
  mat2 ring=spin(bend);
  p.xy=vec2(p.x-.102*a*a*a*a*sin(phi)*sin(phi),amp*sin(phi))+ring*vec2(0.,p.y);
  n.xy=ring*n.xy;
  float f=cage.w;
  if(part==3||part==4){
    p.x-=f*f*.074*(1.+sin(t+1.06));
    p.y+=f*.120*sin(t+.852);
    p.z+=abs(f)*.076*cos(t+1.2);
    n.xy=spin(sign(f)*.38*sin(t+.852))*n.xy;
    n.yz=spin(.32*cos(t+1.2))*n.yz;
  }
  p.z+=cos(t*2.-.43)*.015*a;
  mat2 roll=spin(.089*cos(t-.52)), yaw=spin(.109*sin(t-.65));
  p.yz=roll*p.yz;
  p.xy=yaw*p.xy;
  n.yz=roll*n.yz;
  n.xy=yaw*n.xy;
  normal=rotation*vec3(-n.x,n.z,-n.y);
  gl_Position=mvp*vec4(vec3(-p.x,p.z,-p.y)*.482,1.);
}`;
  const fragment = `#version 300 es
precision highp float;
in vec3 surface;
in vec3 normal;
in vec2 patchUV;
flat in int part;
uniform int species;
uniform float time;
uniform float opacity;
uniform float fog;
uniform vec3 tint;
out vec4 fragment;

// SDF paint stays attached to the 3D skin even when the animal turns.
const vec3 midnight=vec3(.018,.043,.108);
const vec3 cream=vec3(1.,.993,.956);
const vec3 saffron=vec3(1.,.806,.016);
const vec3 tangerine=vec3(1.,.312,.016);
float sat(float a){return clamp(a,0.,1.);}
float sq(float a){return a*a;}
float dab(float d,float w){return 1.-smoothstep(-w,w,d);}
vec3 body(float aa){
  float x=surface.x, z=surface.z;
  vec3 c;
  if(species==0){
    c=mix(vec3(1.,.416,.007),vec3(1.,.922,.02),sat(.642+.71*z));
    c=mix(c,vec3(1.,.671,.029),.14*(1.+sin(82.*z+sin(x*3.4))));
    c=mix(c,vec3(1.,.995,.91),sat(1.-sq(sq((x-.481)/.084))-sq((z-.029)/.022)));
    c=mix(c,vec3(1.,.949,.514),sat(.09-z));
  }else if(species==1){
    c=mix(vec3(1.,.568,.064),vec3(.988,.218,.014),sat(.52+z*1.15));
    float d=min(abs(x+.56-.57*z+.030*sin(z*12.))-.080,
      min(abs(x+.012-.010*sin(z*21.)+.115*exp(-65.*sq(z-.065)))-.098,
          abs(x-.535+.25*z)-.045));
    c=mix(c,vec3(.082,.056,.084),dab(d-.041,aa));
    c=mix(c,vec3(.983,.998,1.),dab(d,aa));
  }else{
    c=mix(vec3(.059,.682,1.),vec3(.098,.208,.961),sat(.7+z*1.3));
    float lower=mix(-.04-.22*sq(x-.11),-.081+.018*cos(8.*x),smoothstep(.02,.34,x));
    float bar=min(min(z-lower,.378-.61*sq(x+.18)-z),
                  min(.74-x,x+.824-.77*sq(z-.15)));
    float island=sq((x+.201)/.271)+sq((z-.107+.046*(x+.22))/.075);
    float rim=min(bar,(island-1.)*.064);
    c=mix(c,vec3(.021,.048,.120),dab(-rim,aa));
    c=mix(c,vec3(.042,.758,1.),.48*exp(-180.*sq(z+.21)));
    c=mix(c,vec3(.185,.668,.947),.68*exp(-sq((.052-abs(z-.021))*98.)-sq((x-.55)*10.)));
  }
  float gill=(species==1?-.63:-.56)-sq(z-.03)*1.98;
  c*=1.-.34*exp(-sq((x-gill)*52.))*sat((.192-abs(z-.019))*21.);
  // Lateral scales catch the sun; filter the highest spatial frequencies away at distance.
  float sz=z-.35*x*z+.048*x*x;
  float pulse=152.*x+.82*cos(sz*84.);
  float scales=smoothstep(-.59,-.39,x)*(1.-smoothstep(.007,.022,aa));
  float sc=pow(abs(cos(89.*sz)),3.);
  c*=1.+scales*(.043*sin(pulse)*cos(sz*91.)+.027*cos(166.*sz+19.*x));
  c=mix(c,vec3(.67,.92,1.),scales*sat(.50*cos(pulse)-.27)*sc*.76);
  if(species!=2){
    c=mix(c,vec3(.87,.95,1.),.20*exp(-sq((z-.014+.093*sq(x+.31))*42.))*smoothstep(-.56,-.46,x));
  }
  float snout=z-.003-1.82*sq(x+1.027);
  c=mix(c,vec3(.165,.061,.036),.83*dab(abs(snout)-.008,aa*.8)*(1.-smoothstep(-.939,-.881,x)));
  c=mix(c,vec3(.082,.072,.054),.70*exp(-sq((x+.891)*71.)-sq((z-.081)*91.)));
  return c;
}
vec3 fin(float aa){
  float u=patchUV.x,v=patchUV.y;
  vec3 c;
  float sine=sin((part==1?120.:part==2?92.:49.)*u);
  float rates=sat(1.-aa*22.);
  float rib=sine*rates;
  if(part==1){
    c=mix(vec3(.947,.526,.003),vec3(1.,.956,.098),.50+v*.28-.067*rib);
    if(species==1){
      c=mix(tangerine,midnight,smoothstep(.415,.55,v-.026*rib));
      c=mix(c,cream,smoothstep(.87,.96,v));
    }else if(species==2){
      c=mix(vec3(.057,.347,.994),midnight,smoothstep(.41,.67,v));
      c=mix(c,vec3(.172,.839,1.),smoothstep(.87,.98,v));
    }
  }else if(part==2){
    float q=abs(u*2.-1.);
    c=mix(vec3(1.,.595,.008),saffron,sat(v+.105));
    if(species==1){
      c=mix(tangerine,midnight,smoothstep(.602,.704,v));
      c=mix(c,cream,smoothstep(.888,.968,v));
    }else if(species==2){
      c=mix(saffron,midnight,smoothstep(.72,.854,q));
      c=mix(c,midnight,1.-smoothstep(0.,.134,v-.11*q));
      c=mix(c,vec3(.172,.839,1.),smoothstep(.951,1.,q));
    }
    c=mix(c,cream,smoothstep(.93,1.,v));
  }else{
    c=species==0?vec3(1.,.67,.06):species==1?tangerine:midnight;
    if(part==4&&species==1)c=midnight;
    if(species==1)c=mix(c,midnight,smoothstep(.62,.733,v));
    if(species==2)c=mix(c,saffron,smoothstep(.588,.724,v));
    else c=mix(c,cream,smoothstep(.89,.983,v));
  }
  return c*(.955+.067*rib);
}
vec3 eyes(){
  vec2 xy=sin(patchUV.x*3.14159)*vec2(cos(patchUV.y*6.283185),sin(patchUV.y*6.283185));
  float d=length(xy);
  vec3 iris=species==2?vec3(.68,.314,.068):vec3(1.,.544,.074);
  vec3 c=mix(vec3(.012,.019,.051),iris,smoothstep(.556,.655,d));
  c=mix(c,midnight,smoothstep(.811,.904,d));
  c+=vec3(.01,.15,.23)*exp(-15.*(sq(xy.x)+sq(xy.y+.41)));
  c=mix(c,vec3(1.),1.-smoothstep(.102,.246,length(xy-vec2(-.198,.25))));
  return mix(c,vec3(.89,.956,1.),1.-smoothstep(.031,.132,length(xy-vec2(.221,.44))));
}
void main(){
  vec3 n=normal*inversesqrt(max(dot(normal,normal),1.e-7));
  float aa=clamp(length(fwidth(surface.xz))*.44,.004,.032);
  if((part==0||part==5)&&n.z<-.04)discard;
  if(n.z<0.)n=-n;
  vec3 pigment=part==0?body(aa):part==5?eyes():fin(aa);
  vec3 light=normalize(vec3(-.345,.826,.436));
  float sun=dot(n,light);
  float band=smoothstep(-.79,.63,sun);
  vec3 color=pigment*mix(vec3(.475,.625,.78),vec3(1.092,1.098,1.118),band);
  float sheen=pow(max(0.,dot(n,normalize(vec3(-.18,.63,.754)))),19.);
  float fresnel=sq(1.-sat(n.z));
  float k=.795*time;
  float a=surface.x*10.32+surface.z*6.33+k;
  float b=surface.x*4.26-surface.z*11.25-.63*k;
  float streak=sin(a+.894*cos(b+.51*k))+sin(b-.65*cos(a-.86*k));
  float pool=pow(max(.0,1.-abs(streak)*.96),5.)*sat(.36+sun);
  if(part!=5){
    color+=vec3(.165,.225,.256)*(sheen*.61+pool*.59);
    color+=vec3(.066,.175,.247)*fresnel;
  }else color+=vec3(.22,.32,.44)*sheen;
  fragment=vec4(mix(clamp(color,0.,1.),tint,fog),opacity);
}`;

  window.OceanReef3D = async function OceanReef3D(gl) {
    const response = await fetch(file);
    if (!response.ok) throw Error('Reef mesh HTTP ' + response.status);
    const bytes = await response.arrayBuffer();
    const header = new DataView(bytes);
    if (header.getUint32(0) !== 0x52454632) throw Error('Reef mesh version');
    if (gl.isContextLost()) throw Error('Reef WebGL context unavailable');
    const program = gl.createProgram();
    const shaders=[];
    for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      shaders.push(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      if (gl.isContextLost()) throw Error('Reef WebGL context interrupted');
      const details = shaders.map(s=>gl.getShaderInfoLog(s)).join('\n');
      const info = gl.getProgramInfoLog(program);
      for (const shader of shaders) gl.deleteShader(shader);
      gl.deleteProgram(program);
      throw Error('Reef shader ' + info + details);
    }
    for (const shader of shaders) gl.deleteShader(shader);
    const u={};
    for (const key of ['mvp','rotation','phase','species','time','opacity','fog','tint']) {
      u[key]=gl.getUniformLocation(program,key);
    }
    const rotation=new Float32Array([1,0,0,0,1,0,0,0,1]);
    const tint=new Float32Array([.025,.47,.68]);
    const meshes = new Map();
    let pos=4;
    for (const name of ['yellow','clown','blue']) {
      const count=header.getUint32(pos,true), indices=header.getUint32(pos+4,true);
      pos+=8;
      const vao=gl.createVertexArray(), vbo=gl.createBuffer(), ebo=gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
      gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(bytes,pos,count*16),gl.STATIC_DRAW);
      pos+=count*16;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0,4,gl.SHORT,true,16,0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1,4,gl.BYTE,false,16,8);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2,2,gl.UNSIGNED_SHORT,true,16,12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ebo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(bytes,pos,indices),gl.STATIC_DRAW);
      pos+=indices*2;
      meshes.set(name,{vao,vbo,ebo,indices,species:meshes.size});
    }
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER,null);
    return {
      draw(species,params) {
        const mesh=meshes.get(species);
        if (!mesh || params.opacity<=0) return;
        gl.useProgram(program);
        gl.bindVertexArray(mesh.vao);
        gl.uniformMatrix4fv(u.mvp,false,params.mvp);
        gl.uniformMatrix3fv(u.rotation,false,params.rotation || rotation);
        gl.uniform1f(u.phase,params.phase || 0);
        gl.uniform1f(u.time,params.time || 0);
        gl.uniform1i(u.species,mesh.species);
        gl.uniform1f(u.opacity,params.opacity ?? 1);
        gl.uniform1f(u.fog,params.fog || 0);
        gl.uniform3fv(u.tint,params.tint || tint);
        gl.drawElements(gl.TRIANGLES,mesh.indices,gl.UNSIGNED_SHORT,0);
        gl.bindVertexArray(null);
      },
      dispose() {
        meshes.forEach(({vao,vbo,ebo})=>{
          gl.deleteVertexArray(vao);
          gl.deleteBuffer(vbo);
          gl.deleteBuffer(ebo);
        });
        meshes.clear();
        gl.deleteProgram(program);
      }
    };
  };
})();

