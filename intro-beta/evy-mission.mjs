import {makeMissionArt} from './evy-mission-art.mjs?v=r41';
import {resetFlight,stepFlight,flightAction} from './evy-flight.mjs?v=r41';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const beats={room:0,typing:1.26,rift:4.15,pov:5.35,swing:8.7};
export function writingBeat(t){return Object.keys(beats).reverse().find(k=>t>=beats[k])??'room'}
export const cast=Object.freeze([
 {id:'raptor',name:'Turok',hp:110,x:204,y:17,speed:45,wind:.64,range:58,damage:12},
 {id:'shark',name:'Sharek',hp:75,x:264,y:6,speed:53,wind:.76,range:131,damage:8},
 {id:'squid',name:'Pioverchi',hp:92,x:299,y:38,speed:37,wind:.84,range:57,damage:13},
]);
export function makeMission({cue=()=>{},mode=()=>{},render=()=>{}}={}){
 let state;
 const fresh=(stage='writing')=>({stage,t:0,stageTime:0,beat:'room',p:{x:55,y:26,face:1,hp:100,lives:3,attack:null,hit:0,ko:0,guard:0,dash:0,dodge:0,lastBack:-3,wasBack:false,combo:0,moving:false},enemies:cast.map((e,i)=>({...e,max:e.hp,tell:0,wait:1.55+i*.43,down:0,hit:0,strike:0,variant:0,n:0,stagger:0,face:-1,moving:false})),turn:0,projectiles:[],shots:[],wave:0,score:0,cd:0,started:false,typing:0,timer:0,fragment:{x:242,y:18},fragmentTaken:stage==='flight',firstStrike:false,freeze:0,impact:null,input:null,flight:null});
 const reset=(stage='writing')=>{state=fresh(stage);if(stage==='flight')resetFlight(state);mode(stage);return state;};
 const switchTo=stage=>{state.stage=stage;state.stageTime=0;state.projectiles=[];state.shots=[];state.cd=0;state.p.moving=false;state.p.attack=null;if(stage==='flight')resetFlight(state);mode(stage);};
 const beginAttack=(s,key)=>{
  const p=s.p;
  if(p.ko>0||p.dash>0)return;
  if(p.attack){if(p.attack.t>p.attack.end*.60)p.buffer=key;return;}
  if(key==='grapple'){p.attack={key,t:0,active:.19,end:.64,done:false};}
  else if(key==='b'){p.attack={key,t:0,active:.14,end:.38,done:false};p.combo=0;}
  else{
   p.combo=s.t-(p.lastA??-3)<.66?(p.combo+1)%3:0;p.lastA=s.t;
   const combo=p.combo;
   p.attack={key,t:0,active:[.085,.095,.135][combo],end:[.25,.27,.39][combo],done:false,combo};
  }
  cue('swing');
 };
 const attack=key=>{
  const s=state;if(!s)return;
  if(s.stage==='fight'&&!s.p.ko){
   if(s.input&&s.input.key!==key&&s.t-s.input.at<.10){s.input=null;beginAttack(s,'grapple');}
   else if(!s.input)s.input={key,at:s.t};
  }else if(s.stage==='boarding'){
   if(!s.fragmentTaken&&Math.hypot(s.p.x-s.fragment.x,s.p.y-s.fragment.y)<30){s.fragmentTaken=true;cue('clear');}
   else if(s.fragmentTaken&&s.p.x>=276){switchTo('launch');cue('launch');}
  }
  else if(s.stage==='flight')flightAction(s,key,cue);
  else if(s.stage==='retry')reset(s.retry);
 };
 function hit(s,amount,source=null){
  const p=s.p;
  if(p.ko||p.hit>0||p.dodge>0)return false;
  if(s.stage==='fight'&&p.guard>0){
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
  if(s.impact)s.impact.t=Math.max(0,s.impact.t-dt);
  if(s.freeze>0){s.freeze-=dt;return;}
  if(s.input&&s.t-s.input.at>=.061){const input=s.input;s.input=null;beginAttack(s,input.key);}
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
    const kick=m.key==='b',grip=m.key==='grapple',heavy=kick||grip||m.combo===2;
    const reach=grip?29:heavy?52:41;
    const near=s.enemies.filter(e=>e.hp&&!e.ko&&Math.abs(e.y-p.y)<(heavy?20:17)&&Math.abs(e.x-p.x)<reach&&(e.x-p.x)*p.face>=-8).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x));
    for(const e of near.slice(0,kick?2:1)){
     const damage=grip?37:kick?21:[12,15,23][m.combo??0],old=e.x;
     e.hp=Math.max(0,e.hp-damage);e.x=clamp(e.x+p.face*(grip?44:heavy?17:6),15,305);
     e.hit=heavy?.30:.18;e.tell=0;e.strike=0;e.wait=.8;
     if(!e.hp||grip)e.down=grip?1.06:.68;
     else if(heavy&&e.stagger>=1){e.down=.73;e.stagger=0;}
     else if(heavy)e.stagger++;
     s.freeze=grip?.086:heavy?.055:.035;s.impact={x:(old+p.x)*.5,y:e.y,t:.24,kind:heavy?'heavy':'spark'};
     e.throws=grip?3:0;s.firstStrike=true;cue('hit');
    }
   }
   if(m.t>m.end){p.attack=null;const key=p.buffer;p.buffer=null;if(key)beginAttack(s,key);}
  }
  for(const [i,e] of s.enemies.entries()){
   e.hit=Math.max(0,e.hit-dt);e.strike=Math.max(0,e.strike-dt);e.down=Math.max(0,e.down-dt);e.moving=false;
   if(!e.hp||e.hit>0||e.down>0||p.ko)continue;
   const dx=p.x-e.x,dy=p.y-e.y;e.face=Math.sign(dx)||-1;
   if(e.tell>0){
    e.tell-=dt;if(e.tell<=0){
     e.tell=0;e.strike=.30;e.wait=1.02;s.turn=(i+1)%3;const v=e.variant;e.n++;
     if(e.id==='shark'&&v===0||e.id==='raptor'&&v===1){
      const theta=Math.atan2(dy,dx);
      for(const delta of e.id==='raptor'?[-.19,.19]:[0])s.projectiles.push({x:e.x,y:e.y,vx:Math.cos(theta+delta)*126,vy:Math.sin(theta+delta)*126,life:2,kind:e.id});
      cue('enemy-shot');
     }else{
      const dash=e.id==='shark'?23:e.id==='raptor'?18:0;
      e.x=clamp(e.x+e.face*dash,15,305);
      if(Math.abs(p.x-e.x)<(e.id==='squid'&&v===1?52:40)&&Math.abs(dy)<(v===1?24:16))hit(s,e.damage+(v===1?5:0),e);
     }
    }continue;
   }
   if(e.strike>0)continue;
   e.wait-=dt;
   if(!s.firstStrike&&s.stageTime<3.0&&e.id!=='raptor')continue;
   const next=[0,1,2].map(n=>(s.turn+n)%3).find(n=>s.enemies[n].hp&&!s.enemies[n].down);
   const v=e.n%2,far=e.id==='raptor'&&v===1||e.id==='shark'&&v===0,reach=far?118:e.id==='shark'?51:e.id==='squid'&&v===1?49:42;
   if(!s.enemies.some(e=>e.hp&&e.tell>0)&&i===next&&e.wait<=0&&Math.abs(dx)<reach&&Math.abs(dy)<20){e.variant=v;e.tell=e.wind*(v===1?.93:1);e.windMax=e.tell;cue('tell');continue;}
   const goal=far?72:e.id==='shark'?41:31;
   if(Math.abs(dx)>goal){e.x+=Math.sign(dx)*e.speed*dt;e.moving=true;}
   if(Math.abs(dy)>4){e.y+=Math.sign(dy)*e.speed*.58*dt;e.moving=true;}
  }
  for(const b of s.projectiles){b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;if(Math.abs(p.x-b.x)<10&&Math.abs(p.y-b.y)<8&&hit(s,b.kind==='raptor'?15:9)){b.life=0;}}
  s.projectiles=s.projectiles.filter(b=>b.life>0);
  if(s.stage==='fight'&&s.enemies.every(e=>!e.hp&&!e.down)){p.attack=null;switchTo('boarding');cue('clear');}
 }
 function update(dt,axes={x:0,y:0}){
  const s=state;if(!s)return;dt=clamp(dt,0,.05);
  s.t+=dt;s.stageTime+=dt;const p=s.p;
  p.hit=Math.max(0,p.hit-dt);p.dodge=Math.max(0,p.dodge-dt);
  if(p.ko){p.ko=Math.max(0,p.ko-dt);if(!p.ko){p.hp=100;if(s.stage==='flight'){p.x=160;p.y=355;}cue('clear');}}

  if(s.stage==='writing'){
   const t=s.stageTime,b=writingBeat(t);
   if(b!==s.beat){s.beat=b;if(b==='rift'||b==='pov')cue(b);}
   if(b==='typing'){const count=Math.floor((t-1.26)*10);if(count>s.typing){s.typing=count;cue('type');}}
   if(t>=7.32&&!s.introImpact){s.introImpact=true;cue('landing');}
   if(t>=8.16&&!s.introBlast){s.introBlast=true;cue('enemy-shot');}
   if(t>=10.26)switchTo('fight');
  }else if(s.stage==='fight')fight(s,dt,axes);
  else if(s.stage==='boarding')move(s,axes,dt,122,[19,299,0,50]);
  else if(s.stage==='launch'&&s.stageTime>4.35){switchTo('flight');}
  else if(s.stage==='flight')stepFlight(s,dt,axes,{cue,hit:n=>hit(s,n),done:()=>{switchTo('arrive');cue('clear');}});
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
