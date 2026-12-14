import {DEMO6_ACTOR_SCALE as rig} from './demo6-actor-scale.mjs';
import {BOARD,clipPastSill,clipCockpitInterior} from './night-hatch.mjs?v=r82';

const CELL=128,COLUMNS=4;
const read=name=>{if(typeof Image==='undefined')return null;const i=new Image();i.src=new URL(name,import.meta.url);return i;};
const sheets={evy:read('./night-board-evy-r80.webp'),ignazio:read('./night-board-ignazio-r80.webp')};
const good=i=>i?.complete&&i.naturalWidth===512&&i.naturalHeight===256;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;

/* Positions are seen from the apron. The raised leg clears the near rail,
 * then the rear boot follows. These are whole-body cels; only the full
 * sprite moves. Each character uses their approved relative size. */
const anchors={
 evy:{
  start:BOARD.evyStart,duration:1.75,fromX:101,walkStart:.28,walkEnd:.92,
  frames:[
   [0,96,338],[.14,103,337],[.30,113,332],[.51,129,317],
   [.74,143,303],[1.00,151,308],[1.21,154,316],[1.58,156,337],
  ]
 },
 ignazio:{
  start:BOARD.ignazioStart,duration:2.08,fromX:49,walkStart:2.29,walkEnd:3.05,
  frames:[
   [0,96,339],[.22,104,338],[.44,117,332],[.70,132,318],
   [.94,141,305],[1.25,145,312],[1.56,148,321],[1.93,150,339],
  ]
 }
};
function track(key,t,entryX){
 const a=anchors[key],q=t-a.start;
 if(q<0){
  const u=smooth((t-a.walkStart)/(a.walkEnd-a.walkStart));
  return {x:mix(entryX??a.fromX,a.frames[0][1],u),y:mix(key==='evy'?327:340,a.frames[0][2],u),face:(entryX??a.fromX)>a.frames[0][1]?-1:1,cel:-1,seated:false,occluded:false,walking:t>a.walkStart&&t<a.walkEnd&&Math.abs((entryX??a.fromX)-a.frames[0][1])>2};
 }
 let i=a.frames.findIndex((f,i)=>i===a.frames.length-1||q<a.frames[i+1][0]);
 const p=a.frames[i],n=a.frames[i+1]??p,u=p===n?0:smooth((q-p[0])/(n[0]-p[0]));
 return {x:mix(p[1],n[1],u),y:mix(p[2],n[2],u),cel:i,seated:i===7,occluded:i>=4,walking:false};
}
export function boardingActors(t){return {evy:track('evy',t),ignazio:track('ignazio',t)};}
function paintCel(g,who,cel,x,y,unit=47){
 const im=sheets[who];if(!good(im))return false;
 // Atlas cels have the same baseline and pixel conversion factor across the
 // whole row. Their smaller crouch poses are not stretched back to standing.
 const px=rig[who].height*unit/128, w=CELL*px;
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(im,(cel%COLUMNS)*CELL,Math.floor(cel/COLUMNS)*CELL,CELL,CELL,x-w*.5,y-w*.9375,w,w);
 g.restore();return true;
}
export function drawEmbarkActor(g,who,age,canonical,entryX){
 const a=track(who,age,entryX),unit=43;
 g.save();
 if(a.occluded)clipPastSill(g);
 if(a.seated)clipCockpitInterior(g);
 if(a.cel<0||!paintCel(g,who,a.cel,a.x,a.y,unit)){
  canonical(g,who,a.x,a.y,a.face??1,age,a.walking,rig[who].height*unit,0,null,1/.095,rig[who].width*unit);
 }
 g.restore();
}
export function drawSeatedPilot(g,who,x,y,unit=70){
 return paintCel(g,who,7,x,y,unit);
}
