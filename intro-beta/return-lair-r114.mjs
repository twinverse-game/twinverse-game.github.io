const clamp=(v)=>Math.max(0,Math.min(1,v));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const get=path=>{if(typeof Image==='undefined')return null;const el=new Image();el.src=new URL(path,import.meta.url);return el};
const sit=get('../demo-6/assets/evy-jazz-seated-r1.webp');
const idle=get('../demo-6/assets/evy-arcade-r1-idle.webp');
export const loadLairSeat=()=>Promise.all([sit.decode(),idle.decode()]);
const has=i=>i?.complete&&i.naturalWidth;
export const LAIR_SEAT=Object.freeze({x:106,y:250});
export const LAIR_ENTRY_SECONDS=1.16, EVY_BED_SECONDS=3.12;
export const LAIR_SCALE=65;
export function evyLairPose(t){
 const entry=ease(t/.58),walk=clamp((t-.58)/1.98);
 const x=t<.58?mix(-39,12,entry):mix(12,LAIR_SEAT.x,walk);
 const y=t<.58?mix(247,257,entry):mix(257,LAIR_SEAT.y,walk);
 return {x,y,dir:t<2.56?2:3,moving:t<2.56,mode:t<2.56?'walk':t<2.82?'sit1':t<EVY_BED_SECONDS?'sit2':'seated'};
}
export function ignazioLairEntry(t,lead=0){
 const delay=lead>.68?.04:.28,walk=ease((t-delay)/.88);
 return {x:mix(-44,67,walk),y:mix(253,277,walk),dir:2,moving:t>delay&&walk<1};
}
export function lairDoorOpening(t,lead){
 // A late Ignazio sees the door Evy already opened. Shut only after his
 // back boot has left the sill, in both the paired and delayed entries.
 const passedAt=1.04;
 return ease((t+lead)/.49)*(1-ease((t-passedAt)/.49));
}
let demo6DoorTexture;
function doorTexture(){
 if(demo6DoorTexture)return demo6DoorTexture;
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const g=canvas.getContext('2d');
 // Exact DoorPanelTex from Demo 6's buildSlidingDoor, reapplied to the
 // left room plane: same graphite inset, yellow/black band and status LED.
 g.fillStyle='#334155';g.fillRect(0,0,256,256);
 g.fillStyle='#1e293b';g.fillRect(16,16,224,224);
 g.strokeStyle='#64748b';g.lineWidth=4;g.strokeRect(18,18,220,220);
 g.fillStyle='#facc15';g.fillRect(18,118,220,18);
 g.fillStyle='#0f172a';for(let i=24;i<230;i+=32)g.fillRect(i,118,14,18);
 return demo6DoorTexture=canvas;
}
export function paintLairAirlock(g,open,front=false){
 const poly=(c,p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
 const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 if(front){poly('#343b59',[[0,115],[5,117],[5,251],[0,260]]);return;}
 // The corridor threshold is on the left cutaway, not on the rear wall.
 poly('#565875',[[0,116],[31,128],[31,248],[0,261]]);
 poly('#0f172a',[[4,123],[25,133],[25,241],[4,251]]);
 poly('#283549',[[4,240],[25,234],[25,241],[4,251]]);
 const face=doorTexture(),travel=open*23;
 g.save();g.transform(1,.32,0,1,4,123);
 g.beginPath();g.rect(0,0,21,111);g.clip();
 if(face){g.imageSmoothingEnabled=false;g.drawImage(face,-travel,0,23,111);}
 else fill('#334155',-travel,0,23,111);
 if(open<.88)fill(open>.16?'#91ea97':'#f23838',8-travel,72,8,4);
 g.restore();
 poly('#59617b',[[0,116],[31,128],[31,133],[0,123]]);
 poly('#66728a',[[0,253],[31,242],[31,247],[0,260]]);
}
export function paintLairSeat(g,q,h,t,fallback,playing=false){
 if(!has(sit)){fallback();return;}
 g.save();g.translate(q.x,q.y);
 const k=h/373;g.scale(k,k);g.imageSmoothingEnabled=false;
 const modes={sit1:{drop:2,angle:.105,lean:-3,hip:3,shin:1.04},sit2:{drop:9,angle:.19,lean:3,hip:14,shin:1.0}};
 if(q.mode==='seated'||!has(idle)){
  const frame=playing?Math.floor(t*7.4)%8:0;
  g.drawImage(sit,(frame%4)*300,Math.floor(frame/4)*373,300,373,-209,-363,300,373);
 }else{
  const c=modes[q.mode];
  // Two authored sitting cels. The boots stay planted, the knees slide
  // forward, and the original torso tips as the pelvis lowers to the bed.
  g.drawImage(sit,132,195,152,170,-77+c.hip*.55,-169,147,168);
  g.save();g.translate(-23+c.lean,-151+c.drop);g.rotate(c.angle);
  g.drawImage(idle,3*215+49,37,115,187,-49,-183,115,187);
  g.restore();
  g.drawImage(sit,151,223,133,143,-56+c.hip*.53,-143,131,143*c.shin);
 }
 g.restore();
}
