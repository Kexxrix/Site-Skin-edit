/* Ocean Paradise | a moving vertical section through the reef.
   All distances are in world units. The current runs along X, Y is up. */
(() => {
  'use strict';
  const {sin,cos,PI,floor,exp,min,max,sqrt}=Math;
  const tau=2*PI, period=128, speed=.194, focal=1.86;
  function randomStream(seed) {
    return () => {
      seed = (Math.imul(1664525,seed)+1013904223)>>>0;
      return seed / 4294967296;
    };
  }
  // A texture of ridges in the refracted light field. Wrapped feature cells make
  // the noise and its derivative continuous over the length of the swim.
  function lightField(gl) {
    const n=512, data=new Uint8Array(n*n*4), rng=randomStream(9794);
    const nn=12, seeds=Array.from({length:nn*nn},()=>[.1+.8*rng(),.1+.8*rng()]);
    for(let j=0,k=0;j<n;j++) for(let i=0;i<n;i++,k+=4){
      const x=nn*i/n,y=nn*j/n;
      let a=4,b=4;
      for(let v=floor(y)-1;v<=floor(y)+1;v++) for(let u=floor(x)-1;u<=floor(x)+1;u++){
        const f=seeds[(v+nn)%nn*nn+(u+nn)%nn];
        const d=(u+f[0]-x)**2+(v+f[1]-y)**2;
        if(d<a){b=a;a=d}else if(d<b)b=d;
      }
      const e=sqrt(b)-sqrt(a);
      data[k]=255*(.65*exp(-e*33)+.35*exp(-e*8));
      data[k+1]=rng()*255;
      data[k+2]=min(255,sqrt(a)*264);
      data[k+3]=255;
    }
    const texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,n,n,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    return texture;
  }
  function program(gl, vertex, fragment) {
    const p=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const sh=gl.createShader(type);
      gl.shaderSource(sh, '#version 300 es\nprecision highp float; precision highp int;\n'+src);
      gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p,sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const uniforms={};
    for(const name of ['view','clock','drift','width','water','depthMap','style','gold']){
      uniforms[name]=gl.getUniformLocation(p,name);
    }
    return {p,uniforms};
  }
  const common = `
    uniform sampler2D water;
    uniform float clock,drift,gold;
    float grain(vec2 p){
      return texture(water,p*.061).g;
    }
    float glow(vec2 p){
      vec2 wiggle=.019*vec2(sin(p.y*3.2+clock)+sin(p.x*2.7+p.y*.9+clock*.56),
                             sin(p.x*3.7-clock*.8)+cos(p.y*3.4+p.x*.84-clock*.61));
      vec2 uv=p*.132+wiggle;
      float a=texture(water,uv+vec2(clock*.005,.0)).r;
      float b=texture(water,uv.yx*1.4-vec2(.009,.006)*clock+.7*wiggle.yx).r;
      return (a*1.7+b)*(.37+.69*texture(water,uv*.58+clock*.008).b);
    }
    float rays(vec3 dir) {
      float a=(dir.x+.32)/(dir.y+.84);
      float phase=.16*clock;
      float wave=sin(31.*a+sin(14.*a+phase))*sin(6.8*a-.44+phase);
      float b=textureLod(water,vec2(a*.18+clock*.0011,.17+clock*.002),2.1).g;
      return (.4+.35*wave+.9*b*b+.13*sin(a*118.+phase*2.))*(.31+.82*exp(-a*a*3.));
    }
    vec3 ocean(vec3 d) {
      float h=smoothstep(-.34,.52,d.y);
      vec3 c=mix(vec3(.011,.174,.44),vec3(.005,.68,.85),h);
      float light=exp(-5.2*pow(abs((d.x+.31)*.77),2.)-3.*pow(abs(d.y-.61),2.));
      c+=vec3(.04,.21,.17)*light;
      c+=vec3(.25,.39,.36)*rays(d)*(.07+1.12*h*h);
      return c+gold*vec3(.22,.11,.0)*light;
    }
    vec3 fogged(vec3 color, vec3 pos, float start){
      vec3 dir=normalize(pos);
      float amount=1.-exp(-max(0.,length(pos)-start)*.095);
      return mix(color, ocean(dir),clamp(amount,0.,1.));
    }
  `;
  const skyVS = `
    out vec2 screen;
    void main(){
      screen=vec2(gl_VertexID==1 ? 3. : -1.,gl_VertexID==2 ? 3. : -1.);
      gl_Position=vec4(screen,.99999,1.);
    }`;
  const skyFS = common+`
    in vec2 screen;
    uniform float width;
    out vec4 pixel;
    void main(){
      vec3 dir=normalize(vec3(screen.x*width,screen.y, -1.86));
      pixel=vec4(ocean(dir),1.);
    }`;
  const groundHeight=`
    float floorY(vec2 xz) {
      float x=xz.x*.04908738521, z=xz.y;
      return -2.59+.18*sin(7.*x+z*.68)+.16*cos(5.*x-z*.91)+.055*sin(22.*x+z*.46)+.08*cos(z*1.72);
    }`;
  const waterVS=groundHeight+`
    layout(location=0) in vec2 corner;
    out vec3 pos;
    out vec2 coord;
    out vec2 slope;
    uniform mat4 view;
    uniform float clock,drift,width;
    uniform int style;
    void main(){
      float distance=2.15+44.*corner.y*corner.y;
      float x=corner.x*distance*width*.56;
      vec2 world=vec2(x+drift,-distance);
      float a=world.x*.04908738521;
      float h=style==1 ? 1.93+.075*sin(29.*a+world.y*1.47-clock*1.22)
                  +.046*cos(54.*a-world.y*3.3-clock*.84)
                  +.026*sin(126.*a+world.y*2.6+clock*1.64)
                  +.012*cos(184.*a-world.y*5.1-clock*1.9) : floorY(world);
      slope=(
           vec2(1.424,1.47)*.075*cos(29.*a+world.y*1.47-clock*1.22)
          -vec2(2.651,-3.3)*.046*sin(54.*a-world.y*3.3-clock*.84)
          +vec2(6.185,2.6)*.026*cos(126.*a+world.y*2.6+clock*1.64)
          -vec2(9.032,-5.1)*.012*sin(184.*a-world.y*5.1-clock*1.9));
      pos=vec3(x,h,-distance);
      coord=world;
      gl_Position=view*vec4(pos,1.);
    }`;
  const waterFS=common+groundHeight+`
    in vec3 pos;
    in vec2 coord;
    in vec2 slope;
    uniform sampler2D depthMap;
    uniform int style;
    out vec4 pixel;
    void main(){
      vec3 d=normalize(pos);
      vec2 p=coord;
      vec3 c;
      if(style==1) {
        // Looking up through wind ripples and longer rolling swell.
        float t=clock;
        vec2 n=-slope;
        vec2 q=p*vec2(.63,.84);
        vec2 twist=.055*vec2(cos(5.2*q.y+t)+sin(4.4*q.x-t),sin(q.x*5.+1.2*t));
        vec2 rip=vec2(texture(water,q*.16+twist*.32+vec2(.014*t,0.)).b,
                      texture(water,q.yx*.22+twist.yx*.6-vec2(0.,.021*t)).b);
        n+=(rip-.48)*.49;
        n+=.19*(texture(water,q*.79+twist*1.3+vec2(.012*t,.0)).gb-.45);
        float ca=texture(water,q*.18+twist+n*.063).r;
        float facets=clamp(.48+n.y*1.64-n.x*.47,0.,1.);
        float L=exp(-pow(abs(d.x+.28+n.x*.54),2.)*22.-pow(abs(.57-d.y+n.y*.32),2.)*19.);
        c=mix(vec3(.018,.31,.62),vec3(.05,.81,.91),facets);
        c+=vec3(.27,.4,.47)*ca+vec3(.8,.85,.82)*pow(facets,6.)*.38;
        c+=vec3(.9,.86,.66)*L*(.24+.78*facets+ca);
        c=mix(ocean(d),c,smoothstep(.123,.41,d.y)*.94);
      } else {
        float y=floorY(p);
        vec3 n=normalize(vec3(y-floorY(p+vec2(.05,0.)),.05,y-floorY(p+vec2(0.,.05))));
        float s=sin(p.y*23.+p.x*1.5707963+sin(p.x*2.55254)*2.1+sin(3.*p.y));
        float v=.86+.14*s+.21*grain(p*3.)+.09*grain(p*18.);
        float irr=.86+.25*dot(n,vec3(.42,.84,.22));
        float ao=texture(depthMap,vec2((p.x+.045)/128.,-p.y/40.)).r;
        c=mix(vec3(.19,.59,.74),vec3(.94,.96,.76),.36+.3*s+.13*grain(p));
        c*=v*irr;
        c+=glow(p)*vec3(.44,.45,.39);
        c=mix(c,vec3(.01,.20,.29),ao*.91);
        c=fogged(c,pos,4.);
      }
      pixel=vec4(c,1.);
    }`;

  const reefVS=`
    layout(location=0) in vec3 vertex;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec3 color;
    layout(location=3) in float sway;
    layout(location=4) in vec4 anchor;
    layout(location=5) in vec4 variation;
    uniform float clock,drift;
    uniform mat4 view;
    out vec3 pos,nrm,base;
    out float height;
    void main(){
      vec3 v=vertex;
      float a=variation.x;
      mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
      v.xz=turn*v.xz;
      float x=anchor.x+drift;
      float phase=clock*1.42+2.0125828*x+1.71*anchor.z+v.y*2.3;
      v.xz+=sway*vec2(.082+.116*sin(phase),.09*cos(phase*.89));
      pos=anchor.xyz+anchor.w*v;
      nrm=normal;
      nrm.xz=turn*nrm.xz;
      base=color*variation.yzw;
      height=v.y;
      gl_Position=view*vec4(pos,1.);
    }`;
  const reefFS=common+`
    in vec3 pos,nrm,base;
    in float height;
    uniform int style;
    out vec4 pixel;
    void main(){
      vec3 v=normalize(-pos);
      vec3 n=normalize(nrm);
      if(dot(n,v)<0.) n=-n;
      vec3 l=normalize(vec3(-.48,.86,.33));
      vec3 p=pos+vec3(drift,0.,0.);
      vec2 uv=p.xz+p.y*vec2(.46,.28);
      float light=glow(uv);
      float a=dot(l,n);
      float rim=pow(1.-max(0.,dot(n,v)),3.);
      float ambient=smoothstep(-.08,.63,height);
      vec3 c=base;
      if(style==1){
        vec2 rock=vec2(p.x+p.z*.23,p.z-p.y*.82);
        float s=texture(water,rock*.24).b;
        float grainy=grain(rock*1.5)+.78*grain(rock*6.)+.55*grain(rock*16.);
        c*=vec3(.38,.54,.69)+vec3(.73,.68,.5)*(s*.47+grainy*.49);
        c+=vec3(.11,.12,.018)*smoothstep(.48,.9,n.y)*s;
        light*=.57;
      }
      c*=vec3(.29,.46,.64)+vec3(1.,.93,.78)*max(.0,a)*.84+.26*ambient;
      c*=.64+.36*ambient;
      c+=vec3(.09,.34,.41)*rim*(.56+.64*ambient);
      c+=vec3(.38,.81,.85)*light*(.33+.77*max(a,0.))*(.33+.66*ambient);
      c+=vec3(.06,.14,.15)*pow(max(0.,dot(normalize(l+v),n)),12.);
      c+=gold*vec3(.12,.05,.0)*max(0.,a);
      pixel=vec4(fogged(c,pos,6.),1.);
    }`;
  function floorLevel(x,d) {
    const a=x*tau/period;
    return -2.59+.18*sin(7*a-d*.68)+.16*cos(5*a+d*.91)+.055*sin(22*a-d*.46)+.08*cos(d*1.72);
  }
  // Rock surface sampled on the sphere. Periodic noise deforms the silhouette,
  // the finite difference normal follows smaller pockets in the limestone.
  function limestone(seed){
    const positions=[],normals=[],indices=[],colors=[];
    const u=23,v=15;
    function point(a,b){
      const x=cos(a)*cos(b), y=sin(b), z=sin(a)*cos(b);
      const w=1+.12*sin(x*5+y*4+seed)*cos(z*5-y*4)+.07*sin(x*8-y*9+z*9-seed)+.052*cos(x*17+z*10-y*5);
      return [x*.86*w+y*.08,.41+.47*y*w,z*.75*w];
    }
    for(let j=0;j<=v;j++) for(let i=0;i<=u;i++){
      const a=tau*i/u,b=PI*(j/v-.5), p=point(a,b);
      const aa=point(a+.025,b*.9999),ab=point(a-.025,b*.9999);
      const ba=point(a,b+.025),bb=point(a,b-.025);
      const [x,y,z]=aa.map((n,k)=>n-ab[k]),[r,s,t]=ba.map((n,k)=>n-bb[k]);
      const m=s*z-t*y,n=t*x-r*z,h=r*y-s*x, len=Math.hypot(m,n,h);
      normals.push(m/len,n/len,h/len);
      positions.push(...p);
      const f=.5+.5*sin(8*p[0]+seed+3*p[1])*sin(7*p[2]+3*p[1]);
      colors.push(.06+.22*f,.18+.22*f,.22+.17*f);
      if(i&&j){const k=j*(u+1)+i; indices.push(k-u-2,k-1,k,k-u-2,k,k-u-1)}
    }
    return {positions:new Float32Array(positions),normals:new Float32Array(normals),colors:new Float32Array(colors),sway:new Float32Array(positions.length/3),indices:new Uint32Array(indices)};
  }
  function garden(){
    const rand=randomStream(20614), pick=a=>a[floor(rand()*a.length)];
    const objects={};
    const shadowWidth=1024,shadowHeight=320,shadows=new Uint8Array(shadowWidth*shadowHeight);
    function shadow(x,d,radius){
      const x0=x*8,d0=d*8,r=radius*8;
      for(let j=max(0,floor(d0-r));j<min(shadowHeight,d0+r);j++) for(let i=floor(x0-r);i<=x0+r;i++){
        const k=j*shadowWidth+((i+shadowWidth)%shadowWidth);
        const w=exp(-3.4*((x0-i)**2+(d0-j)**2)/(r*r));
        shadows[k]=min(255,shadows[k]+w*310);
      }
    }
    const colors=[[1,.94,.9],[1,.69,1.15],[1.12,1.1,.66],[.72,1.13,1.09],[1.25,.84,.65],[1.13,1,1.05]];
    function put(kind,x,y,d,size,angle=rand()*tau,tone=pick(colors)){
      const light=.78+rand()*.41;
      (objects[kind]??=[]).push([(x+period)%period,y,-d,size,angle,tone[0]*light,tone[1]*light,tone[2]*light]);
    }
    function outcrop(x,d,r,hero,far){
      const y=floorLevel(x,d);
      const rock=()=>rand()>.5?'karst':'stone';
      shadow(x,d,r*2.15);
      put(rock(),x,y-r*.16,d,r);
      const shells=far?1:4+floor(rand()*4);
      const primary=hero||pick(['staghorn','fan','branch','sponge','plate','grass']);
      if(far) put(primary,x,y+.5*r,d,r*(.36+rand()*.41));
      else if(primary==='fan') put(primary,x,y+.45*r,d,r*(.88+rand()*.48),rand()*1.3-.65);
      else put(primary,x,y+.44*r,d,r*(.55+rand()*.54));
      if(!far){
        for(let j=0;j<3;j++){
          const s=r*(.51+.33*rand()),dx=(rand()-.5)*r*.98;
          put(pick(['plate','plate','boulder','staghorn']),x+dx,y+r*(.23+j*.105),d-r*(.45-.04*j),s);
        }
      }
      for(let i=0;i<shells;i++){
        const a=tau*i/shells, s=r*(.23+rand()*.47);
        const X=x+cos(a)*r*(.66+.41*rand()),D=d+sin(a)*r*.7;
        const Y=floorLevel(X,D);
        put(rock(),X,Y-.195*s,D,s);
        shadow(X,D,s*1.8);
        if(!far){
          const name=pick(['staghorn','sponge','branch','anemone','boulder','plate','grass',primary]);
          put(name,X,Y+.31*s,D,s*(.56+rand()*.84),name==='fan'?.64-rand():rand()*tau);
          if(rand()<.41)put(pick(['grass','anemone','plate']),X+s*.36,Y+.125*s,D-s*.32,s*.6);
        }
      }
    }
    // Independently spaced banks, occasional pinnacles and patches of open sand.
    for(let i=0;i<23;i++){
      const x=i*period/23+rand()*2.6;
      outcrop(x,16+rand()*8,2.45+rand()*2.55,pick(['fan','branch','plate','grass','sponge','staghorn']),true);
      outcrop(x+2.3,13+rand()*3,1.1+rand()*1.4,null,true);
    }
    for(let i=0;i<36;i++){
      const x=i*period/36+rand()*1.72;
      outcrop(x,8.2+rand()*3.4,.83+rand()*1.32);
    }
    for(let i=0;i<30;i++){
      const x=i*period/30+rand()*2.34;
      outcrop(x,4.8+rand()*1.89,.51+rand()*1.01);
    }
    for(let i=0;i<700;i++){
      const x=rand()*period,d=4.05+rand()*9,r=.06+rand()**2*.46;
      shadow(x,d,r*1.75);
      put(pick(['grass','grass','karst','stone','stone','branch','boulder','anemone']),x,floorLevel(x,d)-.13*r,d,r);
    }
    // Fan colonies grow up through low shelves, with irregular arcs of polyps
    // and tube sponges at the foot of each outcrop.
    for (const [x,d,r] of [[-1.08,5.48,1.32],[4.86,7.32,1.28],[12,5.34,1.15],[23,7.25,1.8],
          [35,6,1.47],[43,6.32,1.6],[60,7.81,1.8],[71,6.3,1.72],[83,7,1.5],[101,5.63,1.36],[117,6.1,1.7]]){
      const y=floorLevel(x,d);
      shadow(x,d,r*1.85);
      put('karst',x,y-.21*r,d,r);
      const front=d<6.5;
      put(front?'fan':'branch',x,y+.46*r,d,r*(front?1.17:.94),.32-rand()*.78,front?[1.4,.69,.65]:[1.17,.83,1.1]);
      put(front?'fan':'sponge',x-r*.46,y+.15*r,d-.11*r,r*.73,-.35,[1.36,.96,.78]);
      put('plate',x+r*.24,y+.24*r,d-.39*r,.96*r,1.2,[1.3,1.17,.66]);
      for(let j=0;j<14;j++){
        const a=rand()*PI, size=(.26+rand()*.39)*r;
        const X=x+cos(a)*r*(.61+.25*rand()),D=d-sin(a)*r*(.54+.27*rand());
        const Y=floorLevel(X,D);
        const name=pick(['branch','sponge','staghorn','anemone','grass']);
        put('stone',X,Y-size*.16,D,size*.78);
        put(name,X,Y+size*.14,D,size,rand()*tau,[1.22,.96,.82]);
        shadow(X,D,size);
      }
    }
    return {objects,shadows,shadowWidth,shadowHeight};
  }
  function grid(nx,ny){
    const points=[],indices=[];
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
      points.push(2*i/nx-1,j/ny);
      const k=j*(nx+1)+i;
      if(i&&j)indices.push(k-nx-2,k-1,k,k-nx-2,k,k-nx-1);
    }
    return {points:new Float32Array(points),indices:new Uint32Array(indices)};
  }

  function attribute(gl,index,values,size){
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,values,gl.STATIC_DRAW);
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index,size,gl.FLOAT,false,0,0);
  }
  function mesh(gl,indices){
    const vao=gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    return vao;
  }
  function bank(gl,geometry,items,stone){
    const vao=mesh(gl,geometry.indices);
    attribute(gl,0,geometry.positions,3);
    attribute(gl,1,geometry.normals,3);
    attribute(gl,2,geometry.colors,3);
    attribute(gl,3,geometry.sway,1);
    const store=new Float32Array(items.length*8);
    const instances=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,instances);
    gl.bufferData(gl.ARRAY_BUFFER,store.byteLength,gl.DYNAMIC_DRAW);
    for(let i=4;i<=5;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,(i-4)*16);
      gl.vertexAttribDivisor(i,1);
    }
    return (eye,halfAngle,style)=>{
      let count=0;
      for(const obj of items){
        const x=(obj[0]-eye+period*1.5)%period-period*.5;
        if(Math.abs(x)>-obj[2]*halfAngle+obj[3]*(1+halfAngle)) continue;
        if(obj[1]+obj[3]*1.15 < (obj[2]-obj[3])/focal)continue;
        store.set(obj,count*8);
        store[count*8]=x;
        count++;
      }
      if(!count)return;
      gl.uniform1i(style,stone?1:0);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,instances);
      gl.bufferSubData(gl.ARRAY_BUFFER,0,store,0,count*8);
      gl.drawElementsInstanced(gl.TRIANGLES,geometry.indices.length,gl.UNSIGNED_INT,0,count);
    };
  }

  // Sunlit plankton drift in world space. Depth testing keeps specks behind
  // the reef and the light fades as the current carries them overhead.
  const moteVS=`
    uniform mat4 view;
    uniform float clock,drift;
    out float brightness;
    float hash(float v){return fract(sin(v*12.228)*1047.268);}
    void main(){
      float i=float(gl_VertexID)+1.;
      float r=hash(i),s=hash(i*4.67);
      float z=1.2+9.6*hash(i*.364);
      float y=fract(hash(i*.675)+clock*(.008+.022*r));
      float x=mod(30.*s-drift+sin(clock*.44+27.*r)*.086,30.)-15.;
      gl_Position=view*vec4(x,4.8*y-2.7,-z,1.);
      gl_PointSize=min(6.,1.24+6.*r/z);
      brightness=(.31+.15*cos(clock*1.6+i))*(1.-.4*r)*sin(y*3.141593);
    }`;
  const moteFS=`
    in float brightness;
    out vec4 pixel;
    void main(){
      float d=length(gl_PointCoord-.5);
      pixel=vec4(.84,1.,1.,brightness*(1.-smoothstep(.09,.49,d)));
    }`;
  window.OceanLagoon = function(gl){
    const backdrop=program(gl,skyVS,skyFS), sheet=program(gl,waterVS,waterFS), reef=program(gl,reefVS,reefFS);
    const plankton=program(gl,moteVS,moteFS);
    const waves=grid(196,128), water=mesh(gl,waves.indices);
    attribute(gl,0,waves.points,2);
    const {objects,shadows,shadowWidth,shadowHeight}=garden();
    const colony=window.OceanCorals();
    const rocks={karst:limestone(1),stone:limestone(3.4)};
    const banks=Object.entries({...rocks,...colony}).map(([name,g])=>bank(gl,g,objects[name],name in rocks));
    const light=lightField(gl);
    const depth=gl.createTexture();
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,depth);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,shadowWidth,shadowHeight,0,gl.RED,gl.UNSIGNED_BYTE,shadows);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindVertexArray(null);

    const projection=new Float32Array([1,0,0,0,0,focal,0,0,0,0,-1.002,-1,0,0,-.2002,0]);
    function use(shader,time,aspect,gold){
      const u=shader.uniforms;
      gl.useProgram(shader.p);
      gl.uniform1i(u.water,0);
      gl.uniform1i(u.depthMap,1);
      gl.uniform1f(u.clock,time);
      gl.uniform1f(u.drift,time*speed);
      gl.uniform1f(u.width,aspect);
      gl.uniform1f(u.gold,gold);
      gl.uniformMatrix4fv(u.view,false,projection);
      return u;
    }
    return (time,aspect,gold)=>{
      projection[0]=focal/aspect;
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D,light);
      gl.bindVertexArray(null);
      use(backdrop,time,aspect,gold);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);
      const sheetU=use(sheet,time,aspect,gold);
      gl.bindVertexArray(water);
      for (const style of [0,1]){
        gl.uniform1i(sheetU.style,style);
        gl.drawElements(gl.TRIANGLES,waves.indices.length,gl.UNSIGNED_INT,0);
      }
      const reefU=use(reef,time,aspect,gold);
      for(const draw of banks) draw((time*speed)%period,aspect/focal,reefU.style);
      gl.bindVertexArray(null);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      use(plankton,time,aspect,gold);
      gl.drawArrays(gl.POINTS,0,1060);
      gl.depthMask(true);
      return projection;
    };
  };
})();
