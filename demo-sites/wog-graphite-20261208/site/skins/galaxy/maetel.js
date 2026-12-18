// Cel coordinates match the 1199 x 1312 portrait. Only the loose hair and eyelids are redrawn.
const ink='#46210f';
const lash='#140f15';
const smooth=x=>x*x*(3-2*x);
function paint(g,path,color,outline,width=1.8){
  const p=typeof path==='string'?new Path2D(path):path;
  if(color){g.fillStyle=color;g.fill(p);}
  if(outline){g.strokeStyle=outline;g.lineWidth=width;g.stroke(p);}
}
function wash(g,x0,y0,x1,y1,colors){
  const ramp=g.createLinearGradient(x0,y0,x1,y1);
  colors.forEach((color,i)=>ramp.addColorStop(i/(colors.length-1),color));
  return ramp;
}

// Each lock has its own root, bending stiffness and delay. A gust travels from
// the crown past the shoulder. All ink, cel shadows and highlights follow it.
function makeLocks(g){
  const strands=[];
  function lock(flex,phase){
    const curves=[];
    strands.push({flex,phase,curves});
    // Sample each inked curve once. Bending the samples preserves the tangent
    // of the brush stroke as well as the widths of the individual strands.
    return (coords,fill,stroke,width)=>{
      const points=coords.slice(0,2);
      for(let i=0;i<coords.length-2;i+=6){
        const [a,b,c,d,e,f,h,j]=coords.slice(i,i+8);
        const steps=Math.max(3,Math.ceil((Math.hypot(a-c,b-d)+Math.hypot(c-e,d-f)+Math.hypot(h-e,j-f))/10));
        for(let k=1;k<=steps;k++){
          const u=k/steps,v=1-u;
          points.push(v*v*v*a+3*v*v*u*c+3*v*u*u*e+u*u*u*h,
                      v*v*v*b+3*v*v*u*d+3*v*u*u*f+u*u*u*j);
        }
      }
      curves.push({points,fill,stroke,width});
    };
  }
  const wisp=lock(81,-.27),ribbon=lock(73,.05),fine=lock(56,.56);
  wisp([669,575,721,695,789,744,852,766,916,788,984,777,1064,735,
    988,784,918,794,851,772,778,753,713,681,669,575],'#ffcf55','#82471e',1.7);
  ribbon([655,527,683,634,731,701,798,748,840,778,885,794,934,796,
    982,798,1042,786,1104,805,1049,793,992,809,932,807,
    875,806,830,789,785,758,727,718,669,639,655,527],'#ffbe26',ink,2);
  ribbon([680,609,723,708,821,796,934,800,850,802,735,739,680,609],'#da8419');
  ribbon([730,672,758,709,795,746,831,765,797,751,752,711,730,672],'#fff1a7');
  fine([678,602,716,709,785,767,844,788,905,811,945,812,1055,842,
    979,827,932,831,842,800,762,772,702,698,678,602],'#ffbf2c',ink,1.7);
  fine([810,778,878,817,952,813,1023,837],null,'#a86113',1.45);

  // The wider rear lock carries a thin, animated rim light.
  const back=lock(45,.7),mid=lock(36,1.04),front=lock(25,1.48);
  back([649,565,681,695,750,784,818,828,862,859,903,882,953,890,
    1016,899,1083,913,1140,933,1140,933,1134,1060,1134,1060,
    1034,1010,937,993,858,954,777,914,703,854,674,745,662,688,651,609,649,565],
    wash(g,730,724,815,959,['#ffbe26','#ffc333','#f1a318']));
  back([660,599,690,700,736,766,814,826,858,860,899,881,953,890,
    1016,899,1083,913,1140,933],null,ink,2.6);
  back([701,695,750,778,796,816,849,851,904,892,982,896,1059,912,
    966,899,898,899,846,855,790,820,744,771,701,695],'#ffed94');
  back([680,658,717,752,783,821,848,858,897,886,956,901,1021,907],null,'#874512',1.7);
  back([649,586,692,724,764,842,878,898,955,934,1019,940,1120,957,
    1050,960,940,951,861,911,749,852,677,727,649,586],'#cf7b13');
  back([772,807,829,890,929,917,1054,930,939,926,821,894,772,807],'#ffe894');

  mid([604,586,644,744,711,814,802,855,848,875,883,893,954,901,
    1041,910,1090,928,1134,942,1126,957,1131,1046,1132,1071,
    1024,1029,945,1023,859,972,746,909,636,805,604,586],
    wash(g,781,842,764,940,['#ffc332','#febe2b','#f4a21c']));
  mid([603,585,650,733,713,807,801,853,852,881,886,895,954,903,
    1040,912,1091,929,1132,944],null,'#693510',2.2);
  mid([628,662,701,840,811,901,882,936,946,967,1022,967,1110,979,
    1022,988,932,974,875,950,792,909,680,819,628,662],'#d58519');
  mid([631,673,681,784,771,885,881,945,943,978,1036,966,1110,989],null,ink,2.1);
  mid([804,859,855,888,929,900,969,915,952,912,937,910,928,910,
    955,917,985,919,1021,936,993,926,967,925,948,920,963,925,979,929,984,934,
    933,914,865,913,804,859],'#ffdf83');
  mid([863,889,903,906,965,909,1022,929,963,913,891,905,863,889],'#fff6cc');
  mid([734,813,792,861,857,895,931,899],null,'#ffe992',2.4);

  front([593,759,634,847,736,890,811,932,871,964,973,986,1007,1028,
    1037,1057,1084,1087,1119,1128,1105,1178,1108,1216,1115,1259,
    1049,1195,976,1114,908,1104,799,1088,684,982,626,902,599,859,585,790,593,759],
    wash(g,725,957,810,1088,['#fdba23','#ffc334','#f9ac20']));
  front([581,717,623,831,738,898,811,933,873,964,971,991,1009,1029,
    1062,1079,1084,1087,1111,1121],null,ink,2.1);
  front([671,848,715,887,781,927,826,942,775,927,716,894,671,848],'#ffdf6b');
  front([627,878,745,1018,823,993,910,1078,956,1121,1016,1150,1084,1217,
    1024,1186,942,1115,882,1096,748,1056,668,969,627,878],'#d48313');
  front([595,842,642,940,762,1014,853,1059,981,1120,1044,1188,1105,1253],null,ink,2.3);
  front([780,974,853,1015,908,1007,961,1044,936,1032,923,1031,906,1029,
    944,1041,965,1046,991,1067,941,1041,920,1043,892,1035,
    915,1042,924,1048,940,1057,859,1027,843,1027,780,974],'#ffdf88');
  front([821,987,876,1018,899,1013,942,1035,898,1021,858,1016,821,987],'#fff0b6');
  front([666,890,729,945,822,982,865,996],null,'#ffcf48',1.85);
  const offsets=new Float32Array(152);
  return t=>{
    const wind=2.24*t+.23*Math.sin(.94*t);
    const lift=.88+.16*Math.sin(1.39*t)+.14*Math.cos(.61*t);
    for(const {flex,phase,curves} of strands){
      for(let i=80;i<offsets.length;i++){
        const d=(i*8-638)/365, wave=wind-4.26*d-phase;
        offsets[i]=d*d*(1.8-.84*d)*flex*(
          lift*(.69*Math.sin(wave)+.24*Math.sin(1.59*wave+.59*t+.8))+
          .13*Math.sin(4.9*t-7.4*d-phase)+.19*Math.sin(.91*t-1.7*d)-.32);
      }
      for(const {points,fill,stroke,width} of curves){
        const line=new Path2D();
        for(let k=0;k<points.length;k+=2){
          const x=points[k],i=Math.floor(x/8),f=x/8-i;
          line.lineTo(x,points[k+1]+(1-f)*offsets[i]+f*offsets[i+1]);
        }
        if(fill)line.closePath();
        paint(g,line,fill,stroke,width);
      }
    }
  };
}


