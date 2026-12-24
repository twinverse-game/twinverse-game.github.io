import {renderMap,cityPlaces,METRE} from './ludubo-map-scene-r130.mjs';
// Fixed world coordinates match the existing 360×528 flight composition.
const W=360,H=528,TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t)};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const LUDUBO_APPROACH_START=2.27;
export const LUDUBO_APPROACH_END=9.85;
export const LUDUBO_CITY_REVEAL=5.28; // late, once the projected district fills the shot
const TARGET={az:-.43,lat:-.74},SY=.91;
export function orbitPose(elapsed){
 const q=ease(elapsed/4.45),push=Math.max(0,elapsed-2.95),zoom=Math.exp(.71*push);
 const r=(94+q*584)*zoom;
 const baseX=mix(235,209,q),baseY=mix(244,614,q),baseR=94+q*584;
 const rawSpin=elapsed*.15-q*.43,spin=mix(rawSpin,.235,ease((elapsed-3.85)/1.50));
 const u=Math.sin(TARGET.az+spin)*Math.cos(TARGET.lat),v=Math.sin(TARGET.lat)*SY;
 const toward=ease((elapsed-3.20)/2.37);
 const fx=mix(baseX+baseR*u,W*.50,toward),fy=mix(baseY+baseR*v,H*.49,toward);
 return {q,r,x:fx-r*u,y:fy-r*v,sy:SY,spin,fx,fy};
}
export function approachTarget(elapsed){
 const {fx:x,fy:y}=orbitPose(elapsed);return {x,y};
}
let seed=78931;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
const districts=Array.from({length:24},(_,i)=>({az:rand()*1.97-1.10,lat:rand()*2.9-1.5,bright:i%3===0,offset:rand()}));
// More than the glowing terminator: follow a populated belt into the quarter
// so the eye has a stable destination as the horizon leaves the screen.
for(let i=0;i<19;i++)districts.push({az:-.43+(i%5)*.191+rand()*.10,
 lat:-1.04+Math.floor(i/5)*.17+rand()*.10,bright:i%3===0,offset:rand()});
