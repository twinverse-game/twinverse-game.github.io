import {HOME,AURORA,OFFICE} from './fonte-viva-story-r132.mjs?v=r138';
import {aftermathPaths,getAftermathRoles,aftermathAggression} from './after-aurora.mjs?v=r138';
import {createStreetEncounters} from './street-encounters.mjs?v=r31';
import {createDriverNpc} from './driver-npc.mjs?v=r130';
import {createAmbulanceActors} from './ambulance-actors.mjs?v=r95';
import {createAmbulanceRouter,createRouteFollower,attachRouteMotion,exportRouteMotion} from './ambulance-routing.mjs?v=r132';
import {localPoint} from './vehicle-beats.mjs?v=r13';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const normal=(a,b)=>{const d=dist(a,b);return d>.001?{x:(b.x-a.x)/d,z:(b.z-a.z)/d}:{x:0,z:1};};
const ease=p=>{const t=clamp(p,0,1);return t*t*(3-2*t);};
const WALKS=[
 [[-7.05,-4.04],[-7.05,3.98],.02,1.27],
 [[6.05,3.98],[6.05,-3.96],.12,1.16],
 [[12.2,4.52],[18.7,4.52],.22,1.18],
 [[-20.1,4.58],[-15.1,4.58],.55,1.12],
 [[-21.1,-13.7],[-21.1,-6.8],.41,1.13],
 [[20.9,8.0],[20.9,14.4],.58,1.24],
 [[-3.85,-16.3],[-3.85,-7.2],.70,1.18]
];

/** Arcade tuning in arbitrary game units, not a physical injury model. */
export function impactClass(pace){
 if(pace<.30)return null;
 if(pace<1.65)return 'stumble';
 if(pace<6.45)return 'injured';
 return 'fatal';
}
export function carTouchesPerson(from,to,p){
 const d=dist(from,to),n=Math.max(1,Math.ceil(d/.20));
 for(let k=0;k<=n;k++){
  const t=k/n,q=mix(from,to,t),a=to.yaw,c=Math.cos(a),s=Math.sin(a);
  const x=p.x-q.x,z=p.z-q.z,u=c*x-s*z,v=s*x+c*z;
  const dx=Math.max(0,Math.abs(u)-.71),dz=Math.max(0,Math.abs(v)-1.38);
  if(dx*dx+dz*dz<.30*.30)return true;
 }
 return false;
}
function bangInRoad(p,from,to,who,walkable){
 const side=bestSide(p,to),a=localPoint(to,side*1.35,0),b=localPoint(to,-side*1.35,0);
 const move=normal(from,to),f={x:p.x+.85*move.x,z:p.z+.85*move.z};
 if(who==='stumble'){for(const q of [a,b,f])if(walkable(q))return q;}
 else {for(const q of [f,a,b])if(walkable(q))return q;}
 return {...p};
}
function bestSide(p,d){return (p.x-d.x)*Math.cos(d.yaw)-(p.z-d.z)*Math.sin(d.yaw)<0?-1:1;}