// Reveal only the part of each original iris below the moving upper lid.
// The two eyes have different foreshortening and lash fans.
function eyelids(g,source,b){
  const skin=wash(g,275,510,265,595,['#f8cda6','#fcd2ac','#fbd1ac']);
  // Paint the short pieces of hair that the open lash fans normally cover.
  paint(g,'M194 501 Q226 499 257 513 Q264 529 262 557 Q224 555 205 542Z',skin);
  paint(g,'M130 486 Q154 470 178 472 L195 486 Q209 509 212 557 Q177 540 127 516Z',
    wash(g,129,506,201,536,['#ffe184','#ffbd29','#ffbe27','#ffbf34','#d98a17','#c67a13']));
  paint(g,'M127 534 Q133 500 163 452Q138 494 127 534M158 527Q170 486 194 451Q169 480 158 527','#ffd864');
  paint(g,'M155 549Q160 501 191 451 M176 552Q176 506 205 450 M183 556 Q181 496 209 454',null,'#98550b',1.55);
  paint(g,'M198 485 Q206 508 211 556',null,ink,2.2);
  paint(g,'M307 524 Q318 521 340 526 Q407 537 437 549 L452 593 Q377 585 322 579Z',skin);
  paint(g,'M407 534 Q438 551 457 533 Q483 522 511 542 Q536 555 517 598 Q463 591 446 600 Q439 553 407 534Z',
    wash(g,416,538,470,579,['#faca49','#ffc033','#eca01c','#fdbd1d','#fcbd26']));
  paint(g,'M392 518 Q421 535 444 565Q434 544 392 518','#ffc64b');
  paint(g,'M397 528 Q442 551 446 605 M423 506 Q465 536 473 609 M432 530 Q462 555 460 594',null,'#8d490c',1.65);
  paint(g,'M448 527Q462 543 474 576',null,'#ffda61',1.45);
  paint(g,'M304 525 Q331 507 412 547Q350 522 342 526Q326 523 304 525Z','#dba37e');
  paint(g,'M211 503Q236 501 257 512 M333 524 Q345 511 410 546',null,'#593726',1.6);

  // Far eye. The outside corner is partly hidden by the cheek curl.
  const a=new Path2D();
  a.moveTo(203,516+12*b);
  a.bezierCurveTo(219,511+34*b,251,519+34*b,263-2*b,538+12*b);
  if(b<.98){
    const open=new Path2D(a);
    open.bezierCurveTo(264,553,259,553,256,551);
    open.quadraticCurveTo(216,547,208,534);
    g.save();g.clip(open);g.drawImage(source,0,0);g.restore();
  }
  a.bezierCurveTo(259,510+39*b,240,519+30*b,200,505+18*b);
  a.quadraticCurveTo(183,501+26*b,196,518+12*b);
  paint(g,a,lash);

  // Near eye. Keep the iris highlights motionless as the lashes pass over them.
  const n=new Path2D();
  n.moveTo(334,542+26*b);
  n.bezierCurveTo(355,545+36*b,414,570+18*b,441,566+4*b);
  if(b<.98){
    const open=new Path2D(n);
    open.bezierCurveTo(425,587,375,580,334,569);
    open.closePath();
    g.save();g.clip(open);g.drawImage(source,0,0);g.restore();
  }
  n.quadraticCurveTo(450,562+3*b,454-9*b,556+7*b);
  n.bezierCurveTo(419,560+24*b,354,528+48*b,332,530+37*b);
  n.quadraticCurveTo(327,534+33*b,334,542+26*b);
  paint(g,n,lash);

  // Tapered lashes rotate downwards instead of being vertically scaled.
  function feather(x,y,cx,cy,tx,ty,thick){
    const p=new Path2D();
    p.moveTo(x,y-thick);
    p.quadraticCurveTo(cx,cy+thick,tx,ty);
    p.quadraticCurveTo(cx,cy+thick*2.6,x,y+thick);
    paint(g,p,lash);
  }
  for(let i=0;i<7;i++){
    const u=i/6,spread=Math.sin(Math.PI*u);
    const l=202+5*u,h=506+15*u+(17-7*u)*b;
    feather(l,h,169-12*spread,h+12*u-6+9*b,165-28*spread-9*u,474+60*u+(47-13*u)*b,2.05-1.1*u);
    const x=437-5*u,y=557+15*u+(7-5*u)*b;
    feather(x,y,475+10*spread,y+10*u+12*b,474+33*spread+9*u,538+53*u+(32-5*u)*b,2.35-1.12*u);
  }
  for(let i=0;i<5;i++){
    if(b<.94)feather(339,533+i*2.5+(34-i*1.6)*b,325,531+3*i+34*b,313+i+21*b,523+i*5+39*b,(1.5-i*.08)*(1-b));
    feather(400+i*6,578-(i*.6)+(1-i*.75)*b,407+i*6,579-i*.35,412+i*7,584+i*.8,1.08);
  }
}



