/* WebGL card renderer for the two side-by-side comparison pages. */
(() => {
  'use strict';
  const menu = document.querySelector('.e-portals');
  const gallery = document.querySelector('.e-features');
  const review = document.getElementById('gallery-compare');
  const reviewing = !!review;
  const optimized = 'gallery-v2.bin', selectors = 'portals-v2.bin';
  const base = new URL('.',document.currentScript.src);
  const hero = document.querySelector('.e-hero');
  if(!reviewing)return;
  const buffer = document.createElement('canvas');
  const gl = buffer.getContext('webgl2', {alpha:true, antialias:true});
  if (!gl) {
    if(gallery)gallery.dataset.render='fallback';
    if(reviewing)review.dataset.render='fallback';
    return;
  }

  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 point;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 finish;
    uniform vec4 spin, camera;
    uniform vec3 origin;
    uniform vec3 lens;
    out vec3 N,P,V;
    out float ao;
    flat out int material;
    vec3 rotate(vec3 v){
      return v+2.*cross(spin.xyz,cross(spin.xyz,v)+spin.w*v);
    }
    vec3 project(vec3 v) {
      v.xz=mat2(camera.x,-camera.y,camera.y,camera.x)*v.xz;
      v.yz=mat2(camera.z,camera.w,-camera.w,camera.z)*v.yz;
      return v;
    }
    void main(){
      P=point/12000.;
      V=project(rotate(P)+origin);
      N=project(rotate(normal));
      ao=finish.y/255.;
      material=int(finish.x);
      gl_Position=vec4(V.xy*lens.xy,-V.z*.19,1.-V.z/7.5);
      gl_Position.y+=lens.z*gl_Position.w;
    }`;

  const studio = `
    float strip(float z,float w,float b){return 1.-smoothstep(w,w+b,abs(z));}
    float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    vec3 studio(vec3 r,float rough,vec3 hue) {
      vec3 q=normalize(r+V*.29);
      float diag=dot(q,vec3(.69,.707,.15));
      vec3 env=vec3(.046,.055,.073)+.087*max(q.y,0.);
      env+=vec3(.74,.82,.93)*smoothstep(.49,.9,q.y);
      env+=vec3(1.31,1.37,1.39)*strip(diag-.37,.065,rough);
      env+=vec3(.81,.89,1.)*strip(diag+.58,.046,rough*.77);
      env+=vec3(1.54,1.58,1.63)*strip(q.x-.78,.048,rough);
      env+=vec3(1.6,1.6,1.64)*strip(q.x+.82,.115,rough);
      env+=vec3(.88,.94,1.14)*strip(q.y+.82,.062,rough*.65);
      env+=hue*(strip(q.y+.41,.05,rough)*.99+1.76*smoothstep(.38,.99,-q.z));
      return env;
    }
  `;

  const metal = `#version 300 es
    precision highp float;
    in vec3 N,P,V;
    in float ao;
    flat in int material;
    uniform vec2 drive;
    uniform int card;
    uniform bool rear;
    out vec4 pixel;
    // Finish order is shared with the workshop palette in build.py.
    const vec3 pigment[19]=vec3[19](
      vec3(.034,.041,.053),vec3(.077,.089,.108),vec3(.385,.409,.452),
      vec3(.763,.803,.855),vec3(.47,.197,.063),vec3(.93,.19,.01),
      vec3(1.,.206,.003),vec3(1.,.568,.052),vec3(.49,.51,.56),
      vec3(.91,.56,.209),vec3(.651,.658,.692),vec3(.165,.19,.23),
      vec3(.006,.55,1.),vec3(.12,.895,1.),vec3(.023,.029,.045),
      vec3(.957,.885,.783),vec3(.94,.022,.008),vec3(.018,.151,.631),vec3(.92,.978,1.)
    );
    ${studio}
    void main(){
      int m=material;
      float t=drive.x, power=drive.y;
      bool blue=card==2 || card==5;
      vec3 hue=blue?vec3(.012,.393,1.):vec3(1.,.238,.04);
      vec3 n=normalize(N), eye=normalize(vec3(0.,0.,7.5)-V);
      vec3 r=reflect(-eye,n);
      float facing=clamp(dot(n,eye),0.,1.);
      float fres=pow(1.-facing,3.);
      float radius=length(P.xy);
      float grain=hash(floor(gl_FragCoord.xy))-.5;
      float diffuse=.29+.71*max(0.,dot(n,normalize(vec3(-.44,.88,.71))));
      vec3 base=pigment[m];
      vec3 c;
      if(m==6||m==7||m==12||m==13||m==18) {
        float flux=.5+.5*sin(P.x*7.-P.y*4.+t*4.);
        if(rear) base=hue;
        if(card==1&&!rear&&m==6&&P.z>.33)base.g+=.18+.13*P.y;
        if(card==2&&m==12)flux=.28+.72*pow(.5+.5*sin(t*8.+P.x*5.),2.);
        c=base*(.91+.22*flux+.32*power);
        if(m==7||m==13)c+=vec3(.16,.15,.10)*flux;
        if(m==18)c=base*(.9+.15*diffuse);
      }else{
        float rough=m==3?.034:m==14?.27:m==10?.157:.093;
        vec3 env=studio(r,rough,hue);
        vec2 lathe=normalize(P.xy+vec2(.0001));
        float anisotropy=pow(abs(dot(lathe,normalize(vec2(.51,.84)))),8.);
        anisotropy+=.48*pow(abs(dot(lathe,normalize(vec2(.83,-.57)))),13.);
        float machining=sin(radius*257.+grain*1.8);
        float strength=m==14?.13:m==0?.44:m==1?.66:.95;
        c=base*(mix(vec3(diffuse),env+diffuse*.206,strength));
        if(card==1||card==3||rear){
          c+=base*anisotropy*facing*.91;
          c*=1.+machining*.083;
        }
        if(card==0 && !rear){
          float seams=1.-smoothstep(.91,.933,length(P));
          c=base*(.20+diffuse*.50+env*.34)+.16*env*strength;
          c+=vec3(.69,.53,.37)*pow(max(0.,dot(n,normalize(vec3(-.55,.49,.69)))),9.)*.62;
          c+=hue*(seams*.87+.39*pow(1.-facing,2.));
          c*=.84+.25*n.y+.033*sin(dot(P,vec3(96.,84.,58.))+grain*2.);
        }
        if(m==15){
          float cutoff=card==4?smoothstep(.03,.71,abs(V.y)):.44-.64*V.y;
          c=base*(.42+.43*diffuse+.105*env+.017*machining)*clamp(1.-.56*cutoff,.38,1.);
          c+=vec3(.27,.24,.25)*strip(V.y-.29*V.x-.14,.055,.24);
        }else if(m==16){
          c=vec3(.67,.004,.008)*(.58+.32*env)+vec3(.36,.009,.006)*diffuse;
          c+=vec3(.33,.145,.047)*strip(V.y-.07*V.x+.18,.025,.21);
        }else if(m==17){
          vec3 d=abs(P);
          float edge=max(min(d.x,d.y),min(max(d.x,d.y),d.z));
          float core=smoothstep(.27,.55,edge);
          c=base*(vec3(.26,.17,.23)+env*.21+core*core*.63);
          c+=hue*(.61*fres+.06*pow(1.-abs(n.z),3.));
          c+=vec3(.098,.34,.54)*strip(edge-.416,.012,.042)*core;
          c+=vec3(.066,.112,.21)*strip(dot(r,vec3(.82,.58,.15))-.34,.015,.073);
          c+=vec3(.08,.32,.58)*strip(edge-.407,.002,.012)*(.3+.7*abs(n.y));
        }else if(m==14){
          c+=vec3(.047,.054,.071)*env*diffuse;
        }
        c+=fres*vec3(.39,.44,.54)*(.5+.5*strength);
        c+=hue*(.23+.38*power)*pow(max(0.,dot(r,normalize(vec3(.48,-.68,-.53)))),4.);
        if(!rear){
          c+=hue*(.32+.25*power)*pow(max(.0,dot(n,normalize(vec3(-.84,-.39,.08)))),7.);
          c+=vec3(.89,.94,1.)*pow(max(0.,dot(r,normalize(vec3(-.39,.65,.77)))),36.)*.48;
        }
        c*=ao*(1.+grain*(m==14?.32:.082));
        c*=.91+.155*clamp(V.y,-1.,1.);
      }
      if(rear){
        float v=length(V.xy);
        float flash=.5+.5*cos(P.x*3.+P.y*1.1+t*2.);
        c*=mix(.10,.33,smoothstep(1.,1.99,v))*(.59+flash*.63);
        c+=hue*.067*flash;
      }
      c=min(c,vec3(.67)+.33*(1.-exp(-max(c-.67,0.)*3.)));
      pixel=vec4(c,1.);
    }`;

  const screen = `#version 300 es
    precision highp float;
    out vec2 uv;
    void main(){
      uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`;
  const optics = `#version 300 es
    precision highp float;
    in vec2 uv;
    uniform sampler2D scene;
    uniform float seconds;
    out vec4 pixel;
    void main(){
      vec2 grid=vec2(3.,2.);
      vec2 tile=floor(uv*grid);
      vec2 p=fract(uv*grid)*2.-1.;
      bool blue=tile.x==2.;
      vec3 base=textureLod(scene,uv,0.).rgb;
      vec3 glow=textureLod(scene,uv,1.64).rgb;
      vec3 haze=textureLod(scene,(tile+.5+clamp(p,-.91,.91)*.5)/grid,3.45).rgb;
      vec3 hue=blue?vec3(.008,.462,1.):vec3(1.,.231,.008);
      vec3 light=glow*.56+haze*.82;
      float emit=blue?light.b-light.r*1.21:light.r-light.b*1.18;
      vec3 color=base+max(.0,emit-.095)*hue*.48+glow*.034;
      // Reflected edge streaks and hot swarf drift behind the moving assembly.
      float recess=1.-smoothstep(.03,.21,max(base.r,max(base.g,base.b)));
      float t=seconds+tile.x*5.21+tile.y*3.71;
      float slope=p.y-(.26+.24*tile.x+.09*tile.y)*p.x;
      float trail=exp(-3.3*abs(slope+.28))*.28+exp(-61.*abs(slope+.31))*.65;
      float flank=smoothstep(.37,.92,abs(p.x));
      color+=hue*flank*recess*trail*(.64+.21*sin(t*2.6));
      vec2 a=vec2(p.x*4.5,slope*27.);
      float offset=fract(sin(floor(a.y)*15.5)*165.2);
      a.x-=t*(.47+offset)+offset*28.;
      vec2 spark=(fract(a)-.5)*vec2(6.5+offset*11.,4.8);
      float heat=fract(sin(dot(floor(a),vec2(72.54,81.15)))*5175.);
      color+=(hue+.25)*exp(-dot(spark,spark))*recess*step(.95,heat)*(.14+flank);
      color*=1.-.52*smoothstep(.89,1.56,length(p));
      pixel=vec4(color,1.);
    }`;

  // The gallery has a light tent of its own. Its amber and cyan strips reflect
  // in the machined edges and contrast with the darker steel around each window.
  const galleryMetal = `#version 300 es
    precision highp float;
    in vec3 N,P,V;
    in float ao;
    flat in int material;
    uniform vec2 drive;
    uniform vec4 spin,camera;
    uniform int card;
    out vec4 pixel;
    const vec3 pigment[23]=vec3[23](
      vec3(.032,.037,.045),vec3(.092,.106,.14),vec3(.45,.48,.52),
      vec3(.84,.886,.94),vec3(.55,.235,.04),vec3(.98,.21,.05),
      vec3(1.,.23,.008),vec3(1.,.73,.22),vec3(.51,.53,.57),
      vec3(1.,.572,.129),vec3(.64,.723,.82),vec3(.19,.226,.27),
      vec3(.006,.55,1.),vec3(.12,.92,1.),vec3(.025,.034,.048),
      vec3(1.,.926,.834),vec3(.92,.01,.014),vec3(.025,.139,.622),
      vec3(.95,.982,1.),vec3(.022,.029,.041),vec3(.07,.76,.95),
      vec3(.01,.53,.18),vec3(1.,.933,.838)
    );
    ${studio}
    // Trace from the entry face across the polished pavilion and crown. P stays
    // in the gem's local space even while the stone and its camera both turn.
    vec3 brilliant(vec3 n,vec3 eye,vec3 r,float fres){
      vec3 d=refract(-eye,n,1./2.417);
      d.yz=mat2(camera.z,-camera.w,camera.w,camera.z)*d.yz;
      d.xz=mat2(camera.x,camera.y,-camera.y,camera.x)*d.xz;
      d+=2.*cross(spin.xyz,cross(spin.xyz,d)-spin.w*d);
      vec3 p=P;
      float light=0.;
      const mat2 sector=mat2(.809017,.587785,-.587785,.809017);
      for (int bounce=0;bounce<3;bounce++){
        vec2 a=vec2(1.,0.);
        vec3 plane=vec3(0,1,0);
        float hit=d.y>.001&&p.y<.3459?(.346-p.y)/d.y:8.;
        for(int j=0;j<10;j++){
          float s=dot(a,p.xz),v=dot(a,d.xz);
          float lo=(.724+p.y-.6995*s)/max(.00001,.6995*v-d.y);
          float hi=(.7434-p.y-.7186*s)/max(.00001,.7186*v+d.y);
          if(lo<hit&&lo>.0005&&.6995*v>d.y){hit=lo;plane=vec3(.6995*a.x,-1.,.6995*a.y);}
          if(hi<hit&&hi>.0005&&.7186*v>-d.y){hit=hi;plane=vec3(.7186*a.x,1.,.7186*a.y);}
          a=sector*a;
        }
        p+=d*hit;
        d=reflect(d,normalize(plane));
        float stripe=dot(d,vec3(.55,.81,.19))+.27*p.x+.16*p.z;
        light+=strip(stripe-.21,.052,.096)*.52+strip(stripe+.58,.015,.034)*.81;
        light+=.093*abs(d.y)+.29*pow(abs(d.z),8.);
        light+=.68*strip(dot(p.xz,vec2(.87,.49))+p.y*.72,.008,.042);
        light+=.43*strip(abs(p.y)-.028,.005,.027);
      }
      light+=.15*dot(r,vec3(-.48,.77,.25));
      float radial=fract(atan(P.z,P.x)*1.59155+.5);
      float spread=abs(radial-.5);
      // Pavilion reflections narrow towards the culet.
      float ray=fract(spread*3.5+.17*sin(6.*P.y+P.x));
      float gleam=pow(max(0.,1.-abs(ray-.5)*2.),4.);
      light+=step(P.y,-.012)*(.12+.44*gleam+.56*strip(spread+P.y*.66,.018,.073));
      light+=.6*strip(spread-.5,.004,.022)*smoothstep(.02,.27,-P.y);
      light+=.45*pow(abs(dot(normalize(d),vec3(.64,.55,.537))),12.);
      vec3 c=mix(vec3(.002,.035,.081),vec3(.002,.64,.87),smoothstep(.21,1.02,light));
      c+=vec3(.75,.956,1.)*smoothstep(.85,1.67,light);
      c+=vec3(.016,.36,.42)*smoothstep(.24,.72,-P.y);
      c+=vec3(.46,.87,1.)*(.65*fres+.47*strip(r.x-.69,.028,.12)+.48*strip(r.y-.9,.027,.07));
      c+=vec3(.78,1.,1.)*.53*strip(P.y,.008,.009);
      float cut=spread;
      float edge=strip(cut*length(P.xz),.002,.012);
      c+=vec3(.27,.59,.67)*edge;
      c+=vec3(.2,.62,.74)*strip(cut-.5*max(0.,1.+P.y/.72),.002,.014)*step(P.y,0.);
      c+=vec3(.59,.82,.9)*pow(max(0.,dot(r,normalize(vec3(.1,.76,.62)))),28.);
      return c;
    }
    void main(){
      int m=material;
      float t=drive.x, power=drive.y;
      vec3 n=normalize(N),eye=normalize(vec3(0.,0.,7.5)-V),r=reflect(-eye,n);
      float facing=clamp(dot(n,eye),0.,1.),fres=pow(1.-facing,3.);
      vec3 amber=vec3(1.,.267,.052),aqua=vec3(.007,.588,1.);
      bool cool=card==1||card==3;
      vec3 hue=cool?aqua:amber;
      vec3 base=pigment[m],c;
      float grain=hash(floor(gl_FragCoord.xy))-.5;
      float diffuse=.26+.74*max(0.,dot(n,normalize(vec3(-.41,.81,.66))));
      if(m==20){
        c=brilliant(n,eye,r,fres);
      }else if(m==6||m==7||m==12||m==13||m==18){
        float flux=.5+.5*sin(P.x*6.-P.y*3.+t*4.);
        c=base*(.9+.32*flux+.26*power);
        if(m==7||m==13)c+=vec3(.21,.16,.14)*flux;
      }else{
        bool gold=m==9||m==4;
        float rough=m==3||m==19?.024:gold?.044:.09;
        vec3 env=studio(r,rough,amber)*.47;
        vec3 q=normalize(r+V*.21);
        float line=dot(q,vec3(.2,.83,.52))+.086*sin(t*1.7);
        float glint=strip(line-.25,.013,.038)+strip(line+.34,.017,.046);
        env+=vec3(.76,.73,.69)*glint;
        float band=dot(q,vec3(.49,.876,-.1))-.065*sin(t);
        env+=vec3(.86,.989,1.15)*strip(band-.13,.01,.043);
        env*=.44+.8*smoothstep(.02,.68,abs(q.z));
        env+=vec3(.81,.915,1.04)*pow(max(0.,dot(q,vec3(.61,.69,.389))),10.);
        env+=amber*1.04*strip(q.x+.65,.025,.025);
        if(cool)env+=aqua*.62*strip(q.y+.63,.035,.059);
        c=base*(env*.97+diffuse*.14);
        if(m==19){
          c=base*diffuse+.28*pow(env*.86,vec3(2.3))+.17*env*fres;
          if(card==0)c*=.36;
        }else if(m==22){
          c=base*(.19+diffuse*.78)+.11*env;
          c+=amber*.28*max(0.,-n.y);
        }else if(m==15){
          float roll=abs(P.y)/.71;
          c=base*(.745-.53*roll*roll+.12*diffuse+.14*env);
          c*=.64+.36*smoothstep(0.,.062,.322-abs(P.x));
          c+=vec3(.23)*strip(V.y-.24*V.x-.16,.06,.17);
        }else if(m==16||m==17||m==21){
          c=base*(.45+.27*diffuse+.23*env)+.04*env;
          c+=vec3(.37,.168,.099)*strip(V.y-.15*V.x+.14,.025,.094);
        }else if(gold){
          c=base*(.095+.887*env)+vec3(.99,.7,.32)*.2*glint;
          c+=vec3(1.,.67,.23)*.91*pow(max(0.,dot(q,vec3(-.76,.63,.167))),27.);
          c+=vec3(1.,.9,.79)*.52*strip(q.x+.72,.019,.043);
        }
        if(card==0&&m!=22){
          vec2 axis=normalize(P.xy+.0001);
          float s=pow(abs(dot(axis,vec2(.528,.849))),13.);
          c+=s*base*.31;
          if(length(P.xy)>1.09){
            float a=.523599*t;
            float theta=6.*a-.96+.19*sin(3.*a);
            float dist=distance(P.xy,vec2(cos(theta),sin(theta))*1.244);
            c*=.18+.82*smoothstep(.045,.212,dist);
            c+=vec3(.51,.42,.29)*exp(-8.*dist);
          }
          if(gold)c+=vec3(.74,.31,.11)*pow(abs(dot(axis,vec2(.813,-.582))),24.)*.51;
          c*=.98+.063*sin(339.*length(P.xy)+grain);
        }
        c+=fres*vec3(.37,.42,.495);
        if(card==3&&V.y<.34){
          c+=aqua*pow(max(0.,dot(n,normalize(vec3(-V.x,.36-V.y,-V.z)))),2.)*.53;
        }
        c+=hue*(.35+power*.26)*pow(max(0.,dot(r,normalize(vec3(.41,-.5,-.69)))),5.);
        c+=vec3(.92,.99,1.)*pow(max(0.,dot(r,normalize(vec3(-.39,.65,.77)))),47.);
        if(cool){
          c+=aqua*.41*exp(-7.*abs(V.y+.46))*(.24+.76*abs(n.y));
          c+=amber*pow(max(.0,dot(n,normalize(vec3(-.94,.23,.03)))),6.)*.59;
        }
        if(card==1&&V.y<-.64&&abs(n.y)>.93){
          float column=abs(V.x-.85*clamp(floor(V.x/.85+.5),-1.,1.));
          c=(base+env*.037)*.89+aqua*exp(-5.*column)*.24;
        }
        if(card==1&&V.y>.66&&m==3&&P.z>1.23)c+=vec3(.73,.69,.61);
        if(card==2&&m==16)c*=vec3(.89,.68,.74);
        float shade=card==0&&(m==16||m==21||m==22) ? mix(ao,1.,.69) : ao;
        if(card==0&&m==16)c.r+=.19;
        c*=shade*(1.+.065*grain);
        c*=.94+.079*clamp(V.y,-1.,1.);
      }
      c=min(c,vec3(.67)+.33*(1.-exp(-max(c-.67,0.)*3.)));
      pixel=vec4(c,1.);
    }`;

  const galleryOptics = `#version 300 es
    precision highp float;
    in vec2 uv;
    uniform highp sampler2D scene,hangar;
    uniform float seconds;
    out vec4 pixel;
    void main(){
      vec2 tile=floor(uv*2.),p=fract(uv*2.)*2.-1.;
      bool cool=tile.x>.5;
      bool vault=cool&&tile.y<.5;
      vec3 amber=vec3(1.,.236,.021),ice=vec3(.012,.59,1.);
      vec3 hue=cool?ice:amber;
      float t=seconds+tile.x*4.47+tile.y*2.73;
      vec4 image=textureLod(scene,uv,0.);
      vec3 bloom=textureLod(scene,uv,1.77).rgb;
      vec3 mist=textureLod(scene,(tile+.5+clamp(p,-.91,.91)*.5)*.5,3.76).rgb;
      vec3 lights=bloom*.73+mist;
      vec3 color=image.rgb;
      vec2 wall=(tile+.5+vec2(p.x,-p.y)*.421+.027*vec2(sin(.8*t),cos(.71*t)))*.5;
      vec3 room=textureLod(hangar,wall,1.83).rgb;
      float slope=p.y-(tile.y-.5)*p.x*1.31;
      float rim=exp(-5.*abs(slope-.61))*.26+exp(-105.*abs(slope-.6))*.55;
      room=room*vec3(.315,.37,.46)+hue*rim*smoothstep(.4,.97,abs(p.x));
      room+=hue*.142*exp(-1.52*dot(p,p));
      room+=vec3(.083,.079,.078)*exp(-3.*abs(p.y+.44));
      if(vault){
        room+=ice*(.27*exp(-4.*abs(p.x))+.61*exp(-62.*abs(p.x)));
      }
      room*=smoothstep(-.96,-.36,p.y);
      color+=room*(1.-image.a);
      if(cool&&p.y<-.46){
        // Mirror the rotating seats onto the lower edge of the lacquered floor.
        float ground=vault?-.795:mix(-.719,-.625,smoothstep(.24,.44,abs(p.x)));
        vec2 mirror=vec2(p.x,ground+(ground-p.y)*1.26);
        vec3 reflected=textureLod(scene,(tile+.5+mirror*.5)*.5,1.54).rgb;
        color+=reflected*.31*smoothstep(0.,.06,ground-p.y);
      }
      color+=amber*max(0.,lights.r-lights.b*1.32-.133)*.25;
      if(cool)color+=ice*max(0.,lights.b-lights.r-.19)*.235;
      float shine=dot(bloom,vec3(.38,.44,.18));
      color+=vec3(1.,.88,.72)*smoothstep(.48,.9,shine)*.14;
      float beam=exp(-6.*abs(p.x+.76*sin(.8*t))-51.*abs(slope-.31));
      color+=beam*vec3(.6,.51,.42)*shine;
      // Sparking tool marks are occluded by the foreground silhouettes.
      vec2 a=vec2(p.x*7.,slope*38.);
      float offset=fract(sin(floor(a.y)*15.5)*165.2);
      a.x-=t*(.57+offset)+offset*28.;
      vec2 spark=(fract(a)-.5)*vec2(5.+offset*8.,6.);
      float heat=fract(sin(dot(floor(a),vec2(72.54,81.15)))*5175.);
      color+=(amber+.3)*exp(-dot(spark,spark))*step(.90,heat)*1.21*(1.-image.a);
      vec2 flame=vec2(p.x,p.y+(vault?.275:.51));
      if(cool){
        float pool=exp(-4.*abs(flame.x)-15.*abs(flame.y));
        color+=ice*(pool*.62+.31*exp(-85.*abs(flame.y)-2.4*abs(flame.x)));
        color+=vec3(.8,1.,1.)*pow(pool,7.);
        if(vault){
          vec2 focus=abs(vec2(p.x,p.y-.58));
          color+=vec3(.34,.76,1.)*(exp(-8.*focus.x-44.*focus.y)+.4*exp(-85.*focus.x-5.*focus.y));
          color+=ice*(.87*exp(-8.*abs(flame.x)-7.*abs(flame.y)));
        }
      }
      color*=1.-.49*smoothstep(.79,1.48,length(p));
      color*=1.-.57*smoothstep(.72,1.03,-p.y);
      pixel=vec4(color,1.);
    }`;

  function program(vs,fs) {
    const p=gl.createProgram();
    for (const [type,text] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,text);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(p,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  function start(packet,row,hangar,bedSelector='.mc-bed') {
    const cards=[...row.querySelectorAll('.e-art:not(.engine-art)')];
    const lower=row===gallery,cols=lower?2:3;
    const length=new DataView(packet).getUint32(0,true);
    const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(packet,4,length)));
    const keys=new Float32Array(packet,4+length,meta.motion/4);
    const start=4+length+meta.motion;
    let vertices=0,indices=0;
    for (const model of Object.values(meta.meshes)) {
      model.offset=vertices;
      model.index=indices;
      vertices+=model.v*12;
      indices+=model.i*2;
    }
    if (start+vertices+indices!==packet.byteLength) throw Error('Incomplete selector geometry');
    const paint=program(vertex,lower?galleryMetal:metal);
    const post=program(screen,lower?galleryOptics:optics);
    const seconds=gl.getUniformLocation(post,'seconds');
    const u={};
    for(const name of ['spin','origin','drive','lens','camera','card','rear']) u[name]=gl.getUniformLocation(paint,name);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(packet,start,vertices),gl.STATIC_DRAW);
    const index=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(packet,start+vertices,indices),gl.STATIC_DRAW);
    for(const m of Object.values(meta.meshes)){
      m.vao=gl.createVertexArray();
      gl.bindVertexArray(m.vao);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
      gl.vertexAttribPointer(0,3,gl.SHORT,false,12,m.offset);
      gl.vertexAttribPointer(1,3,gl.BYTE,true,12,m.offset+6);
      gl.vertexAttribPointer(2,2,gl.UNSIGNED_BYTE,false,12,m.offset+9);
      for(let j=0;j<3;j++)gl.enableVertexAttribArray(j);
    }
    gl.bindVertexArray(null);
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(lower){
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,hangar);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.useProgram(post);
      gl.uniform1i(gl.getUniformLocation(post,'hangar'),1);
      gl.activeTexture(gl.TEXTURE0);
    }
    const stages=cards.map((el,id)=>{
      const canvas=document.createElement('canvas');
      const ctx=canvas.getContext('2d',{alpha:false});
      const bed=el.querySelector(bedSelector);
      canvas.setAttribute('aria-hidden','true');
      const state={ctx,bed,el,x:0,y:0,time:0,power:0,yaw:0,pitch:0,
        parts:meta.parts.filter(part=>part.card===id)};
      if(reviewing)return state;
      el.addEventListener('pointermove',event=>{
        if(event.pointerType==='touch'||hero.dataset.paused==='true') return;
        const r=el.getBoundingClientRect();
        state.x=(event.clientX-r.left)/r.width-.5;
        state.y=(event.clientY-r.top)/r.height-.5;
      });
      el.addEventListener('pointerleave',()=>{state.x=state.y=0;});
      return state;
    });

    // The Blender export stores one 12-second cycle of position + unit quaternion tracks.
    const key=new Float32Array(7);
    function pose(part,time){
      const at=(time/meta.duration%1)*(part.steps-1);
      const j=Math.floor(at),f=at-j;
      const a=part.track+7*j,b=part.steps===1?a:a+7;
      for(let n=0;n<7;n++)key[n]=keys[a+n]+f*(keys[b+n]-keys[a+n]);
      const norm=Math.hypot(key[3],key[4],key[5],key[6]);
      gl.uniform3fv(u.origin,key,0,3);
      gl.uniform4f(u.spin,key[3]/norm,key[4]/norm,key[5]/norm,key[6]/norm);
      if(!lower)gl.uniform1i(u.rear,part.back);
      const m=meta.meshes[part.shape];
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES,m.i,gl.UNSIGNED_SHORT,m.index);
    }
    const angle=lower?[0,0,0,0]:[0,.36,0,.025,.26,.015];
    const tilt=lower?[.006,.042,.019,.057]:[0,-.17,.012,-.02,.039,.02];
    const yawRange=lower?[.08,.09,.11,.098]:[.07,.105,.22,.064,.094,.085];
    const fit=lower?[1.041,1.005,.904,.924]:[1.01,1.025,1.01,1,1,1.035];
    let w=0,h=0,aperture=1,visible=false,raf=0,last=0;
    function draw(dt){
      const smooth=1-Math.exp(-7*dt);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      if(lower)gl.clearColor(0,0,0,0);
      else gl.clearColor(.021,.027,.035,1);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0,0,w*cols,h*2);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(paint);
      for(const [i,s] of stages.entries()){
        if(reviewing&&s.el.hidden)continue;
        const active=s.el.matches(':hover,:focus-visible,:focus-within');
        s.power+=((active?1:0)-s.power)*smooth;
        s.yaw+=(s.x*(lower ? .26 : .38)-s.yaw)*smooth;
        s.pitch+=(s.y*(lower ? .14 : .25)-s.pitch)*smooth;
        s.time+=dt*(1+s.power*(lower ? .78 : i===4 ? .64 : 1.36));
        const t=s.time;
        const yaw=angle[i]+yawRange[i]*Math.sin(t*1.0472+i)+s.yaw;
        const pitch=tilt[i]+.036*Math.cos(t*1.5708+i)+s.pitch;
        const zoom=fit[i]*(1+.02*s.power)/Math.max(1.066/aperture,1.54*h/w);
        gl.viewport((i%cols)*w,i<cols?h:0,w,h);
        gl.uniform1i(u.card,i);
        gl.uniform2f(u.drive,t,s.power);
        gl.uniform3f(u.lens,zoom*h/w,zoom,1-aperture);
        gl.uniform4f(u.camera,Math.cos(yaw),Math.sin(yaw),Math.cos(pitch),Math.sin(pitch));
        for(const part of s.parts)pose(part,t);
      }
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(null);
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w*cols,h*2);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.useProgram(post);
      gl.uniform1f(seconds,stages[0].time);
      gl.viewport(0,0,w*cols,h*2);
      gl.drawArrays(gl.TRIANGLES,0,3);
      for (const [i,s] of stages.entries()){
        if(reviewing&&s.el.hidden)continue;
        s.ctx.drawImage(buffer,i%cols*w,buffer.height-(i<cols?2:1)*h,w,h,0,0,w,h);
      }
    }

    function resize(){
      const first=reviewing?stages.find(s=>!s.el.hidden).bed:stages[0].bed;
      // The caption overlaps a little more of the window on the three-column layout.
      aperture=reviewing ? .955 : Math.min(1,(cards[0].querySelector('span').offsetTop-first.offsetTop)/first.clientHeight);
      const scale=Math.min(2,Math.max(1.25,devicePixelRatio),(lower?512:384)/first.clientWidth);
      const width=Math.max(16,Math.round(first.clientWidth*scale));
      const height=Math.max(16,Math.round(first.clientHeight*scale));
      if(w===width && h===height)return;
      w=width;h=height;
      // Grow once to the larger of the two tile sheets. Switching banks while
      // scrolling then only requires a viewport and texture change.
      if(buffer.width<w*cols)buffer.width=w*cols;
      if(buffer.height<h*2)buffer.height=h*2;
      gl.bindTexture(gl.TEXTURE_2D,texture);
      for(const {ctx} of stages){ctx.canvas.width=w;ctx.canvas.height=h;}
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w*cols,h*2,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      if(!reviewing)draw(0);
    }
    function tick(now){
      if(!last||now-last>=1000/32){
        draw(last?Math.min(.09,(now-last)/1000):0);
        last=now;
      }
      raf=requestAnimationFrame(tick);
    }
    function refresh(){
      cancelAnimationFrame(raf);
      last=0;
      if(visible&&!document.hidden&&hero.dataset.paused!=='true'&&!gl.isContextLost())raf=requestAnimationFrame(tick);
    }
    // The separate viewer supplies a single clock and a common orbit for
    // both versions. Normal home cards retain their own visibility and hover.
    if(reviewing){
      for(const {bed,ctx} of stages)bed.append(ctx.canvas);
      return {
        bytes:packet.byteLength,
        triangles:stages.map(s=>s.parts.reduce((n,p)=>n+meta.meshes[p.shape].i/3,0)),
        resize,
        frame(time,yaw,pitch){
          for(const s of stages){s.time=time;s.yaw=yaw;s.pitch=pitch;}
          draw(0);
        }
      };
    }
    resize();
    if(gl.getError()!==gl.NO_ERROR)throw Error('Selector drawing failed');
    for(const {bed,ctx} of stages)bed.append(ctx.canvas);
    row.dataset.render='webgl';
    const sizing=new ResizeObserver(resize);
    sizing.observe(stages[0].bed);
    const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();});
    visibility.observe(row);

    new MutationObserver(refresh).observe(hero,{attributes:true,attributeFilter:['data-paused']});
    document.addEventListener('visibilitychange',refresh);
    buffer.addEventListener('webglcontextlost',()=>{
      cancelAnimationFrame(raf);
      sizing.disconnect();
      visibility.disconnect();
      row.dataset.render='fallback';
      for(const {ctx} of stages)ctx.canvas.remove();
    });
  }
  async function load(row,file,bedSelector){
    try{
      const res=await fetch(new URL(file,base));
      if(!res.ok)throw Error(file+' '+res.status);
      let wall;
      if(row===gallery){
        wall=new Image();
        wall.src=new URL('plant.png',base);
        await wall.decode();
      }
      return start(await res.arrayBuffer(),row,wall,bedSelector);
    }catch(error){
      row.dataset.render='fallback';
      console.warn('Mechanica '+file,error);
    }
  }
  if(reviewing){
    buffer.addEventListener('webglcontextlost',()=>{review.dataset.render='fallback';});
    import(new URL('gallery-compare.js?v=515ab50caf4e',base).href)
      .then(({compare})=>compare(review,load,menu?selectors:optimized))
      .catch(error=>{review.dataset.render='fallback';console.warn('Gallery comparison',error);});
    return;
  }
})();
