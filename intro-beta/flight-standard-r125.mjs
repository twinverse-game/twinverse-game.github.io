// Canonical 360-wide flight presentation and regular gem pickup tuning.
const TAU=Math.PI*2;
export const FLIGHT_ATLAS='./evy-ship-art.webp';
export const GEM_LIFETIME=13;
export const GEM_PICKUP_RADIUS=18;
export const GEM_PULL_RADIUS=100;
export const GEM_PULL_SPEED=208;
export const GEM_FALL_SPEED=128;
export function advanceFlightGem(gem,player,dt,{scale=1,motionScale=scale,rangeScale=motionScale,floor=Infinity,extraPull=false}={}){
 const dx=player.x-gem.x,dy=player.y-gem.y,d=Math.hypot(dx,dy);
 if(d<GEM_PICKUP_RADIUS*scale)return true;
 if((d<GEM_PULL_RADIUS*rangeScale||extraPull)&&d>0){
  const v=(d<GEM_PULL_RADIUS*rangeScale?GEM_PULL_SPEED:163)*motionScale*dt/d;
  gem.x+=dx*v;gem.y+=dy*v;
 }else gem.y=Math.min(floor,gem.y+dt*GEM_FALL_SPEED*motionScale);
 return false;
}
function glow(g,x,y,r,color){
 const fade=g.createRadialGradient(x,y,0,x,y,r);
 fade.addColorStop(0,color);fade.addColorStop(1,'#00000000');
 g.fillStyle=fade;g.fillRect(x-r,y-r,2*r,2*r);
}
function poly(g,p,fill,stroke,width=1){
 g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
 g.fillStyle=fill;g.fill();
 if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
}
function ell(g,fill,x,y,rx,ry){
 g.fillStyle=fill;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();
}
function line(g,color,x,y,xx,yy,width){
 g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.lineWidth=width;g.strokeStyle=color;g.stroke();
}
export function paintFlightSky(g,w,h,blue=true){
 const bk=g.createLinearGradient(0,0,0,h);
 bk.addColorStop(0,blue?'#10152c':'#1a0d29');bk.addColorStop(.55,blue?'#0a1023':'#100b20');bk.addColorStop(1,'#050614');
 g.fillStyle=bk;g.fillRect(0,0,w,h);
 glow(g,w*(blue?257:113)/360,h*113/528,138*w/360,blue?'#1d658438':'#9e32703f');
 glow(g,w*(blue?112:298)/360,h*348/528,126*w/360,blue?'#887b7731':'#6435a33d');
}
export function paintFlightStar(g,{x,y,r,s}){
 if(r>.84){
  line(g,s>66?'#94deeb':'#aab3dd',x,y,x,y+3,r*.68);
  if(r>1.35)line(g,'#aeefff',x-2,y+1,x+2,y+1,.55);
 }else{g.fillStyle='#d7e4fa';g.fillRect(x,y,r,r);}
}
export function paintFlightGem(g,x,y,scale=1){
 g.save();g.translate(x,y);g.scale(scale,scale);
 glow(g,0,0,15,'#68eaffaa');
 poly(g,[[0,-7],[5,0],[0,7],[-5,0]],'#83e9e9','#d9ffff',1);
 g.restore();
}
export function paintFlightHull(g,asset){
 if(asset?.complete&&asset.naturalWidth){
  g.imageSmoothingEnabled=true;
  if(asset.naturalWidth>=asset.naturalHeight*2.7&&asset.naturalHeight>=192)g.drawImage(asset,192,0,192,192,-25,-25,50,50);
  else g.drawImage(asset,-22,-24,44,47);
  return;
 }
 poly(g,[[-17,3],[-18,14],[-11,15],[-6,9],[-3,14],[3,14],[6,9],[11,15],[18,14],[17,3],[10,-1],[6,-14],[0,-22],[-6,-14],[-10,-1]],'#57496f','#aaeff7',1.2);
 poly(g,[[-7,-10],[0,-19],[7,-10],[7,6],[-7,6]],'#8883a5','#473463',.8);
 poly(g,[[-3,-10],[0,-15],[3,-10],[3,-3],[-3,-3]],'#bff2f3','#686392',.8);
 poly(g,[[-17,4],[-8,0],[-8,8],[-14,11]],'#c959ad');
 poly(g,[[17,4],[8,0],[8,8],[14,11]],'#c959ad');
 ell(g,'#e8beed',-13,6,1.8,1.2);ell(g,'#e8beed',13,6,1.8,1.2);
}
export function flightThrustUnderlay(g,time,boost=0){
 const flame=4+Math.sin(time*42)*3+boost;
 glow(g,0,12,29+flame,'#bb52fa5f');
 return flame;
}
export function flightThrustFlame(g,flame){
 poly(g,[[-5,12],[5,12],[1,17+flame],[-1,17+flame]],'#bf5df5','#f2a2ff',.6);
 ell(g,'#fcf2f7',0,16,1.8,4.5+flame*.36);
}
