import {atlasCellCanvas,spriteCell} from './aurora-sprite.mjs?v=r26';

// These are gameplay props, not world-sized overlays. Held props are drawn
// between the arm and its knuckles in the actor's sprite, at a shared grip.
export const arcadeItems=Object.freeze({
 stone:Object.freeze({label:'sasso',action:'throw',reach:4.15,damage:44}),
 pipe:Object.freeze({label:'tubo',action:'swing',reach:1.75,damage:27,uses:2}),
 plank:Object.freeze({label:'asse',action:'swing',reach:1.82,damage:30,uses:2}),
 pulse:Object.freeze({label:'capsula',action:'throw',reach:3.85,damage:30,area:.9})
});
const ink='#201b23',clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const lerp=(a,b,t)=>a+(b-a)*t;
function line(c,a,b,color,width){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke();}
function poly(c,p,color,edge=0){c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.closePath();c.fillStyle=color;c.fill();if(edge){c.strokeStyle=ink;c.lineJoin='round';c.lineWidth=edge;c.stroke();}}
export function paintObject(c,id,x,y,angle=0,k=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
 if(id==='stone'){
  poly(c,[[-6,0],[-4,-4],[2,-5],[6,-2],[6,2],[2,5],[-5,4]],'#77726d',1.25);
  poly(c,[[-5,0],[-2,-3],[3,-4],[5,-1],[0,1]],'#bab1a1');
  poly(c,[[-5,2],[-1,1],[3,2],[2,4],[-3,4]],'#524d51');
 }else if(id==='pipe'){
  poly(c,[[-9,-2.5],[47,-2.5],[50,-1.2],[50,1.9],[47,2.7],[-9,2.7],[-10,1]],'#767986',1.25);
  line(c,[-8,-1.35],[47,-1.35],'#d2d2ce',.95);
  line(c,[2,1.52],[38,1.52],'#565b67',.85);
  line(c,[10,-2.1],[12,1.2],'#3e4148',.8);
  for(const a of [-7,44])line(c,[a,-2.2],[a,2.2],'#424752',1.5);
  poly(c,[[48,-1.1],[50,-.9],[50,1.6],[48,1.7]],'#33303b');
 }else if(id==='plank'){
  poly(c,[[-20,-4],[38,-4.5],[42,-2.8],[39,.2],[41,3.8],[-18,4.4],[-20,2]],'#a68055',1.3);
  line(c,[-16,-2.6],[37,-3.3],'#dec091',1.2);line(c,[-13,2.5],[34,1.6],'#745135',1.25);
  line(c,[22,.1],[28,-.35],'#725239',1);
  line(c,[34,-2.85],[39,-1.80],'#f0c897',.95);
  line(c,[-1,2.1],[5,1.5],'#574033',.72);
 }else if(id==='pulse'){
  poly(c,[[-6,-4],[3,-5],[7,-2],[7,2],[3,5],[-6,4]],'#754c83',1.35);
  line(c,[-4,0],[4,0],'#f4abf5',2);
 }
 c.restore();
}
export const heroObjectMotion=Object.freeze({stoop:{active:.24,end:.496},toss:{active:.21,end:.51},tool:{active:.145,end:.37}});
const stoneToss=[
 // t, action row/col, palm, elbow. Two extremes share the same atlas body
 // but have a separately drawn arm and hand; the contact cel is not a jab.
 [0,4,3,226,137,214,166],[.12,4,3,225,104,235,151],
 [.26,4,3,200,79,227,113],[.37,4,3,204,82,231,124],
 [.41,4,3,227,105,234,140],[.49,0,2,258,143,null,null],
 [.59,1,2,257,194,null,null],[.73,1,2,250,195,null,null],
 [.87,5,3,218,148,null,null],[1,4,3,225,137,null,null]
];
const stoop=[
 [0,4,3,225,137],[.12,6,0,124,235],[.26,6,0,119,252],
 [.39,8,2,239,306],[.52,8,2,239,305],[.62,8,2,236,287],
 [.76,6,0,121,250],[.88,6,3,227,243],[1,4,3,225,137]
];
const toolSwing=[
 [0,4,3,225,137,214,166,-1],[.20,4,3,224,105,232,153,-2.12],
 [.36,4,3,199,91,224,116,-2.18],[.46,0,2,257,143,null,null,-.23],
 [.58,1,2,257,195,null,null,.28],[.77,1,2,248,194,null,null,.66],
 [1,4,3,225,137,null,null,-1]
];
function objectKeys(action){return action==='stoop'?stoop:action==='tool'?toolSwing:stoneToss;}
function heroSample(action,t){
 const keys=objectKeys(action);
 let i=0;while(i+1<keys.length&&t>=keys[i+1][0])i++;
 const a=keys[i],b=keys[Math.min(i+1,keys.length-1)];
 const f=clamp((t-a[0])/(b[0]-a[0]||1));
 const canBlend=a[1]===b[1]&&a[2]===b[2];
 return {row:a[1],col:a[2],x:lerp(a[3],b[3],canBlend?f:0),y:lerp(a[4],b[4],canBlend?f:0),ex:a[5]==null?null:lerp(a[5],b[5]??a[5],canBlend?f:0),ey:a[6]==null?null:lerp(a[6],b[6]??a[6],canBlend?f:0),angle:lerp(a[7]??0,b[7]??0,f)};
}
// Release begins at the exact pixel where the hand left the object.
export function heroReleaseCel(){const at=heroObjectMotion.toss.active/heroObjectMotion.toss.end;return heroSample('toss',at);}
function heroArm(c,q){
 c.save();c.globalCompositeOperation='destination-out';
 poly(c,[[205,121],[244,120],[247,168],[231,186],[204,181],[201,166]],'#000');
 c.restore();
 line(c,[203,155],[q.ex,q.ey],ink,22);line(c,[203,155],[q.ex,q.ey],'#655448',17);
 line(c,[q.ex,q.ey],[q.x,q.y],ink,15);line(c,[q.ex,q.ey],[q.x,q.y],'#c8845c',12);
 line(c,[q.ex-2,q.ey-2],[q.x-1,q.y-3],'#e9ad78',4);
}
function heroKnuckles(c,x,y,paint='#e2a577'){
 poly(c,[[x-5,y-5],[x+2,y-6],[x+6,y-2],[x+5,y+5],[x-3,y+5],[x-7,y+1]],paint,2);
 line(c,[x-2,y-3],[x+2,y-3],'#f1bd86',1.5);
}
export function drawHeroObject(c,actionAtlas,walkAtlas,{action='carry',progress=0,face=1,item,frame=0}){
 let q=action==='carry'?{row:4,col:3,x:225,y:137,angle:-.95}:heroSample(action,progress);
 const held=item&&!(action==='toss'&&progress>=heroObjectMotion.toss.active/heroObjectMotion.toss.end);
 c.save();if(face<0){c.translate(350,0);c.scale(-1,1);}
 if(action==='carry'&&frame){
  const shift=Math.abs(Math.sin(frame*Math.PI/3))*4;
  // Match the native walk's soles and compose the armed torso above the stride.
  c.drawImage(walkAtlas,frame%6*215,3*350+190,215,160,79,190,185,160);
  c.drawImage(actionAtlas,q.col*350,q.row*350,350,193,0,-shift,350,194+shift);
  q={...q,y:q.y-shift};
 }else c.drawImage(actionAtlas,q.col*350,q.row*350,350,350,0,0,350,350);
 if(q.ex!=null)heroArm(c,q);
 const reaching=action==='stoop'&&q.row===8;
 if(reaching){
  line(c,[207,224],[225,250],ink,22);line(c,[207,224],[225,250],'#6b5945',17);
  line(c,[225,250],[q.x,q.y],ink,16);line(c,[225,250],[q.x,q.y],'#cb8e66',12);
  line(c,[222,253],[q.x-3,q.y-2],'#e7b182',3);
 }
 const angle=action==='tool'?q.angle:action==='carry'?q.angle:0;
 if(held)paintObject(c,item,q.x+(item==='stone'?4:0),q.y-(item==='stone'?8:0),angle,item==='stone'?1.5:1.28);
 if(held||q.ex!=null||reaching)heroKnuckles(c,q.x,q.y);
 c.restore();
}
const profiles={
 pipe:{
  arms:[[115,151,-1.02],[108,125,-1.62],[95,99,-2.08],[101,98,-2.12],[140,116,-.18],[147,127,.23],[130,153,.65],[120,150,-.71]],
  sleeve:'#5b6052',palm:'#bd8969',light:'#d7a47f'
 },
 plank:{
  arms:[[116,145,-.48],[112,122,-1.11],[101,98,-1.89],[105,93,-1.80],[139,125,-.17],[146,138,.34],[132,148,.50],[117,148,-.48]],
  sleeve:'#8f6650',palm:'#c49576',light:'#e0b08b'
 }
};
const jointFrames=[0,.18,.36,.48,.60,.69,.84,1];
function gripFrame(id,t){
 const list=profiles[id].arms;let i=0;while(i+1<jointFrames.length&&t>=jointFrames[i+1])i++;
 const t0=jointFrames[i],t1=jointFrames[i+1]??t0,f=clamp((t-t0)/(t1-t0||1));
 return list[i].map((x,j)=>lerp(x,(list[i+1]??list[i])[j],f));
}
function npcArm(c,shoulder,elbow,hand,p,near){
 const k=near?1:.86;
 line(c,shoulder,elbow,ink,13*k);line(c,shoulder,elbow,p.sleeve,10*k);
 line(c,elbow,hand,ink,10*k);line(c,elbow,hand,p.palm,7.5*k);
 if(near)line(c,[elbow[0]-1,elbow[1]-1],[hand[0]-1,hand[1]-1],p.light,2.1);
}
function npcHand(c,x,y,p){
 poly(c,[[x-3.5,y-3],[x+2,y-3.6],[x+4.4,y-.7],[x+3.1,y+3.4],[x-.5,y+4.1],[x-4,y+1.6]],p.palm,1.5);
 line(c,[x-1.6,y-1.4],[x+1.7,y-1.8],p.light,1);
}
export function drawArmedNPC(c,bundle,archetype,variant,id,face,pose,progress,frame){
 const p=profiles[id];if(!p||!bundle?.idle)return false;
 const bob=frame?Math.sin(frame*Math.PI/6):0;
 const t=pose==='windup'?progress*.48:pose==='shove'?.48+progress*.52:0;
 const [x0,y0,angle]=gripFrame(id,t);
 const x=x0+bob*2,y=y0-Math.abs(bob)*2;
 const source=atlasCellCanvas(bundle.idle,spriteCell(archetype,3),variant);
 let legs=source;
 if(frame&&bundle.poses&&(bundle.poses.naturalWidth??bundle.poses.width)===1536){
  const stride=[2,2,3,3,4,4,4,4,3,3,2,2][(frame-1)%12],s=spriteCell(archetype,3);
  legs=atlasCellCanvas(bundle.poses,{...s,col:stride,x:192*stride},variant);
 }
 c.save();c.scale(1,.8);if(face<0){c.translate(192,0);c.scale(-1,1);}
 c.drawImage(legs,0,149,192,91,0,149,192,91);
 const lean=pose==='windup'?-progress*.095:pose==='shove'?Math.sin(progress*Math.PI)*.17:(pose==='recoil'||pose==='stagger')?-(pose==='stagger'?.26:.15)*(1-progress*.68):0;
 c.translate(95,150);c.rotate(lean);c.translate(-95,-150);
 // Crop the original head, costume core and boots; replace both old arms.
 c.save();c.beginPath();
 for(const [i,q] of [[0,[22,24]],[1,[144,25]],[2,[143,95]],[3,[109,97]],[4,[111,156]],[5,[77,156]],[6,[75,115]],[7,[51,117]],[8,[42,96]]])i?c.lineTo(...q):c.moveTo(...q);
 c.closePath();c.clip();c.drawImage(source,0,0);c.restore();
 const shoulder=[92,107-Math.abs(bob)*2];
 const support=id==='plank'?[x-Math.cos(angle)*14,y-Math.sin(angle)*14]:null;
 if(support)npcArm(c,[78,108],[84,128],support,p,false);
 else{
  const rear=[76+bob*4,144-Math.max(0,bob)*5];
  npcArm(c,[77,104],[69,125],rear,p,false);npcHand(c,...rear,p);
 }
 npcArm(c,shoulder,[Math.min(126,x-8),Math.min(143,y+19)],[x,y],p,true);
 paintObject(c,id,x,y,angle,1);
 if(support)npcHand(c,...support,p);
 npcHand(c,x,y,p);
 c.restore();return true;
}
