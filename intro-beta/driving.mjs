const TAU=Math.PI*2;
const EMPTY=Object.freeze({x:0,y:0});
const free=()=>true;
const defaults=Object.freeze({
 maxForward:6.4,maxReverse:2.5,
 forwardAccel:7.8,reverseAccel:5.0,brake:13.6,coast:3.85,
 maxSteerRate:2.85,steerDeadzone:.055,pedalDeadzone:.045,
 maxStep:1/120,maxFrame:.12
});
const sat=(n)=>Math.max(-1,Math.min(1,Number.isFinite(n)?n:0));
const finite=(n,fallback=0)=>Number.isFinite(n)?n:fallback;
const normalized=(yaw)=>((yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;
const approach=(value,target,dv)=>value<target?Math.min(value+dv,target):Math.max(value-dv,target);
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
 * It should test against road bounds and solid entities, excluding the subject car.
 * Check a radius or oriented corners as appropriate. Return true to accept a pose.
 * This module performs short collision substeps: provide the real collision predicate
 * rather than pre-clamping coordinates or mutating the car from inside that predicate.
 */
export function createDrive(spawn={},options={}){
 const rules={...defaults,...options};
 const car={
  x:finite(spawn.x),z:finite(spawn.z),yaw:normalized(finite(spawn.yaw)),speed:0,collided:false,
  get direction(){return Math.abs(this.speed)<.035?0:Math.sign(this.speed)},
  stop(){this.speed=0;this.collided=false;return this;},
  step(dt,input=EMPTY,canMove=free){
   this.collided=false;
   let remaining=Math.min(rules.maxFrame,Math.max(0,finite(dt)));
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
    if(canMove(ox+dx,oz+dz,nextYaw,this)){
      this.x+=dx;this.z+=dz;this.yaw=nextYaw;
      continue;
    }
    this.collided=true;
    // If steering would clip a wall while the old heading was safe, retain heading
    // and translate; otherwise glide along the unblocked component instead of bouncing.
    const legacyX=Math.sin(oldYaw)*distance,legacyZ=Math.cos(oldYaw)*distance;
    if(turn&&canMove(ox+legacyX,oz+legacyZ,oldYaw,this)){
      this.x+=legacyX;this.z+=legacyZ;
      this.speed*=Math.exp(-2.1*t);
      continue;
    }
    if(canMove(ox,oz,nextYaw,this))this.yaw=nextYaw;
    dx=Math.sin(this.yaw)*distance;dz=Math.cos(this.yaw)*distance;
    const updateX=()=>{if(dx&&canMove(this.x+dx,this.z,this.yaw,this))this.x+=dx;};
    const updateZ=()=>{if(dz&&canMove(this.x,this.z+dz,this.yaw,this))this.z+=dz;};
    if(Math.abs(dx)>=Math.abs(dz)){updateX();updateZ();}else{updateZ();updateX();}
    // Drag, not a ricochet. Preserve the tangential portion whenever a wall only
    // blocks one axis. A completely blocked pose slows to a crawl, never accelerates
    // into the obstacle or slips through thin obstacles on a long dropped frame.
    const requested=Math.hypot(dx,dz),moved=Math.hypot(this.x-ox,this.z-oz);
    const retained=requested>.00001?Math.min(1,moved/requested):0;
    this.speed=retained<=.015?0:this.speed*Math.exp(-(1-retained)*17*t);
   }
   return this;
  }
 };
 return car;
}

/** Context prompts should accept only the currently owned player's car. */
export function carInteraction(player,car,{reach=1.35,exitSpeed=.35}={}){
 if(!player||!car||car.owned===false)return null;
 if(player.driving)return Math.abs(finite(car.speed))<=exitSpeed?'exit':null;
 const gap=Math.hypot(player.x-car.x,player.z-car.z);
 return gap<=reach&&Math.abs(finite(car.speed))<=exitSpeed?'enter':null;
}
