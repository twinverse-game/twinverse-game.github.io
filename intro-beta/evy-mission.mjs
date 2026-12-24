import {KICK_DURATION,KICK_IMPACT} from '../demo-6/assets/evy-kick-r2.mjs';
import {BUNKER,bunkerTarget,makeBunker,moveBunker,escapeFire,dealLines} from './evy-bunker.mjs?v=r73';
import {makeMissionArt} from './evy-mission-art.mjs?v=r130';
import {resetFlight,stepFlight,flightAction} from './evy-flight.mjs?v=r125';
import {alienGear,gearTarget,disarm} from './alien-equipment.mjs?v=r73';
import {shotFrom,alienMuzzle} from './weapon-cels.mjs?v=r44';
import {arenaStats,hitDamage} from './evy-balance.mjs?v=r92';
import {arenaDebris,stepArenaDebris} from './evy-debris.mjs?v=r46';
import {PORT_DOOR,PORT_DOOR_REACH} from './evy-port-interaction.mjs?v=r73';
export {PORT_DOOR};
export const CLIENT_DESK=BUNKER.desk.x;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const LETTER_BEATS=Object.freeze({room:0,dolly:.86,typing:1.55,eyes:3.18,reading:8,rift:9.48,plunge:9.56,flash:10.15,pov:10.18,swing:13.53});
export const letterRoomLive=s=>s?.stage==='writing'&&s.stageTime<LETTER_BEATS.pov;
const beats=LETTER_BEATS;
export function writingBeat(t){return Object.keys(beats).reverse().find(k=>t>=beats[k])??'room'}
export const cast=Object.freeze([
 {id:'raptor',name:'Turok',hp:arenaStats.raptor.resistance,strength:arenaStats.raptor.strength,x:204,y:17,speed:45,wind:.64,range:58},
 {id:'shark',name:'Sharek',hp:arenaStats.shark.resistance,strength:arenaStats.shark.strength,x:264,y:6,speed:53,wind:.76,range:131},
 {id:'squid',name:'Pyoverskj',hp:arenaStats.squid.resistance,strength:arenaStats.squid.strength,x:299,y:38,speed:37,wind:.84,range:57},
]);
export function makeMission({cue=()=>{},mode=()=>{},render=()=>{},talk=()=>{},rng=Math.random}={}){
 let state;
 const fresh=(stage='writing')=>({stage,t:0,stageTime:0,beat:'room',p:{x:55,y:26,face:1,hp:arenaStats.evy.resistance,max:arenaStats.evy.resistance,strength:arenaStats.evy.strength,lives:3,attack:null,hit:0,ko:0,guard:0,dash:0,dodge:0,lastBack:-3,wasBack:false,combo:0,moving:false,held:null},enemies:cast.map((e,i)=>({...e,max:e.hp,tell:0,wait:1.55+i*.43,down:0,lift:0,hit:0,strike:0,armed:true,variant:0,n:0,stagger:0,face:-1,moving:false})),turn:0,projectiles:[],shots:[],wave:0,score:0,cd:0,started:false,typing:0,timer:0,fragment:{x:235,y:20},berth:{x:275,y:23},loot:[],alliedShots:[],fragmentTaken:['flight','launch','arrive','port','office','deal','escape','warp','lair','reprise','demo6','safe'].includes(stage),firstStrike:false,freeze:0,impact:null,input:null,flight:null,debris:arenaDebris(),bunker:makeBunker(stage),knobTaken:false});
 const TRIO_HP_SCALE=3;
 function beginTrio(s){
  if(s.trioHealth)return;
  s.trioHealth=true;
  for(const e of s.enemies){e.hp*=TRIO_HP_SCALE;e.max*=TRIO_HP_SCALE;}
 }
 const stationPosition=(s,stage)=>{
  if(stage==='port'){s.p.x=68;s.p.y=14;s.p.face=1;}
  if(stage==='office'){s.p.x=45;s.p.y=157;s.p.face=1;s.bunker=makeBunker(stage);}
  if(stage==='safe'){s.p.x=49;s.p.y=166;s.p.face=1;}
 };
 const reset=(stage='writing')=>{state=fresh(stage);stationPosition(state,stage);if(stage==='escape'){state.p.x=BUNKER.desk.x;state.p.y=119;state.fragmentTaken=false;}if(stage==='flight')resetFlight(state);if(stage==='fight'){beginTrio(state);addArenaGear(state);}mode(stage);return state;};
 function addArenaGear(s){
  for(const [id,x,y] of [['shard',166,8],['rod',114,44]])if(!s.loot.some(q=>q.id===id))s.loot.push({id,owner:null,uses:alienGear[id].uses,x,y,status:'ground',fall:0});
 }
 const switchTo=stage=>{state.stage=stage;stationPosition(state,stage);if(stage==='fight'){beginTrio(state);addArenaGear(state);}state.stageTime=0;state.projectiles=[];state.alliedShots=[];state.shots=[];state.cd=0;state.p.moving=false;state.p.attack=null;if(stage==='flight')resetFlight(state);mode(stage);};
 const contact=(s,e,{stagger=false}={})=>{
  if(e.id==='squid'||!e.armed)return null;
  // A hard stagger can knock equipment loose; the first real fall always does.
  if(stagger&&rng()>=.45)return null;
  const q=disarm(s,e);if(q){const origin=alienMuzzle(e);q.dropX=origin.x-q.x;q.dropH=Math.max(16,-origin.dy);cue('drop');}return q;
 };
 const beginAttack=(s,key)=>{
  const p=s.p;
  if(p.ko>0||p.dash>0)return;
  if(p.attack){if(p.attack.t>p.attack.end*.60)p.buffer=key;return;}
  const loot=key==='a'?gearTarget(s):null;
  if(key==='grapple'){p.attack={key,t:0,active:.18,end:.82,done:false};}
  else if(loot?.type==='pickup'){p.face=Math.sign(loot.item.x-p.x)||p.face;p.attack={key:'pickup',t:0,active:.14,end:.32,done:false,item:loot.item};}
  else if(loot?.type==='use'){const cfg=alienGear[loot.item.id];p.attack={key:'gear',t:0,active:cfg.active,end:cfg.end,done:false,item:loot.item};}
  else if(key==='b'){p.attack={key,t:0,active:KICK_IMPACT,end:KICK_DURATION,done:false};p.combo=0;}
  else{
   p.combo=s.t-(p.lastA??-3)<.66?(p.combo+1)%3:0;p.lastA=s.t;
   const combo=p.combo;
   p.attack={key,t:0,active:[.085,.095,.135][combo],end:[.25,.27,.39][combo],done:false,combo};
  }
  cue('swing');
 };
 const attack=key=>{
  const s=state;if(!s)return;
  if(s.stage==='writing'){
   if(key==='a'&&s.letterWaiting){
    s.letterWaiting=false;s.stageTime=LETTER_BEATS.rift;s.beat='rift';cue('rift');
   }
   return;
  }
  if(s.stage==='fight'&&!s.p.ko&&!s.arenaHold){
   if(key==='ab'){s.input=null;if(s.p.attack)s.p.buffer='grapple';else beginAttack(s,'grapple');return;}
   if(s.input&&s.input.key!==key&&s.t-s.input.at<=.17){s.input=null;beginAttack(s,'grapple');}
   else if(!s.input)s.input={key,at:s.t};
  }else if(s.stage==='boarding'){
   const target=gearTarget(s);
   if(key==='a'&&target?.type==='fragment'){s.fragmentTaken=true;cue('clear');}
   else if(key==='a'&&target?.type==='board'){switchTo('launch');cue('launch');}
   else if(key==='a'&&target?.type==='pickup'){pocket(s,target.item);}
  }
  else if(key==='a'&&s.stage==='port'&&Math.abs(s.p.x-PORT_DOOR)<=PORT_DOOR_REACH){switchTo('office');cue('clear');}
  else if(key==='a'&&s.stage==='office'&&!s.p.ko&&bunkerTarget(s)?.kind==='deal'){
   switchTo('deal');s.bunker.dealBeat=0;talk(...dealLines[0],2.20);
  }else if(key==='a'&&s.stage==='escape'&&!s.p.ko){
   const b=bunkerTarget(s);if(!b)return;
   if(b.kind==='door'){switchTo('warp');cue('landing');}
   else if(b.kind==='knob'){
    const p=s.p,q=BUNKER.knob,dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy*1.12),u=Math.min(1,15/Math.max(1,d));
    const approach=d>16?.22:0;
    s.bunker.collect={kind:'knob',t:0,approach,duration:.72+approach,from:{x:p.x,y:p.y},to:{x:q.x+dx*u,y:q.y+dy*u}};
    p.moving=false;p.face=Math.sign(q.x-p.x)||p.face;
   }else{
    s.bunker.loot.fragment=true;s.fragmentTaken=true;s.bunker.stolen='fragment';
    s.bunker.direction=7;cue('clear');talk('evy','«E questo viene con me.»',2.1);
   }
  }
  else if(s.stage==='flight')flightAction(s,key,cue);
  else if(s.stage==='retry')reset(s.retry);
 };
 function pocket(s,item){
  if(item?.status!=='ground'||s.p.held)return;
  s.p.held=item;item.status='held';item.fall=0;cue('clear');
 }
 function wound(s,e,n,{heavy=false,grip=false,dir=s.p.face}={}){
  if(!e.hp)return;
  const old=e.x;e.hp=Math.max(0,e.hp-n);
  const holding=!!e.answer&&e.hp>0&&!grip,chain=s.t-(e.lastWound??-3)<.66?(e.chain??0)+1:1;
  e.lastWound=s.t;e.chain=chain;
  if(!holding){
   e.tell=0;e.strike=0;
   // Nonlethal follow-ups keep the opponent in the fight, but cannot reset
   // the entire wind-up interval indefinitely.
   e.wait=Math.min(Math.max(0,e.wait),.24);
   e.hit=heavy?.24:.12;
   if(grip){
    e.down=1.19;e.throwBeat={t:0,x:old,y:e.y,dir,heroX:s.p.x,contact:false,bumps:0};
   }else{
    if(!e.hp||heavy&&e.stagger>=1){e.down=.73;e.stagger=0;contact(s,e);}
    else if(heavy){e.stagger++;contact(s,e,{stagger:true});}
    e.x=clamp(e.x+dir*(heavy?17:6),15,305);
   }
   if(e.hp&&chain>=3&&e.down<=0){e.answer=.72;e.hit=0;e.wait=0;e.chain=0;}
  }
  if(!e.hp){e.answer=0;e.tell=0;e.strike=0;}
  s.freeze=grip?.072:heavy?.055:.035;s.impact={x:(old+s.p.x)*.5,y:e.y,t:.24,kind:heavy?'heavy':'spark'};
  s.firstStrike=true;cue('hit');
 }
 function flightOfVictim(s,e,dt){
  const q=e.throwBeat;if(!q)return;
  const t=q.t+=dt;
  if(t<.22){
   const f=t/.22;e.x=q.x+(q.heroX+q.dir*9-q.x)*f;e.lift=27*Math.sin(f*Math.PI*.5);return;
  }
  const u=t-.22,durations=[.31,.20,.14,.10],distance=[39,16,8,5],heights=[30,15,8,3];
  let elapsed=0,dx=0;
  for(let i=0;i<durations.length;i++){
   const d=durations[i];if(u>=elapsed+d){elapsed+=d;dx+=distance[i];
    if(q.bumps<=i){q.bumps=i+1;if(i===0)contact(s,e);if(i<3)cue('bounce');}continue;}
   const f=clamp((u-elapsed)/d,0,1);e.x=clamp(q.heroX+q.dir*(9+dx+distance[i]*f),15,305);
   e.lift=heights[i]*4*f*(1-f)+(i===0?27*(1-f):0);return;
  }
  e.lift=0;e.throwBeat=null;
 }
 function hit(s,amount,source=null){
  const p=s.p;
  if(p.ko||p.hit>0||p.dodge>0||s.stage==='retry')return false;
  if(s.stage==='fight'&&p.guard>0&&!source?.debris){
   p.guard=0;s.freeze=.072;s.impact={x:p.x,y:p.y,t:.19,kind:'guard'};
   if(source){source.hit=.44;source.tell=0;source.wait=.88;}
   cue('parry');return true;
  }
  p.hp=Math.max(0,p.hp-amount);p.hit=.66;cue('hit');
  s.impact={x:p.x,y:p.y,t:.24,kind:'hurt'};
  if(s.stage==='fight'){p.attack=null;p.buffer=null;s.input=null;p.x=clamp(p.x-(source?Math.sign(source.x-p.x):p.face)*(amount>=13?19:8),19,306);}
  if(!p.hp){
   p.lives--;s.input=null;p.buffer=null;p.attack=null;
   if(p.lives<1){s.retry=s.stage;switchTo('retry');}
   else{p.ko=s.stage==='fight'?.85:1.04;p.hit=2.2;if(s.stage==='flight'){s.bolts=[];s.flight.charge=Math.max(1,s.flight.charge);}}
  }
  return true;
 }
 function move(s,a,dt,speed,lim){
  const p=s.p,n=Math.max(1,Math.hypot(a.x,a.y));p.moving=Math.hypot(a.x,a.y)>.16;
  p.x=clamp(p.x+a.x*speed*dt/n,lim[0],lim[1]);p.y=clamp(p.y-a.y*speed*dt/n,lim[2],lim[3]);if(Math.abs(a.x)>.15)p.face=Math.sign(a.x);
 }
 function fight(s,dt,a){
  const p=s.p;
  if(s.arenaHold){
   s.arenaHold.time-=dt;
   if(s.arenaHold.kind==='rise'){
    const boss=s.enemies[0];boss.revive=Math.max(0,s.arenaHold.time-2.98);
    if(!boss.revive&&!s.arenaHold.spoken){
     s.arenaHold.spoken=true;
     talk('turok','Nnno… non è possibile! Noi portiamo la morte!!!',3.05);
    }
    if(s.arenaHold.time<=0){boss.revive=0;boss.wait=.58;s.arenaHold=null;}
   }else if(s.arenaHold.time<=0){switchTo('boarding');cue('clear');}
   return;
  }
  if(s.impact)s.impact.t=Math.max(0,s.impact.t-dt);
  if(s.freeze>0){s.freeze-=dt;return;}
  if(s.input&&s.t-s.input.at>=.12){const input=s.input;s.input=null;beginAttack(s,input.key);}
  const nearest=s.enemies.filter(e=>e.hp).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
  const toward=Math.sign((nearest?.x??p.x+p.face)-p.x)||p.face;
  const back=a.x*toward<-.43;
  p.guard=Math.max(0,p.guard-dt);
  if(back&&!p.wasBack&&!p.ko&&!p.attack){
   p.guard=.19;
   if(s.t-p.lastBack<.32){p.dash=.22;p.dodge=.23;p.guard=0;p.face=toward;cue('swing');}
   p.lastBack=s.t;
  }
  p.wasBack=back;
  if(p.ko)p.moving=false;
  else if(p.dash>0){p.dash-=dt;p.x=clamp(p.x-p.face*169*dt,19,306);p.moving=false;}
  else if(!p.attack||p.attack.t>p.attack.end*.72){move(s,a,dt,119,[19,306,0,50]);if(back)p.face=toward;}
  else p.moving=false;
  if(p.attack){
   const m=p.attack;m.t+=dt;
   if(!m.done&&m.t>=m.active){
    m.done=true;
    const kick=m.key==='b',grip=m.key==='grapple',kit=m.key==='gear'?alienGear[m.item.id]:null,heavy=kick||grip||m.combo===2||kit?.pose==='blunt';
    if(m.key==='pickup'){if(m.item.status==='ground'&&Math.abs(m.item.x-p.x)<36&&Math.abs(m.item.y-p.y)<26)pocket(s,m.item);}
    else if(kit?.type==='shot'){
     s.alliedShots.push({id:m.item.id,...shotFrom(p,kit.pose),dir:p.face,time:kit.reach/kit.velocity});cue(kit.pose==='heavy'?'heavy-shot':'shot');
    }else{
     const reach=grip?34:kit?.reach??(heavy?52:41);
     const near=s.enemies.filter(e=>e.hp&&!e.down&&Math.abs(e.y-p.y)<(kit?.radius??(heavy?20:17))&&Math.abs(e.x-p.x)<reach&&(e.x-p.x)*p.face>=-8).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
     for(const e of near.slice(0,kick||kit?.type==='swing'?2:1))wound(s,e,kit?.damage??hitDamage('evy',grip?'grapple':kick?'kick':['jab','straight','finisher'][m.combo??0]),{grip,heavy});
    }
    if(kit&&p.held===m.item&&--m.item.uses<=0){m.item.status='spent';p.held=null;}

   }
   if(m.t>m.end){p.attack=null;const key=p.buffer;p.buffer=null;if(key)beginAttack(s,key);}
  }
  for(const [i,e] of s.enemies.entries()){
   if(e.throwBeat)flightOfVictim(s,e,dt);
   const wasDown=e.down>0;
   e.hit=Math.max(0,e.hit-dt);e.strike=Math.max(0,e.strike-dt);e.down=Math.max(0,e.down-dt);e.moving=false;
   e.answer=Math.max(0,(e.answer??0)-dt);
   if(wasDown&&!e.down&&e.hp){e.answer=.72;e.wait=Math.min(e.wait,.1);e.chain=0;}
   if(!e.hp||e.hit>0||e.down>0||p.ko)continue;
   const dx=p.x-e.x,dy=p.y-e.y;e.face=Math.sign(dx)||-1;
   if(e.tell>0){
    e.tell-=dt;if(e.tell<=0){
     e.tell=0;e.answer=0;e.strike=.30;e.wait=1.02;s.turn=(i+1)%3;const v=e.variant;e.n++;
     if(e.armed&&(e.id==='shark'&&v===0||e.id==='raptor'&&v===1)){
      const theta=Math.atan2(dy,dx);
      for(const delta of e.id==='raptor'?[-.19,.19]:[0])s.projectiles.push({...alienMuzzle(e),vx:Math.cos(theta+delta)*126,vy:Math.sin(theta+delta)*126,life:2,kind:e.id,damage:hitDamage(e.id,arenaStats[e.id].weapon)});
      cue('enemy-shot');
     }else{
      const dash=e.id==='shark'?23:e.id==='raptor'?18:0;
      e.x=clamp(e.x+e.face*dash,15,305);
      if(Math.abs(p.x-e.x)<(e.armed&&e.id==='squid'&&v===1?52:40)&&Math.abs(dy)<(v===1?24:16))hit(s,hitDamage(e.id,e.id==='squid'?'blunt':(v===1?'straight':'jab')),e);
     }
    }continue;
   }
   if(e.strike>0)continue;
   e.wait-=dt;
   if(!s.firstStrike&&s.stageTime<3.0&&e.id!=='raptor')continue;
   const available=[0,1,2].map(n=>(s.turn+n)%3).filter(n=>{
    const f=s.enemies[n],dist=Math.abs(p.x-f.x),v=f.n%2;
    const ranged=f.armed&&(f.id==='raptor'&&v===1||f.id==='shark'&&v===0);
    return f.hp&&!f.down&&!f.hit&&!f.strike&&f.wait<=0&&dist<(ranged?118:f.id==='shark'?51:f.id==='squid'&&v===1?49:42)&&Math.abs(p.y-f.y)<20;
   });
   const next=available.find(n=>s.enemies[n].answer>0)??available[0];
   const v=e.n%2,far=e.armed&&(e.id==='raptor'&&v===1||e.id==='shark'&&v===0),reach=far?118:e.id==='shark'?51:e.id==='squid'&&v===1?49:42;
   if(!s.enemies.some(e=>e.hp&&e.tell>0)&&i===next&&e.wait<=0&&Math.abs(dx)<reach&&Math.abs(dy)<20){e.variant=v;e.tell=e.wind*(v===1?.93:1);e.windMax=e.tell;if(e.answer)e.answer=e.tell+.06;cue('tell');continue;}
   const goal=far?72:e.id==='shark'?41:31;
   if(Math.abs(dx)>goal){e.x+=Math.sign(dx)*e.speed*dt;e.moving=true;}
   if(Math.abs(dy)>4){e.y+=Math.sign(dy)*e.speed*.58*dt;e.moving=true;}
  }
  for(const b of s.projectiles){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(Math.abs(p.x-b.x)<10&&Math.abs(p.y-b.y)<8&&hit(s,b.damage)){b.life=0;}}
  for(const b of s.alliedShots){
   const cfg=alienGear[b.id],from=b.x;b.x+=b.dir*cfg.velocity*dt;b.time-=dt;
   const hit=s.enemies.filter(e=>e.hp&&!e.down&&Math.abs(e.y-b.y)<cfg.radius&&e.x>=Math.min(from,b.x)-5&&e.x<=Math.max(from,b.x)+5).sort((a,b)=>Math.abs(a.x-from)-Math.abs(b.x-from))[0];
   if(hit){wound(s,hit,cfg.damage,{heavy:b.id==='pod',dir:b.dir});b.time=0;}
  }
  s.alliedShots=s.alliedShots.filter(b=>b.time>0&&b.x>-14&&b.x<334);
  s.projectiles=s.projectiles.filter(b=>b.life>0);
  if(s.stage==='fight'&&s.enemies.every(e=>!e.hp&&!e.down&&!e.throwBeat)&&!p.ko){
   p.attack=null;p.buffer=null;p.moving=false;s.input=null;s.projectiles=[];s.alliedShots=[];
   s.debris=arenaDebris();
   if(!s.secondRound){
    const boss=s.enemies[0];s.secondRound=true;
    Object.assign(boss,{hp:boss.max/2,revive:1.10,hit:0,stagger:0,answer:0,chain:0,down:0,wait:.58,tell:0,strike:0,lift:0,n:0,variant:0});
    s.turn=0;s.firstStrike=true;s.arenaHold={kind:'rise',time:4.08};
    cue('landing');
   }else{
    s.arenaHold={kind:'last-word',time:3.15};
    talk('evy','Ieri portavi la morte, oggi la morte porta te!',3.15);
   }
  }
 }
 function update(dt,axes={x:0,y:0}){
  const s=state;if(!s)return;dt=clamp(dt,0,.05);
  s.t+=dt;
  const before=s.stageTime;
  s.stageTime+=dt;
  if(s.stage==='writing'&&before<=LETTER_BEATS.reading&&s.stageTime>=LETTER_BEATS.reading){
   s.stageTime=LETTER_BEATS.reading;s.letterWaiting=true;
  }
  const p=s.p;for(const q of s.loot)q.fall=Math.max(0,q.fall-dt);
  p.hit=Math.max(0,p.hit-dt);p.dodge=Math.max(0,p.dodge-dt);
  if(p.ko){p.ko=Math.max(0,p.ko-dt);if(!p.ko){p.hp=p.max;if(s.stage==='flight'){p.x=160;p.y=355;}cue('clear');}}

  if(s.stage==='writing'){
   const t=s.stageTime,b=writingBeat(t),lineStart=LETTER_BEATS.eyes+.27;
   if(!s.letterLine&&t>=lineStart&&t<LETTER_BEATS.rift){
    s.letterLine=true;
    talk('ignazio','Che mondo strano… tutta ispirazione per la mia creazione!',4.55);
   }
   if(b!==s.beat){s.beat=b;if(b==='rift'||b==='pov')cue(b);}
   if(t>=LETTER_BEATS.typing&&t<LETTER_BEATS.eyes+.24){const count=Math.floor((t-LETTER_BEATS.typing)*8);if(count>s.typing){s.typing=count;cue('type');}}
   if(t>=LETTER_BEATS.pov+1.97&&!s.introImpact){s.introImpact=true;cue('landing');}
   if(t>=LETTER_BEATS.pov+2.81&&!s.introBlast){s.introBlast=true;cue('enemy-shot');}
   if(t>=LETTER_BEATS.pov+4.91)switchTo('fight');
  }else if(s.stage==='fight'){
   fight(s,dt,axes);
   if(s.stage==='fight'&&!s.arenaHold)stepArenaDebris(s.debris,dt,p,s.enemies,{
    hit:(n,src)=>hit(s,n,{...src,debris:true}),
    hurt:(enemy,n)=>wound(s,enemy,n,{heavy:false,dir:Math.sign(enemy.x-p.x)||1}),
    sound:()=>cue('debris')
   });
  }
  else if(s.stage==='boarding')move(s,axes,dt,122,[19,299,0,50]);
  else if(s.stage==='launch'&&s.stageTime>4.35){switchTo('flight');}
  else if(s.stage==='flight')stepFlight(s,dt,axes,{cue,hit:n=>hit(s,n*p.max/100),done:()=>{switchTo('arrive');cue('clear');}});
  else if(s.stage==='arrive'&&s.stageTime>3.45)switchTo('port');
  else if(s.stage==='port')move(s,axes,dt,93,[33,271,0,20]);
  else if(s.stage==='office')moveBunker(s,axes,dt);
  else if(s.stage==='deal'){
   const beat=s.stageTime>4.32?2:s.stageTime>2.16?1:0;
   if(beat!==s.bunker.dealBeat){s.bunker.dealBeat=beat;talk(...dealLines[beat],2.15);}
   if(s.stageTime>6.48){
    s.fragmentTaken=false;s.bunker=makeBunker('escape');
    switchTo('escape');cue('alarm');
   }
  }else if(s.stage==='escape'){
   moveBunker(s,axes,dt);escapeFire(s,dt,{cue,hit:n=>hit(s,n)});
   const c=s.bunker.collect;
   if(c&&s.stage==='escape'&&!s.p.ko){
    c.t+=dt;
    if(c.approach){
     const u=Math.min(1,c.t/c.approach),e=u*u*(3-2*u);
     s.p.x=c.from.x+(c.to.x-c.from.x)*e;s.p.y=c.from.y+(c.to.y-c.from.y)*e;s.p.moving=u<1;
    }
    if(c.t>=c.duration){s.p.moving=false;s.bunker.collect=null;s.bunker.loot.knob=true;s.knobTaken=true;s.bunker.stolen='knob';cue('clear');}
   }
  }else if(s.stage==='warp'){
   if(!s.bunker.warpCue&&s.stageTime>1.82){s.bunker.warpCue=true;cue('launch');}
   if(s.stageTime>3.64){s.bunker.finish=true;switchTo('lair');}
  }else if(s.stage==='lair'){
   if(!s.musicStarted&&s.stageTime>=2.38){s.musicStarted=true;cue('fonembalo');}
   if(s.stageTime>7.90)switchTo('reprise');
  }else if(s.stage==='reprise'){
   if(s.stageTime<2.78){const count=Math.floor(s.stageTime*8);if(count>s.typing){s.typing=count;cue('type');}}
   if(!s.bridgeSpark&&s.stageTime>=2.78){s.bridgeSpark=true;cue('rift');}
   if(s.stageTime>8.34)switchTo('demo6');
  }
  render(s);
 }
 return {reset,attack,update,get target(){return ['office','escape'].includes(state.stage)?bunkerTarget(state):gearTarget(state)},get state(){return state}};
}
export function attachMission({host,mode,cue,reduced,beforePaint,talk}){
 const canvas=document.createElement('canvas');canvas.id='evy-mission';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none;image-rendering:pixelated';host.append(canvas);
 const paint=makeMissionArt(canvas,reduced,LETTER_BEATS);
 return makeMission({mode(stage){canvas.hidden=stage==='writing';mode(stage);},cue,talk,render(s){
  const overlay=s.stage==='writing'&&s.stageTime>=LETTER_BEATS.rift&&s.stageTime<LETTER_BEATS.pov;
  canvas.hidden=s.stage==='writing'&&s.stageTime<LETTER_BEATS.rift;
  canvas.toggleAttribute('data-letter-overlay',overlay);
  canvas.toggleAttribute('data-reprise-overlay',s.stage==='reprise');
  beforePaint?.(s);
  if(!canvas.hidden)paint(s);
 }});
}
