import {createIndoorBackdrop} from './indoor-backdrop-r138.mjs?v=r138';
import {createFonteSymposia} from './fonteviva-symposia-r134.mjs?v=r138';
import {HOME,AURORA,ALLEY,routeFor} from './fonte-viva-story-r132.mjs?v=r138';
import {navigationGuide as streetGuide,navigationRoute,navigationTurn} from './fonteviva-navigation-r134.mjs?v=r138';
import {ENDING_START,chapterFinale} from './chapter-ending-r127.mjs';
import {showStreetGlyphs} from './ludubo-street-dialogue-r100.mjs';
import {preloadZenith} from './zenith-sprites-r96.mjs';
import {directionalDrive,stopForExit} from './drive-direction.mjs?v=r133';
import {voltaFrame,auroraGroupFrame,sideEdges} from './volta-camera.mjs?v=r132';
import {createStoryIndex,storyEntry} from './story-index.mjs?v=r138';
import {dealLines} from './evy-bunker.mjs?v=r73';
import {portalPose,drawPortalCel} from './ignazio-portal-pose.mjs?v=r56';
import {makeBridgePortal,doorAnchor} from './twinverse-bridge-portal.mjs?v=r130';
import {createNarrativeVoice} from './narrative-voices.mjs?v=r66';
import {BUNKER} from './evy-bunker.mjs?v=r73';
import {attachEnemyLife} from './enemy-life.mjs?v=r43';
import {validateViaVoltaSprite,validateViaVoltaKit} from './via-volta-sprites.mjs?v=r138';
import {validateVoltaOverhead} from './via-volta-overhead.mjs?v=r138';
import {arcadeItems,drawHeroObject,heroObjectMotion,heroReleaseCel,paintObject} from './street-object-art.mjs?v=r64';
import {alley,goHomePoint,nearHome,approachRadius,planAlleyEntry,thugMaxHP,createAlleyEncounter,streetTiming,streetReaction,streetKnockback,viaVoltaLeftLimit} from './street-duel.mjs?v=r138';
import {createOffice,createOfficeProgress} from './office.mjs?v=r138';
import {workDoor,afterAuroraSpawn,streetDamage,approachGuide,createAfterAurora} from './after-aurora.mjs?v=r138';
import {createConsolePaper} from './console-paper.mjs?v=r138';
import {alienGear} from './alien-equipment.mjs?v=r73';
import {attachMission,PORT_DOOR,CLIENT_DESK,LETTER_BEATS,letterRoomLive} from './evy-mission.mjs?v=r130';
import {drawLetterCel} from './ignazio-letter-cels.mjs?v=r48';
import {streetAction} from './street-encounters.mjs?v=r31';
import {createArcadeHud,createRunVitals} from './arcade-hud.mjs?v=r135';
import {createVehicleInput} from './vehicle-input.mjs?v=r27';
import {createStreetShots} from './street-shots.mjs?v=r29';
import {createAurora} from './aurora.mjs?v=r135';
import {validateAuroraAtlas,validateAuroraPoses} from './aurora-sprite.mjs?v=r26';
import {laneAction,laneActionTiming} from './arcade-scroll.mjs?v=r36';
import {createAuroraCliff} from './aurora-cliff.mjs?v=r132';
import {createPedestrianRescue} from './pedestrian-rescue.mjs?v=r138';
import {createDriverNpc} from './driver-npc.mjs?v=r130';
import {driverReaction,localPoint,bestDoorSide,routeToDoor,pathLength,pointOnDoorPath} from './vehicle-beats.mjs?v=r13';
import {makeIgnazioOverheadAtlas,makeIgnazioOverheadPunch,selectIgnazioOverhead,drawIgnazioCafeBreakfastSide} from './ignazio-topdown.mjs?v=r96';
import {loadEngine} from './engine.mjs?v=r118';
import {attachOriginalLair} from './return-room-native-r115.mjs?v=r138';
import {createNightRoute,nightById} from './night-route.mjs?v=r138';
import {INDOOR_EXPLORE,INDOOR_WALK_SPEED} from './indoor-explore.mjs';
import {createDemo6Continuation} from './demo6-continuation.mjs?v=r138';
import {createAdaptiveScore,scoreCueForScene} from './score.mjs?v=r72';
import {createApartment} from './apartment.mjs?v=r130';
import {paintNovelPage} from './letter-page.mjs?v=r55';
import {createNeighborhood} from './neighborhood.mjs?v=r138';
import {createDriveFleet,vehicleHull,vehicleFootprint,footprintContact,obstacleFootprint,pointInFootprint,footprintInside,applyCollisionImpact,impactApproach} from './driving.mjs?v=r138';

const $=id=>document.getElementById(id);
const enemyLife=attachEnemyLife($('game-window'));
const canvas=$('view'),game=$('game'),fade=$('fade'),lids=$('lids');
const map=$('map'),mapCtx=map.getContext('2d');
const btn=$('startButton'),hud=$('hud'),controls=$('controls'),keys=$('keys'),act=$('action');
const letterPrompt=$('letter-continue'),hint=$('hint'),caption=$('caption'),chapter=$('chapter'),mini=$('mini');
const vitals=createRunVitals(),display=createArcadeHud(),playerSpeaker={id:'ignazio',name:'Ignazio'},evySpeaker={id:'evy',name:'Evy'},turokSpeaker={id:'turok',name:'Turok',portrait:'./turok-portrait-r59.webp'},clientSpeaker={id:'chank',name:'Chank-Cki X',portrait:'./chank-cki-portrait.webp?v=r49'},narratorSpeaker={id:'narrator',name:'Narratore',portrait:'./narrator-portrait.svg?v=r47'};
const voice=createNarrativeVoice({control:$('narration-voice'),showControl:false});
const score=createAdaptiveScore();
function syncScore(){
 const m=phase==='evy'?mission?.state:null;
 const wakeCue=phaseClock>=riseTime?'morning':phaseClock<riseTime-.30?'alarm':null;
 const cue=phase==='night'?nightScore():scoreCueForScene({phase,wakeCue,stage:m?.stage,retry:m?.retry,demoPhase:inContinuation()?continuation?.state?.phase:null,reveal:m?.stage==='writing'&&m.stageTime>=LETTER_BEATS.pov});
 score.set({cue,muted,paused:paused||paper.opened,dialogue:!caption.hidden});
}

const homeSeat={x:.02,z:1.47},homeApproach={x:-.64,z:1.51};
let lastMissionTap={a:-Infinity,b:-Infinity},seatOrigin=null,letterOrigin=null,letterInk=null,bridgePortal=null,topDownPending=null;
const battleHeld=new Map();
let runClock=0,cafeAtlas=null,checkpoint='room',defeated=false;
let night=null;
let mission=null,continuation=null,continuationDialogue='',continuationContext='',continuationPointer={a:null,b:null};
const inContinuation=()=>phase==='evy'&&mission?.state?.stage==='demo6';
const seenStreetImpacts=new WeakMap();
// This protagonist starts this scene unarmed; other street scenes may have an equipped weapon.
const introVehicleFireEnabled=false;
const streetLoadout=Object.freeze({ready:false});
let brawlBuffered=null;
let streetReady=0,streetGesture=null,streetVoiceCue=0;

const minimal=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dirMap={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
let postAurora=false,afterScene=null,afterSolids=[],office=null,officeFocus=null,officeWorkDone=false,eveningHome=false,eveningLamp=null;
const officeStory=createOfficeProgress();
let officeReturn=0,alleyFight=null,alleyApproach=false,brawlEntry=null,brawlBeat=0,officeSitting=false;
const fighting=()=>phase==='cafe'||phase==='brawl';
const streetMove=type=>heroObjectMotion[type]??streetTiming[type];
let B,engine,scene,camera,indoorBackdrop,room,town,driver,fleet,activeCar,insideAvatar,icon,shadow,interactionRing,streetRescue,aurora,auroraCliff,streetShots,symposia;
let voltaLocked=null,voltaLimits=null;
let cafeGesture=null,cafeFacing=1,cafeCameraHeld=false,cafePending=null,cafeChordUntil=0,cafeCliffBeat=0,cafeSpeechUntil=0,cafeBackgroundSpeechUntil=0;
let apartmentInteractions=[],vehicleBeat=null,lastVehicleEvent=null;
const driverNpcs=[],driverPool=[],departures=[],doorCloses=[];
const dpad=$('dpad'),brake=$('actionB'),brakes=new Set(),gas=new Set(),spots=new Map(),vehInput=createVehicleInput();
let gasPulse=0,exitIntent=false,brakePulse=0;
const driveModeKey='twinverse.drive.mode';
let driveMode='direction';
try{if(localStorage.getItem(driveModeKey)==='classic')driveMode='classic';}catch{}
const classicDrive=()=>driveMode==='classic';
function toggleDriveMode(){
 driveMode=classicDrive()?'direction':'classic';
 try{localStorage.setItem(driveModeKey,driveMode);}catch{}
 clearInput();if(phase==='drive')paintDriveControls();
}
function paintDriveControls(stopped=Math.abs(driver?.speed??0)<=stopForExit){
 const legacy=classicDrive(),label=legacy?'Accelera':'Scendi';
 $('a-label').textContent=label;act.setAttribute('aria-label','Tasto A: '+label);
 act.setAttribute('aria-disabled',String(!legacy&&!stopped));
 act.querySelector('small').textContent=legacy?'SPAZIO':'E';
 $('b-label').textContent=introVehicleFireEnabled?'Spara':'Frena';
 brake.setAttribute('aria-label',introVehicleFireEnabled?'Tasto B: spara':'Tasto B: freno rapido');
 brake.setAttribute('aria-disabled','false');$('b-key').textContent='X';
 dpad.setAttribute('aria-label',legacy?'Sinistra e destra per sterzare. Giù per frenare. Su per scendere da fermo.':'Croce analogica: allontana il dito dal centro per accelerare, avvicinalo per rallentare.');
 keys.textContent=legacy?'A accelera · ← → sterza · ↑ scendi':introVehicleFireEnabled?'Croce guida · A scendi · B spara':'Croce guida · A scendi · B frena';
}
let phase='title',phaseClock=0,last=0,paused=false,muted=false,serial=0,modeTarget=null,briefUntil=0,captionUntil=0,cafeVisited=false,crossing=false,wakeSaid=false;
let pos={x:0,z:0},heading={x:0,z:1},modeInfo='',closeKind='';
const down=new Set();
const touch={id:null,x:0,y:0};
const aim={eye:null,target:null,fov:.75,ortho:false,width:14,snap:false};
let camSwitch=false, oldMode=null;
const wakePOVEnd=minimal?3.05:5.21;
const bedRevealHold=minimal?.42:.70;
const wakeDuration=(minimal?4.38:8.06)+bedRevealHold;
let wakePullStart=null;
const riseTime=wakePOVEnd+bedRevealHold;
// Original Demo 6 rise atlas cels, anchored to the mattress, bed edge and
// floor rather than placing an entire recovery animation at the floor spawn.
function bedWakePose(t){
 const elapsed=t-riseTime,bed={x:-3.37,z:1.49},edge={x:-2.60,z:1.49},clear={x:-1.98,z:1.39},land={x:-2.05,z:1.15};
 if(elapsed<0)return {cel:0,x:bed.x,z:bed.z,lift:.555,bed:true};
 // Slide toward the outer edge, sit, and push clear of the mattress FIRST.
 // The lower cel never descends while its sprite can intersect the bed.
 if(elapsed<.16){const f=ease(elapsed/.16);return {cel:0,x:lerp(bed.x,-2.98,f),z:bed.z,lift:.555,bed:true};}
 if(elapsed<.52){const f=ease((elapsed-.16)/.36),x=lerp(edge.x,clear.x,f);return {cel:1,x,z:lerp(edge.z,clear.z,f),lift:.555,bed:x<-2.60};}
 if(elapsed<.94){const f=ease((elapsed-.52)/.42);return {cel:2,x:lerp(clear.x,land.x,f),z:lerp(clear.z,land.z,f),lift:lerp(.555,.015,f),bed:false};}
 const f=ease((elapsed-.94)/.30),end=room?.spawn??{x:-2.08,z:.88};return {cel:-1,x:lerp(land.x,end.x,f),z:lerp(land.z,end.z,f),lift:0,bed:false};
}
let wasPausedForIndex=false,devRun=false,indexBootstrapping=false;
function setDevRun(value){
 devRun=Boolean(value);game.dataset.dev=String(devRun);
}
const storyIndex=createStoryIndex({document,storage:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},
 onSelect:jumpIndex,
 getCurrent:()=>phase==='night'?night?.state?.id:storyEntry(phase,{...storyContext(),stage:mission?.state?.stage,demo:inContinuation()?continuation?.state?.phase:null,reveal:phase==='evy'&&mission?.state?.stage==='writing'&&mission.state.stageTime>=LETTER_BEATS.pov}),
 onBack(){paused=wasPausedForIndex;clearInput();}
});
function openStoryIndex(){
 if(phase==='title'||!room||crossing||!$('modal').hidden)return;
 wasPausedForIndex=paused;paused=true;clearInput();voice.stop();sound.run(false);
 $('start').style.setProperty('--paper-height',$('game-window').clientHeight+'px');storyIndex.show(true);
}
function markIndex(id){if(!devRun&&!indexBootstrapping&&id)storyIndex.unlock(id);}
function storyContext(){return {home:eveningHome,aftermath:postAurora,returning:officeReturn};}
let wasPausedForPaper=false;
const paper=createConsolePaper({
 getDriveMode:()=>driveMode,toggleDriveMode,vehicleArmed:()=>introVehicleFireEnabled,
 getPhase:()=>phase==='night'?(night?.state?.mode==='flight'?'night-flight':'night-ground'):inContinuation()&&continuation?.state?.phase===4?'evy-demo6-duel':phase==='evy'?('evy-'+mission.state.stage):phase,getALabel:()=>$('a-label').textContent,snapshot:saveCheckpoint,restore:data=>{if(storyIndex.inGame)storyIndex.close();setDevRun(false);restoreCheckpoint(data);},canWrite:()=>!devRun,onIndex:openStoryIndex,
 onOpen(){voice.stop();
  if(storyIndex.inGame){storyIndex.close();return false;}
  if(phase==='title'||!room||crossing||!$('modal').hidden)return false;
  $('console-paper').style.setProperty('--paper-height',$('game-window').clientHeight+'px');
  wasPausedForPaper=paused;paused=true;clearInput();sound.run(false);
  return true;
 },
 onClose(){paused=wasPausedForPaper;clearInput();}
});
function saveCheckpoint(){
 const meal=phase==='cafe'?aurora.state().phase:null;
 return {cityMap:'fonteviva-osm-r132',parkingLayout:'r134',carName:activeCar?.name??activeCar?.mesh?.name,nightStage:phase==='night'?night?.state?.id:null,demo6Phase:inContinuation()?continuation.state?.phase??1:null,phase:phase==='evy'?'room':phase==='brawl'?'street':phase,evyHealth:phase==='evy'?Math.max(1,mission.state.p.hp*100/(mission.state.p.max||100)):null,evyLives:phase==='evy'?Math.max(1,mission.state.p.lives):null,evyFragment:phase==='evy'?mission.state.fragmentTaken:null,evyEscaped:phase==='evy'?['lair','reprise','demo6','safe'].includes(mission.state.stage):null,evyLoot:phase==='evy'&&mission.state.stage==='escape'?{...mission.state.bunker.loot}:null,returnedHome:eveningHome,evyCheckpoint:phase==='evy'?(mission.state.stage==='retry'?mission.state.retry:mission.state.stage):null,pos:phase==='brawl'?{...(brawlEntry??goHomePoint)}:{...pos},heading:{...heading},health:meal==='eating'?100:vitals.state.health,lives:vitals.state.lives,
  visited:cafeVisited,afterAurora:postAurora,officeReturn,alleyBodies:officeReturn===2?alleyFight.logic.actors.map(x=>({x:x.pos.x,z:x.pos.z})):null,streetCombat:streetRescue.saveCombat?.(),officeProgress:phase==='office'?officeStory.state(phaseClock):null,cafeProgress:meal==='eating'?'served':meal,carIndex:fleet.entries.indexOf(activeCar),
  cars:fleet.entries.map(e=>{
   const d=fleet.get(e);
   return {name:e.name??e.mesh.name,x:d.x,z:d.z,yaw:d.yaw,condition:d.condition,surface:d.surface??null,claimed:!!e.claimed,occupied:!!e.occupied};
  })};
}
function restoreCheckpoint(data){
 if(!room||!town)return;
 const oldPocket=p=>p&&p.x>=-32&&p.x<=32&&p.z>=-29&&p.z<=29;
 const oldMap=data.cityMap!=='fonteviva-osm-r132';
 if(oldMap&&['street','drive'].includes(data.phase)&&oldPocket(data.pos))data={...data,pos:{...(data.officeReturn===2?goHomePoint:data.officeReturn===1?workDoor.exit:data.afterAurora?afterAuroraSpawn:data.visited?town.destination:town.spawn)}};
 if(oldMap&&data.streetCombat){const clean=list=>Array.isArray(list)?list.map(q=>oldPocket(q.pos)?{...q,pos:null}:q):list;data={...data,streetCombat:{...data.streetCombat,quiet:clean(data.streetCombat.quiet),aftermath:clean(data.streetCombat.aftermath)}};}
 ++serial;paused=false;defeated=false;crossing=false;runClock=0;cafeCliffBeat=0;clearInput();
 walking=false;cafeVisited=!!data.visited;postAurora=!!data.afterAurora&&['street','drive','office'].includes(data.phase);officeFocus=null;officeWorkDone=false;officeReturn=[1,2].includes(data.officeReturn)?data.officeReturn:0;brawlBeat=0;alleyApproach=false;brawlEntry=null;alleyFight?.reset();officeSitting=false;eveningHome=false;eveningLamp?.setEnabled(false);wakeSaid=true;streetReady=0;streetGesture=null;streetVoiceCue=0;cafeSpeechUntil=0;cafeBackgroundSpeechUntil=0;
 game.classList.remove('unrest','blurry','office-evening','evening-home','office-reading');lids.classList.remove('on');fade.classList.remove('on');$('modal').hidden=true;
 resetFleet();auroraCliff.reset();afterScene.set(postAurora);if(postAurora){game.classList.add('unrest');auroraCliff.start();auroraCliff.update(3.65);}vitals.restore(data.health,data.lives);display.paint(vitals.state);
 if(Array.isArray(data.cars))for(const [i,e] of fleet.entries.entries()){
  const info=data.cars.find(q=>q?.name&&(q.name===(e.name??e.mesh.name)))??(oldMap?data.cars[i]:null),d=fleet.get(e);
  if(!info||oldMap&&oldPocket(info)||e===town.ambulance||!Number.isFinite(info.x)||!Number.isFinite(info.z)||!Number.isFinite(info.yaw)||!Number.isFinite(info.condition))continue;
  if(e.parkingSlot&&data.parkingLayout!=='r134'&&e.name!==data.carName){d.restoreCondition(info.condition);continue;}
  if(e.traffic&&!info.claimed){d.restoreCondition(info.condition);continue;}
  if(!footprintInside(vehicleFootprint(info,d.hull),town.bounds)||data.parkingLayout!=='r134'&&e.name===data.carName&&town.fontePrivate?.(info)||(!info.surface||!(town.elevationOf?.(info)>.42))&&[...town.nearSolids(vehicleFootprint(info,d.hull)),...town.nearProps(vehicleFootprint(info,d.hull))].some(q=>footprintContact(vehicleFootprint(info,d.hull),obstacleFootprint(q))))continue;
  e.claimed=e.traffic&&info.claimed===true;e.occupied=info.occupied===true;
  d.x=info.x;d.z=info.z;d.yaw=info.yaw;d.surface=info.surface??null;town.commitElevation?.(d,vehicleFootprint(d,d.hull));d.restoreCondition(info.condition);
 }
 activeCar=(data.carName?fleet.entries.find(e=>(e.name??e.mesh.name)===data.carName):null)??(oldMap?town.ownCar:fleet.entries[data.carIndex])??town.ownCar;driver=fleet.get(activeCar);carPose();
 const home=data.phase==='room',atCafe=data.phase==='cafe',atOffice=data.phase==='office',outdoors=!home&&!atCafe&&!atOffice;
 room.root.setEnabled(home);room.ceiling?.(false);room.setDoor?.(false);
 town.root.setEnabled(outdoors);aurora.root.setEnabled(atCafe);if(atOffice)office.root.setEnabled(true);else office.hide();$('office-flash').setAttribute('hidden','');officeStory.reset(atOffice?data.officeProgress:null);insideAvatar.plane.setEnabled(!outdoors);shadow.setEnabled(!outdoors);icon.setEnabled(data.phase==='street');
 cafeCameraHeld=false;cafeGesture=null;cafeFacing=data.heading.x<0?-1:1;
 if(atCafe)aurora.restoreProgress(data.cafeProgress);
 if(outdoors){if(postAurora)streetRescue.setAftermath(true);else streetRescue.start();}
 streetRescue.restoreCombat?.(data.streetCombat);
 if(outdoors&&officeReturn===2&&Array.isArray(data.alleyBodies)){for(const [i,a] of alleyFight.logic.actors.entries()){a.hp=0;a.pose='down';const q=data.alleyBodies?.[i];if(Number.isFinite(q?.x)&&Number.isFinite(q?.z)&&q.x>=alley.minX&&q.x<=alley.maxX&&q.z>=alley.minZ&&q.z<=alley.maxZ)a.pos={x:q.x,z:q.z};}alleyFight.overhead();streetRescue.admitAlley(alleyFight.logic.actors,alleyFight.prone);}
 if(data.phase==='drive')checkpoint='street';
 heading={...data.heading};const {x,z}=data.pos;
 pos=home?(canStand(x,z,room)?{x,z}:{...room.spawn}):
     atCafe?(aurora.canStand(x,z)?{x,z}:{...aurora.spawn}):atOffice?(canStand(x,z,office)?{x,z}:{...office.spawn}):
     (canStand(x,z,town,data.pos)&&(data.parkingLayout==='r134'||!town.fontePrivate?.({x,z})))?{x,z,surface:data.pos.surface??null}:{...(postAurora?afterAuroraSpawn:town.spawn)};
 if(data.phase==='room'&&officeReturn===2&&['writing','fight','boarding','launch','flight','arrive','port','office','deal','escape','warp','lair','reprise','demo6','safe'].includes(data.evyCheckpoint)){
  beginEvyScene(data.evyCheckpoint==='safe'?(data.evyEscaped?'lair':'arrive'):data.evyCheckpoint==='demo6'?'demo6':['deal','warp'].includes(data.evyCheckpoint)?(data.evyCheckpoint==='deal'?'office':'escape'):data.evyCheckpoint,false,{demo6Phase:data.demo6Phase});const s=mission.state;
  if(Number.isFinite(data.evyHealth))s.p.hp=Math.round(clamp(data.evyHealth,1,100)*(s.p.max||100)/100);
  if(Number.isFinite(data.evyLives))s.p.lives=clamp(Math.round(data.evyLives),1,3);
  if(data.evyCheckpoint==='boarding')s.fragmentTaken=!!data.evyFragment;
  if(s.stage==='escape'&&data.evyLoot){for(const k of ['fragment','knob'])s.bunker.loot[k]=data.evyLoot[k]===true;s.fragmentTaken=s.bunker.loot.fragment;s.knobTaken=s.bunker.loot.knob;}
  if(data.evyCheckpoint==='warp'){s.bunker.loot={fragment:true,knob:true};s.fragmentTaken=s.knobTaken=true;}
  return;
 }
 if(nightById(data.nightStage)){beginNight(data.nightStage);return;}
 if(home&&officeReturn===2){eveningHome=true;eveningLamp?.setEnabled(true);}
 if(outdoors)prepareTownView(data.phase==='drive'?driver:pos);
 setPhase(data.phase);camSwitch=true;cameraAim(.1);wakeSound();
}