const buildings=districts.flatMap((d,i)=>Array.from({length:i%3===0?78:39},()=>{
 const a=rand()*TAU,r=Math.pow(rand(),1.6)*.18;
 return {az:d.az+Math.cos(a)*r,lat:d.lat+Math.sin(a)*r*.58,
  size:rand(),shade:rand(),elevation:rand()*.45+(d.bright?.64:.1),offset:d.offset};
}));
const convoys=[
 {a:-.68,h:.14,r:1.13,s:.27,q:1.1},{a:1.37,h:-.22,r:1.14,s:-.22,q:.71},
 {a:1.1,h:.29,r:1.2,s:-.20,q:.84},{a:-1.6,h:-.16,r:1.20,s:.35,q:.86},
 {a:2.9,h:.13,r:1.20,s:-.5,q:.65},{a:-.45,h:.38,r:1.11,s:.20,q:.52}
];
function polygon(g,points,fill){
 g.beginPath();for(let i=0;i<points.length;i++){const [x,y]=points[i];if(i)g.lineTo(x,y);else g.moveTo(x,y);}g.closePath();g.fillStyle=fill;g.fill();
}
function halo(g,x,y,r,tint){
 const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,tint);a.addColorStop(1,'#0000');
 g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);
}
// A mid-distance model of the same neighbourhood: dome, climb to the
// citadel, arched span, and clustered roofs. It grows out of the selected
// surface light, then yields to the approved, detailed illustration.
const townBlocks=[
 [-24,5,7,5,5],[-19,0,6,6,11],[-16,9,8,7,9],[-11,3,7,7,14],[-9,-5,6,6,11],
 [-23,-4,6,4,8],[-15,-8,6,4,8],[-4,-11,5,5,16],[-1,-3,8,8,14],[0,9,9,5,10],
 [6,-13,7,6,18],[9,-4,5,8,13],[12,7,7,5,11],[17,0,7,6,8],[21,7,7,4,4],
 [14,-9,4,4,11],[24,0,6,4,7],[20,-6,5,4,7],[-13,14,9,4,8],[4,14,8,5,10],
 [15,14,6,4,8],[-23,13,5,4,6]
];
function texturedWall(g,art,points,key,weight){
 if(!art?.naturalWidth||weight<.025)return;
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.min(...xs),y=Math.min(...ys);
 const w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 if(w<.2||h<.2)return;
 const srcW=Math.min(art.naturalWidth*.16,art.naturalHeight*.21*w/h);
 const srcH=art.naturalHeight*(.19+(key%3)*.035);
 const srcX=art.naturalWidth*(.19+((key*31)%89)/155),srcY=art.naturalHeight*(.25+(key%5)*.069);
 g.save();g.beginPath();points.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();g.clip();
 g.globalAlpha*=weight;g.drawImage(art,srcX,srcY,srcW,srcH,x,y,w,h);g.restore();
}
function paintLocalTown(g,elapsed,street,show,art){
 const grow=ease((elapsed-2.05)/3.12),presence=ease((elapsed-1.70)/1.30)*(1-street);
 if(presence<.003)return;
 const t=approachTarget(elapsed);
 const radius=orbitPose(elapsed).r;
 const m=radius*.00250;
 g.save();g.globalAlpha*=presence*show;g.translate(t.x,t.y);g.scale(m,m);
 halo(g,0,1,39,'#ab3a9d8c');
 g.save();g.scale(1,.60);halo(g,0,16,75,'#602157ca');g.restore();
 // Surrounding blocks exist in the same footprint and become legible at
 // camera scale; no plate or miniature-shaped boundary around the town.
 const fringes=[];
 for(let row=-8;row<8;row++){
  for(let col=-11;col<=11;col++){
   const k=(row+8)*23+col+11,n=((k*73+19)%127)/127;
   const x=col*8+row*3,y=row*6-n*2;
   if(Math.abs(x)<31&&y>-16&&y<24||n<.11)continue;
   const bw=2.2+(k%5)*.8,bh=1.6+n*6.7+(k%12===0?3.5:0);
   fringes.push([x,y,bw,bh,n]);
  }
 }
 fringes.sort((a,b)=>a[1]-b[1]);
 for(const [x,y,w,h,n] of fringes){
  g.globalAlpha=presence*show*mix(.11,.9,grow);
  const wall=[[x,y],[x+w,y],[x+w,y-h],[x,y-h]];
  polygon(g,wall,n>.68?'#49305a':'#372144');
  if(n>.49&&radius>940)texturedWall(g,art,wall,Math.round(n*97),grow*.64);
  polygon(g,[[x+w,y],[x+w+1.4,y-1.2],[x+w+1.4,y-h-1.2],[x+w,y-h]],'#241a32');
  polygon(g,[[x,y-h],[x+1.4,y-h-1.2],[x+w+1.4,y-h-1.2],[x+w,y-h]],n>.74?'#ce7fa2':'#765176');
  if(n>.26){g.fillStyle=n>.88?'#fff5b4':n>.62?'#ec9add':'#b764a6';g.fillRect(x+.8,y-h*.51,.6,1.1);}
 }
 g.globalAlpha=presence*show;
 g.fillStyle='#653659';g.globalAlpha*=.42;
 polygon(g,[[-32,15],[-21,3],[7,-14],[24,-3],[31,9],[21,20],[-14,23]],'#462149');
 g.globalAlpha=presence*show;
 const road=[[-30,16],[-20,18],[-7,12],[5,7],[16,5],[25,0]];
 for(const [color,width] of [['#72245d',3.3],['#e083ad',.82],['#fbe3af',.33]]){
  g.beginPath();road.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=color;g.lineWidth=width;g.stroke();
 }
 const palette=[
  ['#713050','#a85378','#e195a5'],['#4d315e','#865381','#e4ab0c'],['#51385e','#98657e','#71d2db']
 ];
 for(const [i,[x,y,w,d,h]] of [...townBlocks].sort((a,b)=>a[1]-b[1]).entries()){
  const [ink,front,rim]=palette[i%3];
  const wall=[[x,y],[x+w,y],[x+w,y-h],[x,y-h]];
  const wing=[[x+w,y],[x+w+d*.46,y-d*.31],[x+w+d*.46,y-h-d*.31],[x+w,y-h]];
  polygon(g,wall,front);
  polygon(g,wing,ink);
  texturedWall(g,art,wall,i,grow*.88);texturedWall(g,art,wing,i+5,grow*.52);
  polygon(g,[[x,y-h],[x+d*.46,y-h-d*.31],[x+w+d*.46,y-h-d*.31],[x+w,y-h]],rim);
  if(h>12){
   const cap=x+w*.58;
   polygon(g,[[cap-1.6,y-h+.3],[cap,y-h-3.1-h*.09],[cap+1.6,y-h+.3]],'#a76192');
   g.fillStyle='#ffbb96';g.fillRect(cap-.23,y-h-2.7-h*.09,.36,2.1);
  }
  if(h>7){
   g.fillStyle=i%4===0?'#84e8f4':'#ffdba5';
   for(let j=2;j<h;j+=3){g.fillRect(x+1.3,y-j,.85,1.35);g.fillRect(x+w-2.2,y-j,.85,1.35);}
  }else{g.fillStyle='#ffbb69';g.fillRect(x+w*.4,y-2,1.2,1.2);}
 }
 // Copper dome and narrow central lantern share the silhouette of the close view.
 g.beginPath();g.moveTo(-14,-4);g.bezierCurveTo(-14,-14,-2,-15,-2,-4);g.closePath();g.fillStyle='#76415f';g.fill();
 g.strokeStyle='#e49aaf';g.lineWidth=.85;g.stroke();
 g.fillStyle='#ffd38b';g.fillRect(-8.8,-14,1.8,2);g.fillRect(-9.1,-15,.6,1.6);
 polygon(g,[[5,-24],[7.2,-17],[7.2,-10],[2.5,-10],[2.5,-17]],'#a2597b');g.fillRect(4.5,-23,1,.4);
 g.strokeStyle='#b46898';g.lineWidth=1.5;g.beginPath();g.moveTo(-17,15);g.lineTo(17,5);g.stroke();
 for(let j=0;j<5;j++){
  const x=-15+j*6.4,y=16-j*1.9;g.strokeStyle='#ffb87b';g.lineWidth=.55;
  g.beginPath();g.moveTo(x,y+3);g.quadraticCurveTo(x+1,y-2,x+3,y+1.6);g.stroke();
 }
 g.restore();
}
function civilian(g,x,y,angle,size,depth,t){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);
 g.globalAlpha*=depth;halo(g,-3,0,9,'#ffb8ed55');
 polygon(g,[[6,0],[-1,-1.7],[-7,-1.0],[-7,1],[-1,1.7]],'#d5d4fb');
 polygon(g,[[3,0],[-2,-3.3],[-5,-2.8],[-4,0],[-5,2.8],[-2,3.3]],'#a995d6');
 polygon(g,[[5.9,0],[.4,-.9],[-.8,0],[.4,.9]],'#fff9ef');
 const exhaust=4.5+Math.sin(t*35)*1.5;
 polygon(g,[[-5,-.65],[-8-exhaust,0],[-5,.65]],'#f570ea');
 g.restore();
}
// A silhouette along the eaves and spires of the copper arcade in the
// approved illustration. Only the buildings come forward, not a second sky.
const foregroundArcade=[
 [.545,.779],[.608,.755],[.612,.726],[.643,.711],[.655,.676],[.688,.674],
 [.692,.631],[.724,.624],[.729,.604],[.774,.583],[.779,.544],[.822,.532],
 [.830,.508],[.869,.493],[.873,.480],[.917,.477],[.929,.448],[.967,.441],
 [1,.425],[1,1],[.545,1]
];
export function cityCameraAt(elapsed){
 const far=ease((elapsed-LUDUBO_CITY_REVEAL)/2.12);
 const near=clamp((elapsed-5.73)/1.53,0,1),flight=near*near*(1.15-.15*near);
 return {far, flight, opacity:ease(near/.21)*(1-ease((near-.56)/.44))};
}
let approachCanvas=null;
function paintCityDepth(g,city,elapsed,street){
 if(typeof document==='undefined')return;
 if(!approachCanvas){approachCanvas=document.createElement('canvas');approachCanvas.width=W;approachCanvas.height=H;}
 const c=approachCanvas.getContext('2d'),far=ease((elapsed-LUDUBO_CITY_REVEAL)/2.12);
 // The near pass follows the true approved coast to the exact Porto 07 coordinates.
 const scale=mix(.17,.62,far),vx=W/scale,vy=H/scale,port=cityPlaces.port,view={scale,vx,vy,x:port.x-vx*.5+mix(260,0,far),y:port.y-vy*.60+mix(-140,0,far)};
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);renderMap(c,W,H,view,{ambient:false,showAttribution:false});
 g.save();g.globalAlpha=street;g.drawImage(approachCanvas,0,0);g.restore();
}
const orbitalFallback=typeof Image==='function'?new Image():null;if(orbitalFallback)orbitalFallback.src=new URL('./ludubo-orbita-fallback-r130.webp',import.meta.url).href;
const fallbackHQ=typeof Image==='function'?Array.from({length:3},(_,i)=>{const a=new Image();a.src=new URL('./ludubo-orbita-fallback-r130-'+i+'.webp',import.meta.url).href;return a;}):[];
function orbitalStill(g,elapsed){
 if(elapsed>=6.10)return false;
 const k=clamp(Math.round(elapsed*12.5/6.1*6),0,74),n=k%25,im=fallbackHQ[Math.floor(k/25)],hq=im?.complete&&im.naturalWidth;
 const low=clamp(Math.round(elapsed*12.5/6.1*2),0,24),img=hq?im:orbitalFallback,i=hq?n:low;
 if(!img?.complete||!img.naturalWidth)return false;
 const fade=ease(elapsed/.25),town=ease((elapsed-5.22)/.87);
 g.save();g.globalAlpha=fade;g.drawImage(img,i%5*240,Math.floor(i/5)*352,240,352,0,0,W,H);g.restore();if(town>0)paintCityDepth(g,null,elapsed,town);return true;
}
let orbitVideo=null,videoFrame=false,requestedAt=-1,lastElapsed=-1,failed=false,decodedAt=-1;
function prepareOrbitalClip(){
 if(typeof document==='undefined'||failed)return;
 if(!orbitVideo){orbitVideo=document.createElement('video');orbitVideo.src=new URL('./ludubo-orbita-r130.mp4',import.meta.url).href;orbitVideo.muted=true;orbitVideo.defaultMuted=true;orbitVideo.playsInline=true;orbitVideo.preload='auto';orbitVideo.setAttribute('playsinline','');orbitVideo.addEventListener('error',()=>failed=true);orbitVideo.load();if(orbitVideo.requestVideoFrameCallback){const observe=(_,meta)=>{decodedAt=meta.mediaTime;orbitVideo.requestVideoFrameCallback(observe);};orbitVideo.requestVideoFrameCallback(observe);}}
}
if(typeof document!=='undefined')prepareOrbitalClip();
function orbitalFrame(g,elapsed){
 prepareOrbitalClip();if(!orbitVideo||failed)return false;
 const end=6.10;
 if(elapsed>=end){orbitVideo.pause();return false;}
 if(orbitVideo.readyState<2||!orbitVideo.videoWidth)return false;
 const wanted=Math.min(12.45,elapsed*12.5/end);
 const resumed=elapsed<lastElapsed||orbitVideo.paused;
 if(resumed||Math.abs(orbitVideo.currentTime-wanted)>.8&&Math.abs(requestedAt-wanted)>.65){
  try{orbitVideo.currentTime=wanted;requestedAt=wanted;}catch{}
 }
 if(orbitVideo.paused){try{orbitVideo.playbackRate=12.5/end;orbitVideo.play().catch(()=>{failed=true;});}catch{failed=true;}}
 lastElapsed=elapsed;
 if(orbitVideo.seeking||Math.abs(orbitVideo.currentTime-wanted)>.75||(decodedAt>=0&&Math.abs(decodedAt-wanted)>.65))return false;
 const v=orbitVideo,vw=v.videoWidth,vh=v.videoHeight,ratio=W/H;
 const opening=ease(wanted/3.2),sourceW=vh*ratio,sourceX=clamp(vw*.5-sourceW*.5-mix(vw*.105,0,opening),0,vw-sourceW);
 const displayH=Math.min(H,W*vh/sourceW),dy=(H-displayH)*.5;
 const fade=ease(elapsed/.25),town=ease((elapsed-5.22)/.87);
 g.save();g.globalAlpha=fade;g.fillStyle='#100c16';g.fillRect(0,0,W,H);g.drawImage(v,sourceX,0,sourceW,vh,0,dy,W,displayH);g.restore();
 if(town>0)paintCityDepth(g,null,elapsed,town);
 return true;
}
export function approachHasBakedShip(){return videoFrame;}
export function paintLuduboApproach(g,t,{city=null}={}){
 const elapsed=t-LUDUBO_APPROACH_START;videoFrame=false;if(elapsed<0)return;
 if(orbitalFrame(g,elapsed)||orbitalStill(g,elapsed)){videoFrame=true;return;}
 if(elapsed>=6.10){paintCityDepth(g,null,elapsed,1);return;}
 const {q,r,x,y,sy,spin}=orbitPose(elapsed),show=ease(elapsed/.59),street=ease((elapsed-LUDUBO_CITY_REVEAL)/1.50);
 const runIn=ease((elapsed-2.65)/1.86);
 const ax=x-r,ay=y-r*sy;
 // Atmospheric glow and an actual convex limb, not a pan across a flat matte.
 g.save();g.globalAlpha=show*(1-street*.56);
 const rim=g.createRadialGradient(x,y,r*.90,x,y,r*1.12);
 rim.addColorStop(0,'#0000');rim.addColorStop(.43,'#a962f457');rim.addColorStop(.48,'#ecb1ffac');rim.addColorStop(.54,'#ae5fd961');rim.addColorStop(1,'#0000');
 g.save();g.translate(x,y);g.scale(1,sy);g.translate(-x,-y);
 g.fillStyle=rim;g.fillRect(x-r*1.12,y-r*1.12,r*2.24,r*2.24);g.restore();
 const sphere=g.createRadialGradient(x-r*.43,y-r*.55,r*.08,x+r*.23,y+r*.24,r*1.20);
 sphere.addColorStop(0,'#681955');sphere.addColorStop(.30,'#31153f');sphere.addColorStop(.63,'#18112d');sphere.addColorStop(.92,'#0e0a20');sphere.addColorStop(1,'#090819');
 g.beginPath();g.ellipse(x,y,r,r*sy,0,0,TAU);g.fillStyle=sphere;g.fill();g.clip();
 const haze=g.createLinearGradient(0,ay,0,ay+r*.52);
 haze.addColorStop(0,'#f98bff58');haze.addColorStop(1,'#b4278500');
 g.fillStyle=haze;g.fillRect(ax,ay,r*2,r*.55);
 for(const b of buildings){
  const co=Math.cos(b.lat),a=b.az+spin,k=Math.cos(a)*co;if(k<.032)continue;
  const xx=x+r*Math.sin(a)*co,yy=y+r*Math.sin(b.lat)*sy;
  if(xx<-7||xx>W+7||yy<-9||yy>H+10)continue;
  const z=(.46+q*1.42+runIn*.72)*(.55+.55*k),w=clamp(b.size*1.6*z,.38,3.8);
  const hh=w*(.65+b.elevation*(.40+q*2.4));
  g.globalAlpha=show*(.30+.7*k)*(1-street*.94)*(1-.68*ease((elapsed-3.10)/1.85));
  const hot=b.shade>.77;
  g.fillStyle=hot?'#fff7fd':b.shade>.42?'#fa70d6':'#aa63ba';
  g.fillRect(xx,yy-hh,w,hh);
  if(q>.25&&hot&&b.size>.64){
   g.fillStyle='#ff92df82';g.fillRect(xx-1,yy-hh-1,w+2,1.1);
  }
  if(q>.43&&b.elevation>.74&&b.size>.55){
   g.fillStyle='#c13b9740';g.fillRect(xx-w,yy,w*2.8,.7);
  }
 }
 // A compact bright district fixed to the very same point the pilot aims for.
 const target=approachTarget(elapsed);
 g.globalAlpha=show*(1-street*.98)*(1-.90*ease((elapsed-2.10)/1.55));
 const radius=1.5+q*10.6;
 halo(g,target.x,target.y,radius*3.1,'#ffb0f957');
 for(let i=0;i<34;i++){
  const theta=i*2.399963,rr=Math.sqrt((i+.3)/34)*radius;
  const u=target.x+Math.cos(theta)*rr*1.28,v=target.y+Math.sin(theta)*rr*.68;
  const b=.6+q*(i%3===0?2.45:.9);
  g.fillStyle=i%4===0?'#fffaff':i%4===1?'#ffc9ef':'#ed72d4';
  g.fillRect(u,v-b*(1+q),b*.68,b*(1+q));
 }
 g.restore();
 // Orbital traffic projects onto the same rotating globe. Rear ships only
 // show outside its silhouette; near ships get visible drive trails.
 g.save();g.globalAlpha=show*(1-street);
 for(const c of convoys){
  const theta=c.a+elapsed*c.s, ox=x+Math.sin(theta)*r*c.r,
   oy=y+r*(c.h+Math.cos(theta)*.24)*sy;
  const k=Math.cos(theta);if(k<0&&Math.hypot((ox-x)/r,(oy-y)/(r*sy))<1.01)continue;
  if(ox<-26||ox>W+26||oy<-18||oy>H+18)continue;
  const angle=Math.atan2(-Math.sin(theta)*.24*sy*c.s,Math.cos(theta)*c.r*c.s);
  civilian(g,ox,oy,angle,c.q*(.50+q*.69),k<0?.45:1,elapsed);
 }
 g.restore();
 paintLocalTown(g,elapsed,street,show,city);
 if(street>.001)paintCityDepth(g,city,elapsed,street);
}
// One continuous flight sprite: no hidden gap, second spawn, or opacity cut
// between the jump and the approach. At Porto 07 the camera changes shot.
export function luduboShipApproach(t,x,y){
 const elapsed=t-LUDUBO_APPROACH_START;
 const p=ease((elapsed-.50)/7.08),bank=ease((elapsed-.25)/1.14);
 const target=approachTarget(Math.max(0,elapsed));
 // The bright district drifts with the planet while the ship closes on it.
 const tx=mix(x,target.x,p),ty=mix(y,target.y,p);
 return {x:tx,y:ty,scale:mix(1,.27,p),angle:-.56*bank+.32*p,bank:bank*(1-.32*p)};
}
