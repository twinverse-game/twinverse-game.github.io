import {FW as W,FH as H,MAX_POWER} from './evy-flight.mjs?v=r46';
const fleet=typeof Image==='undefined'?null:new Image();if(fleet)fleet.src=new URL('./evy-hostile-fleet.webp?v=r47',import.meta.url);
const fleetKinds={needle:[0,31],wing:[1,36],sentry:[2,36],carrier:[3,48]};
const frac=x=>x-Math.floor(x), rand=k=>frac(Math.sin(37.728*k+71.318)*12783.73812);
const stars=Array.from({length:155},(_,i)=>({x:rand(i)*W,y:rand(i+155)*H,z:rand(i+310),h:rand(i+500)}));
const limit=(a,l,h)=>Math.max(l,Math.min(h,a));
export function drawFlight(g,s,{rect,poly,oval,label,bar,art,ship}){
 const f=s.flight,p=s.p,t=f.elapsed;
 const sky=g.createLinearGradient(0,0,W,H);sky.addColorStop(0,'#1b1641');sky.addColorStop(.52,'#131936');sky.addColorStop(1,'#0c1024');rect(sky,0,0,W,H);
 const cloud=g.createRadialGradient(57,185,10,57,185,235);cloud.addColorStop(0,'#71335a80');cloud.addColorStop(.36,'#472e6066');cloud.addColorStop(1,'#321b4400');rect(cloud,0,0,W,H);
 if(t>28){
  const cloud=g.createRadialGradient(319,129,9,319,129,290);cloud.addColorStop(0,'#80224a94');cloud.addColorStop(.5,'#43356e3c');cloud.addColorStop(1,'#2f1e4100');rect(cloud,0,0,W,H);
  for(let j=0;j<20;j++){const y=(j*31+t*26)%540-53;poly(null,[[169+rand(j)*132,y-48],[195+rand(j)*85,y-15],[168+rand(j)*135,y+3],[221+rand(j)*81,y+19]],j%6===0?'#ab61ae45':'#6d4d8c39',j%3===0?2:1);}
 }
 for(const {x,y,z,h} of stars){const yy=(y+t*(22+88*z))%H;
  rect(z>.92?(h>.5?'#eadae7':'#9de2d8'):z>.55?'#7b84a2':'#4e4c78',x,yy,1+(z>.97),z>.85?3:1);
  if(z>.98)rect('#867a9b50',x,yy-5,1,6);
 }
 const px=t<20?-58:348,py=(t*8)%650-153;
 if(t<18)art.ringWreck(181-2.7*t,105+t*3.4,1.08-t*.041,t);
 if(t>26&&t<43){
  g.save();g.globalAlpha=.54*Math.min(1,(t-26)/2,(43-t)/3);
  art.ringWreck(333-(t-27)*5.7,66+(t-27)*4.7,.58,t+5);
  g.restore();
 }
 oval('#3b2b58',px,py,118,107);oval('#563351',px,py,115,103);
 for(let i=0;i<17;i++){const dy=(i-8)*11,cx=Math.sqrt(Math.max(0,1-(dy/108)**2))*111;const y=py+dy;poly(null,[[px-cx,y],[px-cx*.27,y-7],[px+cx*.55,y+4],[px+cx,y+1]],i%4?'#6a3d60':'#8c4e67',i%3+1);}
 if(t>10&&t<52)for(let i=0;i<25;i++){
  const y=(rand(i+445)*800+t*(19+rand(i+388)*23))%600-77,x=rand(i+391)*335,k=2+rand(i+90)*13;
  poly(i%2?'#3a354e':'#504564',[[x-k,y-k/4],[x-k*.4,y-k],[x+k*.6,y-k*.68],[x+k,y+k*.3],[x+k*.28,y+k],[x-k*.76,y+k*.43]],'#26283e');
 }
 for(const e of s.enemiesAir){
  g.save();g.translate(Math.round(e.x),Math.round(e.y));
  const blink=e.hit>0?'#f8eab9':null, warning=e.tell>0;
  if(e.kind==='rocks'){
   const k=e.r;g.rotate(e.age*(e.slot%2?-1:1)*.64);
   poly(blink??'#805c76',[[-k,-4],[-6,-k],[7,-k+2],[k,1],[4,k],[-7,k-3]],'#292336',2);
   poly('#bb8e8d',[[-k+2,-4],[-6,-k+2],[7,-k+3],[3,0],[-7,2]]);
   poly('#493957',[[3,0],[k-2,2],[4,k-2],[-7,k-4],[-4,3]]);rect('#f4a19a',-3,-8,3,2);
  }else if(e.kind==='warden'){art.flagship(e,blink,warning);
  }else if(fleet?.complete&&fleet.naturalWidth&&fleetKinds[e.kind]){
   const [frame,size]=fleetKinds[e.kind];g.imageSmoothingEnabled=true;
   g.drawImage(fleet,frame*192,0,192,192,-size*.5,-size*.5,size,size);
   if(warning){oval('#ff945bb0',0,size*.28,4,3);oval('#ffeea0',0,size*.29,2.1,1.3);}
   if(blink){g.globalAlpha=.6;art.flash(0,0,.26,7);g.globalAlpha=1;}
  }else if(e.kind==='carrier'||e.kind==='sentry'){
   const carrier=e.kind==='carrier',k=carrier?20:14;
   poly('#211a37',[[-k,-13],[-k*.64,-18],[-5,-13],[0,-22],[5,-13],[k*.64,-18],[k,-13],[k,5],[k-2,15],[8,12],[0,17],[-8,12],[-k+2,15],[-k,5]],'#826482',1);
   for(const d of [-1,1]){
    poly(blink??(carrier?'#745879':'#527585'),[[d*(k-2),-12],[d*(k*.63),-15],[d*5,-8],[d*5,9],[d*(k-4),12],[d*(k-2),4]],'#b19bac');
    poly('#2a2846',[[d*(k-4),-9],[d*(k-8),-6],[d*(k-7),8],[d*(k-3),6]]);
    rect(warning?'#fff5b0':'#d2847d',d*(k-6)-1,7,3,4);
    if(carrier){rect('#81ecd7',d*13-1,-9,2,2);rect('#f3a0b0',d*13-1,-4,2,2);}
   }
   poly('#344969',[[0,-19],[5,-10],[5,4],[0,10],[-5,4],[-5,-10]],'#b8a4c0');
   poly('#99efe0',[[0,-15],[3,-8],[0,-3],[-3,-8]]);
  }else{
   const wing=e.kind==='wing',k=wing?16:11;
   poly('#241a3a',[[0,-12],[4,-9],[k,-7],[k+1,3],[k-4,9],[5,4],[0,12],[-5,4],[-k+4,9],[-k-1,3],[-k,-7],[-4,-9]],'#b487a5',1);
   for(const d of [-1,1]){
    poly(blink??(wing?'#876289':'#52688e'),[[d*3,-7],[d*(k-1),-5],[d*k,2],[d*(k-4),6],[d*4,2]],'#ae849d');
    poly(null,[[d*6,-4],[d*(k-3),0],[d*(k-4),4]],wing?'#f692ab':'#68c1ce');
    if(wing)rect(warning?'#fff5b0':'#c36e8f',d*(k-4)-1,4,3,2);
   }
   oval('#263457',0,-2,3,6);rect(warning?'#fff0b0':'#7edfd5',-1,-5,2,4);
  }
  g.restore();
 }
 for(const q of f.debris){
  if(q.age<.52){const v=q.age/.52;poly(null,[[q.x-6,43],[q.x,50],[q.x+6,43]],v>.63?'#ffcd90':'#c27967',1.5);continue;}
  poly(null,[[q.x-q.vx*.12,q.y-q.vy*.14],[q.x,q.y]],'#974f66',3);
  art.shard(q.x,q.y,q.r,q.age*(q.i%2?3:-3),'#cb846f');
  oval('#ffe0a2',q.x,q.y,2.1,1.5);
 }
 for(const b of s.bolts)art.projectile(b);
 for(const b of s.shots)art.projectile(b,true);
 for(const q of s.pickups){
  const c=Math.floor(q.age*5)%2?'#8cf8ea':'#f98fd0',r=6+Math.sin(q.age*12)*1.5;
  oval('#332456cc',q.x,q.y,r+2,r+2);
  poly('#633c9e',[[q.x,q.y-r],[q.x+r,q.y],[q.x,q.y+r],[q.x-r,q.y]],c,1.5);
  poly('#a7f9ed',[[q.x,q.y-r+1],[q.x+2,q.y],[q.x,q.y+r-1],[q.x-4,q.y-1]]);rect('#fff4e1',q.x-1,q.y-2,2,3);
 }
 for(const q of f.parts){
  g.save();g.globalAlpha=1-q.age/.94;
  art.shard(q.x,q.y,9,q.age*q.spin,'#af9ab4');
  poly(null,[[q.x-q.vx*.09,q.y-8],[q.x,q.y]],'#e2778a',1.4);
  g.restore();
 }
 for(const q of s.effects){
  const pct=q.t/q.life,a=1-pct;g.globalAlpha=a;
  art.flash(q.x,q.y,pct,q.r,q.tint);
  g.globalAlpha=1;
 }
 if(f.pulse>0){
  const v=1-f.pulse/.70;
  g.globalAlpha=(1-v)*.68;g.strokeStyle='#e2a2ff';g.lineWidth=3;g.beginPath();g.ellipse(f.pulseX,f.pulseY,11+285*v,11+267*v,0,0,7);g.stroke();g.globalAlpha=1;
 }
 if(!p.ko){
  if(p.hit>0&&Math.floor(p.hit*22)%2)g.globalAlpha=.35;
  g.save();g.translate(p.x,p.y);g.rotate(p.bank*.16);ship(0,0,.82,t,1);if(f.muzzle>0){g.globalAlpha=Math.min(1,f.muzzle*12);for(const d of f.power>1?[-10,0,10]:[0])art.flash(d,-21,.24,4.4);g.globalAlpha=1;}g.restore();g.globalAlpha=1;
 }
 const current=s.enemiesAir.find(x=>x.kind==='warden');
 if(current){label('AMMIRAGLIA ALIENA',W/2,36,7,'#f1c0cf','center');bar(90,41,140,current.hp/current.max,'#e795a8');}
 const score=String(s.score).padStart(6,'0');
 label(score,305,34,8,'#efd3b1','right');
 label('RISONANZA',12,H-22,7,'#d7c6f7');
 for(let i=0;i<3;i++){const x=18+13*i,y=H-12;poly(f.charge>i?'#dd91f2':'#34294c',[[x,y-4],[x+5,y],[x,y+4],[x-5,y]],'#c297bc');}
 label(f.boost>0?'SOVRACCARICA':'POTENZA DI FUOCO',306,H-22,7,f.boost>0?'#fff2a1':'#a9efe9','right');
 for(let i=0;i<MAX_POWER;i++)rect(i<f.power?(i>=3?'#fb8ac9':'#8deadd'):'#463952',257+i*10,H-15,7,4);
 if(t<1.6)label('FUGA DALL’ANELLO',W/2,89,8,'#c9efeb','center');
 if(t<f.noticeUntil)label(f.notice,W/2,81,8,'#ffd9a8','center');
}