// Independent portrait clock, driven by the banner's existing playback loop.
export function bindPortrait(image){
  const width=1199,height=1312;
  if(image.naturalWidth!==width||image.naturalHeight!==height)return;
  const canvas=document.createElement('canvas');
  canvas.className='portrait-motion';
  canvas.width=Math.round(image.clientWidth*Math.min(2,Math.max(1.5,devicePixelRatio)));
  canvas.height=Math.round(canvas.width*height/width);
  const g=canvas.getContext('2d');
  if(!g)return;
  g.lineJoin='round';
  const sx=canvas.width/width,sy=canvas.height/height;
  const base=canvas.cloneNode();
  const still=base.getContext('2d');
  still.setTransform(sx,0,0,sy,0,0);
  still.imageSmoothingQuality='high';
  const head=new Path2D('M0 0H1199V498H661C670 563 696 603 707 662C748 780 847 930 939 966L1199 1060V1312H0Z');
  still.clip(head);
  still.drawImage(image,0,0);
  g.drawImage(base,0,0);
  const hair=makeLocks(g);
  // Copy pixel-aligned regions only. Keep the face, clothing and hat untouched.
  function patch(left,top,right,bottom){
    const x=Math.floor(left*sx),y=Math.floor(top*sy);
    const w=Math.ceil(right*sx)-x,h=Math.ceil(bottom*sy)-y;
    return ()=>{
      g.clearRect(x,y,w,h);
      g.drawImage(base,x,y,w,h,x,y,w,h);
    };
  }
  const resetLocks=patch(552,492,width,height);
  const resetEyes=patch(111,435,537,630);
  let t=0,blinkAt=2.1+Math.random()*1.5,blinking=false;
  function draw(b){
    resetLocks();
    if(b||blinking)resetEyes();
    g.save();
    g.scale(sx,sy);
    hair(t);
    if(b>0)eyelids(g,image,b);
    g.restore();
    blinking=b>0;
  }
  return dt=>{
    if(!dt){
      if(blinking){draw(0);blinkAt=t+3.3+Math.random()*3.4;}
      return;
    }
    t+=dt;
    const age=t-blinkAt;
    // Close quickly, rest for a moment, then open more slowly.
    const b=age<0?0:age<.098?smooth(age/.098):age<.154?1:1-smooth(Math.min(1,(age-.154)/.16));
    if(age>=.314)blinkAt=t+3.3+Math.random()*3.4;
    draw(b);
    if(!canvas.isConnected){
      image.after(canvas);
      image.style.visibility='hidden';
    }
  };
}

