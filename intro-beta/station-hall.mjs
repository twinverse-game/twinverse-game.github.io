import {EVY_THRESHOLD} from '../demo-6/assets/lair-threshold-r117.js';
import {DEMO6_ACTOR_SCALE as rig} from './demo6-actor-scale.mjs';
import {INDOOR_EXPLORE as lens,INDOOR_WALK_SPEED} from './indoor-explore.mjs';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const bend=x=>.0037*(Math.max(0,3-x))**2;
const X0=-22.8,X1=6.9,H=2.15;
export const EVY_HURRY='Ehi, cosa stai facendo? Muoviti!';
const XORG=[
 ['Sconosciuto 1','Sai, ho comprato quella pistola laser Xorg, ma non funziona come dovrebbe.'],
 ['Sconosciuto 2','Sì, quelli ti fregano sempre.']
];
const xorgDurations=[3.75,2.1];
const door=(x,s)=>({x,z:bend(x)+s*H,s});
const home=door(4.65,-1), harbor=door(-19.1,1);
const residents=[
 {kind:'ptero',x:.3,z:bend(.3)-1.12,h:1.30,r:.48},
 {kind:'cat',x:-5.85,z:bend(-5.85)-1.38,h:1.71,r:.40},
 {kind:'slime',x:-7.02,z:bend(-7.02)-1.40,h:1.60,r:.42}
];
const actor=(kind,x,z)=>({kind,x,z,vx:0,vz:0,moving:false,walk:0,face:2});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const fit=(x,z)=>clamp(z,bend(x)-H+.36,bend(x)+H-.37);
function move(a,dx,dz,dt,collide=true){
 const nx=clamp(a.x+dx,X0+.43,X1-.43),nz=fit(nx,a.z+dz);
 const can=(x,z)=>!collide||residents.every(n=>Math.hypot(n.x-x,n.z-z)>n.r+.20);
 const x=can(nx,a.z)?nx:a.x,z=can(x,nz)?fit(x,nz):fit(x,a.z);
 pose(a,x,z,dt);
}
function pose(a,x,z,dt){
 const dx=x-a.x,dz=z-a.z;
 a.vx=dx/Math.max(.0001,dt);a.vz=dz/Math.max(.0001,dt);
 const d=Math.hypot(dx,dz);a.moving=d>.0004;
 if(a.moving){a.face=(Math.round(Math.atan2(dx,dz)/(Math.PI/4))+8)%8;a.walk+=d/INDOOR_WALK_SPEED;}
 a.x=x;a.z=z;
}
const point=(x,z)=>({x,z});
const path=[
 point(2.2,bend(2.2)+.32),point(-2.3,bend(-2.3)+.45),point(-9,bend(-9)+.42),
 point(-16,bend(-16)+.34),point(harbor.x-.5,bend(harbor.x-.5)+.22),
 point(harbor.x-.60,harbor.z-.97)
];
export function createStationHall(reverse=false,{reduced=false,onDialogue=()=>{}}={}){
 const entry=reverse?harbor:home,goal=reverse?home:harbor;
 const p=actor('ignazio',entry.x+2.06,entry.z+entry.s*.32);
 const e=actor('evy',entry.x+1.86,entry.z+entry.s*.36);
 const route=reverse?[...path.slice(0,5).reverse(),point(home.x-.65,bend(home.x)-.30),point(home.x-.64,home.z+.93)]:path;
 const toward=reverse?1:-1;let age=0,t=0,stage='hall-entry',i=0,doorOpen=0,ready=false,near=0,finished=false,encouraged=false,atDoor=false,hurryUntil=0;
 let evyDoorAt=null,evyHomeAt=null,evyDoorFrom=null;
 let heardXorg=false,xorgLine=-1,xorgAt=0,xorgUntil=0;
 const cam={x:entry.x-.55,z:bend(entry.x)*.84+.16};
 function guideHome(dt){
  if(evyHomeAt!==null)return;
  if(evyDoorAt!==null){
   const q=ease((t-evyDoorAt-.19)/.86);
   pose(e,lerp(evyDoorFrom.x,goal.x+.13,q),lerp(evyDoorFrom.z,goal.z-.88,q),dt);
   if(q>=1){evyHomeAt=t;e.moving=false;}
   return;
  }
  const target=route[i],d=dist(e,target);
  if(d<.09){
   if(i<route.length-1)i++;
   else{evyDoorAt=t;evyDoorFrom={x:e.x,z:e.z};}
   return;
  }
  const q=Math.min(1,3.04*dt/d);
  move(e,(target.x-e.x)*q,(target.z-e.z)*q,dt,false);
 }
 function tick(dt,input){
  if(finished||dt<=0)return;
  t+=dt;age+=dt;
  if(stage==='hall-entry'){
   const midZ=bend(entry.x)+(reverse ? .43 : .06);
   for(const [a,delay,adj] of [[e,0,-.24],[p,.41,.25]]){
    const slip=ease((age-delay)/.61),step=ease((age-delay-.24)/.78),turn=ease((age-delay-.83)/.61);
    const x=entry.x+lerp(a===e?1.86:2.06,adj,slip)+toward*(a===e?1.95:.98)*turn;
    const z=lerp(entry.z+entry.s*(a===e?.36:.32),midZ+(a===e?.13:-.09),step);
    pose(a,x,z,dt);
   }
   if(age>1.94){stage='hall';age=0;}
  }else if(stage==='hall'){
   const dx=input.x||0,dz=input.y||0,len=Math.max(1,Math.hypot(dx,dz)),speed=INDOOR_WALK_SPEED*dt/len;
   move(p,dx*speed,dz*speed,dt);
   if(reverse)guideHome(dt);else{
   const gap=dist(e,p), catching=reverse?p.x<e.x-.22:p.x>e.x+.22;
   // Guide on a separate route; wait when Ignazio stops, walk back to
   // reunite if he retraces his steps. Never copy his directional input.
   const rejoin=catching&&gap>4.0, target=rejoin?p:route[i],d=dist(e,target);
   let rate=rejoin?3.03:gap>3.0&&catching?0:gap<1.6?3.16:2.55;
   if(!rejoin&&d<.09&&i<route.length-1)i++;
   if(d<.06)rate=0;
   const step=Math.min(d,rate*dt),k=d>0?step/d:0;
   move(e,(target.x-e.x)*k,(target.z-e.z)*k,dt,false);
   if(!e.moving&&gap>.85){
    const pivot=age>.20?(Math.round(Math.atan2(p.x-e.x,p.z-e.z)/(Math.PI/4))+8)%8:e.face;
    if(gap>2.65||i===route.length-1)e.face=pivot;
   }
   }
   const dGoal=Math.hypot(p.x-goal.x,(p.z-goal.z)*.88);
   near=1-clamp((dGoal-.60)/2.20,0,1);
   const passing=dGoal<1.52;
   if(passing){atDoor=true;hurryUntil=0;xorgLine=-1;}
   const withinEarshot=Math.abs(p.x+6.435)<1.42&&Math.min(...residents.slice(1).map(n=>dist(p,n)))<2.36;
   if(!reverse&&!heardXorg&&!atDoor&&withinEarshot&&t>=hurryUntil){
    heardXorg=true;xorgLine=0;xorgAt=t;xorgUntil=t+xorgDurations[0];
    onDialogue(...XORG[0]);
   }else if(xorgLine>=0&&t>=xorgUntil){
    if(xorgLine===0){xorgLine=1;xorgAt=t;xorgUntil=t+xorgDurations[1];onDialogue(...XORG[1]);}
    else xorgLine=-1;
   }
   if(!reverse&&!atDoor&&!encouraged&&age>=30&&xorgLine<0){
    encouraged=true;hurryUntil=t+3.6;
    onDialogue('Evy',EVY_HURRY);
   }
   doorOpen=clamp(doorOpen+dt*((passing||reverse&&evyDoorAt!==null)?1.85:-1.6),0,1);
   ready=passing&&doorOpen>=.92;
   if(input.aPressed&&ready){stage='hall-cross';age=0;ready=false;p.from={x:p.x,z:p.z};e.from={x:e.x,z:e.z};}
  }else{
   if(reverse)guideHome(dt);
   for(const [a,delay,sign] of (reverse?[[p,.02,-1]]:[[e,0,1],[p,.34,-1]])){
    const local=age-delay,alignment=ease(local/.40),step=ease((local-.25)/.86),turn=ease((local-.91)/.57);
    const x=lerp(a.from.x,goal.x+sign*.29,alignment)+2.05*turn;
    const z=lerp(a.from.z,goal.z+goal.s*.86,step)+goal.s*.10*turn;
    pose(a,x,z,dt);
   }
   if(age>(reverse?1.54:1.85))finished=true;
  }
  const framing=stage==='hall-entry'?entry.x-.57:stage==='hall-cross'?goal.x:p.x;
  const wantX=clamp(framing,X0+2.55,X1-2.67),
        wantZ=bend(framing)*.94+(stage==='hall'?p.z*.06:0)+.06;
  const smooth=reduced?1:1-Math.exp(-7.2*dt);
  cam.x=lerp(cam.x,wantX,smooth);cam.z=lerp(cam.z,wantZ,smooth);
 }
 function draw(g,w,h,paint,paintNpc){
  const pitch=Math.atan2(lens.height-lens.targetY,lens.setback),sn=Math.sin(pitch),cs=Math.cos(pitch);
  const focal=h/(2*Math.tan(lens.fov*.5));
  const project=(x,y,z)=>{
   const zz=z-cam.z+lens.setback,yy=y-lens.height,d=zz*cs-yy*sn;
   return [w/2+(x-cam.x)*focal/d,h*.5-(yy*cs+zz*sn)*focal/d,d];
  };
  const arc=(x,y,d)=>project(x,y,bend(x)+d);
  function polygon(color,points,edge=null,lw=1){
   g.beginPath();g.moveTo(points[0][0],points[0][1]);for(const pt of points.slice(1))g.lineTo(pt[0],pt[1]);g.closePath();
   if(color){g.fillStyle=color;g.fill();}if(edge){g.strokeStyle=edge;g.lineWidth=lw;g.stroke();}
  }
  function face(color,a,b,lo,hi,d,edge=null){polygon(color,[arc(a,lo,d),arc(b,lo,d),arc(b,hi,d),arc(a,hi,d)],edge);}
  function floor(color,a,b,d1,d2,edge=null,y=0){polygon(color,[arc(a,y,d1),arc(b,y,d1),arc(b,y,d2),arc(a,y,d2)],edge);}
  function label(msg,x,y,z,size,color='#bde8ed'){
   const p=project(x,y,z);g.fillStyle=color;g.font='bold '+size+'px ui-monospace,monospace';g.textAlign='center';g.textBaseline='middle';g.fillText(msg,p[0],p[1]);
  }
  function bulkhead(d,f,tag,nearWall=false,trimOnly=false){
   const {x,z}=d, L=x-1.10,R=x+1.10;
   if(trimOnly){
    for(const edge of [L-.075,R+.075])face('#4c4866',edge-.045,edge+.045,0,2.88,-H-.015,'#242035');
    face('#514c6d',L-.17,R+.17,2.80,2.95,-H-.015,'#1b192a');
    return;
   }
   const wall=d.s*H,offset=nearWall ? .01 : -.025;
   if(!nearWall)face('#151122',L-.17,R+.17,0,2.99,wall+offset,'#716783');
   for(const jamb of [L-.09,R+.09])face('#4c4866',jamb-.075,jamb+.075,0,2.89,wall+offset,'#252137');
   if(!nearWall)face('#0b1425',L,R,.02,2.81,wall+offset*2);
   if(f>.015&&!nearWall){
    floor('#24283f',L,R,wall,wall+d.s*.50,null,.018);
    face('#31465e',L+.05,R-.05,.08,2.74,wall+offset*3);
    const van=nearWall?x+.88:x-.83;
    face('#152234',van-.40,van+.40,.04,2.72,wall+offset*4);
    face('#6abccb',van-.022,van+.022,.10,2.60,wall+offset*5);
    floor('#46516a',L,R,wall-.15,wall+.15,null,.022);
   }
   g.save();
   const q=[arc(L,0,wall+offset*5),arc(R,0,wall+offset*5),arc(R,2.81,wall+offset*5),arc(L,2.81,wall+offset*5)];
   polygon(null,q);g.clip();
   // Art and travel of the Demo 6 airlock: graphite panel, diagonal safety
   // band, status LED and a single leaf sliding into the side pocket.
   const s=ease(f)*2.17, a=L+s,b=R+s;
   face('#343f55',a,b,0,2.81,wall+offset*6);
   face('#1e293b',a+.12,b-.12,.13,2.67,wall+offset*7,'#64748b');
   face('#d8b547',a+.13,b-.13,1.26,1.48,wall+offset*8);
   for(let j=0;j<7;j++){
    const u=a+.15+j*.30,v=wall+offset*9;
    polygon('#172134',[arc(u,1.26,v),arc(u+.12,1.26,v),arc(u+.23,1.48,v),arc(u+.11,1.48,v)]);
   }
   face(f>.2?'#7fe997':'#ed6573',x+s-.37,x+s+.37,.84,.91,wall+offset*10);
   g.restore();
   face('#595978',L-.16,R+.16,2.82,2.95,wall+offset*10);
   // Low residential cutaway avoids blocking the camera on the near side.
   if(tag){
    face('#171929',x-1.16,x+1.16,3.0,3.40,wall+offset*5,'#678f9b');
    label(tag,x,3.20,z+offset*8,Math.min(13,w*.036));
   }
  }
  function windowAt(x,index){
   const y=2.20,z=bend(x)+H-.065;
   const shape=(rx,ry)=>Array.from({length:28},(_,k)=>{
    const a=k*Math.PI/14;return project(x+rx*Math.cos(a),y+ry*Math.sin(a),z);
   });
   polygon('#35344e',shape(1.48,.99),'#877493',1.8);
   polygon('#091327',shape(1.27,.81),'#514a69',2);
   g.save();polygon(null,shape(1.22,.75));g.clip();
   const t0=reduced?0:t;
   for(let k=0;k<16;k++){
    const a=Math.sin(k*447.24+index)*.5+.5,b=Math.sin(k*58.381)*.5+.5;
    const px=x-1.35+((a+t0*(.008+k%4*.004))%1)*2.75, py=y-.69+b*1.41;
    const v=project(px,py,z);g.fillStyle=k%3===0?'#aaa2bc':'#666a95';g.fillRect(v[0],v[1],k%3===0?2:1,1);
   }
   if(index===1||index===4){
    const [u,v]=project(x+.56,y+.28,z);g.shadowColor='#416fff';g.shadowBlur=9;
    g.fillStyle='#b8e4ff';g.fillRect(u-4,v,9,1);g.fillRect(u,v-4,1,9);g.shadowBlur=0;
   }
   for(let k=0;k<3;k++){
    const px=x-1.36+((k*.475+index*.17+t0*(.014+k*.012))%1)*2.72,py=y-.5+k*.37;
    polygon('#79748d',[project(px-.09,py,z),project(px+.03,py+.07,z),project(px+.13,py-.028,z),project(px+.04,py-.065,z)],'#322e4b',.7);
   }
   g.restore();
  }
  const grad=g.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#1f162d');grad.addColorStop(.58,'#292139');grad.addColorStop(1,'#0e111f');g.fillStyle=grad;g.fillRect(0,0,w,h);
  // One projected coordinate system for all geometry, rings, feet and shadows.
  const dx=2.42;
  for(let n=0;n<13;n++){
   const a=X0+n*dx,b=Math.min(X1,a+dx);if(b<=a)continue;
   if(b<cam.x-11||a>cam.x+11)continue;
   face(n%2?'#383149':'#342d46',a,b,0,3.95,H,'#242236');
   face(n%2?'#443650':'#3e314b',a+.09,b-.10,1.00,3.52,H-.026,'#2a2439');
   face('#252538',a+.03,b-.04,.04,.58,H-.04,'#50455e');
   face('#242539',a+.03,b-.04,3.46,3.69,H-.065,'#54405f');
   face(n%3===0?'#d975a5':'#58aeb3',a+.17,b-.15,3.56,3.60,H-.09);
   face('#574862',a+.02,a+.11,.17,3.85,H-.12,'#27263c');
   floor(n%2?'#343346':'#303144',a,b,-H,H,'#22283b');
   floor('#606075',a+.05,b-.06,H-.30,H-.21,null,.016);
   floor('#56526a',a+.05,b-.06,-H+.15,-H+.28,null,.015);
   floor('#2b2838',a+.21,a+1.12,-H+.42,-H+.78,'#59465c',.015);
   for(let j=0;j<4;j++)floor('#6b526a',a+.27+j*.19,a+.32+j*.19,-H+.47,-H+.72,null,.023);
   if(n%2===0)floor('#776474',a+.34,a+.60,H-.59,H-.53,null,.027);
   const rib=a+.055;
   polygon('#49445a',[arc(rib,3.83,H-.12),arc(rib+.13,3.83,H-.12),arc(rib+.13,4.44,-.15),arc(rib,4.44,-.15)],'#27233a');
   polygon('#292338',[arc(a,3.79,H-.055),arc(b,3.79,H-.055),arc(b,4.24,H-.99),arc(a,4.24,H-.99)],'#3f3652');
   polygon(n%3===0?'#ab6292':'#569ca6',[arc(a+.25,3.87,H-.31),arc(b-.25,3.87,H-.31),arc(b-.34,3.94,H-.45),arc(a+.34,3.94,H-.45)],'#4c4061');
   face('#272738',a+.16,b-.15,.67,.91,H-.07,'#4e435a');
   if(n%2===1)for(let k=0;k<5;k++)face('#51465e',a+.30+k*.22,a+.39+k*.22,.71,.85,H-.085);
   for(const off of [.16,2.24])face('#98819e',a+off,a+off+.048,3.25,3.29,H-.09);
   if(n%3===2){
    face('#161b30',a+.27,b-.35,2.84,3.19,H-.105,'#735872');
    for(let k=0;k<5;k++)face(k===2?'#e782aa':'#5ec6cd',a+.39+k*.14,a+.43+k*.14,2.94,3.07,H-.12);
   }
   floor('#292636',a,b,-H-.29,-H+.06,'#5d4c61',-.08);
   for(let j=0;j<4;j++){
    const bx=a+.36+(j*.377+n*.612)%1.9,z=bend(bx)-.8+((j*37+n*57)%19)*.12;
    polygon(null,[[bx,0,z],[bx+.11,0,z+.02],[bx+.16,0,z+.10]].map(q=>project(...q)),'#7f6d824d',.8);
   }
  }
  if(X1-cam.x<11){
   EVY_THRESHOLD.surfaces.forEach(([id,c,u0,u1,y0,y1],i)=>{
    const x=X1-i*.003;
    polygon(c,[arc(x,y0,u0),arc(x,y0,u1),arc(x,y1,u1),arc(x,y1,u0)],i===0?'#242236':null);
   });
  }
  // Opposite side of the ring: the only outer door, between real portholes.
  const xs=[-21.99,-16.13,-12.16,-8.25,-4.46,-.57,3.29];
  for(let j=0;j<xs.length;j++)if(Math.abs(xs[j]-cam.x)<9.5)windowAt(xs[j],j);
  const entryOpen=stage==='hall-entry'?1-ease((age-1.54)/.38):0;
  const opening=stage==='hall-cross'?1:doorOpen;
  bulkhead(harbor,reverse?entryOpen:opening,'SPACE HARBOR');
  for(const x of [1.50,-2.91,-9.60,-13.80,-19.05]){
   if(Math.abs(x-cam.x)>8.3)continue;
   const a=x-1.02,b=x+1.02;
   // Residential wall is cut away at floor height. The sill and side guides
   // remain on the inner edge; no foreground solid masks the avatars.
   floor('#494254',a,b,-H-.78,-H+.02,'#796580',.02);
   floor('#8a647d',a+.10,b-.10,-H-.01,-H+.06,null,.026);
   // The foreground wall is a cutaway. Closed doors remain readable in
   // perspective, but their upper part fades so characters are not obscured.
   g.save();g.globalAlpha=.35;
   const h1=1.38,d=-H-.018;
   face('#3a4056',a,b,0,h1,d,'#68546e');
   face('#222536',a+.12,b-.12,.10,h1-.10,d-.022,'#625372');
   face('#8b7448',a+.14,b-.14,.73,.83,d-.04);
   face('#a85768',x-.28,x+.28,.42,.46,d-.045);
   g.restore();
   for(const k of [a,b])face('#473c54',k-.09,k+.09,.02,.37,-H-.05,'#705775');
  }
  if(Math.abs(home.x-cam.x)<7.5){
   floor('#292938',home.x-1.10,home.x+1.10,-H-1.15,-H,null,.013);
   bulkhead(home,reverse?opening:entryOpen,'',true);
  }
  if(stage==='hall'&&near>.015){
   const [u,v]=project(goal.x,.04,goal.z-goal.s*.53),
      [r]=project(goal.x+lerp(.30,1.08,near),.04,goal.z-goal.s*.53),
      [,b]=project(goal.x,.04,goal.z-goal.s*(.53+lerp(.25,.55,near)));
   const a=clamp(near*1.50,0,1),pulse=reduced?1:Math.sin(t*7)*.10+.90;
   g.save();g.globalAlpha=a;g.strokeStyle='#ffdc4c';g.lineWidth=2;g.fillStyle='#f6d12f34';g.beginPath();g.ellipse(u,v,Math.abs(r-u)*pulse,Math.abs(b-v)*pulse,0,0,Math.PI*2);g.fill();g.stroke();
   if(ready){g.fillStyle='#ffef9d';g.font='bold 11px ui-monospace,monospace';g.textAlign='center';g.fillText('A',u,v+4);}g.restore();
  }
  const ordered=[p,e,...residents].sort((a,b)=>b.z-a.z);
  for(const a of ordered){
   const human=a===p||a===e;if(reverse&&a===e&&evyHomeAt!==null)continue;
   const body=rig[a.kind];
   const [u,v]=project(a.x,0,a.z),[,head]=project(a.x,a.h??body?.height??1.52,a.z);
   if(u< -63||u>w+63)continue;
   if(human){
    // Once beyond the wall, paint only the part that is visible through
    // the opening. The actor keeps walking laterally behind the jamb.
    const aperture=stage==='hall-entry'?entry:stage==='hall-cross'||(a===e&&reverse&&evyDoorAt!==null)?goal:null;
    const beyond=aperture&&(a.z-aperture.z)*aperture.s>.005;
    g.save();
    if(beyond){
     const x=aperture.x,z=aperture.z,l=x-1.08,r=x+1.08;
     polygon(null,[project(l,.012,z),project(r,.012,z),project(r,2.81,z),project(l,2.81,z)]);
     g.clip();
    }
    const width=body.width*focal/project(a.x,body.height*.5,a.z)[2];
    paint(g,a,u,v,v-head,width);
    g.restore();
   }else paintNpc(g,u,v,t,a.kind,v-head,xorgLine===(a.kind==='cat'?0:a.kind==='slime'?1:-2)?t-xorgAt:null);
  }
  // The door's frame overlays the actors' feet at the actual near threshold.
  if(Math.abs(home.x-cam.x)<7.5&&(stage==='hall-entry'||(reverse&&stage==='hall-cross')))
   bulkhead(home,reverse?opening:entryOpen,'',true,true);
 }
 return {tick,draw,get state(){
  return {stage,age,finished,p:{...p},evy:{...e},cam:{...cam},ready,near,doorOpen,evyAtHome:evyHomeAt!==null,roomLead:evyHomeAt===null?0:Math.max(0,t-evyHomeAt),hurry:stage==='hall'&&t<hurryUntil,
   xorgLine:stage==='hall'?xorgLine:-1,
   go:stage==='hall'&&(near>.02||Math.abs(p.x-goal.x)<3.15)?{x:goal.x-p.x,y:-goal.s*2}:null,
   props:residents.map(n=>({kind:n.kind,x:n.x,z:n.z}))};
 }};
}
