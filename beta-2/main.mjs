import {createCompanion,stepCompanion,roomBlocked} from './companion.mjs?v=2.0.3';
import {createCameraPresenter} from './presentation.mjs?v=2.0.3';
import {createInput} from './input.mjs?v=2.0.3';
import {asset,clamp,rect,line,gradient,polygon,room,drawActor,drawBackdrop,drawFragment,interactRing,fullPaper,cover} from './art.mjs?v=2.0.3';
import {BEATS,paragraphStarts,folio1,folio2,fragments,beatsDialog as D} from './story.mjs?v=2.0.3';
import {createCombat} from './combat.mjs?v=2.0.3';
import {createCity} from './city.mjs?v=2.0.3';

const $=s=>document.querySelector(s), W=960,H=540, cv=$('#view'), logical=document.createElement('canvas'), g=logical.getContext('2d',{alpha:false});logical.width=W;logical.height=H;const presenter=createCameraPresenter(cv,logical);
const saveKey='twinverse.beta2.chapter2.checkpoint.v1';
let active=false, modeDev=false, paused=false, done=false, idx=0, phase='room', t=0, dt=0, scene=null, combat=null, radioSpoken=false, hasCrack=false, loading=0, transitioning=false, fxTimer=0, fxKind='', portrait=null;
let stage={}, voice=[], after=null, passiveVoice=false, voiceTime=0, portalMode='boost', collected=new Set(), audioOn=false, ac=null, currentRAF=0;
const stageFor=()=>({x:116,y:460,face:1,walk:0,met:new Set(),timer:0,sub:'',delay:0,action:null,text:'',loc:0});
const cityNames=new Set(['chase','plaza','escape']), fighting=new Set(['road','guardiano','assault','false-climax','pascalz']);
const dec=(n)=>n>0?n:0;
function save(){
 if(modeDev)return;
 const cp=paragraphStarts.filter(p=>BEATS.findIndex(b=>b[0]===p)<=idx).at(-1)??'room';
 try{localStorage.setItem(saveKey,JSON.stringify({cp,hasCrack,at:Date.now(),finished:done}));}catch{}
}
function readSave(){try{const z=JSON.parse(localStorage.getItem(saveKey));if(z&&paragraphStarts.includes(z.cp))return z;}catch{}return null;}
function showMenu(open){
 paused=open;if(movie){if(open)movie.pause();else movie.play().catch(()=>{});}$('#paper').hidden=!open;$('#top-tools').hidden=open;$('#return').hidden=!active||done;$('#continue').hidden=!readSave()||active&&!done;
 $('#paper-note').textContent=done?'Fine del Libro Uno. I quattro riquadri restano disponibili in Dev.':active?'Partita in pausa. L’avanzamento si salva a inizio riquadro.':'Una partita separata dall’introduzione.';
 $('#keys').textContent='Frecce / WASD · E o Spazio · X';
 $('#start').setAttribute('aria-expanded',String(open));$('#save').hidden=!active||done||modeDev;
 if(open){input.clear();$('#dev-list').hidden=true;}
}
function setNote(text){
 const el=$('#objective');el.hidden=!text;el.querySelector('span').textContent=text??'';
}
function voiceRow(e){return Array.isArray(e)?e:[null,e];}
function showVoice(){
 const elem=$('#dialog');elem.hidden=!voice.length;
 if(!voice.length)return;
 const [name,words]=voiceRow(voice[0]);
 elem.querySelector('strong').textContent=(name??'TwinVerse').toUpperCase();
 elem.querySelector('p').textContent=words??'';
 const p=elem.querySelector('img');p.hidden=true;
 if(name==='Evy'||name==='Ignazio'){p.src='assets/'+name.toLowerCase()+'-face.webp';p.hidden=false;}
 if(name==='Guardiano'||name==='Pascalz')p.hidden=true;
 voiceTime=clamp(String(words).length*.065,2.4,8);
 if(name==='Radio'||name==='Voce alla radio'){tone('radio');if(audioOn&&window.speechSynthesis){const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith('it'));if(voice){speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(words);u.lang='it-IT';u.voice=voice;u.rate=.8;u.pitch=.64;u.volume=.64;speechSynthesis.speak(u);}}}
}
function say(lines,cb,passive=false){
 if(!lines?.length){cb?.();return;}
 if(typeof lines==='string') lines=[lines];
 if(voice.length){voice.push(...lines);if(!passive)passiveVoice=false;const old=after;after=()=>{old?.();cb?.()};return;}
 voice=lines.slice();after=cb??null;passiveVoice=passive;showVoice();
}
function advance(){
 if(!voice.length)return false;
 voice.shift();tone('tick');showVoice();
 if(!voice.length){passiveVoice=false;const cb=after;after=null;cb?.();}
 return true;
}
function onStart(){if(!active||done)return;showMenu(!paused);}
function onSelect(){
 if(!active||paused)return;
 if(phase==='pascalz'&&collected.size>1){portalMode=portalMode==='boost'?'portal':'boost';setNote('TWP: '+(portalMode==='boost'?'Potenziamento Evy':'Varco difensivo'));stage.timer=2.2;tone('tick');return;}
 say([['Comandi',cityNames.has(phase)?'Direzionale per camminare o guidare. A per salire o scendere a veicolo fermo. B spara quando indicato.':combat?'A pugno, B calcio, A+B presa. TWP: giro completo sulla croce, poi premi A, rilascia e premi B.':'Direzionale per muoverti. A per interagire o continuare.']]);
}
const input=createInput({pad:$('#dpad'),a:$('#a'),b:$('#b'),start:$('#start'),select:$('#select'),onStart,onSelect,canCombo:()=>!!combat?.canCombo()&&!paused&&(!voice.length||passiveVoice)});
let lastType=0;
function tone(type){
 if(!audioOn)return;
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended'){ac.resume().catch(()=>{});return;}
 const now=ac.currentTime;
 if(type==='typing'&&now-lastType<.22)return;if(type==='typing')lastType=now;
 const array=type==='twp'||type==='typing'?[320,448,572,369]:type==='radio'?[83,80,73]:type==='rift'?[74,123,55]:type==='hit'?[105,64]:[650];
 array.forEach((f,i)=>{const a=ac.createOscillator(),v=ac.createGain(),at=now+i*.049;a.type=type==='radio'?'triangle':'square';a.frequency.setValueAtTime(f,at);v.gain.setValueAtTime(.0001,at);v.gain.linearRampToValueAtTime(type==='tick'?.011:.022,at+.005);v.gain.exponentialRampToValueAtTime(.0001,at+.052);a.connect(v);v.connect(ac.destination);a.start(at);a.stop(at+.055);});
 }catch{}
}
function fx(kind){
 if(kind==='hit'){tone('hit');return;}
 if(kind.startsWith('twp')||kind==='typing'||kind==='typewriter'){tone(kind==='typing'||kind==='typewriter'?'typing':'twp');fxTimer=.3;fxKind='type';return;}
 const trim=$('#trim');
 if(kind==='jolt'||kind==='crack'){
  trim.classList.remove('jolt');void trim.offsetWidth;trim.classList.add('jolt');tone('rift');
  if(kind==='crack'){hasCrack=true;$('#crack').hidden=false;const c=$('#chips');c.hidden=false;c.classList.remove('fly');void c.getBoundingClientRect();c.classList.add('fly');c.addEventListener('animationend',()=>{c.hidden=true},{once:true});}
  return;
 }
 if(kind==='heavy-hit'){tone('hit');return;}fxTimer=.34;fxKind=kind;tone('rift');
}
let transitionToken=0;
function goto(p){
 if(transitioning||done)return;
 const token=++transitionToken;transitioning=true; loading=.24;
 setTimeout(()=>{if(token!==transitionToken)return;enter(p);transitioning=false;loading=.25},235);
}
function startAt(p,dev,restore=false){transitionToken++;active=true;done=false;paused=false;modeDev=dev;collected=new Set();portalMode='boost';hasCrack=restore?!!readSave()?.hasCrack:BEATS.findIndex(b=>b[0]===p)>=6&&dev;$('#crack').hidden=!hasCrack;transitioning=false;showMenu(false);enter(p);}
function note(s){setNote(s);}
function enter(id){
 const found=BEATS.findIndex(row=>row[0]===id);if(found<0)return;
 idx=found;phase=id;t=0;voice=[];passiveVoice=false;after=null;$('#letter-sheet').hidden=true;$('#twp-status').hidden=true;showVoice();stage=stageFor();scene=null;combat=null;radioSpoken=false;removeMovie();
 input.clear();note(BEATS[idx][2]);$('#phase').textContent=cityNames.has(id)?'STRADA':fighting.has(id)?'ARCADE':id==='space'?'FRAMMENTI':id==='aurora'?'L’AURORA':'ESPLORAZIONE';
 $('#labelA').textContent=fighting.has(id)?'Pugno':'Interagisci';$('#labelB').textContent=fighting.has(id)?'Calcio':id==='chase'?'Azione':'—';
 if(paragraphStarts.includes(id))save();
 if(cityNames.has(id)){
  scene=createCity({phase:id,say:(lines)=>say(lines,null,id==='plaza'),heroImage:asset('ignazio-arcade-r1-idle.webp'),onDone:()=>{if(id==='escape'){if(voice.length){const cb=after;after=()=>{cb?.();goto('rewrite')};}else goto('rewrite');} else if(id==='plaza')goto('approach');else goto('road');}});
  if(id==='plaza'){stage.radioTime=0;}
  if(id==='escape'){if(!hasCrack)fx('crack');note('GO! · Porta sul retro');}
  return;
 }
 if(fighting.has(id)){
  const onDone=(r={})=>{
   if(r.outcome==='defeat'||r.outcome==='loss'||r.outcome==='lost'){say([['TwinVerse','Game over. Riprova dallo scontro.']],()=>enter(id));return;}
   if(id==='road'){stage.sub='car-exit';stage.x=758;stage.y=455;stage.companion=createCompanion(692,470);note('GO! · Sali su una delle loro auto');combat=null;}
   if(id==='guardiano'){if(voice.length)passiveVoice=false;stage.sub='collapse';stage.x=522;stage.y=447;stage.companion=createCompanion(468,463);combat=null;stage.delay=1.6;if(!hasCrack)fx('crack');note('GO! · Porta sul retro');}
   if(id==='assault')say([['Ignazio','Saranno… saranno finiti?']],()=>goto('threshold'));
   if(id==='false-climax')goto('reveal');
   if(id==='pascalz')goto('ending');
  };
  combat=createCombat({phase:id,onDone,say:(lines)=>say(lines,null,true),drawActor,drawBackdrop,fx,profile:{twpMode:id==='pascalz'?portalMode:'boost',twpModes:id==='pascalz'?[...collected]:['boost']}});
  if(id==='road')say(D.road);
  if(id==='guardiano')say(D.guardian);
  if(id==='pascalz'){if(!collected.size&&modeDev){collected.add('boost');collected.add('portal');}note('SELECT: scegli il potere TWP');stage.timer=4;}
  return;
 }
 if(id==='room'||id==='rewrite'){stage.x=365;stage.y=343;stage.companion=createCompanion(305,366);say(D[id]);}
 if(id==='approach'){stage.x=125;say(D.approach);}
 if(id==='threshold'){stage.x=155;stage.y=434;}
 if(id==='aurora'){stage.x=173;say(D.aurora);}
 if(id==='space'){stage.x=180;stage.y=442;say(D.ship);}
 if(id==='reveal')startMovie();
 if(id==='ending')say(D.truce,()=>{stage.delay=3;});
}
function contextual(i,title,text,then){stage.sub='reading';stage.text=text;stage.action=then;$('#letter-title').textContent=title;$('#letter-text').textContent=text;$('#letter-sheet').hidden=false;note('A · Torna al gioco');}
function roomUpdate(i){
 if(stage.sub==='reading'){if(i.aPressed){const fn=stage.action;stage.sub='desk-read';stage.action=null;$('#letter-sheet').hidden=true;fn?.();}return;}
 const x0=stage.x,y0=stage.y;
 walk(i,889,284,461);
 const blocked=roomBlocked;
 if(blocked(stage.x,stage.y)) {if(!blocked(stage.x,y0))stage.y=y0;else if(!blocked(x0,stage.y))stage.x=x0;else{stage.x=x0;stage.y=y0;}}
 const atDesk=Math.hypot(stage.x-445,(stage.y-347)*1.6)<56;
 const atDoor=Math.hypot(stage.x-642,(stage.y-302)*1.4)<68;
 if(!stage.met.has('desk')){
  note(atDesk?'A · Leggi il foglio':'Raggiungi la Lettera 22');
  if(i.aPressed&&atDesk){
   stage.met.add('desk');
   contextual(i,'Lettera 22',phase==='room'?folio1:folio2,()=>{
    if(phase==='room')say(D.afterLetter,()=>{fx('jolt');note('GO! · Esci di casa')});
    else{stage.sub='portal';stage.delay=3.0;tone('twp');}
   });
  }
 }else if(phase==='room'&&i.aPressed&&atDoor)goto('chase');
 if(phase==='rewrite'&&stage.sub==='portal'&&stage.delay>0){stage.delay-=dt;if(stage.delay<=0){stage.sub='rift';fx('rift');const token=transitionToken;setTimeout(()=>{if(phase==='rewrite'&&token===transitionToken)say(D.intrusion,()=>goto('assault'));},460);}}
}
function walk(i,limits=468,top=396,bottom=509){
 let m=Math.hypot(i.x,i.y);if(m>.2){stage.walk+=dt;stage.x=clamp(stage.x+i.x/Math.max(1,m)*183*dt,40,limits);stage.y=clamp(stage.y+i.y/Math.max(1,m)*103*dt,top,bottom);if(Math.abs(i.x)>.2)stage.face=Math.sign(i.x);}else stage.walk=0;
}
function drawWalk(g,x=stage.x,y=stage.y,id='ignazio',scale=1){drawActor(g,id,x,y,{facing:stage.face,frame:stage.walk?2+Math.floor(stage.walk*11)%6:0,scale});}
function companionBounds(){
 if(phase==='room'||phase==='rewrite')return {bounds:[70,889,284,461],blocked:roomBlocked,room:true};
 if(phase==='space')return {bounds:[40,2865,356,504]};
 if(phase==='road')return {bounds:[40,895,439,501]};
 if(phase==='approach')return {bounds:[40,906,413,509]};
 if(phase==='aurora')return {bounds:[40,911,393,506]};
 if(phase==='guardiano')return {bounds:[40,900,409,502]};
 return {bounds:[40,915,408,500]};
}
function ensureCompanion(){
 if(!stage.companion)stage.companion=createCompanion(Math.max(75,stage.x-65),stage.y+13);
 return stage.companion;
}
function stepAlly(){
 if(combat||scene||!['room','rewrite','road','guardiano','approach','threshold','aurora','space'].includes(phase))return;
 const c=ensureCompanion();stepCompanion(c,stage,dt,{...companionBounds(),frozen:(!!voice.length&&!passiveVoice)||stage.sub==='reading'||['elevator','hush','white','portal','rift'].includes(stage.sub)||phase==='guardiano'&&stage.delay>0});
}
function pairDraw(g,cam=0,scale=1,roomMode=false){
 const c=ensureCompanion(),a={x:stage.x,y:stage.y,id:'ignazio',face:stage.face,walk:stage.walk},b={...c,id:'evy'};
 for(const z of [a,b].sort((a,b)=>a.y-b.y)){
  const s=roomMode?.58+.00162*(z.y-284):scale;
  drawActor(g,z.id,z.x-cam,z.y,{scale:s*(z.id==='evy'?.98:1),facing:z.face,frame:z.walk?2+Math.floor(z.walk*11)%6:0});
 }
}
function updatePlay(i){
 if(stage.timer>0){stage.timer-=dt;if(stage.timer<=0&&phase==='pascalz')note(null);}
 if(scene){scene.update(dt,i);const q=scene.snapshot();$('#labelA').textContent=q.mode==='car'?(phase==='plaza'?'Esci':'—'):(phase==='escape'?'Interagisci':'Sali');$('#labelB').textContent=q.mode==='car'?(q.stage==='pursuit'||q.stage==='fast'?'Spara':'Frena'):'—';return;}
 if(combat){combat.update(dt,{...i,portalMode:portalMode==='portal'});return;}
 if(phase==='room'||phase==='rewrite')return roomUpdate(i);
 if(phase==='road'){walk(i,895,439,501);if(stage.x>795&&i.aPressed)goto('plaza');return;}
 if(phase==='guardiano'){if(stage.delay>0){stage.delay=Math.max(0,stage.delay-dt);return;}walk(i,900,409,502);if(stage.x>792&&i.aPressed)goto('escape');return;}
 if(phase==='approach'){
  const old=stage.x; walk(i,906,413,509);
  if(!stage.met.has('crowd')&&stage.x>272&&stage.x<387){if(!stage.met.has('rissa')){stage.met.add('rissa');note('Scansati o premi A per farti largo');}if(stage.y>471||stage.y<430||i.aPressed)stage.stagger=0;else if(i.right){stage.x=Math.min(stage.x,old+32*dt);stage.stagger=.18;}}
  if(stage.x>392&&!stage.met.has('crowd')){stage.met.add('crowd');say([['Voce','Vi stavamo aspettando.']],()=>note('GO! · Sali la scalinata'));}
  if(stage.x>823&&stage.met.has('crowd')&&i.aPressed)goto('guardiano');return;
 }
 if(phase==='threshold'){
  if(!stage.sub){walk(i,915,408,494);if(stage.x>495){stage.sub='elevator';stage.delay=1.2;note(null);tone('rift');}return;}
  if(stage.sub==='elevator'){stage.delay-=dt;if(stage.delay<0){stage.sub='hush';say(D.elevator,()=>{stage.sub='white';stage.delay=2.5;});}return;}
  if(stage.sub==='white'){stage.delay-=dt;if(stage.delay<0){stage.sub='rock';stage.delay=2;}}
  if(stage.sub==='rock'){walk(i,914,414,500);if(!stage.met.has('rock')){stage.met.add('rock');say([['Voce','Voi venite da mondi diversi e lontani.']],()=>note('GO! · Attraversa il quadro'));}
   if(stage.x>835&&(i.aPressed||i.right))goto('aurora');}
  return;
 }
 if(phase==='aurora'){
  walk(i,911,393,506);
  if(stage.x>734&&i.aPressed&&!stage.met.has('counter')){stage.met.add('counter');say(D.barCounter,()=>{combat=createCombat({phase:'aurora',say:(lines)=>say(lines,null,true),drawActor,drawBackdrop,fx,profile:{twpMode:'boost'},onDone:(r={})=>{combat=null;if(['defeat','lost','loss'].includes(r.outcome)){say([['TwinVerse','Game over. Riprova dall’Aurora.']],()=>enter('aurora'));return}stage.sub='bar-exit';stage.x=139;stage.y=455;stage.companion=createCompanion(198,466);note('A · Esci dall’Aurora');}});});}
  if(stage.sub==='bar-exit'&&stage.x<169&&i.aPressed)goto('space');return;
 }
 if(phase==='space'){
  walk(i,2865,356,504);
  const xmarks=[313,783,1273,1760,2223];
  const n=xmarks.findIndex(x=>Math.abs(x-stage.x)<62);
  if(n!==-1&&i.aPressed){
   if(!stage.met.has(n)){
    if(n===2){collected.add('boost');tone('twp');}
    if(n===4){collected.add('portal');tone('twp');}
   }
   stage.met.add(n);
   const more=n===0?[['Evy','La mia piccola… Cosa è successo?'],['Ignazio','A quanto pare tu non eri dentro… o forse sì?']]:[];
   const bonus=n===2?' TWP ottenuta: potenziamento di Evy.':n===4?' TWP ottenuta: varco difensivo contro Pascalz.':'';
   say([...more,[fragments[n][0],fragments[n][1]+bonus]],()=>{if(stage.met.size===5&&!stage.met.has('intent')){stage.met.add('intent');say(D.intent,()=>{fx('jolt');note('GO! · Raggiungi il bordo del vuoto')});}});
  }
  if(!voice.length&&!stage.met.has('intent'))note(n>=0?'A · '+fragments[n][0]:'Indizi · '+stage.met.size+'/5');
  if(stage.x>2640&&stage.met.has('intent')&&(i.aPressed||i.right))goto('false-climax');
  if(stage.x>2570&&!stage.met.has('intent'))note('Indizi mancanti: '+(5-stage.met.size)+' · Puoi tornare indietro');
  return;
 }
 if(phase==='reveal'&&(i.aPressed||t>8)&&t>1.8)goto('pascalz');
 if(phase==='ending'&&stage.delay>0){stage.delay-=dt;if(stage.delay<=0){done=true;save();showMenu(true);}}
}
let movie=null;
function startMovie(){
 movie=document.createElement('video');movie.src='assets/pascalz-reveal.mp4';movie.preload='auto';movie.playsInline=true;movie.muted=true;movie.setAttribute('aria-hidden','true');
 const v=movie;v.addEventListener('ended',()=>{if(phase==='reveal')goto('pascalz')});v.play().catch(()=>{});
}
function removeMovie(){if(movie){movie.pause();movie.removeAttribute('src');movie.load();movie=null;}}
function wordwrap(ctx,s,width){const lines=[];let ln='';for(const w of s.split(' ')){let q=ln?ln+' '+w:w;if(ln&&ctx.measureText(q).width>width){lines.push(ln);ln=w;}else ln=q;}if(ln)lines.push(ln);return lines;}
function exitMark(x,y){g.save();g.fillStyle='#fad114';g.font='bold 34px Lekton';g.textAlign='center';g.fillText('GO! ›',x,y+3*Math.sin(t*7));g.restore();}
function drawScene(){
 g.fillStyle='#000';g.fillRect(0,0,W,H);
 if(scene){/* native responsive city drawn by presenter */}
 else if(combat)combat.draw(g,W,H);
 else if(phase==='room'||phase==='rewrite'){
  room(g,W,H);
  pairDraw(g,0,1,true);
  if(!stage.met.has('desk'))interactRing(g,445,347,t,Math.hypot(stage.x-445,(stage.y-347)*1.6)<56);
  if(stage.met.has('desk')&&phase==='room')exitMark(635,257);
  if(stage.sub==='portal'||stage.sub==='rift'){
   g.save();g.globalAlpha=stage.sub==='portal'?Math.min(1,(3-stage.delay)*1.5):.9;
   line(g,[[603,286],[608,170],[682,169],[676,282]],'#fff9e2',3);g.restore();
  }

 }else if(phase==='road'){drawBackdrop(g,'road',W,H);car(g,820,439);pairDraw(g);exitMark(840,342);}
 else if(phase==='guardiano'){
  g.save();g.translate(0,stage.delay>0?(1.6-stage.delay)*64:0);drawBackdrop(g,'guardiano',W,H);g.restore();
  pairDraw(g);if(stage.delay>0)rect(g,0,0,W,H,'rgba(15,9,20,'+(.34+Math.sin(t*19)*.12)+')');exitMark(826,370);
 }else if(phase==='approach'){
  drawBackdrop(g,'approach',W,H);
  for(let n=0;n<16;n++){const split=stage.met.has('crowd')?Math.min(1,Math.max(0,(stage.x-392)/180)):0;const side=n%2?1:-1;const x=277+n*33,y=448+Math.sin(n*2)*28+side*split*38;if(Math.abs(x-stage.x)<62&&split>.45)continue;g.globalAlpha=.73;drawActor(g,'penna-'+String(n%9+1).padStart(2,'0'),x,y,{scale:.59,facing:side});g.globalAlpha=1;}
  pairDraw(g,0,.86);if(stage.met.has('crowd'))exitMark(850,353);
 }else if(phase==='threshold'){
  const rock=stage.sub==='rock';
  if(!stage.sub){drawBackdrop(g,'assalto',W,H,t*30);const a=clamp((stage.x-180)/312,0,1);rect(g,0,0,W,H,'rgba(0,0,0,'+a+')');if(a>.24&&a<.86){const y=152+Math.floor(t*4)%7*28;g.save();g.globalAlpha=.22;rect(g,44,y,302,5,'#7257ad');rect(g,523,y+31,375,2,'#907aca');g.restore();}}
  if(rock){drawBackdrop(g,'quarta',W,H);
   for(let j=0;j<12;j++){const pos=((j*149+t*(11+j%3*12))%(W+108))-54,yy=84+(j*79)%285;
    g.save();g.translate(pos,yy);g.rotate(t*.2+j*1.6);g.globalAlpha=j%4===0?.85:.46;
    if(j%4===0){polygon(g,[[-14,-9],[16,-9],[16,8],[-14,8]],'#73695f');line(g,[[-12,-7],[12,-7],[12,5],[-12,5]],'#b2a292',1);rect(g,-9,-5,14,9,'#292331');}
    else if(j%4===1){line(g,[[-5,-11],[-5,0],[11,0],[11,8]],'#7f7974',3);line(g,[[-7,1],[-8,10]],'#b2a599',2);}
    else if(j%4===2){g.strokeStyle='#b9ac79';g.lineWidth=2;g.beginPath();g.ellipse(0,0,9,6,0,0,7);g.stroke();}
    else polygon(g,[[-6,-4],[4,-9],[9,0],[3,6]],'#5a5965');g.restore();
   }
   if(stage.x>641)exitMark(849,364);}
  if(stage.sub==='white')rect(g,0,0,W,H,stage.delay>1?'#fff':('#dddce3'));
  if(stage.sub==='elevator'||stage.sub==='hush'){
   const slip=asset('ignazio-balance.webp'),e=ensureCompanion();
   if(slip){const sw=slip.width/6;g.drawImage(slip,(Math.floor(t*9)%6)*sw,0,sw,slip.height,stage.x-63,stage.y-136,129,136);drawActor(g,'evy',e.x,e.y,{scale:.96,facing:e.face,frame:0});}
   else pairDraw(g,0,.94);
  }else pairDraw(g,0,.94);
 }else if(phase==='aurora'){drawBackdrop(g,'aurora',W,H);pairDraw(g,0,.91);if(stage.sub==='bar-exit')exitMark(122,381);else interactRing(g,786,448,t,stage.x>734);}
 else if(phase==='space'){
  if(!cover(g,asset('void.svg'),W,H,stage.x/3))drawBackdrop(g,'quarta',W,H,stage.x/3);
  const cam=clamp(stage.x-390,0,1945);
  for(let n=0;n<37;n++){g.globalAlpha=.18+(n%4)*.078;const x=((n*121+(t*3+n%3*2)-cam*.5)%W+W)%W,y=104+n*59%324;polygon(g,[[x,y],[x+5+n%10,y-4],[x+13+n%17,y+2],[x+6,y+5]],n%4?'#a29aab':'#6085a4');}g.globalAlpha=1;
  [313,783,1273,1760,2223].forEach((x,n)=>{x-=cam;const a=clamp((639-Math.abs(x-(stage.x-cam)))/320,.05,1);if(x>-200&&x<W+200)drawFragment(g,n,x,404,a);if(x>0&&x<W){interactRing(g,x,446,t,Math.abs(x-(stage.x-cam))<62);if((n===2||n===4)&&!stage.met.has(n)){const py=414+Math.sin(t*5+n)*3;g.save();g.shadowBlur=12;g.shadowColor=n===2?'#dd9dff':'#8de4ff';polygon(g,[[x,py-10],[x+8,py],[x,py+10],[x-8,py]],n===2?'#dca1ff':'#83d8f6');polygon(g,[[x,py-8],[x+2,py],[x,py+8],[x-2,py]],'#fcf3dc');g.restore();}}});
  pairDraw(g,cam,.94);
  if(stage.met.has('intent'))exitMark(2658-cam,389);
 }else if(phase==='reveal'){if(movie?.readyState>=2&&movie.currentTime>.02)g.drawImage(movie,0,0,W,H);else{const img=asset('pascalz-front.png');if(img)cover(g,img,W,H);else drawActor(g,'pascalz',W*.5,H*.83,{scale:1.55});}}
 else if(phase==='ending'){
  const v=clamp(stage.delay>0?stage.delay/3:1,0,1);g.save();g.globalAlpha=v;const p=asset('pascalz-front.png');
  if(p&&voice.length)cover(g,p,W,H);else{
   for(const x of [454,505]){let l=g.createRadialGradient(x,247,1,x,247,33);l.addColorStop(0,'#ffb2b2');l.addColorStop(.21,'#c1213c');l.addColorStop(1,'#34081800');g.fillStyle=l;g.fillRect(x-33,214,66,66);}
  }g.restore();
 }
 if(fxTimer>0&&fxKind==='rift'){g.save();g.globalAlpha=fxTimer*.9;line(g,[[616,30],[577,96],[599,105],[548,157],[574,172],[513,266],[549,270],[485,405]],'#a59cf5',3);g.restore();}
 if(loading>0)rect(g,0,0,W,H,`rgba(0,0,0,${clamp(loading/.25,0,1)})`);
}
function car(g,x,y){g.save();g.translate(x,y);polygon(g,[[-98,0],[-86,-32],[-57,-35],[-28,-63],[42,-62],[72,-33],[105,-27],[106,0]],'#2f4d65');line(g,[[-45,-34],[-20,-56],[33,-55],[59,-34]],'#8395a2',2);for(const q of [-61,65]){g.fillStyle='#151719';g.beginPath();g.arc(q,-2,15,0,7);g.fill();g.strokeStyle='#5e6572';g.stroke()}g.restore();}
let last=0;
function syncTwp(i){
 const el=$('#twp-status'),s=combat?.snapshot(),supported=!!s&&['guardiano','assault','pascalz'].includes(phase);
 el.hidden=!supported;
 if(!supported)return;
 const charge=Math.round(s.charge),active=s.cast>0||!!s.portal;
 el.dataset.ready=String(!!s.twpAvailable&&(!voice.length||passiveVoice));
 const label=voice.length&&!passiveVoice?'A · Continua il dialogo; poi usa la TWP':active?(s.castMode==='portal'?'VARCO DIFENSIVO ATTIVO':'EVY POTENZIATA'):i.comboStage==='release'?'Rilascia A':i.comboStage==='b'?'Premi B':i.guardReady?'GUARDIA! Premi A, rilascia, poi B':s.twpAvailable?(phase==='pascalz'?(portalMode==='portal'?'VARCO':'EVY')+' · SELECT · ':'')+'PRONTA · giro completo → A → B':'RICARICA · '+charge+'%';
 if(el.querySelector('span').textContent!==label)el.querySelector('span').textContent=label;
 el.querySelector('progress').value=active?Math.round(s.cast>0?s.cast/5.4*100:s.portal.t/4.9*100):charge;
}
function tick(now){
 currentRAF=requestAnimationFrame(tick);
 dt=Math.min(.035,Math.max(0,(now-last)/1000));last=now;
 if(!active){room(g,W,H);presenter.present({phase:'room',stage:{x:445,y:350},dt,loading:0});return;}
 if(paused)return;
 t+=dt;if(fxTimer>0)fxTimer=dec(fxTimer-dt);if(loading>0&&!transitioning)loading=dec(loading-dt);
 const i=input.read();$('#keys').textContent=i.guardReady?'GUARDIA · A POI B':'Frecce / WASD · E o Spazio · X';
 if(voice.length&&!passiveVoice){$('#labelA').textContent='Continua';$('#labelB').textContent='—';}else if(combat){$('#labelA').textContent='Pugno';$('#labelB').textContent='Calcio';}else if(!scene){$('#labelA').textContent='Interagisci';$('#labelB').textContent='—';}
 if(voice.length){if(passiveVoice){voiceTime-=dt;if(voiceTime<=0)advance();if(!transitioning)updatePlay(i);}else if(i.aPressed)advance();}
 else if(!transitioning)updatePlay(i);
 stepAlly();syncTwp(i);drawScene();presenter.present({phase,stage,combat,scene,dt,loading});
}
const pickVisible=()=>{const l=$('#dev-list');l.hidden=!l.hidden;if(!l.hidden)l.querySelector('button')?.focus();};
$('#new').addEventListener('click',()=>startAt('room',false));
$('#continue').addEventListener('click',()=>{const z=readSave();if(z)startAt(z.cp,false,true)});
$('#save').addEventListener('click',()=>{save();$('#paper-note').textContent='Partita salvata al checkpoint del riquadro.';});
$('#install').addEventListener('click',()=>{const el=$('#install-guide');el.hidden=!el.hidden;$('#install').setAttribute('aria-expanded',String(!el.hidden));if(!el.hidden)el.scrollIntoView({block:'nearest'});});
const fitPaper=()=>$('#paper').style.setProperty('--paper-height',$('#glass').clientHeight+'px');new ResizeObserver(fitPaper).observe($('#glass'));fitPaper();
$('#return').addEventListener('click',()=>showMenu(false));$('#dev').addEventListener('click',pickVisible);
function toggleAudio(){audioOn=!audioOn;for(const id of ['#audio','#sound']){$(id).textContent='Audio: '+(audioOn?'sì':'no');$(id).setAttribute('aria-pressed',String(audioOn));}tone('tick');}
$('#audio').addEventListener('click',toggleAudio);$('#sound').addEventListener('click',toggleAudio);
$('#letter-close').addEventListener('click',()=>{if(stage.sub==='reading'&&!paused)roomUpdate({aPressed:true,x:0,y:0})});
$('#dialog').addEventListener('pointerdown',e=>{e.preventDefault();advance()});
for(const p of paragraphStarts){const b=document.createElement('button');const n=BEATS.find(x=>x[0]===p);b.textContent=n[1];b.addEventListener('click',()=>startAt(p,true));$('#dev-list').append(b);}
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&new URLSearchParams(location.search).has('qa')){
 window.__beta2={state:()=>({phase,idx,active,paused,done,modeDev,voice:voice.length,x:stage.x,y:stage.y,sub:stage.sub,companion:stage.companion&&{...stage.companion},collected:[...collected],portalMode,crack:hasCrack,scene:scene?.snapshot(),combat:combat?.snapshot(),input:input.diagnostic()}),go:id=>startAt(id,true),pulse:(cmd,seconds=1/120)=>{const prev=dt;dt=Math.min(seconds,.065);t+=dt;const prevPhase=phase;if(voice.length){if(cmd.aPressed||cmd.skip)advance();}else if(!transitioning)updatePlay({x:0,y:0,...cmd});stepAlly();dt=prev;return prevPhase===phase&&!transitioning;}};
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ac?.state==='running')ac.suspend().catch(()=>{});});
for(const n of ['camera.webp','spiga.webp','assalto.webp','aurora.webp','quarta.webp','evy-arcade-r1-idle.webp','ignazio-arcade-r1-idle.webp'])asset(n);
requestAnimationFrame(tick);showMenu(true);