function setPhase(next){
 if(next!=='night'){night?.stop();$('chapter-ending').hidden=true;}
 if(next!=='brawl'){voltaLocked=null;voltaLimits=null;}
 if(next!=='evy'){continuation?.leave();$('continuation-opponent').hidden=true;$('continuation-status').hidden=true;$('restart').textContent='Rigioca l’introduzione';}
 if(next!=='night')for(const attr of ['data-night-caption-lane','data-night-flight','data-ludubo-dialogue','data-lair-dialogue','data-chapter-finale'])$('game-window').removeAttribute(attr);
 voice.stop();bridgePortal?.hide();
 if(next!=='evy')room?.setChairFall?.(0);
 if(insideAvatar?.plane){insideAvatar.plane.rotation.z=0;insideAvatar.plane.scaling.y=1;}
 enemyLife.hide();
 brawlBuffered=null;
 brawlBuffered=null;
 if(next!=='evy'){const layer=$('evy-mission');if(layer)layer.hidden=true;game.removeAttribute('data-mission');display.player(playerSpeaker);display.paint(vitals.state);}
 phase=next;phaseClock=0;modeTarget=null;briefUntil=0;clearInput();document.body.dataset.introState=next;document.body.dataset.afterAurora=String(postAurora);if(scene)scene.clipPlane=next==='brawl'?new B.Plane(0,0,-1,alley.minZ-.25):null;
 town?.setForegroundHidden(next==='brawl');afterScene?.setForegroundHidden(next==='brawl');
 for(const e of fleet?.entries??[]){
  const side=next==='brawl',p=side?vehiclePosition(e):null;
  e.setSideView(side,side&&isForegroundCar(p));
 }streetRescue?.setStreetView?.(next!=='brawl');for(const n of driverNpcs)n.sprite.mesh.visibility=next==='brawl'?0:1;
 if(next==='title'){
  $('start').style.setProperty('--paper-height',$('game-window').clientHeight+'px');storyIndex.show();
 }else if(!storyIndex.inGame)storyIndex.hide();
 if(next!=='evy')markIndex(storyEntry(next,storyContext()));
 $('finish').hidden=next!=='complete';
 if(next==='complete'){const done=$('finish');done.querySelector('h2').textContent=officeWorkDone?'Di nuovo a casa.':'Non era una mattina come le altre.';done.querySelector('p').textContent=officeWorkDone?'Il rientro è improvviso. La porta si chiude alle sue spalle.':'La scena successiva comincia qui.';}$('defeat').hidden=next!=='defeat';
 hud.hidden=next==='title'||next==='complete';
 display.show(!hud.hidden);display.hideGo();
 if(next!=='street'){streetGesture=null;streetVoiceCue=0;}
 if(next==='room'||next==='street'||next==='cafe'||next==='office')checkpoint=next;
 $('cafe-goal').hidden=next!=='cafe';$('brawl-goal').hidden=next!=='brawl';$('office-goal').hidden=next!=='office';$('work-goal').hidden=!postAurora||!['street','drive'].includes(next);$('work-goal').lastElementChild.textContent=officeReturn===2?'Vai a casa':officeReturn===1?'Prosegui a piedi':'Raggiungi l’ufficio';
 const contextual=['room','inspect','street','drive','cafe','office','brawl'].includes(next);
 const label=next==='inspect'?'Chiudi':next==='drive'?'Accelera':next==='title'?'Inizia':next==='complete'?'Rigioca':(next==='street'||next==='brawl')?'Pugno':'Interagisci';
 $('a-label').textContent=label;
 act.setAttribute('aria-label','Tasto A: '+label);
 act.querySelector('small').textContent=next==='drive'?'SPAZIO':(next==='cafe'||next==='brawl')?'E':'E / SPAZIO';
 $('console-phase').textContent=next==='drive'?'GUIDA':next==='cafe'?'CAFFÈ AURORA':next==='brawl'?'VIA DELLA COSTITUZIONE':next==='office'?'UFFICIO':next==='returning'?'RIENTRO':next==='unrest'?'IL MONDO GRIGIO':next==='wake'?'IL RISVEGLIO':next==='title'||next==='complete'?'TWINVERSE':'ESPLORAZIONE';
 $('b-label').textContent=next==='drive'?(introVehicleFireEnabled?'Spara':'Inattivo'):(next==='cafe'||next==='brawl')?'Calcio':next==='street'?'Provoca':next==='inspect'?'Chiudi':'Pausa';
 $('b-key').textContent=next==='drive'&&!introVehicleFireEnabled?'—':['drive','cafe','street','brawl'].includes(next)?'X':'P / ESC';
 brake.setAttribute('aria-label','Tasto B: '+$('b-label').textContent.toLowerCase());
 brake.setAttribute('aria-disabled',String(!contextual||(next==='drive'&&!introVehicleFireEnabled)));
 act.setAttribute('aria-disabled',String(next==='wake'||next==='unrest'||next==='returning'||(next==='title'&&btn.disabled)));
 dpad.setAttribute('aria-disabled',String(!['room','street','drive','cafe','office','brawl'].includes(next)));
 dpad.setAttribute('aria-label',next==='drive'?'Freccia sinistra e destra per sterzare. Giù per frenare. Su per scendere da fermo.':'Croce direzionale analogica. Tocca e trascina per muoverti. Su PC usa le frecce o WASD.');
 controls.hidden=false;
 mini.hidden=next!=='street'&&next!=='drive';
 letterPrompt.hidden=true;hint.hidden=true;caption.hidden=true;captionUntil=0;
 chapter.textContent=next==='room'||next==='inspect'?'01 / CASA DI IGNAZIO':next==='street'?(officeReturn?'06 / VERSO CASA':postAurora?'04 / DOPO L’AURORA':'02 / IL QUARTIERE'):next==='drive'?(postAurora?'04 / VERSO L’UFFICIO':'02 / VERSO IL LAVORO'):next==='cafe'?'03 / AURORA':next==='brawl'?'06 / VIA DELLA COSTITUZIONE':next==='office'?'05 / UFFICIO':next==='returning'?'06 / RIENTRO':next==='unrest'?'04 / IL BOATO':'INTRO / BETA';
 keys.textContent=next==='drive'?'← → sterza · ↓ frena · ↑ scendi':(next==='cafe'||next==='brawl')?'E: A · X: B · E + X o G: presa':next==='street'?'E: azione · X: provoca · A+B: sgambetto':next==='wake'||next==='unrest'||next==='returning'?'':'Frecce / WASD · E o Spazio interagisce';
 if(next==='drive')paintDriveControls();
}
function say(text,seconds=3.0,speaker=narratorSpeaker){
 if(text.startsWith('Ignazio: ')){speaker=playerSpeaker;text=text.slice('Ignazio: '.length)}
 if(!speaker)speaker=narratorSpeaker;
 paper.append(speaker.name??'Narratore',text);
 display.say(text,speaker,cafeAtlas);captionUntil=phaseClock+seconds;
 if(!muted)voice.speak(speaker,text);
}
function help(text,seconds=2.6){
 display.say(text,gameInfo,cafeAtlas);captionUntil=phaseClock+seconds;
}
function recoverAtCheckpoint(fresh){
 if(fresh)vitals.retry(runClock);
 defeated=false;
 if(checkpoint==='cafe'){
  if(fresh)aurora.reset();
  pos={...aurora.spawn};heading={x:1,z:0};cafeFacing=1;cafeCameraHeld=false;cafeGesture=null;setPhase('cafe');insideAvatar.plane.setEnabled(true);
 }else if(checkpoint==='office'){
  pos={...office.spawn};heading={x:.3,z:.95};officeFocus=null;setPhase('office');insideAvatar.plane.setEnabled(true);
 }else if(checkpoint==='street'){
  driver.stop();
  pos=officeReturn?{...(brawlEntry??(officeReturn===2?goHomePoint:workDoor.exit))}:{...(postAurora?afterAuroraSpawn:town.spawn)};
  if(officeReturn===1){alleyFight.reset();alleyApproach=false;}insideAvatar.plane.setEnabled(false);shadow.setEnabled(false);
  heading={x:officeReturn?1:0,z:officeReturn?0:1};setPhase('street');icon.setEnabled(true);
 }else{
  pos={...room.spawn};setPhase('room');insideAvatar.plane.setEnabled(true);
 }
 crossing=false;walking=false;camSwitch=true;display.paint(vitals.state);
 help(fresh?'Riparti dal checkpoint.':'Una vita in meno. Riparti da qui.',1.8);
}
function hurt(points){
 const outcome=vitals.hit(points,runClock);if(!outcome)return false;
 display.paint(vitals.state);
 if(outcome==='gameover'){
  defeated=true;driver?.stop();crossing=false;setPhase('defeat');$('retry-checkpoint').focus({preventScroll:true});
 }else if(outcome==='life')recoverAtCheckpoint(false);
 return outcome;
}
function guideDirection(){
 if(crossing||paused||!$('modal').hidden){display.hideGo();return;}
 if(phase==='cafe'){
  const c=aurora.state().phase;
  if(['eating','done'].includes(c)||['order','collect','wait','exit'].includes(modeTarget?.kind)){display.hideGo();return}
  display.go(c==='served'?-1:1,0);return;
 }
 if(phase==='office'){
  const t=officeStory.state().target;if(!t||modeTarget?.interaction){display.hideGo();return;}
  display.go(t.x-pos.x,pos.z-t.z);return;
 }
 if(!['room','street','drive'].includes(phase)){display.hideGo();return;}
 const from=phase==='drive'?driver:pos;
 if(phase==='room'&&eveningHome&&modeTarget?.kind==='sit-write'){display.hideGo();return;}
 let to=phase==='room'?(eveningHome?guideHomeChair():room.door):phase==='street'&&officeReturn===2?goHomePoint:phase==='street'&&officeReturn===1?homeboundGuide(from):phase==='drive'?parkTarget():postAurora?approachGuide(from):cafeVisited?town.destination:fleet.get(town.ownCar);
 if(postAurora&&!officeReturn&&distance(from,phase==='drive'?parkTarget():workDoor)<(phase==='drive'?4:1.75)){display.hideGo();return;}
 if(phase==='street'&&(!to||to.immobilized))to=town.destination;
 if(phase==='drive'&&distance(from,parkTarget())>4.5){display.turn(navigationTurn(navigationRoute(from,parkTarget(),postAurora?'office':'aurora'),driver.yaw));return;}
 if(!to||distance(from,to)<(postAurora?.28:phase==='drive'?4:1.55)){display.hideGo();return;}
 const project=p=>B.Vector3.TransformCoordinates(new B.Vector3(p.x,.08,p.z),scene.getTransformMatrix());
 const a=project(from),dx=to.x-from.x,dz=to.z-from.z,n=Math.hypot(dx,dz)||1,b=project({x:from.x+dx/n,z:from.z+dz/n});
 display.go((b.x-a.x)*canvas.clientWidth/Math.max(1,canvas.clientHeight),a.y-b.y);
}
const gameInfo={...narratorSpeaker,id:'game-hint',name:'Indicazione'};
function prompt(text,title=''){
 const words=$('hint-words'),name=$('hint-title');
 if(words.textContent!==text)words.textContent=text;
 if(name.textContent!==title)name.textContent=title;
 name.hidden=!title;hint.hidden=!text||!$('modal').hidden;
}
const vehicleName=entry=>entry.owned?'Auto di Ignazio':(entry.name??entry.mesh?.name??'Auto');
function flashHint(text){modeInfo=text;briefUntil=phaseClock+2.25;prompt(text)}
function paintCross(){
 dpad.style.setProperty('--tilt-x',touch.x+'px');
 dpad.style.setProperty('--tilt-y',-touch.y+'px');
 dpad.dataset.active=(touch.x>.16?' right':touch.x<-.16?' left':'')+(touch.y>.16?' top':touch.y<-.16?' bottom':'');
}
function releaseCross(){
 const id=touch.id;touch.id=null;touch.x=touch.y=0;paintCross();
 if(typeof id==='number')try{if(dpad.hasPointerCapture(id))dpad.releasePointerCapture(id)}catch{}
}
function clearInput(){night?.clear();continuation?.clear();continuationPointer={a:null,b:null};cancelCafeInput();if(topDownPending){clearTimeout(topDownPending.timer);topDownPending=null;}battleHeld.clear();down.clear();releaseCross();brakes.clear();gas.clear();gasPulse=0;brakePulse=0;exitIntent=false;vehInput.reset();act.classList.remove('held');brake.classList.remove('held')}
function axes(){
 const a=n=>down.has(n);
 return {x:clamp(+a('right')-+a('left')+touch.x,-1,1),y:clamp(+a('up')-+a('down')+touch.y,-1,1)};
}
function wakeSound(){
 if(muted)return;
 sound.open();
 score.unlock(sound.c);
 if(sound.c?.state==='suspended')sound.c.resume().catch(()=>{});
}
function startGame(test=false){
 if(!room||paper.opened)return;
 if(storyIndex.inGame)storyIndex.close();setDevRun(test===true);postAurora=false;afterScene?.set(false);office?.hide();$('office-flash').setAttribute('hidden','');officeStory.reset();officeWorkDone=false;officeReturn=0;officeSitting=false;brawlEntry=null;alleyApproach=false;alleyFight?.reset();eveningHome=false;eveningLamp?.setEnabled(false);officeFocus=null;game.classList.remove('office-evening','evening-home','office-reading');paper.resetLog();streetReady=0;streetGesture=null;streetVoiceCue=0;vitals.reset();display.paint(vitals.state);runClock=0;defeated=false;checkpoint='room';serial++;paused=false;crossing=false;cafeVisited=false;wakeSaid=false;closeKind='';cafeGesture=null;cafeCliffBeat=0;cafeSpeechUntil=0;cafeBackgroundSpeechUntil=0;aurora?.root.setEnabled(false);auroraCliff?.reset();game.classList.remove('unrest');$('modal').hidden=true;
 wakeSound();room.root.setEnabled(true);town.root.setEnabled(false);room.setDoor?.(false);
 room.ceiling?.(true);insideAvatar.plane.setEnabled(false);icon.setEnabled(false);shadow.setEnabled(false);
 pos={x:-3.37,z:1.49};heading={x:1,z:0};resetFleet();
 fade.classList.remove('on');setPhase('wake');lids.classList.add('on');lids.style.setProperty('--aperture','0%');
 wakePullStart=null;camSwitch=true;
}
function togglePause(){
 if(['title','complete','wake','inspect','unrest','returning','defeat'].includes(phase)||crossing)return;
 paper.toggle('start');
}
function toggleMute(){muted=!muted;$('sound').textContent=muted?'Audio: no':'Audio: sì';$('sound').setAttribute('aria-pressed',String(muted));if(!muted){wakeSound();if(inContinuation())continuation?.wake();}else{sound.run(false);voice.stop();}}
const sound={
 c:null,g:null,o:null,
 open(){
  if(!this.c){try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.c=new C();
    this.o=this.c.createOscillator();this.g=this.c.createGain();const f=this.c.createBiquadFilter();f.type='lowpass';f.frequency.value=350;
    this.o.type='triangle';this.o.frequency.value=42;this.g.gain.value=0;this.o.connect(f);f.connect(this.g);this.g.connect(this.c.destination);this.o.start();
  }catch{}}
 },
 run(active,speed=0){
  if(!this.c||!this.g)return;const t=this.c.currentTime;
  this.o.frequency.setTargetAtTime(38+Math.abs(speed)*10,t,.21);
  this.g.gain.setTargetAtTime(active&&!muted?.031+Math.abs(speed)*.004:0,t,.11);
 }
};
function syncRenderDensity(){
 if(!engine)return;
 const cssPixels=Math.max(1,canvas.clientWidth*canvas.clientHeight);
 const wanted=Math.max(1,Math.min(window.devicePixelRatio||1,2.4,Math.sqrt(2350000/cssPixels)));
 const scale=1/wanted;
 if(Math.abs(engine.getHardwareScalingLevel()-scale)>.008)engine.setHardwareScalingLevel(scale);
 else engine.resize();
}
let booting=false;const bootProgress=(key,weight=0)=>window.dispatchEvent(new CustomEvent('twinverse-boot-progress',{detail:{key,weight}}));
function loadImage(url){return new Promise((ok,no)=>{const a=new Image();const done=()=>{if(booting)bootProgress('image:'+url,1.8)};a.onload=()=>{done();ok(a)};a.onerror=e=>{done();no(e)};a.src=new URL(url,location.href);})}
async function loadAuroraAtlas(){
 const base=await loadImage('./aurora-atlas.webp?v=r24');
 if(!validateAuroraAtlas(base))throw Error('Atlante Aurora non valido');
 const [moves,poses,walk]=await Promise.all([
  loadImage('./aurora-moves.webp?v=r24').catch(()=>null),
  loadImage('./aurora-poses.webp?v=r25').catch(()=>null),
  loadImage('./aurora-walk-depth.webp?v=r26').catch(()=>null)
 ]);
 return {idle:base,moves,poses:validateAuroraPoses(poses)?poses:null,walk};
}
async function run(){
 booting=true;bootProgress('module-graph');
 const zenithReady=preloadZenith().then(v=>{bootProgress('zenith',6);return v;});
 const streetArt=Promise.all([
  Promise.all(['tubo','asse'].map(id=>loadImage('./via-volta-r77-'+id+'.webp'))),
  Promise.all(['tubo','asse'].map(id=>loadImage('./via-volta-r77-'+id+'-kit.webp'))),
  loadImage('./via-volta-r77-alto.webp'),loadImage('./via-volta-r77-alto-armi.webp')
 ]).then(([body,kits,overhead,overheadGear])=>{
  if(!body.every(validateViaVoltaSprite)||!kits.every(validateViaVoltaKit)||!validateVoltaOverhead(overhead)||!validateVoltaOverhead(overheadGear))throw Error('Atlanti di Via Nikola Tesla non validi');
  return {body,kits,overhead,overheadGear};
 });
 const cafeArt=loadAuroraAtlas().catch(e=>{console.warn('Tavola Aurora non disponibile',e);return null;});
 const textures=Promise.all([loadImage('../demo-6/assets/ignazio-arcade-r1-idle.webp?v=r13'),loadImage('../demo-6/assets/ignazio-arcade-r1-walk.webp?v=r13'),loadImage('../demo-6/assets/ignazio-arcade-r1-action.webp?v=r13'),loadImage('../demo-6/assets/evy-arcade-r1-actions.webp?v=r42')]);B=await loadEngine();bootProgress('engine',16);
 engine=new B.Engine(canvas,true,{stencil:true,preserveDrawingBuffer:false,premultipliedAlpha:false});
 syncRenderDensity();
 scene=new B.Scene(engine);scene.clearColor=new B.Color4(.14,.143,.135,1);scene.ambientColor=new B.Color3(.43,.42,.38);
 camera=new B.FreeCamera('Camera di regia',new B.Vector3(0,8,-9),scene);camera.minZ=.04;camera.maxZ=136;camera.fov=.72;camera.inputs.clear();indoorBackdrop=createIndoorBackdrop(B,scene,camera,canvas);
 const hemi=new B.HemisphericLight('Mattino',new B.Vector3(.2,.94,-.3),scene);hemi.intensity=.85;hemi.groundColor=new B.Color3(.47,.44,.41);
 const direct=new B.DirectionalLight('Luce di finestra',new B.Vector3(-.6,-1,.3),scene);direct.intensity=.49;direct.diffuse=new B.Color3(.93,.93,.91);
 room=createApartment(B,scene);
 eveningLamp=new B.PointLight('Luce calda del rientro',new B.Vector3(room.letter.x-.30,1.58,room.letter.z),scene);
 eveningLamp.diffuse=B.Color3.FromHexString('#f0b666');eveningLamp.range=3.7;eveningLamp.intensity=1.16;eveningLamp.setEnabled(false);
 town=createNeighborhood(B,scene);town.root.setEnabled(false);room.ceiling?.(false);bootProgress('room-and-town',12);
 const [idle,walk,action,grapple]=await textures;insideAvatar=createCharacter(idle,walk,action,grapple);
 cafeAtlas=await cafeArt;aurora=createAurora(B,scene,{atlas:cafeAtlas});office=createOffice(B,scene,cafeAtlas);alleyFight=createAlleyEncounter(B,scene,town,await streetArt);bootProgress('characters-and-interiors',7);
 auroraCliff=createAuroraCliff(B,scene,town,{minimal});afterScene=createAfterAurora(B,scene,town,{minimal});
 afterSolids=streetDamage.map(q=>({id:q.id,kind:q.kind,shape:obstacleFootprint(q)}));insideAvatar.plane.setEnabled(false);shadow=createShadow();shadow.setEnabled(false);
 await zenithReady;
 icon=createOverhead();icon.setEnabled(false);
 apartmentInteractions=[
  {kind:'leave',label:'Porta',object:room.door,radius:1.65,ground:{x:room.door.x,z:room.door.z-.71}},
  {kind:'typewriter',label:'Lettera 22',object:room.letter,radius:1.53,ground:{x:room.letter.x-1.60,z:room.letter.z}}
 ];
 interactionRing=createInteractionRing();
 streetRescue=createPedestrianRescue(B,scene,town,{
  getVehicle:entry=>fleet.get(entry),
  canMoveAmbulance:canCar,
  routeShapes:(car,bounds)=>[
   ...fleet.entries.filter(e=>fleet.get(e)!==car).map(e=>vehicleFootprint(vehiclePosition(e),fleet.get(e).hull)),
   ...collisionWalls(town,bounds).map(h=>h.shape),
   ...(postAurora?afterSolids.map(h=>h.shape):[])
  ],
  walkable:p=>canStand(p.x,p.z,town)&&!localProps(town,p.x,p.z).some(o=>overlap(p.x,p.z,o,.10)),
  caption:say,carPose,onCounter:()=>{
   if(phase==='street'&&!crossing&&hurt(8)==='hit'){fxCafe('impact');say('Il passante contrattacca!',1.45);}
  },onStreetFeedback:(event)=>{
   if(event.kind!=='voice')fxCafe('impact');
   streetVoiceCue={at:runClock+.52,response:event.response};
  },obstacles:()=>fleet.entries
    .filter(e=>e!==town.ambulance&&(!e.traffic||e.claimed))
    .map(e=>carBox(vehiclePosition(e))).concat(postAurora?afterSolids.map(q=>q.shape):[])
 });

 streetShots=createStreetShots(B,scene,town.root,shotContact);symposia=createFonteSymposia(B,scene,town,{walkable:p=>canStand(p.x,p.z,town),caption:say});bootProgress('rescue-and-interactions',5);
 resetFleet();pos={...room.spawn};
 setPhase('title');setTitleCamera();captureSafe();
 window.addEventListener('resize',()=>{syncRenderDensity();cameraAim(1/60)});
 let hallCaptionVisible=false,nightCaptionKey='',streetBarkKey=null,lairCaptionKey=null;
 const expertSpeaker={id:'esperto',name:'Esperto',portrait:'./ritratto-esperto-r102.webp'};
 const nightWindow=$('game-window'), finaleCard=chapterFinale(nightWindow);
 const corridorSpeakers={
  Evy:evySpeaker,
  'Sconosciuto 1':{id:'hall-cat',name:'Sconosciuto 1',portrait:'./hall-cat-portrait-r81.webp'},
  'Sconosciuto 2':{id:'hall-slime',name:'Sconosciuto 2',portrait:'./hall-slime-portrait-r81.webp'}
 };
 night=createNightRoute({nativeLair:attachOriginalLair({B,engine,canvas}),screen:$('night-view'),frame:$('diegetic-frame'),isPaused:()=>paused||paper.opened||document.hidden,axes,reduced:minimal,
  onStage(entry){hallCaptionVisible=false;nightCaptionKey='';streetBarkKey=null;lairCaptionKey=null;caption.hidden=true;captionUntil=0;
   finaleCard.reset();nightWindow.removeAttribute('data-night-caption-lane');nightWindow.removeAttribute('data-ludubo-dialogue');nightWindow.removeAttribute('data-lair-dialogue');
   nightWindow.toggleAttribute('data-night-flight',entry.mode==='flight');
   paintNightControls(entry);markIndex(entry.id);
  },
  onEnd(){display.hideGo();},
  onEvent(type,payload){if(type==='street-player-hit'){
   const outcome=vitals.hit(payload.points,runClock);display.paint(vitals.state);
   if(outcome==='gameover')queueMicrotask(()=>{if(phase==='night'){
    nightDefeat='night-ludubo';defeated=true;setPhase('defeat');$('retry-checkpoint').focus({preventScroll:true});
   }});
  }else if(type==='ignition')nightIgnition();else if(type.startsWith('fonembalo-note-'))nightFonembalo(Number(type.slice('fonembalo-note-'.length)));else if(['portal','roar','heavy','defeat'].includes(type))fxCafe('rumble');else if(['alarm','telegraph'].includes(type))fxCafe('phone');else if(type==='hatch-unlatch')fxCafe('phone');else if(type==='hatch-open')fxCafe('impact');else if(type==='hatch-lock')fxCafe('rumble');else if(type==='shot')fxCafe('shot');else if(type==='pickup')fxCafe('cassa');else if(['impact','hit','part'].includes(type))fxCafe('impact');},
  onInputMode(entry,stage,beat){
   const launchLane=entry.kind==='outbound'&&['hangar-entry','hangar','board','cockpit','launch'].includes(stage);
   nightWindow.toggleAttribute('data-night-caption-lane',launchLane);
   if(entry.mode==='flight'||launchLane||entry.kind==='home'){
    const q=entry.kind==='home'&&beat?.landing?.touchdown?{speaker:'Evy',line:'Siamo a casa.'}:beat?.dialogue;
    const key=q?q.speaker+'|'+q.line:'';
    if(key!==nightCaptionKey){
     nightCaptionKey=key;
     if(q){
      const actor=q.speaker==='Ignazio'?playerSpeaker:q.speaker==='Evy'?evySpeaker:q.speaker==='L’Esperto'?expertSpeaker:narratorSpeaker;
      if(entry.mode==='flight'){
       display.say(q.line,actor,cafeAtlas);captionUntil=Infinity;
       $('caption-name').textContent=q.speaker;
      }else say(q.line,Infinity,actor);
     }else{caption.hidden=true;captionUntil=0;}
    }
   }
   if(entry.mode==='flight'){display.paint({health:beat.health,lives:beat.lives});if(entry.kind==='expert')display.show(!(stage==='warp'&&beat.time>=3.43));return;}
   if(entry.kind==='ludubo'){
    const speech=beat?.dialogue,bark=stage==='town'&&!speech?beat?.streetTalk:null;
    const approach=stage==='approach'?(beat.shop?.canTalk?'Premi A per parlare con Evy.':'Raggiungi Evy al banco.'):null;
    const key=speech?'line:'+speech.speaker+'|'+speech.line:bark?'street:'+bark.key:approach;
    nightWindow.toggleAttribute('data-ludubo-dialogue',Boolean(speech||bark||approach));
    if(key!==streetBarkKey){
     streetBarkKey=key;
     if(speech){
      const actor=speech.speaker==='Esperto'?expertSpeaker:speech.speaker==='Evy'?evySpeaker:playerSpeaker;
      display.say(speech.line,actor,cafeAtlas);captionUntil=Infinity;
      if(!muted)voice.speak(actor,speech.line);
     }else if(bark){
      display.say(bark.text??'',bark.actor,cafeAtlas);captionUntil=Infinity;
      if(bark.glyphs)showStreetGlyphs($('caption-words'),bark.glyphs);
      else if(!muted)voice.speak(bark.actor,bark.text);
     }else if(approach){
      display.say(approach,gameInfo,cafeAtlas);captionUntil=Infinity;
     }else{caption.hidden=true;captionUntil=0;}
    }
   }
   if(entry.kind==='portal'){
    const finale=stage==='pull'&&beat.age>=ENDING_START;
    if(finale)finaleCard.start(beat.room?.doorSeam);
    const guide=beat?.knobGuide,speech=beat?.dialogue;
    const key=guide?(guide.near?'pomello:near':'pomello:far'):speech?speech.speaker+'|'+speech.line:null;
    nightWindow.toggleAttribute('data-lair-dialogue',Boolean(speech||guide));
    if(key!==lairCaptionKey){
     lairCaptionKey=key;
     if(guide){
      display.say(guide.near?'Premi A per raccogliere il Pomello.':'Raccogli il Pomello sul pavimento.',gameInfo,cafeAtlas);
      captionUntil=Infinity;
     }else if(speech){display.say(speech.line,speech.speaker==='Evy'?evySpeaker:playerSpeaker,cafeAtlas);captionUntil=Infinity;}
     else{caption.hidden=true;captionUntil=0;}
    }
    const label=stage==='room'||stage==='after-knob'?'Continua':stage==='knob'?'Raccogli':'Interagisci';
    if($('a-label').textContent!==label){$('a-label').textContent=label;act.setAttribute('aria-label','Tasto A: '+label);}
   }
   if(hallCaptionVisible&&!(beat?.hall?.hurry||beat?.hall?.xorgLine>=0)){hallCaptionVisible=false;caption.hidden=true;captionUntil=0;}
   if(entry.kind==='ludubo'){
    const city=stage==='town',story=city&&beat.backward&&beat.line<2,combat=city&&!story;
    const a=story?'Continua':combat?(beat.city?.near?'Interagisci':'Pugno'):'Interagisci', b=combat?'Calcio':'Inattivo';
    if($('a-label').textContent!==a){$('a-label').textContent=a;act.setAttribute('aria-label','Tasto A: '+a);}
    if($('b-label').textContent!==b){$('b-label').textContent=b;$('b-key').textContent=combat?'X':'—';brake.setAttribute('aria-label','Tasto B: '+b);}
    brake.setAttribute('aria-disabled',String(!combat));display.show(combat);
    if(combat)display.paint(vitals.state);
    keys.textContent=combat?'Croce · muoviti | A · azione | B · calcio | A+B · sgambetto':'Croce · muoviti | A · interagisci';
   }
   const locked=['landing','landing-city','board','cockpit','exit','departure','music','pull','hall-entry','hall-cross','hangar-entry','launch','lair-entry'].includes(stage);
   const actionOK=!locked&&(stage!=='hall'||beat.hall?.ready)&&(stage!=='hangar'||beat.canBoard)&&(stage!=='approach'||beat.shop?.canTalk)&&(stage!=='deal'||beat.shop?.canAdvance),moveOK=!locked&&['hall','hangar','town','approach','knob'].includes(stage);
   act.setAttribute('aria-disabled',String(!actionOK));dpad.setAttribute('aria-disabled',String(!moveOK));
   const go=beat?.hall?.go,knobGuide=beat?.knobGuide;
   if(knobGuide&&!knobGuide.near)display.go(knobGuide.dx,knobGuide.dy);
   else if(go)display.go(go.x,go.y);
   else if(stage==='hangar'&&!beat.canBoard)display.go(beat.x<112?1:-1,0);
   else display.hideGo();
  },
  onDialogue(speaker,text){
   if(!text||!speaker)return;
   if(Object.hasOwn(corridorSpeakers,speaker)&&night?.state?.kind==='outbound'&&night.state.beat.stage==='hall'){
    hallCaptionVisible=true;
    say(text,Infinity,corridorSpeakers[speaker]);
   }else{paper.append(speaker,text);if(!muted)voice.speak({name:speaker},text);}
  }
 
 });
 continuation=createDemo6Continuation({B,engine,canvas,audioContext:()=>sound.c,onHud:continuationHud,onFail:continuationFailed,isPaused:()=>paused,isMuted:()=>muted,axes,prefersReduced:minimal});
 last=performance.now();engine.runRenderLoop(loop);
 mission=attachMission({host:$('game-window'),mode:evyMode,cue:missionSound,reduced:minimal,beforePaint:s=>{if(letterRoomLive(s))cameraAim(0);syncLetterPrompt(s);},talk:(speaker,text,seconds)=>say(text,seconds,speaker==='ignazio'?playerSpeaker:speaker==='chank'?clientSpeaker:speaker==='turok'?turokSpeaker:evySpeaker)});
 bootProgress('remaining-chapter',7);booting=false;btn.disabled=false;btn.textContent='Inizia';paper.ready();
 const prev=paper.read();if(prev){markIndex('wake');markIndex(storyEntry(prev.evyCheckpoint?'evy':prev.phase,{home:prev.returnedHome,aftermath:prev.afterAurora,returning:prev.officeReturn,stage:prev.evyCheckpoint,demo:prev.demo6Phase}));}storyIndex.ready();act.setAttribute('aria-disabled','false');window.dispatchEvent(new Event('twinverse-ready'));
}
function grabMat(name,img,width,height){
 const tex=new B.DynamicTexture(name,{width,height},scene,false,B.Texture.NEAREST_SAMPLINGMODE);tex.hasAlpha=true;
 if(img)tex.getContext().drawImage(img,0,0,width,height);
 const m=new B.StandardMaterial(name+'-mat',scene);m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=B.Color3.White();m.disableLighting=true;m.backFaceCulling=false;m.specularColor=B.Color3.Black();m.alphaCutOff=.42;m.transparencyMode=1;
 if(img)tex.update(true);
 return {tex,m};
}
function createCharacter(idle,walk,action,grapple){
 const w=350,h=350,{tex,m}=grabMat('Ignazio atlas',null,w,h),plane=B.MeshBuilder.CreatePlane('Ignazio', {width:1.04,height:1.62},scene);
 plane.material=m;plane.isPickable=false;
 let lastKey='';
 return {plane,draw(dt,moving,rise=-1,gesture=null){
  const posCam=camera.position,dx=posCam.x-pos.x,dz=posCam.z-pos.z;
  const along=dx*heading.x+dz*heading.z;const right=-dz*heading.x+dx*heading.z;
  const index=(Math.round(Math.atan2(right,-along)/(Math.PI/4))+8)%8;
  const sideFight=phase==='brawl',letter=gesture?.type==='letter',portal=gesture?.type==='portal-pull',poseFrame=portal?gesture.cel:letter?Math.floor(gesture.time*18):0;
  const move=(sideFight?streetTiming:laneActionTiming)[gesture?.type],flinch=gesture?.type==='flinch',heavy=gesture?.type==='street-fall';
  const recovering=heavy&&gesture.progress>.60;
  const objectPose=heroObjectMotion[gesture?.type];
  const held=phase==='brawl'?(gesture?.item??alleyFight?.logic.held?.id):null;
  const drawObject=Boolean(objectPose)||!!held&&!move&&!flinch&&!heavy;
  const swing=Boolean(move)||flinch||heavy,dining=gesture?.type==='sip',seated=gesture?.type==='office-sit';
  const food=gesture?.progress<.54?'sip':'croissant',foodProgress=food==='sip'?(gesture?.progress??0)/.54:((gesture?.progress??0)-.54)/.46;
  const frame=rise>=0?Math.min(3,Math.floor(rise/.16)):swing?(heavy?(recovering?Math.min(3,Math.floor((gesture.progress-.60)*10)):Math.min(3,Math.floor(gesture.progress*12))):flinch?(sideFight?Math.min(3,Math.floor(gesture.progress*4)):0):sideFight?(gesture.progress<move.active/move.end?0:gesture.progress<.48?1:gesture.progress<.74?2:3):(gesture.progress<.18?0:gesture.progress<(move.active/move.end)?1:gesture.progress<.72?2:3)):dining?Math.min(3,Math.floor(foodProgress*4)):moving?Math.floor(phaseClock/.095)%6:index,key=[moving,index,frame,poseFrame,rise>=0,swing,gesture?.type,recovering,gesture?.face,dining,dining?food:0,drawObject?held:null,objectPose?Math.floor(gesture.progress*30):null,drawObject?(gesture?.face??cafeFacing):null,drawObject&&moving?Math.floor(phaseClock/.095)%6:0].join(':');
  if(key!==lastKey){
   const ctx=tex.getContext();ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
   if(portal)drawPortalCel(ctx,idle,action,poseFrame);
   else if(letter)drawLetterCel(ctx,idle,{frame:poseFrame,dir:index,w,h});
   else if(drawObject){
    drawHeroObject(ctx,action,walk,{action:objectPose?gesture.type:'carry',progress:gesture?.progress??0,
     face:gesture?.face??cafeFacing,item:gesture?.type==='stoop'&&!alleyFight.logic.held?null:held,frame:moving?Math.floor(phaseClock/.095)%6:0});
   }
   else if(seated){
    const src=index*215;
    ctx.drawImage(idle,src,0,215,221,0,55,w,226);
    ctx.drawImage(idle,src+43,216,130,54,75,224,205,42);
    ctx.drawImage(idle,src+41,260,134,79,72,264,218,58);
   }
   else if(rise>=0){ctx.save();if(phase==='wake'&&frame>0){ctx.translate(w,0);ctx.scale(-1,1);}ctx.drawImage(action,frame*350,8*350,350,350,0,0,w,h);ctx.restore();}
   else if(gesture?.type==='grapple'){
    const col=gesture.progress<.24?0:gesture.progress<.49?1:gesture.progress<.75?2:3;
    ctx.save();if((gesture.face??cafeFacing)<0){ctx.translate(w,0);ctx.scale(-1,1);}
    // Demo 6 original Ignazio trip cels (not the punch or heavy generic row).
    ctx.drawImage(grapple,col*350,373,350,373,0,0,w,h);ctx.restore();
   }
   else if(swing){
    ctx.save();if((gesture.face??cafeFacing)<0){ctx.translate(w,0);ctx.scale(-1,1);}
    ctx.drawImage(action,frame*350,(heavy?(recovering?8:7):sideFight&&flinch?5:move?.row??7)*350,350,350,0,0,w,h);
    // Secondary kick/grapple retains the held object's visible off hand.
    if(held&&!flinch&&!heavy){const x=gesture.type==='kick'?194:179,y=149;paintObject(ctx,held,x+3,y-6,-1.02,held==='stone'?1.5:1.12);}
    ctx.restore();
   }
   else if(dining)drawIgnazioCafeBreakfastSide(ctx,action,index,food,foodProgress,w,h);
   else ctx.drawImage(moving?walk:idle,frame*215,moving?index*350:0,215,350,0,0,w,h);
   tex.update(true);lastKey=key;
  }
  plane.scaling.x=portal||rise>=0||swing||dining||drawObject?1.53:1;
  plane.position.set(pos.x,phase==='brawl'?.94:.81,pos.z);plane.rotation.y=Math.atan2(dx,dz)+Math.PI;
 }};
}
function createOverhead(){
 const atlas=makeIgnazioOverheadAtlas(),punch=makeIgnazioOverheadPunch(),{tex,m}=grabMat('Ignazio dall’alto · atlante originale',null,72,72);
 const q=B.MeshBuilder.CreatePlane('Ignazio dall’alto',{size:2.46},scene);
 q.rotation.x=Math.PI/2;q.material=m;q.isPickable=false;
 let last=null,travel=0,key=-1;
 q.updateStride=(position,direction,moving,strike=-1)=>{
  if(last){const delta=distance(position,last);if(moving&&delta<.85)travel+=delta;}
  last={...position};
  const cell=selectIgnazioOverhead(direction,travel,moving);
  const id=strike>=0?'p'+cell.dir+':'+strike:cell.key;
  if(id!==key){const c=tex.getContext(),s=cell.tile;c.imageSmoothingEnabled=false;c.clearRect(0,0,s,s);c.drawImage(strike>=0?punch:atlas,(strike>=0?strike:cell.frame)*s,cell.dir*s,s,s,0,0,s,s);tex.update(true);key=id;}
  q.metadata={heading:cell.dir,frame:cell.frame};
 };
 return q;
}
// Identical visual recipe to Demo 6's InteractHighlightRing; the
// floor anchors are adjusted for the furniture and doorway of this room.
function createInteractionRing(){
 const material=new B.StandardMaterial('InteractRingMat',scene);
 material.diffuseColor=B.Color3.Black();material.emissiveColor=new B.Color3(.98,.82,.08);material.alpha=.9;
 const ring=B.MeshBuilder.CreateTorus('InteractHighlightRing',{diameter:1.65,thickness:.075,tessellation:32},scene);
 ring.material=material;ring.isPickable=false;ring.parent=room.root;ring.setEnabled(false);return ring;
}
function updateInteractionRing(now){
 const target=(['room','office','cafe','street'].includes(phase)&&!paused&&!crossing&&$('modal').hidden)?modeTarget?.interaction:null;
 const parent=phase==='street'?town.root:phase==='cafe'?aurora.root:phase==='office'?office.root:room.root;
 if(interactionRing.parent!==parent)interactionRing.parent=parent;
 interactionRing.setEnabled(!!target);
 if(target){
  interactionRing.position.set(target.ground.x,phase==='street'?.105:.05,target.ground.z);
  const t=1+Math.sin(now*.007)*.08;interactionRing.scaling.set(t,1,t);
 }
}
function createShadow(){
 const m=new B.StandardMaterial('Ombra Ignazio',scene);m.diffuseColor=B.Color3.Black();m.emissiveColor=new B.Color3(.08,.07,.07);m.disableLighting=true;m.alpha=.21;
 const q=B.MeshBuilder.CreateDisc('Ombra',{radius:.38,tessellation:16},scene);q.rotation.x=Math.PI/2;q.scaling.y=.71;q.material=m;return q;
}
function setTitleCamera(){
 aim.eye=new B.Vector3(...Object.values(room.anchors?.overview??{x:.15,y:7.05,z:-8.15}));
 aim.target=new B.Vector3(.05,.85,.85);aim.ortho=false;aim.fov=.69;camSwitch=true;cameraAim(0);
}
function freeze(dt){
 let [a,b]=[aim.eye,aim.target];if(!a||!b)return;
 const useOrtho=aim.ortho;
 // Narrow the depth range exclusively for the high city camera: preserves the
 // indoor/duel framing while sharply improving ground and roof depth precision.
 camera.minZ=(['street','drive','unrest'].includes(phase)&&a.y>25)?5:.04;camera.maxZ=camera.minZ===5?90:136;
 const sw=camSwitch||oldMode!==useOrtho;
 const q=sw?1:1-Math.exp(-dt*(phase==='drive'?5.8:6.6));
 camera.position=B.Vector3.Lerp(camera.position,a,q);
 if(!camera._tvTarget)camera._tvTarget=b.clone();
 camera._tvTarget=B.Vector3.Lerp(camera._tvTarget,b,q);
 camera.setTarget(camera._tvTarget);
 camera.mode=useOrtho?1:0;camera.fov=lerp(camera.fov,aim.fov,q);
 if(useOrtho){
   const asp=Math.max(.65,canvas.clientWidth/Math.max(1,canvas.clientHeight));
   const width=aim.width/Math.min(1,asp/1.25);
   camera._tvWidth=sw?width:lerp(camera._tvWidth??width,width,q);
   camera.orthoLeft=-camera._tvWidth;camera.orthoRight=camera._tvWidth;
   camera.orthoTop=camera._tvWidth/asp;camera.orthoBottom=-camera._tvWidth/asp;
 }
 camSwitch=false;oldMode=useOrtho;
}
// Optics from Demo 6's controllable INDOOR_EXPLORE camera, not its duel
// or scripted shots. Bedroom width only changes the tracking center.
function roomCameraCenter(p,aspect){
 const follow=lerp(.88,.56,clamp((aspect-.68)/.65,0,1));
 return {x:clamp(p.x*follow,-3.6,3.6),z:clamp(p.z*.38+.42,-1.4,1.8)};
}
function cameraAim(dt){
 if(!room)return;
 if(phase==='title'){freeze(dt);return;}
 if(phase==='evy'&&mission?.state.stage==='reprise'){
  const t=mission.state.stageTime,hold=ease((t-2.67)/.67),draw=ease((t-5.62)/1.90),track=portalPose(t).pull;
  const first=new B.Vector3(-.84,1.81,2.38),front=new B.Vector3(-.42,1.35,.04);
  aim.eye=B.Vector3.Lerp(B.Vector3.Lerp(first,front,hold),new B.Vector3(-.14,1.66,-.16),draw*.83);
  aim.target=new B.Vector3(lerp(.24,.23,hold)-draw*(1-track)*.22+track*.54,lerp(.95,1.33,hold)+draw*.14,lerp(1.0,1.71,hold)+draw*.45);
  aim.fov=lerp(.67,.81,hold)+draw*.055;aim.ortho=false;camSwitch=true;freeze(dt);
  const target=new B.Vector3(doorAnchor.x,1.48,doorAnchor.z);
  const m=camera.getViewMatrix(true).multiply(camera.getProjectionMatrix(true));
  const q=B.Vector3.Project(target,B.Matrix.Identity(),m,camera.viewport);
  mission.state.bridgeScreen={x:q.x,y:q.y};
  return;
 }
 if(eveningHome&&phase==='evy'&&letterRoomLive(mission?.state)){
  const s=mission.state,t=s.stageTime,pg=room.letter.sheet;
  pg.computeWorldMatrix(true);const p=pg.getAbsolutePosition();
  const base=letterOrigin??{eye:camera.position.clone(),target:camera._tvTarget.clone(),fov:camera.fov};
  // Cut behind the seated Ignazio, then dolly along a single sight line.
  // The fixed target is the real paper: no lateral arc or pan around his head.
  const sight=new B.Vector3(homeSeat.x+.092,1.31,homeSeat.z-.08);
  const paper=p.clone(),toward=paper.subtract(sight).normalize();
  const behind=sight.subtract(toward.scale(.86));
  const through=paper.add(toward.scale(.12));
  if(t<LETTER_BEATS.dolly){
   aim.eye=base.eye;aim.target=base.target;aim.fov=base.fov;
  }else if(t<LETTER_BEATS.plunge){
   const advance=ease(clamp((t-LETTER_BEATS.dolly)/(LETTER_BEATS.eyes-LETTER_BEATS.dolly),0,1));
   aim.eye=B.Vector3.Lerp(behind,sight,advance);aim.target=paper;aim.fov=.68;
  }else{
   const advance=ease(clamp((t-LETTER_BEATS.plunge)/(LETTER_BEATS.flash-LETTER_BEATS.plunge),0,1));
   aim.eye=B.Vector3.Lerp(sight,through,advance);
   aim.target=aim.eye.add(toward);aim.fov=.68;
  }
  aim.ortho=false;
  camSwitch=true;freeze(dt);
  const transform=camera.getViewMatrix(true).multiply(camera.getProjectionMatrix(true)),vp=camera.viewport,id=B.Matrix.Identity();
  const project=v=>B.Vector3.Project(v,id,transform,vp);
  const q=project(p),corners=[[-.14,-.155],[.14,-.155],[.14,.155],[-.14,.155]].map(([x,y])=>project(B.Vector3.TransformCoordinates(new B.Vector3(x,y,0),pg.getWorldMatrix())));
  // Feed the rendered aperture the *current* perspective of the paper.
  // After the near plane, keep the same station view filling the screen.
  const depth=B.Vector3.Dot(paper.subtract(camera.position),toward);
  if(depth>.065){
   s.pageScreen={x:q.x,y:q.y,scale:Math.min(4.5,Math.max(...corners.map(v=>Math.abs(v.x-q.x)))),depth};
  }else if(s.pageScreen)s.pageScreen.depth=depth;

  return;
 }
 if(eveningHome&&['returning','room','complete'].includes(phase)){
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),t=roomCameraCenter(pos,aspect),r=INDOOR_EXPLORE;
  aim.eye=new B.Vector3(t.x,r.height,t.z-r.setback);aim.target=new B.Vector3(t.x,r.targetY,t.z);aim.ortho=false;aim.fov=r.fov;freeze(dt);return;
 }
 if(phase==='office'){
  const r=INDOOR_EXPLORE,panic=officeStory.state(phaseClock).panic;
  if(panic!=null&&panic<2.1){
   const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight),x=-.65;
   aim.eye=new B.Vector3(x,4.78,-10.65);aim.target=new B.Vector3(x,1.10,1.30);
   aim.fov=Math.max(.90,2*Math.atan(5.35/(11.8*Math.max(.45,ratio))));
  }else if(officeSitting){
   const o=office.playerSeat;aim.eye=new B.Vector3(o.x-3.30,2.46,o.z-2.65);aim.target=new B.Vector3(o.x+.04,.88,o.z+.44);aim.fov=.73;
  }else if(officeFocus){
   const o=officeFocus;aim.eye=new B.Vector3(o.x+.54,o.y+.74,o.z-2.05);aim.target=new B.Vector3(o.x,o.y,o.z);aim.fov=.65;
  }else{
   const q=roomCameraCenter(pos,canvas.clientWidth/Math.max(1,canvas.clientHeight));aim.eye=new B.Vector3(q.x,r.height,q.z-r.setback);aim.target=new B.Vector3(q.x,r.targetY,q.z);aim.fov=r.fov;
  }
  aim.ortho=false;freeze(dt);return;
 }
 if(phase==='brawl'){
  const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight),nearZ=alley.minZ+.19;
  if(!voltaLocked){
   voltaLocked=voltaFrame({player:pos,enemies:alleyFight.logic.actors,aspect:ratio,nearZ,lane:alley.lane});
   voltaLimits=sideEdges(voltaLocked,ratio,nearZ);
  }
  const f=voltaLocked;
  aim.eye=new B.Vector3(f.x,f.eyeY,f.eyeZ);aim.target=new B.Vector3(f.x,f.targetY,f.targetZ);
  aim.ortho=false;aim.fov=f.fov;freeze(dt);return;
 }
 if(phase==='cafe'){
  const state=aurora.state();
  if(!cafeCameraHeld&&pos.x>=19.15&&state.phase!=='served'){cafeCameraHeld=true;camSwitch=true;}
  const f=auroraGroupFrame({player:pos,checkout:cafeCameraHeld&&state.phase!=='served'});
  aim.eye=new B.Vector3(f.x,f.eyeY,f.eyeZ);aim.target=new B.Vector3(f.x,f.targetY,f.targetZ);
  aim.ortho=false;aim.fov=f.fov;freeze(dt);return;
 }
 if(phase==='wake'&&phaseClock<wakePOVEnd){
  const t=phaseClock,v=room.anchors?.eye??{x:-3.24,y:.92,z:2.55};
  const u=minimal?ease((t-1.6)/1.8):ease((t-3.15)/2.48);
  const target=new B.Vector3(lerp(v.x+.11,room.letter.x,u),lerp(3.1,room.letter.y+.15,u),lerp(v.z+.25,room.letter.z,u));
  aim.eye=new B.Vector3(v.x+Math.sin(t*1.83)*.012,v.y+Math.cos(t*2.15)*.024+u*.44,v.z-.32*u);
  aim.target=target;aim.ortho=false;aim.fov=.72;
 }else if(phase==='wake'&&phaseClock<riseTime+.94){
  const t=phaseClock,shift=ease((t-riseTime)/.94);
  aim.eye=new B.Vector3(lerp(-3.37,-2.62,shift),4.15,-3.85);
  aim.target=new B.Vector3(lerp(-3.27,-2.70,shift),.88,1.42);aim.ortho=false;aim.fov=.79;
 }else if(phase==='room'||phase==='inspect'||phase==='wake'){
  if(phase==='wake'){
   // Take off from the actual last bed shot, then hand the exact room
   // exploration pose to the player. The path rises after clearing the room.
   wakePullStart??={eye:camera.position.clone(),target:camera._tvTarget.clone(),fov:camera.fov};
   const a=wakePullStart,r=INDOOR_EXPLORE,q=roomCameraCenter(pos,canvas.clientWidth/Math.max(1,canvas.clientHeight));
   const u=ease((phaseClock-riseTime-.94)/Math.max(.16,wakeDuration-riseTime-1.10)),v=1-u;
   const end=new B.Vector3(q.x,r.height,q.z-r.setback),focus=new B.Vector3(q.x,r.targetY,q.z);
   const p1=new B.Vector3(a.eye.x-.09,a.eye.y+.18,a.eye.z-.85),p2=new B.Vector3(q.x-.88,2.32,end.z+2.88);
   aim.eye=a.eye.scale(v*v*v).add(p1.scale(3*v*v*u)).add(p2.scale(3*v*u*u)).add(end.scale(u*u*u));
   aim.target=B.Vector3.Lerp(a.target,focus,ease((u-.16)/.84));aim.fov=lerp(a.fov,r.fov,u);
   camSwitch=true;
  }else if(phase==='inspect'&&closeKind==='typewriter'){
   const v=room.letter,t=clamp(phaseClock,0,2.4),a=ease(t/1.7);
   aim.eye=new B.Vector3(v.x+lerp(1.46,-1.15,a),v.y+1.12,v.z-1.82);
   aim.target=new B.Vector3(v.x,v.y-.17,v.z);aim.fov=.58;
  }else{
   const q=roomCameraCenter(pos,canvas.clientWidth/Math.max(1,canvas.clientHeight)),r=INDOOR_EXPLORE;
   aim.eye=new B.Vector3(q.x,r.height,q.z-r.setback);
   aim.target=new B.Vector3(q.x,r.targetY,q.z);aim.fov=r.fov;
  }
  aim.ortho=false;
 }else{
  const c=phase==='drive'?driver:pos;
  const ahead=phase==='drive'?clamp(driver.speed*.35,-.80,5.2):0;
  let cx=c.x+Math.sin(driver?.yaw??0)*ahead,cz=c.z+Math.cos(driver?.yaw??0)*ahead;
  if(phase==='unrest'){cx=town.destination.x;cz=town.destination.z+1.6;}
  if(phase==='returning'){cx=pos.x;cz=pos.z;}
  else if(phase==='complete'&&postAurora){cx=workDoor.x;cz=workDoor.z+1.15;}
  // GTA2-style roof parallax from a vertical view. Never tilt/orbit this camera.
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),h=32;
  const halfWidth=(aspect<1?10.4:12.65)+(phase==='drive'?Math.min(4.2,Math.abs(driver.speed)*.22):0);
  aim.eye=new B.Vector3(cx,h,cz-.017);aim.target=new B.Vector3(cx,0,cz);aim.ortho=false;
  aim.fov=2*Math.atan(halfWidth/(h*Math.max(.48,aspect)));
 }
 freeze(dt);
}
function aperture(t){
 if(minimal)return t<.24?0:100;
 const f=[[0,0],[.35,0],[.86,15],[1.00,9],[1.16,0],[1.47,0],[1.78,54],[2.12,77],[2.29,0],[2.43,0],[2.57,61],[2.66,0],[2.79,0],[2.95,69],[3.18,100],[7,100]];
 for(let i=1;i<f.length;i++) if(t<=f[i][0])return lerp(f[i-1][1],f[i][1],ease((t-f[i-1][0])/(f[i][0]-f[i-1][0])));
 return 100;
}
function captureSafe(){
 if(window.__introQA)return;
 window.__introQA={
  get state(){return {phase,wakePose:phase==='wake'?{...bedWakePose(phaseClock),spriteY:insideAvatar?.plane?.position?.y}:null,night:night?.state??null,score:score.state,demo6:inContinuation()?continuation?.state:null,evy:phase==='evy'?mission?.state:null,postAurora,officeReturn,alleyPassers:phase==='street'&&officeReturn===1&&alleyApproach?alleyFight.logic.actors.map(x=>({...x.pos})):null,brawl:phase==='brawl'?{beat:brawlBeat,stone:alleyFight.logic.stone?.status,held:alleyFight.logic.held?.id,loose:alleyFight.logic.loose.map(({id,x,z,status})=>({id,x,z,status})),stonePosition:alleyFight.logic.stone?{x:alleyFight.logic.stone.x,z:alleyFight.logic.stone.z}:null,enemies:alleyFight.logic.actors.map(x=>({id:x.id,x:x.pos.x,z:x.pos.z,hp:x.hp,pose:x.pose,progress:x.progress,variant:x.variant,cel:alleyFight.art[x.id].avatar.mesh.metadata}))}:null,office:phase==='office'?{...officeStory.state(phaseClock),staff:office.staffState()}:null,vitals:vitals.state,pos:{...pos},engine:B?.Engine?.Version,render:{w:engine.getRenderWidth(),h:engine.getRenderHeight(),cssW:canvas.clientWidth,cssH:canvas.clientHeight,dpr:window.devicePixelRatio},driving:phase==='drive',driveMode,clock:phaseClock,car:{x:driver?.x,z:driver?.z,yaw:driver?.yaw,speed:driver?.speed,surface:driver?.surface??null,elevation:town?.elevationOf?.(driver)??0},shots:streetShots?.state(),reverseArmed:vehInput.reverseArmed,target:modeTarget?.kind??null,cafe:phase==='cafe'?aurora?.state():null,cafeGesture:cafeGesture?{...cafeGesture}:null,chapter:chapter.textContent,axes:axes(),camera:{x:camera.position.x,y:camera.position.y,z:camera.position.z,mode:camera.mode,fov:camera.fov,target:camera._tvTarget?{x:camera._tvTarget.x,y:camera._tvTarget.y,z:camera._tvTarget.z}:null},damageStage:driver?.damageStage,rescue:streetRescue?.state()??null,symposia:symposia?.state()??[],vehicleBeat:vehicleBeat?{kind:vehicleBeat.kind,door:vehicleBeat.entry.getDoor?.()??0,occupied:!!vehicleBeat.occupied}:null,lastVehicleEvent,driverNpcs:driverNpcs.map(n=>({mode:n.mode,x:n.pos.x,z:n.pos.z})),overhead:icon?.metadata??null,interactionRing:interactionRing?.isEnabled()?{x:interactionRing.position.x,y:interactionRing.position.y,z:interactionRing.position.z,scale:interactionRing.scaling.x}:null}},
  get stageSprites(){
  const outside=scene.meshes.filter(m=>/^(Conducente dall’alto|Soccorritore|Barella da trasporto|Persona a terra)/.test(m.name));
  const inside=scene.meshes.filter(m=>m.metadata?.art&&m.isEnabled());
  return {streetVisible:outside.filter(m=>m.isEnabled()).length,streetTotal:outside.length,cafe:inside.map(m=>({name:m.name,...m.metadata}))};
 },
 get config(){return {cafe:aurora?{spawn:aurora.spawn,register:aurora.register,exit:aurora.exit,bounds:aurora.bounds,solids:aurora.solids}:null,room:{spawn:room.spawn,door:room.door.x===undefined?null:{x:room.door.x,z:room.door.z},typewriter:{x:room.letter.x,z:room.letter.z},solids:room.solids,bounds:room.bounds},homeDoor:goHomePoint,alley,office:{spawn:office.spawn,bounds:office.bounds,solids:office.solids,targets:office.targets},aftermath:{office:workDoor,spawn:afterAuroraSpawn,blocks:streetDamage},town:{spawn:town.spawn,ownCar:{x:town.ownCar.x,z:town.ownCar.z,yaw:town.ownCar.yaw},park:parkTarget(),traffic:(town.traffic??[]).map(e=>({name:e.name??e.mesh.name,x:vehiclePosition(e).x,z:vehiclePosition(e).z,yaw:vehiclePosition(e).yaw,claimed:!!e.claimed})),solids:town.solids,bounds:town.bounds,fonteviva:town.fonteviva,stats:town.fontevivaStats?.()}}}
 };
}
function loop(){
 const now=performance.now(),dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 syncScore();
 if(phase==='night'){if(!paused&&!paper.opened&&!document.hidden)runClock+=dt;night?.frame(dt);return;}
 if(inContinuation()){if(!paused)phaseClock+=dt;continuation.draw(dt);return;}
 if(!paused&&!defeated){
  phaseClock+=dt;runClock+=dt;
  if(captionUntil&&phaseClock>captionUntil){caption.hidden=true;captionUntil=0;}
  if(phase==='wake'){
   lids.style.setProperty('--aperture',aperture(phaseClock)+'%');
   game.classList.toggle('blurry',!minimal&&phaseClock>1.47&&phaseClock<2.77);
   if(!wakeSaid&&phaseClock>(minimal?1.7:3.29)){wakeSaid=true;say('«Oddio, che ore sono? Ho fatto tardi anche ieri sera.»',2.45,playerSpeaker)}
   const pose=bedWakePose(phaseClock);pos={x:pose.x,z:pose.z};
   const reveal=phaseClock>=wakePOVEnd;
   if(reveal&&!insideAvatar.plane.isEnabled()){room.ceiling?.(false);lids.classList.remove('on');insideAvatar.plane.setEnabled(true);camSwitch=true;}
   if(reveal){
   insideAvatar.draw(0,false,pose.cel<0?-1:pose.cel*.16+.001);insideAvatar.plane.position.y=.81+pose.lift;
   shadow.setEnabled(pose.bed||pose.lift<.08);shadow.position.set(pos.x,pose.bed?.551:.019,pos.z);shadow.scaling.x=pose.bed&&pose.cel===0?1.65:1;shadow.scaling.y=pose.bed&&pose.cel===0?.45:.71;
   }
   if(phaseClock>wakeDuration){pos={...room.spawn};heading={x:.4,z:.92};shadow.scaling.x=1;shadow.scaling.y=.71;room.ceiling?.(false);lids.classList.remove('on');game.classList.remove('blurry');insideAvatar.plane.setEnabled(true);shadow.setEnabled(true);setPhase('room');say('La Lettera 22 è ancora sul tavolino. È ora di uscire.',3.1);}
  }
  if(phase==='room'||phase==='street')walkStep(dt);
  if(phase==='street'&&officeReturn===1&&!crossing)prepareBrawl(dt);
  if(phase==='street'&&!crossing)updateStreetAction();
  if(phase==='cafe')cafeStep(dt);
  if(phase==='brawl')brawlFrame(dt);
  if(phase==='unrest')unrestStep(dt);
  if(phase==='office')officeFrame(dt);
  if(phase==='returning')eveningFrame();
  if(phase==='evy'){
   if(gas.size&&mission.state.stage==='flight')mission.attack('a');
   mission.update(dt,axes());
   if(inContinuation()){continuation.draw(0);return;}
   const ms=mission.state;
   if(ms.stage==='writing'&&ms.stageTime>=LETTER_BEATS.pov)markIndex('reveal');
   if(ms.stage!=='writing'){
    display.paint({health:ms.p.hp*100/(ms.p.max||100),lives:ms.p.lives});
    if(ms.stage==='boarding'){
     const t=mission.target,target=t?.type==='fragment'?'Sblocca':t?.type==='board'?'Sali':t?.type==='pickup'?'Raccogli':'Interagisci';
     if($('a-label').textContent!==target){$('a-label').textContent=target;act.setAttribute('aria-label','Tasto A: '+target);}
     const q=ms.fragmentTaken?ms.berth:ms.fragment;
     if(!t&&!paused)display.go(q.x-ms.p.x,(q.y-ms.p.y)*1.32);else display.hideGo();
    }else if(ms.stage==='port'||ms.stage==='office'||ms.stage==='escape'){
     const escape=ms.stage==='escape',target=mission.target,name=ms.stage==='port'?'Entra':target?.label??(escape?'Interagisci':'Mostra');
     if($('a-label').textContent!==name){$('a-label').textContent=name;act.setAttribute('aria-label','Tasto A: '+name);}
     const q=ms.stage==='port'?{x:PORT_DOOR,y:ms.p.y}:!escape?BUNKER.desk:!ms.bunker.loot.fragment?BUNKER.fragment:!ms.bunker.loot.knob?BUNKER.knob:BUNKER.door;
     const dx=q.x-ms.p.x,dy=q.y-ms.p.y;
     if(!paused&&!target&&Math.hypot(dx,dy)>20)display.go(dx,dy);else display.hideGo();
    }else if(ms.stage==='fight'){
     const t=mission.target,name=t?.type==='pickup'?'Raccogli':t?.type==='use'?'Usa':'Pugno';
     if($('a-label').textContent!==name){$('a-label').textContent=name;act.setAttribute('aria-label','Tasto A: '+name);}
     const n=t?.item?alienGear[t.item.id]:null;
     const desc=n?'A · '+name+' '+n.label+(t.type==='use'?' ('+t.item.uses+')':'')+' · A+B presa':'A pugno · B calcio · A+B presa';
     if(keys.textContent!==desc)keys.textContent=desc;
    }
   }
   if(ms.stage==='reprise'){
    const t=ms.stageTime,u=portalPose(t).pull,turn=ease((t-4.87)/.7);
    room.setChairFall?.(minimal?t>=6.12?7:0:t);
    pos={x:lerp(homeSeat.x,doorAnchor.x,u),z:lerp(homeSeat.z,doorAnchor.z+.51,u)};
    const look=ease((t-2.85)/.44);heading={x:lerp(lerp(.49,-.28,look),.70,turn),z:lerp(lerp(-.872,-.96,look),.72,turn)};
    shadow.position.set(pos.x,.02,pos.z);
    bridgePortal?.update(t);
   }
   if(letterRoomLive(ms)||ms.stage==='reprise'){
    const t=ms.stageTime;
    const o=seatOrigin??homeSeat,q=ease(t/.48);
    // Enter from beside the chair, stop over the seat, then lower the pelvis.
    if(ms.stage!=='reprise')pos={x:lerp(o.x,homeSeat.x,q),z:lerp(o.z,homeSeat.z,ease(t/.52))};
    const tex=room.letter.pageTexture.diffuseTexture;
    const ctx=tex.getContext(),count=ms.typing;
    if(letterInk&&count!==letterInk.count){
     const {width:w,height:h}=tex.getSize();
     ctx.putImageData(letterInk.base,0,0);
     paintNovelPage(ctx,w,h,ms.stage==='reprise'?Infinity:count);
     tex.update(true);letterInk.count=count;
    }
    shadow.position.set(pos.x,.019,pos.z);
   }
  }
  if(postAurora){afterScene.update(dt);if(phase!=='unrest')auroraCliff.update(dt);}
  const preDrive=phase==='drive'&&!crossing?{x:driver.x,z:driver.z,speed:driver.speed}:null;
  if(phase==='drive')driveStep(dt);
  if(phase==='drive'||phase==='street')streetShots.update(dt);
  if(phase==='street'||phase==='drive')streetRescue.update(dt,preDrive&&phase==='drive'&&(town.elevationOf?.(driver)??0)<1.8?driver:null,preDrive,driverNpcs,phase==='street'&&!crossing&&officeReturn!==1&&$('modal').hidden&&(town.elevationOf?.(pos)??0)<1.8?pos:null,phase==='drive'?driver:pos);
  if(['street','drive'].includes(phase))updateAmbientTraffic(dt,phase==='drive'?driver:pos);
  const symposiumVisible=!postAurora&&!officeReturn&&['street','drive'].includes(phase)&&(town.elevationOf?.(phase==='drive'?driver:pos)??0)<1.8;symposia?.update(dt,phase==='drive'?driver:pos,{visible:symposiumVisible,listen:symposiumVisible&&phase==='street'&&!crossing&&$('modal').hidden&&(caption.hidden||captionUntil<=phaseClock)});
  if(phase==='drive'&&driver.lastImpact&&seenStreetImpacts.get(driver)!==driver.lastImpact){
   const impact=driver.lastImpact;seenStreetImpacts.set(driver,impact);
   if(impact.force>=3.0)hurt(Math.min(30,Math.round((impact.force-1.6)*5)));
  }
  if(phase==='room'||phase==='inspect')roomFrame();
  if(phase==='street'||phase==='drive'){updateVehicleBeat(dt);updateTrafficDrivers(dt);updateDoorCloses(dt);}
  if(phase==='street'||phase==='unrest'||!eveningHome&&(phase==='returning'||phase==='complete'&&(cafeCliffBeat||officeWorkDone)))outsideFrame();
  if(phase==='street'||phase==='drive')miniFrame();
  if(phase!=='evy'||mission.state.stage==='reprise')cameraAim(dt);
  if(phase==='evy'&&letterRoomLive(mission.state)){
   const t=mission.state.stageTime;insideAvatar.plane.setEnabled(t<LETTER_BEATS.eyes-.12);
   if(t<LETTER_BEATS.eyes-.12)insideAvatar.draw(0,false,-1,{type:'letter',time:t});
   else shadow.setEnabled(false);
  }
  if(phase==='evy'&&mission.state.stage==='reprise'){
   const s=mission.state,t=s.stageTime,pose=portalPose(t);
   insideAvatar.plane.setEnabled(t<7.76);
   if(t<5.55)insideAvatar.draw(0,false,-1,{type:'letter',time:Math.min(t+1.57,4.35)});
   else insideAvatar.draw(0,false,-1,{type:'portal-pull',cel:pose.cel});
   const sprite=insideAvatar.plane;
   sprite.rotation.z=t<5.55?0:pose.tilt;
   sprite.scaling.y=pose.scale;sprite.scaling.x*=pose.scale;
   sprite.position.y+=pose.lift;
   shadow.setEnabled(t<6.42);
   s.portalPose={...pose,visible:sprite.isEnabled(),z:sprite.position.z,threshold:doorAnchor.z};

  }
  if(eveningHome&&(phase==='returning'||phase==='complete'))roomFrame();
 }
 sound.run(phase==='drive'&&!paused&&!driver?.immobilized,driver?.speed??0);
 if(phase==='evy'&&!letterRoomLive(mission.state)&&mission.state.stage!=='reprise'){updateEnemyLife();return;}
 updateInteractionRing(now);indoorBackdrop?.update(['wake','room','inspect','returning'].includes(phase)||phase==='evy'&&letterRoomLive(mission?.state)?'home':phase==='cafe'?'cafe':phase==='office'?'office':null);scene.render();updateEnemyLife();updateSpots();guideDirection();
}
function updateEnemyLife(){
 const activeEvy=phase==='evy'&&mission?.state?.stage==='fight';
 const activeVolta=phase==='brawl'&&brawlBeat===3;
 // Never override a fixed versus/boss HUD, including Demo 6 and the flight sentinel.
 if((!activeEvy&&!activeVolta)||crossing||paused||!$('modal').hidden){enemyLife.hide();return;}
 const host=$('game-window'),width=host.clientWidth,height=host.clientHeight;
 let targets=[];
 if(activeEvy){
  const stage=$('evy-mission');if(!stage||stage.hidden||!width||!height){enemyLife.hide();return;}
  const k=Math.min(width/stage.width,height/stage.height);
  const offX=(width-stage.width*k)/2,offY=(height-stage.height*k)/2+(stage.height-240)*k/2;
  for(const e of mission.state.enemies){
   const tall=e.id==='raptor'?74:e.id==='shark'?65:60;
   const body=e.throwBeat||e.down>0?36:tall;
   targets.push({id:e.id,name:e.name,hp:e.hp,max:e.max,x:offX+k*e.x,y:offY+k*(141+e.y-body-(e.lift??0))});
  }
 }else{
  const tf=scene.getTransformMatrix();
  for(const [i,e] of alleyFight.logic.actors.entries()){
   const actor=alleyFight.art[i].avatar.mesh,world=actor.position;
   const raise=e.pose==='down'?.28:e.pose==='fall'?lerp(.64,.30,e.progress):i===0?.81:.76;
   const q=B.Vector3.TransformCoordinates(new B.Vector3(world.x,world.y+raise,world.z),tf);
   if(q.z>=-1.001&&q.z<=1.001)targets.push({id:'volta-'+e.id,name:i===0?'Giulio':'Ginetto',hp:e.hp,max:thugMaxHP[i],x:(q.x+1)*width/2,y:(1-q.y)*height/2-5});
  }
 }
 enemyLife.render(targets,{width,height,top:activeVolta?83:50});
}
let walking=false;
function overlap(x,z,solid,r=.19){
 return x>solid.minX-r&&x<solid.maxX+r&&z>solid.minZ-r&&z<solid.maxZ+r;
}
function carBox(d){return vehicleFootprint(d,vehicleHull(d));}
function vehicleControlled(entry){return !entry.traffic||entry.claimed;}
function vehiclePosition(entry){return vehicleControlled(entry)?fleet.get(entry):entry;}
function vehicleOccupied(entry){return !!entry.occupied||(entry.traffic&&!entry.claimed);}
function resetFleet(){
 vehicleBeat=null;lastVehicleEvent=null;departures.length=0;doorCloses.length=0;streetRescue?.reset();streetShots?.reset();symposia?.reset();
 for(const n of driverNpcs){n.sprite.setEnabled(false);driverPool.push(n.sprite);}
 driverNpcs.length=0;
 town.ownCar.owned=true;
 for(const e of [town.ownCar,...(town.parked??[]),...(town.traffic??[])]){
  e.claimed=false;e.locked=false;e.occupied=false;e.setDoor?.(0);e.setDamage?.(0);
 }
 for(const entry of town.parked??[])entry.usable=entry.name!=='Ambulanza';
 for(const entry of town.traffic??[])entry.traffic=true;
 fleet=createDriveFleet([town.ownCar,...(town.parked??[]),...(town.traffic??[])],{maxForward:23.0,maxReverse:8.0,forwardAccel:15.8,reverseAccel:8.8,brake:27,coast:10.5,turnRadius:2.05,damageResistance:1.5,onPose:c=>town.commitElevation?.(c,vehicleFootprint(c,c.hull))});
 activeCar=town.ownCar;driver=fleet.get(activeCar);carPose();
}
function parkedBoxes(x,z){
 return fleet.entries.filter(e=>{const p=vehiclePosition(e);return Math.abs(p.x-x)<3&&Math.abs(p.z-z)<3;}).map(e=>vehicleFootprint(vehiclePosition(e),fleet.get(e).hull));
}
function localRect(x,z,r=1){return {minX:x-r,maxX:x+r,minZ:z-r,maxZ:z+r};}
function localSolids(area,x,z){return area.nearSolids?.(localRect(x,z))??area.solids??[];}
function localProps(area,x,z){return area.nearProps?.(localRect(x,z))??area.props??[];}
function canStand(x,z,area,actor=null){
 const b=area.bounds;if(x<b.minX+.16||x>b.maxX-.16||z<b.minZ+.16||z>b.maxZ-.16)return false;
 const surface=area===town?town.elevationMove?.(actor??{x,z,surface:null},{x,z},null,true):null;if(surface&&!surface.ok)return false;if(surface?.surface&&surface.height>.42)return true;
 return !localSolids(area,x,z).some(o=>overlap(x,z,o,.15))&&
  !(area===town&&(localProps(town,x,z).some(o=>overlap(x,z,o,.10))||parkedBoxes(x,z).some(o=>pointInFootprint(x,z,o,.15))||postAurora&&streetDamage.some(o=>overlap(x,z,o,.21))));
}
function streetPropDetail(o){
 const label=String(o.label??'').toLowerCase();
 if(label.includes('fontan')||label==='spring')return {title:o.label==='spring'?'Fontanile':o.label,text:'L’acqua scorre placida, protetta da un basso muretto.'};
 if(o.kind==='tree'||label==='tree')return {title:'Albero',text:'Un albero del quartiere. Fa ombra sul marciapiede.'};
 if(o.kind==='lamp'||label==='street_lamp')return {title:'Lampione',text:'Un lampione lungo la strada.'};
 if(o.kind==='bin'||label==='waste_basket')return {title:'Cestino',text:'Un cestino per i rifiuti.'};
 if(label==='bench'||label.includes('panchina'))return {title:'Panchina',text:'Un posto dove fermarsi un momento.'};
 if(label==='bus_stop')return {title:'Fermata',text:'Una fermata lungo la strada.'};
 if(label.includes('dissuasore'))return {title:'Dissuasore',text:'Qui le auto non possono passare.'};
 return null;
}
function nearestStreetProp(p){let best=null;for(const o of town.nearProps?.(localRect(p.x,p.z,2.6))??[]){const info=streetPropDetail(o);if(!info)continue;const dx=Math.max(o.minX-p.x,0,p.x-o.maxX),dz=Math.max(o.minZ-p.z,0,p.z-o.maxZ),gap=Math.hypot(dx,dz);if(gap>.72||best&&gap>=best.gap)continue;best={...info,gap,ground:{x:(o.minX+o.maxX)/2,z:(o.minZ+o.maxZ)/2}};}return best;}
function walkStep(dt){
 walking=false;if(crossing)return;
 const a=axes(),v=Math.hypot(a.x,a.y);
 if(v){
  const speed=(phase==='room'?3.45:5.25)*Math.min(1,v),area=phase==='room'?room:town;
  const mx=a.x/v,mz=a.y/v;
  const x=pos.x+mx*speed*dt,z=pos.z+mz*speed*dt;
  const before={...pos};
  const attempt=(nx,nz)=>canStand(nx,nz,area,pos)&&!(area===town&&(town.elevationOf?.(pos)??0)<1.8&&(streetRescue?.bumpPlayer?.({...pos},{x:nx,z:nz})||!postAurora&&symposia?.bumpPlayer?.({...pos},{x:nx,z:nz}))); 
  if(attempt(x,pos.z)){pos.x=x;if(area===town)town.commitElevation?.(pos,null,true);}
  if(attempt(pos.x,z)){pos.z=z;if(area===town)town.commitElevation?.(pos,null,true);}
  walking=distance(pos,before)>.001;
  if(walking)heading={x:mx,z:mz};
 }
 if(phase==='room'){
  let interaction=null,nearest=Infinity;
  const candidates=eveningHome
   ?[{kind:'sit-write',label:'Siediti · Lettera 22',object:room.letter,radius:1.24,ground:homeApproach,approach:homeApproach}]
   :apartmentInteractions;
  for(const candidate of candidates){
   const d=distance(pos,candidate.approach??candidate.object);
   if(d<=candidate.radius&&d<nearest){interaction=candidate;nearest=d;}
  }
  modeTarget=interaction?{kind:interaction.kind,interaction}:null;
  if(interaction?.kind==='leave')setContext('Esci','A / E · Apri la porta');
  else if(interaction?.kind==='sit-write')setContext('Siediti','A / E · Siediti alla Lettera 22');
  else if(eveningHome)setContext('Interagisci','Raggiungi la sedia accanto alla Lettera 22.');
  else if(interaction?.kind==='typewriter')setContext('Osserva','A / E · Osserva la Lettera 22');
  else setContext('Interagisci','Raggiungi la porta. Puoi fermarti al tavolino.');
 }else if(officeReturn){
  if(officeReturn===2&&distance(pos,goHomePoint)<1.20){modeTarget={kind:'home-door'};setContext('Entra','A / E · Torna a casa');}
  else {modeTarget=null;setContext('Pugno',officeReturn===2?'Vai a casa.':'Prosegui a piedi verso casa.');}
 }else if(postAurora&&distance(pos,workDoor)<1.34){
  modeTarget={kind:'work-door'};setContext('Entra','A / E · Entra in ufficio');
 }else if(!postAurora&&distance(pos,town.destination)<1.50){modeTarget={kind:'cafe-door'};setContext('Entra','A / E · Entra al Caffè Aurora')}
 else{
  const nearby=fleet.entries.filter(e=>!e.locked&&!fleet.get(e).immobilized&&(e.traffic||e.owned||e.usable))
   .map(entry=>({entry,d:distance(pos,vehiclePosition(entry))})).filter(q=>q.d<2.38)
   .sort((a,b)=>a.d-b.d)[0]?.entry;
  if(nearby){
   const occupied=vehicleOccupied(nearby);
   modeTarget={kind:'enter',entry:nearby};setContext(occupied?'Prendi auto':'Sali',
    occupied?'A / E · Prendi l’auto':nearby.owned?'A / E · Sali sulla tua auto':'A / E · Sali su quest’auto',vehicleName(nearby));
  }else{
   const detail=fleet.entries.filter(e=>!e.traffic&&distance(pos,vehiclePosition(e))<2.1).sort((a,b)=>distance(pos,vehiclePosition(a))-distance(pos,vehiclePosition(b)))[0];
   const prop=!detail&&!streetRescue.hasNearby(pos,heading)&&!streetLoadout.ready?nearestStreetProp(pos):null;
   modeTarget=detail?{kind:'parked',nearby:detail}:prop?{kind:'street-prop',interaction:prop,prop}:null;
   setContext(detail||prop?'Osserva':streetLoadout.ready?'Spara':'Pugno',detail?'A / E · Osserva l’auto':prop?'A / E · Osserva '+prop.title.toLowerCase():
    streetRescue.hasNearby(pos,heading)?'A · '+(streetLoadout.ready?'Spara':'Pugno')+'  |  B · Provoca a voce':
    postAurora?'Raggiungi l’ufficio accanto all’Aurora. Evita le macerie.':cafeVisited?'Raggiungi l’ingresso del Caffè Aurora.':'Dov’è la mia auto? Cerca il segnale ambra.',detail?vehicleName(detail):prop?.title??'');
  }
 }

}
function guideHomeChair(){
 const nodes=[pos,homeApproach,{x:3.18,z:1.33},{x:1.67,z:1.33},{x:1.66,z:2.05},{x:-.64,z:2.05},{x:-.70,z:.23}];
 const usable=(a,b)=>{const count=Math.ceil(distance(a,b)/.16);
  for(let n=1;n<=count;n++){const q=n/count;if(!canStand(lerp(a.x,b.x,q),lerp(a.z,b.z,q),room))return false;}return true;
 };
 const cost=nodes.map(()=>Infinity),first=nodes.map(()=>1),seen=new Set();cost[0]=0;
 for(let i=0;i<nodes.length;i++){
  const n=nodes.map((_,j)=>j).filter(j=>!seen.has(j)).sort((a,b)=>cost[a]-cost[b])[0];
  if(!Number.isFinite(cost[n])||n===1)break;
  seen.add(n);
  for(let j=1;j<nodes.length;j++)if(!seen.has(j)&&usable(nodes[n],nodes[j])){
   const d=cost[n]+distance(nodes[n],nodes[j]);if(d<cost[j]){cost[j]=d;first[j]=n===0?j:first[n];}
  }
 }
 return nodes[first[1]];
}
function roomFrame(){
 insideAvatar.plane.setEnabled(true);insideAvatar.draw(0,walking&&phase==='room');
 shadow.position.set(pos.x,.019,pos.z);
}
function outsideFrame(){
 icon.setEnabled(!town.underpassVisual?.(pos.x,pos.z).covered);icon.position.set(pos.x,.24+(town.elevationOf?.(pos)??0)+(walking?Math.sin(phaseClock*18)*.011:0),pos.z);
 const strike=phase==='street'&&streetGesture?(runClock-streetGesture.at<.10?0:1):-1;
 icon.updateStride(pos,streetGesture?.heading??heading,walking,strike);
}
function carPose(){
 for(const entry of fleet.entries){
  const d=fleet.get(entry);
  if(vehicleControlled(entry)){entry.mesh.position.x=d.x;entry.mesh.position.z=d.z;entry.mesh.position.y=.043+(town.elevationOf?.(d)??0);entry.mesh.rotation.y=d.yaw;}
  entry.setDamage?.([0,.36,.72,1][d.damageStage]??0);
  entry.immobilized=d.immobilized;
 }
}
const wallCache=new WeakMap();
const footprintCache=new WeakMap();
function collisionWalls(area,rect){
 if(!rect){let list=wallCache.get(area);if(list)return list;}
 const solids=rect&&area.nearSolids?area.nearSolids(rect):area.solids??[],props=rect&&area.nearProps?area.nearProps(rect):area.props??[];
 const entry=(a,i,kind)=>{let o=footprintCache.get(a);if(!o){o={kind:a.kind??kind,id:a.id??kind+'-'+i,shape:obstacleFootprint(a)};footprintCache.set(a,o);}return o;};
 const driveOnly=rect&&area.nearVehicleOnly?area.nearVehicleOnly(rect):area.vehicleOnly??[];
 const list=[...solids.map((a,i)=>entry(a,i,'wall')),...props.map((a,i)=>entry(a,i,'object')),...driveOnly.map((a,i)=>entry(a,i,'wall'))];
 if(!rect)wallCache.set(area,list);return list;
}
function canCar(x,z,yaw,car){
 const p=vehicleFootprint({x,z,yaw},car.hull),b=town.bounds,level=town.elevationMove?.(car,{x,z},p);
 if(level&&!level.ok)return {kind:'wall',id:level.id};
 if(!footprintInside(p,b)){
  const nx=p.minX<b.minX?-1:p.maxX>b.maxX?1:0,nz=nx?0:p.minZ<b.minZ?-1:1;
  return {kind:'wall',id:'fine-strada',nx,nz};
 }
 for(const entry of fleet.entries){
  const vehicle=fleet.get(entry);if(vehicle===car||vehicle===car.controller)continue;
  const d=vehiclePosition(entry);if(Math.abs((town.elevationOf?.(d)??0)-(level?.height??0))>1.8)continue;if(Math.abs(d.x-x)>5||Math.abs(d.z-z)>5)continue;const q=vehicleFootprint(d,vehicle.hull),touch=footprintContact(p,q);if(!touch)continue;
  const speed=vehicleControlled(entry)?vehicle.speed:entry.flow??0;
  return {kind:'car',id:entry.mesh.name,entry,vehicle,vx:Math.sin(d.yaw)*speed,vz:Math.cos(d.yaw)*speed,...touch};
 }
 if(level?.surface&&level.height>.42)return true;
 for(const h of (postAurora?[...collisionWalls(town,p),...afterSolids]:collisionWalls(town,p))){
  const touch=footprintContact(p,h.shape);if(touch)return {...touch,kind:h.kind,id:h.id};
 }
 return true;
}
function stopCollidedVehicle(hit){
 if(hit?.kind!=='car')return;
 if(hit.entry?.traffic&&!hit.entry.claimed)hit.entry.flow=0;
 else if(hit.vehicle)hit.vehicle.speed=0;
}
const ambientCollisions={
 shouldYield(entry){return streetRescue?.shouldYield?.(entry)??false;},
 canMove(entry,q){const c=fleet.get(entry);return canCar(q.x,q.z,q.yaw,{...c,x:entry.x,z:entry.z,yaw:entry.yaw,surface:entry.surface??null,controller:c});},
 onContact(entry,hit,speed,yaw){
  const controller=fleet.get(entry);
  applyCollisionImpact(controller,hit,impactApproach(hit,Math.sin(yaw)*speed,Math.cos(yaw)*speed));
  stopCollidedVehicle(hit);carPose();
 }
};
function prepareTownView(focus){town.carVisibility?.(focus);for(let i=0;i<9;i++)town.streamFonteviva?.(focus);}
function updateAmbientTraffic(dt,focus){
 for(const entry of town.traffic??[])if(!entry.claimed)fleet.get(entry).advanceCollisionClock(dt);
 town.update?.(dt,focus,ambientCollisions);
}
function parkTarget(){
 if(postAurora)return workDoor.park;
 if(town.destination.park)return town.destination.park;
 return {x:town.destination.x,z:town.destination.z-3.05};
}
function shotContact(x,z,source,dir){
 const b=town.bounds;
 if(x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)return 'limite';
 for(const h of (postAurora?[...collisionWalls(town,localRect(x,z)),...afterSolids]:collisionWalls(town,localRect(x,z))))if(pointInFootprint(x,z,h.shape))return h.kind;
 for(const entry of fleet.entries){
  const v=fleet.get(entry);if(entry===activeCar||entry===town.ambulance)continue;
  if(!pointInFootprint(x,z,vehicleFootprint(vehiclePosition(entry),v.hull)))continue;
  if(v.takeArcadeHit()){if(v.immobilized)entry.flow=0;carPose();}
  return 'auto';
 }
 if(source==='foot'&&streetRescue.streetAction('shot',{x,z},dir))return 'passante';
 return null;
}
function driveFire(){
 if(!introVehicleFireEnabled||phase!=='drive'||paused||crossing||!$('modal').hidden)return;
 wakeSound();
 if(streetShots.fire(driver,(driver.hull?.halfLength??1.35)+.24))fxCafe('shot');
}
function driveStep(dt){
 if(crossing)return;
 const pad=axes(),legacy=classicDrive(),manualBrake=brakes.size>0||brakePulse>0;
 const input=legacy?vehInput.sample({...pad,gas:gas.size>0||gasPulse>0,extraBrake:manualBrake},driver.speed):
  directionalDrive({...pad,brake:manualBrake},driver.yaw,driver.speed);
 const exitTapped=legacy&&(exitIntent||input.exitTap);exitIntent=false;
 gasPulse=Math.max(0,gasPulse-dt);brakePulse=Math.max(0,brakePulse-dt);
 driver.step(dt,input,canCar);stopCollidedVehicle(driver.contact);carPose();
 const left=distance(driver,parkTarget()),stopped=Math.abs(driver.speed)<=stopForExit;
 const parked=left<4.2,available=driver.immobilized||stopped||(legacy&&Math.abs(driver.speed)<(parked?1.8:1.2));
 const exitText=legacy?'↑ / E':'A';
 modeTarget=available?{kind:parked?'arrive':'exit-car'}:null;
 if(parked)cafeVisited=true;
 if(driver.immobilized)prompt('Motore fermo · '+exitText+' per scendere.');
 else if(parked&&available)prompt(exitText+(postAurora?' · Scendi per raggiungere l’ufficio':' · Scendi davanti al caffè'));
 else if(parked)prompt(legacy?'↓ Frena vicino al parcheggio.':'Rilascia la croce per fermarti.');
 else if(available)prompt(legacy?(vehInput.reverseArmed?'↓ per la retro · ↑ / E scendi':'A accelera · ↑ / E scendi'):'Croce: più fuori = più veloce · A: scendi');
 else prompt(driver.collided?'Attento al marciapiede e alle auto ferme.':postAurora?'Segui il percorso verso l’ufficio.':'Segui il segnale del caffè sulla mappa.');
 if(!legacy){
  const disabled=String(!stopped);if(act.getAttribute('aria-disabled')!==disabled)act.setAttribute('aria-disabled',disabled);
 }
 if(exitTapped&&available)exitCar(parked);
}
function setContext(label,t,title=''){
 $('a-label').textContent=label;
 if(briefUntil>phaseClock){prompt(modeInfo,title);return}
 prompt(t,title);
}
function miniFrame(){
 const g=mapCtx,w=map.width,h=map.height,q=phase==='drive'?driver:pos,bb=localRect(q.x,q.z,36);
 const cx=x=>(x-bb.minX)/(bb.maxX-bb.minX)*(w-10)+5,cz=z=>h-5-(z-bb.minZ)/(bb.maxZ-bb.minZ)*(h-10);
 g.fillStyle='#211f1a';g.fillRect(0,0,w,h);
 for(const r of town.nearRoads?.(bb)??[]){g.strokeStyle='#777568';g.lineWidth=Math.max(.65,r.w*(w-10)/(bb.maxX-bb.minX));g.beginPath();g.moveTo(cx(r.a[0]),cz(r.a[1]));g.lineTo(cx(r.b[0]),cz(r.b[1]));g.stroke();}g.fillStyle='#565243';
 for(const s of (town.nearSolids?.(bb)??town.solids??[])){
  g.fillRect(cx(s.minX),cz(s.maxZ),Math.max(1,cx(s.maxX)-cx(s.minX)),Math.max(1,cz(s.minZ)-cz(s.maxZ)));
 }
 if(postAurora){
  g.fillStyle='#774a50';for(const s of streetDamage){g.fillRect(cx(s.minX),cz(s.maxZ),Math.max(1,cx(s.maxX)-cx(s.minX)),Math.max(1,cz(s.minZ)-cz(s.maxZ)));}
 }
 const t=phase==='drive'?parkTarget():officeReturn?goHomePoint:postAurora?workDoor:phase==='street'&&cafeVisited?town.destination:fleet.get(town.ownCar);
 g.strokeStyle='#c4aa6d';g.lineWidth=1.2;g.setLineDash([3.2,2.2]);
 g.beginPath();g.moveTo(cx(q.x),cz(q.z));
 g.lineTo(cx(t.x),cz(t.z));g.stroke();g.setLineDash([]);
 const mode=officeReturn?'home':postAurora?'office':'aurora',itinerary=navigationRoute(q,t,mode);
 if(itinerary.length>1){
  g.lineJoin='round';g.lineCap='round';g.strokeStyle='#30271f';g.lineWidth=4.2;g.beginPath();g.moveTo(cx(itinerary[0].x),cz(itinerary[0].z));for(const v of itinerary.slice(1))g.lineTo(cx(v.x),cz(v.z));g.stroke();
  g.strokeStyle='#e2ba6d';g.lineWidth=2.2;g.stroke();g.lineJoin='miter';g.lineCap='butt';
 }
 for(const [o,c,r] of [[t,'#d7b972',4.2],[q,'#f1e8cc',2.7]]){
  g.fillStyle=c;g.beginPath();g.arc(Math.max(5,Math.min(w-5,cx(o.x))),Math.max(5,Math.min(h-5,cz(o.z))),r,0,6.284);g.fill();
 }
 const emergency=streetRescue?.state();
 if(emergency?.ambulance&&emergency.stage!=='idle'){
  const p=emergency.ambulance;g.fillStyle='#7ed6fa';g.fillRect(cx(p.x)-2.5,cz(p.z)-2.5,5,5);
 }
 $('distance').textContent=(officeReturn?'Casa':postAurora?'Ufficio':phase==='drive'?'Caffè':cafeVisited?'Caffè':'Auto')+' · '+Math.max(0,Math.round(distance(q,t)))+' m';
}
function showModal(title,text,kind){
 closeKind=kind;
 hint.hidden=true;
 const roomDetail=kind==='typewriter';
 $('modalClose').disabled=false;$('modal').classList.remove('office-interference');
 $('modal').dataset.place=roomDetail?'room':kind.startsWith('office-')?'office':'ordinary';
 $('modalTag').textContent=roomDetail?'CASA / DETTAGLIO':kind.startsWith('office-')?'UFFICIO / POSTAZIONE':'QUARTIERE / DETTAGLIO';
 $('modalClose').textContent=kind==='typewriter'?'Chiudi':kind==='office-terminal'?'Accedi al computer':kind==='office-inbox'?'Chiudi la posta':'Torna';
 $('modalCancel').hidden=kind!=='office-terminal';
 $('modalTitle').textContent=title;$('modalText').textContent=text;$('modal').hidden=false;$('modalClose').focus({preventScroll:true});clearInput();
}
function dismiss(accepted=true){
 if($('modal').hidden)return;
 $('modal').hidden=true;const back=closeKind;closeKind='';
 if(back==='typewriter'){
  setPhase('room');insideAvatar.plane.setEnabled(true);
  act.focus({preventScroll:true});
 }
 if(back==='office-inbox'){
  if(!officeStory.state(phaseClock).struck){$('modal').hidden=false;closeKind=back;return;}
  game.classList.remove('office-reading');officeStory.close('inbox',true,phaseClock);officeFocus=null;officeSitting=false;crossing=false;camSwitch=true;
  pos={x:office.playerSeat.x-.29,z:office.playerSeat.z-.48};heading={x:-.55,z:-.83};
  say('Le sedie strisciano. Tutti corrono verso l’uscita.',3.1);officeFrame(0);
 }
 clearInput();
}
async function leaveRoom(){
 if(crossing)return;crossing=true;clearInput();const token=++serial;
 if(minimal){room.setDoor?.(true);await wait(140)}else{for(let k=1;k<=8;k++){if(token!==serial)return;room.setDoor?.(ease(k/8));await wait(43)}}if(token!==serial)return;
 fade.classList.add('on');await wait(minimal?60:320);if(token!==serial)return;
 room.root.setEnabled(false);insideAvatar.plane.setEnabled(false);shadow.setEnabled(false);town.root.setEnabled(true);
 pos={...town.spawn};prepareTownView(pos);heading={x:1,z:0};streetRescue.start();setPhase('street');camSwitch=true;cameraAim(.1);crossing=false;
 setTimeout(()=>{if(token===serial)fade.classList.remove('on')},minimal?60:140);
 say('«Dov’è che ho parcheggiato?»',2.9,playerSpeaker);
}
function enterCar(entry){
 if(crossing||entry.locked)return;
 const car=vehiclePosition(entry),occupied=vehicleOccupied(entry),side=occupied?-1:bestDoorSide(car,pos);
 if(Math.abs((town.elevationOf?.(pos)??0)-(town.elevationOf?.(car)??0))>1.8){flashHint('L’auto è su un altro livello.');return;}
 const valid=p=>canStand(p.x,p.z,town,pos),plan=routeToDoor(car,pos,side,valid,entry.doorAccess?.(side)??entry.driverAccess);
 if(!plan){flashHint('Avvicinati alla portiera.');return;}
 const d=fleet.get(entry);
 if(!vehicleControlled(entry)){d.x=car.x;d.z=car.z;d.yaw=car.yaw;d.surface=car.surface??null;}
 d.stop();entry.claimed=true;entry.locked=true;entry.occupied=false;
 for(let i=doorCloses.length-1;i>=0;i--)if(doorCloses[i].entry===entry)doorCloses.splice(i,1);
 clearInput();crossing=true;
 vehicleBeat={kind:'take',entry,d,side,occupied,plan,
  approach:clamp(pathLength(plan)/6.7,.12,.58),clock:0};
 setContext('Sali',occupied?'Ignazio raggiunge la portiera.':'Ignazio apre la portiera.');
}
function addDriver(entry,p,h){
 const sprite=driverPool.pop()??createDriverNpc(B,scene);
 sprite.mesh.parent=town.root;
 const n={sprite,entry,pos:{...p},heading:h,mode:'eject',elapsed:0,waiting:0,
  variant:Math.max(0,(town.traffic??[]).indexOf(entry))%4};
 sprite.update(p,h,false,n.variant);sprite.setEnabled(true);driverNpcs.push(n);return n;
}
function moveActor(p){
 const d=distance(pos,p);walking=d>.001;
 if(walking)heading={x:(p.x-pos.x)/d,z:(p.z-pos.z)/d};
 pos={...p};
}
function between(a,b,t){return {x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t)};}
function updateVehicleBeat(dt){
 const q=vehicleBeat;if(!q)return;
 q.clock+=dt;
 if(q.kind==='take'){
  const t=q.clock-q.approach,door=localPoint(q.d,0,q.entry.driverAccess?.z??.53),step=q.plan.at(-1);
  if(t<0){moveActor(pointOnDoorPath(q.plan,ease(q.clock/q.approach)));return}
  const out=localPoint(q.d,2.1*q.side,(q.entry.driverAccess?.z??.53)+.30);
  const displaced=canStand(out.x,out.z,town)?out:step;
  const ejectEnd=q.occupied?.61:.25,boardEnd=ejectEnd+.26,end=boardEnd+.26;
  q.entry.setDoor?.(t<boardEnd?ease(t/.23):1-ease((t-boardEnd)/.24),q.side);
  if(q.occupied&&t>=.21&&t<ejectEnd){
   const len=distance(door,displaced)||1,away={x:(displaced.x-door.x)/len,z:(displaced.z-door.z)/len};
   if(!q.npc)q.npc=addDriver(q.entry,door,away);
   const u=ease((t-.21)/.4);
   q.npc.pos=between(door,displaced,u);
   q.npc.sprite.update(q.npc.pos,away,true,q.npc.variant);
   moveActor(between(step,displaced,u*.33));
   const face=distance(pos,door)||1;heading={x:(door.x-pos.x)/face,z:(door.z-pos.z)/face};return;
  }
  if(t<ejectEnd){moveActor(step);return;}
  if(!q.boardFrom)q.boardFrom={...pos};
  if(t<boardEnd){moveActor(between(q.boardFrom,door,ease((t-ejectEnd)/.26)));return}
  if(t<end){walking=false;return}
  q.entry.setDoor?.(0,q.side);q.entry.locked=false;vehicleBeat=null;
  activeCar=q.entry;driver=q.d;cafeVisited=true;crossing=false;icon.setEnabled(false);setPhase('drive');wakeSound();
  if(q.npc){
   q.npc.mode=driverReaction();q.npc.elapsed=0;q.npc.waiting=0;
   lastVehicleEvent={kind:'take',occupied:true,reaction:q.npc.mode};
   say(q.npc.mode==='chase'?'«Ehi! Ridammi la macchina!»':'Il guidatore scappa.',2.0,q.npc.mode==='chase'?{id:'driver',name:'Il guidatore',archetype:'casual',variant:q.npc.variant}:null);
  }else{lastVehicleEvent={kind:'take',occupied:false};if(!postAurora)say('«Caffè prima di entrare al lavoro.»',2.5,playerSpeaker);}
  return;
 }
 const t=q.clock,end=.88;
 q.entry.setDoor?.(t<.62?ease(t/.22):1-ease((t-.62)/.26),-1);
 if(t<.28)return;
 if(t<.66){
  const u=ease((t-.28)/.38);
  moveActor(between(q.start,q.out,u));outsideFrame();
  q.npc.pos=between(q.npcStart,q.start,u);
  q.npc.sprite.update(q.npc.pos,q.npc.heading,true,q.npc.variant);return;
 }
 if(t>=end){
  q.entry.setDoor?.(0,-1);q.entry.locked=false;q.entry.occupied=true;vehicleBeat=null;crossing=false;
  q.d.stop();q.npc.mode='done';q.npc.sprite.setEnabled(false);
  const goal=localPoint(q.d,0,2.6);
  if(canCar(goal.x,goal.z,q.d.yaw,q.d)===true){q.entry.locked=true;departures.push({entry:q.entry,d:q.d,time:0});}
  setPhase('street');lastVehicleEvent={kind:'reclaimed'};say('Il guidatore si è ripreso l’auto.',2.6);
 }
}
function beginReclaim(n){
 const d=driver,entry=activeCar,start=localPoint(d,0,entry.driverAccess?.z??.53);
 const points=[localPoint(d,-1.62,0),localPoint(d,1.52,0),localPoint(d,0,-1.90)];
 const out=points.find(p=>canStand(p.x,p.z,town));
 if(!out)return;
 d.stop();clearInput();crossing=true;n.mode='reclaim';entry.locked=true;
 vehicleBeat={kind:'return',entry,d,npc:n,npcStart:{...n.pos},start,out,clock:0};
 say('Il guidatore raggiunge la portiera!',1.4);
}
function updateTrafficDrivers(dt){
 const moved=departures.length>0;
 for(let i=departures.length-1;i>=0;i--){
  const f=departures[i];f.time+=dt;
  f.d.step(dt,{x:0,y:.50},canCar);stopCollidedVehicle(f.d.contact);
  if(f.d.collided||f.time>1.8){f.d.stop();f.entry.locked=false;departures.splice(i,1);}
 }
 if(moved)carPose();
 for(let i=driverNpcs.length-1;i>=0;i--){
  const n=driverNpcs[i];
  if(n.mode==='eject'||n.mode==='reclaim')continue;
  n.elapsed+=dt;n.cooldown=Math.max(0,(n.cooldown??0)-dt);
  if(n.stun>0){n.stun-=dt;n.sprite.update(n.pos,n.heading,false,n.variant);continue;}
  if(n.mode==='chase'&&!(activeCar===n.entry&&phase==='drive')){n.mode='flee';n.elapsed=0;}
  if(n.mode==='done'||n.elapsed>(n.mode==='chase'?16:6)){
   n.sprite.setEnabled(false);driverPool.push(n.sprite);driverNpcs.splice(i,1);continue;
  }
  const pursuing=n.mode==='chase';
  let h=n.heading,speed=4.5;
  if(pursuing){
   const goal=localPoint(driver,-1.05,n.entry.driverAccess?.z??.53),d=distance(n.pos,goal);
   if(d>22){n.mode='flee';n.elapsed=0;continue;}
   n.waiting=d<1.38&&Math.abs(driver.speed)<.90?n.waiting+dt:0;
   if(!crossing&&n.waiting>.38){beginReclaim(n);if(n.mode==='reclaim')continue;}
   if(d<.58){n.sprite.update(n.pos,h,false,n.variant);continue;}
   h={x:(goal.x-n.pos.x)/d,z:(goal.z-n.pos.z)/d};speed=5.1;
  }
  const p={...n.pos},x=p.x+h.x*speed*dt,z=p.z+h.z*speed*dt;
  if(canStand(x,n.pos.z,town))n.pos.x=x;
  if(canStand(n.pos.x,z,town))n.pos.z=z;
  const delta=distance(p,n.pos);
  if(!pursuing&&delta<.002)h={x:h.z,z:-h.x};
  n.heading=h;n.sprite.update(n.pos,h,delta>.001,n.variant);
 }
}
function updateDoorCloses(dt){
 for(let i=doorCloses.length-1;i>=0;i--){
  const q=doorCloses[i];q.time+=dt;
  q.entry.setDoor?.(q.time<.14?ease(q.time/.14):1-ease((q.time-.14)/.29),q.side);
  if(q.time>=.43)doorCloses.splice(i,1);
 }
}
function exitCar(nearEnd=false){
 if(town.underpassVisual?.(driver.x,driver.z,true).covered){flashHint('Esci dal sottopasso prima di scendere.');return;}
 const u=Math.sin(driver.yaw),v=Math.cos(driver.yaw),test=1.34;
 const spots=[{x:driver.x+v*test,z:driver.z-u*test},{x:driver.x-v*test,z:driver.z+u*test},{x:driver.x-u*1.85,z:driver.z-v*1.85}];
 if(nearEnd)spots.sort((a,b)=>distance(a,postAurora?workDoor:town.destination)-distance(b,postAurora?workDoor:town.destination));
 const point=spots.find(z=>canStand(z.x,z.z,town,driver));if(!point){flashHint('Serve spazio accanto alla portiera.');return}
 driver.stop?.();doorCloses.push({entry:activeCar,side:bestDoorSide(driver,point),time:0});pos={...point,surface:driver.surface??null};town.commitElevation?.(pos,null,true);heading={x:0,z:1};icon.setEnabled(true);outsideFrame();
 setPhase('street');
 if(nearEnd){cafeVisited=true;if(postAurora)flashHint('L’ufficio è qui. Raggiungi l’ingresso.');else say('«Chissà quanta gente ci sarà. Mi voglio fare un caffè.»',3.3,playerSpeaker);}
}
function queueTopDown(key){
 if(phase!=='street'||paused||crossing||modeTarget?.kind)return;
 if(topDownPending){
  if(topDownPending.key===key)return;
  clearTimeout(topDownPending.timer);topDownPending=null;streetFoot('trip');return;
 }
 if(key==='ab'){streetFoot('trip');return;}
 const q={key};q.timer=setTimeout(()=>{if(topDownPending!==q)return;topDownPending=null;
  streetFoot(key==='a'?streetAction(false,streetLoadout):'voice');},140);topDownPending=q;
}
function streetFoot(move){
 if(phase!=='street'||paused||crossing||!$('modal').hidden||runClock<streetReady)return;
 wakeSound();
 streetReady=runClock+(move==='voice'?.72:.40);
 if(move==='voice'){
  say('«Ehi, dico a te!»',1.24,playerSpeaker);
  if(!streetRescue.streetAction('voice',pos,heading))flashHint('Avvicinati e rivolgiti a un passante.');
 }else if(move==='shot'){
  if(streetShots.fire({x:pos.x,z:pos.z,yaw:Math.atan2(heading.x,heading.z)},.62,'foot'))fxCafe('shot');
 }else streetGesture={at:runClock,heading:{...heading},done:false,kind:move};
}
function updateStreetAction(){
 if(streetGesture){
  const age=runClock-streetGesture.at;
  if(!streetGesture.done&&age>=(streetGesture.kind==='trip'?.19:.11)){
   streetGesture.done=true;streetRescue.streetAction(streetGesture.kind==='trip'?'trip':'punch',pos,streetGesture.heading);
  }
  if(age>=(streetGesture.kind==='trip'?.55:.31))streetGesture=null;
 }
 if(streetVoiceCue&&runClock>=streetVoiceCue.at){
  flashHint(streetVoiceCue.response==='counter'?'Il passante reagisce! Schiva il contrattacco.':['knockout','trip'].includes(streetVoiceCue.response)?'Il passante è a terra.':'Il passante scappa.');
  streetVoiceCue=0;
 }
}
function action(){
 if(!room||paper.opened)return;
 wakeSound();
 if(!$('modal').hidden){dismiss();return}
 if(phase==='title'){if(!btn.disabled&&$('start').dataset.dev!=='true')startGame();return}
 if(phase==='complete'){startGame();return}
 if(phase==='defeat'){recoverAtCheckpoint(true);return;}
 if(paused||crossing||phase==='unrest')return;
 if(inContinuation()){if(continuation.completed||continuation.failed){startGame();return;}continuation.tap('a');return;}
 if(phase==='evy'){if(mission.state.stage==='safe')enterHomeRoom(true);else {mission.attack('a');syncLetterPrompt(mission.state);}return;}
 if(fighting()){queueCafeInput('a');return}
 if(phase==='office'){officeAction();return}
 if(phase==='drive'&&!classicDrive()){if(Math.abs(driver.speed)<=stopForExit)exitCar(distance(driver,parkTarget())<4.2);return;}
 const kind=modeTarget?.kind;
 if(phase==='street'&&!kind){queueTopDown('a');return;}
 if(kind==='leave')leaveRoom();
 else if(kind==='sit-write'){beginEvyScene('writing',true);}
 else if(kind==='typewriter'){
  setPhase('inspect');showModal('Olivetti Lettera 22','Il foglio è ancora nel rullo, scritto solo a metà. La lampada è rimasta accesa tutta la notte.','typewriter');
 }else if(kind==='enter')enterCar(modeTarget.entry);
 else if(kind==='cafe-door')enterCafe();
 else if(kind==='work-door')enterOffice();
 else if(kind==='home-door')enterReturnHome();
 else if(kind==='street-prop'){help(modeTarget.prop.text,2.5);}
 else if(kind==='parked'){
  const o=modeTarget.nearby;
  showModal(vehicleName(o),o.inspect??'Non è la mia.',kind);
 }else if(kind==='arrive')exitCar(true);
 else if(kind==='exit-car')exitCar();
}
async function enterCafe(){
 if(crossing)return;
 crossing=true;clearInput();
 const token=++serial,door=town.destination,from={...pos},endZ=door.door.z-.25;
 heading={x:0,z:-1};walking=true;
 for(let k=1;k<=8;k++){
  if(token!==serial)return;
  const t=k/8;pos={x:lerp(from.x,door.x,t),z:lerp(from.z,endZ,t)};
  if(k===5)fade.classList.add('on');
  await wait(minimal?14:38);
 }
 if(token!==serial)return;
 walking=false;icon.setEnabled(false);streetShots.reset();town.root.setEnabled(false);aurora.reset();aurora.root.setEnabled(true);
 pos={...aurora.spawn};heading={x:1,z:0};cafeFacing=1;cafeCameraHeld=false;cafeGesture=null;setPhase('cafe');camSwitch=true;cameraAim(.1);
 insideAvatar.plane.setEnabled(true);shadow.setEnabled(true);crossing=false;cafeStep(0);
 fade.classList.remove('on');help('Prendi un caffè prima del tuo turno di lavoro.',3.6);cafeSpeechUntil=3.6;
}
function cafeStep(dt){
 walking=false;if(crossing)return;
 const a=axes(),v=Math.hypot(a.x,a.y);
 if(cafeGesture&&phaseClock-cafeGesture.at>=cafeGesture.duration){cafeGesture=null;
  if(brawlBuffered){const key=brawlBuffered;brawlBuffered=null;runCafeInput(key);}
 }
 const gesture=cafeGesture,move=laneActionTiming[gesture?.type],locked=gesture?.type==='flinch'||gesture?.type==='sip'&&(phaseClock-gesture.at)<.85;
 if(move&&!gesture.resolved&&phaseClock-gesture.at>=move.active){
  gesture.resolved=true;const res=aurora.attack(pos,{move:gesture.type,heading:gesture.heading,actorId:'p1'});
  if(res?.kind==='gap')fxCafe('impact');consumeCafeCue(res);
 }
 if(v&&!locked){
  const speed=(move?2.45:3.38)*Math.min(1,v),mx=a.x/v,mz=a.y/v;
  const z=pos.z+mz*speed*dt,frame=cafeCameraHeld?auroraGroupFrame({player:pos,checkout:true}):null;
  const edges=frame?sideEdges(frame,canvas.clientWidth/Math.max(1,canvas.clientHeight),Math.min(pos.z,z)):null;
  const before={...pos},x=edges?clamp(pos.x+mx*speed*dt,edges.minX,edges.maxX):pos.x+mx*speed*dt;
  if(aurora.canStand(x,pos.z))pos.x=x;
  if(aurora.canStand(pos.x,z))pos.z=z;
  walking=distance(pos,before)>.001;
  if(!move){heading={x:mx,z:mz};if(Math.abs(mx)>.25)cafeFacing=Math.sign(mx);}
 }
 consumeCafeCue(aurora.update(dt,pos));
 if(phase!=='cafe')return;
 const target=aurora.context(pos);
 modeTarget=target;
 if(target?.kind==='register'||target?.kind==='order'||target?.kind==='collect'||target?.kind==='breakfast'){
  modeTarget={...target,interaction:{ground:aurora.register}};
 }else if(target?.kind==='exit')modeTarget={...target,interaction:{ground:aurora.exit}};
 const readyAction=['order','collect','wait','exit'].includes(target?.kind);
 const aName=readyAction?target.label:['ordered','eating','served','done'].includes(aurora.state().phase)?'Interagisci':'Pugno';
 setContext(aName,target?.hint??'Raggiungi la cassa →');
 if(act.getAttribute('aria-label')!=='Tasto A: '+aName)act.setAttribute('aria-label','Tasto A: '+aName);
 const cphase=aurora.state().phase;
 const goal=cphase==='served'?'← Torna alla porta':cphase==='ordered'?'Ritira la colazione':cphase==='eating'?'Fai colazione':'Raggiungi la cassa →';
 const goalText=$('cafe-goal').lastElementChild;if(goalText.textContent!==goal)goalText.textContent=goal;
 insideAvatar.plane.setEnabled(true);insideAvatar.draw(0,walking,-1,gesture?{...gesture,progress:clamp((phaseClock-gesture.at)/gesture.duration,0,1)}:null);
 shadow.setEnabled(true);shadow.position.set(pos.x,.02,pos.z);
}
function fxCafe(type){
 if(muted||!sound.c||sound.c.state!=='running')return;
 const c=sound.c,t=c.currentTime,o=c.createOscillator(),g=c.createGain();
 o.type=type==='rumble'?'triangle':'sine';
 const [start,end,vol,duration]=type==='rumble'?[72,32,.11,.73]:type==='cassa'?[960,390,.044,.18]:type==='impact'?[174,64,.072,.15]:type==='scrape'?[82,46,.036,.25]:type==='shot'?[495,79,.064,.11]:type==='phone'?[745,625,.036,.32]:[238,117,.049,.13];
 o.frequency.setValueAtTime(start,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+duration+.01);
}
function consumeCafeCue(result){
 if(!result||phase!=='cafe')return;
 if(result.kind==='player-hit'&&!['sip','flinch'].includes(cafeGesture?.type)){
  const outcome=hurt(8);
  if(outcome==='life'||outcome==='gameover')return;
  const impact=result.impact??{x:0,z:0},d=Math.hypot(impact.x,impact.z)||1;
  const x=pos.x+impact.x/d*.16,z=pos.z+impact.z/d*.16;
  if(aurora.canStand(x,z))pos={x,z};
  cafeGesture={type:'flinch',at:phaseClock,duration:.18,face:cafeFacing};fxCafe('impact');
 }
 if(result.kind==='whiff'&&phaseClock<cafeSpeechUntil&&caption.textContent===result.caption)return;
 if(result.caption){
  const ambient=['crowd','bark','ambient','aside','rival'].includes(result.kind);
  if(!ambient){const duration=result.seconds??2.5;say(result.caption,duration,result.speaker);cafeSpeechUntil=phaseClock+duration;}
  else if(phaseClock>=cafeSpeechUntil&&phaseClock>=cafeBackgroundSpeechUntil){
   say(result.caption,result.seconds??2.6,result.speaker);cafeBackgroundSpeechUntil=phaseClock+4;
  }
 }
 if(result.kind==='served'){cafeCameraHeld=false;if(vitals.refill()){display.refill();display.paint(vitals.state);}}
 if(result.kind==='order'||result.kind==='served'||result.kind==='breakfast'||result.kind==='collect')fxCafe('cassa');
 if(['breakfast','collect','sip'].includes(result.kind)&&!result.finish){
  if(result.kind==='collect')fxCafe('scrape');
  cafeGesture={type:'sip',at:phaseClock,duration:1.55};
 }
 if(result.finish)leaveCafe();
}
function cancelCafeInput(){
 if(cafePending){clearTimeout(cafePending.timer);cafePending=null}
 cafeChordUntil=0;
}
function queueCafeInput(key){
 if(!fighting()||paused||crossing||!$('modal').hidden)return;
 wakeSound();
 const now=performance.now();
 if(key==='ab'){
  cancelCafeInput();cafeChordUntil=now+95;runCafeInput(key);return;
 }
 if(now<cafeChordUntil)return;
 if(cafePending){
  if(cafePending.key===key)return;
  clearTimeout(cafePending.timer);cafePending=null;cafeChordUntil=now+95;runCafeInput('ab');return;
 }
 const pending={key,timer:0};
 pending.timer=setTimeout(()=>{if(cafePending===pending){cafePending=null;runCafeInput(key)}},140);
 cafePending=pending;
}
function runCafeInput(key){
 if(!fighting()||paused||crossing||!$('modal').hidden)return;
 if(phase==='brawl'){
  if(brawlBeat!==3)return;
  if(cafeGesture){
   if(key==='ab'||cafeGesture.type==='stoop'&&key==='a'||cafeGesture.duration-(phaseClock-cafeGesture.at)<=.115)brawlBuffered=key;
   return;
  }
  const loot=key==='a'?alleyFight.logic.itemAction(pos):null;
  const type=loot?.type==='pickup'?'stoop':loot?.type==='throw'?'toss':loot?.type==='swing'?'tool':laneAction[key],
        move=streetMove(type);if(!move)return;
  const a=axes(),v=Math.hypot(a.x,a.y);
  if(v>.2){heading={x:Math.abs(a.x)/v,z:a.y/v};cafeFacing=1;}
  if(type==='stoop'&&Math.abs(loot.item.x-pos.x)>.03){cafeFacing=Math.sign(loot.item.x-pos.x);heading={x:cafeFacing,z:0};}
  cafeGesture={type,at:phaseClock,duration:move.end,heading:{...heading},face:cafeFacing,resolved:false,item:loot?.item.id};
  fxCafe('whoosh');return;
 }
 const target=aurora.context(pos);
 if(key==='a'&&['order','collect','wait','exit'].includes(target?.kind)){
  consumeCafeCue(aurora.act(pos));return;
 }
 if(cafeGesture){if(key==='ab')brawlBuffered=key;return;}
 if(['ordered','eating','served','done'].includes(aurora.state().phase))return;
 const type=laneAction[key],move=laneActionTiming[type];
 if(!move)return;
 const a=axes(),v=Math.hypot(a.x,a.y);
 if(v>.2){heading={x:a.x/v,z:a.y/v};if(Math.abs(heading.x)>.25)cafeFacing=Math.sign(heading.x);}
 cafeGesture={type,at:phaseClock,duration:move.end,heading:{...heading},face:cafeFacing,resolved:false};
 fxCafe('whoosh');
}
async function leaveCafe(){
 if(crossing||phase!=='cafe')return;
 crossing=true;clearInput();fade.classList.add('on');
 const token=++serial;await wait(minimal?140:300);if(token!==serial)return;
 aurora.root.setEnabled(false);insideAvatar.plane.setEnabled(false);shadow.setEnabled(false);town.root.setEnabled(true);postAurora=true;afterScene.set(true);auroraCliff.start();
 pos={...afterAuroraSpawn};prepareTownView(pos);heading={x:-.7,z:-.7};walking=false;cafeGesture=null;cafeCliffBeat=1;
 icon.setEnabled(true);setPhase('unrest');camSwitch=true;cameraAim(.1);crossing=false;
 game.classList.add('unrest');fade.classList.remove('on');fxCafe('rumble');
 say('Un boato. La strada davanti all’Aurora non è più quella di prima.',3.1);
}
function unrestStep(dt){
 auroraCliff.update(dt);
 if(phaseClock>=(minimal?.80:1.65)){
  cafeCliffBeat=2;streetRescue.setAftermath(true);setPhase('street');camSwitch=true;cameraAim(.1);
  say('«Che diavolo succede?»',2.5,playerSpeaker);flashHint('Raggiungi l’ufficio accanto all’Aurora.');
 }
}
async function enterOffice(){
 if(!postAurora||phase!=='street'||crossing)return;
 crossing=true;clearInput();heading={x:0,z:-1};fade.classList.add('on');
 const token=++serial;await wait(minimal?140:300);if(token!==serial)return;
 town.root.setEnabled(false);afterScene.set(false);icon.setEnabled(false);streetShots.reset();
 game.classList.remove('unrest');office.root.setEnabled(true);officeStory.reset();officeFocus=null;officeSitting=false;
 pos={...office.spawn};heading={x:.30,z:.95};walking=false;crossing=false;setPhase('office');
 insideAvatar.plane.setEnabled(true);shadow.setEnabled(true);officeFrame(0);camSwitch=true;cameraAim(.1);fade.classList.remove('on');
 say('Fuori il quartiere è sottosopra. Dentro, il turno comincia come sempre.',3.1);
}
function officeFrame(dt){
 walking=false;
 if(!crossing&&$('modal').hidden){
  const a=axes(),v=Math.hypot(a.x,a.y);
  if(v>.01){
   const speed=INDOOR_WALK_SPEED*Math.min(1,v)*dt,dx=a.x/v,dz=a.y/v;
   const before={...pos},x=pos.x+dx*speed,z=pos.z+dz*speed;
   if(canStand(x,pos.z,office))pos.x=x;if(canStand(pos.x,z,office))pos.z=z;
   walking=distance(pos,before)>.001;if(walking)heading={x:dx,z:dz};
  }
 }
 const cue=officeStory.tick(phaseClock);
 if(cue==='strike'){
  $('office-flash').removeAttribute('hidden');$('modal').classList.add('office-interference');fxCafe('rumble');
  $('modalText').textContent+='\n\n[ INTERFERENZA ]';
  $('modalClose').disabled=false;$('modalClose').textContent='Alzati';
 }
 const now=officeStory.state(phaseClock),t=now.target;
 if(now.flash==null||now.flash>.77)$('office-flash').setAttribute('hidden','');
 if(!crossing&&$('modal').hidden){
  const available=t&&distance(pos,t)<(now.step==='exit'?1.23:1.27);
  modeTarget=available?{kind:'office-'+now.step,interaction:{ground:t,object:t}}:null;
  const label=available?t.label:'Interagisci';setContext(label,available?'A / E · '+now.objective:now.objective+'.');
  if(act.getAttribute('aria-label')!=='Tasto A: '+label)act.setAttribute('aria-label','Tasto A: '+label);
 }else modeTarget=null;
 $('office-goal').lastElementChild.textContent=now.objective;
 office.updateVisual(now,phaseClock,{minimal});insideAvatar.plane.setEnabled(true);insideAvatar.draw(0,walking,-1,officeSitting?{type:'office-sit'}:null);shadow.position.set(pos.x,.02,pos.z);
}
function officeAction(){
 const now=officeStory.state();
 if(!now.target||distance(pos,now.target)>=(now.step==='exit'?1.23:1.27))return;
 const event=officeStory.interact(now.step,phaseClock);
 if(!event)return;
 const t=now.target;officeFocus=t.look??null;
 if(officeFocus){const dx=t.look.x-pos.x,dz=t.look.z-pos.z,d=Math.hypot(dx,dz)||1;heading={x:dx/d,z:dz/d};}
 if(event==='open-inbox'){
  const chair=office.playerSeat;pos={x:chair.x,z:chair.z};heading=chair.face;officeSitting=true;walking=false;
  game.classList.add('office-reading');showModal('Posta interna','Oggetto: R: R: Stampante\n\n«La stampante al momento non stampa. Non serve mandare un’altra e-mail.»','office-inbox');
  $('modal').classList.remove('office-interference');$('modalClose').disabled=true;$('modalClose').textContent='Leggendo…';
 }
 if(event==='open-terminal')showModal('Computer','Il solito registro. Confermi e torni alla schermata di lavoro.','office-terminal');
 if(event==='leave')leaveOffice();
}
async function leaveOffice(){
 if(phase!=='office')return;
 crossing=true;clearInput();fade.classList.add('on');const token=++serial;
 await wait(minimal?160:450);if(token!==serial)return;
 office.hide();$('office-flash').setAttribute('hidden','');insideAvatar.plane.setEnabled(false);shadow.setEnabled(false);town.root.setEnabled(true);
 afterScene.set(true);auroraCliff.start();streetRescue.setAftermath(true);officeFocus=null;officeSitting=false;officeReturn=1;alleyApproach=false;brawlEntry=null;officeWorkDone=false;eveningHome=false;
 pos={...workDoor.exit};prepareTownView(pos);heading={x:0,z:-1};walking=false;icon.setEnabled(true);
 crossing=false;setPhase('street');camSwitch=true;cameraAim(.1);fade.classList.remove('on');
 flashHint('Torna a casa. La strada è di nuovo percorribile.');
}
function isForegroundCar(p){return p.z<alley.lane-.3&&p.x>alley.minX-5&&p.x<alley.maxX+5;}
function canBrawlStand(x,z,spawn=false,carObstacles){
 const ob=carObstacles??fleet.entries.filter(e=>spawn||!isForegroundCar(vehiclePosition(e)))
  .map(e=>vehicleFootprint(vehiclePosition(e),fleet.get(e).hull));
 return (!voltaLimits||phase!=='brawl'||x>=voltaLimits.minX&&x<=voltaLimits.maxX)
  &&x>alley.minX+.19&&x<alley.maxX-.19&&z>alley.minZ+.19&&z<alley.maxZ-.19
  &&!localSolids(town,x,z).some(o=>overlap(x,z,o,.10))
  &&!streetDamage.some(o=>overlap(x,z,o,.12))
  &&!localProps(town,x,z).some(o=>!o.brawlForeground&&overlap(x,z,o,.15))
  &&!ob.some(o=>pointInFootprint(x,z,o,spawn?.26:.15));
}
// The map and arrow still point home: the ambush is a proximity event,
 // never a trigger tied to a particular street direction or route.
