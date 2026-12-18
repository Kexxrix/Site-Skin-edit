/* One shared set of live WebGL meshes for the open ocean and all small habitats.
   Matrices are column-major, with local +X pointing from tail to nose. */
(() => {
  'use strict';
  const {sin,cos,PI,min,max,exp}=Math, tau=2*PI;
  const names=['yellow','clown','blue'];
  const {schools,residents}=window.OceanSchools;
  const {speeds,strip,ocean}=window.OceanRoutes;
  const depths=[4.12,6.42,5.88,4.06,3.54,2.79];
  const visitorDepth={whale:4.71,gold:4.72,shark:5.76,turtle:3.57,dolphin:4.57,manta:4.15,jelly:3.03};
  const tint=[.02,.54,.76];
  const avoid=[];
  let pointerX=-5,pointerY=-5;
  const current=(e)=>{pointerX=e.clientX/innerWidth;pointerY=e.clientY/innerHeight};
  const leave=()=>{pointerX=pointerY=-5};

  window.OceanSwim=async function(gl){
    const [fish,visitors]=await Promise.all([window.OceanReef3D(gl),window.OceanVisitors3D(gl)]);
    const matrix=new Float32Array(16),rot=new Float32Array(9);
    const params={rotation:rot,mvp:matrix,tint};
    let last=0, projection;
    window.addEventListener('pointermove',current,{passive:true});
    window.addEventListener('blur',leave);
    document.documentElement.addEventListener('pointerleave',leave);
    function animal(species,x,y,z,size,dir,yaw,bank,pitch,time,phase,fog,opacity=1){
      // Spin around the animal's long axis before heading and pitch.
      const a=cos(yaw)*dir,b=sin(yaw)*dir,c=cos(bank),d=sin(bank)*dir,e=cos(pitch),f=sin(pitch);
      rot[0]=e*a;rot[1]=f*a;rot[2]=-b;
      rot[3]=e*b*d-f*c;rot[4]=f*b*d+e*c;rot[5]=a*d;
      rot[6]=e*b*c+f*d;rot[7]=f*b*c-e*d;rot[8]=a*c;
      const p=projection;
      for(let i=0;i<3;i++){
        const k=i*4,j=i*3;
        matrix[k]=rot[j]*p[0]*size;
        matrix[k+1]=rot[j+1]*p[5]*size;
        matrix[k+2]=rot[j+2]*p[10]*size;
        matrix[k+3]=rot[j+2]*p[11]*size;
      }
      const w=p[15]-z*p[11];
      matrix[12]=(2*x-1)*w;
      matrix[13]=(1-2*y)*w;
      matrix[14]=-z*p[10]+p[14];
      matrix[15]=w;
      params.time=time;
      params.phase=phase%1;
      params.opacity=opacity;
      params.fog=fog;
      (typeof species==='number'?fish:visitors).draw(names[species]||species,params);
    }
    function passage(time,aspect,ribbon){
      const period=ribbon?84:128;
      for(const [name,start,length,level,size,dir,alpha] of (ribbon?strip:ocean)){
        const t=(time-start+period)%period;
        if(t>length) continue;
        const age=t/length,progress=dir>0?age:1-age;
        const phase=t/speeds[name]+Math.abs(start)*.134;
        const dolphin=name==='dolphin',jelly=name==='jelly',manta=name==='manta',turtle=name==='turtle';
        const angle=age*tau*(dolphin?1.42:.68)+start;
        const fac=manta?1.17:jelly?.77:1;
        const span=size*fac*(ribbon?1:min(aspect,1.97));
        const x=ribbon?.476+.597*progress:progress+(progress-.5)*span*1.31/aspect;
        const y=level+sin(angle)*(ribbon?.045:.053)+sin(phase*tau)*(dolphin?.023:.009)
                   -(jelly&&!ribbon?(age-.5)*.39:0);
        const z=ribbon?4+alpha:visitorDepth[name]+(1-alpha)*2+.65*cos(age*tau);
        const scale=ribbon?span*.89:2*span*visitorDepth[name]/projection[5];
        const yaw=(manta?.56:turtle?-.16:.11)+.17*cos(angle*.81)
                  -(ribbon||jelly?0:Math.atan((x-.5)*2/projection[0])*.73);
        const bank=(manta?.77:turtle?.5:.1)+.108*sin(angle+.3);
        const pitch=jelly?.24+.13*cos(angle):.095*cos(angle)+sin(phase*tau)*(dolphin?.106:.032);
        const fade=min(1,age*9,(1-age)*9);
        animal(name,x,y,z,scale,dir,yaw,bank,pitch,time,phase,ribbon?.02:.035+.49*(1-alpha),fade);
      }
    }
    function swim(time,view){
      projection=view;
      const dt=min(.1,max(0,time-last));
      last=time;
      const aspect=view[5]/view[0];
      passage(time,aspect,false);
      let id=0;
      for(const [j,[kind,dir,u,v,L,speed,alpha,school]] of schools.entries()){
        const origin=depths[j],unit=min(1,aspect/1.78)/1000;
        const length=L*unit,travel=speed*time*unit;
        const span=aspect+length*(2+school.at(-1)[0]);
        const front=(aspect*(dir>0?u:1-u)+length+travel)%span-length;
        for(const [i,[trail,dip,r]] of school.entries()){
          const k=id++, beat=time*.96+k*2.43, turn=.48*time+4.7*j-.29*i;
          const z=origin+.43*cos(turn*.64)+i*.086;
          const cx=front-length*(trail+.1*sin(beat));
          const x=dir>0?cx/aspect:1-cx/aspect;
          const y=v+length*(dip+.42*sin(turn)+.14*sin(beat));
          const dx=(x-pointerX)*aspect,dy=y-pointerY,radius=length*r+.095;
          const pressure=max(0,1-(dx*dx+dy*dy)/(radius*radius));
          const s=avoid[k]??={x:0,y:0};
          const follow=1-exp(-dt*(pressure?7:2.7));
          const drift=pressure*pressure*radius;
          s.x+=(drift*dir*.6/aspect-s.x)*follow;
          s.y+=(drift*(dy>=0?.69:-.69)-s.y)*follow;
          const yaw=.31*sin(turn*.66)-.82*Math.atan(2*(x-.5)/view[0]);
          const pitch=.116*cos(turn)+.064*cos(beat)+.24*pressure*(dy>0?-dir:dir);
          animal(kind,x+s.x,y+s.y,z,length*r*origin*2/view[5],dir,yaw,.12*cos(beat*.52),pitch,time,
            time*(1.07+i*.054)+k*.241,.025+(1-alpha)*.94);
        }
      }
    }
    const ortho=new Float32Array([2,0,0,0,0,2,0,0,0,0,-.2,0,0,0,-1,1]);
    function habitat(kind,t,aspect){
      projection=ortho;
      ortho[0]=2/aspect;
      let z=6;
      function small(type,dir,x,y,len,phase){
        const a=t*.95+phase*3.96;
        animal(type,x,y,z-=.32,len,dir,.28*sin(a*.88),.08*cos(a),.1*cos(a),t,t*1.16+phase,.025);
      }
      if(kind==='strip')passage(t,aspect,true);
      if(kind==='nook'){
        small(0,-1,.79+.085*sin(.48*t),.36+.092*sin(.8*t),.55,.7);
        small(1,1,.35+.11*sin(.56*t),.61+.087*cos(.8*t),.95,0);
      }
      if(kind==='anemone'){
        small(1,1,.2+.074*sin(t*.94),.31+.105*cos(t*.85),.35,.15);
        small(2,-1,.808+.085*cos(t*.74),.25+.08*sin(t*.91),.31,1);
      }
      if(kind==='passage'){
        // Swim across the lower sunlit water between the copy and the reef.
        for(let i=0;i<5;i++){
          const x=1.12-(t*.071+.52)%1.64+i*.103;
          const y=.48+.14*sin(t*.94+2.2*i)+.066*sin(t*.32);
          small(i%3===1?2:0,-1,x,y,.33-.025*i,i*.31);
        }
      }
      if(kind==='hero'){
        for(const [i,[type,dir,x,y,len]] of residents.entries()){
          const a=.93*t+i*4.31;
          small(type,dir,x+.011*sin(.66*a),y+.054*sin(a),len/164,i*.271);
        }
      }
      if(kind==='current')for(let j=0;j<2;j++){
        const x=((.27+.52*j+t*(.046+.014*j))%1)*1.22-.11;
        for(let i=0;i<4;i++)small(j?0:2,1,x-i*.88/aspect,.5+.21*sin(.9*t+j*3+i*1.8),.98-i*.097,j*.43+i*.172);
      }
    }
    return {ocean:swim,habitat};
  };
})();
