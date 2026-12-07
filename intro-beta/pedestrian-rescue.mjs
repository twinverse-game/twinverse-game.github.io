import {aftermathPaths,getAftermathRoles,aftermathAggression} from './after-aurora.mjs?v=r31';
import {createStreetEncounters} from './street-encounters.mjs?v=r31';
import {createDriverNpc} from './driver-npc.mjs?v=r29';
import {createAmbulanceActors} from './ambulance-actors.mjs?v=r14';
import {createAmbulanceRouter,createRouteFollower} from './ambulance-routing.mjs?v=r27';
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

export function createPedestrianRescue(B,scene,town,{getVehicle,walkable,caption,carPose,obstacles,canMoveAmbulance,onCounter,onStreetFeedback,streetRandom}){
 const amb=town.ambulance??town.parked?.find(e=>e.name==='Ambulanza');
 const hospital=town.hospital;
 const tools=createAmbulanceActors(B,scene),walkers=[],wounded=[],queue=[];
 const navigator=createAmbulanceRouter({bounds:town.bounds,solids:town.solids,props:town.props,cell:.65,radius:.92,roadBias:(x,z)=>Math.min(Math.abs(x),Math.abs(x-25),Math.abs(x+25),Math.abs(z),Math.abs(z-21),Math.abs(z+21))<=3.35?0:1.75});
 const {params,stretcher}=tools;
 // All street-only billboards inherit the neighborhood visibility.
 // Their local pose is unchanged because the neighborhood root is untransformed.
 const overheadRoot=new B.TransformNode('Pedoni e soccorsi dall’alto',scene);overheadRoot.parent=town.root;
 const outdoors=sprite=>{sprite.mesh.parent=overheadRoot;return sprite;};
 params.forEach(outdoors);outdoors(stretcher);
 let dispatch=null,nextTry=0,clock=0,active=false,lastHit=null,delivered=0;
 const toRoute=([a,b,offset,speed])=>({a:{x:a[0],z:a[1]},b:{x:b[0],z:b[1]},offset,speed});
 const quiet=WALKS.map(toRoute),aftermath=aftermathPaths.map(toRoute);
 let spots=quiet,riot=false,grace=0,roles=[];
 const pronePool=[];
 const maxCombatHP=100,combatDamage={punch:25,shot:50,trip:32};
 let profiles={quiet:[],aftermath:[]};
 const profile=()=>riot?'aftermath':'quiet';
 function releaseProne(p){
  if(!p.knockoutSprite)return;
  p.knockoutSprite.setEnabled(false);pronePool.push(p.knockoutSprite);p.knockoutSprite=null;
 }
 function snapshot(){
  return walkers.slice(0,spots.length).flatMap(p=>p.combatHP===maxCombatHP||p.state==='down'?[]:
   [{id:p.id,hp:p.combatHP,...(p.state==='collapsed'?{pos:{...p.pos},heading:{...p.heading}}:{})}]);
 }
 function collapse(p){
  fights.remove(p);p.state='collapsed';p.combatPose='down';p.sprite.setEnabled(false);
  p.knockoutSprite??=pronePool.pop()??outdoors(tools.createProne());
  p.knockoutSprite.update(p.pos,p.heading,false,p.variant);p.knockoutSprite.setEnabled(true);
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
    collapse(p);
   }
  }
 }
 function saveCombat(){
  if(active)profiles[profile()]=snapshot();
  return {quiet:cleanProfile(profiles.quiet),aftermath:cleanProfile(profiles.aftermath)};
 }
 function restoreCombat(data){
  profiles={quiet:cleanProfile(data?.quiet),aftermath:cleanProfile(data?.aftermath)};
  if(!active)return;
  for(const p of walkers.slice(0,spots.length)){
   fights.remove(p);p.engaged=false;p.combatHP=maxCombatHP;
   if(p.state!=='collapsed')continue;
   releaseProne(p);p.state='walk';p.combatPose='idle';p.sprite.update(p.pos,p.heading,false,p.variant);p.sprite.setEnabled(true);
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
  fights.reset();active=false;riot=false;spots=quiet;roles=[];grace=0;nextTry=0;clock=0;lastHit=null;delivered=0;dispatch=null;queue.length=0;
  for(const p of walkers){p.sprite.setEnabled(false);releaseProne(p);}
  for(const p of wounded){p.sprite.setEnabled(false);pronePool.push(p.sprite);}
  wounded.length=0;profiles={quiet:[],aftermath:[]};
  for(const p of params)p.setEnabled(false);
  stretcher.setEnabled(false);stretcher.setPatient(false);
  amb?.setRearDoors?.(0);amb?.setEmergency?.(false);
 }
 function start(){if(active)return;active=true;placeWalkers();}
 function setAftermath(on){
  if(!active){active=true;riot=null;}
  if(riot===on)return;
  if(riot!==null)profiles[profile()]=snapshot();
  riot=on;spots=on?aftermath:quiet;roles=on?getAftermathRoles(spots.length,streetRandom??Math.random):[];grace=clock+1.35;
  fights.reset();placeWalkers();
 }
 function placeWalkers(){
  for(const p of walkers){p.sprite.setEnabled(false);releaseProne(p);}
  for(const [i,r] of spots.entries()){
   let p=walkers[i];
   if(!p){p={sprite:outdoors(createDriverNpc(B,scene)),variant:i%4};walkers.push(p);}
   Object.assign(p,{id:i,engaged:false,combatPose:'idle',route:r,frac:r.offset,sign:i%2? -1:1,health:1,combatHP:maxCombatHP,state:'walk',stun:0,tripUntil:0,heading:normal(r.a,r.b),cooldown:0,pos:mix(r.a,r.b,r.offset)});
   p.sprite.update(p.pos,p.heading,true,p.variant);p.sprite.setEnabled(true);
  }
  applyCombat(profiles[profile()]);
 }
 function updateWalkers(dt,player){
  const current=walkers.slice(0,spots.length);
  if(riot&&player&&clock>=grace){
   const threatening=current.filter(p=>['approach','windup'].includes(fights.mood(p))).length;
   let free=Math.max(0,2-threatening);
   for(const p of current.slice().sort((a,b)=>dist(a.pos,player)-dist(b.pos,player))){
    if(p.engaged||p.state!=='walk'||p.stun>0)continue;
    const flee=roles[p.id]==='flee';
    if((!flee&&!free)||dist(p.pos,player)>(flee?2.45:3.0)||!fights.reaches(p.pos,player))continue;
    p.engaged=true;
    const event=fights.trigger(p,player,'approach',roles[p.id]);
    if(!flee&&event){free--;onStreetFeedback?.(event,p);}
   }
  }
  for(const p of current){
   if(p.state==='collapsed'&&p.combatHP>0&&p.tripUntil>0&&clock>=p.tripUntil){releaseProne(p);p.state='walk';p.tripUntil=0;p.stun=.19;p.sprite.setEnabled(true);}
   if(p.state!=='walk')continue;
   p.cooldown=Math.max(0,p.cooldown-dt);
   if(p.stun>0){p.stun-=dt;p.sprite.update(p.pos,p.heading,false,p.variant);continue;}
   const response=fights.step(p,dt,player);p.combatPose=response?.pose??'idle';
   if(response){p.sprite.update(p.pos,p.heading,response.moving,p.variant,p.combatPose);continue;}
   const q=p.route,len=dist(q.a,q.b);
   const target=mix(q.a,q.b,clamp(p.frac,0,1));
   const on=dist(p.pos,target);
   if(on>.088){
    const t=Math.min(1,dt*q.speed/Math.max(.05,on)),candidate=mix(p.pos,target,t);
    if(walkable(candidate)){p.heading=normal(p.pos,candidate);p.pos=candidate;}else{p.sign*=-1;p.frac=clamp(p.frac+p.sign*.045,0,1);}
    p.sprite.update(p.pos,p.heading,true,p.variant);continue;
   }
   let frac=p.frac+p.sign*dt*q.speed/len;
   if(frac>1||frac<0){p.sign*=-1;frac=clamp(frac,0,1);}
   const z=mix(q.a,q.b,frac);
   if(walkable(z)){p.heading=normal(p.pos,z);p.pos=z;p.frac=frac;}
   else {p.sign*=-1;p.frac=clamp(p.frac+p.sign*.018,0,1);}
   p.sprite.update(p.pos,p.heading,true,p.variant);
  }
 }
 function hitOne(p,from,to,severity,isDriver=false){
  if((p.cooldown??0)>0||(!isDriver&&(p.state!=='walk'||p.stun>0)))return false;
  if(!carTouchesPerson(from,to,p.pos))return false;
  if(!isDriver)fights.remove(p);
  const destination=bangInRoad(p.pos,from,to,severity,walkable);
  p.pos=destination;p.cooldown=.90;
  let result=severity;
  if(severity==='stumble'){
   if(isDriver){p.stun=.85;p.sprite.update(p.pos,p.heading,false,p.variant);}
   else{p.stun=.85;p.health=Math.max(.2,p.health-.13);}
  }else{
   if(isDriver)p.mode='done';else p.state='down';
   p.sprite.setEnabled(false);
   const health=severity==='fatal'?0:Math.max(0,(p.health??1)-.62);
   const sprite=pronePool.pop()??outdoors(tools.createProne());
   const casualty={pos:{...destination},heading:p.heading??{x:0,z:1},variant:p.variant??0,health,sprite};
   sprite.update(casualty.pos,casualty.heading,false,casualty.variant);sprite.setEnabled(true);
   wounded.push(casualty);queue.push(casualty);result=health===0?'fatal':'injured';
   if(!dispatch)caption('Soccorsi in arrivo.',2.5);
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
 function routePickup(car,patient){
  const rear=Math.abs(amb.rearAccess?.z??3.05),distances=[rear+.40,rear+.85,rear+1.35,rear+2.0,rear+2.7];
  const canPose=liveFor(car);
  return navigator.findPickup(car,patient.pos,{obstacles:listObstacles(),distances,canPose})??
         navigator.findPickup(car,patient.pos,{distances,canPose});
 }
 function kickoff(){
  if(!queue.length||!amb||!hospital||clock<nextTry)return;
  const car=getVehicle(amb),patient=queue[0],pickup=routePickup(car,patient);
  if(!pickup){nextTry=clock+1.25;return}
  const follow=createRouteFollower(car,{speed:6.9});follow.setPath(pickup.path,pickup.yaw);
  if(follow.failed){nextTry=clock+1.25;return}
  queue.shift();amb.locked=true;amb.setEmergency?.(true);
  dispatch={stage:'responding',t:0,car,pickup,patient,follow,blocked:0,nextReplan:0};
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
 function routeHospital(d){
  const goal=hospital.approach??hospital,canPose=liveFor(d.car);
  const path=navigator.findPath(d.car,goal,{obstacles:listObstacles(),canPose})??
             navigator.findPath(d.car,goal,{canPose});
  if(!path)return false;
  d.follow.setPath(path,goal.yaw);
  if(d.follow.failed)return false;
  d.blocked=0;
  if(d.stage!=='transport')stage(d,'transport');
  return true;
 }
 function replan(d){
  if(d.stage==='transport')return routeHospital(d);
  const p=routePickup(d.car,d.patient);
  if(!p)return false;
  d.follow.setPath(p.path,p.yaw);
  if(d.follow.failed)return false;
  d.pickup=p;d.blocked=0;return true;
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
     else{stage(d,'hospital');caption('Ambulanza al Pronto Soccorso.',2.3);}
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
    if(d.t>.52){routeHospital(d);if(d.stage==='close')stage(d,'wait-route');}break;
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
     pronePool.push(d.patient.sprite);dispatch=null;nextTry=clock+.9;
    }
  }
 }
 function update(dt,car,from,drivers=[],player=null){
  if(!active)return;
  clock+=dt;updateWalkers(dt,player);tryHit(car,from,drivers);advance(dt);
 }
 function state(){
  return {stage:dispatch?.stage??'idle',queued:queue.length,delivered,lastHit,
   ambulance:amb?{x:getVehicle(amb).x,z:getVehicle(amb).z,rear:amb.getRearDoors?.()??0}:null,
   encounter:fights.state(),profile:riot?'aftermath':'quiet',aggression:riot?aftermathAggression:.30,pedestrians:walkers.slice(0,spots.length).map(p=>({id:p.id,x:p.pos.x,z:p.pos.z,state:p.state,health:p.combatHP,role:riot?roles[p.id]:null,reaction:fights.mood(p),pose:p.combatPose??'idle'}))};
 }
 return {start,setAftermath,setStreetView(on){overheadRoot.setEnabled(!!on);},reset,update,state,streetAction,saveCombat,restoreCombat,
  hasNearby:(pos,heading)=>Boolean(fights.find(walkers.slice(0,spots.length),pos,heading,'voice')),
  activeWarnings:()=>walkers.filter(p=>fights.mood(p)==='windup').map(p=>({...p.pos,id:p.id}))};
}
