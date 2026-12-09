import {BUNKER,bunkerTarget} from './evy-bunker.mjs?v=r49';

const clamp=(v,lo,hi)=>lo>hi?(lo+hi)*.5:Math.max(lo,Math.min(hi,v));
const lerp=(a,b,t)=>a+(b-a)*t;
export const isBunkerStage=s=>s==='office'||s==='deal'||s==='escape';

// Keep camera poses outside mission state. Neither this lens nor its edge
// padding changes the combat, interaction or walkable coordinates.
export function stepBunkerCamera(old,s,w,h,reduced=false){
 const dialogue=s.stage==='deal',escape=s.stage==='escape',p=s.p,here=bunkerTarget(s);
 if(old?.stage!==s.stage)old=null;
 if(escape){
  // The bunker is a scrolling escape, not a locked duel: horizontal follow
  // only. Neither a shot, an enemy, nor a pickup adjusts the lens.
  const z=1.18/(.91*.977),zy=z*.977,width=w/z,time=s.t??0;
  const dt=old?clamp(time-old.time,0,.066):0;
  const x=clamp(lerp(old?.x??p.x,p.x,old&&!reduced?1-Math.exp(-7.2*dt):1),width*.5,320-width*.5);
  const y=clamp(122+(254-h)*.24,114,128);
  return {stage:s.stage,x,y,z,zy,time,offsetX:w*.5-z*x,offsetY:h*.5-zy*y,left:x-width*.5,bottom:h-12,top:6};
 }
 const ahead=BUNKER.desk;
 const aim=here?.at??ahead;
 const near=Math.max(0,1-Math.hypot((aim.x-p.x)*1.1,aim.y-p.y)/110);
 const viewRatio=h/w;
 // Match the visible-person scale in domestic scenes rather than framing the
 // entire room as a map. Tall displays give us headroom to open the lens again.
 // Evy's base cel is drawn at .91 in the bunker and 1.18 on the
 // bridge. Keep her apparent height the same in both group encounters.
 const goal=dialogue?1.69:viewRatio>1.17?1.54:1.43;
 const now=s.t??0,dt=old?clamp(now-old.time,0,.066):0;
 const alpha=thisFrame=>old&&now>=old.time?(reduced?1:1-Math.exp(-thisFrame*dt)):1;
 const z=old?.z??goal,zy=z*.977;
 const width=w/z,top=h<280?10:17,bottom=h-(dialogue?12:25),mid=(top+bottom)*.5;
 const reach=here||dialogue||Math.hypot(aim.x-p.x,(aim.y-p.y)*1.14)<38;
 let minX=Math.min(p.x-25,reach?aim.x-23:p.x-25);
 let maxX=Math.max(p.x+25,reach?aim.x+23:p.x+25);
 const minY=Math.min(p.y-69,reach?aim.y-(dialogue?66:34):p.y-69);
 const maxY=Math.max(p.y+14,reach?aim.y+14:p.y+14);
 const front=s.bunker.direction??6,a=front*Math.PI/4;
 const walk=p.moving?1:0;
 const desiredX=dialogue?lerp(p.x,BUNKER.desk.x,.80):
  lerp(p.x,aim.x,.26*near)+Math.cos(a)*12*walk;
 const desiredY=dialogue?lerp(p.y-31,BUNKER.desk.y-38,.70):
  lerp(p.y-29,aim.y-26,.19*near)+Math.sin(a)*9*walk;
 const worldTop=(mid-top)/zy,worldBottom=(bottom-mid)/zy,xSafe=(w/2-13)/z;
 // Do not wait for interpolation if a transient (knockback, short reset, or
 // viewport resize) would crop Evy or a currently usable target.
 const xLow=Math.max(width*.5,maxX-xSafe),xHigh=Math.min(320-width*.5,minX+xSafe);
 const yLow=maxY-worldBottom,yHigh=minY+worldTop;
 const x=clamp(lerp(old?.x??desiredX,desiredX,alpha(6.7)),xLow,xHigh);
 let y=clamp(lerp(old?.y??desiredY,desiredY,alpha(5.5)),yLow,yHigh);
 if((bottom-top)/zy>237)y=clamp(y,Math.max(108,yLow),Math.min(117,yHigh));
 return {stage:s.stage,x,y,z,zy,time:now,offsetX:w*.5-z*x,offsetY:mid-zy*y,left:x-width*.5,bottom,top};
}
