/* Space Harbor: the registered front-three-quarter hull and its canopy.
 * Coordinates are in the original 192 px ship cel, never screen-space. */
const size=192;
const aperture=[[18,132],[28,110],[44,88],[54,86],[72,94],[76,104],[69,119],[54,128],[34,137]];
const glass=[[21,129],[31,110],[46,91],[54,89],[69,96],[72,105],[66,116],[52,124],[34,133]];
const H0=[49,88], H1=[74,98];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const smooth=(t,a,b)=>ease((t-a)/(b-a));
const mix=(a,b,t)=>a+(b-a)*t;
const coords=(g,a)=>{g.beginPath();g.moveTo(...a[0]);for(const p of a.slice(1))g.lineTo(...p);g.closePath()};
const shape=(g,p,c,s=null,l=1)=>{coords(g,p);if(c){g.fillStyle=c;g.fill();}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}};
const segment=(g,p,s,l=1)=>{g.beginPath();g.moveTo(...p[0]);for(const q of p.slice(1))g.lineTo(...q);g.strokeStyle=s;g.lineWidth=l;g.stroke()};
const load=n=>{if(typeof Image==='undefined')return null;const i=new Image();i.src=new URL(n,import.meta.url);return i;};
const ready=i=>i?.complete&&i.naturalWidth>0;
const source=load('./evy-ship-art.webp');
const built=load('./night-hatch-r80.webp');
let cache=null;
export const HATCH_FRAMES=9;
export const HATCH_SHIP=Object.freeze({x:221,y:257,w:270,h:270});
export const BOARD=Object.freeze({openStart:.14,openEnd:.91,evyStart:1.04,ignazioStart:3.13,closeStart:5.35,closeEnd:6.17,end:6.54});
export function boardTiming(t){
 const open=smooth(t,BOARD.openStart,BOARD.openEnd)*(1-smooth(t,BOARD.closeStart,BOARD.closeEnd));
 return {open,frame:Math.round((HATCH_FRAMES-1)*open),locked:t>=BOARD.closeEnd};
}
function shadeDeck(g){
 shape(g,aperture,'#131324','#6d8393',1.45);
 g.save();coords(g,aperture);g.clip();
 shape(g,[[16,132],[39,97],[51,90],[72,98],[77,106],[58,110],[47,117],[34,134]],'#201a32');
 shape(g,[[23,128],[43,98],[51,93],[55,96],[37,124],[29,134]],'#381f38','#51485e',.75);
 shape(g,[[43,101],[53,96],[63,100],[64,104],[54,112],[45,112],[44,109]],'#514050','#b3738f',.75);
 shape(g,[[31,118],[39,113],[49,115],[48,121],[41,127],[32,129],[29,126]],'#3f2a45','#79566c',1);
 shape(g,[[53,113],[59,107],[68,105],[66,113],[57,122],[48,126]],'#182d3c');
 segment(g,[[64,102],[66,105],[62,112],[54,116]],'#47758a',1);
 segment(g,[[31,126],[33,124],[36,123]],'#5fd2ca',.8);
 for(const [x,y,c] of [[61,109,'#52dadd'],[58,112,'#66d6e4'],[62,110,'#f3bb70'],[49,98,'#78cfce'],[46,102,'#edc573'],[31,123,'#cf829d']]){
  g.fillStyle=c;g.fillRect(x,y,1,1);
 }
 g.restore();
 segment(g,[[18,130],[29,135],[34,137],[55,128],[69,118]],'#38465d',2.2);
 segment(g,[[20,130],[33,134],[53,126],[67,118]],'#819ba6',1);
 segment(g,[[24,130],[33,132],[43,128]],'#d0a47d',.9);
}
function canopyPose(frame){
 const t=ease(frame/(HATCH_FRAMES-1));
 const u=[H1[0]-H0[0],H1[1]-H0[1]],l=Math.hypot(...u),unit=[u[0]/l,u[1]/l],normal=[-unit[1],unit[0]];
 const delta=[normal[0]*(.26-.26*t)-.54*t,normal[1]*(.26-.26*t)-.99*t];
 const b=[mix(normal[0],delta[0],t),mix(normal[1],delta[1],t)];
 const m=[unit[0]*unit[0]+b[0]*normal[0],unit[0]*unit[1]+b[1]*normal[0],unit[1]*unit[0]+b[0]*normal[1],unit[1]*unit[1]+b[1]*normal[1]];
 const ox=H0[0]-m[0]*H0[0]-m[2]*H0[1],oy=H0[1]-m[1]*H0[0]-m[3]*H0[1];
 const lid=aperture.map(([x,y])=>[m[0]*x+m[2]*y+ox,m[1]*x+m[3]*y+oy]);
 return {m,ox,oy,lid};
}
export function paintHullCel(g,image,frame){
 g.imageSmoothingEnabled=false;
 g.drawImage(image,0,0,size,size,0,0,size,size);
 if(frame===0)return;
 shadeDeck(g);
 // Hinge rails sit on the existing cyan hull just aft of the window.
 for(const p of [H0,H1]){
  shape(g,[[p[0]-3,p[1]+1],[p[0]-1,p[1]-3],[p[0]+3,p[1]-1],[p[0]+2,p[1]+2]],'#3c4d5e','#161924',.85);
  g.fillStyle='#bad0d4';g.fillRect(p[0]-1,p[1]-1,1,1);
 }
 const {m,ox,oy,lid}=canopyPose(frame);
 shape(g,lid.map(([x,y])=>[x+1,y+2]),'#1d172b','#352844',1.6);
 g.save();g.transform(...m,ox,oy);coords(g,aperture);g.clip();g.drawImage(image,0,0,size,size,0,0,size,size);g.restore();
 shape(g,lid,null,'#687384',.85);
 if(frame>=4){
  const q=lid[3],far=lid[4],front=lid[0];
  segment(g,[[q[0],q[1]],[front[0],front[1]],[lid[8][0],lid[8][1]]],'#9c7e9f',.8);
  segment(g,[q,far],'#455c6d',1.3);
  segment(g,[[H0[0]-2,H0[1]+26],[lid[1][0]+2,lid[1][1]+2]],'#24313f',1.6);
  segment(g,[[H0[0]-2,H0[1]+26],[lid[1][0]+2,lid[1][1]+2]],'#a08788',.55);
 }
}
export function makeHatchAtlas(image){
 const c=document.createElement('canvas');c.width=size*HATCH_FRAMES;c.height=size;
 const g=c.getContext('2d');for(let i=0;i<HATCH_FRAMES;i++){
  g.save();g.translate(i*size,0);paintHullCel(g,image,i);g.restore();
 }
 return c;
}
export function paintBoardShip(g,age,x=HATCH_SHIP.x,y=HATCH_SHIP.y,w=HATCH_SHIP.w){
 if(!ready(built)&&!cache&&ready(source))cache=makeHatchAtlas(source);
 const im=ready(built)?built:cache;if(!im)return false;
 const k=boardTiming(age).frame;
 g.save();g.imageSmoothingEnabled=false;g.drawImage(im,k*size,0,size,size,x-w/2,y-w/2,w,w);g.restore();
 return true;
}
export function paintHatchOccluder(g,age){
 const k=boardTiming(age).frame;
 const lid=k?canopyPose(k).lid:aperture, rim=k?lid:glass;
 if(k){
  const nearRim=[[14,130],[22,128],[34,133],[51,125],[70,114],[74,115],[71,123],[53,132],[33,141],[15,135]];
  g.save();coords(g,nearRim.map(([x,y])=>hatchScreenPoint(x,y)));g.clip();paintBoardShip(g,age);g.restore();
 }
 g.save();coords(g,rim.map(([x,y])=>hatchScreenPoint(x,y)));g.clip();
 paintBoardShip(g,age);g.restore();
}
export function clipCockpitInterior(g){
 g.beginPath();g.moveTo(...hatchScreenPoint(14,79));
 for(const [x,y] of [[81,79],[82,103],[74,115],[68,120],[52,130],[33,138],[12,132]])g.lineTo(...hatchScreenPoint(x,y));
 g.closePath();g.clip();
}
export function hatchScreenPoint(a,b){
 return [HATCH_SHIP.x-HATCH_SHIP.w/2+a*HATCH_SHIP.w/size,HATCH_SHIP.y-HATCH_SHIP.h/2+b*HATCH_SHIP.h/size];
}
/* The actor can remain visible above the rim, but once lowered the near
 * fuselage masks the lower body. The clip line coincides with the painted sill.
 * This is fixed scenery occlusion, never a screen-space floating lid. */
export function clipPastSill(g){
 const [x0,y0]=hatchScreenPoint(18,132),[x1,y1]=hatchScreenPoint(34,136),[x2,y2]=hatchScreenPoint(58,126),[x3,y3]=hatchScreenPoint(69,118);
 coords(g,[[0,0],[360,0],[360,y3],[x3,y3],[x2,y2],[x1,y1],[x0,y0],[0,y0+10]]);g.clip();
}
