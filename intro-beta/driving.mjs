const TAU=Math.PI*2;
const EMPTY=Object.freeze({x:0,y:0});
const free=()=>true;
const defaults=Object.freeze({
 maxForward:6.4,maxReverse:2.5,
 forwardAccel:7.8,reverseAccel:5.0,brake:13.6,coast:3.85,
 maxSteerRate:2.85,turnRadius:1.88,steerDeadzone:.055,pedalDeadzone:.045,
 maxStep:1/120,maxFrame:.12,
 minDamageSpeed:1.55,impactCooldown:.32,damageResistance:1
});
const sat=(n)=>Math.max(-1,Math.min(1,Number.isFinite(n)?n:0));
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
const normalized=(yaw)=>((yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;
const approach=(value,target,dv)=>value<target?Math.min(value+dv,target):Math.max(value-dv,target);
const states=new WeakMap();
// Full rectangular footprint in x–z space. The axes rotate with the model.
const HULLS=Object.freeze({
 hatch:Object.freeze({halfWidth:.775,halfLength:1.685}),
 sedan:Object.freeze({halfWidth:.775,halfLength:1.88}),
 van:Object.freeze({halfWidth:.905,halfLength:2.015})
});
export function vehicleHull(vehicle={}){
 if(vehicle.hull)return vehicle.hull;
 const kind=vehicle.kind??(vehicle.name==='Ambulanza'?'van':vehicle.name?.includes('Berlina')?'sedan':'hatch');
 return HULLS[kind]??HULLS.hatch;
}
export function vehicleFootprint(pose,hull=vehicleHull(pose)){
 const c=Math.cos(finite(pose.yaw)),s=Math.sin(finite(pose.yaw));
 const {x,z}=pose,hw=hull.halfWidth,hl=hull.halfLength;
 const ex=Math.abs(c)*hw+Math.abs(s)*hl,ez=Math.abs(s)*hw+Math.abs(c)*hl;
 return {x,z,ux:c,uz:-s,vx:s,vz:c,hw,hl,minX:x-ex,maxX:x+ex,minZ:z-ez,maxZ:z+ez};
}
export function obstacleFootprint(a){
 return {x:(a.minX+a.maxX)/2,z:(a.minZ+a.maxZ)/2,ux:1,uz:0,vx:0,vz:1,
  hw:(a.maxX-a.minX)/2,hl:(a.maxZ-a.minZ)/2,minX:a.minX,maxX:a.maxX,minZ:a.minZ,maxZ:a.maxZ};
}
export function pointInFootprint(x,z,a,r=0){
 const dx=x-a.x,dz=z-a.z;
 return Math.abs(dx*a.ux+dz*a.uz)<a.hw+r&&Math.abs(dx*a.vx+dz*a.vz)<a.hl+r;
}
export function footprintInside(a,b){
 return a.minX>=b.minX&&a.maxX<=b.maxX&&a.minZ>=b.minZ&&a.maxZ<=b.maxZ;
}
// Separating-axis theorem: a contact can be corner–edge or edge–edge even
// when no sampled corner lies inside the obstacle. Tangency isn't penetration.
export function footprintContact(a,b){
 if(a.maxX<=b.minX||a.minX>=b.maxX||a.maxZ<=b.minZ||a.minZ>=b.maxZ)return null;
 const dx=b.x-a.x,dz=b.z-a.z;
 let depth=Infinity,nx=0,nz=0;
 function axis(x,z){
  const r1=a.hw*Math.abs(a.ux*x+a.uz*z)+a.hl*Math.abs(a.vx*x+a.vz*z);
  const r2=b.hw*Math.abs(b.ux*x+b.uz*z)+b.hl*Math.abs(b.vx*x+b.vz*z);
  const along=x*dx+z*dz,o=r1+r2-Math.abs(along);
  if(o<=.00001)return false;
  if(o<depth){depth=o;const sign=along<0?-1:1;nx=x*sign;nz=z*sign;}
  return true;
 }
 if(!axis(a.ux,a.uz)||!axis(a.vx,a.vz)||!axis(b.ux,b.uz)||!axis(b.vx,b.vz))return null;
 return {nx,nz,depth};
}
const response=(answer)=>answer===true||answer?.blocked===false?null:
 answer&&typeof answer==='object'?{...answer,kind:['car','wall','object'].includes(answer.kind)?answer.kind:'wall'}:{kind:'wall'};
const weight={wall:1.05,object:.80,car:1.12};
function recordImpact(car,kind,force,id,threshold,now,cooldown){
 const state=states.get(car);
 if(!state||state.hp<=0||force<threshold||now-state.lastAt<cooldown)return false;
 const damage=Math.min(62,Math.round((force-.97)**1.39*3.9*(weight[kind]??1)));
 if(damage<1)return false;
 state.hp=Math.max(0,state.hp-damage/Math.max(1,state.rules.damageResistance));
 state.lastAt=now;
 state.last=Object.freeze({serial:++state.serial,kind,force,id:id??null});
 if(!state.hp)car.speed=0;
 return true;
}
export function applyCollisionImpact(car,hit,force){
 const state=states.get(car);if(!state)return false;
 if(!recordImpact(car,hit.kind,force,hit.id,state.rules.minDamageSpeed,state.age,state.rules.impactCooldown))return false;
 const other=hit.kind==='car'&&hit.vehicle!==car?states.get(hit.vehicle):null;
 if(other){
  // The initiating car already debounces the event. An unattended vehicle
  // has no simulation clock of its own yet still retains every distinct hit.
  recordImpact(hit.vehicle,'car',force*.82,state.id,other.rules.minDamageSpeed,other.age,0);
 }
 return true;
}
export function impactApproach(hit,vx,vz){
 if(!Number.isFinite(hit.nx)||!Number.isFinite(hit.nz))return Math.hypot(vx,vz);
 return Math.max(0,(vx-finite(hit.vx))*hit.nx+(vz-finite(hit.vz))*hit.nz);
}
const dead=(value,threshold)=>{
 const v=sat(value), magnitude=Math.abs(v);
 return magnitude<=threshold?0:Math.sign(v)*(magnitude-threshold)/(1-threshold);
};

/**
 * Top-down arcade vehicle. x/z are ground coordinates; yaw is radians clockwise
 * from +z. A positive y pedal accelerates forward; negative brakes, then reverses.
 * Positive x steers right relative to the vehicle. An analog input may be used.
 *
 * canMove(x,z,yaw,car) answers whether the full pose can occupy the given point.
 * It should test road bounds and solid entities, excluding the subject car.
 * Return true to accept, false for a wall, or {kind:"wall"|"object"|"car",id?,vehicle?}
 * to reject with optional classification and a createDrive() target for impact sharing.
 * Use the rotating SAT footprint; include normal nx/nz and optional other vx/vz.
 * This module performs short collision substeps: provide the real collision predicate
 * rather than pre-clamping coordinates or mutating the car from inside that predicate.
 */
export function createDrive(spawn={},options={}){
 const rules={...defaults,...options};
 rules.maxStep=Math.max(1/300,Math.min(1/60,finite(rules.maxStep,defaults.maxStep)));
 rules.maxFrame=Math.max(rules.maxStep,Math.min(.25,finite(rules.maxFrame,defaults.maxFrame)));
 const state={hp:100,age:0,lastAt:-Infinity,last:null,serial:0,rules,id:spawn.id??spawn.name??null};
 const car={
  owned:spawn.owned,usable:spawn.usable===true,hull:vehicleHull(spawn),
  get damageStage(){return state.hp<=0?3:state.hp<=40?2:state.hp<76?1:0;},
  get condition(){return Math.ceil(state.hp);},
  restoreCondition(hp){state.hp=Math.round(Math.max(0,Math.min(100,finite(hp,100))));this.stop();},
  get smoke(){return state.hp<=40;},
  get immobilized(){return state.hp<=0;},
  get lastImpact(){return state.last;},
  // Optionally apply an impact from an independently driven traffic actor.
  takeImpact(force,kind='car',id=null){return recordImpact(this,kind,Math.max(0,finite(force)),id,rules.minDamageSpeed,state.age,rules.impactCooldown);},
  takeArcadeHit(){if(state.hp<=0)return false;state.hp=Math.max(0,state.hp-13/Math.max(1,rules.damageResistance));state.last=Object.freeze({serial:++state.serial,kind:'arcade',id:null});if(!state.hp)car.speed=0;return true;},
  x:finite(spawn.x),z:finite(spawn.z),yaw:normalized(finite(spawn.yaw)),speed:0,collided:false,contact:null,
  get direction(){return Math.abs(this.speed)<.035?0:Math.sign(this.speed)},
  stop(){this.speed=0;this.collided=false;this.contact=null;return this;},
  advanceCollisionClock(dt){state.age+=Math.max(0,finite(dt));},
  step(dt,input=EMPTY,canMove=free){
   this.collided=false;this.contact=null;
   let remaining=Math.min(rules.maxFrame,Math.max(0,finite(dt)));
   state.age+=remaining;
   if(this.immobilized){this.speed=0;return this;}
   const can=(x,z,yaw)=>!response(canMove(x,z,yaw,this));
   const braking=input?.brake===true,pedal=braking?0:dead(input?.y,rules.pedalDeadzone),steering=dead(input?.x,rules.steerDeadzone);
   while(remaining>1e-8){
    const t=Math.min(remaining,rules.maxStep);
    remaining-=t;
    const oldSpeed=this.speed;
    const desired=pedal>=0?rules.maxForward*pedal:rules.maxReverse*pedal;
    const opposite=pedal!==0&&oldSpeed*pedal<0;
    const slowing=pedal!==0&&Math.abs(desired)<Math.abs(oldSpeed);
    const acceleration=input?.autoCoast?rules.coast*1.35:braking||opposite?rules.brake:pedal===0?rules.coast:slowing?rules.brake*.72:pedal>0?rules.forwardAccel:rules.reverseAccel;
    // Brake to exactly zero before applying reverse torque on subsequent substeps.
    this.speed=approach(oldSpeed,opposite?0:desired,acceleration*t);
    if(Math.abs(this.speed)<.0001)this.speed=0;
    const pace=Math.abs(this.speed);
    if(pace<.0001)continue;
    // Curvature is tied to distance traveled: no steering in place. At speed
    // the same full-lock input traces a visible arc rather than spinning the car.
    const steerRate=Math.min(rules.maxSteerRate,pace/Math.max(.75,rules.turnRadius));
    const turn=steering*Math.sign(this.speed)*steerRate*t;
    const oldYaw=this.yaw, nextYaw=normalized(oldYaw+turn);
    const middle=normalized(oldYaw+turn*.5);
    const distance=(oldSpeed+this.speed)*.5*t;
    let dx=Math.sin(middle)*distance,dz=Math.cos(middle)*distance;
    const ox=this.x,oz=this.z;
    const blocker=response(canMove(ox+dx,oz+dz,nextYaw,this));
    if(!blocker){
      this.x+=dx;this.z+=dz;this.yaw=nextYaw;rules.onPose?.(this);
      continue;
    }
    this.collided=true;this.contact=blocker;
    // If steering would clip a wall while the old heading was safe, retain heading
    // and translate; otherwise glide along the unblocked component instead of bouncing.
    const legacyX=Math.sin(oldYaw)*distance,legacyZ=Math.cos(oldYaw)*distance;
    const hit=(force)=>applyCollisionImpact(this,blocker,force);
    const contactForce=Number.isFinite(blocker.nx)?
      impactApproach(blocker,Math.sin(middle)*this.speed,Math.cos(middle)*this.speed):null;
    if(blocker.kind==='car'){
      // Do not slide, pivot or coast through another footprint. The last safe
      // substep is retained, and low-speed gas against it cannot repeat damage.
      hit(contactForce??pace);this.speed=0;break;
    }
    if(turn&&can(ox+legacyX,oz+legacyZ,oldYaw)){
      this.x+=legacyX;this.z+=legacyZ;rules.onPose?.(this);
      this.speed*=Math.exp(-2.1*t);
      hit(contactForce??pace*.3);
      if(this.immobilized)break;
      continue;
    }
    if(can(ox,oz,nextYaw))this.yaw=nextYaw;
    dx=Math.sin(this.yaw)*distance;dz=Math.cos(this.yaw)*distance;
    const updateX=()=>{if(dx&&can(this.x+dx,this.z,this.yaw)){this.x+=dx;rules.onPose?.(this);}};
    const updateZ=()=>{if(dz&&can(this.x,this.z+dz,this.yaw)){this.z+=dz;rules.onPose?.(this);}};
    if(Math.abs(dx)>=Math.abs(dz)){updateX();updateZ();}else{updateZ();updateX();}
    // Drag, not a ricochet. Preserve the tangential portion whenever a wall only
    // blocks one axis. A completely blocked pose slows to a crawl, never accelerates
    // into the obstacle or slips through thin obstacles on a long dropped frame.
    const requested=Math.hypot(dx,dz),moved=Math.hypot(this.x-ox,this.z-oz);
    const retained=requested>.00001?Math.min(1,moved/requested):0;
    const normalSpeed=pace*Math.sqrt(Math.max(0,1-retained*retained));
    this.speed=retained<=.015?0:this.speed*Math.exp(-(1-retained)*17*t);
    hit(contactForce??normalSpeed);
    if(this.immobilized)break;
   }
   return this;
  }
 };
 states.set(car,state);
 return car;
}

/** Context prompts accept owned or explicitly available parked cars; never vehicles in traffic. */
export function carInteraction(player,car,{reach=1.35,exitSpeed=.35}={}){
 if(!player||!car||car.traffic||(car.owned===false&&!car.usable))return null;
 if(player.driving)return Math.abs(finite(car.speed))<=exitSpeed?'exit':null;
 const gap=Math.hypot(player.x-car.x,player.z-car.z);
 return !car.immobilized&&gap<=reach&&Math.abs(finite(car.speed))<=exitSpeed?'enter':null;
}

/** One persistent controller for each scene entry during a play session. */
export function createDriveFleet(entries=[],options={}){
 const drives=new Map();
 const keyFor=(entry)=>entry.id??entry.mesh??entry;
 function get(entry){
  if(!entry)return null;
  const key=keyFor(entry);
  if(!drives.has(key)){
   const drive=createDrive(entry,options);
   drive.owned=entry.owned===true;
   drive.traffic=entry.traffic===true;
   drives.set(key,drive);
  }
  return drives.get(key);
 }
 for(const entry of entries)get(entry);
 function nearest(player,{reach=1.35,exitSpeed=.35}={}){
  let result=null,dist=Infinity;
  for(const entry of entries){
   const drive=get(entry);
   if(carInteraction(player,drive,{reach,exitSpeed})!=='enter')continue;
   const gap=Math.hypot(player.x-drive.x,player.z-drive.z);
   if(gap<dist){dist=gap;result={entry,drive,distance:gap};}
  }
  return result;
 }
 return {get,nearest,entries};
}

/** Continuous tangent path around a four-corner loop; lengths are in road metres. */
export function createRoundedRoute(corners,radius){
 const n=corners.length;
 const unit=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return {x:x/l,z:z/l}};
 const turns=corners.map(([x,z],i)=>{
  const incoming=unit(corners[(i+n-1)%n],corners[i]),outgoing=unit(corners[i],corners[(i+1)%n]);
  const enter={x:x-incoming.x*radius,z:z-incoming.z*radius},exit={x:x+outgoing.x*radius,z:z+outgoing.z*radius};
  const center={x:enter.x+outgoing.x*radius,z:enter.z+outgoing.z*radius};
  const sign=Math.sign(incoming.x*outgoing.z-incoming.z*outgoing.x);
  return {enter,exit,center,sign,outgoing};
 });
 const segments=[],starts=[];let length=0;
 for(let i=0;i<n;i++){
  starts.push(length);
  const a=turns[i],b=turns[(i+1)%n],r=Math.hypot(b.enter.x-a.exit.x,b.enter.z-a.exit.z);
  segments.push({start:length,length:r,kind:'line',from:a.exit,vec:a.outgoing});
  length+=r;
  const arc=Math.PI*.5*radius;
  const startAngle=Math.atan2(b.enter.z-b.center.z,b.enter.x-b.center.x);
  segments.push({start:length,length:arc,kind:'arc',turn:b,startAngle});
  length+=arc;
 }
 function point(distance){
  const ds=((distance%length)+length)%length;
  const seg=segments.find(w=>ds<w.start+w.length)??segments.at(-1),d=ds-seg.start;
  if(seg.kind==='line')return {x:seg.from.x+d*seg.vec.x,z:seg.from.z+d*seg.vec.z,yaw:Math.atan2(seg.vec.x,seg.vec.z)};
  const {center,sign}=seg.turn,angle=seg.startAngle+sign*d/radius;
  return {x:center.x+radius*Math.cos(angle),z:center.z+radius*Math.sin(angle),yaw:Math.atan2(-sign*Math.sin(angle),sign*Math.cos(angle))};
 }
 return {length,starts,point};
}
