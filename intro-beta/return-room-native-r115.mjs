import {createIndoorBackdrop} from './indoor-backdrop-r138.mjs?v=r138';
import {paintDemo6RingGlyph} from './demo6-floor-ring.mjs?v=r125';
import {bedroomSeat} from '../demo-6/assets/room-r1.js';
import {preloadReturnArt} from './lair-portal-r118.mjs';
import {CLOSE_START,finaleOpen,projectIncision,drawIncision} from './chapter-ending-r127.mjs';
import {portalBeat} from './return-portal-timing-r118.mjs';
const threshold={posX:-1.55,posY:2.05,posZ:-4.65,targetX:-5.85,targetY:1.22,targetZ:.43,fovRadians:.73};
const settled={posX:-1.85,posY:3.58,posZ:-8.45,targetX:-1.85,targetY:1.24,targetZ:.42,fovRadians:.90};
const seat={x:bedroomSeat.x,y:bedroomSeat.y-.65,z:bedroomSeat.z-.21};
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
function world(a,isEvy=false){
 // Evy's room path ends at the original Demo 6 seat, regardless of Ignazio's position.
 const x=a.x<=106?-7.7+a.x*(4.32/106):-3.38+(a.x-106)*(8.53/136);
 const z=a.x<27?mix(-.12,.13,clamp((a.x+24)/51)):isEvy?mix(.13,seat.z,clamp((a.x-27)/79)):mix(.13,.55,clamp((a.x-27)/215))+clamp((a.y-289)*-.035,-.66,.66);
 const facing=(a.dir===6||a.dir===5||a.dir===7)?'left':'right';
 return {x,y:0,z,facing,moveDir:facing,anim:a.moving?'Walk':'Idle'};
}
export function attachOriginalLair({B,engine,canvas}){
 let stage,director,indoorBackdrop,error=false,artReady=false,focus=0,lastClock=null,lastMode=null,modeAt=0,doorSeam=null;
 const clockAfterPickup=clock=>clamp((clock-modeAt)/.9);
 function preload(){
  if(stage||error)return;
  try{
   const {Stage,Director,Audio}=B.Demo6;
   const audio=new Audio();audio.muted=true;
   stage=new Stage(canvas,audio,engine);if(stage.scene&&stage.camera)indoorBackdrop=createIndoorBackdrop(B,stage.scene,stage.camera,canvas);
   director=new Director(audio);director.resetToPhase(5);
   preloadReturnArt().then(()=>{artReady=true},e=>{error=true;console.error('Sprite del portale non disponibili',e);});
  }catch(e){error=true;console.error('Tana originale non disponibile',e);}
 }
 function paint(g,w,h,{clock,p,evy,door,mode,beatAge,knobGot,knobNear=false}){
  if(!stage?.isReady||!artReady||error)return false;
  const shot=director.getStageSnapshot();
  const pan=ease((clock-.36)/2.40);
  const c=Object.fromEntries(Object.keys(threshold).map(k=>[k,mix(threshold[k],settled[k],pan)]));
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  const profile=portalBeat(mode,beatAge);
  if(mode!==lastMode){lastMode=mode;modeAt=clock;}
  const dt=lastClock===null?1/60:clamp(clock-lastClock,0,.1);lastClock=clock;
  const desired=mode==='knob'?ease((p.x-98)/145)*4.85:mode==='after-knob'?4.85:profile.active?3.5:0;
  focus+=(desired-focus)*(1-Math.exp(-7*dt));
  // A soft horizontal follow keeps both Ignazio and the floor Pomello in frame.
  c.posX+=focus;c.targetX+=focus;
  if(mode==='after-knob'||profile.active){
   const wide=mode==='after-knob'?ease(clockAfterPickup(clock)):1;
   const pull=mode==='pull'?ease((beatAge-.16)/1.30):0;
   // Look through the opening from the left of the hinge, not edge-on.
   c.posX=mix(c.posX,-2.05+pull*.84,wide);c.targetX=mix(c.targetX,.89+pull*2.50,wide);
   c.posZ+=wide*(.13+pull*.14);c.targetY+=wide*(.02+pull*.38);
   c.fovRadians+=wide*(.115-pull*.028+(aspect<.75?.18:0));
  }
  c.fovRadians=2*Math.atan(Math.tan(c.fovRadians*.5)*Math.max(1,.87/Math.max(.63,aspect)));
  shot.cameraCue={...shot.cameraCue,cameraTarget:c,dampingSpeed:0};shot.fixedDuelCamera=true;
  stage.currentCamPos.set(c.posX,c.posY,c.posZ);stage.currentCamTarget.set(c.targetX,c.targetY,c.targetZ);
  stage.currentFov=c.fovRadians;
  shot.screenShakeTrauma=0;shot.greyFlashIntensity=0;shot.activeInteractable=mode==='knob'?{x:5.15,z:.55}:null;
  shot.ignazio={...shot.ignazio,...world(p),animTime:clock*.78,hitFlash:0};
  shot.evy={...shot.evy,...world(evy,true),animTime:clock*.75,hitFlash:0,arcadeGrapple:null};
  // Keep the genuine doorway and corridor occluders active until both cross.
  shot.beat=mode==='lair-entry'&&clock<1.6?24:21;shot.doorOpenRatio=door;shot.fonembaloHidden=true;
  const seating=evy.mode!=='walk';
  if(seating){
   Object.assign(shot.evy,seat,{anim:'Idle',facing:'right',returnCel:{mode:evy.mode,age:beatAge,playing:mode==='music'}});
  }
  shot.returnDoorReveal=profile.reveal;
  const open=mode==='pull'?finaleOpen(profile.open,beatAge):profile.open;
  shot.riftOpen=open>.1;shot.woodenDoorSlideRatio=open;
  shot.knobDropped=profile.cut<.99;shot.returnKnobVisible=!knobGot||profile.active;
  shot.knobY=profile.active?mix(.16,1.32,ease((beatAge-.4)/1.9)):knobGot?-4:.16;
  if(mode==='pull'){
   const i0=shot.ignazio,e0=shot.evy,end=6.22;
   for(const [i,a] of [[0,i0],[1,e0]]){
    const t=ease((beatAge-.11)/1.54), arc=Math.sin(t*Math.PI*.96);
    const depth=i?-.13:.14;
    a.x=mix(a.x,end,t);a.z=mix(a.z,.65+depth,t);a.y=mix(a.y,i?.45:1.04,t)+arc*(i?.40:.58);
    a.facing='left';a.moveDir='left';a.anim='Idle';
    a.returnCel={mode:'pull',frame:Math.min(5,Math.floor(clamp((beatAge-.025)/1.53)*6)),crop:profile.cross};
   }
  }
  try{
   stage.fonembaloFadeAlpha=0;indoorBackdrop?.update('lair',c.fovRadians);stage.renderFrame(shot,1/60);
   // Copy before leaving the WebGL frame; the shared engine owns its buffer.
   g.drawImage(canvas,0,0,w,h);
   // Stage.projectWorldToScreen returns back-buffer pixels divided by the
   // hardware scale. Undo that conversion and map to the buffer just drawn,
   // not its CSS size: the two diverge on Retina and adaptive render density.
   const pixelScale=engine.getHardwareScalingLevel();
   const sx=w*pixelScale/Math.max(1,engine.getRenderWidth()),sy=h*pixelScale/Math.max(1,engine.getRenderHeight());
   if(mode==='knob'&&knobNear){
    // The native Stage already draws the torus in the floor plane. Add only its prompt.
    const a=stage.projectWorldToScreen(new B.Vector3(5.15,.05,.55));
    const f=stage.projectWorldToScreen(new B.Vector3(5.15,.05,-.275));
    if(a.visible)paintDemo6RingGlyph(g,a.x*sx,Math.max(a.y,f.y)*sy+4);
   }
   if(mode==='pull')doorSeam=projectIncision(stage,B,sx/w,sy/h);
   if(mode!=='pull'||beatAge<CLOSE_START)drawIncision(g,stage,B,sx,sy,profile.cut,w,h,profile.open,mode==='pull'?beatAge:0);
   return true;
  }catch(e){error=true;console.error('Errore nella regia del rientro',e);return false;}
 }
 function dispose(){stage?.dispose();indoorBackdrop=null;stage=director=null;error=artReady=false;focus=0;lastClock=null;lastMode=null;doorSeam=null;}
 return {preload,paint,dispose,get doorSeam(){return doorSeam;},get pending(){return Boolean(stage&&(!stage.isReady||!artReady)&&!error);}};
}
