/** Arcade street encounter state. Everything is local to one city visit. */
const MOVES={
 punch:{duration:.37,impact:.13,reach:27,damage:14,spread:11},
 kick:{duration:.52,impact:.20,reach:35,damage:22,spread:12},
 trip:{duration:.55,impact:.23,reach:24,damage:15,spread:10}
};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const dir=(x,y)=>{const n=Math.hypot(x,y);return n>.001?[x/n,y/n]:[0,-1];};

export function createLuduboStreetAction({allowed=()=>true,onPlayerHit=()=>{},onEvent=()=>{}}={}){
 let actors=[],attack=null,assist=null,assistAt=0,fx=[],now=0,invulnerableUntil=0,passers=[];
 const states=new Map();
 function step(q,x,y){
  const px=q.x,py=q.y;
  if(allowed(q.x+x,q.y))q.x+=x;
  if(allowed(q.x,q.y+y))q.y+=y;
  return Math.hypot(px-q.x,py-q.y)>.03;
 }
 function impact(x,y,kind){
  fx.push({kind,x,y,age:0,life:kind==='wreck'?.71:.29});
  onEvent('impact',{x,y,kind});
 }
 function damagePlayer(points,x,y){
  if(now<invulnerableUntil)return;
  invulnerableUntil=now+.65;
  impact(x,y,'player-hit');
  onPlayerHit(points);
 }
 function resolve(attack){
  const m=attack.rules;
  let target=null,cos=Infinity;
  for(const a of actors){
   if(a.dead)continue;
   const x=a.x-attack.x,y=a.y-attack.y,fwd=x*attack.dx+y*attack.dy,side=Math.abs(y*attack.dx-x*attack.dy);
   const d=Math.hypot(x,y);
   if(d>m.reach||fwd<-3||side>m.spread+Math.max(0,fwd)*.24)continue;
   if(d<cos){cos=d;target=a;}
  }
  if(!target){onEvent('street-whiff',{kind:attack.kind});return;}
  attack.connected=true;
  const {kind,id}=target;
  if(kind==='drone'){
   target.hp-=m.damage;
   if(target.hp<=0){
    target.dead=true;target.mode='wreck';impact(target.x,target.y,'wreck');
    return;
   }
   impact(target.x,target.y,'metal');
   if(target.mode!=='aim'){target.mode='aim';target.aimAt=now+.42;}
  }else{
   impact(target.x,target.y,'alien-hit');
   target.mode=attack.kind==='trip'?'stumble':kind==='visitor'?'flee':id%3===0?'counter':'retreat';
   target.until=now+(target.mode==='counter'?.29:target.mode==='retreat'?1.25:2.55);
  }
  target.reacted=true;target.flinchUntil=now+.15;
  if(kind!=='drone')step(target,attack.dx*(attack.kind==='kick'?8:4),attack.dy*(attack.kind==='kick'?8:4));
 }
 function nextActor(q,dt,player){
  if(q.dead)return;
  const x=player.x-q.x,y=player.y-q.y,d=Math.hypot(x,y),[dx,dy]=dir(x,y);
  if(q.mode==='aim'){
   if(now>=q.aimAt){
    q.mode='cooldown';q.until=now+1.15;
    if(d<220){
     const x=q.x+dx*8,y=q.y+dy*8;
     fx.push({kind:'laser',x,y,fromX:x,fromY:y,dx,dy,age:0,life:.7});
     impact(x,y,'laser-start');onEvent('shot',{x,y,kind:'street-laser'});
    }
   }
   q.walk=false;q.dx=dx;q.dy=dy;return;
  }
  if(q.mode==='cooldown'){
   if(now>=q.until){
    if(q.kind==='drone'&&d<132){q.mode='aim';q.aimAt=now+.4;}
    else q.mode='return';
   }
   return;
  }
  if(q.mode==='stumble'){
   q.walk=false;
   if(now>=q.until){q.mode='flee';q.until=now+1.6;}
   return;
  }
  if(q.mode==='counter'){
   q.dx=dx;q.dy=dy;
   if(now>=q.until){
    if(d<31)damagePlayer(11,player.x,player.y);
    q.mode='retreat';q.until=now+1.5;impact(q.x,q.y,'counter');
   }else if(d>21&&d<55){q.walk=step(q,dx*dt*42,dy*dt*42);}
   return;
  }
  if(q.mode==='flee'||q.mode==='retreat'){
   if(now>=q.until){q.mode='return';q.walk=false;return;}
   const speed=q.mode==='flee'?108:62;
   q.walk=step(q,-dx*dt*speed,-dy*dt*speed);
   if(!q.walk){
    const sign=q.id%2===0?1:-1;
    q.walk=step(q,dy*dt*speed*sign,-dx*dt*speed*sign)||step(q,-dy*dt*speed*sign,dx*dt*speed*sign);
   }
   q.dx=-dx;q.dy=-dy;
   return;
  }
  if(q.mode==='return'){const x=q.homeX-q.x,y=q.homeY-q.y,d=Math.hypot(x,y); if(d<5){q.reacted=false;q.mode='idle';q.walk=false;return;}const [a,b]=dir(x,y);q.walk=step(q,a*Math.min(d,35*dt),b*Math.min(d,35*dt));q.dx=a;q.dy=b;return;}
  if(q.reacted){q.walk=false;}
 }
 function tick(dt,{t,player,companion,heading,passers:base=[],attack:request=null}={}){
  if(!player)return;
  dt=clamp(Number(dt)||0,0,.1);now=Number.isFinite(t)?t:now+dt;
  for(const p of base){
   let a=states.get(p.id);
   if(!a){a={...p,mode:'idle',hp:p.kind==='drone'?52:null,dead:false,reacted:false};states.set(p.id,a);}
   else if(!a.reacted)Object.assign(a,p);
   a.homeX=p.x;a.homeY=p.y;
  }
  actors=base.map(p=>states.get(p.id));
  if(!attack&&MOVES[request]){
   const [dx,dy]=dir(heading?.x??0,heading?.y??-1);
   attack={kind:request,rules:MOVES[request],age:0,dx,dy,x:player.x,y:player.y,hit:false,connected:false};
  }
  if(attack){
   attack.age+=dt;
   // Hit origin follows the avatar during wind-up but strike angle locks.
   if(!attack.hit){attack.x=player.x;attack.y=player.y;}
   if(!attack.hit&&attack.age>=attack.rules.impact){attack.hit=true;resolve(attack);}
   if(attack.age>=attack.rules.duration)attack=null;
  }
  // Evy reacts on her own only if a hostile civilian comes within reach.
  // The drone remains the player's encounter, so Evy won't steal the KO.
  if(companion&&!assist&&now>=assistAt){
   const q=actors.find(a=>!a.dead&&a.mode==='counter'&&Math.hypot(a.x-companion.x,a.y-companion.y)<34);
   if(q){const [dx,dy]=dir(q.x-companion.x,q.y-companion.y);const kind=Math.hypot(q.x-companion.x,q.y-companion.y)>17?'kick':'punch';assist={kind,rules:MOVES[kind],age:0,dx,dy,x:companion.x,y:companion.y,hit:false};assistAt=now+1.7;}
  }
  if(assist){
   assist.age+=dt;
   if(!assist.hit&&assist.age>=assist.rules.impact){assist.hit=true;resolve(assist);}
   if(assist.age>=assist.rules.duration)assist=null;
  }
  for(const q of actors)nextActor(q,dt,player);
  for(const f of fx){
   f.age+=dt;
   if(f.kind!=='laser'||f.age>=f.life)continue;
   const d=250*dt,steps=Math.max(1,Math.ceil(d/4));
   for(let i=0;i<steps;i++){
    const x=f.x+f.dx*d/steps,y=f.y+f.dy*d/steps;
    if(!allowed(x,y)){f.age=f.life;impact(f.x,f.y,'metal');break;}
    f.x=x;f.y=y;
    if(Math.hypot(x-player.x,y-player.y)<9){f.age=f.life;damagePlayer(17,player.x,player.y);break;}
   }
  }
  fx=fx.filter(f=>f.age<f.life);
  passers=actors.filter(q=>!q.dead).map(q=>({...q}));
 }
 return {
  tick,
  get passers(){return passers;},
  get move(){return attack&&{kind:attack.kind,progress:clamp(attack.age/attack.rules.duration,0,1),x:attack.x,y:attack.y,dx:attack.dx,dy:attack.dy,connected:attack.connected};},
  get assist(){return assist&&{kind:assist.kind,dx:assist.dx,dy:assist.dy,progress:clamp(assist.age/assist.rules.duration,0,1)};},
  get fx(){return [...fx,...actors.filter(a=>a.mode==='aim'&&!a.dead).map(a=>({kind:'aim',x:a.x,y:a.y,age:clamp(.42-(a.aimAt-now),0,.42),life:.42}))];}
 };
}

