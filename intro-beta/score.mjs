/* Approved arrangements. This only handles the new score: existing sound
   effects, speech and the continuation's music remain on their own tracks. */
const CUES=Object.freeze({
 alarm:{volume:.31},
 morning:{file:'score-ignazio-mattino.mp3',volume:.29},
 ignazio:{file:'score-ignazio.mp3',volume:.29},
 evy:{file:'score-evy.mp3',volume:.30},
 combat:{file:'score-combat.mp3',volume:.35},
});
const IGNAZIO_CALM=new Set(['room','inspect','street','drive','arrival','cafe','office','returning']);
const EVY=new Set(['boarding','arrive','port','office','deal','warp','lair','reprise','demo6','safe']);
const COMBAT=new Set(['fight','launch','flight','escape']);
export function scoreCueForScene({phase,stage,retry,demoPhase,reveal,ignazioAction=false,wakeCue=null}){
 if(phase==='title')return null;
 if(phase==='wake')return wakeCue;
 if(phase==='brawl'||ignazioAction)return 'ignazio';
 if(IGNAZIO_CALM.has(phase))return 'morning';
 if(phase==='unrest')return undefined;
 if(phase!=='evy')return undefined; // transitional or end-card: retain current cue
 if(stage==='retry')stage=retry;
 if(stage==='writing')return reveal?'combat':'morning';
 // Ignazio hears Evy playing in the room, not the non-diegetic score.
 if(stage==='demo6')return demoPhase===4?'combat':demoPhase===5?'evy':null;
 return COMBAT.has(stage)?'combat':EVY.has(stage)?'evy':undefined;
}
const fadeIn=.50,fadeOut=.55;
const own=(o,k)=>Object.hasOwn(o,k);
export function createAdaptiveScore(){
 let ctx=null,bus=null,opened=false,ownedCtx=false,disposed=false,volume=-1;
 let desired=null,muted=false,paused=false,dialogue=false,voice=null;
 const positions=new Map(),assets=new Map(),pending=new Map(),failures=new Set(),fading=new Set();
 const heard=()=>!disposed&&opened&&ctx?.state==='running'&&!muted&&!paused&&!document.hidden&&desired;
 function ramp(param,target,seconds){
  const t=ctx.currentTime;
  if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
  else {const v=param.value;param.cancelScheduledValues(t);param.setValueAtTime(v,t);}
  param.linearRampToValueAtTime(target,t+seconds);
 }
 function stopVoice(seconds=fadeOut,remember=false){
  if(!voice)return;
  const old=voice;voice=null;fading.add(old);
  const t=ctx.currentTime;
  if(remember)positions.set(old.cue,((t-old.at+old.offset)%old.duration+old.duration)%old.duration);
  else positions.delete(old.cue);
  ramp(old.gain.gain,0,seconds);
  try{old.source.stop(t+seconds+.008);}catch{}
 }
 function start(cue,buffer){
  let offset=positions.get(cue)??0;
  if(buffer.duration-offset<.14)offset=0;
  const source=ctx.createBufferSource(),gain=ctx.createGain(),at=ctx.currentTime;
  source.buffer=buffer;source.loop=true;source.loopStart=0;source.loopEnd=buffer.duration;
  gain.gain.value=0;
  source.connect(gain);gain.connect(bus);
  source.onended=()=>{for(const tail of fading)if(tail.source===source)fading.delete(tail);source.disconnect();gain.disconnect();};
  source.start(at,offset);
  ramp(gain.gain,CUES[cue].volume,fadeIn);
  voice={cue,source,gain,at,offset,duration:buffer.duration};
 }
 function load(cue){
  if(assets.has(cue)||pending.has(cue)||failures.has(cue)||disposed)return;
  if(cue==='alarm'){
   const sr=ctx.sampleRate,b=ctx.createBuffer(1,Math.round(sr*1.18),sr),a=b.getChannelData(0);
   for(let i=0;i<a.length;i++){
    const t=i/sr,q=t<.30?t:t-.30;
    if(q<0||q>.21)continue;
    const envelope=Math.min(1,q/.019)*Math.min(1,(.21-q)/.075);
    a[i]=envelope*(.30*Math.sin(2*Math.PI*920*t)+.18*Math.sin(2*Math.PI*1420*t)+.075*Math.sin(2*Math.PI*1860*t));
   }
   assets.set(cue,b);return;
  }
  const url=new URL('./'+CUES[cue].file,import.meta.url);
  const c=ctx;
  const promise=fetch(url).then(r=>{
   if(!r.ok)throw Error('HTTP '+r.status);
   return r.arrayBuffer();
  }).then(data=>new Promise((resolve,reject)=>{
   c.decodeAudioData(data,resolve,reject)?.then(resolve,reject);
  })).then(buffer=>{
   if(disposed||ctx!==c)return;
   // These arrangements have authored endings: keep them intact, adding a
   // tiny taper at the wrap point to prevent a hard sample discontinuity.
   const n=Math.min(Math.round(buffer.sampleRate*.018),Math.floor(buffer.length/4));
   if(n>0)for(let k=0;k<buffer.numberOfChannels;k++){
    const data=buffer.getChannelData(k);
    for(let i=0;i<n;i++){
     const gain=.5-.5*Math.cos(Math.PI*i/n);
     data[i]*=gain;data[data.length-1-i]*=gain;
    }
   }
   assets.set(cue,buffer);
  }).catch(()=>{failures.add(cue);}).finally(()=>{pending.delete(cue);sync();});
  pending.set(cue,promise);
 }
 function sync(){
  if(!ctx||!bus||disposed)return;
  const shouldPlay=heard();
  const g=shouldPlay?1:0;
  if(volume!==g){ramp(bus.gain,g,g<volume?.095:.21);volume=g;}
  if(!shouldPlay){
   stopVoice(.11,voice?.cue===desired);
   return;
  }
  if(voice?.cue===desired)return;
  if(!assets.has(desired)){
   // Slow decoding must never break the current music. Fade only once the next buffer is ready.
   load(desired);
   if(!assets.has(desired))return;
  }
  stopVoice();
  start(desired,assets.get(desired));
 }
 // Call synchronously from a trusted gesture. The caller may pass its
 // already-open effects context so that iOS needs only one AudioContext.
 function unlock(sharedContext=null){
  if(disposed)return false;
  try{
   if(!ctx){
    if(sharedContext&&sharedContext.state!=='closed')ctx=sharedContext;
    else{
     const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
     if(!Context)return false;
     ctx=new Context();ownedCtx=true;
    }
    bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);
    ctx.addEventListener?.('statechange',sync);
   }
   opened=true;
   if(ctx.state!=='running')ctx.resume()?.then(sync,()=>{});
   if(desired)failures.delete(desired);
   sync();
   for(const cue of Object.keys(CUES))load(cue);
   return true;
  }catch{return false;}
 }
 function set(next={}){
  const prior=desired;
  if(own(next,'cue')&&next.cue!==undefined)desired=own(CUES,next.cue)?next.cue:null;
  if(own(next,'muted'))muted=!!next.muted;
  if(own(next,'paused'))paused=!!next.paused;
  if(own(next,'dialogue'))dialogue=!!next.dialogue;
  if(prior&&prior!==desired)positions.delete(prior);
  sync();
 }
 document.addEventListener('visibilitychange',sync);
 return {
  unlock,set,
  get state(){return Object.freeze({cue:desired,unlocked:opened&&ctx?.state==='running',playing:voice?.cue??null,playhead:voice?((ctx.currentTime-voice.at+voice.offset)%voice.duration):null,fading:[...fading].map(x=>x.cue),busTarget:Math.max(0,volume),muted,paused,dialogue,hidden:document.hidden,loading:pending.has(desired),failed:failures.has(desired)});},
  dispose(){
   if(disposed)return;
   document.removeEventListener('visibilitychange',sync);
   ctx?.removeEventListener?.('statechange',sync);
   stopVoice(.02);bus?.disconnect();if(ownedCtx)ctx?.close()?.catch(()=>{});
   disposed=true;
  },
 };
}
