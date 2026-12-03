const TAU=Math.PI*2;
const EMPTY=Object.freeze({x:0,y:0});
const free=()=>true;
const defaults=Object.freeze({
 maxForward:6.4,maxReverse:2.5,
 forwardAccel:7.8,reverseAccel:5.0,brake:13.6,coast:3.85,
 maxSteerRate:2.85,steerDeadzone:.055,pedalDeadzone:.045,
 maxStep:1/120,maxFrame:.12,
 minDamageSpeed:1.55,impactCooldown:.32
});
const sat=(n)=>Math.max(-1,Math.min(1,Number.isFinite(n)?n:0));
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
const normalized=(yaw)=>((yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;
const approach=(value,target,dv)=>value<target?Math.min(value+dv,target):Math.max(value-dv,target);
const states=new WeakMap();
const response=(answer)=>answer===true||answer?.blocked===false?null:
 answer&&typeof answer==='object'?{...answer,kind:['car','wall','object'].includes(answer.kind)?answer.kind:'wall'}:{kind:'wall'};
const weight={wall:1.05,object:.80,car:1.12};
function recordImpact(car,kind,force,id,threshold,now,cooldown){
 const state=states.get(car);
 if(!state||state.hp<=0||force<threshold||now-state.lastAt<cooldown)return false;
 const damage=Math.min(62,Math.round((force-.97)**1.39*3.9*(weight[kind]??1)));
 if(damage<1)return false;
 state.hp=Math.max(0,state.hp-damage);
 state.lastAt=now;
 state.last=Object.freeze({serial:++state.serial,kind,force,id:id??null});
 if(!state.hp)car.speed=0;
 return true;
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
 * Check a radius or oriented corners as appropriate.
 * This module performs short collision substeps: provide the real collision predicate
 * rather than pre-clamping coordinates or mutating the car from inside that predicate.
 */
export function createDrive(spawn={},options={}){
 const rules={...defaults,...options};
 rules.maxStep=Math.max(1/300,Math.min(1/60,finite(rules.maxStep,defaults.maxStep)));
 rules.maxFrame=Math.max(rules.maxStep,Math.min(.25,finite(rules.maxFrame,defaults.maxFrame)));
 const state={hp:100,age:0,lastAt:-Infinity,last:null,serial:0};
 const car={
  owned:spawn.owned,usable:spawn.usable===true,
  get damageStage(){return state.hp<=0?3:state.hp<=40?2:state.hp<76?1:0;},
  get smoke(){return state.hp<=40;},
  get immobilized(){return state.hp<=0;},
  get lastImpact(){return state.last;},
  // Optionally apply an impact from an independently driven traffic actor.
  takeImpact(force,kind='car',id=null){return recordImpact(this,kind,Math.max(0,finite(force)),id,rules.minDamageSpeed,state.age,rules.impactCooldown);},
  x:finite(spawn.x),z:finite(spawn.z),yaw:normalized(finite(spawn.yaw)),speed:0,collided:false,
  get direction(){return Math.abs(this.speed)<.035?0:Math.sign(this.speed)},
  stop(){this.speed=0;this.collided=false;return this;},
  step(dt,input=EMPTY,canMove=free){
   this.collided=false;
   let remaining=Math.min(rules.maxFrame,Math.max(0,finite(dt)));
   state.age+=remaining;
   if(this.immobilized){this.speed=0;return this;}
   const can=(x,z,yaw)=>!response(canMove(x,z,yaw,this));
   const pedal=dead(input?.y,rules.pedalDeadzone),steering=dead(input?.x,rules.steerDeadzone);
   while(remaining>1e-8){
    const t=Math.min(remaining,rules.maxStep);
    remaining-=t;
    const oldSpeed=this.speed;
    const desired=pedal>=0?rules.maxForward*pedal:rules.maxReverse*pedal;
    const opposite=pedal!==0&&oldSpeed*pedal<0;
    const slowing=pedal!==0&&Math.abs(desired)<Math.abs(oldSpeed);
    const acceleration=opposite?rules.brake:pedal===0?rules.coast:slowing?rules.brake*.72:pedal>0?rules.forwardAccel:rules.reverseAccel;
    // Brake to exactly zero before applying reverse torque on subsequent substeps.
    this.speed=approach(oldSpeed,opposite?0:desired,acceleration*t);
    if(Math.abs(this.speed)<.0001)this.speed=0;
    const pace=Math.abs(this.speed);
    if(pace<.0001)continue;
    // Direction follows velocity. No spinning at rest, nimble at city speeds.
    const authority=Math.min(1,pace/.92)*(1-.31*Math.min(1,pace/rules.maxForward));
    const turn=steering*Math.sign(this.speed)*rules.maxSteerRate*authority*t;
    const oldYaw=this.yaw, nextYaw=normalized(oldYaw+turn);
    const middle=normalized(oldYaw+turn*.5);
    const distance=(oldSpeed+this.speed)*.5*t;
    let dx=Math.sin(middle)*distance,dz=Math.cos(middle)*distance;
    const ox=this.x,oz=this.z;
    const blocker=response(canMove(ox+dx,oz+dz,nextYaw,this));
    if(!blocker){
      this.x+=dx;this.z+=dz;this.yaw=nextYaw;
      continue;
    }
    this.collided=true;
    // If steering would clip a wall while the old heading was safe, retain heading
    // and translate; otherwise glide along the unblocked component instead of bouncing.
    const legacyX=Math.sin(oldYaw)*distance,legacyZ=Math.cos(oldYaw)*distance;
    const hit=(force)=>{
     if(!recordImpact(this,blocker.kind,force,blocker.id,rules.minDamageSpeed,state.age,rules.impactCooldown))return;
     if(blocker.kind==='car'&&blocker.vehicle!==this){
      const other=blocker.vehicle,v=states.get(other);
      // The striker already debounced this event. The parked car may have no
      // active simulation clock, and must still retain every separate blow.
      if(v)recordImpact(other,'car',force*.8,spawn.id,rules.minDamageSpeed,v.age,0);
     }
    };
    if(turn&&can(ox+legacyX,oz+legacyZ,oldYaw)){
      this.x+=legacyX;this.z+=legacyZ;
      this.speed*=Math.exp(-2.1*t);
      hit(pace*.3);
      if(this.immobilized)break;
      continue;
    }
    if(can(ox,oz,nextYaw))this.yaw=nextYaw;
    dx=Math.sin(this.yaw)*distance;dz=Math.cos(this.yaw)*distance;
    const updateX=()=>{if(dx&&can(this.x+dx,this.z,this.yaw))this.x+=dx;};
    const updateZ=()=>{if(dz&&can(this.x,this.z+dz,this.yaw))this.z+=dz;};
    if(Math.abs(dx)>=Math.abs(dz)){updateX();updateZ();}else{updateZ();updateX();}
    // Drag, not a ricochet. Preserve the tangential portion whenever a wall only
    // blocks one axis. A completely blocked pose slows to a crawl, never accelerates
    // into the obstacle or slips through thin obstacles on a long dropped frame.
    const requested=Math.hypot(dx,dz),moved=Math.hypot(this.x-ox,this.z-oz);
    const retained=requested>.00001?Math.min(1,moved/requested):0;
    const normalSpeed=pace*Math.sqrt(Math.max(0,1-retained*retained));
    this.speed=retained<=.015?0:this.speed*Math.exp(-(1-retained)*17*t);
    hit(normalSpeed);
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
