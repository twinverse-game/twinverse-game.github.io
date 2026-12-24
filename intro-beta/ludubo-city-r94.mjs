import {paintLuduboStrike} from './ludubo-strikes-r102.mjs';
import {paintLuduboStreetFx} from './ludubo-street-action-r102.mjs';
import {paintDemo6FloorRing} from './demo6-floor-ring.mjs?v=r125';
import {HATCH_SHIP} from './night-hatch.mjs?v=r80';
import {DEMO6_ACTOR_SCALE as crewScale} from './demo6-actor-scale.mjs';
import {makeZenithAtlas,drawZenithResident,readyZenith} from './zenith-sprites-r96.mjs';
import {drawLuduboNpc} from './npc-overhead-r95.mjs?v=r95';
import {selectIgnazioOverhead} from './ignazio-topdown.mjs?v=r96';
import {makeLeadOverheadAtlas} from './lead-overhead-r95.mjs';

import {METRE,WORLD_W,WORLD_H,cityPlaces,allowedWorld,isOwnShipMetres,ownShipXY,safeCompanionPoint,renderMap,projectHouse} from './ludubo-map-scene-r130.mjs';
import {guide,residents} from './ludubo-residents-data-r130.mjs';
export {safeCompanionPoint};
export const places=cityPlaces,allowed=allowedWorld;
export const onShipHull=(x,y)=>isOwnShipMetres([x/METRE,y/METRE]);
const W=WORLD_W,H=WORLD_H,PORT={x:ownShipXY[0]*METRE,y:ownShipXY[1]*METRE};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
export const berthedShipSize=HATCH_SHIP.w*(44/(crewScale.ignazio.height*43))*(184/169);
export function luduboDockPose(age){
 const k=age===null?1:ease(age/2.36);
 return{x:PORT.x+(1-k)*63,y:PORT.y-(1-k)*156,size:berthedShipSize*(1+.87*(1-k)),settled:k===1,k};
}
export const houseProjection=projectHouse;
const index=new Map(),cell=45;
for(const r of residents){
 const lengths=[0];for(let i=1;i<r.p.length;i++)lengths.push(lengths.at(-1)+Math.hypot(r.p[i][0]-r.p[i-1][0],r.p[i][1]-r.p[i-1][1]));r.lengths=lengths;r.len=lengths.at(-1);
 for(let y=Math.floor(r.box[1]/cell);y<=Math.floor(r.box[3]/cell);y++)for(let x=Math.floor(r.box[0]/cell);x<=Math.floor(r.box[2]/cell);x++){const k=x+','+y;if(!index.has(k))index.set(k,[]);index.get(k).push(r);}
}
export function cityPassersAt(t,p=places.port){
 const mx=p.x/METRE,my=p.y/METRE,radius=58,set=new Set(),out=[];
 for(let y=Math.floor((my-radius)/cell);y<=Math.floor((my+radius)/cell);y++)for(let x=Math.floor((mx-radius)/cell);x<=Math.floor((mx+radius)/cell);x++)for(const r of index.get(x+','+y)??[])set.add(r);
 for(const r of set){
  const speed=r.kind==='drone'?2.4:1.55+(r.id%7)*.14,dur=r.len/speed,pause=1.3+(r.id%4)*.5,cycle=2*(dur+pause);
  const a=((t+r.id*1.371)%cycle+cycle)%cycle,rev=a>=dur+pause,at=rev?a-dur-pause:a,d=(rev?1-clamp(at/dur,0,1):clamp(at/dur,0,1))*r.len;
  let i=1;while(i<r.lengths.length-1&&r.lengths[i]<d)i++;
  const u=r.p[i-1],v=r.p[i],f=clamp((d-r.lengths[i-1])/Math.max(.00001,r.lengths[i]-r.lengths[i-1]),0,1),x=u[0]+(v[0]-u[0])*f,y=u[1]+(v[1]-u[1])*f;
  if(Math.abs(x-mx)>radius||Math.abs(y-my)>radius)continue;
  const norm=Math.hypot(v[0]-u[0],v[1]-u[1]),s=rev?-1:1;
  out.push({id:r.id,kind:r.kind,x:x*METRE,y:y*METRE,dx:s*(v[0]-u[0])/norm,dy:s*(v[1]-u[1])/norm,walk:at<dur});
 }
 return out.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y)).slice(0,55);
}
function fill(g,c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h);}
function oval(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();}
function text(g,s,x,y,c,size){g.fillStyle=c;g.textAlign='left';g.textBaseline='top';g.font='bold '+size+'px monospace';g.fillText(s,x,y);}
const leadAtlases=new Map();
function person(g,kind,x,y,t,f,moving,dx=0,dy=-1,id=0){
 if(kind!=='ignazio'&&kind!=='evy'){if(!drawZenithResident(g,kind,x,y,t,f,moving,dx,dy,id))drawLuduboNpc(g,kind,x,y,t,f,moving,dx,dy);return;}
 oval(g,x,y+2,kind==='evy'?12:10,3,'#151225a8');
 if(typeof document==='undefined')return;
 const prev=leadAtlases.get(kind);if(!prev||(!prev.ready&&readyZenith(kind)))leadAtlases.set(kind,{atlas:makeZenithAtlas(kind)??makeLeadOverheadAtlas(kind),ready:readyZenith(kind)});
 const atlas=leadAtlases.get(kind).atlas,a=selectIgnazioOverhead({x:dx,z:-dy},t*2.7,moving);g.imageSmoothingEnabled=false;
 g.drawImage(atlas,a.frame*a.tile,a.dir*a.tile,a.tile,a.tile,x-(kind==='evy'?25:22),y-(kind==='evy'?32:28),kind==='evy'?50:44,kind==='evy'?50:44);
}
export function camera(p,w,h){
 const scale=Math.max(.56,Math.min(1.48,w/360,h/260)),vx=w/scale,vy=h/scale;
 return{scale,vx,vy,x:clamp(p.x-vx*.5,0,Math.max(0,W-vx)),y:clamp(p.y-vy*.60,0,Math.max(0,H-vy))};
}
export function paintLudubo(g,w,h,{p,evy,t,heading,landing=null,backward=false,line=2,vessel,dialogues,street=null}){
 const v=camera(p,w,h),jobs=[],local=(x,y,m=40)=>x>v.x-m&&x<v.x+v.vx+m&&y>v.y-m&&y<v.y+v.vy+m;
 const add=(y,draw)=>jobs.push({depth:y,draw:()=>{g.save();g.scale(v.scale,v.scale);g.translate(-v.x,-v.y);draw();g.restore();}});
 if(landing===null)for(let i=0;i<guide.length;i+=9){const u=guide[i],n=guide[Math.min(guide.length-1,i+1)],x=u[0]*METRE,y=u[1]*METRE;if(!local(x,y,8))continue;
 add(y-.1,()=>{g.translate(x,y);g.rotate(Math.atan2(n[1]-u[1],n[0]-u[0])+(backward?Math.PI:0));g.beginPath();g.moveTo(-3,-4);g.lineTo(3,0);g.lineTo(-3,4);g.strokeStyle='#e3b787bd';g.lineWidth=1.6;g.stroke();});}
 for(const q of street?.passers??cityPassersAt(t,p))if(local(q.x,q.y))add(q.y,()=>{if(q.flinchUntil>t)g.globalAlpha=.72+.27*Math.abs(Math.sin(t*56));if(q.mode==='stumble'){g.translate(q.x,q.y);g.rotate(q.dx*.35);g.translate(-q.x,-q.y);}person(g,q.kind,q.x,q.y,t+q.id,q.dx<0?-1:1,q.walk,q.dx,q.dy??.1,q.id);});
 const q=backward?places.port:places.shop;if(landing===null&&local(q.x,q.y))add(q.y-.1,()=>paintDemo6FloorRing(g,{...q,rx:backward?18:25,ry:backward?18:25,t,active:Math.hypot(p.x-q.x,p.y-q.y)<(backward?24:32)}));
 const b=luduboDockPose(landing);if(local(PORT.x,PORT.y,berthedShipSize/2+160)){add(PORT.y-1,()=>oval(g,PORT.x,PORT.y+13,berthedShipSize*.33,berthedShipSize*.22,'#11101d80'));add(b.settled?PORT.y:PORT.y+500,()=>vessel(g,b.x,b.y,b.size,1,true));}
 if(landing===null){
 const lead=(kind,a,dx,dy,attack)=>{if(attack&&paintLuduboStrike(g,{kind,x:a.x,y:a.y,dx:attack.dx,dy:attack.dy,move:attack.kind==='trip'?'kick':attack.kind,progress:attack.progress}))return;person(g,kind,a.x,a.y,t+(kind==='evy'?.25:0),dx<0?-1:1,a.moving,dx,dy)};
 add(p.y,()=>lead('ignazio',p,heading.x,heading.y,street?.move));add(evy.y,()=>lead('evy',evy,evy.dx,evy.dy,street?.assist));
 }
 renderMap(g,w,h,v,{actors:jobs,p,evy,showAttribution:false});
 if(street){g.save();g.scale(v.scale,v.scale);g.translate(-v.x,-v.y);paintLuduboStreetFx(g,street.fx);g.restore();}
 g.save();fill(g,'#101122d9',8,8,Math.min(w-16,231),32);fill(g,'#ff7bde',8,8,2,32);
 text(g,'LÙDUBO',15,11,'#ffe0f4',10);text(g,backward?'PORTO  ·  RIENTRO':'QUARTIERE DEL COLLEZIONISMO',15,25,'#c7c8e2',8);
 g.font='7px monospace';g.textAlign='right';g.fillStyle='#ded0e1';g.fillText('© OSM · ODbL',w-5,10);
 const advice=landing!==null?'Attracco · Porto 07':backward?'Torna alla nave · segui i segni ambra.':'Bottega dell’Esperto · segui i segni ambra.';
 if(backward&&line<2){g.restore();return;}
 g.font='bold 10px monospace';const rows=[''];for(const word of advice.split(' ')){const i=rows.length-1,add=rows[i]?rows[i]+' '+word:word;if(g.measureText(add).width>w-44&&rows[i])rows.push(word);else rows[i]=add;}
 const hh=rows.length*12+10;fill(g,'#121323e3',9,h-hh-5,w-18,hh);fill(g,'#dc89d5',9,h-hh-5,2,hh);rows.forEach((s,i)=>text(g,s,16,h-hh+i*12,'#eeedf8',10));g.restore();
}
