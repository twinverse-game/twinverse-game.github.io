import {makeIgnazioOverheadAtlas} from './ignazio-topdown.mjs';
import {makeLeadOverheadAtlas} from './lead-overhead-r95.mjs';
import {makeZenithAtlas,preloadZenith} from './zenith-sprites-r96.mjs';

// Canvas-world build, isolated from the Intro save state and runtime.
// Distances use screen-independent world units; heading zero is east.
const W=3070,H=1680, XS=[320,820,1320,1770,2260,2740],YS=[210,640,1000,1320,1530];
const roadsX=XS.map((x,i)=>[x,i===2?65:i===3?62:55]);
const roadsY=YS.map((y,i)=>[y,i===1?101:i===3?64:53]);
const gate={x:2740,y:210},back={x:2970,y:285},start={x:1411,y:1497},homeCar={x:1355,y:1490};
const TAU=Math.PI*2, clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), hypot=Math.hypot, delta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)), near=(p,q,d)=>hypot(p.x-q.x,p.y-q.y)<d;
const sat=(x,a,b)=>a+(b-a)*x;
const seeded=(a)=>()=>((a=Math.imul(a,1664525)+1013904223|0)>>>0)/4294967296;
const f=(c,col,x,y,w,h)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
function poly(c,p,col,stroke,width=1){c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.closePath();c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function stroke(c,p,col,width=1){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.stroke();}
function oval(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
function label(c,s,x,y,color='#e7e2d7',size=13,align='left'){c.textAlign=align;c.font='bold '+size+'px Lekton, monospace';c.fillStyle=color;c.fillText(s,x,y);}
const rng=seeded(1091),roofs=[],greens=[],lamp=[],buses=[],benches=[],parks=[],barriers=[],walks=[];
for(let i=0;i<XS.length-1;i++)for(let j=0;j<YS.length-1;j++){
 const x=XS[i]+82,y=YS[j]+(j===1?129:83),width=XS[i+1]-x-83,height=YS[j+1]-y-(j===0?127:84);
 if(width<60||height<30)continue;
 const br=seeded(i*302+j*257+61), p=(i*2+j)%6;
 if(p===4){parks.push({x,y,w:width,h:height});for(let k=0;k<8;k++)greens.push([x+20+br()*(width-40),y+18+br()*(height-36),12+br()*10,.9+br()*.2]);}
 else {
  const d=br()>.5?2:3,gap=24,aw=(width-gap*(d-1))/d;
  for(let k=0;k<d;k++){const a=br(),b=br(),rh=height>58?height-17-b*17:height-10-b*7;roofs.push({x:x+k*(aw+gap),y:y+8+a*8,w:aw,h:rh,n:i*90+j*14+k,kind:(p+k)%5});if(aw>70&&rh>200&&k===1)greens.push([x+k*(aw+gap)-15,y+height*.68,12,1]);}
 }
 if(j===0||j===2){benches.push([x+12,y+height+14]);if(i%2===0)buses.push([x+74,y+height+17]);}
}
for(const x of XS)for(const y of YS){lamp.push([x-70,y-80],[x+69,y+72]);walks.push([x,y]);}
roofs.push({x:1392,y:1395,w:111,h:80,kind:4,n:172,tag:'SAN BARTOLOMEO'});
roofs.push({x:1853,y:867,w:120,h:58,kind:3,n:175,tag:'CAFFÈ AURORA'});
barriers.push({x:1259,y:1086,w:122,h:25},{x:1272,y:1062,w:98,h:14});
const pedestrians=[];
for(let i=0;i<48;i++){const xa=XS[Math.floor(rng()*XS.length)],ya=YS[Math.floor(rng()*YS.length)],v=rng()>.57;pedestrians.push({x:xa+(v?rng()>.5?70:-70:(rng()-.5)*250),y:ya+(v?(rng()-.5)*235:rng()>.5?70:-73),v,phase:rng()*TAU,color:['#4b6261','#8b6462','#9c8158','#626071','#386474','#596c47'][i%6],heading:v?Math.PI/2:0,k:i,cross:i%7===0});}
const roadAt=(x,y)=>roadsX.some(([a,r])=>Math.abs(a-x)<r)||roadsY.some(([a,r])=>Math.abs(a-y)<r);
const obstacle=(x,y,pad,phase)=>x<28||y<28||x>W-28||y>H-28||
 roofs.some(o=>x>o.x-pad&&x<o.x+o.w+pad&&y>o.y-pad&&y<o.y+o.h+pad)||
 (phase==='chase'&&barriers.some(o=>x>o.x-pad&&x<o.x+o.w+pad&&y>o.y-pad&&y<o.y+o.h+pad));
// Prefer a free curb on the passenger side, but search nearby if parked along a wall.
function beside(x,y,a,phase,avoid=null){
 for(const radius of [36,48,60,24,72,16])
  for(const angle of [a-Math.PI/2,a+Math.PI/2,a+Math.PI,a,a+3*Math.PI/4,a-3*Math.PI/4]){
   const q={x:x+Math.cos(angle)*radius,y:y+Math.sin(angle)*radius};
   if(!obstacle(q.x,q.y,6,phase)&&(!avoid||!near(q,avoid,24)))return q;
  }
 return {x,y};
}
const cityRoof=['#77584c','#646662','#4d5c62','#82725a','#555c66'];
function makeStatic(){
 if(typeof document==='undefined')return null;
 const layer=document.createElement('canvas');layer.width=W;layer.height=H;
 const c=layer.getContext('2d',{alpha:false});
 f(c,'#373e34',0,0,W,H);
 const rand=seeded(3027);
 for(let i=0;i<7800;i++){const x=rand()*W,y=rand()*H;f(c,['#3d4739','#495044','#47453c','#41463a'][i%4],x,y,1+rand()*2,1);}
 for(const [x,r] of roadsX){f(c,'#827e6c',x-r-19,0,2*r+38,H);f(c,'#adb39f',x-r-3,0,2*r+6,H);f(c,'#30363a',x-r,0,2*r,H);}
 for(const [y,r] of roadsY){f(c,'#837f70',0,y-r-19,W,2*r+38);f(c,'#a4a493',0,y-r-3,W,2*r+6);f(c,'#30363a',0,y-r,W,2*r);}
 for(const [x,r] of roadsX)for(const [y,q] of roadsY)f(c,'#30363a',x-r,y-q-18,2*r,2*q+36);
 for(const [y,r] of roadsY)for(const [x,q] of roadsX)f(c,'#30363a',x-q-18,y-r,2*q+36,2*r);
 for(let i=0;i<4900;i++){const x=rand()*W,y=rand()*H;if(roadAt(x,y))f(c,i%2===0?'#394044':'#33393c',x,y,2+rand()*3,1);}
 for(const [x,r] of roadsX){
  for(let y=19;y<H;y+=43)if(!roadsY.some(([a,q])=>Math.abs(a-y)<q+24))f(c,'#78766b',x-1,y,2,18);
  for(let y=12;y<H;y+=15)if(!roadsY.some(([a,q])=>Math.abs(a-y)<q+23)){f(c,'#8b887b',x-r-14,y,6,1);f(c,'#8b887b',x+r+8,y,6,1);}
 }
 for(const [y,r] of roadsY){
  for(let x=19;x<W;x+=43)if(!roadsX.some(([a,q])=>Math.abs(a-x)<q+24)){if(y===640){f(c,'#918262',x,y-3,28,2);f(c,'#918262',x,y+3,28,2);f(c,'#626764',x,y-48,23,1);f(c,'#626764',x,y+48,23,1);}else f(c,'#78766a',x,y-1,18,2);}
  for(let x=14;x<W;x+=15)if(!roadsX.some(([a,q])=>Math.abs(a-x)<q+23)){f(c,'#929084',x,y-r-14,1,7);f(c,'#929084',x,y+r+8,1,7);}
 }
 for(const [x,y] of walks)if(y!==640){
  const rr=roadsX.find(v=>v[0]===x)[1],qy=roadsY.find(v=>v[0]===y)[1];
  for(let i=-rr+9;i<rr-4;i+=12)f(c,'#9b9b8e',x+i,y+qy+3,5,12);
  for(let i=-qy+9;i<qy-4;i+=12)f(c,'#8f9289',x+rr+4,y+i,12,4);
 }
 for(const o of parks){const {x,y,w,h}=o;f(c,'#242f26',x-4,y-4,w+8,h+8);f(c,'#50644e',x,y,w,h);f(c,'#858877',x,y+h*.46,w,12);f(c,'#858877',x+w*.49,y,12,h);if(h>75){f(c,'#4e5860',x+10,y+12,44,52);f(c,'#b67a46',x+13,y+15,38,46);f(c,'#627c70',x+15,y+17,34,40);stroke(c,[[x+19,y+50],[x+29,y+31],[x+41,y+48]],'#e4cb98',2);}}
 for(const o of roofs){
  const {x,y,w,h,kind,n,tag}=o, r=seeded(n+44),pal=cityRoof[kind];
  f(c,'#22282a',x+8,y+8,w+9,h+12);
  f(c,'#202326',x-2,y-2,w+4,h+14);
  f(c,'#4d4a47',x+1,y+h-5,w-2,16);
  for(let k=x+8;k<x+w-9;k+=16)f(c,k%3===0?'#be9c62':'#292e31',k,y+h+1,7,5);
  f(c,pal,x,y,w,h);f(c,'#ad9f8b',x+2,y+2,w-4,2);
  if(kind===0||kind===4){poly(c,[[x,y],[x+w,y],[x+w-8,y+h*.51],[x+8,y+h*.51]],kind===0?'#8a6d58':'#656e79');for(let Y=7;Y<h-3;Y+=9){f(c,'#26262e44',x+2,y+Y,w-4,1);for(let X=2+(Y%2)*5;X<w-12;X+=11)f(c,'#aaa59a44',x+X,y+Y+2,1,6);}f(c,'#c0a184',x+7,y+h*.51,w-14,2);}
  else {f(c,'#34393c',x+5,y+5,w-10,h-10);f(c,pal,x+8,y+8,w-16,h-16);for(let Y=13;Y<h-12;Y+=13)f(c,'#1d292c48',x+9,y+Y,w-18,1);}
  for(let j=0;j<2+(kind%2);j++){const sx=x+10+r()*(w-27),sy=y+10+r()*(h-26);f(c,'#252629',sx+3,sy+3,17,13);f(c,'#777971',sx,sy,15,12);f(c,'#9c9b8a',sx+1,sy+1,13,2);for(let d=0;d<6;d+=2)f(c,'#485359',sx+4,sy+4+d,7,1);}
  if(tag){f(c,kind===3?'#3f453a':'#41485c',x+4,y+h-12,w-8,19);label(c,tag,x+w/2,y+h+1,'#e6dcbf',10,'center');}
 }
 for(const [x,y,r] of greens){oval(c,x+3,y+5,r,r*.75,'#28382f');oval(c,x,y,r,r*.74,'#53614a');oval(c,x-4,y-3,r*.57,r*.43,'#697557');oval(c,x+3,y+4,r*.54,r*.45,'#3f5547');}
 for(const [x,y] of benches){f(c,'#302b24',x,y,26,8);f(c,'#8c7351',x+1,y+1,24,2);f(c,'#aa8d60',x+1,y+4,24,2);}
 for(const [x,y] of buses){f(c,'#242c32',x,y+4,44,15);f(c,'#51676d',x+2,y,41,12);f(c,'#97aaa5',x+4,y+2,37,2);f(c,'#bfa965',x+48,y+1,4,12);label(c,'BUS',x+11,y+10,'#dadcbd',8);}
 for(const [x,y] of lamp){oval(c,x+8,y+10,9,7,'#161c2080');f(c,'#262d32',x,y,3,14);f(c,'#dac787',x-1,y-2,9,6);f(c,'#efe0b3',x,y-1,6,3);}
 // Parks, contextual map landmarks, and a clearly marked plaza apron.
 for(let k=0;k<8;k++){const x=2050+k*37;f(c,k%2?'#555753':'#676960',x,805,32,12);f(c,'#22292c',x+2,817,27,4);f(c,'#8e8369',x+2,806,24,1);}
 for(let i=0;i<11;i++){const y=65+i*10;f(c,i%2?'#5c5960':'#77737a',2626+i*3,y,228-i*6,7);}
 f(c,'#393742',2666,155,148,19);label(c,'PIAZZA DELLA SPIGA',2740,169,'#dcd0b7',12,'center');
 return layer;
}
let staticLayer,ignazioAtlas,evyAtlas;
if(typeof Image==='function')preloadZenith().then(()=>{ignazioAtlas=makeIgnazioOverheadAtlas();evyAtlas=makeZenithAtlas('evy')??makeLeadOverheadAtlas('evy');});
function car(c,o){
 const x=o.x,y=o.y,a=o.a??0; c.save();c.translate(x,y);c.rotate(a);
 oval(c,4,3,23,12,'#15171a8d');
 f(c,'#171a1c',-17,-12,9,5);f(c,'#171a1c',9,-12,9,5);f(c,'#171a1c',-17,7,9,5);f(c,'#171a1c',9,7,9,5);
 const d=o.dent;poly(c,[[-21,-7],[-16,-10],[13,-10],[d?18:20,-8],[22,-3],[22,4],[d?18:20,8],[13,10],[-17,10],[-21,7]],o.color??'#454d52','#111719',2);
 poly(c,[[-11,-8],[-1,-10],[7,-9],[13,-7],[13,7],[7,9],[-1,10],[-11,8]],'#2c343c','#22292c');
 poly(c,[[-2,-8],[8,-7],[9,7],[-2,8]],o.gloss??'#6e7477');
 f(c,'#768188',-9,-6,5,12);f(c,'#4e626c',10,-6,4,12);
 stroke(c,[[-17,-8],[-12,-8],[-9,-5]],'#d2d7cf66',1.1);stroke(c,[[15,-6],[19,-5],[20,-2]],'#e4e6d077',1);
 f(c,'#9b4845',-21,-7,4,3);f(c,'#9b4845',-21,4,4,3);f(c,'#ded1a6',19,-6,3,3);f(c,'#ded1a6',19,3,3,3);
 if(d){stroke(c,[[14,-9],[12,-5],[17,-2],[14,2],[22,5]],'#151618',2);stroke(c,[[15,-6],[18,-4],[16,-1],[20,1]],'#858077',1);f(c,'#363138',13,5,5,3);}
 if(o.hostile){f(c,'#4060a2',-2,-7,10,2);f(c,'#6f83ab',5,5,4,1);}
 if(o.hit>0){c.globalAlpha=.6;f(c,'#ffb05d',-14,-8,28,16);}
 c.restore();
}
function person(c,p,t){
 const k=p.k??1,x=p.x,y=p.y, a=p.a??p.heading??0;
 const atlas=p.hero?ignazioAtlas:p.evy?evyAtlas:null;
 if(atlas){const dir=((Math.round((a+Math.PI/2)/(Math.PI/4))%8)+8)%8;const cell=p.walk?1+Math.floor(t*13)%8:0;c.drawImage(atlas,cell*72,dir*72,72,72,x-25,y-24,50,50);return;}
 const s=Math.sin(t*7+k*1.1)*(p.walk===false?0:3);
 c.save();c.translate(x,y);c.rotate(a);
 oval(c,-1,2,9,5,'#12182085');stroke(c,[[-4,-3],[s-3,-3]],'#292d31',3);stroke(c,[[-4,3],[-s-3,3]],'#24292e',3);
 oval(c,-2,0,6.1,8.4,p.color??'#873b49');oval(c,1,-1,4,5,'#24232a');oval(c,2,0,3.8,4.2,k%3===0?'#91614f':'#bd9378');oval(c,2,-1.7,3.6,2.7,k%4===0?'#7e583d':'#392f34');c.restore();
}
function ring(c,x,y,t){
 c.strokeStyle='#fad114';c.lineWidth=1.5;c.beginPath();c.ellipse(x,y,27+Math.sin(t*5)*2,20,0,0,TAU);c.stroke();
 oval(c,x,y-28,10,10,'#17171ce8');label(c,'A',x,y-24,'#fad114',12,'center');
}
function boxPortal(c,x,y,t){
 const pulse=.82+.17*Math.sin(t*5);
 c.globalAlpha=pulse;c.fillStyle='#191525';c.fillRect(x-14,y-28,28,31);
 c.strokeStyle='#f0daff';c.lineWidth=1.5;c.strokeRect(x-14,y-28,28,31);
 c.strokeStyle='#9b73e0';c.strokeRect(x-11,y-25,22,25);
 c.beginPath();c.moveTo(x-9,y-20);c.lineTo(x+7,y-20);c.moveTo(x-9,y-15);c.lineTo(x+7,y-15);c.moveTo(x-9,y-10);c.lineTo(x+7,y-10);c.stroke();
 c.globalAlpha=1;
}
function roadBarrier(c,b){
 f(c,'#231f23',b.x-2,b.y-2,b.w+4,b.h+4);f(c,'#a88a47',b.x,b.y,b.w,b.h);for(let x=0;x<b.w;x+=16)poly(c,[[b.x+x,b.y],[b.x+Math.min(x+7,b.w),b.y],[b.x+Math.min(x+12,b.w),b.y+b.h],[b.x+Math.min(x+5,b.w),b.y+b.h]],'#523d34');
 for(const x of [b.x+3,b.x+b.w-5])oval(c,x,b.y-4,4,4,'#ff9861');
}
const radio=[
 ['Voce alla radio','Creatore di noi tutti. I blasfemi non avranno spazio nella tua creazione.'],
 ['Voce alla radio','Lo specchio è stato aperto troppe volte. E ora siamo pronti a risigillarlo per sempre.'],
 ['Ignazio','Ma chi sono ’sti sciroccati?'],
 ['Evy','Non lo so. Ma comincio a trovare somiglianze con il mio universo.']
];
const communion=[
 ['Voce alla radio','Cari miei scritti. Mi pregherete in Piazza della Spiga, per la vostra lettura odierna di me.'],
 ['Evy','Okay. Posso confessarti che questo non l’avevo mai visto neanche io.'],
 ['Ignazio','Ah, io non lo saprei neanche immaginare.'],
 ['Evy','No. Secondo me lo potresti veramente immaginare.'],
 ['Ignazio','Stai dicendo che sono sonnambulo e lo sto scrivendo mentre dormo?'],
 ['Evy','Non so neanche cosa sia un libro. Ma se tutto questo è già stato scritto, allora quel libro c’entra.']
];
export function createCity({phase='chase',onDone=()=>{},say=()=>{}}={}){
 let state,prior={},emitted=new Set();
 const emit=(key,lines)=>{if(!emitted.has(key)){emitted.add(key);say(lines);}};
 function reset(){
  emitted=new Set();prior={};
  const at=phase==='chase'?start:phase==='plaza'?{x:1020,y:678}:{x:2815,y:413};
  const inCar=phase==='plaza',a=phase==='chase'?Math.PI:0;
  const spawnAt=inCar?at:beside(at.x,at.y,a,phase);
  state={evy:{...spawnAt,a,walk:false,aboard:inCar,trail:[{...at}]},t:0, stage:phase==='chase'?'approach':phase==='plaza'?'roam':'escape', x:at.x,y:at.y,a:phase==='chase'?Math.PI:0,v:0,mode:phase==='plaza'?'car':'foot',parked:phase==='plaza'?{...at,a:0,color:'#4f6073',hostile:true}:null,carColor:phase==='chase'?'#555753':'#4f6073',sx:at.x,sy:at.y,done:false,stageTime:0,dist:0,cars:[],fired:0,shootCD:0,flash:0,fx:[],sent:0,after:0,routeSign:1,repair:0,exit:false,radio:0,ramCD:0,security:[],hint:'',go:false,walk:false};
 }
 reset();
 function stepStage(v){state.stage=v;state.stageTime=0;}
 function finish(){if(state.done)return;state.done=true;onDone();}
 function dust(x,y,col='#a89875',n=4){
  const s=state;for(let i=0;i<n;i++){const a=((s.t*121+i*73)%360)*Math.PI/180,z=12+i*9;s.fx.push({x,y,vx:Math.cos(a)*z,vy:Math.sin(a)*z,life:.27+i*.035,col});}
 }
 function spawn(ox=0){
  const s=state;if(s.sent>=8)return;
  const a=s.a,side=(s.sent%2?25:-24)+ox,far=145+(s.sent%3)*15;
  let x=s.x-Math.cos(a)*far+Math.cos(a+Math.PI/2)*side,y=s.y-Math.sin(a)*far+Math.sin(a+Math.PI/2)*side;
  if(obstacle(x,y,8,phase)){const rx=XS.reduce((best,p)=>Math.abs(p-x)<Math.abs(best-x)?p:best,XS[0]);const ry=YS.reduce((best,p)=>Math.abs(p-y)<Math.abs(best-y)?p:best,YS[0]);if(Math.abs(rx-x)<Math.abs(ry-y))x=rx;else y=ry;}
  if(obstacle(x,y,8,phase))return;
  s.cars.push({x,y,a,v:154+((s.sent*31)%35),color:['#303940','#414849','#36495a','#57464b'][s.sent%4],gloss:'#636e75',hostile:true,hp:3,hit:0,idx:s.sent++});
 }
 function senseTarget(){
  const s=state;
  if(phase==='escape')return back;
  if(phase==='plaza')return s.stage==='roam'?null:gate;
  if(s.stage==='approach')return homeCar;
  if(s.stage==='aim')return {x:1320,y:1320};
  if(s.stage==='turn')return Math.abs(s.y-1320)>35?{x:1320,y:1320}:{x:s.x<1307?820:1770,y:1320};
  if(s.stage==='pursuit'&&s.y>705)return {x:s.routeSign>0?1770:820,y:640};
  if(['pursuit','fast'].includes(s.stage))return {x:2352,y:663};
  return null;
 }
 function move(p,x,y,pad){
  let did=false;
  if(!obstacle(x,p.y,pad,phase)){p.x=x;did=true;}
  if(!obstacle(p.x,y,pad,phase)){p.y=y;did=true;}
  return did;
 }
 // Independent NPC position. Trail samples are points the player actually traversed, so
 // corners of buildings are navigable without an unbounded per-frame path search.
 function boardEvy(s){Object.assign(s.evy,{x:s.x,y:s.y,a:s.a,walk:false,aboard:true,trail:[]});}
 function exitEvy(s){
  const q=beside(s.parked.x,s.parked.y,s.parked.a,phase,s);
  Object.assign(s.evy,{...q,a:s.parked.a,walk:false,aboard:false,trail:[{x:s.x,y:s.y}]});
 }
 function segmentOpen(p,q){
  const n=Math.max(1,Math.ceil(hypot(q.x-p.x,q.y-p.y)/9));
  for(let i=1;i<=n;i++)if(obstacle(p.x+(q.x-p.x)*i/n,p.y+(q.y-p.y)*i/n,6,phase))return false;
  return true;
 }
 // Grid search is bounded and cached for this immutable map. It is only used
 // if the direct route and trail both fail, never inside the drawing loop.
 let nav,links;
 function routeTo(from,to){
  const cell=20,nx=Math.ceil(W/cell),ny=Math.ceil(H/cell),size=nx*ny;
  const point=i=>({x:(i%nx+.5)*cell,y:(Math.floor(i/nx)+.5)*cell});
  if(!nav){nav=new Uint8Array(size);links=new Uint8Array(size);for(let i=0;i<size;i++){const p=point(i);nav[i]=obstacle(p.x,p.y,6,phase)?0:1;}}
  const join=q=>{
   let best=-1,bestD=Infinity;const ox=Math.floor(q.x/cell),oy=Math.floor(q.y/cell);
   for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
    const x=ox+dx,y=oy+dy;if(x<0||x>=nx||y<0||y>=ny)continue;
    const i=y*nx+x,p=point(i),d=hypot(q.x-p.x,q.y-p.y);
    if(nav[i]&&d<bestD&&segmentOpen(q,p)){bestD=d;best=i;}
   }return best;
  };
  const start=join(from),goal=join(to);if(start<0||goal<0)return [];
  const parent=new Int32Array(size);parent.fill(-1);parent[start]=start;
  const queue=new Int32Array(size);queue[0]=start;let n=1,j=0;
  while(j<n&&parent[goal]<0){
   const i=queue[j++],x=i%nx,y=Math.floor(i/nx);
   if(!(links[i]&16)){
    let m=16;
    for(const [dx,dy,bit] of [[1,0,1],[-1,0,2],[0,1,4],[0,-1,8]]){
     const xx=x+dx,yy=y+dy;if(xx<0||xx>=nx||yy<0||yy>=ny)continue;
     const k=yy*nx+xx;if(nav[k]&&!obstacle((x+.5+dx*.5)*cell,(y+.5+dy*.5)*cell,6,phase))m|=bit;
    }links[i]=m;
   }
   for(const [k,bit] of [[i+1,1],[i-1,2],[i+nx,4],[i-nx,8]])if(links[i]&bit&&parent[k]<0){parent[k]=i;queue[n++]=k;}
  }
  if(parent[goal]<0)return [];
  const route=[];for(let i=goal;;i=parent[i]){route.push(point(i));if(i===start)break;}
  return route.reverse();
 }
 function updateEvy(s,dt){
  const e=s.evy;
  if(s.mode==='car'){if(!e.aboard)boardEvy(s);else Object.assign(e,{x:s.x,y:s.y,a:s.a,walk:false});return;}
  if(s.done)return;
  e.aboard=false;const trail=e.trail;
  const current={x:s.x,y:s.y};
  if(!trail.length||!near(trail.at(-1),s,9))trail.push(current);
  if(trail.length>130)trail.shift();
  const gap=hypot(s.x-e.x,s.y-e.y);
  if(gap<35&&segmentOpen(e,current)){e.walk=false;trail.splice(0,trail.length,current);return;}
  // Use last reachable point, keeping the ally on her own trajectory even as Ignazio turns.
  let target=gap<100&&segmentOpen(e,current)?current:null;
  if(!target){for(let i=trail.length-1;i>=0;i--){
   const q=trail[i];if(near(e,q,8)||hypot(q.x-e.x,q.y-e.y)>140)continue;
   if(segmentOpen(e,q)){target=q;break;}
  }}
  if(!target){
   // A shadowing shortcut may have led to the other side of a corner; reconnect
   // using a small grid route, only on the rare blocked case and throttled.
   e.retry=(e.retry??0)-dt;
   if(e.retry<=0){e.retry=.55;e.routeCalls=(e.routeCalls??0)+1;e.route=routeTo(e,current);}
   const route=e.route??[];
   while(route.length&&near(e,route[0],8))route.shift();
   if(route.length&&segmentOpen(e,route[0]))target=route[0];
   else{e.walk=false;return;}
  }else{e.route=null;e.retry=0;}
  const dx=target.x-e.x,dy=target.y-e.y,d=hypot(dx,dy);
  if(d<.1){e.walk=false;return;}
  const v=gap>100?170:gap>60?132:94;
  const step=Math.min(d,v*dt,target===current?Math.max(0,gap-32):Infinity);
  const x=e.x,y=e.y;
  if(step>.02)move(e,e.x+dx/d*step,e.y+dy/d*step,6);
  e.walk=hypot(e.x-x,e.y-y)>.02;
  if(e.walk)e.a=Math.atan2(e.y-y,e.x-x);
 }
 function update(dt,input={}){
  const s=state;if(s.done)return;
  dt=clamp(Number(dt)||0,0,.065);if(dt===0)return;
  const dx=Number(!!input.right)-Number(!!input.left),dy=Number(!!input.down)-Number(!!input.up);
  const aClick=input.aPressed===true||!!input.a&&!prior.a,bClick=input.bPressed===true||!!input.b&&!prior.b;
  prior={a:!!input.a,b:!!input.b};s.t+=dt;s.stageTime+=dt;s.shootCD=Math.max(0,s.shootCD-dt);s.flash=Math.max(0,s.flash-dt);s.ramCD=Math.max(0,s.ramCD-dt);
  s.fx=s.fx.filter(q=>q.life>0);for(const q of s.fx){q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;}
  if(phase==='chase'&&s.t<.15)emit('departure', [['Evy','Ok, e ora cosa facciamo?'],['Ignazio','Andiamo al Bar Aurora. Lì c’è sempre gente, sicuramente ci sapranno dire qualcosa.']]);
  if(phase==='escape'){
   emit('escape-talk',[['Ignazio','Mi sa che qualcuno si sarà arrabbiato per bene.'],['Evy','Di certo non si sono divertiti a guardarci sconfiggere quel fantoccio. Ora sono io a chiederti un favore. Vorrei tanto tornare a casa, adesso.'],['Ignazio','D’accordo, vieni con me.']]);
  }
  if(s.stage==='blockade'){
   s.v=Math.max(0,s.v-510*dt);s.x+=s.v*dt;
   s.evy.x=s.x;s.evy.y=s.y;s.evy.a=s.a;if(s.stageTime>1.2)finish();return;
  }
  const oldX=s.x,oldY=s.y;
  if(s.mode==='foot'){
   s.walk=!!(dx||dy);
   if(s.walk){const n=hypot(dx,dy);s.a=Math.atan2(dy,dx);move(s,s.x+dx*115*dt/n,s.y+dy*115*dt/n,6);}
   if(s.stage==='approach'&&aClick&&near(s,homeCar,43)){
    s.mode='car';s.x=homeCar.x;s.y=homeCar.y;s.a=-Math.PI/2;boardEvy(s);stepStage('aim');
    emit('wheel',[['Evy','Ma la tua specie non ha ancora superato la ruota?']]);
   }
   if(phase==='plaza'&&s.parked&&aClick&&near(s,s.parked,43)){
    s.mode='car';s.x=s.parked.x;s.y=s.parked.y;s.a=s.parked.a;s.parked=null;boardEvy(s);
   }
   if(phase==='plaza'&&s.stage==='gate'&&near(s,gate,51)&&(aClick||near(s,gate,24)))finish();
   if(phase==='escape'&&near(s,back,47)&&aClick)finish();
  } else {
   const steer=!!(dx||dy), wanted=steer?Math.atan2(dy,dx):s.a, da=delta(s.a,wanted);
   const max=s.stage==='fast'?353:phase==='plaza'?268:275;
   // Low grip at speed, real lift-off braking, and a gentle arcade turn assist near junctions.
   const accel=s.v<125?444:265;
   const steering=(s.v<146?7.2:4.2)*dt;
   if(steer)s.a+=clamp(da,-steering,steering);
   if(Math.abs(da)>.45&&s.v>132&&steer){s.v=Math.max(112,s.v-(88+70*Math.min(2,Math.abs(da)))*dt);if(Math.abs(da)>.9&&s.t%0.10<dt)dust(s.x-Math.cos(s.a)*15,s.y-Math.sin(s.a)*15,'#a09a81',1);}
   else if(steer)s.v=Math.min(max,s.v+accel*dt);
   else s.v=Math.max(0,s.v-440*dt);
   if((phase==='plaza'||phase==='chase'&&!['pursuit','fast'].includes(s.stage))&&input.b)s.v=Math.max(0,s.v-550*dt);
   const oldV=s.v;
   let nx=s.x+Math.cos(s.a)*s.v*dt,ny=s.y+Math.sin(s.a)*s.v*dt;
   if(!roadAt(nx,ny))s.v=Math.min(s.v,128);
   if(obstacle(nx,ny,13,phase)){
    const hx=obstacle(nx,s.y,13,phase),hy=obstacle(s.x,ny,13,phase);
    nx=hx?s.x:nx;ny=hy?s.y:ny;s.v*=.60;
    if(oldV>96&&s.ramCD===0){dust(s.x,s.y,'#d6a86a',6);s.ramCD=.32;}
   }
   move(s,nx,ny,12);
   if(phase==='plaza'&&aClick&&s.v<26){s.parked={x:s.x,y:s.y,a:s.a,color:s.carColor,hostile:true};s.mode='foot';s.v=0;if(!obstacle(s.x+20,s.y+18,6,phase)){s.x+=20;s.y+=18;}exitEvy(s);}
  }
  const dist=hypot(s.x-oldX,s.y-oldY);s.dist+=dist;
  updateEvy(s,dt);
  s.sx=sat(1-Math.exp(-dt*5.5),s.sx,s.x+(s.mode==='car'?Math.cos(s.a)*s.v*.45:0));
  s.sy=sat(1-Math.exp(-dt*5.5),s.sy,s.y+(s.mode==='car'?Math.sin(s.a)*s.v*.45:0));
  if(phase==='chase'){
   if(s.stage==='aim'&&Math.abs(s.x-1320)<50&&Math.abs(s.y-1320)<29)stepStage('turn');
   if(s.stage==='turn'&&Math.abs(s.x-1320)>113){
    s.routeSign=s.x>1320?1:-1;stepStage('pursuit');spawn();spawn();
    emit('tires',[['Ignazio','Oddio, cosa faccio?'],['Evy','Spara!']]);
   }
   if(s.stage==='pursuit'&&Math.abs(s.y-640)<94&&s.dist>710){stepStage('fast');}
   if(s.stage==='fast'&&s.x>2295&&Math.abs(s.y-640)<150){
    s.security=[{x:2401,y:596,a:Math.PI/2,color:'#3a4758',hostile:true},{x:2401,y:699,a:Math.PI/2,color:'#4c4a56',hostile:true}];
    s.mode='car';s.a=0;s.y=clamp(s.y,591,706);s.x=Math.min(s.x,2316);s.v=Math.min(s.v,205);stepStage('blockade');dust(s.x,s.y,'#b9aa89',12);
   }
   if(['pursuit','fast'].includes(s.stage)){
    const canShoot=emitted.has('tires');
    if(canShoot&&(bClick||input.b)&&s.shootCD<=0){s.shootCD=.36;s.fired=.14;const candidates=s.cars.filter(p=>near(s,p,420)&&Math.abs(delta(s.a+Math.PI,Math.atan2(p.y-s.y,p.x-s.x)))<.88);const hit=candidates.sort((a,b)=>hypot(a.x-s.x,a.y-s.y)-hypot(b.x-s.x,b.y-s.y))[0];if(hit){hit.hp--;hit.hit=.16;dust(hit.x,hit.y,'#f3a277',5);}}
    s.fired=Math.max(0,s.fired-dt);
    for(const p of s.cars){
     const gap=hypot(s.x-p.x,s.y-p.y);const offset=p.idx%2?26:-24;
     const tx=s.x-Math.cos(s.a)*Math.min(96,Math.max(31,gap*.25))+Math.cos(s.a+Math.PI/2)*offset;
     const ty=s.y-Math.sin(s.a)*Math.min(96,Math.max(31,gap*.25))+Math.sin(s.a+Math.PI/2)*offset;
     let to=Math.atan2(ty-p.y,tx-p.x);
     let px=p.x+Math.cos(to)*27,py=p.y+Math.sin(to)*27;
     if(obstacle(px,py,12,phase)){
      const want=[0,Math.PI/2,Math.PI,Math.PI*1.5].filter(a=>!obstacle(p.x+Math.cos(a)*36,p.y+Math.sin(a)*36,12,phase)).sort((a,b)=>Math.abs(delta(to,a))-Math.abs(delta(to,b)));
      if(want.length)to=want[p.idx%7===0&&want.length>1?1:0];
     }
     p.a+=clamp(delta(p.a,to),-6.3*dt,6.3*dt);
     const speed=gap<58?Math.min(s.v*.75,90):gap>390?360:Math.min(315,Math.max(130,s.v+25));
     move(p,p.x+Math.cos(p.a)*speed*dt,p.y+Math.sin(p.a)*speed*dt,11);
     if(near(p,s,32)&&s.ramCD===0){s.ramCD=.7;s.v*=.88;s.flash=.24;dust(s.x,s.y,'#df9f65',8);}
     p.hit=Math.max(0,p.hit-dt); if(p.hp===0)dust(p.x,p.y,'#df9d61',12);
    }
    const before=s.cars.length;s.cars=s.cars.filter(p=>p.hp>0);
    if(before>s.cars.length)s.after=.75;
    if(s.cars.length<2&&s.sent<8){s.after-=dt;if(s.after<=0){s.after=.75;while(s.cars.length<2&&s.sent<8){const sent=s.sent;spawn();if(s.sent===sent)break;}}}
   }
  }
  if(phase==='plaza'){
   if(s.stage==='roam'&&s.stageTime>2)emit('prayer',radio);
   if(s.stage==='roam'&&s.stageTime>32){stepStage('gate');emit('annuncio',communion);}
   if(s.stage==='gate'&&s.mode==='car'&&near(s,gate,120)){
    s.v=Math.min(s.v,42);emit('barricata',[['Ignazio','Mi sa che da qui ci conviene proseguire a piedi.']]);
   }
  }
 }
 function title(){
  const {stage,mode}=state;
  if(phase==='escape')return 'GO · VERSO IL PORTALE';
  if(stage==='approach')return 'GO · RAGGIUNGI L’AUTO';
  if(stage==='aim')return 'GO · DIREZIONE BAR AURORA';
  if(stage==='turn')return 'STRADA CHIUSA · SVOLTA';
  if(stage==='pursuit')return 'GO · STRADA A SCORRIMENTO VELOCE';
  if(stage==='fast')return 'GO · RESTA SULLA STRADA VELOCE';
  if(stage==='blockade')return 'STRADA SBARRATA';
  if(stage==='roam')return 'SEGNALE SENZA FREQUENZA';
  return mode==='car'?'GO · PIAZZA DELLA SPIGA':'GO · PROSEGUI A PIEDI';
 }
 function draw(c,w=960,h=540){
  const s=state;
  if(staticLayer===undefined)staticLayer=makeStatic();
  if(ignazioAtlas===undefined&&typeof document!=='undefined')ignazioAtlas=makeIgnazioOverheadAtlas();
  if(evyAtlas===undefined&&typeof document!=='undefined')evyAtlas=makeZenithAtlas('evy')??makeLeadOverheadAtlas('evy');
  // Portrait keeps the native sprite proportions, reducing horizontal span rather than shrinking the city to a ribbon.
  const scale=w<h?Math.min(w/470,h/590)*1.12:Math.min(w/960,h/540)*1.12,cx=clamp(s.sx,w/(2*scale),W-w/(2*scale)),cy=clamp(s.sy,h/(2*scale),H-h/(2*scale));
  const l=cx-w/(2*scale),r=cx+w/(2*scale),b=cy+h/(2*scale),u=cy-h/(2*scale);
  const vis=(o,n=60)=>o.x>l-n&&o.x<r+n&&o.y>u-n&&o.y<b+n;
  const toScreen=q=>({x:(q.x-cx)*scale+w/2,y:(q.y-cy)*scale+h/2});
  c.save();
  f(c,'#354136',0,0,w,h);c.translate(w/2,h/2);c.scale(scale,scale);c.translate(-cx,-cy);
  if(staticLayer)c.drawImage(staticLayer,Math.floor(l),Math.floor(u),Math.ceil(r-l)+1,Math.ceil(b-u)+1,Math.floor(l),Math.floor(u),Math.ceil(r-l)+1,Math.ceil(b-u)+1);
  // Parked and loop traffic occupy different lanes from the route markers.
  const neutral=['#685852','#74766f','#646768','#5a6971','#747b60','#695d60'];
  for(let j=0;j<11;j++){const row=[210,1000,1320,1530][j%4],offset=j%2===0?-33:34, x=(((j*244+s.t*(j%2?-1:1)*(39+j%4*7))%W)+W)%W;const o={x,y:row+offset,a:j%2?Math.PI:0,color:neutral[j%neutral.length]};if(vis(o)&&!near(o,s,95))car(c,o);}
  for(let j=0;j<11;j++){const x=XS[j%XS.length]+(j%2===0?-43:42),y=371+Math.floor(j/3)*325;const o={x,y,a:Math.PI/2,color:neutral[j%neutral.length]};if(vis(o)&&!near(o,s,44)&&!obstacle(x,y,14,phase))car(c,o);}
  if(phase==='chase'&&s.stage!=='blockade')for(const q of barriers)if(vis(q,142))roadBarrier(c,q);
  for(const p0 of pedestrians){
   const q={...p0}, sway=Math.sin(s.t*(p0.k%3===0?.34:.24)+p0.phase)*(q.cross?71:36);
   if(q.cross){if(q.v)q.x+=sway;else q.y+=sway;q.a=q.v?0:Math.PI/2;}
   else if(q.v)q.y+=sway;else q.x+=sway;
   if(vis(q,12)&&!obstacle(q.x,q.y,6,phase)&&!(s.mode==='car'&&near(s,q,38)))person(c,q,s.t);
  }
  if(phase==='escape'||phase==='plaza'){
   for(const [x,y] of [[1434,720],[1925,1050],[2410,983],[2883,385],[2263,300]]){
    if(!vis({x,y},12))continue;
    stroke(c,[[x-9,y-14],[x+3,y-4],[x-8,y+2],[x+14,y+13]],'#161e25',2.4);
    if(Math.sin(s.t*3.1+x)*Math.cos(s.t*5+y)>.24)stroke(c,[[x-9,y-14],[x+3,y-4],[x-8,y+2],[x+14,y+13]],'#b488d8a6',1.1);
   }
   const crng=seeded(242);
   for(let i=0;i<24;i++){const p={x:gate.x-117+crng()*235+(phase==='escape'?178:0),y:gate.y-24+crng()*69,k:i,walk:false,color:neutral[(i+2)%6],a:crng()*TAU};if(vis(p))person(c,p,s.t);}
   if(phase==='plaza')for(const q of [{x:2676,y:144,w:99,h:13},{x:2786,y:144,w:26,h:13}])roadBarrier(c,q);
   if(phase==='escape'){for(let i=0;i<8;i++){const x=2850+i*13,y=210+(i%3)*16;poly(c,[[x-9,y+8],[x-8,y-6],[x+2,y-4],[x+5,y-9],[x+10,y+6]],'#434955','#262d34');}}
  }
  if(s.stage==='approach'){car(c,{...homeCar,a:-Math.PI/2,color:s.carColor,dent:true});if(near(s,homeCar,60))ring(c,homeCar.x,homeCar.y,s.t);}
  if(s.parked&&s.mode==='foot'){car(c,s.parked);if(near(s,s.parked,56))ring(c,s.parked.x,s.parked.y,s.t);}
  for(const p of s.cars)if(p.hp>0&&vis(p))car(c,p);
  for(const p of s.security)car(c,p);
  if(s.mode==='car'){car(c,{x:s.x,y:s.y,a:s.a,color:s.carColor,dent:phase==='chase',hostile:phase==='plaza',hit:s.flash});}
  else{
   const ev={...s.evy,evy:true,color:'#b44c56',k:18};
   const player={x:s.x,y:s.y,a:s.a,hero:true,walk:s.walk,k:24};
   if(!ev.aboard&&ev.y>player.y){person(c,player,s.t);person(c,ev,s.t);}
   else{if(!ev.aboard)person(c,ev,s.t);person(c,player,s.t);}
  }
  if(s.fired>0){const muzzle={x:s.x-Math.cos(s.a)*24,y:s.y-Math.sin(s.a)*24};oval(c,muzzle.x,muzzle.y,7,4,'#f8c46b');stroke(c,[[muzzle.x,muzzle.y],[muzzle.x-Math.cos(s.a)*(s.fired*440),muzzle.y-Math.sin(s.a)*(s.fired*440)]],'#f4c27c99',1.6);}
  for(const q of s.fx)if(vis(q)){c.globalAlpha=clamp(q.life*2,0,1);f(c,q.col,q.x,q.y,3,2);}c.globalAlpha=1;
  if(phase==='escape'&&vis(back,70)){
   c.save();oval(c,back.x,back.y+9,24,17,'#17101bbb');c.shadowBlur=8;c.shadowColor='#ad85ee';boxPortal(c,back.x,back.y,s.t);c.restore();
   if(near(s,back,65))ring(c,back.x,back.y,s.t);
  }
  if(phase==='plaza'&&s.stage==='gate'&&s.mode==='foot'&&near(s,gate,59))ring(c,gate.x,gate.y,s.t);
  c.restore();

  const target=senseTarget(), narrow=w/h<1.3,ui=Math.max(.40,Math.min(w/(narrow?540:960),h/(narrow?590:540)));
  c.save();
  if(s.stage==='roam'||(phase==='plaza'&&s.stageTime<5)){
   const r=c.createLinearGradient(0,0,w,0);r.addColorStop(0,'#2d275700');r.addColorStop(.52,'#8067bd17');r.addColorStop(1,'#2d275700');
   if(Math.floor(s.t*9)%5===0)f(c,r,0,h*.36+Math.sin(s.t*1.5)*h*.2,w,3);
  }
  if(s.stage==='fast'){
   const gl=c.createLinearGradient(0,0,w,0);gl.addColorStop(0,'#171b2948');gl.addColorStop(.16,'#181d2800');gl.addColorStop(.86,'#181d2800');gl.addColorStop(1,'#181d2846');f(c,gl,0,0,w,h);
  }
  const titleW=Math.min(w-32*ui-(s.mode==='car'?132*ui:0),355*ui);
  f(c,'#161c25e9',16*ui,15*ui,titleW,44*ui);
  f(c,s.stage==='roam'?'#9a82c7':'#ead07b',16*ui,15*ui,3*ui,44*ui);
  label(c,'QUARTIERE SAN BARTOLOMEO',28*ui,32*ui,'#b2bac3',12*ui);
  c.textAlign='left';c.fillStyle=s.stage==='roam'?'#d4c2ed':'#eedeb1';c.font='bold '+14*ui+'px Lekton, monospace';c.fillText(title(),28*ui,49*ui,titleW-18*ui);
  if(s.mode==='car'){
   f(c,'#141b25e9',w-129*ui,15*ui,113*ui,33*ui);label(c,Math.round(s.v*.46)+' km/h',w-26*ui,37*ui,'#ece8d1',16*ui,'right');
   if(['pursuit','fast'].includes(s.stage))label(c,'B · SPARA',w-27*ui,65*ui,'#edc98d',12*ui,'right');
  }
  if(target&&!s.done&&hypot(target.x-s.x,target.y-s.y)>42){
   const p=toScreen(target),x=clamp(p.x,30*ui,w-30*ui),y=clamp(p.y,85*ui,h-36*ui),a=Math.atan2(p.y-h/2,p.x-w/2);
   c.save();c.translate(x,y);c.rotate(a);poly(c,[[12*ui,0],[-4*ui,-8*ui],[-1*ui,0],[-4*ui,8*ui]],'#f6ce5a','#221d25',2);c.restore();
  }
  if(s.stage==='roam'){f(c,'#161c25e9',Math.max(4,w/2-137*ui),h-36*ui,274*ui,25*ui);label(c,s.mode==='car'?'A da fermo · Scendi    B · Frena':'Esplora. La voce si sente anche qui.',w/2,h-19*ui,'#e0d7e9',12*ui,'center');}
  c.restore();
 }
 return {update,draw,reset,snapshot:()=>{const {x,y,a,v,t,stage,stageTime,mode,dist,done,sent,cars,evy}=state;return {phase,x,y,a,v,t,stage,stageTime,mode,dist,done,sent,pursuers:cars.length,evy:{x:evy.x,y:evy.y,a:evy.a,walk:evy.walk,aboard:evy.aboard,trailLength:evy.trail.length,routeCalls:evy.routeCalls??0,blocked:obstacle(evy.x,evy.y,6,phase)}};}};
}
