// Fixed world coordinates match the existing 360×528 flight composition.
const W=360,H=528,TAU=Math.PI*2;
const mix=(a,b,t)=>a+(b-a)*t;
const ease=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t)};
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const LUDUBO_APPROACH_START=2.27;
export const LUDUBO_APPROACH_END=7.8;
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
export function paintLuduboApproach(g,t,{city=null,ship=null}={}){
 const elapsed=t-LUDUBO_APPROACH_START;if(elapsed<0)return;
 const q=ease(elapsed/4.15),show=ease(elapsed/.59),street=ease((elapsed-3.20)/1.92);
 const r=94+q*584,x=mix(235,209,q),y=mix(244,614,q),sy=.91;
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
 const spin=elapsed*.15-q*.43;
 for(const b of buildings){
  const co=Math.cos(b.lat),a=b.az+spin,k=Math.cos(a)*co;if(k<.032)continue;
  const xx=x+r*Math.sin(a)*co,yy=y+r*Math.sin(b.lat)*sy;
  if(xx<-7||xx>W+7||yy<-9||yy>H+10)continue;
  const z=(.46+q*1.42)*(.55+.55*k),w=clamp(b.size*1.6*z,.38,2.6);
  const hh=w*(.65+b.elevation*(.40+q*2.4));
  g.globalAlpha=show*(.30+.7*k)*(1-street*.94);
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
 if(city?.naturalWidth&&street>.001){
  // The actual Lùdubo matte supplies the same visual language as the R94
  // destination. Start a district away and drift towards its port lights.
  const scale=Math.max(W/city.naturalWidth,H/city.naturalHeight)*mix(.92,1.28,street),
   cw=city.naturalWidth*scale,ch=city.naturalHeight*scale;
  g.save();g.globalAlpha=street;g.imageSmoothingEnabled=true;
  g.drawImage(city,mix(-(cw-W)*.30,-(cw-W)*.61,street),mix(26,-Math.max(0,ch-H)*.77,street),cw,ch);
  const f=g.createLinearGradient(0,0,0,H);
  f.addColorStop(0,'#20153515');f.addColorStop(.70,'#17102a00');f.addColorStop(1,'#150c40ab');
  g.fillStyle=f;g.fillRect(0,0,W,H);g.restore();
 }
 if(elapsed>1.17){
  const pass=ease((elapsed-1.17)/3.52),fade=ease((elapsed-4.18)/.72);
  const xx=mix(135,242,pass)+Math.sin(pass*Math.PI)*24,yy=mix(H+28,192,pass),sc=mix(1.20,.31,pass);
  g.save();g.translate(xx,yy);g.rotate(.15+Math.sin(pass*Math.PI)*.34);g.scale(sc,sc);g.globalAlpha=1-fade;
  halo(g,0,20,37,'#e949eb85');
  if(ship?.naturalWidth>=ship?.naturalHeight*2.7&&ship.naturalHeight>=192)
   g.drawImage(ship,192,0,192,192,-28,-28,56,56);
  else if(ship?.naturalWidth)g.drawImage(ship,-24,-26,48,52);
  else polygon(g,[[0,-20],[7,-9],[17,10],[11,14],[0,9],[-11,14],[-17,10],[-7,-9]],'#c0b4e1');
  polygon(g,[[-4,10],[4,10],[1,28+Math.sin(elapsed*42)*4]],'#ecadff');g.restore();
 }
}
