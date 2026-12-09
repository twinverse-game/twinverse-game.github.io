const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
// Same low, lateral arcade optics as the group staging on Evy's bridge.
// Centering and framing margins vary with the size of the playable scene.
export const GROUP_COMBAT_LENS=Object.freeze({eyeY:2.55,aimY:1.55,setback:6.60,vertHalf:2.85});
export const VOLTA_LENS=Object.freeze({lane:-4.41,...GROUP_COMBAT_LENS});
export const AURORA_LENS=Object.freeze({lane:-2.45,...GROUP_COMBAT_LENS});
export const groupBaseFov=2*Math.atan(GROUP_COMBAT_LENS.vertHalf/GROUP_COMBAT_LENS.setback);
function groupShot(points,r,aspect,preferred,padding){
 const left=Math.min(...points.map(p=>p.x)),right=Math.max(...points.map(p=>p.x));
 const closest=r.setback+Math.min(r.lane,...points.map(p=>p.z))-r.lane;
 const ratio=Math.max(.48,aspect);
 const base=r.vertHalf*ratio*(closest/r.setback);
 const half=Math.max(base,(right-left)/2+padding);
 const slack=Math.max(0,half-padding-(right-left)/2),center=(left+right)/2;
 const x=Number.isFinite(preferred)?clamp(preferred,center-slack,center+slack):center;
 const fov=2*Math.atan(Math.max(r.vertHalf/r.setback,half/(closest*ratio)));
 return {x,fov,eyeY:r.eyeY,targetY:r.aimY,eyeZ:r.lane-r.setback,targetZ:r.lane};
}
export function voltaFrame({player,enemies,aspect,previous=null}){
 const living=enemies.filter(e=>e.hp===undefined||e.hp>0);
 return groupShot([player,...living.map(e=>e.pos??e)],VOLTA_LENS,aspect,previous,.83);
}
const THREAT=new Set(['tell','retaliate','startle']);
export function auroraGroupFrame({player,crowd,aspect,checkout=false}){
 const nearby=crowd.filter(e=>THREAT.has(e.pose)&&Math.abs(e.x-player.x)<2.7&&Math.abs(e.z-player.z)<2.3);
 const points=[player,...nearby];
 if(checkout)points.push({x:22,z:-1.55});
 const lead=checkout?20.25:clamp(player.x+.62,-3.3,21.1);
 return groupShot(points,AURORA_LENS,aspect,lead,.75);
}
