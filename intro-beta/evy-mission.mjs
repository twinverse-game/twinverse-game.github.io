import {makeMissionArt} from './evy-mission-art.mjs?v=r40';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const beats={room:0,typing:.95,rift:4.15,pov:5.35,swing:6.85};
export function writingBeat(t){return Object.keys(beats).reverse().find(k=>t>=beats[k])??'room'}
export const cast=Object.freeze([
 {id:'raptor',name:'Turok',hp:66,x:204,y:17,speed:45,wind:.64,range:58,damage:12},
 {id:'shark',name:'Sharek',hp:50,x:264,y:6,speed:53,wind:.76,range:131,damage:8},
 {id:'squid',name:'Pioverchi',hp:60,x:299,y:38,speed:37,wind:.84,range:57,damage:13},
]);
export function makeMission({cue=()=>{},mode=()=>{},render=()=>{}}={}){
 let state;
 const fresh=(stage='writing')=>({stage,t:0,stageTime:0,beat:'room',p:{x:55,y:26,face:1,hp:100,attack:null,hit:0,moving:false},enemies:cast.map((e,i)=>({...e,max:e.hp,tell:0,wait:1.55+i*.43,down:0,hit:0,strike:0,face:-1,moving:false})),turn:0,projectiles:[],shots:[],wave:0,score:0,cd:0,started:false,typing:0,timer:0});
 const reset=(stage='writing')=>{state=fresh(stage);mode(stage);return state;};
 const switchTo=stage=>{state.stage=stage;state.stageTime=0;state.projectiles=[];state.shots=[];state.cd=0;state.p.moving=false;mode(stage);};
 const attack=key=>{
  const s=state;if(!s)return;
  if(s.stage==='fight'&&!s.p.attack){s.p.attack={key,t:0,done:false};cue('swing');}
  else if(s.stage==='boarding'&&s.p.x>=276){switchTo('launch');cue('launch');}
  else if(s.stage==='flight'&&key==='a'&&s.cd<=0){s.cd=.19;s.shots.push({x:s.p.x-4,y:s.p.y-12},{x:s.p.x+4,y:s.p.y-12});cue('shot');}
  else if(s.stage==='flight'&&key==='b'&&s.timer<=0){s.timer=.82;s.p.dodge=.24;cue('swing');}
  else if(s.stage==='retry'){const next=s.retry;reset(next);if(next==='flight'){state.p.x=160;state.p.y=200;}}
 };
 function hit(s,amount){if(s.p.hit>0||s.p.dodge>0)return;s.p.hp=Math.max(0,s.p.hp-amount);s.p.hit=.65;cue('hit');if(!s.p.hp){s.retry=s.stage;switchTo('retry');}}
 function move(s,a,dt,speed,lim){const p=s.p,n=Math.max(1,Math.hypot(a.x,a.y));p.moving=Math.hypot(a.x,a.y)>.16;p.x=clamp(p.x+a.x*speed*dt/n,lim[0],lim[1]);p.y=clamp(p.y-a.y*speed*dt/n,lim[2],lim[3]);if(Math.abs(a.x)>.15)p.face=Math.sign(a.x);}
 function fight(s,dt,a){
  const p=s.p;if(!p.attack||p.attack.t>.26)move(s,a,dt,119,[19,306,0,50]);else p.moving=false;
  if(p.attack){const m=p.attack;m.t+=dt;const kick=m.key==='b';if(!m.done&&m.t>=(kick?.16:.09)){
   m.done=true;
   const near=s.enemies.filter(e=>e.hp&&Math.abs(e.y-p.y)<(kick?21:17)&&Math.abs(e.x-p.x)<(kick?53:43)&&(e.x-p.x)*p.face>=-8).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
   for(const e of near.slice(0,kick?2:1)){e.hp=Math.max(0,e.hp-(kick?23:18));e.x=clamp(e.x+p.face*(kick?14:7),15,305);e.hit=kick?.39:.22;e.tell=0;e.strike=0;e.wait=.8;if(!e.hp)e.down=.85;cue('hit');}
  }if(m.t>(kick?.45:.31))p.attack=null;}
  const threatening=s.enemies.some(e=>e.hp&&e.tell>0);
  for(const [i,e] of s.enemies.entries()){
   e.hit=Math.max(0,e.hit-dt);e.strike=Math.max(0,e.strike-dt);e.down=Math.max(0,e.down-dt);e.moving=false;
   if(!e.hp||e.hit>0)continue;
   const dx=p.x-e.x,dy=p.y-e.y;e.face=Math.sign(dx)||-1;
   if(e.tell>0){
    e.tell-=dt;if(e.tell<=0){e.tell=0;e.strike=.28;e.wait=1.13;s.turn=(i+1)%3;
     if(e.id==='shark'||e.id==='raptor'&&Math.abs(dx)>55){const len=Math.hypot(dx,dy)||1;s.projectiles.push({x:e.x,y:e.y,vx:dx/len*132,vy:dy/len*132,life:2,kind:e.id});cue('shot');}
     else if(Math.abs(dx)<e.range+12&&Math.abs(dy)<25)hit(s,e.damage);
    }continue;
   }
   e.wait-=dt;
   const next=[0,1,2].map(n=>(s.turn+n)%3).find(n=>s.enemies[n].hp);
   if(!threatening&&i===next&&e.wait<=0&&Math.abs(dx)<e.range&&Math.abs(dy)<22){e.tell=e.wind;continue;}
   if(Math.abs(dx)>(e.id==='shark'?83:e.id==='raptor'?44:31)){e.x+=Math.sign(dx)*e.speed*dt;e.moving=true;}
   if(Math.abs(dy)>4){e.y+=Math.sign(dy)*e.speed*.58*dt;e.moving=true;}
  }
  for(const b of s.projectiles){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(Math.abs(p.x-b.x)<10&&Math.abs(p.y-b.y)<8){b.life=0;hit(s,b.kind==='raptor'?12:8);}}
  s.projectiles=s.projectiles.filter(b=>b.life>0);
  if(s.stage==='fight'&&s.enemies.every(e=>!e.hp&&!e.down)){p.attack=null;switchTo('boarding');cue('clear');}
 }
 function flight(s,dt,a){
  const p=s.p;s.cd-=dt;s.timer-=dt;if(p.dodge>0)p.dodge-=dt;
  move(s,a,dt,p.dodge>0?218:129,[17,303,30,223]);
  if(s.stageTime>2.65+s.wave*.77&&s.wave<19){
   const i=s.wave++;s.projectiles.push({x:26+(i*79)%269,base:26+(i*79)%269,y:-22,age:0,hp:i%5===3?3:2,kind:i%4===0?'meteor':'drone',speed:43+i*2.35});
  }
  for(const b of s.shots){b.y-=231*dt;const e=s.projectiles.find(e=>e.hp&&Math.abs(e.x-b.x)<13&&Math.abs(e.y-b.y)<13);if(e){b.y=-40;e.hp--;if(!e.hp){s.score++;cue('hit');}}}
  s.shots=s.shots.filter(b=>b.y>-20);
  for(const e of s.projectiles){e.age+=dt;e.y+=e.speed*dt;e.x=e.base+Math.sin(e.age*1.6)*17;if(e.hp&&Math.abs(e.x-p.x)<15&&Math.abs(e.y-p.y)<13){e.hp=0;hit(s,15);}}
  s.projectiles=s.projectiles.filter(e=>e.y<260&&e.hp>0);
  if(s.stage==='flight'&&s.stageTime>21&&s.projectiles.length===0){switchTo('arrive');cue('clear');}
 }
 function update(dt,axes={x:0,y:0}){
  const s=state;if(!s)return;dt=clamp(dt,0,.05);
  s.t+=dt;s.stageTime+=dt;s.p.hit=Math.max(0,s.p.hit-dt);
  if(s.stage==='writing'){
   const t=s.stageTime,b=writingBeat(t);
   if(b!==s.beat){s.beat=b;if(b==='rift'||b==='pov')cue(b);}
   if(b==='typing'){const count=Math.floor((t-.95)*10);if(count>s.typing){s.typing=count;cue('type');}}
   if(t>=8.22)switchTo('fight');
  }else if(s.stage==='fight')fight(s,dt,axes);
  else if(s.stage==='boarding')move(s,axes,dt,122,[19,299,0,50]);
  else if(s.stage==='launch'&&s.stageTime>4.35){s.p.x=160;s.p.y=201;switchTo('flight');}
  else if(s.stage==='flight')flight(s,dt,axes);
  else if(s.stage==='arrive'&&s.stageTime>3.25)switchTo('safe');
  render(s);
 }
 return {reset,attack,update,get state(){return state}};
}
export function attachMission({host,mode,cue,reduced}){
 const canvas=document.createElement('canvas');canvas.id='evy-mission';canvas.hidden=true;canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:6;pointer-events:none;image-rendering:pixelated';host.append(canvas);
 const paint=makeMissionArt(canvas,reduced);
 return makeMission({mode(stage){canvas.hidden=stage==='writing';mode(stage);},cue,render(s){canvas.hidden=s.stage==='writing'&&s.beat==='room';if(!canvas.hidden){canvas.toggleAttribute('data-paper',s.stage==='writing'&&['typing','rift'].includes(s.beat));paint(s);}}});
}
