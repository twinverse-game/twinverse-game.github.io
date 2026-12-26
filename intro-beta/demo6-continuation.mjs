import {createIndoorBackdrop} from './indoor-backdrop-r138.mjs?v=r138';
import {DEMO6_HEALTH_SCALE} from './demo6-runtime-patches.mjs?v=r117';
import {demo6DuelFrame} from './volta-camera.mjs?v=r132';
/* Native Demo 6 continuation: its actual director, physics and renderer reuse
 * the Beta's WebGL engine, screen, buttons, save paper and accessibility UI. */
export function createDemo6Continuation({B,engine,canvas,audioContext,onHud,onFail,isPaused,isMuted,axes,prefersReduced}){
 const {Stage,Director,Audio}=B.Demo6??{};
 const duel=window.__twinVerseDuel;
 // A dedicated cut toward the portal, independent of both actors.
 const portalFrame={posX:2.90,posY:1.55,posZ:-1.62,targetX:5.68,targetY:1.34,targetZ:.68,fovRadians:.88};
 let knobTime=0,knobClosed=false;
 let lockedDuel=null;
 let stage,director,audio,indoorBackdrop,ownedAudio=false,active=false,failed=false,ready=false,completed=false,hud=null,tick=0,pendingA=false,pendingB=false,pendingGrapple=false,heldA=false,heldB=false,bDown=0,error=null;
 const stopped=()=>!active||!ready||isPaused()||completed||failed||document.hidden;
 const clear=()=>{pendingA=pendingB=pendingGrapple=heldA=heldB=false;bDown=0;duel?.reset();};
 const sound=()=>{
  if(!audio||isMuted())return;
  const shared=audioContext();
  if(shared&&audio.ctx!==shared){if(ownedAudio)audio.ctx?.close?.().catch(()=>{});audio.ctx=shared;ownedAudio=false;}
  if(!audio.ctx){audio.unlock();ownedAudio=Boolean(audio.ctx);}
  else if(audio.ctx.state==='suspended')audio.unlock();
 };
 function preload(retry=false){
  if(stage)return true;
  if(failed&&!retry)return false;
  failed=false;error=null;
  try{
   if(!Stage||!Director||!Audio)throw Error('Motore della tana non disponibile');
   window.__twinVerseEntrance.installEntranceAudio();
   audio=new Audio();const shared=audioContext();if(shared)audio.ctx=shared;
   audio.muted=isMuted();
   director=new Director(audio);
   stage=new Stage(canvas,audio,engine);if(stage.scene&&stage.camera)indoorBackdrop=createIndoorBackdrop(B,stage.scene,stage.camera,canvas);
   return true;
  }catch(e){failed=true;error=e;console.error('Continuazione della tana non disponibile',e);return false;}
 }
 function enter(startAt=1){
  if(!preload(true)){onFail(error);return false;}
  active=true;knobTime=0;knobClosed=false;ready=false;completed=false;hud=null;tick=0;clear();
  if(Number.isInteger(startAt)&&startAt>1&&startAt<=5)director.resetToPhase(startAt);
  document.body.dataset.state='playing';
  sound();
  return true;
 }
 function leave(){
  if(!active&&!stage)return;
  active=false;lockedDuel=null;clear();ready=false;completed=false;
  delete document.body.dataset.state;
  if(director){window.__twinVerseEntrance.disposeEntrance(director);window.__twinVerseGrapple.reset(director);}
  stage?.dispose();indoorBackdrop=null;
  if(audio?.ctx&&ownedAudio)audio.ctx.close().catch(()=>{});
  ownedAudio=false;stage=director=audio=hud=null;
  failed=false;error=null;
 }
 function press(which){
  if(stopped())return;
  sound();
  if(which==='g'){if(duel.isDuel(director))pendingGrapple=true;return;}
  if(duel.isDuel(director)){duel.press(director,which.toUpperCase(),which);return;}
  if(which==='a'){
   if(heldA||(knobClosed&&knobTime<1.10))return;
   heldA=true;
   pendingA=true;
  }else if(which==='b'){
   if(heldB)return;
   heldB=true;bDown=performance.now();
  }
 }
 function release(which,normal=true){
  if(duel?.isDuel(director)){duel.release(director,which.toUpperCase(),which,!normal);return;}
  if(which==='a')heldA=false;
  if(which==='b'){
   if(!stopped()&&normal&&heldB&&bDown>0&&performance.now()-bDown<230)pendingB=true;
   heldB=false;bDown=0;
  }
 }
 function tap(which){press(which);release(which);}
 function rotate(delta){if(stopped()||hud?.phase!==1)return;director.rotateExploreCamera(delta);}
 function draw(dt){
  if(!active||!stage||failed)return;
  audio.muted=isMuted();
  director.paused=isPaused()||document.hidden;
  document.body.dataset.state=director.paused?'paused':completed?'gameover':'playing';
  director.syncLoadingState(stage.isReady,stage.loadingProgress,stage.loadingLabel);
  if(!stopped()){
   if(knobClosed)knobTime+=dt;
   const {x,y}=axes(),chord=duel.sample(director,true,director.hitstopTimer<=0);
   director.step(dt,{moveX:x,moveY:y,action1JustPressed:!chord&&pendingA,action2JustPressed:!chord&&pendingB,action2Held:!chord&&heldB,duelStrike:chord?.strike,arcadeGrapple:pendingGrapple||!!chord?.grapple});
   pendingA=pendingB=pendingGrapple=false;
  }
  knobClosed=director.levelId===1&&director.phase===3&&director.beat===11&&director.knobDropped;
  if(!knobClosed)knobTime=0;
  window.__twinVerseEntrance.tickEntrance(director,stage.isReady);
  if(stage.isReady){
   try{
    indoorBackdrop?.update(director.levelId===1||String(director.cameraProfile).startsWith('INDOOR')?'lair':null,stage.currentFov);
    if(director.phase===4&&director.cameraProfile==='INDOOR_DUEL'){
     lockedDuel??=demo6DuelFrame(canvas.clientWidth/Math.max(1,canvas.clientHeight));
     // Keep the real physics body within the same screen edges as the sprite.
     for(const name of ['ignazio','evy']){
      const body=director.physicsArena[name+'Body'],x=body.position.x;
      body.position.x=Math.max(-lockedDuel.half,Math.min(lockedDuel.half,x));
      if(x!==body.position.x&&Math.sign(body.velocity.x)===Math.sign(x))body.velocity.x=0;
      director[name].x=body.position.x;
     }
     const snapshot=director.getStageSnapshot(),f=lockedDuel;
     snapshot.cameraCue={...snapshot.cameraCue,cameraTarget:f,dampingSpeed:0};snapshot.screenShakeTrauma=0;
     stage.currentCamPos.set(f.posX,f.posY,f.posZ);stage.currentCamTarget.set(f.targetX,f.targetY,f.targetZ);stage.currentFov=f.fovRadians;
     // Keep the flash itself; the only suppressed effect is its camera offset.
     snapshot.fixedDuelCamera=true;
     stage.renderFrame(snapshot,dt);
    }else{
     lockedDuel=null;
     const snapshot=director.getStageSnapshot();
     if(knobClosed){
      const f=portalFrame;
      snapshot.cameraCue={...snapshot.cameraCue,cameraTarget:f,dampingSpeed:0};
      snapshot.fixedDuelCamera=true;
      stage.currentCamPos.set(f.posX,f.posY,f.posZ);stage.currentCamTarget.set(f.targetX,f.targetY,f.targetZ);stage.currentFov=f.fovRadians;
     }
     stage.renderFrame(snapshot,dt);
    }
   }
   catch(e){failed=true;error=e;console.error('Errore nella continuazione della tana',e);onFail(e);return;}
  }
  tick+=dt;
  const justReady=stage.isReady&&!ready;
  ready=stage.isReady;
  if(tick>=.06||!hud||justReady){
   const snapshot=director.getHUDState();
   const health={ignazioHpRaw:snapshot.ignazioHp,evyHpRaw:snapshot.evyHp,ignazioHp:snapshot.ignazioHp/DEMO6_HEALTH_SCALE.ignazio,evyHp:snapshot.evyHp/DEMO6_HEALTH_SCALE.evy};
   tick=0;hud={...snapshot,...health,knobShot:knobClosed,knobY:knobClosed?director.knobY:null,ready,loadingProgress:stage.loadingProgress,loadingLabel:stage.loadingLabel,camera:lockedDuel?{x:stage.camera.position.x,y:stage.camera.position.y,z:stage.camera.position.z,fov:stage.camera.fov}:null};
   completed=Boolean(hud.demoCompleted);
   onHud(hud);
  }
 }
 return {get active(){return active;},get ready(){return ready;},get completed(){return completed;},get state(){return hud;},get failed(){return failed;},preload,enter,leave,clear,press,release,tap,rotate,draw,wake:sound};
}