function homeboundGuide(from){return nearHome(from,approachRadius)?goHomePoint:streetGuide(from,goHomePoint,'home');}
function prepareBrawl(dt){
 if(phaseClock<.12||!nearHome(pos,approachRadius)){
  if(alleyApproach){alleyFight.reset();alleyApproach=false;}
  return;
 }
 const cars=fleet.entries.map(e=>({pose:vehiclePosition(e),hull:fleet.get(e).hull}));
 const all=cars.map(({pose,hull})=>vehicleFootprint(pose,hull));
 const visible=cars.filter(({pose})=>!isForegroundCar(pose)).map(({pose,hull})=>vehicleFootprint(pose,hull));
 const live=(x,z)=>canBrawlStand(x,z,true,all);
 const clear=(x,z)=>canBrawlStand(x,z,false,visible);
 if(!alleyApproach||alleyFight.logic.actors.some(a=>!live(a.pos.x,a.pos.z))){
  const plan=planAlleyEntry(pos,clear,Math.random,live);
  if(!plan)return;
  alleyFight.reset(plan.spawns,plan.stone);alleyApproach=plan;
 }
 const close=nearHome(pos),almostDoor=nearHome(pos,1.48),
       near=Math.min(...alleyFight.logic.actors.map(a=>distance(a.pos,pos)));
 if(close&&(near<2.10||almostDoor||(alleyApproach.deadline&&phaseClock>alleyApproach.deadline))){
  // Cut to the authored left-to-right staging no matter which way the
  // player approached the house. Use a connected clear stage, not world teleport in view.
  const plan=planAlleyEntry(pos,clear,Math.random,live,true)??planAlleyEntry(pos,clear,Math.random,clear,true);
  if(!plan)return;
  alleyFight.reset(plan.spawns,plan.stone);
  beginBrawl(plan.player);return;
 }
 if(close&&!alleyApproach.deadline)alleyApproach.deadline=phaseClock+.85;
 if(!close)alleyApproach.deadline=0;
 alleyFight.passers(dt,(x,z)=>z<=alley.lane+.16&&live(x,z),pos);
}
function beginBrawl(entry){
 if(officeReturn!==1||phase!=='street')return;
 pos={...entry};prepareTownView(pos);brawlEntry={...pos};
 const face=1;
 heading={x:face,z:0};
 walking=false;brawlBeat=1;cafeGesture=null;cafeFacing=face;icon.setEnabled(false);
 insideAvatar.plane.setEnabled(true);shadow.setEnabled(true);setPhase('brawl');camSwitch=true;cameraAim(.1);
 say('«Ehi, è proprio lui.»',1.33,alleyFight.art[0].speaker);
}
function brawlFrame(dt){
 if(brawlBeat===1&&phaseClock>=1.36){brawlBeat=2;say('«Sì, è proprio lui. Attacchiamolo. Anzi no, facciamogli il culo.»',2.50,alleyFight.art[1].speaker);}
 if(brawlBeat===2&&phaseClock>3.90){brawlBeat=3;clearInput();}
 walking=false;
 if(brawlBeat===3){
  if(cafeGesture&&phaseClock-cafeGesture.at>=cafeGesture.duration){
   cafeGesture=null;
   if(brawlBuffered){const key=brawlBuffered;brawlBuffered=null;runCafeInput(key);}
  }
  const gesture=cafeGesture,move=streetMove(gesture?.type),a=axes(),v=Math.hypot(a.x,a.y);
  const left=(x,z)=>x<=viaVoltaLeftLimit(alleyFight.logic.actors)&&canBrawlStand(x,z);
  if(gesture?.reaction)streetKnockback(pos,gesture.reaction.dir,gesture.reaction.level,phaseClock-gesture.at,dt,left);
  if(move&&!gesture.resolved&&phaseClock-gesture.at>=move.active){
   gesture.resolved=true;
   if(gesture.type==='toss'){
    const a=heroReleaseCel(),sign=gesture.face||1,angle=insideAvatar.plane.rotation.y;
    const hx=(sign*(a.x+4-175))/350*1.04*1.53;
    const hand={x:pos.x+Math.cos(angle)*hx,z:pos.z-Math.sin(angle)*hx,y:.94+(175-a.y+8)/350*1.62};
    alleyFight.logic.throwStone(pos,gesture.heading,hand);
   }else if(gesture.type==='stoop'){
    if(alleyFight.logic.pickup(pos))fxCafe('cassa');
   }else if(gesture.type==='tool'){
    if(alleyFight.logic.tool(pos,gesture.heading,canBrawlStand).length)fxCafe('impact');
   }
   else if(alleyFight.logic.strike(pos,gesture.heading,gesture.type,canBrawlStand).length)fxCafe('impact');
  }
  if(v>.01&&!['flinch','street-fall','stoop','toss'].includes(gesture?.type)){
   const u=(move?2.45:3.40)*Math.min(1,v)*dt,dx=a.x/v,dz=a.y/v;
   const before={...pos},nx=pos.x+dx*u,nz=pos.z+dz*u;
   if(left(nx,pos.z))pos.x=nx;if(left(pos.x,nz))pos.z=nz;
   walking=distance(pos,before)>.001;if(!move){heading={x:Math.abs(dx),z:dz};cafeFacing=1;}
  }
  const previousImpact=alleyFight.logic.impact;
  const harm=alleyFight.logic.update(dt,pos,canBrawlStand);
  if(alleyFight.logic.impact!==previousImpact&&alleyFight.logic.impact?.hits)fxCafe('impact');
  if(harm){
   if(hurt(harm)==='hit'){
    const reaction=alleyFight.logic.lastThreat;
    if(reaction.level==='heavy'||!['stoop','toss','street-fall'].includes(cafeGesture?.type)){
     brawlBuffered=null;
     cafeFacing=Math.abs(reaction.dir.x)>.15?-Math.sign(reaction.dir.x):cafeFacing;
     cafeGesture={type:reaction.level==='heavy'?'street-fall':'flinch',at:phaseClock,
      duration:streetReaction[reaction.level].end,face:cafeFacing,reaction};
    }
    fxCafe('impact');
   }
   if(phase!=='brawl')return;
  }
  if(alleyFight.logic.cleared){brawlBeat=4;clearInput();cafeGesture=null;briefUntil=phaseClock+.64;prompt('Vai a casa.');}
 }else if(brawlBeat===4){
  alleyFight.logic.update(dt,pos,canBrawlStand);
  if(phaseClock>briefUntil){
   officeReturn=2;alleyFight.overhead();streetRescue.admitAlley(alleyFight.logic.actors,alleyFight.prone);insideAvatar.plane.setEnabled(false);shadow.setEnabled(false);icon.setEnabled(true);
   setPhase('street');camSwitch=true;cameraAim(.1);say('Via libera. I soccorsi sono in arrivo. Vai a casa.',2.6);return;
  }
 }
 if(brawlBeat===3){
  const loot=alleyFight.logic.itemAction(pos);
  const label=loot?.type==='throw'?'Lancia':loot?.type==='pickup'?'Raccogli':loot?.type==='swing'?'Usa':'Pugno';
  if(act.getAttribute('aria-label')!=='Tasto A: '+label)act.setAttribute('aria-label','Tasto A: '+label);
  const what=loot?arcadeItems[loot.item.id].label:null;
  setContext(label,what?'A · '+label+' '+what+' | B · Calcio | A+B · Presa':'A · Pugno | B · Calcio | A+B · Presa');
 }
 else if(brawlBeat<3)setContext('Pugno','');
 alleyFight.draw(pos,heading,brawlBeat>=3);
 const gesture=cafeGesture;
 insideAvatar.draw(0,walking,-1,gesture?{...gesture,progress:clamp((phaseClock-gesture.at)/gesture.duration,0,1)}:null);
 shadow.setEnabled(true);shadow.position.set(pos.x,.15,pos.z);
}
function enterReturnHome(){
 if(phase!=='street'||officeReturn!==2||crossing)return;
 enterHomeRoom(false);
}
function enterHomeRoom(preview=false){
 crossing=true;clearInput();officeWorkDone=true;officeReturn=2;eveningHome=true;town.root.setEnabled(false);
 icon.setEnabled(false);room.root.setEnabled(true);room.ceiling?.(false);
 walking=false;eveningLamp.setEnabled(true);
 pos={x:room.door.x-.14,z:room.door.z-.64};heading={x:-.70,z:-.70};
 if(!canStand(pos.x,pos.z,room))pos={x:room.door.x-.31,z:room.door.z-.94};
 room.setDoor?.(!preview);
 shadow.setEnabled(true);setPhase('returning');roomFrame();camSwitch=true;cameraAim(.1);
 if(preview)eveningFrame(true);
}
function eveningFrame(preview=false){
 if(!preview&&phaseClock<.78){room.setDoor?.(1-ease(phaseClock/.74));return;}
 crossing=false;room.setDoor?.(false);setPhase('room');walking=false;
 chapter.textContent='06 / DI NUOVO A CASA';
 say('Di nuovo a casa.',1.65);
}
function beginEvyScene(stage='writing',seated=false,{fromEvyIntro=false,demo6Phase=1}={}){
 if(!mission)return;
 room?.setChairFall?.(0);
 if(continuation?.active)continuation.leave();
 crossing=false;paused=false;walking=false;officeReturn=2;eveningHome=true;officeWorkDone=true;wakeSound();
 town.root.setEnabled(false);aurora.root.setEnabled(false);office.hide();room.root.setEnabled(true);room.ceiling?.(false);
 icon.setEnabled(false);interactionRing.setEnabled(false);eveningLamp.setEnabled(true);
 seatOrigin=seated?{...pos}:null;pos=seatOrigin??{...homeSeat};heading={x:.49,z:-.872};
 letterOrigin={eye:camera.position.clone(),target:camera._tvTarget.clone(),fov:camera.fov};
 if(stage==='writing'||stage==='reprise'){
  const tex=room.letter.pageTexture.diffuseTexture,{width:w,height:h}=tex.getSize(),ctx=tex.getContext();
  if(letterInk)ctx.putImageData(letterInk.base,0,0);
  letterInk={base:ctx.getImageData(0,0,w,h),count:0};
  paintNovelPage(ctx,w,h,stage==='reprise'?Infinity:0);tex.update(true);
 }
 $('spots').replaceChildren();spots.clear();
 shadow.position.set(pos.x,.019,pos.z);
 shadow.setEnabled(true);insideAvatar.plane.setEnabled(true);
 
 setPhase('evy');const s=mission.reset(stage);
 if(stage==='demo6'&&Number.isInteger(demo6Phase)&&demo6Phase>1&&demo6Phase<=5)startContinuation(demo6Phase);
 if(stage==='writing'&&fromEvyIntro){
  // The original Turok reveal is the last beat of writing; skip only the preceding room.
  s.stageTime=LETTER_BEATS.pov;
  chapter.textContent='PRIMA SCENA DI EVY';$('console-phase').textContent=chapter.textContent;
  display.player(evySpeaker);
 }
 if(stage==='boarding'){s.enemies=[];s.p.x=233;s.p.y=19;}
 if(stage==='writing'&&!fromEvyIntro)insideAvatar.draw(0,false,-1,{type:'letter',time:0});
 camSwitch=!seated;mission.update(0);if(stage==='writing'&&!fromEvyIntro)cameraAim(seated?1/60:.1);
}
function syncLetterPrompt(s){
 const waiting=s?.stage==='writing'&&s.letterWaiting===true;
 if(letterPrompt.hidden===!waiting)return;
 letterPrompt.hidden=!waiting;
 if(s?.stage==='writing'){
  if(waiting){caption.hidden=true;captionUntil=0;}
  $('a-label').textContent=waiting?'Continua':'Attendi';
  act.setAttribute('aria-label',waiting?'Tasto A: continua':'Tasto A: attendi');
  act.setAttribute('aria-disabled',String(!waiting));
 }
}
function evyMode(stage){
 markIndex(storyEntry('evy',{stage}));
 letterPrompt.hidden=true;
 game.dataset.mission=stage;clearInput();
 const interactive=['fight','boarding','flight','port','office','escape'].includes(stage),b=stage==='fight'?'Calcio':stage==='flight'?'Risonanza':'Inattivo';
 const label={fight:'Pugno',boarding:'Sali',flight:'Spara',port:'Entra',office:'Mostra',escape:'Raccogli',retry:'Riprova',safe:'Rivedi scena'}[stage]??'Attendi';
 const title={writing:'LETTERA 22',fight:'PIATTAFORMA',boarding:'IMBARCO',launch:'DECOLLO',flight:'VOLO',arrive:'ATTRACCO',port:'PORTO TRA GLI ASTEROIDI',office:'BUNKER DI CHANK-CKI X',deal:'TRATTATIVA',escape:'FUGA DAL BUNKER',warp:'RITORNO',lair:'TANA DI EVY',reprise:'DUE MONDI',demo6:'LA TANA DI EVY',safe:'TANA DI EVY',retry:'RStazione PonteROVA'}[stage];
 $('a-label').textContent=label;$('b-label').textContent=b;
 act.setAttribute('aria-label','Tasto A: '+label);brake.setAttribute('aria-label','Tasto B: '+b);
 act.setAttribute('aria-disabled',String(!interactive&&!['retry','safe'].includes(stage)));
 brake.setAttribute('aria-disabled',String(!['fight','flight'].includes(stage)));
 act.querySelector('small').textContent='E / SPAZIO';$('b-key').textContent=['fight','flight'].includes(stage)?'X':'—';
 dpad.setAttribute('aria-disabled',String(!interactive));
 $('console-phase').textContent=title;chapter.textContent=title;
 display.player(stage==='writing'?playerSpeaker:evySpeaker);display.show(['fight','boarding','flight','escape'].includes(stage));display.hideGo();
 keys.textContent=stage==='fight'?'A pugno · B calcio · A+B presa':stage==='flight'?'Tieni A: fuoco · Gemme: potenziamento · B: Risonanza':stage==='boarding'?'A · sblocca la teca e sali':stage==='port'?'A · entra nell’ufficio':stage==='office'?'A · mostra il frammento':stage==='escape'?'A · recupera entrambi gli oggetti, poi sfonda la porta':stage==='safe'?'E / A: rivedi la scena':stage==='retry'?'E / A: riprova':'';
 if(stage==='fight')help('A per colpire, indietro al momento giusto per parare. Evita i cerchi arancioni.',3.1);
 if(stage==='boarding')help('Sblocca la teca del frammento, poi raggiungi la navicella.',2.8);
 if(stage==='launch')say('«Ci siamo. Ora fuori di qui.»',2.4,evySpeaker);
 if(stage==='arrive')say('«Rotta per il porto. Chank-Cki X mi aspetta.»',2.7,evySpeaker);
 if(stage==='port')say('La passerella porta a un bunker scavato nella roccia.',2.65);
 if(stage==='office')say('«Avvicinati. Metti la gemma sul banco, sotto la lente.»',3.3,clientSpeaker);
 if(stage==='escape')say('«Non fatela uscire.»',2.0,clientSpeaker);
 if(stage==='lair'){queueMicrotask(()=>{if(phase==='evy'&&mission?.state?.stage==='lair')continuation.preload();});insideAvatar.plane.setEnabled(false);shadow.setEnabled(false);}
 if(stage==='reprise'){
  room.root.setEnabled(true);room.ceiling?.(false);bridgePortal??=makeBridgePortal(B,scene,room.root);
  insideAvatar.plane.setEnabled(true);shadow.setEnabled(true);voice.stop();
 }
 if(stage==='demo6'){
  bridgePortal?.hide();voice.stop();startContinuation();
 }
 if(stage==='safe')say('«A casa. Adesso sì che siete al sicuro.»',3.0,evySpeaker);
}
function startContinuation(fromPhase=1){
 continuationDialogue='';continuationContext='';caption.hidden=true;hint.hidden=true;captionUntil=0;
 display.player(playerSpeaker);display.show(false);display.hideGo();
 $('continuation-opponent').hidden=true;$('finish').hidden=true;
 $('continuation-status').hidden=false;$('continuation-status').textContent='La tana di Evy…';
 continuityControls(false);
 delete game.dataset.portalInsert;
 continuation.enter(fromPhase);
 syncScore();
}
function continuityControls(enabled,a='Interagisci',duel=false){
 const b=duel?'Calcio':'Para / Schiva';
 $('a-label').textContent=a;$('b-label').textContent=b;
 act.setAttribute('aria-label','Tasto A: '+a);brake.setAttribute('aria-label','Tasto B: '+b);
 dpad.setAttribute('aria-disabled',String(!enabled));act.setAttribute('aria-disabled',String(!enabled));
 brake.setAttribute('aria-disabled',String(!enabled));$('b-key').textContent='X';
 keys.textContent=enabled?(duel?'Croce: muoviti · A: pugno · B: calcio · A+B: presa':'Croce: muoviti · A: azione · B: para / schiva'):'';
}
function continuationHud(s){
 if(!inContinuation())return;
 game.toggleAttribute('data-portal-insert',Boolean(s.knobShot));
 const duel=s.phase===4&&s.cameraProfile==='INDOOR_DUEL';
 $('continuation-status').hidden=s.ready;
 if(!s.ready){$('continuation-status').textContent='La tana di Evy… '+Math.round(s.loadingProgress??0)+'%';return;}
 markIndex(storyEntry('evy',{demo:s.phase}));
 const title=s.phase===4?'DUELLO NELLA TANA':s.phase===5?'IL CORRIDOIO':'LA TANA DI EVY';
 const label=s.activeDialogue?'Continua':duel?'Colpisci':s.inspectFocusId?'Interagisci':s.activeInteractable?.label?'Guarda':'Interagisci';
 if(continuationContext!==title+'|'+label){
  continuationContext=title+'|'+label;
  chapter.textContent=$('console-phase').textContent=title;
  continuityControls(true,label,duel);
 }
 const opponent=$('continuation-opponent');opponent.hidden=!duel;
 if(duel){const life=Math.round(clamp(s.evyHp,0,100));opponent.setAttribute('aria-label','Evy · salute '+life+'%');opponent.style.setProperty('--opponent-hp',life+'%');}
 if(duel){display.show(true);display.paint({health:s.ignazioHp,lives:s.ignazioHp>66?3:s.ignazioHp>33?2:s.ignazioHp>=10?1:0});}
 else display.show(false);
 const line=s.activeDialogue??(s.activeBark?{speaker:'Evy',text:s.activeBark}:null);
 const signature=line?line.speaker+'|'+line.text:'';
 if(signature!==continuationDialogue){
  continuationDialogue=signature;
  if(line)say(line.text,Infinity,line.speaker==='Evy'?evySpeaker:playerSpeaker);
  else {caption.hidden=true;captionUntil=0;}
 }
 if(!paused){
  if(!line&&s.inspectFocusId)prompt(s.inspectToast||'A / B · Chiudi il dettaglio');
  else if(!line&&s.activeInteractable)prompt('A · '+s.activeInteractable.label);
  else prompt('');
 }
 if(s.demoCompleted){
  // Finish the original door beat; transfer once, outside the render callback.
  queueMicrotask(()=>{if(inContinuation()&&continuation?.completed)beginNight('demo6-5');});
 }
}
let nightDefeat=null;
function beginNight(id){
 nightDefeat=null;
 if(!night||!nightById(id))return;
 paused=false;crossing=false;fade.classList.remove('on');lids.classList.remove('on');
 setPhase('night');night.start(id);wakeSound();
}
function paintNightControls(entry){
 const flying=entry.mode==='flight';
 chapter.textContent=$('console-phase').textContent=entry.label.toUpperCase();
 act.setAttribute('aria-disabled','false');brake.setAttribute('aria-disabled',String(!flying));dpad.setAttribute('aria-disabled','false');
 const a=flying?'Spara':'Interagisci',b=flying?'Schiva':'Inattivo';
 $('a-label').textContent=a;$('b-label').textContent=b;$('b-key').textContent=flying?'X':'—';
 act.setAttribute('aria-label','Tasto A: '+a);brake.setAttribute('aria-label','Tasto B: '+b);
 keys.textContent=flying?'Croce · pilota | A · fuoco | B · schiva':'Croce · muoviti | A · interagisci';
 if(flying){display.player(evySpeaker);display.show(true);display.paint({health:100,lives:3});}
 else{display.show(false);display.player(playerSpeaker);}
 display.hideGo();caption.hidden=true;hint.hidden=true;
}
function nightScore(){
 const s=night?.state;
 if(!s||s.ended)return null;
 if(s.mode==='flight')return 'combat'; // safe temporary cue until the new Evy master
 if(s.kind==='outbound')return s.event==='ignition'?'combat':'evy';
 return s.kind==='portal'?null:s.event==='ignition'?'combat':'evy';
}
function nightFonembalo(i){
 if(muted||sound.c?.state!=='running'||!Number.isInteger(i))return;
 // Evy repeats the recognizable F/A/upper-G contour, with hesitant semitones.
 const notes=[53,69,69,68,67,79,78,72,69,65],n=notes[i];if(n==null)return;
 const c=sound.c,t=c.currentTime,f=440*2**((n-69)/12);
 for(const [ratio,vol,decay] of [[1,.105,.56],[2,.024,.29],[2.96,.019,.36],[4.04,.011,.14]]){
  const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*ratio;
  o.detune.value=i===3?-17:i===6?13:0;
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.014);
  g.gain.exponentialRampToValueAtTime(.0001,t+decay);
  o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+decay+.015);
  o.onended=()=>{o.disconnect();g.disconnect()};
 }
}
function nightIgnition(){
 if(muted||sound.c?.state!=='running')return;
 const c=sound.c,t=c.currentTime,g=c.createGain(),o=c.createOscillator(),f=c.createBiquadFilter();
 o.type='sawtooth';f.type='lowpass';f.frequency.setValueAtTime(180,t);f.frequency.exponentialRampToValueAtTime(60,t+.48);
 o.frequency.setValueAtTime(69,t);o.frequency.exponentialRampToValueAtTime(35,t+.49);
 g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.24,t+.022);g.gain.exponentialRampToValueAtTime(.001,t+.51);
 o.connect(f);f.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.52);o.onended=()=>{o.disconnect();g.disconnect();f.disconnect()};
}

