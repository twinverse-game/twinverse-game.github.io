// The mesh remains a billboard. Its texture depends on the angle between a world-space
// heading and the camera ray, not on camera input or on whether the actor is walking.
const STEP=Math.PI/4;
const CARDINAL={up:[0,1],down:[0,-1],left:[-1,0],right:[1,0]};
const lateral=facing=>facing==='left'?-1:1;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function spriteDirection(stage,track,n){
  const fresh=!track.prev||track.epoch!==n.cameraFacingEpoch;
  const walk=n.anim==='Walk'||n.isDashing;
  const dx=fresh?0:n.x-track.prev.x,dz=fresh?0:n.z-track.prev.z;
  const step=Math.hypot(dx,dz);
  if(fresh){
    [track.hx,track.hz]=walk&&n.viewMode!=='side'&&CARDINAL[n.moveDir]||[lateral(n.facing),0];
    track.view=null;
  } else if(n.viewMode==='side'||(!walk&&n.facing!==track.facing)){
    track.hx=lateral(n.facing);track.hz=0;
  }
  if(n.viewMode!=='side'&&walk&&step>.0002&&step<1.6){
    track.hx=dx/step;track.hz=dz/step;
  }
  track.prev={x:n.x,z:n.z};track.facing=n.facing;track.epoch=n.cameraFacingEpoch;
  // Damped camera center, without hit shake, matches the frame's intended perspective.
  const camera=stage.currentCamPos??stage.camera.position;
  let cx=camera.x-n.x,cz=camera.z-n.z;
  if(Math.hypot(cx,cz)<1e-5){
    cx=camera.x-(stage.currentCamTarget?.x??n.x);cz=camera.z-(stage.currentCamTarget?.z??n.z);
  }
  if(Math.hypot(cx,cz)<1e-5)return track.view??(n.facing==='left'?6:2);
  const x=-cz*track.hx+cx*track.hz, towards=cx*track.hx+cz*track.hz;
  const angle=Math.atan2(x,-towards);
  if(track.view==null||Math.abs(wrap(angle-track.view*STEP))>STEP*.56)
    track.view=(Math.round(angle/STEP)+8)%8;
  return track.view;
}
export function sideFacesLeft(stage,n,facing=n.facing){
  const camera=stage.currentCamPos??stage.camera.position;
  // Existing action atlases are profiles; flip them when shooting from the reverse side.
  return (facing==='left') !== (camera.z>n.z);
}