export function createPedestrianRescue(B,scene,town,{getVehicle,walkable,caption,carPose,obstacles,canMoveAmbulance,routeShapes,onCounter,onStreetFeedback,streetRandom}){
 const amb=town.ambulance??town.parked?.find(e=>e.name==='Ambulanza');
 const hospital=town.hospital;
 const tools=createAmbulanceActors(B,scene),walkers=[],wounded=[],queue=[];
 const legacyBias=(x,z)=>Math.min(Math.abs(x),Math.abs(x-25),Math.abs(x+25),Math.abs(z),Math.abs(z-21),Math.abs(z+21))<=3.35?0:1.75;
 const routeConfig=(start,goal)=>town.routeConfig?.(start,goal)??{bounds:town.bounds,solids:town.solids,props:town.props,cell:.65,legacyBias:true};
 const routerFor=(start,goal)=>{const c=routeConfig(start,goal);return createAmbulanceRouter({...c,radius:.92,roadBias:c.legacyBias?legacyBias:undefined});};

 const {params,stretcher}=tools;
 // All street-only billboards inherit the neighborhood visibility.
 // Their local pose is unchanged because the neighborhood root is untransformed.
 const overheadRoot=new B.TransformNode('Pedoni e soccorsi dall’alto',scene);overheadRoot.parent=town.root;
 const outdoors=sprite=>{sprite.mesh.parent=overheadRoot;return sprite;};
 params.forEach(outdoors);outdoors(stretcher);
 let dispatch=null,nextTry=0,clock=0,active=false,lastHit=null,delivered=0,impactSerial=0;
 const toRoute=([a,b,offset,speed])=>({a:{x:a[0],z:a[1]},b:{x:b[0],z:b[1]},offset,speed});
 const around=(p,n)=>town.cityRoutesNear?.(p,n)??[];
 const unique=rows=>rows.filter((r,i,q)=>q.findIndex(o=>o.key===r.key)===i);
 const quiet=unique([...around(HOME,5),...around(AURORA,5)]).slice(0,7),aftermath=unique([...around(AURORA,9),...around(OFFICE,9),...around(HOME,6)]).slice(0,10);
 let spots=quiet.slice(),riot=false,grace=0,roles=[],nextPopulation=0,nextChatter=0,lastFocus=null,nextBumpCaption=0,nextResidentId=1000,paintFocus=null;
 // A route is the identity of a resident, not the sprite slot. The camera has a
 // smaller visible radius than this safe band even at full car speed. A change
 // in the 'nearest routes' result cannot remove a character from the screen.
 const APPEAR_OUTSIDE=36,KEEP_UNTIL=72,POPULATION_MAX=36,CONTACT_RADIUS=.68;
 const residentProfiles={quiet:new Map(),aftermath:new Map()};
 const speaker={id:'passante',name:'Passante',portrait:'./narrator-portrait.svg?v=r47'};
 const residentKey=r=>r.key??`${r.a.x},${r.a.z}:${r.b.x},${r.b.z}`;
 const baseCount=()=>riot?aftermath.length:quiet.length;
 const pronePool=[],pending=new Set(),treated=new Set();
 const maxCombatHP=100,combatDamage={punch:25,shot:50,trip:32};
 let profiles={quiet:[],aftermath:[]};
 const profile=()=>riot?'aftermath':'quiet';
 function releaseProne(p){
  if(!p.knockoutSprite)return;
  p.knockoutSprite.setEnabled(false);pronePool.push(p.knockoutSprite);p.knockoutSprite=null;
 }
 function snapshot(){
  return walkers.slice(0,baseCount()).flatMap(p=>p.combatHP===maxCombatHP||p.state==='down'?[]:
   [{id:p.id,hp:p.combatHP,...(p.state==='collapsed'?{pos:{...p.pos},heading:{...p.heading}}:{})}]);
 }
 function collapse(p,announce=true){
  fights.remove(p);p.bump=null;p.state='collapsed';p.combatPose='down';p.sprite.setEnabled(false);p.paintVisible=false;
  if(p.combatHP===0){
   releaseProne(p);
   admit('pedone:'+profile()+':'+(p.route?.key?'fonteviva-'+p.route.key:p.id),p,{cause:'ko',announce});
  }else{
   p.knockoutSprite??=pronePool.pop()??outdoors(tools.createProne());
   p.knockoutSprite.update(p.pos,p.heading,false,p.variant);p.knockoutSprite.setEnabled(true);
  }
 }
 function admit(id,person,{cause,health=.38,sprite=null,announce=true}={}){
  if(treated.has(id)||pending.has(id))return false;
  const pooled=!sprite;
  sprite??=pronePool.pop()??outdoors(tools.createProne());
  const patient={id,cause,pos:{...person.pos},heading:person.heading??{x:0,z:1},variant:person.variant??0,health,sprite,pooled};
  sprite.update(patient.pos,patient.heading,false,patient.variant);sprite.setEnabled(true);
  pending.add(id);wounded.push(patient);queue.push(patient);
  if(announce&&!dispatch&&queue.length===1)caption('Soccorsi in arrivo.',2.5);
  return true;
 }
 function admitAlley(actors,prone){
  for(const [i,p] of actors.entries())if(p.hp===0)admit('via-volta:'+i,p,{cause:'via-volta',sprite:prone[i],announce:false});
 }
 const cleanPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)?{x:p.x,z:p.z}:null;
 function cleanProfile(list){
  if(!Array.isArray(list))return [];
  const out=new Map();
  for(const entry of list){
   if(!entry||!Number.isInteger(entry.id)||entry.id<0||!Number.isFinite(entry.hp))continue;
   const hp=clamp(entry.hp,0,maxCombatHP);
   if(hp===maxCombatHP)continue;
   out.set(entry.id,{id:entry.id,hp,...(hp===0?{pos:cleanPoint(entry.pos),heading:cleanPoint(entry.heading)}:{})});
  }
  return [...out.values()];
 }
 function applyCombat(list){
  for(const entry of list){
   if(entry.id>=spots.length)continue;
   const p=walkers[entry.id];
   if(p.state!=='walk')continue;
   p.combatHP=entry.hp;
   if(p.combatHP===0){
    if(entry.pos)p.pos={...entry.pos};
    if(entry.heading)p.heading={...entry.heading};
    collapse(p,false);
   }
  }
 }
 function saveCombat(){
  if(active)profiles[profile()]=snapshot();
  return {quiet:cleanProfile(profiles.quiet),aftermath:cleanProfile(profiles.aftermath),treated:[...treated].filter(persistentId)};
 }
 const persistentId=id=>typeof id==='string'&&/^(?:pedone:(?:quiet|aftermath):(?:[0-9]+|fonteviva-.+)|via-volta:[01])$/.test(id);
 function restoreCombat(data){
  for(const id of Array.isArray(data?.treated)?data.treated:[])if(persistentId(id))treated.add(id);
  profiles={quiet:cleanProfile(data?.quiet),aftermath:cleanProfile(data?.aftermath)};
  if(!active)return;
  for(const p of walkers.slice(0,spots.length)){
   fights.remove(p);p.engaged=false;p.combatHP=maxCombatHP;
   if(p.state!=='collapsed')continue;
   releaseProne(p);p.state='walk';p.combatPose='idle';p.paintVisible=false;drawWalker(p,false);
  }
  applyCombat(profiles[profile()]);
 }
 const fights=createStreetEncounters({walkable,rng:streetRandom,onHit:p=>onCounter?.(p)});
 function streetAction(kind,pos,heading){
  if(!active)return null;
  const who=fights.find(walkers.slice(0,spots.length),pos,heading,kind);
  if(!who)return null;
  let event;
  if(Object.hasOwn(combatDamage,kind)){
   who.combatHP=Math.max(0,who.combatHP-combatDamage[kind]);
   if(who.combatHP===0){
    collapse(who);
    event={kind,response:'knockout',id:who.id,variant:who.variant};
   }else if(kind==='trip'){
    collapse(who);who.tripUntil=clock+.77;event={kind,response:'trip',id:who.id,variant:who.variant};
   }
  }
  event??=fights.trigger(who,pos,kind,riot?roles[who.id]:undefined);
  if(riot)who.engaged=true;
  if(event){event={...event,health:who.combatHP};onStreetFeedback?.(event,who);}
  return event;
 }
 function reset(){
  fights.reset();active=false;riot=false;spots=quiet.slice();nextPopulation=0;nextChatter=0;lastFocus=null;nextBumpCaption=0;nextResidentId=1000;paintFocus=null;residentProfiles.quiet.clear();residentProfiles.aftermath.clear();roles=[];grace=0;nextTry=0;clock=0;lastHit=null;delivered=0;dispatch=null;queue.length=0;
  for(const p of walkers){p.sprite.setEnabled(false);releaseProne(p);}
  for(const p of wounded){p.sprite.setEnabled(false);if(p.pooled)pronePool.push(p.sprite);}
  pending.clear();treated.clear();
  wounded.length=0;cancelRoute();profiles={quiet:[],aftermath:[]};
  for(const p of params)p.setEnabled(false);
  stretcher.setEnabled(false);stretcher.setPatient(false);
  amb?.setRearDoors?.(0);amb?.setEmergency?.(false);
 }
 function start(){if(active)return;active=true;placeWalkers();}
 function setAftermath(on){
  if(!active){active=true;riot=null;}
  if(riot===on)return;
  if(riot!==null){profiles[profile()]=snapshot();for(let i=baseCount();i<spots.length;i++){const p=walkers[i];if(p?.state!=='off')rememberResident(p);}}
  riot=on;spots=(on?aftermath:quiet).slice();nextPopulation=0;lastFocus=null;nextBumpCaption=0;roles=on?getAftermathRoles(spots.length,streetRandom??Math.random):[];grace=clock+1.35;
  fights.reset();placeWalkers();
 }
 function rememberResident(p){
  if(!p?.route)return;
  residentProfiles[profile()].set(residentKey(p.route),{id:p.id,variant:p.variant,frac:p.frac,sign:p.sign,pos:{...p.pos},heading:{...p.heading},health:p.health,combatHP:p.combatHP,state:p.state,engaged:p.engaged,role:roles[p.id],pauseUntil:p.pauseUntil,tripUntil:p.tripUntil,crossingCommitted:p.crossingCommitted,waitingTraffic:p.waitingTraffic});
 }
 function placeWalker(i,r,cached=null){
  let p=walkers[i];
  if(!p){p={sprite:outdoors(createDriverNpc(B,scene)),variant:i%4};walkers[i]=p;}
  const dynamic=i>=baseCount(),id=dynamic?(cached?.id??nextResidentId++):i;
  Object.assign(p,{id,variant:r.variant??i%4,engaged:false,combatPose:'idle',route:r,frac:r.offset,sign:r.crossing?(r.offset<.5?1:-1):r.oneWay?1:i%2?-1:1,health:1,combatHP:maxCombatHP,state:'walk',stun:0,tripUntil:0,heading:normal(r.a,r.b),cooldown:0,pos:mix(r.a,r.b,r.offset),pauseUntil:0,bump:null,bumpReady:0,paintVisible:false,crossingCommitted:false,waitingTraffic:false},cached??{}, {id,route:r});
  if(dynamic)roles[id]=cached?.role??(r.variant%5===0?'flee':'counter');
  if(p.state==='walk')drawWalker(p,true);else p.sprite.setEnabled(false);
 }
 function placeWalkers(){
  for(const p of walkers){p.sprite.setEnabled(false);p.paintVisible=false;releaseProne(p);p.state='off';}
  for(const [i,r] of spots.entries())placeWalker(i,r);
  applyCombat(profiles[profile()]);
 }
 function syncPopulation(focus){
  if(!focus||clock<nextPopulation||!town.cityRoutesNear)return;
  const first=!lastFocus||dist(lastFocus,focus)>KEEP_UNTIL*1.5;
  lastFocus={...focus};nextPopulation=clock+.65;
  const n=baseCount(),cache=residentProfiles[profile()];
  const kept=new Set(spots.slice(0,n).map(residentKey));
  for(let i=n;i<spots.length;i++){
   const p=walkers[i],r=spots[i];if(!p||p.state==='off')continue;
   // Only retire out of the expanded view. A nearest-route recomputation,
   // crossing a streamed tile, or another closer route never recycles it.
   if(dist(p.pos,focus)<KEEP_UNTIL||fights.mood(p)||p.bump||p.state==='collapsed'&&p.combatHP>0){kept.add(residentKey(r));continue;}
   rememberResident(p);p.sprite.setEnabled(false);p.paintVisible=false;releaseProne(p);p.state='off';fights.remove(p);
  }
  // Prepopulate the next streets outside the camera, so new people enter the
  // view naturally instead of appearing on the opposite sidewalk.
  const density=town.cityDensity?.(focus)??.6;const routes=unique([...around(focus,22),...[[32,0],[-32,0],[0,32],[0,-32]].flatMap(([x,z])=>around({x:focus.x+x,z:focus.z+z},12))]);
  const point=r=>cache.get(residentKey(r))?.pos??mix(r.a,r.b,r.offset);
  routes.sort((a,b)=>dist(point(a),focus)-dist(point(b),focus)+12*((town.cityDensity?.(point(b))??density)-(town.cityDensity?.(point(a))??density)));
  let count=walkers.slice(n,spots.length).filter(p=>p.state!=='off').length;
  // Initial entry (or intentional far teleport) has no preceding visible frame.
  // Subsequent updates add actors only beyond the visible safety band.
  const localMax=riot?POPULATION_MAX:(density<.065?0:Math.round(2+density*32));const limit=first?Math.min(localMax,Math.round(2+density*23)):localMax;
  for(const r of routes){
   if(count>=limit)break;
   const key=residentKey(r),saved=cache.get(key),p=point(r),gap=dist(p,focus);
   if(kept.has(key)||gap>66||(!first&&gap<APPEAR_OUTSIDE)||saved&&(saved.state==='down'||saved.combatHP===0))continue;
   if(treated.has('pedone:'+profile()+':fonteviva-'+key)||pending.has('pedone:'+profile()+':fonteviva-'+key))continue;
   if(!walkable(p)||walkers.slice(0,spots.length).some(o=>o.state==='walk'&&dist(o.pos,p)<2.1))continue;
   let i=n;while(i<spots.length&&walkers[i]?.state!=='off')i++;
   if(i>=n+POPULATION_MAX)break;
   spots[i]=r;placeWalker(i,r,saved);kept.add(key);count++;
  }
 }
 function bumpPlayer(before,attempted){
  if(!active||!before||!attempted)return false;
  const dx=attempted.x-before.x,dz=attempted.z-before.z,ll=dx*dx+dz*dz;
  if(ll<.000001)return false;
  let hit=null,best=Infinity;
  for(const p of walkers.slice(0,spots.length)){
   if(p.state!=='walk')continue;
   const initial=dist(before,p.pos),end=dist(attempted,p.pos);
   if(initial<CONTACT_RADIUS&&end>=initial)continue; // never trap a player already in contact
   const t=clamp(((p.pos.x-before.x)*dx+(p.pos.z-before.z)*dz)/ll,0,1),q=mix(before,attempted,t);
   if(dist(q,p.pos)>CONTACT_RADIUS||t>best)continue;
   hit=p;best=t;
  }
  if(!hit)return false;
  if(clock>=hit.bumpReady&&!hit.bump&&!fights.mood(hit)){
   const away=normal(before,hit.pos),heading=normal(hit.pos,before);
   // A small backward step, with two lateral alternatives in a narrow sidewalk.
   // Every substep is checked against the exact world collision geometry.
   const choices=[[away.x,away.z],[away.x*.866-away.z*.5,away.z*.866+away.x*.5],[away.x*.866+away.z*.5,away.z*.866-away.x*.5]];
   let target=null;
   for(const [x,z] of choices){
    const q={x:hit.pos.x+x*.53,z:hit.pos.z+z*.53};
    if([.25,.5,.75,1].every(t=>{const o=mix(hit.pos,q,t);return walkable(o)&&(riot||hit.route?.crossing||!town.pedestrianRoad?.(o))&&!walkers.slice(0,spots.length).some(p=>p!==hit&&p.state==='walk'&&dist(p.pos,o)<.52)})) {target=q;break;}
   }
   hit.heading=heading;hit.bump={from:{...hit.pos},to:target??{...hit.pos},start:clock,duration:.23};hit.bumpReady=clock+.65;hit.pauseUntil=clock+.62;
   if(clock>=nextBumpCaption){caption('«Ehi tu, cosa stai facendo?»',2.1,speaker);nextBumpCaption=clock+2.25;}
  }
  return true;
 }
 function drawWalker(p,moving,pose='idle'){
  // Logical residents continue to advance even when their sprite is outside the
  // generous camera margin. Avoid repainting their pixel textures on mobile.
  const visible=!paintFocus||dist(p.pos,paintFocus)<(p.paintVisible?52:44);
  if(!visible){if(p.paintVisible)p.sprite.setEnabled(false);p.paintVisible=false;return;}
  p.sprite.update(p.pos,p.heading,moving,p.variant,pose);
  if(!p.paintVisible){p.sprite.setEnabled(true);p.paintVisible=true;}
 }
 function drivingVehicles(car){
  const out=[];if(car&&Math.abs(car.speed??0)>.05)out.push({x:car.x,z:car.z,yaw:car.yaw,speed:car.speed,player:true});
  for(const entry of town.traffic??[]){if(entry.claimed||entry.locked)continue;const p=entry.mesh?.position??entry;out.push({x:p.x,z:p.z,yaw:entry.mesh?.rotation?.y??entry.yaw??0,speed:entry.flow??0});}
  return out;
 }
 function crossingClear(route,vehicles){
  const c=route.crossing?.center;if(!c)return true;const time=dist(route.a,route.b)/Math.max(1.3,route.speed)+.65;
  for(const v of vehicles){if(dist(v,c)>Math.min(135,Math.abs(v.speed)*time+9))continue;const dx=Math.sin(v.yaw)*v.speed,dz=Math.cos(v.yaw)*v.speed,den=dx*dx+dz*dz;
   if(den<.04){if(dist(v,c)<3.2)return false;continue;}
   const t=clamp(((c.x-v.x)*dx+(c.z-v.z)*dz)/den,0,time),q={x:v.x+dx*t,z:v.z+dz*t};
   if(dist(q,c)<Math.max(3,route.crossing.width*.43))return false;
  }return true;
 }
 function shouldYield(entry){if(riot)return false;const v=entry.mesh?.position??entry,yaw=entry.mesh?.rotation?.y??entry.yaw??0,dx=Math.sin(yaw),dz=Math.cos(yaw);
  for(const p of walkers.slice(0,spots.length)){if(p.state!=='walk'||!p.route?.crossing||!p.crossingCommitted)continue;const c=p.route.crossing.center,rx=c.x-v.x,rz=c.z-v.z,front=rx*dx+rz*dz,side=Math.abs(rx*dz-rz*dx);if(front>=-1.0&&front<Math.max(7,(entry.flow??0)*1.5+3)&&side<p.route.crossing.width/2+1.5)return true;}return false;
 }
 function updateWalkers(dt,player,car){
  const current=walkers.slice(0,spots.length),vehicles=riot?[]:drivingVehicles(car);
  if(riot&&player&&clock>=grace){
   const threatening=current.filter(p=>['approach','windup'].includes(fights.mood(p))).length;
   let free=Math.max(0,2-threatening);
   for(const p of current.slice().sort((a,b)=>dist(a.pos,player)-dist(b.pos,player))){
    if(p.engaged||p.state!=='walk'||p.stun>0||p.bump)continue;
    const flee=roles[p.id]==='flee';
    if((!flee&&!free)||dist(p.pos,player)>(flee?2.45:3.0)||!fights.reaches(p.pos,player))continue;
    p.engaged=true;
    const event=fights.trigger(p,player,'approach',roles[p.id]);
    if(!flee&&event){free--;onStreetFeedback?.(event,p);}
   }
  }
  for(const p of current){
   if(p.state==='collapsed'&&p.combatHP>0&&p.tripUntil>0&&clock>=p.tripUntil){releaseProne(p);p.state='walk';p.tripUntil=0;p.stun=.19;p.paintVisible=false;drawWalker(p,false);}
   if(p.state!=='walk')continue;
   p.cooldown=Math.max(0,p.cooldown-dt);
   if(p.bump){
    const b=p.bump,t=clamp((clock-b.start)/b.duration,0,1),candidate=mix(b.from,b.to,ease(t));
    if(walkable(candidate))p.pos=candidate;
    p.combatPose='recoil';drawWalker(p,true,'recoil');
    if(t>=1)p.bump=null;
    continue;
   }
   const passable=q=>walkable(q)&&(riot||p.route.crossing||!town.pedestrianRoad?.(q)||town.pedestrianRoad?.(p.pos))&&(!player||dist(q,player)>=CONTACT_RADIUS||dist(q,player)>dist(p.pos,player));
   if(p.stun>0){p.stun-=dt;drawWalker(p,false);continue;}
   if(p.pauseUntil>clock){p.combatPose='idle';drawWalker(p,false);continue;}
   const response=fights.step(p,dt,player);p.combatPose=response?.pose??'idle';
   if(response){drawWalker(p,response.moving,p.combatPose);continue;}
   const q=p.route,len=dist(q.a,q.b);
   // Crossing residents start on the pavement and wait for a clear approach.
   // Once committed, they walk steadily across instead of turning back into
   // traffic. Other residents never leave their sidewalk/shoulder route.
   if(!riot&&q.crossing){
    const c=q.crossing,atEdge=p.sign>0?p.frac<=c.from:p.frac>=c.to;
    if(atEdge&&!p.crossingCommitted){if(!crossingClear(q,vehicles)){p.combatPose='idle';p.waitingTraffic=true;drawWalker(p,false);continue;}p.crossingCommitted=true;p.waitingTraffic=false;}
    if(p.sign>0&&p.frac>=c.to||p.sign<0&&p.frac<=c.from)p.crossingCommitted=false;
   }
   const target=mix(q.a,q.b,clamp(p.frac,0,1));
   const on=dist(p.pos,target);
   if(on>.088){
    const t=Math.min(1,dt*q.speed/Math.max(.05,on)),candidate=mix(p.pos,target,t);
    if(passable(candidate)){p.heading=normal(p.pos,candidate);p.pos=candidate;}else if(!q.crossing&&!q.oneWay){p.sign*=-1;p.frac=clamp(p.frac+p.sign*.045,0,1);}
    drawWalker(p,true);continue;
   }
   let frac=p.frac+p.sign*dt*q.speed/len;
   if(frac>1||frac<0){frac=clamp(frac,0,1);p.crossingCommitted=false;
    if(!riot&&q.oneWay){p.frac=frac;p.pauseUntil=clock+2.6;p.waitingTraffic=false;drawWalker(p,false);continue;}
    p.sign*=-1;if(p.route.key)p.pauseUntil=clock+.65+(p.id%3)*.65;}
   const z=mix(q.a,q.b,frac);
   if(passable(z)){p.heading=normal(p.pos,z);p.pos=z;p.frac=frac;}
   else if(!q.crossing&&!q.oneWay){p.sign*=-1;p.frac=clamp(p.frac+p.sign*.018,0,1);}
   drawWalker(p,true);
  }
 }
 function hitOne(p,from,to,severity,isDriver=false){
  if((p.cooldown??0)>0||(!isDriver&&(p.state!=='walk'||p.stun>0)))return false;
  if(!carTouchesPerson(from,to,p.pos))return false;
  if(!isDriver){fights.remove(p);p.bump=null;}
  const destination=bangInRoad(p.pos,from,to,severity,walkable);
  p.pos=destination;p.cooldown=.90;
  let result=severity;
  if(severity==='stumble'){
   if(isDriver){p.stun=.85;p.sprite.update(p.pos,p.heading,false,p.variant);}
   else{p.stun=.85;p.health=Math.max(.2,p.health-.13);}
  }else{
   if(isDriver)p.mode='done';else p.state='down';
   p.sprite.setEnabled(false);if(!isDriver)p.paintVisible=false;
   const health=severity==='fatal'?0:Math.max(0,(p.health??1)-.62);
   admit('investimento:'+(++impactSerial),p,{cause:'investimento',health});
   result=health===0?'fatal':'injured';
  }
  lastHit={severity:result,source:isDriver?'guidatore':'pedone'};
  return true;
 }
 function tryHit(car,from,priorDrivers){
  if(!car||!from||dist(from,car)<.006)return;
  const pace=Math.max(Math.abs(from.speed),Math.abs(car.speed)),severity=impactClass(pace);
  if(!severity)return;
  let count=0;
  for(const p of walkers.slice(0,spots.length))if(hitOne(p,from,car,severity))count++;
  for(const p of priorDrivers)if((p.mode==='flee'||p.mode==='chase')&&hitOne(p,from,car,severity,true))count++;
  if(count)car.speed*=severity==='stumble'?.86:.69;
 }
 const listObstacles=()=>typeof obstacles==='function'?obstacles():[];
 const liveFor=car=>typeof canMoveAmbulance==='function'?(x,z,yaw)=>canMoveAmbulance(x,z,yaw,car):null;
 const permitted=result=>result===true||result?.blocked===false;
 // The solver can explore thousands of positions and oriented turns.
 // Keep route calculations off the render thread, or slice them if Worker is unavailable.
 const planBudget=2.5;
 let routeJob=null,worker=null,workerDisabled=false,serialRoute=0;
 function plannerWorker(){
  if(workerDisabled||typeof Worker==='undefined'||!routeShapes)return null;
  if(worker)return worker;
  try{
   worker=new Worker(new URL('./ambulance-worker-r126.mjs?v=r138',import.meta.url),{type:'module'});
   worker.onmessage=({data})=>{
    const job=routeJob;if(!job||data.id!==job.id)return;
    if(data.failed){disableWorker();return;}
    const path=attachRouteMotion(data.path,data.motion);
    job.response=job.kind==='pickup'?(path&&data.pickup?{...data.pickup,path}:null):path;
    job.ready=true;

   };
   worker.onerror=disableWorker;worker.onmessageerror=disableWorker;
   
   return worker;
  }catch{disableWorker();return null;}
 }
 function disableWorker(){
  worker?.terminate();worker=null;workerDisabled=true;
  if(routeJob){routeJob.waiting=false;routeJob.ready=false;}
 }
 function cancelRoute(){
  if(routeJob?.waiting&&!routeJob.ready){worker?.terminate();worker=null;}
  routeJob=null;
 }
 function queueRoute(job,kind,goal){
  routeJob=job;job.id=++serialRoute;job.kind=kind;
  const w=plannerWorker();if(!w)return;
  try{
   const rear=Math.abs(amb.rearAccess?.z??3.05);
   const config=routeConfig(job.start,goal),bb=config.bounds;
   const within=q=>q.maxX===undefined||q.minX<=bb.maxX&&q.maxX>=bb.minX&&q.minZ<=bb.maxZ&&q.maxZ>=bb.minZ;
   const payload={id:job.id,kind,start:job.start,goal,obstacles:listObstacles().filter(within),shapes:routeShapes(job.car,bb).filter(within),hull:job.car.hull,
    distances:[rear+.40,rear+.85,rear+1.35,rear+2.0,rear+2.7],egress:job.egress??null};
   job.waiting=true;w.postMessage({config});w.postMessage(payload);
  }catch{disableWorker();}
 }

 const poseOf=car=>({x:car.x,z:car.z,yaw:car.yaw});
 const sameStart=(car,start)=>dist(car,start)<1e-5&&Math.abs(Math.atan2(Math.sin(car.yaw-start.yaw),Math.cos(car.yaw-start.yaw)))<1e-5;
 function* routePickup(start,car,patient){
  const rear=Math.abs(amb.rearAccess?.z??3.05),distances=[rear+.40,rear+.85,rear+1.35,rear+2.0,rear+2.7];
  const canPose=liveFor(car),navigator=routerFor(start,patient.pos);
  return (yield* navigator.pickupSteps(start,patient.pos,{obstacles:listObstacles(),distances,canPose}))??
         (yield* navigator.pickupSteps(start,patient.pos,{distances,canPose}));
 }
 function pumpRoute(){
  const job=routeJob;if(!job)return;
  if((job.owner&&job.owner!==dispatch)||!sameStart(job.car,job.start)){cancelRoute();return;}
  if(job.waiting){
   if(!job.ready)return;
   routeJob=null;job.apply(job.response);return;
  }
  const deadline=performance.now()+planBudget;
  do{
   const next=job.steps.next();
   if(next.done){routeJob=null;job.apply(next.value);return;}
  }while(performance.now()<deadline);
 }
 function skipPickup(){
  if(queue.length>1)queue.push(queue.shift());
  nextTry=clock+1.25;
 }
 function kickoff(){
  if(!queue.length||!amb||!hospital||routeJob||clock<nextTry)return;
  const car=getVehicle(amb),patient=queue[0],start=poseOf(car);
  queueRoute({car,start,steps:routePickup(start,car,patient),apply(pickup){
   if(!pickup){skipPickup();return;}
   const follow=createRouteFollower(car,{speed:6.9});follow.setPath(pickup.path,pickup.yaw);
   if(follow.failed){skipPickup();return;}
   queue.shift();amb.locked=true;amb.setEmergency?.(true);
   dispatch={stage:'responding',t:0,car,pickup,patient,follow,blocked:0,nextReplan:0};
  }},'pickup',{...patient.pos});
 }
 function sync(d){d.car.x=d.follow.x;d.car.z=d.follow.z;d.car.yaw=d.follow.yaw;carPose();}
 function stage(d,name){d.stage=name;d.t=0;}
 function approachPoint(d){const a=amb.rearAccess??{x:0,z:-3.05};return localPoint(d.car,a.x,a.z);}
 function moveMedics(center,head,moving,spread=.96){
  for(const [i,m] of params.entries()){
   const t=i===0?spread:-spread;
   m.setCarrying?.(i===0?'front':'back');
   m.update({x:center.x+head.x*t,z:center.z+head.z*t},head,moving,i);m.setEnabled(true);
  }
 }
 function kit(center,heading,moving,loaded){
  stretcher.setPatient(loaded);
  stretcher.update(center,heading,moving);stretcher.setEnabled(true);
 }
 function hideKit(){
  for(const m of params)m.setEnabled(false);
  stretcher.setEnabled(false);stretcher.setPatient(false);
 }
 function* hospitalPath(start,car,goal,egress){
  const canPose=liveFor(car),navigator=routerFor(start,goal);
  return (yield* navigator.pathSteps(start,goal,{obstacles:listObstacles(),canPose,egress}))??
         (yield* navigator.pathSteps(start,goal,{canPose,egress}));
 }
 function routeHospital(d){
  if(routeJob)return;
  const goal=hospital.approach??hospital,start=poseOf(d.car);
  const egress=exportRouteMotion(d.pickup?.path);
  queueRoute({car:d.car,start,owner:d,egress,steps:hospitalPath(start,d.car,goal,egress),apply(path){
   if(!path)return;
   d.follow.setPath(path,goal.yaw);
   if(d.follow.failed)return;
   d.blocked=0;
   if(d.stage!=='transport')stage(d,'transport');
  }},'hospital',goal);
 }
 function replan(d){
  if(d.stage==='transport'){routeHospital(d);return;}
  if(routeJob)return;
  const start=poseOf(d.car);
  queueRoute({car:d.car,start,owner:d,steps:routePickup(start,d.car,d.patient),apply(p){
   if(!p)return;
   d.follow.setPath(p.path,p.yaw);
   if(d.follow.failed)return;
   d.pickup=p;d.blocked=0;
  }},'pickup',{...d.patient.pos});
 }
 function advance(dt){
  if(!dispatch){kickoff();return}
  const d=dispatch;d.t+=dt;
  const bay=approachPoint(d),position=d.patient.pos,head=normal(bay,position);
  switch(d.stage){
   case 'responding':
   case 'transport':{
    const live=liveFor(d.car);
    d.follow.step(dt,live);sync(d);
    const safelyArrived=d.follow.done&&(!live||permitted(live(d.follow.x,d.follow.z,d.follow.yaw)));
    const blocked=d.follow.blocked||d.follow.failed||(d.follow.done&&!safelyArrived);
    if(blocked){
     d.blocked+=dt;
     if(d.blocked>=.38&&clock>=d.nextReplan){
      d.nextReplan=clock+.9;
      replan(d);
     }
     break;
    }
    d.blocked=0;
    if(safelyArrived){
     if(d.stage==='responding'){stage(d,'doors');caption('L’ambulanza è arrivata.',2);}
     else{stage(d,'hospital');caption('Ambulanza alla base soccorso.',2.3);}
    }
    break;
   }
   case 'doors':
    amb.setRearDoors?.(ease(d.t/.45));
    if(d.t>=.45)stage(d,'approach');break;
   case 'approach':{
    const t=ease(d.t/Math.max(.75,dist(bay,position)/2.8)),p=mix(bay,position,t);
    moveMedics(p,head,true);kit(p,head,true,false);
    if(t>=1)stage(d,'lift');break;
   }
   case 'lift':
    moveMedics(position,head,false);
    if(d.t>.25){d.patient.sprite.setEnabled(false);kit(position,head,false,true);}
    if(d.t>.56)stage(d,'load');break;
   case 'load':{
    const t=ease(d.t/Math.max(.85,dist(bay,position)/2.4)),p=mix(position,bay,t),back={x:-head.x,z:-head.z};
    moveMedics(p,back,true);kit(p,back,true,true);
    if(t>=1)stage(d,'dock');break;
   }
   case 'dock':{
    const cargo=localPoint(d.car,0,-1.32),dir=normal(bay,cargo),t=ease(d.t/.65);
    const p=mix(bay,cargo,t);moveMedics(p,dir,true);kit(p,dir,true,true);
    if(t>=1){hideKit();stage(d,'close');}break;
   }
   case 'close':
    amb.setRearDoors?.(1-ease(d.t/.44));
    if(d.t>.52){stage(d,'wait-route');routeHospital(d);}break;
   case 'wait-route':
    if(d.t>=1){d.t=0;routeHospital(d);}break;
   case 'hospital':
    amb.setEmergency?.(false);
    amb.setRearDoors?.(d.t<.42?ease(d.t/.42):1-ease((d.t-1.6)/.48));
    if(d.t>=.42&&d.t<1.6){
     const gate={x:hospital.x,z:hospital.z},dir=normal(bay,gate),p=mix(bay,gate,ease((d.t-.42)/1.18));
     moveMedics(p,dir,true,.64);kit(p,dir,true,true);
    }else if(d.t>=1.6)hideKit();
    if(d.t>=2.12){
     amb.setRearDoors?.(0);amb.locked=false;delivered++;
     const idx=wounded.indexOf(d.patient);
     if(idx>=0)wounded.splice(idx,1);
     const p=d.patient;
     pending.delete(p.id);if(persistentId(p.id))treated.add(p.id);
     if(p.pooled)pronePool.push(p.sprite);dispatch=null;nextTry=clock+.9;
    }
  }
 }
 function update(dt,car,from,drivers=[],player=null,focus=player??car){
  if(!active)return;
  clock+=dt;paintFocus=focus??paintFocus;syncPopulation(focus);updateWalkers(dt,player,car);
  // Quiet residents in the extended town pause for small neighborhood chatter.
  // Never interrupt the original authored core or the post-boato story.
  if(player&&!riot&&clock>=nextChatter&&dist(player,HOME)>12&&dist(player,AURORA)>12){
   const resident=walkers.slice(baseCount(),spots.length).find(p=>p.state==='walk'&&p.pauseUntil>clock&&!p.engaged&&dist(p.pos,player)<3.2);
   if(resident){const phrases=['«Buongiorno!»','«Ci si vede al caffè.»','«Oggi il fontanile è tranquillo.»','«Passo al negozio e torno.»'];caption(phrases[resident.variant%phrases.length],1.6);nextChatter=clock+16;}
  }
  tryHit(car,from,drivers);advance(dt);pumpRoute();
 }
 function state(){
  return {stage:dispatch?.stage??'idle',queued:queue.length,delivered,lastHit,patient:dispatch?.patient.cause??null,waiting:queue.map(p=>p.cause),
   ambulance:amb?{x:getVehicle(amb).x,z:getVehicle(amb).z,rear:amb.getRearDoors?.()??0}:null,
   encounter:fights.state(),profile:riot?'aftermath':'quiet',aggression:riot?aftermathAggression:.30,pedestrians:walkers.slice(0,spots.length).map(p=>({id:p.id,route:residentKey(p.route),variant:p.variant,x:p.pos.x,z:p.pos.z,state:p.state,health:p.combatHP,role:riot?roles[p.id]:null,reaction:fights.mood(p),pose:p.combatPose??'idle',routeKind:p.route?.kind,markedCrossing:p.route?.crossing?.marked,waitingTraffic:!!p.waitingTraffic,crossing:!!p.crossingCommitted}))};
 }
 return {start,setAftermath,setStreetView(on){overheadRoot.setEnabled(!!on);},reset,update,state,shouldYield,streetAction,bumpPlayer,admitAlley,saveCombat,restoreCombat,
  hasNearby:(pos,heading)=>Boolean(fights.find(walkers.slice(0,spots.length),pos,heading,'voice')),
  activeWarnings:()=>walkers.filter(p=>fights.mood(p)==='windup').map(p=>({...p.pos,id:p.id}))};
}
