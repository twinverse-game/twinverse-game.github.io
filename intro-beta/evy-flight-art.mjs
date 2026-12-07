import {FW as W,FH as H} from './evy-flight.mjs?v=r41';
const frac=x=>x-Math.floor(x), rand=k=>frac(Math.sin(37.728*k+71.318)*12783.73812);
const stars=Array.from({length:155},(_,i)=>({x:rand(i)*W,y:rand(i+155)*H,z:rand(i+310),h:rand(i+500)}));
const limit=(a,l,h)=>Math.max(l,Math.min(h,a));
export function drawFlight(g,s,{rect,poly,oval,label,ship,bar}){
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
  }else if(e.kind==='warden'){
   poly('#110e25',[[-41,-8],[-36,-24],[-20,-30],[-5,-38],[7,-38],[22,-29],[39,-23],[42,-4],[36,19],[27,29],[12,21],[0,29],[-12,21],[-26,29],[-37,18]],'#bf789f',2);
   poly(blink??'#46426c',[[-36,-14],[-22,-22],[-13,-31],[11,-31],[20,-24],[35,-15],[34,10],[25,23],[16,18],[-15,18],[-25,23],[-34,10]],'#9883a1',1);
   for(const k of [-1,1]){
    poly('#292b4d',[[k*39,-13],[k*27,-10],[k*15,3],[k*22,16],[k*28,22],[k*35,12]],'#787791',2);
    poly('#a26988',[[k*38,-17],[k*27,-16],[k*19,-6],[k*14,-7],[k*25,-20]],'#d297ae');
    rect(warning?'#fff39a':'#d18b80',k*25-2,16,5,4);
   }
   oval(warning?'#ffcd72':'#e2609c',0,2,9,12);oval('#fff3bc',0,3,3,7);
   poly(null,[[-10,-16],[0,-23],[10,-16]],'#9ac4d7',2);
  }else if(e.kind==='carrier'||e.kind==='sentry'){
   const k=e.kind==='carrier'?19:14;
   poly(blink??(e.kind==='carrier'?'#685573':'#4b666f'),[[-k,-4],[-k*.76,-13],[-k*.39,-15],[0,-20],[k*.39,-15],[k*.76,-13],[k,-4],[k-2,9],[7,10],[0,15],[-7,10],[-k+2,9]],'#211a37',2);
   poly('#a88ba0',[[-k+3,-5],[-k*.65,-12],[0,-17],[k*.65,-12],[k-2,-5],[k*.45,-3],[0,-9],[-k*.45,-3]],'#b69cae');
   rect('#284663',-4,-4,8,7);rect('#7fe3da',-2,-3,4,3);
   rect(warning?'#fff2a1':'#d2847d',-k+4,7,5,3);rect(warning?'#fff2a1':'#d2847d',k-8,7,5,3);
  }else{
   const k=e.kind==='wing'?15:11;
   poly(blink??(e.kind==='wing'?'#6b527d':'#48577e'),[[0,-12],[5,-7],[k,-2],[k-2,9],[5,4],[0,9],[-5,4],[-k+2,9],[-k,-2],[-5,-7]],'#1e1a35',2);
   poly('#aa839e',[[-k+3,0],[-3,-6],[0,-10],[3,-6],[k-3,0],[4,-1],[0,2],[-4,-1]],'#9c7897');
   rect(warning?'#fff5b0':'#e38789',-1,4,3,3);rect('#71a9c5',-2,-5,4,2);
  }
  g.restore();
 }
 for(const b of s.bolts){
  oval('#7b2e49',b.x,b.y,b.r+1,b.r+1);oval(b.kind==='orb'?'#ff8b67':'#ffb854',b.x,b.y,b.r,b.r);oval('#fff5b6',b.x-.65,b.y-.65,b.r*.6,b.r*.6);
 }
 for(const b of s.shots){const c=b.color==='cyan'?'#70fcf0':'#ff66b6';rect(c,b.x-1,b.y,3,9);rect('#fff4dd',b.x,b.y+1,1,6);}
 for(const q of s.pickups){
  const c=q.kind==='charge'?'#c298fe':Math.floor(q.age*5)%2?'#72f2e8':'#fa7fbb',r=6+Math.sin(q.age*12)*1.5;
  poly('#362a5e',[[q.x,q.y-r],[q.x+r,q.y],[q.x,q.y+r],[q.x-r,q.y]],c,2);rect('#fff0d6',q.x-1,q.y-1,3,3);
 }
 for(const q of s.effects){
  const pct=q.t/q.life,a=1-pct;g.globalAlpha=a;
  const colors=q.tint==='rift'?['#c275ff','#873fb9','#fff0e7']:['#f8805b','#9c4871','#ffedb2'];
  oval(colors[1],q.x,q.y,q.r*(.28+pct*.73),q.r*(.25+pct*.74));oval(colors[0],q.x,q.y,q.r*(.23+pct*.42),q.r*(.20+pct*.38));
  for(let j=0;j<9;j++){const k=j*2.39+q.r,d=q.r*(.24+pct*(.56+rand(j+q.r)*.90));rect(colors[j%3],q.x+Math.cos(k)*d,q.y+Math.sin(k)*d,2+(j%3),2);}
  g.globalAlpha=1;
 }
 if(f.pulse>0){
  const v=1-f.pulse/.70;
  g.globalAlpha=(1-v)*.68;g.strokeStyle='#e2a2ff';g.lineWidth=3;g.beginPath();g.ellipse(f.pulseX,f.pulseY,11+285*v,11+267*v,0,0,7);g.stroke();g.globalAlpha=1;
 }
 if(!p.ko){
  if(p.hit>0&&Math.floor(p.hit*22)%2)g.globalAlpha=.35;
  g.save();g.translate(p.x,p.y);g.rotate(p.bank*.17);
  for(let i=0;i<9;i++){const a=frac(t*3+i*.14),j=seeded(i);
   rect(i%3?'#57aabdbb':'#f285c499',-8+j*15,14+a*22,1,3-a*2);
  }
  ship(0,0,.81,t);g.restore();g.globalAlpha=1;
 }
 const current=s.enemiesAir.find(x=>x.kind==='warden');
 if(current){label('SENTINELLA',W/2,36,7,'#f1c0cf','center');bar(90,41,140,current.hp/current.max,'#e795a8');}
 const score=String(s.score).padStart(6,'0');
 label(score,305,34,8,'#efd3b1','right');
 label('RISONANZA',12,H-22,7,'#d7c6f7');
 for(let i=0;i<3;i++){const x=18+13*i,y=H-12;poly(f.charge>i?'#dd91f2':'#34294c',[[x,y-4],[x+5,y],[x,y+4],[x-5,y]],'#c297bc');}
 label(f.style?'FASCIO CIANO':'VENTAGLIO FUCSIA',306,H-12,7,f.style?'#98f8eb':'#ffa6d5','right');
 if(t<1.6)label('ROTTA: STAZIONE RESIDENZIALE',W/2,89,8,'#c9efeb','center');
 if(t<f.noticeUntil)label(f.notice,W/2,81,8,'#ffd9a8','center');
}
function seeded(i){return rand(i+781);}
