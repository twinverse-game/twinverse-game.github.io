import {drawEvyKick,preloadEvyKick,kickFrame,KICK_DURATION} from '../demo-6/assets/evy-kick-r2.mjs';
import {drawDeckRim} from './station-deck-view.mjs?v=r59';
import {dimensionalBolt} from './dimensional-bolt.mjs?v=r50';
import {createBridgeArt} from './twinverse-bridge-art.mjs?v=r56';
import {drawBunker} from './evy-bunker-art.mjs?v=r73';
import {isBunkerStage,stepBunkerCamera} from './evy-bunker-camera.mjs?v=r73';
import {bunkerTarget} from './evy-bunker.mjs?v=r73';
import {spaceArt} from './evy-space-art.mjs?v=r47';
import {paintDemo6FloorRing} from './demo6-floor-ring.mjs?v=r125';
import {drawFlight} from './evy-flight-art.mjs?v=r125';
import {FH} from './evy-flight.mjs?v=r125';
import {alienGear,gearTarget} from './alien-equipment.mjs?v=r73';
import {equipmentFrames,holdSpriteFrame,evySocket} from './weapon-cels.mjs?v=r44';
import {PORT_DOOR,PORT_DOOR_REACH} from './evy-port-interaction.mjs?v=r73';
const W=320,H=240;
const mix=(a,b,t)=>a+(b-a)*t, unit=v=>Math.max(0,Math.min(1,v));
const ease=t=>unit(t)**2*(3-2*unit(t));
const seed=i=>{const x=Math.sin(i*81.178+32.718)*43758.5453;return x-Math.floor(x);};
const stars=Array.from({length:104},(_,i)=>[seed(i)*W,seed(i+400)*H,seed(i+800)]);
const bolts=[[10,203],[92,175],[125,182],[154,116],[188,125],[254,53],[279,65],[317,11]];
export function makeMissionArt(canvas,reduced,beats){
 canvas.width=W;canvas.height=H;
 const g=canvas.getContext('2d',{alpha:true});
 const sprites=['idle','walk','actions'].map(k=>{const i=new Image();i.src=new URL('../demo-6/assets/evy-arcade-r1-'+k+'.webp',import.meta.url);return i;});
 preloadEvyKick();
 const enemies=Object.fromEntries(['raptor','shark','squid','intro'].map(k=>{const i=new Image();i.src=new URL('./evy-cels-'+k+'.webp?v=r41',import.meta.url);return [k,i];}));
 const unarmed=Object.fromEntries(['raptor','shark','squid'].map(k=>{const i=new Image();i.src=new URL('./evy-cels-'+k+'-unarmed.webp?v=r42',import.meta.url);return [k,i];}));
 const drawAsset=name=>{const i=new Image();i.src=new URL('./evy-'+name+'-art.webp?v=r42',import.meta.url);return i;};
 const vessel=drawAsset('ship');
 const equip=equipmentFrames();
 const grips=Object.fromEntries(['light','heavy','blunt','blade'].map(k=>{const i=new Image();i.src=new URL('./evy-grip-'+k+'.webp?v=r44',import.meta.url);return [k,i];}));
 const cell=176;
 function cel(image,row,col,x,y,size,face=-1){
  if(!image?.complete||!image.naturalWidth)return false;
  g.save();g.translate(Math.round(x),Math.round(y));if(face>0)g.scale(-1,1);
  g.drawImage(image,col*cell,row*cell,cell,cell,-size*.5,-size*(164/176),size,size);g.restore();return true;
 }
 function enemyFrame(e,t,x,y){
  let row=3,col=0;
  if(e.revive>0){col=e.revive>.76?3:e.revive>.48?2:e.revive>.21?1:0;}
  else if(!e.hp){col=e.down>.42?2:3;}
  else if(e.down>0){col=e.down>.25?2:1;}
  else if(e.hit>0){col=1;}
  else if(e.tell>0){row=1+e.variant;col=e.tell/(e.windMax||1)>.55?0:1;}
  else if(e.strike>0){row=1+e.variant;col=e.strike>.12?2:3;}
  else if(e.moving){row=0;col=Math.floor(t*13)%4;}
  if(e.throwBeat&&e.throwBeat.t<.22){row=3;col=e.throwBeat.t>.12?2:1;}
  y-=e.lift??0;
  const size=e.id==='raptor'?95:e.id==='shark'?82:75;
  const divided=unarmed[e.id]?.complete&&unarmed[e.id].naturalWidth>0;
  if(divided)equip.alien(g,e,row,col,x,y,size,'rear');
  if(!cel(divided?unarmed[e.id]:enemies[e.id],row,col,x,y,size,e.face))thug(e.id,x,y,1.08,e.face,t,{tell:e.tell,hit:e.hit,down:!e.hp,move:e.moving,strike:e.strike});
  if(divided)equip.alien(g,e,row,col,x,y,size,'near');
 }
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
 const poly=(c,p,edge=null,lw=1)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));if(c){g.closePath();g.fillStyle=c;g.fill();}if(edge){g.lineJoin='bevel';g.lineCap='square';g.strokeStyle=edge;g.lineWidth=lw;g.stroke();}};
 const oval=(c,x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();};
 const label=(s,x,y,sz=8,c='#e8f4ec',align='left')=>{g.font='bold '+sz+'px monospace';g.textAlign=align;g.fillStyle=c;g.fillText(s,x,y);};
 const bar=(x,y,w,frac,color)=>{rect('#0c101b',x,y,w+2,5);rect('#4e5262',x+1,y+1,w,3);if(frac>0)rect(color,x+1,y+1,w*frac,3);};
 function space(time=0,speed=0){
  const v=g.createLinearGradient(0,0,250,240);v.addColorStop(0,'#101129');v.addColorStop(.42,'#19152e');v.addColorStop(1,'#080e20');rect(v,0,0,W,H);
  for(const [x,y,z] of stars){const s=z>.93?2:1,yy=(y+time*(1+z)*speed)%H;rect(z>.8?'#d9badd':z>.46?'#677ba4':'#4a4065',x,yy,s,s);}
 }
 function panel(x,y,w,h,base='#30374b',top='#61748a',dark='#151a2a'){
  poly(base,[[x,y+4],[x+5,y],[x+w-5,y],[x+w,y+5],[x+w,y+h],[x,y+h]],dark,1);poly(null,[[x+2,y+h-1],[x+2,y+5],[x+6,y+1],[x+w-6,y+1]],top,1);
 }
 const art=spaceArt(g,{poly,oval,rect,label,reduced}),bridge=createBridgeArt(g,{rect,poly,oval,evy,reduced});
 function oldShip(x,y,k=1,burn=0){
  g.save();g.translate(x,y);g.scale(k,k);
  if(burn){const a=5+Math.sin(burn*55)*4;poly('#e54f77',[[-8,10],[-5,24+a],[0,17],[5,25+a],[8,10]]);poly('#fff797',[[-5,12],[-4,22+a],[0,16],[4,21+a],[5,12]]);}
  poly('#262536',[[0,-21],[8,-13],[10,-5],[18,4],[19,12],[12,16],[6,12],[-6,12],[-12,16],[-19,12],[-18,4],[-10,-5],[-8,-13]],'#080f1c',2);
  poly('#687f88',[[0,-19],[7,-10],[8,1],[16,5],[16,11],[11,12],[4,7],[0,9],[-7,7],[-13,12],[-17,10],[-15,5],[-8,0],[-7,-10]],'#9aa9a2');
  poly('#163b52',[[0,-13],[5,-7],[5,-1],[-5,-1],[-5,-7]],'#a4eee4');
  rect('#fdc45d',-14,6,4,2);rect('#fdc45d',10,6,4,2);rect('#872c58',-6,9,12,2);g.restore();
 }
 function ship(x,y,k=1,burn=0,view=1){
  if(!vessel.complete||!vessel.naturalWidth){oldShip(x,y,k,burn);return;}
  g.save();g.translate(x,y);g.scale(k,k);
  const size=view===1?52:92;
  if(burn&&view===1){
   const f=4+Math.sin(burn*48)*2;
   for(const h of [-7,7]){
    poly('#9254bd',[[h-3,18],[h+3,18],[h+1,29+f],[h-1,31+f]]);
    poly('#76e2ec',[[h-2,18],[h+2,18],[h,27+f]]);
    rect('#eafbcf',h-1,20,2,4);
   }
  }
  g.drawImage(vessel,view*192,0,192,192,-size*.5,-size*.5,size,size);
  g.restore();
 }
 function berth(x,y,k=1,parked=true){
  g.save();g.translate(x,y);g.scale(k,k);
  // A walkable bridge meets the ship's starboard hatch; projection fixes both to one plane.
  poly('#171729',[[-54,11],[-12,-17],[53,-17],[72,-3],[31,22],[-54,23]],'#0c1421',2);
  poly('#3b4355',[[-54,10],[-12,-18],[53,-18],[72,-4],[31,17],[-54,17]],'#9a8293',1);
  poly('#4a5467',[[-53,8],[-36,-2],[-25,-2],[-44,11]],'#647889',1);
  poly('#547582',[[-58,8],[-31,-8],[-16,-8],[-42,12]],'#a8b8b2',1);
  poly(null,[[-57,7],[-31,-10],[-12,-10]],'#9abcbd',2);
  poly(null,[[-41,13],[-22,1],[-13,1]],'#312d48',2);
  for(let i=0;i<8;i++){const a=i*5-40;poly(i%2?'#654c40':'#d6a65f',[[a,12],[a+2,12],[a+7,8],[a+5,8]]);}
  for(const a of [-18,34,53]){rect('#4e485b',a,12,4,9);rect('#78d5ce',a,11,4,1);}
  oval('#131722',20,0,39,12);
  if(parked)ship(23,-17,.95,0,0);
  // Foreground posts remain in front of the hull and clamp it to the berth.
  for(const a of [-21,41]){poly('#595571',[[a,15],[a+4,11],[a+8,11],[a+8,17],[a+2,19]],'#201a37');rect('#f8c685',a+3,13,3);}
  g.restore();
 }
 function ring(x,y,t,active=false,size=15){
  paintDemo6FloorRing(g,{x,y,rx:size,ry:size*.34,t,active});
 }
 function deck(t){
  space(t);oval('#27223c',267,45,46,46);oval('#332546',268,43,43,44);drawDeckRim(g,{poly,rect,flash:art.flash,shard:art.shard,reduced},t);
  rect('#0c1527',0,94,W,14);rect('#647b8a',0,95,W,2);rect('#275266',0,101,W,3);
  for(let i=0;i<9;i++){const x=i*42-4;poly('#26273d',[[x,96],[x+13,96],[x+25,68],[x+25,58],[x+19,58],[x+15,72]],'#38394f');rect(i%2?'#f572a6':'#53d4dc',x+2,96,7,2);}
  poly('#353c53',[[0,105],[W,105],[W,223],[0,223]],'#202736');
  const v=g.createLinearGradient(0,106,0,224);v.addColorStop(0,'#4e5470');v.addColorStop(1,'#262b42');rect(v,0,106,W,114);
  for(let j=0;j<7;j++){const y=108+j*j*2.9;poly(null,[[0,y],[W,y]],j%2?'#393d53':'#5b5e74');}
  for(let j=-5;j<=5;j++)poly(null,[[160+j*29,105],[160+j*58,219]],'#262c42');
  poly(null,[[244,133],[281,133],[307,150],[310,171],[287,183],[241,183],[222,169],[225,150],[244,133]],'#7a7785',2);
  poly(null,[[230,153],[297,153],[299,167],[229,167]],'#b39272',2);
  rect('#191b30',0,220,W,20);rect('#757283',0,220,W,2);rect('#433650',0,228,W,2);
  for(let i=0;i<16;i++){const x=i*21;poly(i%3===0?'#e1af55':'#615264',[[x,221],[x+9,221],[x+15,225],[x+6,225]]);rect('#4b9eaa',x,233,6,1);}
  berth(267,153,.87);panel(297,85,18,29,'#382c53','#866581');rect('#73edcf',300,92,9,4);rect('#3d806c',301,101,7,2);
 }
 function gaunt(x,y,ax,ay,c,h,rad=4){poly(null,[[x,y],[ax,ay]],'#140f22',rad+3);poly(null,[[x,y],[ax,ay]],c,rad);poly(null,[[x+1,y-1],[ax+1,ay-1]],h,1);}
 function thug(id,x,y,scale,face,t,{tell=0,hit=0,down=false,move=false,front=false,strike=0}={}){
  g.save();g.translate(x,y);g.scale(face*scale,scale);
  if(down){g.translate(0,-5);g.rotate(-1.30);}
  if(hit>0)g.translate(Math.round(Math.sin(hit*60)*2),0);
  const a=move?Math.sin(t*21)*5:0,l=Math.sin(t*6)*.8, lean=strike>0?Math.sin(strike/.28*Math.PI)*14:tell>0?-4:0;
  if(strike>0&&id==='raptor')g.translate(lean*.24,0);
  if(id==='raptor'){
   gaunt(-9,-16,-11-a,-1,'#384657','#78838c',7);gaunt(6,-16,10+a,-1,'#4f6269','#8d9996',7);
   poly('#20272f',[[-19,-1],[-7,-5],[-3,0],[-4,2],[-20,2]],'#12131a');poly('#384653',[[4,-3],[13,-4],[17,0],[17,2],[4,2]],'#12131a');
   poly('#677260',[[-17,-19],[-31,-12],[-35,-15],[-29,-21],[-13,-28]],'#182324',2);
   for(const side of [-1,1]){const n=side*12;poly('#382a42',[[n-6,-37],[n-7,-53],[n-5,-60],[n+5,-61],[n+8,-56],[n+6,-39]],'#131321',2);poly('#7d687a',[[n-5,-55],[n+6,-55],[n+5,-50],[n-4,-50]],'#b0968d');rect(tell>0?'#ffcd58':'#c26758',n-2,-56,6,3);}
   poly('#38434b',[[-17,-40],[-8,-46],[9,-44],[18,-35],[11,-17],[-12,-17],[-18,-25]],'#1b2029',2);
   poly('#7a8a82',[[-13,-38],[-3,-43],[11,-37],[8,-30],[-12,-28]],'#a2a68a');
   poly('#94786d',[[-12,-25],[9,-29],[7,-22],[-10,-20]],'#4b3f4b');
   gaunt(-13,-34,-16+lean,-21+a,'#495761','#83948b',9);gaunt(13,-34,19+lean,-20-a,'#637274','#a8a89b',10);
   rect('#8a9d68',14+lean,-19-a,10,5);rect('#e0b374',16+lean,-13-a,6,1);
   const shift=front?0:4;g.translate(shift,l);
   poly('#7e9869',[[-13,-46],[-11,-57],[-2,-60],[9,-59],[15,-52],[21,-50],[22,-44],[13,-41],[4,-42],[-3,-38],[-11,-42]],'#20242a',2);
   poly('#6c7776',[[-14,-46],[-13,-57],[-7,-63],[6,-65],[14,-60],[16,-54],[8,-52],[0,-55],[-10,-48]],'#383b49',2);
   poly('#1a1725',[[-8,-54],[13,-54],[17,-51],[6,-49],[-8,-51]],'#675365');
   rect('#ffb749',-5,-53,front?19:16,1);
   poly(null,[[4,-46],[14,-45],[21,-46]],'#33293a');rect('#f3e8b6',16,-45,2,2);
  }else if(id==='shark'){
   gaunt(-5,-16,-8-a,-2,'#4392a0','#8dcacf',5);gaunt(6,-14,9+a,-3,'#41728f','#85b6c1',6);
   poly('#365074',[[-13,-2],[-5,-7],[-2,-3],[-1,1],[-14,1]],'#171b31');poly('#526e87',[[5,-4],[10,-5],[15,-1],[15,1],[4,1]],'#171b31');
   poly('#456377',[[-10,-26],[-25,-18],[-28,-11],[-20,-13],[-9,-19]],'#25243a',2);
   poly('#66a6ac',[[-10,-33],[-6,-38],[9,-37],[13,-32],[8,-16],[-8,-16]],'#20253a',2);
   poly('#b2cac1',[[5,-34],[12,-34],[8,-19],[1,-19]],'#6a8e95');
   for(let j=0;j<7;j++){const xx=j*3-10;poly(j%2?'#84a55c':'#457668',[[xx,-21],[xx+4,-22],[xx+4,-18],[xx+2,-12+(j%3)*2],[xx,-15]],'#427253');}
   poly('#5296a8',[[-14,-42],[-8,-52],[-2,-52],[2,-61],[7,-51],[10,-47],[19,-43],[19,-39],[10,-36],[-7,-37]],'#20243b',2);
   poly('#bccec3',[[0,-41],[17,-42],[19,-39],[12,-36],[1,-37]],'#214458');
   rect('#191b32',7,-46,3,2);rect('#ebcd86',8,-46,1,1);rect('#20354d',12,-41,6,1);rect('#ede4ca',14,-40,1,2);
   gaunt(-10,-30,-12,-18,'#578da0','#9ac0c3',5);gaunt(10,-30,20+lean,-24-a,'#5196a6','#a4c9c6',5);
   poly(null,[[17+lean,-23-a],[27+lean,-28-a],[36+lean,-29-a]],'#dfd7a4',2);
   for(let j=0;j<4;j++)poly(null,[[25+lean+j*2,-28-a],[25+lean+j*2,-25-a]],'#b9ab75');
  }else{
   if(move){oval('#508447',-16,0,18,3);rect('#a5c96a',-26,1,8,1);}
   poly('#614374',[[-19,-3],[-16,-12],[-9,-17],[-5,-28],[5,-33],[12,-28],[13,-16],[20,-10],[19,-4],[10,1],[-16,1]],'#231b35',2);
   poly('#9c617f',[[-12,-8],[-8,-12],[-2,-14],[11,-12],[17,-8],[13,-5],[-8,-2]],'#b67c94');
   for(let j=0;j<6;j++){const d=j-2.5,s=-4+3*d,u=l+Math.sin(t*5+j)*3;
    const es=[[s,-23],[s+d*3,-38],[s+d*5+lean,-51+Math.abs(d)*4+u],[s+d*7+lean,-47+Math.abs(d)*5+u]];
    poly(null,es,'#281a36',7);poly(null,es,j%2?'#a15982':'#c77296',4);
    if(j===0||j===5){poly(null,es.slice(1),'#667989',7);poly(null,es.slice(1),'#abb6a2',2);rect(tell>0?'#fbd07c':'#7be6d1',es[2][0]-2,es[2][1]-1,4,2);}
   }
   oval('#cf8eab',4,-24,8,9);rect('#352940',5,-26,6,2);rect('#ffec8c',8,-26,2,1);
  }
  g.restore();
 }
 function evy(s,x,y,k=1){
  const p=s.p,right=p.face>0,row=Number.isInteger(p.artDir)?p.artDir:right?2:6,m=p.attack;
  const loot=p.held??(m?.key==='gear'&&m.t<m.end?m.item:null);
  const kit=loot&&alienGear[loot.id],pose=kit?.pose,weaponArt=grips[pose];
  if(kit&&weaponArt?.complete&&weaponArt.naturalWidth&&(!m||m.key==='gear')&&!p.ko&&!p.guard){
   const [r,c]=holdSpriteFrame(p,s.t),size=91,cell=176,fx=right?1:-1;
   const [ax,ay,theta]=evySocket(pose,r,c),ox=(ax-66)*size/132,oy=(ay-123)*size/132;
   const draw=()=>g.drawImage(weaponArt,c*cell,r*cell,cell,cell,-size*.5,-size*164/176,size,size);
   g.save();g.translate(Math.round(x),Math.round(y));g.scale(fx,1);if(p.hit>0&&Math.floor(p.hit*22)%2)g.globalAlpha=.52;
   draw();
   equip.item(g,loot.id,ox,oy,pose==='heavy'?.69:pose==='blunt'?.43:pose==='blade'?.44:.37,1,theta);
   // Put the closed hand back in front of the grip. The surrounding body is untouched.
   g.save();g.beginPath();g.ellipse(ox,oy,.033*size,.036*size,0,0,Math.PI*2);g.clip();draw();g.restore();
   if(m?.key==='gear'&&m.t>=m.active&&m.t<m.active+.058&&kit.type==='shot'){
    const tip=pose==='heavy'?29:13,mx=ox+tip*Math.cos(theta),my=oy+tip*Math.sin(theta);
    poly('#ffd97b',[[mx-2,my],[mx+4,my-4],[mx+13,my],[mx+5,my+4]],'#fff0ba');
   }
   g.restore();return;
  }
  const special=p.ko||p.guard>0||p.hit>.39&&p.hit<.67;
  const i=m||special?2:p.moving?1:0,im=sprites[i],sw=i===2?350:215,sh=373;
  g.save();g.translate(x,y);
  if((m||special)&&!right)g.scale(-1,1);
  if(p.hit>0&&Math.floor(p.hit*22)%2)g.globalAlpha=.52;
  if((m?.key==='b'||m?.key==='kick')&&!special&&drawEvyKick(g,kickFrame(m.t,m.end??KICK_DURATION),73/373*k,1,3)){
   // Whole-body active cel from the shared atlas; translated/flipped by the mission renderer.
  }else if(im.complete&&im.naturalWidth){
   const celRow=i===2?(p.ko?5:p.guard>0?8:special?4:m?.key==='grapple'?0:m?.key==='pickup'||m?.key==='b'||m?.key==='kick'?8:7):(p.moving?row:0);
   const col=m?(m.key==='grapple'?m.t<.18?0:m.t<.34?1:m.t<.49?2:3:Math.min(3,Math.floor(m.t/.073))):special?(p.ko?Math.min(3,Math.floor((.85-p.ko)*6)):p.guard>0?1:2):p.moving?Math.floor(s.t*12)%6:row;
   const width=sw*73/373*k,height=73*k;
   g.drawImage(im,col*sw,celRow*sh,sw,sh,-width/2,-height+3,width,height);
  }else{
   poly('#412e58',[[-8,-27],[7,-27],[11,-11],[8,-1],[3,-1],[1,-9],[-3,-10],[-6,0],[-11,0],[-11,-7]],'#0c091a',2);
   poly('#ef4d9d',[[-8,-30],[-9,-42],[-3,-47],[6,-45],[11,-37],[6,-32],[-2,-32],[-3,-26]],'#412043');rect('#d9959d',0,-37,8,5);rect('#9beddc',1,-37,7,1);
  }
  if(loot&&(!p.ko&&m?.key!=='grapple'&&m?.key!=='b')){
   const drawingFlipped=(m||special)&&!right,sgn=drawingFlipped?1:p.face;
   const armed=m?.key==='gear',swing=armed&&kit?.type==='swing';
   equip.item(g,loot.id,sgn*(armed?19:8),armed?-38:-29,.30,sgn,swing?-.8+m.t*3:0);
  }
  if(m&&m.key==='b'&&m.t>.25&&m.t<.36){poly(null,[[12,-24],[25,-22],[31,-15],[22,-8]],'#7ee5d2',2);}
  g.restore();
 }
 function stationMargins(H0,margin){
  const b=g.createLinearGradient(0,-margin,0,H0-margin);
  b.addColorStop(0,'#14152c');b.addColorStop(.4,'#19152e');b.addColorStop(.65,'#201e35');b.addColorStop(1,'#111528');
  rect(b,0,-margin,W,H0);
  if(margin>0)for(const [x,y,z] of stars)if(y<H/2)rect(z>.87?'#b18fb7':'#4e4b74',x,-margin+(y/(H/2))*margin,1,1);
 }
 function stationArrival(s,q,H0,margin){
  stationMargins(H0,margin);
   deck(s.t);
   if(q<3.35){
    // Wide silhouette, low loaded step, then the lens rush/impact and the visor hold.
    const jump=ease((q-.64)/1.01),land=ease((q-1.68)/.44),close=ease((q-2.22)/.84);
    const kick=reduced?0:(q>1.91?Math.sin((q-1.91)*59)*Math.max(0,1-(q-1.91)*3.2)*5:0);
    const x=160+kick,y=mix(156,234,jump)-Math.sin(jump*Math.PI)*32+land*5+close*32;
    const sc=mix(100,233,jump)+close*75;
    rect('#0a0c1ba9',0,0,W,H);
    if(q>.65&&q<2.2&&!reduced){for(let j=0;j<20;j++){const v=seed(j+30),u=(v-.5)*410,h=seed(j+42)*H,om=4+jump*53;
     poly(null,[[160+u*.44,120+(h-120)*.55],[160+u*.44+Math.sign(u)*om,120+(h-120)*.55+Math.sign(h-120)*om*.37]],j%4===0?'#e7b6ff78':'#8163be59',1);}}
    const col=q<.42?0:q<.83?1:q<1.24?2:q<1.79?3:q<2.63?4:5;
    oval('#201426ad',160,y-1,39+jump*37,4+jump*5);
    if(!cel(enemies.intro,Math.floor(col/3),col%3,x,y,sc,-1))thug('raptor',x,y,sc/72,1,s.t,{front:true,tell:q>1.7?1:0});
    if(q>.2&&q<.60){g.globalAlpha=Math.sin((q-.2)/.4*Math.PI)*.34;rect('#ffc289',0,0,W,H);g.globalAlpha=1;}
    if(q>1.77&&q<2.42){
     const u=ease((q-1.77)/.62),dist=u*118;
     for(let j=0;j<28;j++){const xx=160+(seed(j+12)-.5)*2*dist,yy=218-(Math.sin(u*Math.PI))*seed(j+48)*59;rect(j%4?'#b57db1':'#fff1c8',xx,yy,1+(j%3),2);}
    }
    if(q>=2.52&&q<3.35){
     const u=unit((q-2.65)/.64);
     for(const side of [-1,1]){
      const x=160+side*(45+81*u),yy=77+63*u,h=4+36*u;
      oval('#972e70',x,yy,h*1.35,h);oval('#e5844d',x+side*2,yy,h*.86,h*.68);oval('#ffeeb9',x,yy,h*.50,h*.44);
      if(u>.35)poly(null,[[160+side*38,82],[x,yy]],'#ffba6f80',3);
     }
    }
    const edge=g.createRadialGradient(160,115,41,160,119,206);edge.addColorStop(0,'#00000000');edge.addColorStop(1,'#0e061cd9');rect(edge,0,0,W,H);
    const open=unit((q-3.16)/.19);
    if(open){g.globalAlpha=open*(reduced?.45:.74);rect('#fff4d6',0,0,W,H);g.globalAlpha=1;}
   }else{
    const v=ease((q-3.35)/1.45),roll=reduced?0:-.14*(1-v);
    g.save();g.translate(160,131);g.rotate(roll);g.scale(1.25-.25*v,1.25-.25*v);g.translate(-160,-131);
    deck(s.t);
    for(const e of s.enemies){const x=mix(e.id==='raptor'?160:254,e.x,v),y=147+e.y;oval('#18182e',x,y,19,4);enemyFrame(e,s.t,x,y);}
    evy(s,mix(-27,s.p.x,v),173,1.1);g.restore();
    if(q<3.61){g.globalAlpha=(1-unit((q-3.35)/.26))*(reduced?.48:.76);rect('#fff1d2',0,0,W,H);g.globalAlpha=1;}
   }
 }
 function letterRift(s,H0,margin){
  const t=s.stageTime,p=ease((t-beats.rift)/(beats.plunge-beats.rift));
  const push=unit((t-beats.plunge)/(beats.flash-beats.plunge));
  const snap=s.pageScreen??{x:.5,y:.5,scale:.42,depth:.67};
  const x=snap.x*W,y=snap.y*H0-margin;
  g.clearRect(0,-margin,W,H0);
  // Only after reaching the near side of the physical sheet is the camera
  // fully inside. Both views then share the same bridge shot, without a flash cut.
  if(snap.depth<.087){stationArrival(s,0,H0,margin);return;}
  const zoom=snap.scale/.418;
  const length=mix(3,104,p)*zoom;
  const gape=mix(.35,41,p)*zoom;
  const angles=[-.13,.12,-.09,.05,-.10,.09,-.07,.06,-.12,.08,-.06,.1,-.12];
  const edge=(side)=>angles.map((v,i)=>{
   const u=(i-6)/6,tip=(1-Math.abs(u)**1.61),j=v*length*.38;
   return [x+u*length,y-u*length*.23+tip*(side*gape+j)];
  });
  const upper=edge(-1),lower=edge(1),portal=[...upper,...lower.slice().reverse()];
  g.save();
  poly('#171225',portal,'#4e3846',1.25);g.clip();
  stationArrival(s,0,H0,margin);
  const lip=g.createRadialGradient(x,y,Math.max(1,gape*.12),x,y,Math.max(2,gape*1.35));
  lip.addColorStop(0,'#1c112100');lip.addColorStop(1,'#130d2276');
  rect(lip,0,-margin,W,H0);
  if(!reduced)for(let i=0;i<18;i++){
   const a=seed(i+100)*Math.PI*2,v=(seed(i+204)+push*.8)%1;
   const d=v*length*.64,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*.69;
   g.globalAlpha=(.13+v*.49)*p*(1-push);
   poly(null,[[X,Y],[X+Math.cos(a)*(1+push*11),Y+Math.sin(a)*(1+push*11)]],i%4?'#b98de6':'#ffe6b6',1);
  }
  g.restore();
  for(const [side,line] of [[-1,upper],[1,lower]]){
   const rim=line.map(([a,b],i)=>[a,b+side*Math.min(20,1+zoom*4)*Math.sin(i*Math.PI/12)]);
   poly(side<0?'#aaa18f':'#e5d7ba',[...rim,...line.slice().reverse()],'#7a6962',.7);
   poly(null,line,side<0?'#f4e3c9':'#fff4d8',1.15+p*.9);
   for(let i=1;i<12;i++){
    const [a,b]=line[i],fib=1+seed(i+side*21)*Math.min(15,zoom*6);
    poly(null,[[a,b+side*fib*.67],[a+fib*.3,b],[a+fib*.78,b-side*fib*.49]],i%2?'#f9e8ca':'#cabeaa',.6);
   }
  }
  if(p>.12&&push<.61){
   const k=ease((p-.12)/.65)*(1-ease(push/.61));
   dimensionalBolt(g,{from:[x-length*.73,y+gape*.19],to:[x+length*.59,y-gape*.31],t,seed:18,reach:p,alpha:k*.76,width:1.55,reduced,color:'#ad75ff',core:'#f5d6ff',forks:5});
  }
 }
 function title(a,b){rect('#13172bd8',37,38,246,39);rect('#d9688f',37,38,246,1);label(a,160,55,10,'#fff3dc','center');if(b)label(b,160,68,6,'#abd0d9','center');}
 function controls(s,top=0,bottom=0){
  g.save();g.translate(0,top);
  const h=s.stage==='flight'?'EVY / VOLO':'EVY';

  if(s.stage==='fight'){
   label('A PUGNO   B CALCIO   A+B PRESA',160,233+bottom-top,7,'#e9dfed','center');
  }
  if(s.stage==='boarding'){
   label(!s.fragmentTaken?'A · SBLOCCA LA TECA':gearTarget(s)?.type==='board'?'A · SALI SULLA NAVICELLA':'RAGGIUNGI LA BANCHINA',160,233+bottom-top,7,'#fff1c7','center');
  }
  if(s.stage==='flight'){
   label('CROCE PILOTA   A SPARA   B SCHIVA',160,233+bottom-top,6,'#c7e4f2','center');
   label('BERSAGLI '+s.score,303,13,7,'#d7e8ee','right');
  }
  g.restore();
 }
 function dockLand(t,phase=0){
  // Wide lens: dock rail and basalt walls continue beyond all frame edges.
  const rock=g.createLinearGradient(36,9,274,162);rock.addColorStop(0,'#302b4d');rock.addColorStop(.38,'#50506c');rock.addColorStop(.72,'#594158');rock.addColorStop(1,'#211d36');
  g.save();g.translate(-phase*6,0);
  poly(rock,[[109,-47],[294,-58],[392,-12],[388,201],[313,185],[274,171],[185,165],[137,143],[121,108],[86,88],[109,60],[76,37],[128,12]],'#16162b',2);
  poly('#79718a',[[133,-23],[166,-30],[155,14],[136,28],[148,51],[118,69],[124,105],[96,74],[113,58],[89,39],[130,18]],'#3c334f');
  poly('#3d3149',[[203,-11],[189,15],[194,47],[171,77],[188,98],[170,145],[221,167],[173,161],[142,135],[159,110],[147,84],[173,40],[168,19]],'#78546b');
  poly('#815a70',[[274,-20],[241,20],[228,29],[243,57],[225,81],[218,63],[222,30],[247,-1]],'#4e3b57',1);
  poly('#493b58',[[311,-17],[359,-7],[365,166],[316,159],[307,120],[321,98],[290,54]],'#74617c',2);
  const cave=g.createLinearGradient(200,70,294,179);cave.addColorStop(0,'#22223f');cave.addColorStop(.57,'#100d23');cave.addColorStop(1,'#070813');
  poly(cave,[[175,165],[186,128],[194,107],[190,83],[214,70],[227,59],[258,61],[286,66],[298,92],[318,120],[327,170],[291,179],[205,179]],'#978193',1.8);
  poly('#4d3a53',[[177,166],[191,114],[185,81],[207,74],[221,53],[228,64],[218,89],[208,102],[205,131],[193,174]],'#a87e8a',1.5);
  poly('#5a4357',[[279,69],[299,75],[315,102],[320,109],[310,96],[308,115],[297,105],[287,91]],'#aa7e86',1);
  poly('#36253d',[[291,125],[310,121],[321,156],[342,182],[304,178],[278,164]],'#674d63');
  for(let i=0;i<42;i++){
   const X=92+seed(i+73)*238,Y=-6+seed(i+87)*181;
   if(X>314||X<178||Y<58)poly(null,[[X,Y],[X+1+seed(i+92)*9,Y+1+(i%3)]],i%4?'#5c526e75':'#b68a8f80');
  }
  // Door lining is part of the rock, deliberately almost black except for its access led.
  poly('#1c182c',[[219,125],[232,106],[269,106],[281,120],[283,177],[218,179]],'#3b3451',1.6);
  poly('#070a16',[[224,127],[235,112],[266,112],[277,124],[277,175],[224,175]],'#261e32',1.4);
  poly(null,[[228,173],[231,128],[240,117],[264,117]],'#30364d',1);
  rect('#73bebd',272,150,2,6);rect('#84ddce',229,173,44,1);
  oval('#7ccedc25',252,176,27,6);
  g.restore();
  const deckShade=g.createLinearGradient(0,164,0,240);deckShade.addColorStop(0,'#5e677c');deckShade.addColorStop(.42,'#373d54');deckShade.addColorStop(1,'#191a32');
  poly('#171524',[[-75,207],[-47,183],[100,166],[236,177],[343,172],[406,249],[-68,244]],'#151427',2);
  poly(deckShade,[[-87,209],[-35,181],[98,164],[219,175],[344,172],[405,245],[-90,244]],'#948094',1.6);
  for(let i=0;i<12;i++){
   const X=-40+39*i;poly(null,[[X-46,235],[X,184],[X+8,177]],i%2?'#3e4259':'#8c7c92',1.2);
   rect(i%3?'#5fb9cb':'#dfaa87',X-10,221,12,2);
  }
  poly(null,[[-30,207],[69,195],[238,196],[366,192]],'#84778f',2.5);
  poly(null,[[-30,210],[71,198],[243,199],[368,195]],'#3e6172',1);
  for(let i=0;i<9;i++){
   const X=13+i*37;rect('#141829',X,212,7,5);rect(i%2?'#60c2cf':'#f1ae83',X+1,213,5,1.3);
   if(i%2===0){poly('#4c4563',[[X-2,210],[X-2,187],[X+3,184],[X+5,186],[X+5,209]],'#181728');rect('#75e9d8',X,186,3,2);}
  }
 }
 function portFront(s){
  const t=s.stageTime,x=s.p.x,y=188+s.p.y*.65;
  space(s.t,.75);
  const far=g.createRadialGradient(64,46,3,64,46,166);far.addColorStop(0,'#64487399');far.addColorStop(1,'#24173600');rect(far,0,0,W,H);
  for(let i=0;i<9;i++)art.shard((17+i*37+s.t*.65)%338-6,9+seed(i+57)*131,3+seed(i+112)*6,i*.4,'#615677');
  dockLand(s.t,(x-68)/190);berth(72-(x-68)*.045,173,.91);
  oval('#1d182d',x,y+1,13,3.8);evy(s,x,y,1);
  ring(PORT_DOOR,193,s.t,Math.abs(s.p.x-PORT_DOOR)<=PORT_DOOR_REACH,17);
  label(Math.abs(s.p.x-PORT_DOOR)<=PORT_DOOR_REACH?'A · ENTRA NEL BUNKER':'SEGUI LE LUCI DELLA PASSERELLA',160,232,7,'#e6dae8','center');
  if(t<.22){g.globalAlpha=(1-t/.22)*.62;rect('#101126',0,0,W,H);g.globalAlpha=1;}
 }
 function flightHome(s){
  const t=s.stageTime;space(s.t,4);
  if(t>2.42){
   const f=ease((t-2.42)/.55);
   const v=g.createRadialGradient(204,81,4,204,81,201);v.addColorStop(0,'#e8947a');v.addColorStop(.33,'#632d51');v.addColorStop(1,'#21152f00');
   rect(v,0,0,W,H);oval('#e07a64',219,81,31,31);
   poly('#4b475e',[[69,124],[117,112],[205,112],[235,122],[216,145],[101,152]],'#a693b6');
   poly('#282d45',[[82,129],[116,121],[193,120],[217,128],[204,145],[100,143]],'#191528',2);
   for(let i=0;i<11;i++)rect(i%3?'#88cfd3':'#eec593',102+i*8,134,4,2);
   ship(mix(31,157,f),mix(191,142,f),mix(.45,.69,f),s.t,0);
   if(t>2.8)label('ROTTA: TANA DI EVY',160,214,8,'#d7f1e8','center');
   return;
  }
  dockLand(s.t,.78);
  const breakT=ease(t/.48),jump=ease((t-.52)/.79);
  if(t<1.38)berth(69,173,.76);
  else{
   const v=ease((t-1.42)/.62),f=ease((t-1.80)/.42);
   berth(69,173,.76,false);ship(mix(87,41,v)-250*f,151-18*v-85*f,.72+.18*v,t,0);
   if(f>0){for(let i=0;i<17;i++){const Y=73+seed(i+53)*101,X=seed(i+75)*300;poly(null,[[X,Y],[X+56*f,Y+9*f]],i%2?'#fabeff':'#8de6ed',1.6);}g.globalAlpha=.70*Math.sin(f*Math.PI);rect('#d7dcff',0,0,W,H);g.globalAlpha=1;}
  }
  if(t<1.38){
   const x=mix(256,210,breakT)+(85-210)*jump,y=180-Math.sin(jump*Math.PI)*39-26*jump;
   evy({...s,p:{...s.p,face:-1,moving:true,artDir:6,attack:jump>.12&&jump<.88?{key:'kick',t:.23}:null}},x,y,1.03);
  }
  if(t<.88)for(let i=0;i<15;i++){const a=seed(i+102)*6.283,d=(14+seed(i+61)*71)*breakT;art.shard(250+Math.cos(a)*d,158+Math.sin(a)*d,3+seed(i)*6,a+breakT*5,'#ada0bd');}
  if(t<.57)art.flash(250,158,t/.57,27,'pale');
  for(let i=0;i<6;i++){
   const k=t-i*.12;if(k<0)continue;
   const X=257-k*(134+i*15),Y=177-i*3-k*(17+i*3);
   if(X<-15)continue;
   poly(null,[[X+20,Y+2],[X,Y]],i%2?'#fc648e':'#fbb05c',2);rect('#fff3bc',X-1,Y-1,4,2);
  }
 }
 function homeReturn(s){
  const v=g.createLinearGradient(0,0,W,H);v.addColorStop(0,'#221831');v.addColorStop(.62,'#39314c');v.addColorStop(1,'#17192e');rect(v,0,0,W,H);
  poly('#535571',[[25,63],[91,35],[236,39],[300,84],[295,169],[260,192],[40,194],[14,150]],'#7d6a86',2);
  poly('#25283d',[[41,72],[99,48],[221,52],[278,88],[273,156],[242,173],[60,172],[29,139]],'#9c7595',2);
  poly('#5a4f68',[[40,145],[100,139],[246,142],[280,154],[308,200],[15,200]],'#967994',1);
  for(let i=0;i<12;i++)poly(null,[[23+i*23,192],[78+i*17,146]],'#3e334b');
  panel(178,72,65,57,'#39243d','#bb866e');
  oval('#932b54',218,100,21,19);oval('#dc8273',218,100,16,15);
  rect('#c89f80',186,128,48,3);panel(57,105,58,50,'#3b3d56','#7c9fa7');
  poly('#564864',[[148,140],[194,140],[208,153],[201,169],[148,169],[134,156]],'#be8d9f');
  poly('#79677d',[[137,154],[148,140],[191,140],[206,151],[193,158],[146,160]],'#c5a5a9');
  art.shard(161,149,7,-.72,'#b67ded');
  poly('#a3a099',[[182,150],[184,145],[189,142],[194,143],[196,148],[192,152],[187,151],[186,154],[181,154]],'#4e3b51');
  const x=mix(44,121,ease(s.stageTime/.83));evy({...s,p:{...s.p,moving:s.stageTime<.83,face:1,artDir:2}},x,174,1.06);
  label('TANA DI EVY',160,214,9,'#ffd9e8','center');label('FINE ANTEPRIMA   ·   A: RIVEDI LA SCENA',160,230,6,'#a8cbd8','center');
 }
 let bunkerCamera=null;
 function bunkerFrame(s,height){
  bunkerCamera=stepBunkerCamera(bunkerCamera,s,W,height,reduced);
  const c=bunkerCamera;
  s.bunkerView={x:c.x,y:c.y,zoom:c.z,scaleY:c.zy,offsetX:c.offsetX,offsetY:c.offsetY,height};
  g.setTransform(1,0,0,1,0,0);
  const dark=g.createLinearGradient(0,0,0,height);
  dark.addColorStop(0,'#1b1529');dark.addColorStop(.38,'#2d253b');dark.addColorStop(.76,'#202538');dark.addColorStop(1,'#141521');
  rect(dark,0,0,W,height);
  // The cutaway's outer rock is an extension of the set, not empty padding.
  g.save();
  g.setTransform(c.z,0,0,c.zy,c.offsetX,c.offsetY);
  const above=g.createLinearGradient(0,-95,0,0);above.addColorStop(0,'#1b1529');above.addColorStop(1,'#3f3044');
  rect(above,-3,-120,W+6,121);
  for(let i=0;i<17;i++){
   const x=i*26-51,y=-12-seed(i+404)*83,d=14+seed(i+497)*23;
   poly('#272133',[[x,y],[x+11,y-11],[x+27,y-7],[x+37,y+12],[x+9,y+19]],i%2?'#4b394e':'#3b3148');
   poly(null,[[x+2,y],[x+11,y-d*.31],[x+26,y-d*.15]],'#6f51684a',1);
  }
  const below=g.createLinearGradient(0,238,0,350);below.addColorStop(0,'#292d3e');below.addColorStop(1,'#191725');
  rect(below,-3,238,W+6,130);
  for(let i=0;i<5;i++){
   const yy=242+i*i*3;poly(null,[[0,yy],[320,yy]],i%2?'#50425b':'#1f2234',1);
  }
  for(let i=-6;i<=6;i++)poly(null,[[160+i*39,240],[160+i*66,360]],'#161c2e69',1);
  drawBunker(g,s,{rect,poly,oval,label,hud:false,evy:(v,x,y,k)=>{
   const pick=v.bunker.collect;
   evy({...v,p:{...v.p,artDir:[2,3,4,5,6,7,0,1][v.bunker.direction??6],attack:pick&&pick.t>=pick.approach?{key:'pickup',t:(pick.t-pick.approach)*.40}:null}},x,y,k);
  },ring,knobImage:bridge.knobImage});
  g.restore();
  g.setTransform(1,0,0,1,0,0);
  if(s.stage==='deal')return;
  const alarm=s.stage==='escape',q=s.bunker,at=bunkerTarget(s);
  rect('#151524ef',0,height-17,W,17);rect(alarm?'#b5739c':'#719f9d',0,height-17,W,1);
  if(alarm){
   label(q.loot.fragment?'✓ FRAMMENTO':'· FRAMMENTO',12,height-6,7,q.loot.fragment?'#8aebc8':'#f9d1f6');
   label(q.loot.knob?'✓ POMELLO':'· POMELLO',89,height-6,7,q.loot.knob?'#8aebc8':'#f5d6a2');
   const action=at?.kind==='door'?'A · SFONDA':at?.kind==='knob'?'A · APRI LA VETRINA':
    at?'A · RACCOGLI':q.loot.fragment&&q.loot.knob?'VERSO L’USCITA':'EVITA I COLPI';
   label(action,W-12,height-6,7,'#ffd3dd','right');
  }else label(at?'A · MOSTRA IL FRAMMENTO':'AVVICINATI A CHANK-CKI X',W*.5,height-6,7,'#f1dae6','center');
 }
 return s=>{
  const paperMode=canvas.hasAttribute('data-letter-overlay'),ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  const hh=['flight','launch'].includes(s.stage)?FH:ratio>0?Math.round(Math.max(H,Math.min(640,W/ratio))):H;
  if(canvas.height!==hh)canvas.height=hh;
  const margin=['flight','launch'].includes(s.stage)?0:(hh-H)/2;
  g.setTransform(1,0,0,1,0,margin);g.globalAlpha=1;g.imageSmoothingEnabled=false;
  if(isBunkerStage(s.stage)){bunkerFrame(s,hh);return;}
  bunkerCamera=null;
  if(s.stage==='lair'){bridge.lair(s,W,hh,margin);return;}
  if(s.stage==='reprise'){bridge.reprise(s,W,hh,margin);return;}
  if(s.stage==='demo6'){rect('#100e21',0,-margin,W,hh);return;}
  if(paperMode){letterRift(s,hh,margin);return;}
  if(margin>0){
   const b=g.createLinearGradient(0,-margin,0,hh-margin);b.addColorStop(0,'#14152c');b.addColorStop(.4,'#19152e');b.addColorStop(.65,'#201e35');b.addColorStop(1,'#111528');
   rect(b,0,-margin,W,hh);
   for(const [x,y,z] of stars){if(y<H/2)rect(z>.87?'#b18fb7':'#4e4b74',x,-margin+(y/(H/2))*margin,1,1);if(s.stage==='flight'&&y>H/2)rect('#4e5676',x,H+(y-H/2)/(H/2)*margin,1,1);}
   if(s.stage==='fight'||s.stage==='boarding'){
    const deckBase=g.createLinearGradient(0,H,0,H+margin);deckBase.addColorStop(0,'#27263c');deckBase.addColorStop(1,'#101427');rect(deckBase,0,H,W,margin);
    rect('#4e3c56',0,H+2,W,2);rect('#2f3c55',0,H+6,W,1);
   }
  }
  const t=s.stageTime;
  if(s.stage==='writing'){stationArrival(s,t-beats.pov,hh,margin);return;}
  if(s.stage==='fight'||s.stage==='boarding'){
   deck(s.t);
   const target=gearTarget(s);
   for(const q of s.loot)if(q.status==='ground'){
    const y=147+q.y;oval('#181429',q.x,y,10,3);
    ring(q.x,y,s.t,target?.item===q);
    const k=q.fall/.26;equip.item(g,q.id,q.x+(q.dropX??0)*k,y-3-(q.dropH??0)*k,.33,1,q.fall*6);
   }
   if(s.stage==='boarding'&&s.fragmentTaken)ring(s.berth.x,147+s.berth.y,s.t,target?.type==='board');
   const ordered=[...s.enemies,{...s.p,id:'evy'}].sort((a,b)=>a.y-b.y);
   for(const e of ordered){const x=e.x,y=147+e.y;
    if(e.id==='squid'&&e.hp&&e.moving){for(let j=0;j<7;j++){const v=seed(j+Math.floor(s.t*8)),dx=-e.face*(6+j*5);oval(j%2?'#576d53a6':'#9aa76a76',x+dx,y+v*5,3+v*3,1+v);}}
    oval('#171c30',x,y,e.id==='evy'?12:17,3);
    if(e.id==='evy')evy(s,x,y,1.18);else enemyFrame(e,s.t,x,y);
    if(e.tell>0){const color=e.id==='shark'?'#99ece2':'#ffcf70';rect(color,x-1,y-73,2,5);rect(color,x-1,y-66,2,2);}
   }
   if(s.stage==='fight'){
    for(const q of s.debris.rocks){
     const y=147+q.y;
     if(!q.hit){
      const u=unit(q.t/q.land),R=q.r;
      g.save();g.globalAlpha=.60+u*.36;
      oval('#d9596e4a',q.x,y,R,5.9);poly(null,[[q.x-R,y],[q.x-4,y],[q.x+4,y],[q.x+R,y]],'#ffd4a0',1);
      g.strokeStyle='#ffae70';g.lineWidth=1.6;g.beginPath();g.ellipse(q.x,y,R,7,0,0,Math.PI*2);g.stroke();
      const xx=q.x+q.from*(1-u)*40,yy=y-(1-u)*155;
      poly(null,[[xx+q.from*11,yy-27],[xx,yy]],'#fd8666a0',3);art.shard(xx,yy,7+2*u,q.t*q.from*5,'#da9675');
      oval('#fff1bb',xx-1,yy-1,2.6,1.5);g.restore();
     }else art.flash(q.x,y,(q.t-q.land)/.40,19);
    }
   }
   const fx=s.impact;if(fx?.t>0){const f=1-fx.t/.24,x=fx.x,y=120+fx.y,c=fx.kind==='guard'?'#9cfbea':fx.kind==='hurt'?'#ff88a9':'#ffe3aa';g.globalAlpha=1-f;for(let i=0;i<8;i++){const a=i*.78,r=4+f*26;poly(null,[[x+Math.cos(a)*r,y+Math.sin(a)*r],[x+Math.cos(a)*(r+6),y+Math.sin(a)*(r+6)]],c,i%2?1:2);}g.globalAlpha=1;}
   for(const b of s.projectiles){const y=147+b.y+(b.dy??-26);oval(b.kind==='raptor'?'#fa803d':'#80dfcc',b.x,y,5,3);oval('#fff7ab',b.x,y,2,1);}
   for(const b of s.alliedShots){
    const y=147+b.y+(b.dy??-26),c=b.id==='pod'?'#ff9770':'#b4ffe1';
    poly(null,[[b.x-b.dir*11,y],[b.x+b.dir*4,y]],c,b.id==='pod'?4:2);oval('#fff4be',b.x,y,3,1.5);
   }
   if(s.stage==='boarding'&&!s.fragmentTaken){
    const x=s.fragment.x,y=147+s.fragment.y-8,b=Math.sin(s.t*6)*2;
    ring(x,y+8,s.t,target?.type==='fragment');
    oval('#a067c449',x,y+9,13,3);
    poly('#a36bdb',[[x,y-8+b],[x+7,y-3+b],[x+4,y+6+b],[x-3,y+8+b],[x-8,y+b],[x-5,y-6+b]],'#fdd0f6',1);
    poly(null,[[x,y-8+b],[x,y+3+b],[x-3,y+8+b]],'#ffe0b9',1);
   }
   controls(s,-Math.max(0,margin-27),Math.max(0,margin-13));return;
  }
  if(s.stage==='launch'){
   const v=g.createLinearGradient(0,0,W,FH);v.addColorStop(0,'#1b1641');v.addColorStop(.52,'#131936');v.addColorStop(1,'#0c1024');rect(v,0,0,W,FH);
   for(const [x,y,z] of stars){const p=(y*FH/H+t*(19+z*79))%FH;rect(z>.87?'#d7c5e0':'#66618f',x,p,z>.96?2:1,1+z*2);}
   const lift=ease(t/1.53),flight=ease((t-1.10)/3.18),escape=ease((t-2.20)/2.4);
   const cx=151+12*flight,cy=279-29*lift+233*escape,sh=1.70-.55*flight;
   art.ringWreck(cx,cy,sh,t+.45);
   if(t>2.15){
    const u=unit((t-2.15)/1.8);
    art.flash(cx+38,cy-18,u,60);
    for(let i=0;i<19;i++){const a=seed(i+27)*6.283,d=(31+i*5)*u;art.shard(cx+38+Math.cos(a)*d,cy-18+Math.sin(a)*d,3+seed(i)*8,a+u*5);}
   }
   if(t<1.10){label('FRAMMENTO A BORDO',16,FH-19,7,'#c0f8e6');rect('#9ae9d9',12,FH-29,2,10);}
   g.save();g.translate(mix(209,160,flight),mix(279-59*lift,355,flight));g.rotate(flight>.64?mix(.24,0,flight):mix(-.09,.12,flight));ship(0,0,mix(.92,.81,flight),t,flight>.64?1:2);g.restore();return;
  }
  if(s.stage==='flight'){
   drawFlight(g,s,{rect,poly,oval,label,bar,art,ship});
   return;
  }
  space(s.t,2);
  if(s.stage==='retry'){title('RIPROVA','A · RIPARTI DA QUESTO TRATTO');return;}
  if(s.stage==='arrive'){
   art.outpost(t,ease(t/3.20),berth,ship);
   title('PORTO TRA GLI ASTEROIDI','APPUNTAMENTO CON CHANK-CKI X');
  }else if(s.stage==='port')portFront(s);
  else if(s.stage==='warp')flightHome(s);
  else if(s.stage==='safe')homeReturn(s);
 };
}
