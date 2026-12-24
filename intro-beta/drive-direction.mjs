const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const stopForExit=.075;
// The city camera is north-up: screen right is world +X, screen up is +Z.
// Convert desired travel direction into wheel steering + pedal, never teleport or rotate the car.
export function directionalDrive({x=0,y=0,brake=false}={},yaw=0,speed=0){
 const strength=Math.min(1,Math.hypot(x,y));
 if(brake)return {x:0,y:0,brake:true};
 if(strength<.10)return {x:0,y:0,brake:true,autoCoast:true};
 const want=Math.atan2(x,y),err=Math.atan2(Math.sin(want-yaw),Math.cos(want-yaw));
 const reverse=Math.abs(err)>(speed<-.075?1.95:2.48);
 const angle=reverse?err-Math.sign(err)*Math.PI:err;
 const turnout=clamp(angle/.58,-1,1);
 const bend=clamp(Math.abs(angle)/1.4,0,1);
 const throttle=clamp((strength-.10)/.90,0,1);
 // Radial thumb distance is a continuous throttle, with finer low-speed control.
 const pace=(.10+.90*Math.pow(throttle,1.25))*(reverse?.80:1-.62*bend);
 return {x:reverse?-turnout:turnout,y:reverse?-pace:pace,brake:false};
}
