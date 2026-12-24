const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
export const GROUP_COMBAT_LENS=Object.freeze({eyeY:2.55,aimY:1.55,setback:6.60,vertHalf:2.85});
export const VOLTA_LENS=Object.freeze({lane:-4.41,...GROUP_COMBAT_LENS});
export const AURORA_LENS=Object.freeze({lane:-2.45,...GROUP_COMBAT_LENS});
export const groupBaseFov=2*Math.atan(GROUP_COMBAT_LENS.vertHalf/GROUP_COMBAT_LENS.setback);
const pose=(r,x,fov=groupBaseFov)=>({x,fov,eyeY:r.eyeY,targetY:r.aimY,eyeZ:r.lane-r.setback,targetZ:r.lane});
const aspectRatio=a=>Math.max(.32,a||.60);
function groundDepth(r,z){
 const dy=r.aimY-r.eyeY;
 return (r.setback*(z-r.lane+r.setback)+dy*(.29-r.eyeY))/Math.hypot(dy,r.setback);
}
export function sideEdges(frame,aspect,nearZ,padding=.28){
 const dy=frame.targetY-frame.eyeY,dz=frame.targetZ-frame.eyeZ;
 const depth=(dz*(nearZ-frame.eyeZ)+dy*(.29-frame.eyeY))/Math.hypot(dy,dz);
 const half=depth*Math.tan(frame.fov/2)*aspectRatio(aspect)-padding;
 return {minX:frame.x-half,maxX:frame.x+half};
}
// Called once at the cut from the overhead approach. Never fed live actors.
export function voltaFrame({player,enemies,aspect,nearZ,lane}){
 const at=[player,...enemies.map(e=>e.pos??e)];
 const left=Math.min(...at.map(p=>p.x)),right=Math.max(...at.map(p=>p.x));
 const lens=Number.isFinite(lane)?{...VOLTA_LENS,lane}:VOLTA_LENS;
 const x=(left+right)*.5,depth=groundDepth(lens,nearZ??Math.min(...at.map(p=>p.z)));
 const fov=Math.max(groupBaseFov,2*Math.atan(((right-left)*.5+.54)/(depth*aspectRatio(aspect))));
 return Object.freeze(pose(lens,x,fov));
}
const CHECKOUT_X=20.25;
export function auroraGroupFrame({player,checkout=false}){
 // Only the player's lateral position controls the dolly; no crowd-dependent optics.
 const lead=1.10*clamp((player.x+2.50)/2.4,0,1);
 return pose(AURORA_LENS,checkout?CHECKOUT_X:clamp(player.x+lead,-2.50,CHECKOUT_X));
}
export function demo6DuelFrame(aspect){
 const posZ=-9.6,fovRadians=35*Math.PI/180;
 const half=Math.min(3.55,-posZ*Math.tan(fovRadians/2)*aspectRatio(aspect)-.50);
 return {posX:0,posY:1.62,posZ,targetX:0,targetY:1.18,targetZ:0,fovRadians,half};
}
