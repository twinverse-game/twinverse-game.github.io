// Inputs are buffered for at most 85 ms so overlapping A+B never emits a stray strike.
// Controls outside the phase-4 duel retain their original semantics.
const isDuel=d=>d?.phase===4&&d?.levelId===1;
export function makeDuelChord({now=()=>performance.now(),windowMs=85}={}){
 const down={A:new Set(),B:new Set()};
 let pending=null, queue=[], epoch=null, dir=null, latched=false;
 function reset(){down.A.clear();down.B.clear();pending=null;queue=[];latched=false;}
 function ensure(d){
  if(dir!==d||epoch!==d?.__cameraFacingEpoch){reset();dir=d;epoch=d?.__cameraFacingEpoch;}
  const active=isDuel(d)&&!d.paused;
  if(!active)reset();
  return active;
 }
 function settle(time){
  if(pending&&time>=pending.at+windowMs){queue.push(pending.key);pending=null;}
 }
 function press(d,key,id){
  if(!ensure(d)||down[key].has(id))return;
  const time=now();
  settle(time);
  const wasHeld=down[key].size>0;
  down[key].add(id);
  if(wasHeld||latched)return;
  const other=key==='A'?'B':'A';
  if(down[other].size&&pending?.key===other){
    pending=null;latched=true;queue.push('grapple');return;
  }
  if(pending){queue.push(pending.key);pending=null;}
  pending={key,at:time};
 }
 function release(d,key,id,cancel=false){
  if(!ensure(d))return;
  const existed=down[key].delete(id);
  if(existed&&!down[key].size&&cancel&&pending?.key===key)pending=null;
  if(!down.A.size&&!down.B.size)latched=false;
 }
 function pointerStart(d,key,e){
  if(!isDuel(d)||e.button!==0)return false;
  e.preventDefault();
  try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}
  press(d,key,'p:'+e.pointerId);
  return true;
 }
 function pointerEnd(d,key,e,cancel=false){
  if(!isDuel(d))return false;
  release(d,key,'p:'+e.pointerId,cancel);
  return true;
 }
 function sample(d,playing,consume=true){
  if(!ensure(d)||!playing){reset();return null;}
  settle(now());
  const key=consume?queue.shift():null;
  return {strike:key==='A'?'punch':key==='B'?'kick':null,grapple:key==='grapple'};
 }
 return {isDuel,press,release,pointerStart,pointerEnd,sample,reset};
}

// A fresh input on the side opposite Evy is a 125 ms parry attempt.
// Releasing and tapping that same side twice in 290 ms instead triggers backhop.
export function makeDuelFootwork(){
 const byDirector=new WeakMap();
 return (d,dt,move)=>{
  let state=byDirector.get(d);
  if(!state||state.epoch!==d.__cameraFacingEpoch){
   state={epoch:d.__cameraFacingEpoch,time:0,held:0,lastTime:-Infinity,lastSide:0,parryUntil:-Infinity};
   byDirector.set(d,state);
  }
  state.time+=Math.max(0,Math.min(.05,dt));
  const threat=d.evy.x-d.ignazio.x;
  const toward=Math.abs(threat)>.035?Math.sign(threat):(d.ignazio.facing==='left'?-1:1);
  const x=move>.35?1:move<-.35?-1:0,back=x===-toward;
  let hop=false,tap=false;
  if(back&&state.held===0){
   tap=true;
   if(x===state.lastSide&&state.time-state.lastTime<=.29&&d.ignazio.y<=.06&&(d.ignazio.attackTimer??0)<=0){
    hop=true;state.lastTime=-Infinity;state.parryUntil=-Infinity;
   }else{
    state.lastTime=state.time;state.lastSide=x;state.parryUntil=state.time+.125;
   }
  }
  state.held=x;
  return {toward,back,tap,hop,parry:state.time<state.parryUntil};
 };
}

