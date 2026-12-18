/* Ocean Paradise. Seeded reef colonies in Y-up coordinates. All the fine stems,
   lips, pleats and blades are real geometry, shared by the instanced renderer. */
(() => {
  'use strict';
  const {sin,cos,PI,pow,abs,max,min,hypot}=Math, tau=2*PI;
  const add=(p,v,t=1)=>[p[0]+v[0]*t,p[1]+v[1]*t,p[2]+v[2]*t];
  const sub=(a,b)=>add(a,b,-1);
  const lerp=(a,b,t)=>a+(b-a)*t, mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t));
  const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u];
  const unit=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
  const polar=(a,r,y)=>[cos(a)*r,y,sin(a)*r];
  const tint=(c,v)=>c.map(x=>min(1,x*v));
  const ramp=(a,b,c,x)=>x<.5?mix(a,b,x*2):mix(b,c,x*2-1);
  const palette=(...colors)=>colors.map(c=>[c>>16,c>>8&255,c&255].map(x=>x/255));
  const origin=[0,0,0];
  const specimen=(seed,grow,softness,wide=false)=>{
    let state=seed;
    const rnd=(low=0,high=1)=>{
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      return lerp(low,high,state/4294967296);
    };
    const pos=[],col=[],idx=[],bend=[];
    function point(p,c,s){
      pos.push(...p);col.push(...c);bend.push(s);
      return bend.length-1;
    }
    // Rings are ordered around the direction of growth with a shared seam.
    function join(start,end,count,closed=true){
      for(let i=0;i<count-(closed?0:1);i++){
        const j=(i+1)%count;
        idx.push(start+i,start+j,end+i,end+i,start+j,end+j);
      }
    }
    function cap(first,count,p,c,s,reverse=false){
      const tip=point(p,c,s);
      for(let i=0;i<count;i++){
        const a=first+i,b=first+(i+1)%count;
        idx.push(reverse?b:a,reverse?a:b,tip);
      }
    }
    // Rotation-minimising frame along a stem, with optional fluting and curl.
    function stem(path,radii,colors,sides,flex=0,flute=0,close=true){
      let right,first;
      for(let i=0;i<path.length;i++){
        const p=path[i],t=i/(path.length-1);
        const axial=unit(sub(path[min(i+1,path.length-1)],path[max(0,i-1)]));
        const up=unit(cross(axial,right||(abs(axial[2])<.9?[0,0,1]:[1,0,0])));
        right=unit(cross(up,axial));
        const last=first;
        first=bend.length;
        for(let j=0;j<sides;j++){
          const a=tau*j/sides;
          const w=1+flute*(sin(3*a+4*t)+.5*sin(5*a-2*t));
          point(add(add(p,right,cos(a)*radii[i]*w),up,sin(a)*radii[i]*w),
            tint(colors[i],1+.045*cos(3*a+t*2)),flex*t*t);
        }
        if(i)join(last,first,sides);
        if(close && i===path.length-1)cap(first,sides,add(p,axial,radii[i]*.63),colors[i],flex);
      }
    }
    grow({rnd,point,join,cap,stem,count:()=>bend.length});
    let bottom=0,top=0,left=0,right=0;
    for(let i=0;i<pos.length;i+=3){
      left=min(left,pos[i]);right=max(right,pos[i]);bottom=min(bottom,pos[i+1]);top=max(top,pos[i+1]);
    }
    const scale=1/(wide?right-left:top-bottom);
    const positions=new Float32Array(pos.length),normals=new Float32Array(pos.length);
    const sway=new Float32Array(bend.length);
    for(let i=0;i<pos.length;i+=3){
      positions[i]=pos[i]*scale;positions[i+1]=(pos[i+1]-bottom)*scale;positions[i+2]=pos[i+2]*scale;
      const height=(pos[i+1]-bottom)/(top-bottom);
      sway[i/3]=min(1,softness*height*height+bend[i/3]*height);
    }
    // Angle changes at a plate rim and around each tentacle share vertex normals.
    for(let i=0;i<idx.length;i+=3){
      const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2];
      const x=pos[b]-pos[a],y=pos[b+1]-pos[a+1],z=pos[b+2]-pos[a+2];
      const u=pos[c]-pos[a],v=pos[c+1]-pos[a+1],w=pos[c+2]-pos[a+2];
      const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
      for(let j=0;j<3;j++){
        const k=3*idx[i+j];normals[k]+=nx;normals[k+1]+=ny;normals[k+2]+=nz;
      }
    }
    for(let i=0;i<normals.length;i+=3){
      const s=1/(hypot(normals[i],normals[i+1],normals[i+2])||1);
      normals[i]*=s;normals[i+1]*=s;normals[i+2]*=s;
    }
    return {positions,normals,colors:new Float32Array(col),indices:new Uint32Array(idx),sway};
  };

  // Scarlet gorgonian. Successive irregular whorls fork and reconnect like lace.
  function fan({rnd,stem}){
    const [root,body,edge]=palette(0xa81628,0xf41021,0xff6230);
    stem([origin,[.004,.06,0],[-.013,.13,.015],[0,.19,.018]],[.068,.05,.035,.03],
      [root,root,body,body],8,.01,.12);
    let old=[[0,.16,.012]];
    const layers=[9,15,20,26,33,43,52,61];
    for(let k=0;k<layers.length;k++){
      const ring=[],n=layers[k],h=(k+1)/layers.length;
      const radius=.012*pow(1.67-h,1.7)*.45+.0054;
      const color=tint(ramp(root,body,edge,pow(h,.78)),rnd(.97,1.12));
      for(let j=0;j<n;j++){
        const t=(j+rnd(-.29,.29))/(n-1),a=(t-.5)*2.86;
        const l=h*(.79+.047*sin(a*5)+.035*cos(13*a))+rnd(-.026,.026);
        const q=[l*sin(a)*.95,.16+l*cos(a),
          .015+(.062*sin(a*4-2*h)+.053*sin(6*h+a*2))*h+rnd(-.009,.009)];
        const src=old[max(0,min(old.length-1,Math.round(t*(old.length-1)+rnd(-.22,.22))))];
        const m=add(mix(src,q,.5),[rnd(-.02,.02),rnd(-.011,.011),rnd(-.012,.012)]);
        const c=tint(color,rnd(.78,1.1)),r=radius*rnd(.72,1.21);
        stem([src,m,q],[r*1.25,r,r*.82],[tint(c,.87),c,c],k<6?4:3,0,0,k===layers.length-1);
        if(j>0 && k>0 && rnd()<.87){
          const other=ring[j-1];
          const end=mix(m,q,rnd(.18,.92));
          stem([other,end],[r*.66,r*.78],[color,c],3,0,0,false);
        }
        ring.push(q);
      }
      old=ring;
    }
  }

  // Staghorn and soft tree coral use different growth habits and tips.
  function branches({rnd,stem},soft){
    const [base,body,young,tip]=soft?
      palette(0x962d21,0xff661a,0xffac39,0xffdf83):palette(0x214985,0x328ddd,0x91daff,0xfaffe8);
    const num=soft?6:7;
    for(let k=0;k<num;k++){
      const a=k*2.4+.5,r=k?rnd(.33,.63):.08;
      const high=k?rnd(.56,.84)-r*.15:.93;
      const main=[],rad=[],cols=[];
      for(let j=0;j<9;j++){
        const t=j/8;
        main.push(polar(a+sin(t*6+k)*.12,r*(.05+.95*pow(t,.92)),
          high*t+rnd(-.014,.014)*sin(PI*t)));
        rad.push((soft?.076:.052)*(1-.69*t)*(j===8?.46:1));
        cols.push(j===8?tip:ramp(base,body,young,t));
      }
      stem(main,rad,cols,7,0,soft?.13:.06);
      const count=soft?4:5;
      for(let j=0;j<count;j++){
        const n=soft?3+j:2+j;
        const from=main[n],angle=a+j*2.4+rnd(-.7,.7);
        const range=rnd(.12,.29),h=rnd(.18,.36)*(1-j*.055);
        const b=[],widths=[],colors=[];
        const shade=rnd(.78,1.07);
        for(let it=0;it<6;it++){
          const t=it/5;
          b.push(add(from,polar(angle+.17*sin(t*6),range*pow(t,.65),h*t)));
          widths.push((soft?.048:.036)*(1-.46*t)*(it===5?.48:1));
          colors.push(tint(it===5?tip:ramp(cols[n],body,young,t),shade));
        }
        stem(b,widths,colors,6,0,soft?.19:.07);
        const twigs=soft?4:(j%2+1);
        for(let m=0;m<twigs;m++){
          const bud=b[soft?m+1:m+2],a2=angle+m*2.4+rnd(.54,1.52);
          const ext=rnd(.04,.13),l=soft?rnd(.068,.131):rnd(.09,.232);
          const path=[],tints=[],size=soft?rnd(.028,.052):rnd(.013,.024);
          const profile=soft?[.88,1.21,1.09,.62]:[1.15,1,.9,.82,.51];
          for(let i=0;i<profile.length;i++){
            const t=i/(profile.length-1);
            path.push(add(bud,polar(a2,ext*pow(t,.71),l*t)));
            tints.push(tint(ramp(body,young,tip,t),shade));
          }
          stem(path,profile.map(x=>x*size),tints,5,.015,soft?.18:.08);
        }
      }
    }
  }

  // Scroll coral has a continuous top, rounded growing rim and shadowed underside.
  function plate({rnd,point,join,cap,stem,count}){
    const [root,inside,face,rim]=palette(0x054b58,0x037f89,0x11c2b6,0xb4ffdb);
    stem([origin,[0,.13,0],[.013,.32,-.02]],[.14,.097,.06],[root,root,inside],10);
    for(let k=0;k<6;k++){
      const n=48,offset=k*2.4,mid=polar(offset,k<4?.25:.08,.06+k*.06);
      const width=k<4?rnd(.29,.38):.30;
      const profile=[[.16,.01,root],[.35,.019,inside],[.55,.024,inside],[.72,.037,face],
        [.87,.063,inside],[.96,.075,face],[1,.083,rim],[.98,.066,face],[.68,.012,root],[.26,-.012,root]];
      let prev,first;
      for(let j=0;j<profile.length;j++){
        const [t,y,c]=profile[j],start=count();
        if(!j)first=start;
        for(let i=0;i<n;i++){
          const a=tau*i/n,p=a+offset;
          const r=width*t*(1+.086*sin(p*5)+.031*sin(12*p)+.05*cos(3*p));
          const wave=(.029*sin(p*5)+.019*cos(9*p)+.014*sin(4*p))*t*t;
          const height=y+wave-r*(.27*sin(a)+.14*cos(a+offset));
          point(add(mid,polar(a,r,height)),tint(c,.94+.12*sin(7*a+t*5)+.045*cos(17*p)),0);
        }
        if(j)join(prev,start,n);
        prev=start;
      }
      cap(first,n,mid,root,0,true);cap(prev,n,add(mid,[0,-.025,0]),root,0);
    }
  }

  // Azure-violet tube sponges. The outer wall rolls over a lip into a dark throat.
  function sponge({rnd,point,join,cap,count}){
    const [foot,shade,skin,lip,inner]=palette(0x401778,0x6814af,0xc147ee,0xffa1fc,0x270941);
    const n=20;
    for(let k=0;k<7;k++){
      const az=k*tau/6-.7,height=k?rnd(.38,.85):.95,r=k?rnd(.071,.119):.144;
      const start=polar(az,k?.16:0,0),lean=k?rnd(.16,.29):.07;
      const profile=[[0,.81,foot],[.12,1,shade],[.27,.93,shade],[.41,.96,skin],[.59,.91,shade],
        [.75,.97,skin],[.84,1.02,skin],[.91,1.09,skin],[.98,1.12,skin],[1,1.05,lip],
        [1,.86,lip],[.97,.76,shade],[.86,.72,inner],[.55,.59,inner],[.1,.31,inner]];
      let prev;
      for(let j=0;j<profile.length;j++){
        const [h,rad,c]=profile[j],next=count();
        const m=add(start,polar(az+.1*sin(PI*h),lean*h*h,height*h));
        for(let i=0;i<n;i++){
          const a=-tau*i/n,kink=sin(5*a+az)*.036+sin(3*a-az)*.069;
          const bulge=kink+.041*sin(4*a+13*h)+.016*sin(9*a+4*h);
          const tall=(kink*.17-.04*cos(a-az)-.059*sin(a))*h;
          point(add(m,polar(a,rad*r*(1+bulge),tall)),
            tint(c,.87+.11*cos(8*a+2*h)+.08*sin(3*a-h)+rnd(-.055,.055)),0);
        }
        if(j)join(prev,next,n);
        prev=next;
      }
      cap(prev,n,add(start,[0,.044,0]),inner,0);
    }
  }

  function anemone({rnd,stem}){
    const [root,sleeve,rose,tip]=palette(0x93266c,0xf1227b,0xff82b3,0xffe6a7);
    stem([origin,[0,.09,0],[0,.21,0],[0,.27,0]],[.32,.41,.474,.38],
      [root,sleeve,root,sleeve],22,.04,.12);
    for(let j=0;j<50;j++){
      const a=2.4*j,frac=Math.sqrt((j+.5)/50);
      const reach=rnd(.18,.49)*frac,height=rnd(.65,.96)-frac*.29;
      const phase=rnd(0,tau),tendril=[],colors=[];
      const size=.038+rnd(-.012,.008);
      for(let i=0;i<10;i++){
        const t=i/9;
        let p=polar(a+.096*sin(t*5+phase),frac*.408+reach*t*t,.16+t*height);
        p=add(p,polar(a+1.57,.066*t*sin(7*t+phase),0));
        p[0]+=.072*sin(6*t+phase)*t+.01*t*t;
        tendril.push(p);
        colors.push(tint(i===9?tip:ramp(root,sleeve,rose,t),.89+.11*sin(j)));
      }
      stem(tendril,[1.47,1.19,1.16,.92,.86,.88,.92,1.19,1.31,.77].map(x=>x*size),colors,6,.55);
    }
  }

  // Winding raised septa with pale crowns and amber valleys.
  function boulder({point,count,join,cap}){
    const [base,valley,ridge,high]=palette(0x853b13,0xb9480a,0xf5960c,0xffcf41);
    const n=76,rows=39;
    let first,prev;
    for(let j=0;j<rows;j++){
      const t=j/rows,lat=-.43+t*(PI*.5+.43),next=count();
      if(!j)first=next;
      for(let i=0;i<n;i++){
        const u=-tau*i/n;
        const a=u+.05*sin(10*t+1.2*sin(3*u));
        const w=lat+.036*cos(3*a+7*t)*sin(PI*t);
        const x=cos(a)*cos(w),z=sin(a)*cos(w),y=sin(w);
        const cell=2.3*x+1.7*y+2.1*z;
        const vein=6.8*x+.84*cos(5*y+4*z)+.49*sin(6*z-3.7*x);
        const crest=sin(4.8*z-3.5*y+1.22*sin(4*x+1.4*z));
        const v=.5+.5*cos(3.05*vein+1.46*crest+1.3*z);
        const r=.47+.037*v+.019*sin(cell*4)+.017*cos(5*z+5*x)+.014*sin(9*x+4*z);
        const p=[r*x,.195+.884*r*y,r*z];
        const c=mix(base,ramp(valley,ridge,high,v),min(1,t*3.4+.25));
        point(p,tint(c,.95+.07*sin(a*3-w*2)+.04*cos(15*a+v)),0);
      }
      if(j)join(prev,next,n);
      else first=next;
      prev=next;
    }
    cap(first,n,[0,-.012,0],base,0,true);cap(prev,n,[0,.614,0],high,0);
  }

  // Both faces are modelled, giving the narrow leaves a bright median rib
  // without depending on a renderer-specific double-sided shader.
  function grass({rnd,point,join,count}){
    const [root,leaf,tip]=palette(0x00553e,0x39ab43,0xd0f85b);
    for(let b=0;b<22;b++){
      const a=b*2.4,angle=rnd(-.9,.9),curl=rnd(-1.7,1.7),phase=rnd(0,tau);
      const ext=rnd(.1,.38),z=rnd(.04,.24),size=rnd(.42,1),width=rnd(.022,.058);
      const shade=rnd(.62,1.08);
      for(const face of [1,-1]){
        let old;
        for(let j=0;j<=12;j++){
          const t=j/12,next=count(),span=width*(.83+.21*sin(PI*t))*(1-.95*pow(t,3.4));
          const theta=angle+curl*t+.64*sin(phase+t*5);
          const p=polar(a,ext*t+.17,size*t-.075*pow(t,4));
          p[0]+=.086*sin(t*6+phase)*t+.12*t*t;p[2]+=z*sin(t*5+phase)*t;
          for(let k=0;k<5;k++){
            const side=face*(k-2)/2;
            const mid=1-abs(side);
            const q=add(add(p,polar(theta,span*side,0)),polar(theta+1.57,span*(mid*.34+face*.025),0));
            point(q,tint(ramp(root,leaf,tip,t),shade*(.83+.35*mid)),.47*t);
          }
          if(j)join(old,next,5,false);
          old=next;
        }
      }
    }
  }

  window.OceanCorals=()=>({
    fan:specimen(588,fan,.18),
    staghorn:specimen(175,g=>branches(g,false),.03),
    branch:specimen(51,g=>branches(g,true),.08),
    plate:specimen(94,plate,.025,true),
    sponge:specimen(91,sponge,.066),
    anemone:specimen(72,anemone,.36),
    boulder:specimen(45,boulder,0,true),
    grass:specimen(316,grass,.53)
  });
})();
