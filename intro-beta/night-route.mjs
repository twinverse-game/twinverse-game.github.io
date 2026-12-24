// Post-Demo 6 route. The native director ends on its door close; no
// standalone beta, iframe, external route, or old second level is opened.
import {createNightGround} from './night-ground.mjs?v=r130';
import {createNightFlight,EXPERT_HOME_BLEND,EXPERT_WARP_END} from './night-flight.mjs?v=r130';

export const NIGHT_STAGES = Object.freeze([
 {id:'demo6-5',kind:'outbound',label:'Spazioporto',mode:'ground'},
 {id:'night-ai',kind:'ai',label:'Lo Stretto di AY',mode:'flight'},
 {id:'night-ludubo',kind:'ludubo',label:'Lùdubo',mode:'ground'},
 {id:'night-expert',kind:'expert',label:'L’Esperto',mode:'flight'},
 {id:'night-home',kind:'home',label:'Ritorno allo Spazioporto',mode:'ground'},
 {id:'night-portal',kind:'portal',label:'Funziona troppo!',mode:'ground'}
]);
export const nightById=id=>NIGHT_STAGES.find(q=>q.id===id);

export function createNightRoute({screen,frame,onStage,onEnd,onEvent,onDialogue,onInputMode,isPaused,axes,nativeLair=null,reduced=false}){
 const ctx=screen.getContext('2d',{alpha:false});
 const bezel=frame.querySelector('[data-night-bezel]');
 const hold={a:new Set(),b:new Set()};
 let pending={a:false,b:false},record=null,component=null,next=false,pulse=0,stageEvent='',ended=false,homePreview=null,landingLayer=null,nextPayload=null;
 function start(id,prepared=null,payload=null){
  const entry=nightById(id);
  if(!entry)throw new Error('Paragrafo non riconosciuto');
  clear();next=false;ended=false;pulse=0;stageEvent='';
  record=entry;screen.hidden=false;
  if(entry.kind==='home'||entry.kind==='portal')nativeLair?.preload();else nativeLair?.dispose();
  component=prepared??make(entry,payload);homePreview=null;nextPayload=null;
  onStage(entry);
  paint();
 }
 function make(entry,payload=null){
  const options={nativeLair,roomLead:payload?.roomLead??0,onFinish(data){next=true;nextPayload=data??null;},onEvent(type,payload){event(type,payload)},onCue(type){event(type)},onDialogue,reduced,variant:'arcade',externalDialogue:true,externalVitals:true};
  return (entry.mode==='ground'?createNightGround:createNightFlight)(entry.kind,options);
 }
 function event(type,payload){
  if(type==='ignition'&&stageEvent!=='ignition'){
   stageEvent='ignition';if(!reduced)pulse=.21;
  }
  onEvent?.(type,payload,record);
 }
 function clear(){hold.a.clear();hold.b.clear();pending.a=pending.b=false}
 function stop(){nativeLair?.dispose();record=null;component=null;homePreview=null;next=false;ended=false;pulse=0;clear();screen.hidden=true;bezel.style.transform=''}
 function press(k,id){if(!record||ended||isPaused()||!hold[k]||hold[k].has(id))return false;hold[k].add(id);pending[k]=true;return true}
 function release(k,id){hold[k]?.delete(id)}
 function tap(k){const ok=press(k,k);release(k,k);return ok}
 function paint(){
  if(!component||!record)return;
  const {width,height,top}=screen.getBoundingClientRect();
  if(record.mode==='flight'&&component.state.dialogue){
   const el=screen.ownerDocument.getElementById('caption'), box=el?.getBoundingClientRect();
   component.setCaptionLimit?.(box&&box.height>0?(box.top-top)/height:.80);
  }
  const dpr=Math.min(1.6,globalThis.devicePixelRatio||1);
  const dw=Math.max(1,Math.round(width*dpr)),dh=Math.max(1,Math.round(height*dpr));
  if(screen.width!==dw||screen.height!==dh){screen.width=dw;screen.height=dh;}
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#0e0b18';ctx.fillRect(0,0,dw,dh);
  ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
  component.draw(ctx,dw/dpr,dh/dpr);
  if(homePreview&&record.kind==='expert'){
   landingLayer??=screen.ownerDocument.createElement('canvas');
   if(landingLayer.width!==dw||landingLayer.height!==dh){landingLayer.width=dw;landingLayer.height=dh;}
   const b=landingLayer.getContext('2d',{alpha:false});
   b.setTransform(dpr,0,0,dpr,0,0);homePreview.draw(b,dw/dpr,dh/dpr);
   const q=Math.max(0,Math.min(1,(component.state.time-EXPERT_HOME_BLEND)/(EXPERT_WARP_END-EXPERT_HOME_BLEND-.09)));
   ctx.globalAlpha=q*q*(3-2*q);ctx.drawImage(landingLayer,0,0,dw/dpr,dh/dpr);
  }
  ctx.restore();
 }
 function frameTick(dt){
  if(!record||!component)return;
  if(!ended&&!isPaused()){
   const direction=axes();if(record.mode==='flight')direction.y=-direction.y;
   const input={...direction,a:hold.a.size>0||pending.a,b:hold.b.size>0||pending.b,aPressed:pending.a,bPressed:pending.b};
   pending.a=pending.b=false;
   component.tick(Math.min(.05,dt),input);
   const state=component.state;
   if(record.kind==='expert'&&state.stage==='warp'&&state.time>=EXPERT_HOME_BLEND){
    homePreview??=make(nightById('night-home'));homePreview.tick(Math.min(.05,dt),{});
   }
   onInputMode?.(record,state?.stage,state);
   if(pulse>0){pulse=Math.max(0,pulse-dt);const elapsed=.21-pulse;
    const xy=elapsed<.035?[3,-1]:elapsed<.07?[-3,1]:elapsed<.105?[2,0]:elapsed<.14?[-1,0]:[0,0];
    bezel.style.transform=`translate(${xy[0]}px,${xy[1]}px)`;
   }
   if(next){
    const n=NIGHT_STAGES[NIGHT_STAGES.indexOf(record)+1];
    if(n){start(n.id,n.kind==='home'?homePreview:null,nextPayload);return;}
    next=false;ended=true;clear();onEnd?.();
   }
  }
  paint();
 }
 return {start,stop,clear,press,release,tap,frame:frameTick,get state(){return record?{...record,beat:component?.state??{},event:stageEvent,ended}:null}};
}