export function patchDuel(s,replaceOnce){
 const swap=(old,out)=>{s=replaceOnce(s,old,out)};
 const duel='window.__twinVerseDuel';
 const duelKeyboard='(t.action1.includes(e.code)?`A`:t.action2.includes(e.code)&&!t.moveUp.includes(e.code)?`B`:null)';
 swap('t.action1.includes(e.code)?(e.preventDefault(),e.repeat||(Je.current=!0)):',duel+'.isDuel(window.__DIRECTOR)&&'+duelKeyboard+'?(e.preventDefault(),e.repeat||'+duel+'.press(window.__DIRECTOR,'+duelKeyboard+',`k:`+e.code)):t.action1.includes(e.code)?(e.preventDefault(),e.repeat||(Je.current=!0)):');
 swap('Ue.current.delete(e.code);let t=oe.current;t.action2.includes(e.code)&&!t.moveUp.includes(e.code)&&ft()', 'Ue.current.delete(e.code);let t=oe.current;'+duel+'.isDuel(window.__DIRECTOR)&&'+duelKeyboard+'&&'+duel+'.release(window.__DIRECTOR,'+duelKeyboard+',`k:`+e.code),t.action2.includes(e.code)&&!t.moveUp.includes(e.code)&&ft()');
 swap('n=()=>{Ue.current.clear(),Xe.current=!1,We.current=', 'n=()=>{'+duel+'.reset(),Ue.current.clear(),Xe.current=!1,We.current=');
 swap('let m={moveX:i,moveY:a,arcadeGrapple:window.__twinVerseGrapple.consumeInput(n),action1JustPressed:Je.current,action2JustPressed:Ye.current,action2Held:Xe.current};',
  'let vDuel='+duel+'.sample(s,document.body.dataset.state===`playing`&&l.isReady,s.hitstopTimer<=0),m={moveX:i,moveY:a,arcadeGrapple:window.__twinVerseGrapple.consumeInput(n)||!!vDuel?.grapple,duelStrike:vDuel?.strike,action1JustPressed:vDuel?false:Je.current,action2JustPressed:vDuel?false:Ye.current,action2Held:vDuel?false:Xe.current};');
 // Sample footwork before Evy's grapple logic as well as ordinary strikes.
 swap('updatePhase4LateralDuel(e,t){if(window.__twinVerseGrapple.step(this,e,t,',
  'updatePhase4LateralDuel(e,t){let duelBack=window.__twinVerseDuelFootwork(this,e,t.moveX),duelStrike=t.duelStrike;if(window.__twinVerseGrapple.step(this,e,{...t,action2Held:duelBack.parry,action2JustPressed:duelBack.tap},');
 swap('this.updateDoubleTapDash(e,t.moveX),this.prevIgnazioY',
  'this.updateDoubleTapDash(e,t.moveX*duelBack.toward>.35?t.moveX:0),this.prevIgnazioY');
 swap('applyIgnazioJump(){this.ignazioBody.velocity.y=K$.JUMP_VELOCITY_Y',
  'applyIgnazioJump(e=K$.JUMP_VELOCITY_Y){this.ignazioBody.velocity.y=e');
 swap('let n=t.moveY<-.55;t.action2JustPressed&&this.ignazio.dodgeTimer<=0&&this.ignazio.attackTimer<=0&&(this.ignazio.dodgeTimer=.22,this.ignazio.isDashing=!1,this.triggerDustPuff(this.ignazio.x,this.ignazio.z,this.ignazio.x>=this.evy.x?-1:1),this.audio.playParryOrDodge(!1))',
  'if(duelBack.hop&&t.moveY<=.55&&this.ignazio.dodgeTimer<=0&&this.ignazio.attackTimer<=0){this.ignazio.dodgeTimer=.24;this.ignazio.isDashing=!1;this.ignazio.facing=duelBack.toward<0?`left`:`right`;this.physicsArena.applyIgnazioJump(2.5);this.triggerDustPuff(this.ignazio.x,this.ignazio.z,duelBack.toward);this.audio.playParryOrDodge(!1)}');
 swap('this.ignazio.dodgeTimer-=e,r=(this.ignazio.x>=this.evy.x?1:-1)*5.8,this.ignazio.isParrying=!1):this.ignazio.isParrying=(t.action2Held||n)&&this.ignazio.attackTimer<=0',
  'this.ignazio.dodgeTimer=Math.max(0,this.ignazio.dodgeTimer-e),r=-duelBack.toward*4.4,this.ignazio.facing=duelBack.toward<0?`left`:`right`,this.ignazio.anim=`Idle`,this.ignazio.isParrying=!1):this.ignazio.isParrying=duelBack.parry&&this.ignazio.attackTimer<=0');
 swap('this.ignazio.facing=t.moveX>0?`right`:`left`,this.ignazio.moveDir=t.moveX>0?`right`:`left`,this.ignazio.anim=`Walk`,this.ignazio.isDashing',
  'this.ignazio.facing=duelBack.toward>0?`right`:`left`,this.ignazio.moveDir=t.moveX>0?`right`:`left`,this.ignazio.anim=`Walk`,this.ignazio.isDashing');
 swap('t.action1JustPressed&&this.ignazio.attackTimer<=0&&this.ignazio.dodgeTimer<=0){let e=this.ignazio.isDashing;this.ignazio.arcadeStrike=e?`special`:[`punch`,`low-punch`,`kick`][this.comboStep%3],this.ignazio.attackTimer=e?.34:.29',
  '(duelStrike||t.action1JustPressed)&&this.ignazio.attackTimer<=0&&this.ignazio.dodgeTimer<=0){let e=this.ignazio.isDashing&&duelStrike!==`kick`;this.ignazio.arcadeStrike=e?`special`:duelStrike||`punch`,this.ignazio.attackTimer=e?.34:duelStrike===`kick`?.34:.29');
 // Keep the fight's five-hit script; only timing and reach differ between a punch and a kick.
 swap('!this.ignazio.attackHasHit&&n<=1.65){','!this.ignazio.attackHasHit&&(this.ignazio.arcadeStrike!==`kick`||this.ignazio.attackTimer<=.26)&&n<=(this.ignazio.arcadeStrike===`kick`?1.84:1.65)){');
 // A and B have separate pointer captures. This prevents a second finger from being treated as
 // a scroll/zoom or dispatching a synthetic click that punches after a successful grab.
 const preDown=(key,old)=>'e=>{r.current?.unlock();if(!'+duel+'.pointerStart(n.current,`'+key+'`,e))'+old+'}';
 const preUp=(key,old)=>'e=>{if(!'+duel+'.pointerEnd(n.current,`'+key+'`,e))'+old+'}';
 const cancel=key=>'e=>'+duel+'.pointerEnd(n.current,`'+key+'`,e,true)';
 swap('"aria-label":`Tasto B: Tieni premuto per parare, tocca per schivare indietro`,onPointerDown:dt,onPointerUp:ft,onPointerLeave:ft,className:',
  '"aria-label":Be.phase===4&&Be.levelId===1?`Tasto B: Calcio`:`Tasto B: Tieni premuto per parare, tocca per schivare indietro`,style:{touchAction:`none`},onPointerDown:'+preDown('B','dt()')+',onPointerUp:'+preUp('B','ft()')+',onPointerLeave:()=>{if(!'+duel+'.isDuel(n.current))ft()},onPointerCancel:'+cancel('B')+',onLostPointerCapture:'+cancel('B')+',onClick:e=>{if(e.detail===0&&'+duel+'.isDuel(n.current)){'+duel+'.press(n.current,`B`,`accessible:B`);'+duel+'.release(n.current,`B`,`accessible:B`)}},className:');
 swap('"aria-label":`Tasto A: Osserva Oblò, avanza dialoghi, attacco con Pollice Ctrl o Spazio`,onClick:ut,className:',
  '"aria-label":Be.phase===4&&Be.levelId===1?`Tasto A: Pugno`:`Tasto A: Osserva Oblò, avanza dialoghi, Pollice Ctrl o Spazio`,style:{touchAction:`none`},onPointerDown:'+preDown('A','void 0')+',onPointerUp:'+preUp('A','void 0')+',onPointerCancel:'+cancel('A')+',onLostPointerCapture:'+cancel('A')+',onClick:e=>{if(!'+duel+'.isDuel(n.current))ut();else if(e.detail===0){'+duel+'.press(n.current,`A`,`accessible:A`);'+duel+'.release(n.current,`A`,`accessible:A`)}},className:');
 // The informational sliver may shrink, never the two actionable touch buttons.
 swap('hidden sm:flex flex-col justify-between flex-1 max-w-xl h-full max-h-28','hidden sm:flex flex-col justify-between flex-1 min-w-0 overflow-hidden max-w-xl h-full max-h-28');
 swap('text-cyan-300 whitespace-nowrap`},`Para / Schiva`)','text-cyan-300 whitespace-nowrap`},Be.phase===4&&Be.levelId===1?`Calcio`:`Para / Schiva`)');
 swap('text-amber-300 whitespace-nowrap`},`Azione / Pollice`)','text-amber-300 whitespace-nowrap`},Be.phase===4&&Be.levelId===1?`Pugno`:`Azione / Pollice`)');
 swap('Combatti su Z=0! [A] Manata in affondo · [B] Para / Schiva · Su per saltare.','[A] Pugno · [B] Calcio · [A+B] Presa · Su: salto · Indietro al momento giusto: parata · Doppio indietro: saltello.');
 swap('Duello Arcade su Z=0! Colpisci con la manata in affondo [A] · [B] Para / Schiva.','Duello arcade: [A] pugno · [B] calcio · [A+B] presa.');
 swap('Be.phase===4?`PARA`:`GIÙ`','`GIÙ`');
 swap('(Osserva / Dialogo / Manata)','(Osserva / Dialogo / Pugno)');
 swap('Sotto in Mezzo (Giù / Guardia Duello)','Giù / Profondità');
 swap('Indietro in Esplorazione 3D · Parata/Guardia rapida nel Duello Z=0','Indietro lungo la profondità, solo in esplorazione.');
 swap('Muovi a Sinistra (2x = Scatto)','Muovi a Sinistra');
 swap('Freccia Sinistra o A','In duello, verso Evy: 2× scatto · lontano: parata a tempo, 2× saltello.');
 swap('Muovi a Destra (2x = Scatto)','Muovi a Destra');
 swap('Freccia Destra o D','In duello, verso Evy: 2× scatto · lontano: parata a tempo, 2× saltello.');
 swap('Difesa / Schiva [B]','Azione [B] (Calcio in duello)');
 swap('Alt / Fn / Shift SX (oppure Freccia Giù in Duello)','A+B insieme: presa. Fuori dal duello: para o schiva.');
 const oldGrip='Be.phase===4?$(`button`,{type:`button`,"aria-label":`Presa di Ignazio (G)`,"data-testid":`btn-grapple`,onPointerDown:e=>{e.preventDefault();window.__twinVerseGrapple.queueInput()},className:`touch-none bg-slate-800 border border-amber-400 rounded text-[8px] font-bold text-amber-300`},`PRESA`):';
 swap(oldGrip,'Be.phase===4&&Be.levelId===1?$(`div`,{title:`Presa: premi A e B insieme`,"aria-label":`Presa: premi A e B insieme`,className:`flex items-center justify-center bg-slate-800 border border-amber-400 rounded text-[8px] font-bold text-amber-300`},`A+B`):');
 return s;
}