function continuationFailed(){
 $('continuation-status').hidden=true;continuityControls(false);
 const done=$('finish');done.querySelector('h2').textContent='La tana non si è caricata.';
 done.querySelector('p').textContent='Puoi riprovare il raccordo senza ricaricare il gioco.';
 $('restart').textContent='Riprova';done.hidden=false;
}
function missionSound(kind){
 if(kind==='fonembalo')return;
 if(kind!=='type'){
  if(kind==='guard-shot')fxCafe('shot');
  else if(kind==='debris'||kind==='pov'||kind==='landing'||kind==='enemy-shot'||kind==='heavy-shot'||kind==='launch'){
   fxCafe(kind==='pov'?'scrape':'rumble');
   if(kind==='landing')fxCafe('impact');
   if(kind==='enemy-shot'||kind==='heavy-shot')fxCafe('shot');
  }else if(kind==='rift'){fxCafe('rumble');fxCafe('phone');}
  else fxCafe(({hit:'impact',bounce:'impact',drop:'scrape',parry:'cassa',shot:'shot',clear:'cassa',tell:'scrape',alarm:'phone'})[kind]??'scrape');
  return;
 }
 if(muted||sound.c?.state!=='running')return;
 const c=sound.c,t=c.currentTime,o=c.createOscillator(),v=c.createGain();o.type='triangle';
 o.frequency.setValueAtTime(810,t);o.frequency.exponentialRampToValueAtTime(140,t+.029);
 v.gain.setValueAtTime(.034,t);v.gain.exponentialRampToValueAtTime(.0001,t+.043);
 o.connect(v);v.connect(c.destination);o.start();o.stop(t+.045);
}
function updateSpots(){
 const all=[];
 if(!crossing&&!paused&&$('modal').hidden){
  if(phase==='room'){
   const active=modeTarget?.interaction;
   if(active)all.push(['floor-action','',active.ground.x,.05,active.ground.z]);
  }else if(phase==='office'){
   const t=modeTarget?.interaction?.ground;if(t)all.push(['floor-action','',t.x,.05,t.z]);
  }else if(phase==='street'&&!officeReturn){
   const own=fleet.get(town.ownCar),vehicle=modeTarget?.entry??modeTarget?.nearby;
   if(vehicle!==town.ownCar&&!cafeVisited&&!postAurora)all.push(['own-car-beacon','',own.x,.60,own.z,town.ownCar]);
   if(vehicle){
    const d=vehiclePosition(vehicle);
    all.push(['vehicle-action','',d.x,.56,d.z,vehicle]);
   }
   if(postAurora)all.push(['work-door','Ingresso · Ufficio',workDoor.x,.32,workDoor.z]);
   else all.push(['cafe-door','Ingresso · Caffè Aurora',town.destination.x,.28,town.destination.z]);
   for(const p of streetRescue.activeWarnings())all.push(['counter','!',p.x,.28,p.z+.65,null,p.id]);
   for(const p of streetRescue.state().pedestrians)if(p.health>0&&p.health<100&&distance(pos,p)<5){
    all.push(['street-health',String(p.health),p.x,.27,p.z+.72,null,p.id]);
   }
  }else if(phase==='street'&&officeReturn===2){
   all.push(['home-door','Ingresso · Casa',goHomePoint.x,.29,goHomePoint.z]);
  }else if(phase==='cafe'){
   const leaving=aurora.state().phase==='served',o=leaving?aurora.exit:aurora.register;
   const kind=modeTarget?.interaction?modeTarget.kind:'goal-cafe';
   all.push(kind==='goal-cafe'?[kind,leaving?'Uscita':'Cassa',o.x,.25,o.z]:['floor-action','',o.x,.05,o.z]);
  }else if(phase==='drive'){const d=parkTarget();all.push(['arrive',postAurora?'Parcheggio · Ufficio':'Parcheggio · Caffè Aurora',d.x,.28,d.z]);}
 }
 for(const e of spots.values())e.hidden=true;
 for(const [kind,label,x,y,z,entry,suffix] of all){
  if(phase==='street'&&entry&&entry!==town.ownCar&&distance(pos,vehiclePosition(entry))>3.9)continue;
  const v=B.Vector3.TransformCoordinates(new B.Vector3(x,y,z),scene.getTransformMatrix());
  if(!Number.isFinite(v.x)||v.z< -1.001||v.z>1.001||Math.abs(v.x)>.94||Math.abs(v.y)>.93)continue;
  const marker=['vehicle-action','own-car-beacon','floor-action'].includes(kind);
  const key=marker?kind:kind==='street-health'?'street-health'+suffix:suffix===undefined?label:label+suffix;
  let e=spots.get(key);
  if(!e){e=document.createElement('span');e.className='hotspot'+(marker?' '+kind:kind==='counter'?' counter':kind==='street-health'?' street-health':'');e.innerHTML='<b>A</b><span></span>';e.lastChild.textContent=label;$('spots').append(e);spots.set(key,e);}
  const live=kind==='vehicle-action'||kind==='floor-action'||(kind!=='goal-cafe'&&modeTarget?.kind===kind&&(!entry||modeTarget.entry===entry));
  if(kind==='street-health'){e.lastChild.textContent='';e.style.setProperty('--npc-life',label+'%');}
  e.style.left=(marker||kind==='counter'||kind==='street-health')?((v.x+1)*50)+'%':'clamp(73px,'+((v.x+1)*50)+'%,calc(100% - 73px))';e.style.top=((1-v.y)*50)+'%';
  e.firstChild.textContent=phase==='drive'&&classicDrive()?'↑':'A';e.firstChild.hidden=!live;e.classList.toggle('live',live);e.hidden=false;
 }
}
function releasePointer(e){
 if(inContinuation())for(const k of ['a','b'])if(continuationPointer[k]===e.pointerId){continuation.release(k,e.type==='pointerup');continuationPointer[k]=null;}
 if(touch.id===e.pointerId)releaseCross();battleHeld.delete(e.pointerId);
 brakes.delete(e.pointerId);if(!brakes.size)brake.classList.remove('held');
 gas.delete(e.pointerId);
 if(!gas.size)act.classList.remove('held');
}
function trackCross(clientX,clientY){
 const r=dpad.getBoundingClientRect(),rx=clientX-r.left-r.width/2,ry=r.top+r.height/2-clientY;
 const d=Math.hypot(rx,ry),inner=r.width*.105,full=r.width*.415;
 const strength=clamp((d-inner)/(full-inner),0,1);
 const wasUp=touch.y>.57;
 touch.x=d?rx/d*strength:0;touch.y=d?ry/d*strength:0;
 if(phase==='drive'&&classicDrive()&&!wasUp&&touch.y>.57)exitIntent=true;
 paintCross();
}
const crossAvailable=()=>dpad.getAttribute('aria-disabled')!=='true'&&!paused&&!crossing&&$('modal').hidden&&touch.id===null;
const nativeTouchEvents='ontouchstart' in window;
const nativeId=finger=>'touch:'+finger.identifier;
function trackedFinger(list){
 if(typeof touch.id!=='string')return null;
 return Array.from(list).find(f=>nativeId(f)===touch.id)??null;
}
// Once touchstart's default is canceled, read TouchEvents directly instead
// of depending on which compatibility PointerEvents Safari chooses to emit.
dpad.addEventListener('touchstart',e=>{
 if(e.cancelable)e.preventDefault();
 const f=e.changedTouches[0];
 if(!f||!crossAvailable())return;
 wakeSound();touch.id=nativeId(f);trackCross(f.clientX,f.clientY);
},{passive:false});
dpad.addEventListener('touchmove',e=>{
 if(e.cancelable)e.preventDefault();
 const f=trackedFinger(e.changedTouches);
 if(f)trackCross(f.clientX,f.clientY);
},{passive:false});
for(const event of ['touchend','touchcancel'])dpad.addEventListener(event,e=>{
 if(trackedFinger(e.changedTouches))releaseCross();
},{passive:true});
dpad.addEventListener('pointerdown',e=>{
 if((nativeTouchEvents&&e.pointerType==='touch')||!crossAvailable()||(e.pointerType==='mouse'&&e.button!==0))return;
 e.preventDefault();wakeSound();touch.id=e.pointerId;
 try{dpad.setPointerCapture(e.pointerId)}catch{}
 trackCross(e.clientX,e.clientY);
});
dpad.addEventListener('lostpointercapture',releasePointer);
window.addEventListener('pointermove',e=>{
 if(touch.id!==e.pointerId)return;
 if(e.pointerType==='mouse'&&e.buttons===0){releasePointer(e);return}
 trackCross(e.clientX,e.clientY);
},{capture:true});
for(const k of ['pointerup','pointercancel'])window.addEventListener(k,e=>{night?.release('a',e.pointerId);night?.release('b',e.pointerId);releasePointer(e);},{capture:true});
$('controls').addEventListener('contextmenu',e=>e.preventDefault());
act.addEventListener('pointerdown',e=>{
 if((!(phase==='drive'&&classicDrive())&&!(phase==='evy'&&mission.state.stage==='flight'))||paused||crossing||!$('modal').hidden||(e.pointerType==='mouse'&&e.button!==0))return;
 if(e.cancelable)e.preventDefault();wakeSound();if(phase==='evy')mission.attack('a');gas.add(e.pointerId);gasPulse=.10;act.classList.add('held');
 try{act.setPointerCapture(e.pointerId)}catch{}
});
act.addEventListener('lostpointercapture',releasePointer);
brake.addEventListener('pointerdown',e=>{
 if(phase!=='drive'||paused||crossing||!$('modal').hidden||(e.pointerType==='mouse'&&e.button!==0))return;
 if(e.cancelable)e.preventDefault();wakeSound();
 if(introVehicleFireEnabled){driveFire();return;}
 brakes.add(e.pointerId);brakePulse=.19;brake.classList.add('held');
 try{brake.setPointerCapture(e.pointerId)}catch{}
});
brake.addEventListener('lostpointercapture',releasePointer);
const recentCafeTap=new Map();
function pressBattle(key,id,route){
 const withOther=[...battleHeld.entries()].some(([k,v])=>k!==id&&v===('a'===key?'b':'a'));
 battleHeld.set(id,key);
 route(withOther?'ab':key);
}
for(const [el,key] of [[act,'a'],[brake,'b']])el.addEventListener('pointerdown',e=>{
 if(phase==='night'){
  if(!paused&&$('modal').hidden&&el.getAttribute('aria-disabled')!=='true'&&!(e.pointerType==='mouse'&&e.button!==0)){
   e.preventDefault();wakeSound();night.press(key,e.pointerId);
   try{el.setPointerCapture(e.pointerId)}catch{}
  }
  return;
 }
 if(inContinuation()){
  if(!paused&&$('modal').hidden&&el.getAttribute('aria-disabled')!=='true'&&!(e.pointerType==='mouse'&&e.button!==0)){
   e.preventDefault();wakeSound();continuationPointer[key]=e.pointerId;continuation.press(key);
   try{el.setPointerCapture(e.pointerId)}catch{}
  }
  return;
 }
 const evy=phase==='evy'&&mission.state.stage==='fight',townFight=phase==='street'&&!modeTarget?.kind;
 if(!(evy||fighting()||townFight)||paused||crossing||paper.opened||!$('modal').hidden||(e.pointerType==='mouse'&&e.button!==0))return;
 if(e.cancelable)e.preventDefault();wakeSound();const now=performance.now();
 if(evy)lastMissionTap[key]=now;else recentCafeTap.set(key,now);
 pressBattle(key,e.pointerId,evy?k=>mission.attack(k):townFight?queueTopDown:queueCafeInput);
});
brake.addEventListener('click',e=>{if(phase==='night'){if(e.detail===0&&brake.getAttribute('aria-disabled')!=='true')night.tap('b');return;}if(inContinuation()){if(e.detail===0)continuation.tap('b');return;}if(!$('modal').hidden)dismiss(false);else if(phase==='drive'){if(!e.detail&&!paused&&!crossing){if(introVehicleFireEnabled)driveFire();else{wakeSound();brakePulse=.19;}}}else if(phase==='street'){if(modeTarget?.kind)streetFoot('voice');else if(!e.detail||performance.now()-(recentCafeTap.get('b')??-Infinity)>850)queueTopDown('b');}else if(phase==='evy'){if(!paused&&(!e.detail||performance.now()-lastMissionTap.b>780))mission.attack('b');}else if(fighting()){if(!e.detail||performance.now()-(recentCafeTap.get('b')??-Infinity)>850)queueCafeInput('b');}else if(phase!=='drive')togglePause()});
act.addEventListener('click',e=>{if(phase==='night'){if(e.detail===0)night.tap('a');return;}if(inContinuation()){if(e.detail===0)action();return;}if(phase==='street'&&!modeTarget?.kind&&e.detail&&performance.now()-(recentCafeTap.get('a')??-Infinity)<850)return;if(phase==='evy'&&mission.state.stage==='fight'&&e.detail&&performance.now()-lastMissionTap.a<780)return;if(phase==='drive'){if(!classicDrive())action();else if(!e.detail&&!paused&&!crossing)gasPulse=.14;return;}if(!fighting()||!e.detail||performance.now()-(recentCafeTap.get('a')??-Infinity)>850)action();});btn.addEventListener('click',()=>startGame());
function jumpIndex(id,test){
 if(!room||!mission||!storyIndex.visible)return;
 if(nightById(id)){if(storyIndex.inGame)storyIndex.close();setDevRun(test);clearInput();beginNight(id);return;}
 if(storyIndex.inGame)storyIndex.close();
 setDevRun(test);clearInput();paper.resetLog();
 if(id==='wake'){startGame(test);return;}
 const start={
  v:1,at:1,phase:'room',pos:room.spawn,heading:{x:1,z:0},health:100,lives:3,
  visited:false,afterAurora:false,officeReturn:0,log:[]
 };
 const early=['room','street','drive','cafe','unrest','aftermath','office','return','brawl','home'];
 if(early.includes(id)){
  if(id==='street'||id==='drive'){start.phase=id;start.pos=town.spawn;}
  if(id==='cafe'||id==='office'){start.phase=id;start.pos=id==='cafe'?aurora.spawn:office.spawn;start.visited=id==='office';}
  if(['unrest','aftermath','return','brawl'].includes(id)){
   start.phase='street';start.visited=start.afterAurora=true;
   start.pos=id==='return'?workDoor.exit:id==='brawl'?goHomePoint:afterAuroraSpawn;
   if(id==='return'||id==='brawl')start.officeReturn=1;
  }
  if(id==='home'){start.officeReturn=2;start.returnedHome=true;start.pos=homeApproach;}
  restoreCheckpoint(start);
  if(id==='unrest'){
   auroraCliff.reset();auroraCliff.start();cafeCliffBeat=1;setPhase('unrest');camSwitch=true;cameraAim(.1);
   fxCafe('rumble');say('Un boato. La strada davanti all’Aurora non è più quella di prima.',3.1);
  }
  if(id==='brawl'){
   const all=fleet.entries.map(e=>vehicleFootprint(vehiclePosition(e),fleet.get(e).hull));
   const visible=fleet.entries.filter(e=>!isForegroundCar(vehiclePosition(e))).map(e=>vehicleFootprint(vehiclePosition(e),fleet.get(e).hull));
   const clear=(x,z)=>canBrawlStand(x,z,false,visible);
   const live=(x,z)=>canBrawlStand(x,z,true,all);
   const plan=planAlleyEntry(goHomePoint,clear,()=>0,live,true);
   if(plan){alleyFight.reset(plan.spawns,plan.stone);beginBrawl(plan.player);}
   else beginBrawl(goHomePoint);
  }
  return;
 }
 const demo=id.startsWith('demo6-')?Number(id.slice(6)):0;
 const stage=demo?'demo6':id==='reveal'?'writing':id==='bunker'?'office':id;
 // Keep the new run isolated from the saved one; the prior game world's
 // furniture / traffic are reset before entering a cinematic or arena.
 indexBootstrapping=true;
 try{
  restoreCheckpoint({...start,phase:'room',visited:true,officeReturn:2,returnedHome:true,pos:homeApproach});
  beginEvyScene(stage,false,{fromEvyIntro:id==='reveal',demo6Phase:demo||1});
  if(id==='deal'){
   const s=mission.state;s.p.x=CLIENT_DESK;s.p.y=119;s.bunker.dealBeat=0;
   say(dealLines[0][1],2.20,dealLines[0][0]==='chank'?clientSpeaker:evySpeaker);
  }
 }finally{indexBootstrapping=false;}
 markIndex(id);
}
$('restart').addEventListener('click',()=>{if(inContinuation()&&continuation.failed){$('restart').textContent='Rigioca l’introduzione';continuation.leave();startContinuation();}else startGame();});$('retry-checkpoint').addEventListener('click',()=>{
 if(nightDefeat){const id=nightDefeat;nightDefeat=null;vitals.retry(runClock);defeated=false;beginNight(id);}
 else recoverAtCheckpoint(true);
});
$('modalClose').addEventListener('click',()=>dismiss(true));$('modalCancel').addEventListener('click',()=>dismiss(false));$('sound').addEventListener('click',toggleMute);
$('narration-voice').addEventListener('click',()=>{
 if(voice.toggle()&&!muted&&!caption.hidden){
  const n=$('caption-name').textContent.trim();
  if(n)voice.speak([narratorSpeaker,playerSpeaker,evySpeaker,clientSpeaker,turokSpeaker].find(s=>s.name===n)??{name:n},$('caption-words').textContent);
 }
});
window.addEventListener('keydown',e=>{
 if(storyIndex.visible){
  if(e.code==='Escape'&&storyIndex.inGame&&!e.repeat){e.preventDefault();storyIndex.close();return;}
  if((e.code==='Enter'||e.code==='Space')&&$('start').contains(e.target)&&e.target instanceof HTMLButtonElement)return;
  if(e.code==='Tab'&&storyIndex.inGame){
   const controls=[...$('start').querySelectorAll('button:not(:disabled)')].filter(el=>el.offsetParent);
   const first=controls[0],last=controls.at(-1),at=document.activeElement;
   if(e.shiftKey&&(at===first||!controls.includes(at))){e.preventDefault();last?.focus();}
   if(!e.shiftKey&&at===last){e.preventDefault();first?.focus();}
   return;
  }
  if(e.code==='Tab')return;
  if(storyIndex.inGame||$('start').dataset.dev==='true'){if(e.code==='Enter'||e.code==='Space')e.preventDefault();return;}
 }
 if(paper.opened){
  if(['Escape','KeyP'].includes(e.code)&&!e.repeat){e.preventDefault();paper.close();}
  if(e.code==='Tab'){
   const buttons=[...$('console-paper').querySelectorAll('button:not(:disabled)')].filter(el=>el.offsetParent);
   const first=buttons[0],last=buttons.at(-1),focus=document.activeElement;
   if(e.shiftKey&&focus===first){e.preventDefault();last?.focus();}
   else if(!e.shiftKey&&focus===last){e.preventDefault();first?.focus();}
  }
  return;
 }
 if((e.target===$('console-start')||e.target===$('console-select')||e.target===$('resume-saved')||e.target===$('modalClose')||e.target===$('modalCancel'))&&['Enter','Space'].includes(e.code))return;

 if(phase==='night'&&['KeyE','Enter','Space','KeyX'].includes(e.code)){
  e.preventDefault();
  if(!e.repeat&&!paused){wakeSound();if(e.code!=='KeyX'||brake.getAttribute('aria-disabled')!=='true')night.press(e.code==='KeyX'?'b':'a',e.code);}
  return;
 }
 if(inContinuation()&&['KeyE','Enter','Space','ControlRight','ControlLeft','KeyX','KeyG','KeyQ','KeyC'].includes(e.code)){
  e.preventDefault();if(e.repeat)return;
  if(continuation.completed&&['KeyE','Enter','Space'].includes(e.code)){startGame();return;}
  if(e.code==='KeyQ'||e.code==='KeyC'){continuation.rotate(e.code==='KeyQ'?-.27:.27);return;}
  wakeSound();continuation.press(e.code==='KeyX'?'b':e.code==='KeyG'?'g':'a');return;
 }
 const fightEvy=phase==='evy' &&mission.state.stage==='fight';
 const fightTop=phase==='street'&&!modeTarget?.kind;
 if(!e.repeat&&!paused&&!crossing&&(fighting()||fightEvy||fightTop)&&['KeyG','KeyX','AltLeft','AltRight','KeyE','Enter','Space'].includes(e.code)){
  const key=['KeyX','AltLeft','AltRight'].includes(e.code)?'b':'a',route=fightEvy?k=>mission.attack(k):fightTop?queueTopDown:queueCafeInput;
  e.preventDefault();if(e.code==='KeyG')route('ab');else pressBattle(key,e.code,route);return;
 }
 if((e.ctrlKey&&!e.code.startsWith('Control'))||e.metaKey||e.altKey)return;
 const k=e.code;
 if(phase==='drive'&&classicDrive()&&!e.repeat&&!paused&&!crossing&&dirMap[k]==='up')exitIntent=true;
 if(phase==='drive'&&classicDrive()&&k==='Space'){e.preventDefault();if(!paused&&!crossing){wakeSound();gas.add(k);act.classList.add('held');}return;}
 if(phase==='evy'&&k==='KeyX'){e.preventDefault();if(!e.repeat&&!paused)mission.attack('b');return;}
 if(phase==='evy'&&mission.state.stage==='flight'&&['KeyE','Space','Enter'].includes(k)){e.preventDefault();if(!paused&&!e.repeat){wakeSound();gas.add(k);mission.attack('a');}return;}
 if(phase==='inspect'&&k==='KeyX'){e.preventDefault();if(!e.repeat)dismiss(false);return;}
 if(phase==='street'&&k==='KeyX'&&$('modal').hidden){e.preventDefault();if(!e.repeat)streetFoot('voice');return;}
 if(phase==='drive'&&k==='KeyX'){e.preventDefault();if(!e.repeat&&!paused&&!crossing){if(introVehicleFireEnabled)driveFire();else{wakeSound();brakes.add(k);brakePulse=.19;}}return;}
 if(phase==='drive'&&['ShiftLeft','ShiftRight'].includes(k)){e.preventDefault();brakes.add(k);}
 else if(dirMap[k]){e.preventDefault();if(!paused&&dpad.getAttribute('aria-disabled')!=='true')down.add(dirMap[k]);}
 else if(!e.repeat&&['KeyE','Enter','Space','ControlRight','ControlLeft'].includes(k)){e.preventDefault();action()}
 else if(!e.repeat&&k==='KeyM'){e.preventDefault();toggleMute()}
 else if(!e.repeat&&['Escape','KeyP'].includes(k)){e.preventDefault();if(!$('modal').hidden)dismiss(false);else togglePause()}
});
window.addEventListener('keyup',e=>{night?.release(e.code==='KeyX'?'b':'a',e.code);if(inContinuation()&&['KeyE','Enter','Space','ControlRight','ControlLeft','KeyX'].includes(e.code))continuation.release(e.code==='KeyX'?'b':'a');battleHeld.delete(e.code);if(dirMap[e.code])down.delete(dirMap[e.code]);brakes.delete(e.code);gas.delete(e.code);if(!gas.size)act.classList.remove('held')});
let continuationOrbit=null;
canvas.addEventListener('pointerdown',e=>{if(!inContinuation()||e.button!==0)return;continuationOrbit={id:e.pointerId,x:e.clientX};try{canvas.setPointerCapture(e.pointerId)}catch{};});
canvas.addEventListener('pointermove',e=>{if(continuationOrbit?.id!==e.pointerId)return;continuation.rotate((e.clientX-continuationOrbit.x)*.0065);continuationOrbit.x=e.clientX;});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(continuationOrbit?.id===e.pointerId)continuationOrbit=null;});
window.addEventListener('blur',()=>{clearInput();sound.run(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();sound.run(false);voice.stop();}});
run().catch(error=>window.dispatchEvent(new CustomEvent('twinverse-boot-error',{detail:error})));