export function paintLuduboStreetFx(g,fx=[]){
 const line=(x,y,a,b)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();};
 g.save();g.lineCap='round';
 for(const f of fx){
  const {x,y,kind}=f,p=clamp(f.age/f.life,0,1);
  if(kind==='aim'){
   g.globalAlpha=.5+.4*Math.sin(p*15);g.strokeStyle='#ff7078';g.lineWidth=1.5;
   g.beginPath();g.arc(x,y-5,6+p*7,0,Math.PI*2);g.stroke();
   g.fillStyle='#ffdad6';g.fillRect(x-1,y-6,2,2);continue;
  }
  if(kind==='laser'){
   const tx=x-f.dx*16,ty=y-f.dy*16;
   g.globalAlpha=.46;g.strokeStyle='#f95587';g.lineWidth=7;line(tx,ty,x,y);
   g.globalAlpha=1;g.strokeStyle='#ff7e9f';g.lineWidth=3.9;line(tx,ty,x,y);
   g.strokeStyle='#fff5da';g.lineWidth=1.5;line(tx,ty,x,y);continue;
  }
  g.globalAlpha=1-p;
  const metal=kind==='metal'||kind==='wreck'||kind==='laser-start';
  const n=kind==='wreck'?13:7,r=kind==='wreck'?28:13;
  for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n+p*.26,spread=(r+(i%3)*3)*p,px=x+Math.cos(a)*spread,py=y-4+Math.sin(a)*spread;
   g.fillStyle=metal?(i%2?'#fffbd1':'#66f8fe'):(i%2?'#fff4bf':'#f576ac');
   const s=(kind==='wreck'?4:2.75)*(1-p)+1;
   g.fillRect(px-s*.5,py-s*.5,s,s);
  }
  if(kind==='wreck'||kind==='player-hit'){
   g.strokeStyle=kind==='wreck'?'#ff8dea':'#ff9679';g.lineWidth=2-p;
   g.beginPath();g.arc(x,y-3,3+p*r,0,Math.PI*2);g.stroke();
  }
 }
 g.restore();
}
