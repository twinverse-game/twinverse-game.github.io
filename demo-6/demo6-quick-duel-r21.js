import * as entrance from "./assets/entrance-audio-r1.js";
import * as dialogue from "./assets/dialogue-r2.js";
import {buildBedroomWithClearDuvet} from "./assets/blanket-r1.js";
import {buildBedroom,patchBedroom,bedroomSeat} from "./assets/room-r1.js";
import {patchSeated,seatedConfig} from "./assets/seated-r1.js";
import {patchDuel,makeDuelChord,makeDuelFootwork} from "./assets/duel-r1.js";
import {mountEvyStar,tickEvyStar} from './assets/evy-star-r117.js';
import {patchPorthole,paintPorthole,paintDebris} from "./assets/porthole-r1.js?v=r117";
import {buildCorridor,patchCorridor} from "./assets/corridor-r1.js?v=r117";
import * as dimension from "./assets/dimension-door-r1.js";
import {spriteDirection,sideFacesLeft} from "./assets/camera-facing-r1.js";
import {makeEvyArcade} from "./assets/evy-bedroom-r1-render.js";
import {makeGrappleAdapter} from "./assets/twinverse-grapple-r1-adapter.js";
const original = new URL('./assets/index-CU2YU7Vm.js', import.meta.url);
const atlas = suffix => new URL('./assets/ignazio-arcade-r1-' + suffix + '.webp', import.meta.url);
const image = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
const replaceOnce = (s, old, updated) => {
  const pos = s.indexOf(old);
  if (pos < 0 || s.indexOf(old, pos + old.length) !== -1) throw Error('Demo 6 bundle mismatch: '+old);
  return s.slice(0,pos) + updated + s.slice(pos+old.length);
};
async function start() {
  const [resp, idle, walk, action] = await Promise.all([
    fetch(original), image(atlas('idle')), image(atlas('walk')), image(atlas('action'))
  ]);
  if (!resp.ok) throw Error('Demo 6 unavailable');
  if (idle.width!==1720 || idle.height!==350 || walk.width!==1290 || walk.height!==2800 ||
      action.width!==1400 || action.height!==3850) throw Error('Unexpected Ignazio atlas size');
  const directionNames=['N','NE','E','SE','S','SW','W','NW'];
  const actionNames=['punch','low-punch','kick','special','guard','hit','jump','fall','get-up','catapult','dash'];
  const state = (n, tick) => {
    if(n.isCatapulting)return 'catapult';
    if(n.anim==='Down')return 'fall';
    if(n.anim==='Hit')return 'hit';
    if(n.anim==='Attack')return n.arcadeStrike || 'punch';
    if(n.isParrying)return 'guard';
    if(n.y>.09)return 'jump';
    if(n.isDashing)return 'dash';
    if(tick.getUpUntil && performance.now()<tick.getUpUntil)return 'get-up';
    return n.anim==='Walk'?'walk':'idle';
  };
  function render(world, Vec, n, tex) {
    if(world.ignazioExternalSheet && world.ignazioExternalSheet!==world.builtInIgnazio2236Sheet)return false;
    const idx=spriteDirection(world,world.__ignCameraFacing??={},n), tick=world.__ignArcadeClock??={mode:'idle',since:performance.now()};
    const now=performance.now(), old=tick.mode;
    if(old==='fall' && n.anim==='Idle' && now-tick.since>340 && !tick.getUpUntil)tick.getUpUntil=now+360;
    if(tick.getUpUntil && now>=tick.getUpUntil)tick.getUpUntil=0;
    const mode=state(n,tick);
    if(old!==mode){tick.mode=mode; tick.since=now;}
    const elapsed=now-tick.since;
    const fps=mode==='walk'?90:mode==='dash'?64:mode==='fall'?105:mode==='get-up'?90:mode==='catapult'?95:75;
    const col=mode==='walk'?Math.floor(n.animTime*1000/fps)%6:mode==='idle'?idx:mode==='dash'?Math.floor(elapsed/fps)%4:Math.min(3,Math.floor(elapsed/fps));
    const actions=mode!=='walk'&&mode!=='idle';
    const flip=actions&&mode!=='catapult'&&sideFacesLeft(world,n);
    const signature=[mode,idx,col,flip,n.hitFlash>.02].join('|');
    const size = tex.getSize(), ctx=tex.getContext();
    if(world.__ignArcadeKey!==signature || world.__ignArcadeTex!==tex) {
      const src=mode==='idle'?idle:mode==='walk'?walk:action;
      const sw=actions?350:215, sh=350, row=mode==='walk'?idx:actions?actionNames.indexOf(mode):0;
      const ww=size.width, hh=size.height;
      ctx.save();ctx.clearRect(0,0,ww,hh);ctx.imageSmoothingEnabled=false;
      if(flip){ctx.translate(ww,0);ctx.scale(-1,1);}
      ctx.drawImage(src,col*sw,row*sh,sw,sh,0,0,ww,hh);
      if(n.hitFlash>.02){ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(255,255,255,.72)';ctx.fillRect(0,0,ww,hh);}
      ctx.restore();tex.update(true);world.__ignArcadeKey=signature;world.__ignArcadeTex=tex;
    }
    // Preserve native drawing proportions when the action cells are wider to fit a prone pose.
    world.__ignArcadeScale=actions?700/430:1;
    window.__twinVerseIgnazioFrame={mode,direction:directionNames[idx],frame:col};
    return true;
  }
  window.__twinVerseIgnazioArcade = Object.freeze({render,revision:'demo6-entrance-sound-r1'});
  window.__twinVerseEvyArcade=await makeEvyArcade();
  window.__twinVerseGrapple=makeGrappleAdapter();
  window.__twinVerseDimension=dimension;
  window.__twinVersePort={paintPorthole,paintDebris,mountEvyStar,tickEvyStar};
  window.__twinVerseCorridor=buildCorridor;
  window.__twinVerseBedroom=buildBedroomWithClearDuvet(buildBedroom);
  window.__twinVerseDialogue=dialogue;
  dialogue.installDialoguePortraits();
  window.__twinVerseSeated=seatedConfig(bedroomSeat);
  window.__twinVerseEntrance=entrance;
  entrance.installEntranceAudio();
  let s=dimension.patchDimension(await resp.text(),replaceOnce);
  s=patchPorthole(s,replaceOnce);
  s=patchCorridor(s,replaceOnce);
  s=replaceOnce(s,'let i=e===`Ignazio`?this.ignazioExternalSheet:this.evyExternalSheet;return Y$.updateDynamicTexture(e,t,n,r,i)','let i=e===`Ignazio`?this.ignazioExternalSheet:this.evyExternalSheet;if(e===`Evy`){this.__evyArcadeApplied=window.__twinVerseEvyArcade.render(this,M,e,n,t);if(this.__evyArcadeApplied)return `evy-arcade-r1`;}if(e===`Ignazio`){this.__ignArcadeApplied=window.__twinVerseEvyArcade.render(this,M,e,n,t)||window.__twinVerseIgnazioArcade.render(this,M,n,t);if(this.__ignArcadeApplied)return `arcade-r1`;}return Y$.updateDynamicTexture(e,t,n,r,i)');
  s=replaceOnce(s,'this.ignazioPlane.scaling.x=e.ignazio.facing===`right`?1:-1','this.ignazioPlane.scaling.x=this.__ignArcadeApplied?(this.__ignArcadeScale??1):(e.ignazio.facing===`right`?1:-1)');
  s=replaceOnce(s,'this.ignazio.attackTimer=e?.34:.29,this.ignazio.attackHasHit','this.ignazio.arcadeStrike=e?`special`:[`punch`,`low-punch`,`kick`][this.comboStep%3],this.ignazio.attackTimer=e?.34:.29,this.ignazio.attackHasHit');
  s=replaceOnce(s,'moveDir:this.ignazio.moveDir,anim:this.ignazio.anim','moveDir:this.ignazio.moveDir,arcadeStrike:this.ignazio.arcadeStrike,arcadeGrapple:this.ignazio.arcadeGrapple,anim:this.ignazio.anim');

  s=replaceOnce(s,'updatePhase4LateralDuel(e,t){this.ignazio.z','updatePhase4LateralDuel(e,t){if(window.__twinVerseGrapple.step(this,e,t,I$.duelZ,{trip:X$e,throw:Z$e}))return;this.ignazio.z');
  s=replaceOnce(s,'resetToPhase(e){','resetToPhase(e){window.__twinVerseGrapple.reset(this);this.__cameraFacingEpoch=(this.__cameraFacingEpoch??0)+1;');
  s=replaceOnce(s,'facing:this.evy.facing,anim:this.evy.anim','facing:this.evy.facing,arcadeGrapple:this.evy.arcadeGrapple,anim:this.evy.anim');
  s=replaceOnce(s,'hasFonembaloSlung:e.fonembaloHidden,viewMode:`side`','hasFonembaloSlung:e.fonembaloHidden,viewMode:v?`side`:`front34`');
  s=replaceOnce(s,'this.evyPlane.scaling.x=e.evy.facing===`right`?1:-1','this.evyPlane.scaling.x=this.__evyArcadeApplied?(this.__evyArcadeScale??1):(e.evy.facing===`right`?1:-1)');
  s=replaceOnce(s,'this.evyPlane.position.set(e.evy.x,e.evy.y,e.evy.z)','this.evyPlane.position.set(e.evy.x,e.evy.y,e.evy.z+(e.evy.arcadeGrapple?.depth??0))');
  s=replaceOnce(s,'this.ignazioPlane.position.set(e.ignazio.x,e.ignazio.y,e.ignazio.z)','this.ignazioPlane.position.set(e.ignazio.x,e.ignazio.y,e.ignazio.z+(e.ignazio.arcadeGrapple?.depth??0))');
  s=replaceOnce(s,'e.code===`KeyC`?(e.preventDefault(),rt()):t.action1.includes(e.code)?','e.code===`KeyC`?(e.preventDefault(),rt()):e.code===`KeyG`&&n.current?.phase===4?(e.preventDefault(),e.repeat||window.__twinVerseGrapple.queueInput()):t.action1.includes(e.code)?');
  s=replaceOnce(s,'let m={moveX:i,moveY:a,action1JustPressed:Je.current','let m={moveX:i,moveY:a,arcadeGrapple:window.__twinVerseGrapple.consumeInput(n),action1JustPressed:Je.current');
  s=replaceOnce(s,'c.putImageData(e,0,0)}catch{}let l=document.createElement','if(i===740){const yband=[60,61,136,212,213,288,363,364,465,543,618,619],m=t.slice();for(const y of yband)for(let x=0;x<r;x++){const q=(y*r+x)*4;if(m[q+3]&&!m[((y-3)*r+x)*4+3]&&!m[((y+3)*r+x)*4+3])t[q+3]=0;}}c.putImageData(e,0,0)}catch{}let l=document.createElement');

  s=replaceOnce(s,'enterLevel2(e=1){','enterLevel2(e=1){this.__cameraFacingEpoch=(this.__cameraFacingEpoch??0)+1;');
  s=replaceOnce(s,'facing:this.ignazio.facing,moveDir:this.ignazio.moveDir,arcadeStrike','facing:this.ignazio.facing,cameraFacingEpoch:this.__cameraFacingEpoch,moveDir:this.ignazio.moveDir,arcadeStrike');
  s=replaceOnce(s,'facing:this.evy.facing,arcadeGrapple:this.evy.arcadeGrapple','facing:this.evy.facing,cameraFacingEpoch:this.__cameraFacingEpoch,arcadeGrapple:this.evy.arcadeGrapple');
  const corner=(x,y,label,glyph)=>'$('+JSON.stringify('button')+',{type:"button","aria-label":'+JSON.stringify(label)+',onPointerDown:()=>bt('+x+','+y+'),onPointerUp:()=>bt(0,0),onPointerLeave:()=>bt(0,0),onPointerCancel:()=>bt(0,0),className:"touch-none bg-slate-800 border border-slate-600 rounded text-slate-200 text-xs"},'+JSON.stringify(glyph)+')';
  const gridStart=s.indexOf('grid grid-cols-3 gap-1 w-24 h-24');
  const gridEnd=s.indexOf('hidden sm:flex flex-col justify-between flex-1',gridStart);
  if(gridStart<0||gridEnd<=gridStart)throw Error('Demo 6 directional pad mismatch');
  let grid=s.slice(gridStart,gridEnd), cornerIndex=0;
  const corners=[corner(-1,1,'Muovi in diagonale alto-sinistra','↖'),corner(1,1,'Muovi in diagonale alto-destra','↗'),corner(-1,-1,'Muovi in diagonale basso-sinistra','↙'),corner(1,-1,'Muovi in diagonale basso-destra','↘')];
  grid=grid.replaceAll('$(`div`) ',()=>corners[cornerIndex++]).replaceAll('$(`div`)',()=>corners[cornerIndex++]);
  if(cornerIndex!==4)throw Error('Demo 6 directional pad corner mismatch');
  const center='$(`div`,{className:`bg-slate-950 border border-slate-800 rounded flex items-center justify-center text-[9px] font-mono-tabular text-slate-400`},`4-DIR`)';
  const grip='Be.phase===4?$(`button`,{type:`button`,"aria-label":`Presa di Ignazio (G)`,"data-testid":`btn-grapple`,onPointerDown:e=>{e.preventDefault();window.__twinVerseGrapple.queueInput()},className:`touch-none bg-slate-800 border border-amber-400 rounded text-[8px] font-bold text-amber-300`},`PRESA`):'+center.replace('4-DIR','8-DIR');
  if(!grid.includes(center))throw Error('Demo 6 directional center mismatch');
  s=s.slice(0,gridStart)+grid.replace(center,grip)+s.slice(gridEnd);
  window.__twinVerseDuel=makeDuelChord();
  window.__twinVerseDuelFootwork=makeDuelFootwork();
  s=patchSeated(patchBedroom(s,replaceOnce),replaceOnce);
  s=dialogue.patchDialogue(patchDuel(s,replaceOnce),replaceOnce);
  s=entrance.patchEntrance(s,replaceOnce);
  // Phase 4 is scripted to end when Ignazio goes down. Use two ordinary
  // clean hits instead of three, with a shorter idle beat between attacks.
  // Keep the tell, parry/dodge timing, hit animation, grapple and dialogue.
  s=replaceOnce(s,'EVY_LIGHT_DAMAGE:32,EVY_HEAVY_DAMAGE:45','EVY_LIGHT_DAMAGE:49,EVY_HEAVY_DAMAGE:57');
  s=replaceOnce(s,'this.evy.anim=`Idle`,this.evy.attackCooldown=.46);else if(this.evy.telegraphTimer>0)','this.evy.anim=`Idle`,this.evy.attackCooldown=.22);else if(this.evy.telegraphTimer>0)');

  s=replaceOnce(s,'from"./rolldown-runtime-BLXQ4ufn.js"','from'+JSON.stringify(new URL('./rolldown-runtime-BLXQ4ufn.js',original).href));
  s=s.replace(/import\((["'`])(\.\/[^\s"'`]+)\1\)/g, (_, q, rel) => 'import(' + JSON.stringify(new URL(rel, original).href) + ')');
  s=s.replaceAll('import.meta.url', JSON.stringify(original.href));
  const objectUrl=URL.createObjectURL(new Blob([s],{type:'text/javascript'}));
  // Lazy shader/audio chunks import the original entry to get shared exports.
  // Route those imports to this very instance; otherwise a second game remounts the old sprites.
  const importMap=document.createElement('script');
  importMap.type='importmap';
  importMap.textContent=JSON.stringify({imports:{[original.href]:objectUrl}});
  document.head.append(importMap);
  await import(objectUrl);
}
if(new URL(location.href).searchParams.has('ignazio-original')) import(original.href);
else start().catch(e=>{
  console.error('Ignazio arcade update failed:',e);
  if(!document.querySelector('#root')?.hasChildNodes()){
    const fallback=new URL(location.href);fallback.searchParams.set('ignazio-original','1');location.replace(fallback);
  }
});
