const len=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const plerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
export function driverReaction(random=Math.random){return random()<.10?'chase':'flee';}
export function localPoint(car,x,z){
 const c=Math.cos(car.yaw),s=Math.sin(car.yaw);
 return {x:car.x+c*x+s*z,z:car.z-s*x+c*z};
}
export function localSide(car,p){return Math.cos(car.yaw)*(p.x-car.x)-Math.sin(car.yaw)*(p.z-car.z);}
export function bestDoorSide(car,p){return localSide(car,p)<0?-1:1;}
export function routeToDoor(car,p,side,canStand,access={}){
 const x=Math.abs(access.x??1.10),z=access.z??.53,near=localPoint(car,x*side,z);
 const other=bestDoorSide(car,p);
 // Route around an end rather than clipping through the car.
 if(other===side&&canStand(near))return [p,near];
 for(const end of [-1.77,1.77]){
  const a=localPoint(car,1.30*other,end),b=localPoint(car,1.30*side,end);
  if([a,b,near].every(canStand))return [p,a,b,near];
 }
 return null;
}
export function pathLength(path){return path.slice(1).reduce((a,p,i)=>a+len(path[i],p),0);}
export function pointOnDoorPath(path,t){
 let d=Math.max(0,Math.min(1,t))*pathLength(path);
 for(let i=1;i<path.length;i++){
  const l=len(path[i-1],path[i]);if(d<=l&&l>0)return plerp(path[i-1],path[i],d/l);d-=l;
 }
 return path[path.length-1];
}
