const src=new URL('./fonembalo-v8-entrance.mp3',import.meta.url);
const players=new WeakMap();
let track=null, pending=null, failed=false;
const min=(v,a,b)=>Math.max(a,Math.min(v,b));
function preload(){
 if(!pending){
  pending=fetch(src,{cache:'default'}).then(r=>{if(!r.ok)throw Error('Fonembalo file unavailable');return r.arrayBuffer()})
   .then(bytes=>{
    const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    if(!Offline)throw Error('Fonembalo decode unavailable');
    return new Offline(2,1,44100).decodeAudioData(bytes);
   }).then(b=>{track=b;return b}).catch(()=>{failed=true;return null});
 }
 return pending;
}
export function installEntranceAudio(){
 preload();
}
function stop(q,fade,resume){
 if(!q.node)return;
 const {context,source,volume}=q.node,t=context.currentTime;
 if(resume)q.offset=Math.min(track.duration,q.offset+Math.max(0,t-q.started));
 q.node=null;window.__twinVerseEntrancePlayback={...window.__twinVerseEntrancePlayback,active:false};
 try{
  volume.gain.cancelScheduledValues(t);
  if(fade>0){
   volume.gain.setValueAtTime(volume.gain.value,t);
   volume.gain.linearRampToValueAtTime(0,t+fade);
  }
  source.stop(t+fade);
 }catch{}
}
function start(q,ctx){
 if(q.offset>=track.duration-.01||q.ended)return;
 const source=ctx.createBufferSource(),volume=ctx.createGain();
 const pan=typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():null;
 source.buffer=track;source.connect(volume);
 if(pan){volume.connect(pan);pan.connect(ctx.destination)}else volume.connect(ctx.destination);
 volume.gain.value=0;q.started=ctx.currentTime;
 const ref={context:ctx,source,volume,pan};q.node=ref;
 source.onended=()=>{
  source.disconnect();volume.disconnect();pan?.disconnect();
  if(q.node===ref){q.ended=true;q.node=null;}
 };
 source.start(0,q.offset);
}
export function disposeEntrance(d){
 const q=players.get(d);if(!q)return;
 stop(q,0,false);document.removeEventListener('visibilitychange',q.visibility);players.delete(d);
}
export function tickEntrance(d,stageReady){
 let q=players.get(d);
 if(!q){
  q={offset:0,epoch:null,armed:false,node:null,ended:false};
  q.visibility=()=>{if(document.hidden)stop(q,0,true)};
  document.addEventListener('visibilitychange',q.visibility);
  players.set(d,q);
 }
 const entrance=d.levelId===1&&d.phase===1;
 const currentEpoch=d.__cameraFacingEpoch??0;
 if(entrance&&q.epoch!==currentEpoch){
  stop(q,0,false);q.epoch=currentEpoch;q.offset=0;q.armed=false;q.ended=false;
 }
 const continuing=entrance||d.levelId===1&&d.phase===2&&d.beat===4&&!d.fonembaloHidden;
 if(!continuing||d.fonembaloHidden){
  if(q.armed){stop(q,d.levelId===1&&d.phase===2?.62:0,false);q.armed=false;q.ended=true}
  return;
 }
 const playing=document.body.dataset.state==='playing'&&stageReady;
 if(entrance&&playing&&!q.ended)q.armed=true;
 const ctx=d.audio.ctx;
 const active=q.armed&&playing&&!d.paused&&!d.audio.muted&&!document.hidden&&ctx?.state==='running';
 if(!active){stop(q,0,true);return;}
 if(!track)return;
 if(!q.node)start(q,ctx);
 if(!q.node)return;
 const distance=Math.hypot(d.ignazio.x-d.evy.x,d.ignazio.z-d.evy.z);
 const gain=min(.51-distance*.024,.23,.49);
 q.node.volume.gain.setTargetAtTime(gain,ctx.currentTime,.12);
 if(q.node.pan)q.node.pan.pan.setTargetAtTime(min((d.evy.x-d.ignazio.x)/16,-.32,.32),ctx.currentTime,.18);
 // Non-invasive diagnostic for the existing Demo 6 debug console/browser checks.
 window.__twinVerseEntrancePlayback={
  active:true,asset:'fonembalo-v8-entrance.mp3',phase:d.phase,beat:d.beat,epoch:currentEpoch,
  duration:track.duration,at:q.offset+ctx.currentTime-q.started
 };
}
export function shouldUseOriginalMusic(){return failed;}
export function patchEntrance(s,replaceOnce){
 s=replaceOnce(s,'this.audio.playFonembaloNote(e)}if(this.beat===1)','window.__twinVerseEntrance.shouldUseOriginalMusic()&&this.audio.playFonembaloNote(e)}if(this.beat===1)');
 s=replaceOnce(s,'this.triggerGreyInterference(),this.audio.playFonembaloTail()):e===3?','this.triggerGreyInterference(),window.__twinVerseEntrance.shouldUseOriginalMusic()&&this.audio.playFonembaloTail()):e===3?');
 s=replaceOnce(s,'let h=s.getStageSnapshot();if(l.renderFrame(h,','window.__twinVerseEntrance.tickEntrance(s,l.isReady);let h=s.getStageSnapshot();if(l.renderFrame(h,');
 s=replaceOnce(s,'window.removeEventListener(`resize`,m),l.dispose()}','window.removeEventListener(`resize`,m),window.__twinVerseEntrance.disposeEntrance(s),l.dispose()}');
 return s;
}
