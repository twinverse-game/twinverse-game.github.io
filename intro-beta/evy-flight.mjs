export const FW=320,FH=416;
const bound=(n,a,b)=>Math.max(a,Math.min(b,n));
const SCHEDULE=[
 [2.4,'needle',-1,4],[5.3,'needle',1,4],[8.0,'sentry',-1,1],[9.4,'sentry',1,1],
 [11.0,'wing',1,3],[14.5,'rocks',-1,5],[17.7,'needle',-1,4],[20.7,'carrier',1,1],
 [24,'wing',-1,3],[26.8,'sentry',1,2],[28,'sentry',-1,2],[31.5,'rocks',1,5],
 [34,'needle',1,5],[36.5,'wing',-1,4],[40,'carrier',-1,1],[42,'needle',1,4],
 [45.5,'sentry',1,2],[47.2,'wing',-1,4],[51.8,'warden',1,1],
];
const PLAN={
 needle:{hp:9,r:10,period:1.55,points:100},wing:{hp:16,r:13,period:1.9,points:180},
 sentry:{hp:23,r:15,period:1.6,points:280},carrier:{hp:39,r:20,period:1.9,points:460},
 rocks:{hp:16,r:14,period:0,points:60},warden:{hp:360,r:35,period:1.50,points:3000}
};
export function resetFlight(s,{resetLives=false}={}){
 s.p.x=160;s.p.y=355;s.p.hp=100;s.p.hit=0;s.p.ko=0;s.p.bank=0;
 if(resetLives)s.p.lives=3;
 s.flight={index:0,queue:[],id:0,charge:2,pulse:0,reload:0,style:0,boost:0,
  phase:'quiet',elapsed:0,bank:0,bossDown:0,graze:0,notice:'',noticeUntil:0,stars:0};
 s.enemiesAir=[];s.bolts=[];s.pickups=[];s.effects=[];s.projectiles=[];s.shots=[];s.score=0;s.cd=0;
}
function enemy(s,kind,side,i,at){
 const cfg=PLAN[kind],id=++s.flight.id,sign=side||1;
 const home=kind==='warden'?160:kind==='sentry'?(sign<0?62:258)+(i*37)*(sign<0?1:-1):kind==='rocks'?34+(id*61)%255:kind==='carrier'?(sign<0?100:220):160;
 const x=kind==='needle'||kind==='wing'?(sign<0?-18:338):home;
 s.enemiesAir.push({id,kind,side:sign,slot:i,at,age:0,x,y:-cfg.r-8,home,phase:id*.72,hp:cfg.hp,max:cfg.hp,r:cfg.r,wait:kind==='warden'?2.15: .72+i*.11,tell:0,shot:0,hit:0});
}
function formation(s,line){
 const [,kind,side,n]=line;
 for(let i=0;i<n;i++)s.flight.queue.push({kind,side,i,at:s.flight.elapsed+i*(kind==='sentry'?.88:kind==='rocks'?.39:.26)});
}
function toast(s,text,time=2.2){s.flight.notice=text;s.flight.noticeUntil=s.flight.elapsed+time;}
function shoot(s,x,y,theta,spd,kind='aimed'){
 if(s.bolts.length>=120)return;
 s.bolts.push({x,y,vx:Math.cos(theta)*spd,vy:Math.sin(theta)*spd,kind,r:kind==='orb'?4.1:2.7,age:0,grazed:false});
}
function volley(s,e){
 const base=Math.atan2(s.p.y-e.y,s.p.x-e.x),n=e.shot++;
 if(e.kind==='needle'){shoot(s,e.x,e.y+8,base,88);return;}
 if(e.kind==='wing'){
  for(const a of [-.21,0,.21])shoot(s,e.x,e.y+7,base+a,96);return;
 }
 if(e.kind==='sentry'){for(const dx of [-8,8])shoot(s,e.x+dx,e.y+8,base+dx*.009,107);return;}
 if(e.kind==='carrier'){
  for(const a of [-.40,-.20,0,.20,.40])shoot(s,e.x,e.y+13,base+a,101,'orb');return;
 }
 if(n%3===0){for(let i=-4;i<=4;i++)shoot(s,e.x,e.y+17,Math.PI/2+i*.19,88,'orb');}
 else if(n%3===1){for(const x of [-24,24]){const dst=Math.atan2(s.p.y-e.y,s.p.x-e.x-x);for(const a of [-.25,0,.25])shoot(s,e.x+x,e.y+15,dst+a,118);}}
 else{for(let i=0;i<8;i++){const a=.70+i*.25;shoot(s,e.x,e.y+17,a,80+(i%2)*18);}}
}
function updateAir(s,e,dt,cue){
 const q=e.age+=dt,k=e.kind;e.hit=Math.max(0,e.hit-dt);
 if(k==='needle'){e.x=(e.side<0?-18:338)-e.side*(q*58);e.y=-16+q*61+e.slot*9;}
 if(k==='wing'){e.x=160+e.side*(175*Math.cos(q*.84)+e.slot*18-q*4);e.y=-24+q*58;}
 if(k==='sentry'){e.x=e.home+Math.sin(q*1.1)*12;e.y=-20+q*55;}
 if(k==='carrier'){e.x=e.home+Math.sin(q*.86)*32;e.y=-26+q*48+Math.max(0,q-4.1)**2*4;}
 if(k==='rocks'){e.x=e.home+Math.sin(q+e.phase)*19;e.y=-21+q*79;}
 if(k==='warden'){
  e.x=160+Math.sin(q*.81)*59*Math.min(1,q*.35);
  e.y=-72+Math.min(1,q/2)*157+Math.sin(q*1.9)*4;
 }
 if(e.y<25||e.y>s.p.y-25||e.x<9||e.x>FW-9||!PLAN[k].period||s.p.ko>0)return;
 if(e.tell>0){
  e.tell-=dt;if(e.tell<=0){e.tell=0;e.wait=PLAN[k].period;volley(s,e);if(k==='warden')cue('enemy-shot');}
 }else if((e.wait-=dt)<=0){e.tell=k==='warden'?.43:.24;}
}
function boom(s,x,y,r,tint='amber'){
 s.effects.push({x,y,r,t:0,life:r>22?.70:.31,tint});
}
function defeat(s,e,cue){
 s.score+=PLAN[e.kind].points;boom(s,e.x,e.y,e.r*1.28,e.kind==='warden'?'rift':'amber');
 if(e.kind==='sentry'&&e.id%2===0||e.kind==='carrier'){s.pickups.push({x:bound(e.x,28,292),y:e.y,kind:e.kind==='carrier'?'charge':'mode',age:0});}
 if(e.kind==='warden'){
  s.flight.bossDown=s.flight.elapsed;s.bolts=[];for(const n of s.enemiesAir)if(n!==e)n.hp=0;
  toast(s,'ROTTA LIBERA',2.7);cue('clear');
 }else cue(e.kind==='carrier'?'enemy-shot':'hit');
}
export function flightAction(s,key,cue){
 const f=s.flight,p=s.p;
 if(!f||p.ko>0||f.bossDown)return;
 if(key==='a'&&s.cd<=0){
  s.cd=f.style===1?.085:.135;
  const [offsets,dx,color,damage]=f.style===1?[[-4,4],[0,0],'cyan',8]:[[-10,0,10],[-58,0,58],'pink',5];
  offsets.forEach((v,i)=>s.shots.push({x:p.x+v,y:p.y-13,vx:dx[i],damage,color}));
  cue('shot');
 }else if(key==='b'&&f.charge>0&&f.pulse<=0){
  f.charge--;f.pulse=.70;f.pulseX=p.x;f.pulseY=p.y;p.hit=Math.max(p.hit,.88);
  s.bolts=[];boom(s,p.x,p.y,31,'rift');
  for(const e of s.enemiesAir){if(e.y<0||!e.hp)continue;e.hp-=e.kind==='warden'?42:23;if(e.hp<=0)defeat(s,e,cue);else e.hit=.18;}
  cue('rift');
 }
}
export function stepFlight(s,dt,a,{cue,hit,done}){
 const f=s.flight,p=s.p, t=f.elapsed+=dt;s.cd-=dt;f.pulse=Math.max(0,f.pulse-dt);
 const len=Math.max(1,Math.hypot(a.x,a.y)), speed=155;
 p.bank+=(a.x-p.bank)*Math.min(1,dt*11);
 if(!p.ko){p.x=bound(p.x+a.x*speed*dt/len,10,310);p.y=bound(p.y-a.y*speed*dt/len,43,FH-21);}
 const before=f.phase;
 f.phase=f.bossDown?'clear':t>=49.3?'warden':t>=31?'rift':t>=13?'belt':t>=2.4?'patrol':'quiet';
 if(before!==f.phase){
  if(f.phase==='belt')toast(s,'CINTURA DI DETRITI');if(f.phase==='rift')toast(s,'SEGNALI NELLA FAGLIA');
  if(f.phase==='warden'){toast(s,'SENTINELLA IN ROTTA',3.3);cue('alarm');}
 }
 while(f.index<SCHEDULE.length&&SCHEDULE[f.index][0]<=t)formation(s,SCHEDULE[f.index++]);
 const pending=[];
 for(const q of f.queue){if(q.at<=t)enemy(s,q.kind,q.side,q.i,q.at);else pending.push(q);}
 f.queue=pending;
 for(const e of s.enemiesAir)if(e.hp>0)updateAir(s,e,dt,cue);
 for(const b of s.shots){
  b.x+=b.vx*dt;b.y-=279*dt;
  const e=s.enemiesAir.find(e=>e.hp>0&&Math.abs(e.x-b.x)<e.r&&Math.abs(e.y-b.y)<e.r*.82);
  if(e){b.y=-40;e.hp-=b.damage;e.hit=.10;
   if(e.hp<=0)defeat(s,e,cue);else if((b.x|0)%3===0)boom(s,b.x,e.y+e.r*.73,3,'pale');
  }
 }
 s.shots=s.shots.filter(b=>b.y>-20);
 for(const b of s.bolts){
  b.x+=b.vx*dt;b.y+=b.vy*dt;b.age+=dt;
  const dd=Math.hypot(b.x-p.x,b.y-p.y);
  if(!p.ko&&dd<5+b.r){if(hit(21))b.y=FH+40;}
  else if(!p.ko&&!b.grazed&&dd<15){b.grazed=true;f.graze++;s.score+=20;if(f.graze%12===0){f.charge=Math.min(3,f.charge+1);toast(s,'RISONANZA CARICA',1.3);cue('clear');}}
 }
 s.bolts=s.bolts.filter(b=>b.x>-30&&b.x<350&&b.y>-30&&b.y<FH+30&&b.age<7);
 for(const e of s.enemiesAir){if(e.hp>0&&!p.ko&&Math.hypot(e.x-p.x,e.y-p.y)<e.r*.53+5)hit(e.kind==='rocks'?18:28);}
 s.enemiesAir=s.enemiesAir.filter(e=>e.hp>0&&e.y<FH+40&&e.x>-96&&e.x<416);
 for(const q of s.pickups){
  q.age+=dt;q.y+=dt*41;
  if(!p.ko&&Math.hypot(q.x-p.x,q.y-p.y)<15){
   if(q.kind==='charge'){f.charge=Math.min(3,f.charge+1);toast(s,'RISONANZA +1',1.45);}
   else{f.style=1-f.style;toast(s,f.style?'FASCIO CIANO':'VENTAGLIO FUCSIA',1.45);}
   q.y=FH+50;s.score+=75;cue('clear');
  }
 }
 s.pickups=s.pickups.filter(q=>q.y<FH+18);
 s.effects.forEach(x=>x.t+=dt);s.effects=s.effects.filter(x=>x.t<x.life);
 if(s.stage==='flight'&&f.bossDown&&t-f.bossDown>2.9)done();
}
