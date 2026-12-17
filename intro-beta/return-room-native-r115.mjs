import {paintLairSeat} from './return-lair-r114.mjs';
import {DEMO6_ACTOR_SCALE as rig} from './demo6-actor-scale.mjs';
// Demo 6 exit (EXIT_AIRLOCK_CUT), widened slightly to see both jambs on phones.
const threshold={posX:-1.55,posY:2.05,posZ:-4.65,targetX:-5.85,targetY:1.22,targetZ:.43,fovRadians:.73};
const settled={posX:-1.85,posY:3.58,posZ:-8.45,targetX:-1.85,targetY:1.24,targetZ:.42,fovRadians:.90};
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
function world(a,isEvy=false){
 const x=a.x<=106?-7.7+a.x*(4.32/106):-3.38+(a.x-106)*(8.53/136);
 const z=a.x<27?mix(-.12,.13,clamp((a.x+24)/51)):isEvy?mix(.13,1.48,clamp((a.x-27)/79)):mix(.13,.55,clamp((a.x-27)/215))+clamp((a.y-289)*-.035,-.66,.66);
 const facing=(a.dir===6||a.dir===5||a.dir===7)?'left':'right';
 return {x,y:0,z,facing,moveDir:facing,anim:a.moving?'Walk':'Idle'};
}
export function attachOriginalLair({B,engine,canvas}){
 let stage,director,error=false;
 function preload(){
  if(stage||error)return;
  try{
   const {Stage,Director,Audio}=B.Demo6;
   const audio=new Audio();audio.muted=true;
   stage=new Stage(canvas,audio,engine);
   director=new Director(audio);director.resetToPhase(5);
  }catch(e){error=true;console.error('Tana originale non disponibile',e);}
 }
 function paint(g,w,h,{clock,p,evy,door,mode,beatAge,knobGot}){
  if(!stage?.isReady||error)return false;
  const shot=director.getStageSnapshot();
  const pan=ease((clock-.36)/2.40);
  const c=Object.fromEntries(Object.keys(threshold).map(k=>[k,mix(threshold[k],settled[k],pan)]));
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  c.fovRadians=2*Math.atan(Math.tan(c.fovRadians*.5)*Math.max(1,.87/Math.max(.63,aspect)));
  const lead=mode==='knob'||mode==='after-knob'?ease((p.x-100)/142)*3.1:mode==='pull'?mix(1.0,3.8,ease(beatAge/2.5)):0;
  c.posX+=lead;c.targetX+=lead;
  shot.cameraCue={...shot.cameraCue,cameraTarget:c,dampingSpeed:0};
  stage.currentCamPos.set(c.posX,c.posY,c.posZ);stage.currentCamTarget.set(c.targetX,c.targetY,c.targetZ);
  stage.currentFov=c.fovRadians;
  shot.screenShakeTrauma=0;shot.greyFlashIntensity=0;shot.activeInteractable=mode==='knob'?{x:5.15,z:.55}:null;
  shot.ignazio={...shot.ignazio,...world(p),animTime:clock*.78,hitFlash:0};
  const e=world(evy,true),seating=evy.mode!=='walk';
  shot.evy={...shot.evy,...e,animTime:clock*.75,hitFlash:0,arcadeGrapple:null};
  // Keep the genuine doorway and corridor occluders active until both cross.
  shot.beat=mode==='lair-entry'&&clock<1.6?24:21;
  shot.doorOpenRatio=door;shot.fonembaloHidden=true;
  const playing=mode==='music'||(mode==='pull'&&beatAge<1.95);
  const opening=mode==='pull'?ease((beatAge-.16)/1.10):0;
  shot.riftOpen=opening>.03;shot.woodenDoorSlideRatio=opening;
  shot.knobDropped=!shot.riftOpen;
  shot.knobY=playing?mix(.16,1.30,ease(beatAge*.68)):knobGot?-4:.16;
  if(seating){shot.evy.x=-27;shot.evy.anim='Idle';}
  if(mode==='pull'){
   const inDoor=ease((beatAge-.33)/1.28);
   shot.ignazio.x=mix(shot.ignazio.x,6.42,inDoor);shot.ignazio.z=mix(shot.ignazio.z,.65,inDoor);
   shot.ignazio.anim='Walk';
   const pull=ease((beatAge-1.95)/1.55);
   if(pull>0){shot.evy.x=mix(-3.38,6.42,pull);shot.evy.z=mix(1.48,.65,pull);shot.evy.anim='Walk';}
  }
  try{
   stage.fonembaloFadeAlpha=0;stage.renderFrame(shot,1/60);
   // Copy before leaving the WebGL frame; the shared engine owns its buffer.
   g.drawImage(canvas,0,0,w,h);
   if(seating&&(mode!=='pull'||beatAge<=1.95)){
    const floor=stage.projectWorldToScreen(new B.Vector3(-3.38,0,1.48));
    const head=stage.projectWorldToScreen(new B.Vector3(-3.38,rig.evy.height,1.48));
    const sx=w/Math.max(1,canvas.clientWidth),sy=h/Math.max(1,canvas.clientHeight);
    const height=(floor.y-head.y)*sy;
    if(floor.visible&&height>0)paintLairSeat(g,{x:floor.x*sx,y:floor.y*sy,mode:evy.mode},height,beatAge,()=>{},playing);
   }
   return true;
  }catch(e){error=true;console.error('Errore nella regia del rientro',e);return false;}
 }
 function dispose(){stage?.dispose();stage=director=null;error=false;}
 return {preload,paint,dispose,get pending(){return Boolean(stage&&!stage.isReady&&!error);}};
}
