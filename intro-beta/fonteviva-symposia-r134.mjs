import {URBAN_AREAS} from './fonteviva-urban-r136.mjs?v=r138';
import {FONTEVIVA as geo} from './fonteviva-map-r130.mjs?v=r138';
import {HOME,AURORA,OFFICE,ALLEY,RESCUE} from './fonte-viva-story-r132.mjs?v=r138';
import {createDriverNpc} from './driver-npc.mjs?v=r130';

// Optional pre-boato glimpses: the meeting positions are deterministic and
// derived from real OSM public park polygons and their pedestrian paths. No
// plot label or explanation is shown to the player.
const SPEECH='«Sta per arrivare, signori… il cambiamento sta per arrivare…»';
const speaker={id:'fonteviva-oratore',name:'Oratore',portrait:'./narrator-portrait.svg?v=r47'};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),P=q=>({x:q[0],z:q[1]});
const pathTypes=new Set(['footway','path','cycleway','pedestrian']);
const driveTypes=new Set(['motorway','motorway_link','trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','unclassified','living_street','service','track','road']);
const publicSpaces=[...geo.areas.filter(a=>['park','recreation_ground','village_green'].includes(a[0])),...URBAN_AREAS.filter(a=>a.kind==='plaza').map(a=>['plaza',a.name,a.p,a.holes])];
const waters=geo.areas.filter(a=>['water','basin','pond','riverbank'].includes(a[0]));
const playgrounds=geo.areas.filter(a=>a[0]==='playground');
const springs=geo.pois.filter(o=>o[1]==='spring').map(o=>P(o[3]));
const parkSpecs=[
 {key:'manzoni',kind:'village_green',name:'',label:'Area verde presso via Italo Svevo',target:{x:-234,z:-194},variant:2},
 {key:'marconi',name:'',target:{x:28,z:-111},variant:0}, // public park beside Via Antonio Meucci
 {key:'malpaghetto',name:'Parco Malpaghetto',target:{x:-315,z:105},variant:3},
 {key:'boccadoro',name:'Parco Fontechiara',target:{x:260,z:-109},variant:1},
 {key:'deledda',name:'Parco Morante',target:{x:36,z:156},variant:2},
 {key:'trenzanesio',kind:'recreation_ground',name:'Parco Trenzanesio',target:{x:-470,z:-427},variant:0},
 {key:'santambrogio',name:"Parco Sant'Ambrogio",target:{x:-553,z:-260},variant:3} // reserve if a primary site is inaccessible
];
const storyPoints=[HOME,AURORA,OFFICE,RESCUE];
const minStoryDistance=24;
const viewRadius=45,hideRadius=53,listenRadius=6.4,leaveRadius=11.5,cooldown=42;
const add=(a,x,z)=>({x:a.x+x,z:a.z+z});
function inside(p,ring){let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p.z)!==(b[1]>p.z)&&p.x<(b[0]-a[0])*(p.z-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
const inArea=(p,a)=>inside(p,a[2])&&!(a[3]??[]).some(h=>inside(p,h));
function closest(p,a,b){const x=b.x-a.x,z=b.z-a.z,l=x*x+z*z,t=Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/Math.max(l,.001)));return{x:a.x+t*x,z:a.z+t*z};}
function nearArea(p,area,margin){return inArea(p,area)||area[2].some((a,i,r)=>dist(p,closest(p,P(a),P(r[(i+1)%r.length])))<=margin);}
function bounds(a){return{minX:Math.min(...a[2].map(p=>p[0])),maxX:Math.max(...a[2].map(p=>p[0])),minZ:Math.min(...a[2].map(p=>p[1])),maxZ:Math.max(...a[2].map(p=>p[1]))};}
function intersects(a,b,box){return Math.max(a.x,b.x)>=box.minX&&Math.min(a.x,b.x)<=box.maxX&&Math.max(a.z,b.z)>=box.minZ&&Math.min(a.z,b.z)<=box.maxZ;}
const inBox=(p,b)=>p.x>b.minX&&p.x<b.maxX&&p.z>b.minZ&&p.z<b.maxZ;
function areaFor(spec){return publicSpaces.find(a=>a[0]===(spec.kind??'park')&&a[1]===spec.name&&(spec.name||inBox(spec.target,bounds(a))));}
function relevantWays(area,types){const bb=bounds(area),q=[];for(const road of geo.roads){if(!types.has(road[2]))continue;const points=road[4];for(let i=1;i<points.length;i++){const a=P(points[i-1]),b=P(points[i]);if(intersects(a,b,{minX:bb.minX-9,maxX:bb.maxX+9,minZ:bb.minZ-9,maxZ:bb.maxZ+9}))q.push({a,b,k:road[2],w:road[3],id:road[0]});}}return q;}
function clearPlot(p,area,roads,walkable){
 // The speaker and audience stay on open pedestrian ground outside the mapped
 // lanes, water, playgrounds and authored entries. Sample their physical widths.
 if(!inArea(p,area)||storyPoints.some(q=>dist(p,q)<minStoryDistance)||inBox(p,ALLEY)||springs.some(q=>dist(p,q)<5))return false;
 if(waters.some(a=>inArea(p,a))||playgrounds.some(a=>inArea(p,a)))return false;
 if(roads.some(r=>dist(p,closest(p,r.a,r.b))<r.w/2+1.05))return false;
 return [[0,0],[.34,0],[-.34,0],[0,.34],[0,-.34]].every(([x,z])=>walkable(add(p,x,z))&&inArea(add(p,x,z),area));
}
function buildMeeting(spec,town,walkable){
 const area=areaFor(spec);if(!area)return null;
 const footways=relevantWays(area,pathTypes),roads=relevantWays(area,driveTypes),candidates=[];
 for(const r of footways){
  const dx=r.b.x-r.a.x,dz=r.b.z-r.a.z,length=Math.hypot(dx,dz);if(length<.7)continue;
  const h={x:dx/length,z:dz/length},n={x:-h.z,z:h.x};
  for(let at=.65;at<length-.4;at+=3.8){
   const anchor=add(r.a,h.x*at,h.z*at);if(!nearArea(anchor,area,2.4))continue;
   for(const side of [-1,1])for(const offset of [4.5,5.6,6.6]){
    const p=add(anchor,n.x*offset*side,n.z*offset*side),face={x:-n.x*side,z:-n.z*side},cross={x:-face.z,z:face.x};
    const lectern=add(p,face.x*.63,face.z*.63),listeners=[add(p,face.x*2.15+cross.x*.83,face.z*2.15+cross.z*.83),add(p,face.x*2.35-cross.x*.82,face.z*2.35-cross.z*.82)];
    if(![p,lectern,...listeners].every(q=>inArea(q,area)))continue;
    const score=dist(p,spec.target)+Math.abs(offset-5.6)*2;
    candidates.push({key:spec.key,name:spec.label||spec.name||(spec.key==='marconi'?'Parco presso via Meucci':'Spazio pubblico del quartiere'),variant:spec.variant,p,face,lectern,listeners,anchor,pathId:r.id,score,offset,cross});
   }
  }
 }
 // Nearest candidates first: only validate complete collision footprints until
 // one succeeds, rather than doing hundreds of expensive world queries at load.
 candidates.sort((a,b)=>a.score-b.score||a.p.x-b.p.x||a.p.z-b.p.z);
 for(const q of candidates){
  if(![q.p,q.lectern,...q.listeners].every(p=>clearPlot(p,area,roads,walkable)))continue;
  // Leave the actual footway unobstructed; a clear approach from it leads to
  // the audience. No meeting appears behind a fence without an entry.
  let clear=true;for(let t=0;t<=1;t+=.1){const p=add(q.anchor,(q.p.x-q.anchor.x)*t,(q.p.z-q.anchor.z)*t);if(!nearArea(p,area,2.4)||!walkable(p)||waters.some(a=>inArea(p,a))||roads.some(r=>dist(p,closest(p,r.a,r.b))<r.w/2+.25)){clear=false;break;}}
  if(!clear)continue;
  const third=add(q.p,q.face.x*3.25+q.cross.x*.15,q.face.z*3.25+q.cross.z*.15);
  if(q.offset>=5.6&&clearPlot(third,area,roads,walkable))q.listeners.push(third);
  delete q.offset;delete q.cross;return {...q,area};
 }
 return null;
}
function cornerMeeting(town,target,variant,walkable){
 const routes=(town.cityRoutesNear?.(target,26)??[]).filter(r=>r.kind==='path'||r.kind==='sidewalk');
 for(const r of routes){
  const len=dist(r.a,r.b);if(len<3.6)continue;
  const h={x:(r.b.x-r.a.x)/len,z:(r.b.z-r.a.z)/len},mid=add(r.a,h.x*len*.50,h.z*len*.50);
  for(const side of [-1,1])for(const offset of [2.4,3.8,5.3]){
   const n={x:-h.z*side,z:h.x*side},p=add(mid,n.x*offset,n.z*offset),face={x:-n.x,z:-n.z},cross={x:-face.z,z:face.x};
   const lectern=add(p,face.x*.63,face.z*.63),listeners=[add(p,face.x*1.6+cross.x*.83,face.z*1.6+cross.z*.83),add(p,face.x*1.6-cross.x*.82,face.z*1.6-cross.z*.82)];
   const safe=q=>!town.fontePrivate?.(q)&&!town.pedestrianRoad?.(q)&&town.nearRoads?.({minX:q.x-4,maxX:q.x+4,minZ:q.z-4,maxZ:q.z+4}).every(road=>dist(q,closest(q,P(road.a),P(road.b)))>road.w/2+.92)!==false&&walkable(q)&&!storyPoints.some(a=>dist(a,q)<minStoryDistance)&&!waters.some(a=>inArea(q,a))&&!playgrounds.some(a=>inArea(q,a));
   const points=[p,lectern,...listeners];if(!points.every(q=>[[0,0],[.28,0],[-.28,0],[0,.28],[0,-.28]].every(([x,z])=>safe(add(q,x,z)))))continue;
   if(![0,.25,.5,.75,1].every(t=>safe(add(mid,(p.x-mid.x)*t,(p.z-mid.z)*t))))continue;
   const box=[[-4,-4],[4,-4],[4,4],[-4,4],[-4,-4]].map(([x,z])=>[p.x+x,p.z+z]);
   return {key:'angolo-'+Math.round(p.x)+'-'+Math.round(p.z),name:'Incontro di quartiere',variant,p,face,lectern,listeners,anchor:mid,pathId:r.key,area:['plaza','',box,[]]};
  }
 }
 return null;
}
export function selectFonteSymposia(town,walkable=()=>true){
 const out=[],addSite=site=>{if(site&&out.every(q=>dist(q.p,site.p)>82)){out.push(site);return true;}return false;};
 for(const spec of parkSpecs)addSite(buildMeeting(spec,town,walkable));
 const additional=publicSpaces.map((area,i)=>{const b=bounds(area),target={x:(b.minX+b.maxX)/2,z:(b.minZ+b.maxZ)/2};return {key:'piazza-parco-'+i,name:area[1],kind:area[0],target,variant:i%4,rank:town.cityDensity?.(target)??Math.max(0,1-Math.hypot(target.x+90,target.z+60)/750)};}).filter(s=>s.rank>.25).sort((a,b)=>b.rank-a.rank);
 for(const spec of additional){if(out.length>=13)break;addSite(buildMeeting(spec,town,walkable));}
 // Populate central street corners without blocking the footway or a crossing.
 const targets=[];for(let z=-510;z<=510;z+=105)for(let x=-560;x<=440;x+=105){const p={x,z};targets.push({p,rank:town.cityDensity?.(p)??Math.max(0,1-Math.hypot(x+90,z+60)/600)});}
 targets.push({p:{x:-520,z:835},rank:.92});targets.sort((a,b)=>b.rank-a.rank);
 for(const [i,t] of targets.entries()){if(out.length>=18)break;if(t.rank<.26||out.some(q=>dist(q.p,t.p)<65))continue;addSite(cornerMeeting(town,t.p,i%4,walkable));}
 return out;
}
export function createFonteSymposia(B,scene,town,{walkable=()=>true,caption=()=>{}}={}){
 const root=new B.TransformNode('Fonteviva · brevi incontri',scene);root.parent=town.root;root.setEnabled(false);
 let sites=null,time=0,nextAny=0,materials=null,rootVisible=false,canCaption=false,speechUntil=0,nextBumpCaption=0;
 const listenerSpeaker={id:'fonteviva-ascoltatore',name:'Passante',portrait:'./narrator-portrait.svg?v=r47'};
 function mats(){if(materials)return materials;const mat=(name,color)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.emissiveColor=B.Color3.FromHexString(color);m.disableLighting=true;m.specularColor=B.Color3.Black();return m;};materials={wood:mat('Legno del leggio','#494038'),metal:mat('Telaio del leggio','#696a63'),blue:mat('Tessuto blu cobalto','#1745bb')};return materials;}
 function build(site){
  if(site.visual)return site.visual;
  const holder=new B.TransformNode('Incontro · '+site.key,scene);holder.parent=root;
  const lead=createDriverNpc(B,scene);lead.mesh.parent=holder;lead.update(site.p,site.face,false,site.variant);lead.setEnabled(true);
  const listeners=site.listeners.map((p,i)=>{const person=createDriverNpc(B,scene);person.mesh.parent=holder;const length=dist(p,site.p)||1;person.update(p,{x:(site.p.x-p.x)/length,z:(site.p.z-p.z)/length},false,(site.variant+i+1)%4);person.setEnabled(true);return person;});
  const {wood,metal,blue}=mats(),yaw=Math.atan2(site.face.x,site.face.z),side={x:-site.face.z,z:site.face.x};
  function box(label,p,y,w,h,d,m,rot=yaw){const mesh=B.MeshBuilder.CreateBox(label,{width:w,height:h,depth:d},scene);mesh.parent=holder;mesh.material=m;mesh.position.set(p.x,y,p.z);mesh.rotation.y=rot;mesh.isPickable=false;return mesh;}
  // Small actual cobalt armband on the speaker sprite (left shoulder), plus a
  // restrained cobalt strip on a low lectern. No hovering label or UI marker.
  const arm=add(site.p,side.x*.37-site.face.x*.09,side.z*.37-site.face.z*.09);
  box('Bracciale blu cobalto',arm,.265,.17,.025,.23,blue);
  box('Piede del leggio',site.lectern,.10,.65,.18,.43,metal);
  box('Stelo del leggio',site.lectern,.42,.18,.72,.16,metal);
  box('Piano del leggio',site.lectern,.81,.74,.15,.46,wood);
  const strip=add(site.lectern,site.face.x*.19,site.face.z*.19);box('Bordo cobalto del leggio',strip,.9,.70,.025,.09,blue);
  holder.setEnabled(false);site.visual={holder,lead,listeners};return site.visual;
 }
 function populate(){if(sites)return;sites=selectFonteSymposia(town,walkable).map(site=>({...site,listenerHome:site.listeners.map(p=>({...p})),motions:site.listeners.map(()=>null),bumpReady:site.listeners.map(()=>0),visible:false,inside:false,nextAllowed:0,heard:0,visual:null}));}
 function listenerFrame(site,i,moving=false,heading=null){
  const p=site.listeners[i],len=dist(p,site.p)||1;
  site.visual?.listeners[i].update(p,heading??{x:(site.p.x-p.x)/len,z:(site.p.z-p.z)/len},moving,(site.variant+i+1)%4,moving?'recoil':'idle');
 }
 function advanceAudience(site){
  for(let i=0;i<site.listeners.length;i++){
   const motion=site.motions[i];if(!motion)continue;
   const t=Math.max(0,Math.min(1,(time-motion.at)/.23)),f=t*t*(3-2*t),p=add(motion.from,(motion.to.x-motion.from.x)*f,(motion.to.z-motion.from.z)*f);
   if(walkable(p))site.listeners[i]=p;
   if(site.visible)listenerFrame(site,i,t<1,motion.heading);
   if(t>=1){site.motions[i]=null;if(site.visible)listenerFrame(site,i,false);}
  }
 }
 function bumpPlayer(before,attempted){
  if(!rootVisible||!sites||!before||!attempted)return false;
  const dx=attempted.x-before.x,dz=attempted.z-before.z,ll=dx*dx+dz*dz;if(ll<1e-6)return false;
  let hit=null,best=Infinity;
  for(const site of sites){if(!site.visible)continue;
   const points=[{p:site.p,r:.68,i:-1},{p:site.lectern,r:.60,i:-1},...site.listeners.map((p,i)=>({p,i,r:.68}))];
   for(const o of points){
    const start=dist(before,o.p),end=dist(attempted,o.p);if(start<o.r&&end>=start)continue;
    const t=Math.max(0,Math.min(1,((o.p.x-before.x)*dx+(o.p.z-before.z)*dz)/ll));
    if(t>=best||dist(add(before,dx*t,dz*t),o.p)>o.r)continue;
    best=t;hit={site,...o};
   }
  }
  if(!hit)return false;
  // The speaker and lectern are solid without an interruption. Only a listening
  // citizen takes the gentle step back, and never talks over the foreshadowing.
  const {site,i,p}=hit;
  if(i>=0&&time>=site.bumpReady[i]&&!site.motions[i]){
   const len=dist(p,before)||1,away={x:(p.x-before.x)/len,z:(p.z-before.z)/len},head={x:-away.x,z:-away.z},choices=[[away.x,away.z],[away.x*.866-away.z*.5,away.z*.866+away.x*.5],[away.x*.866+away.z*.5,away.z*.866-away.x*.5]];
   const free=q=>inArea(q,site.area)&&walkable(q)&&dist(q,site.p)>.62&&dist(q,site.lectern)>.62&&site.listeners.every((a,j)=>j===i||dist(q,a)>.57);
   let target=null;for(const [x,z] of choices){const q=add(p,x*.53,z*.53);if(dist(q,site.listenerHome[i])<1.46&&[.25,.5,.75,1].every(t=>free(add(p,(q.x-p.x)*t,(q.z-p.z)*t)))){target=q;break;}}
   site.motions[i]={from:{...p},to:target??{...p},at:time,heading:head};site.bumpReady[i]=time+.7;
   if(canCaption&&time>=speechUntil&&time>=nextBumpCaption){caption('«Ehi tu, cosa stai facendo?»',2.2,listenerSpeaker);nextBumpCaption=time+2.25;}
  }
  return true;
 }

 function update(dt,focus,enabled){
  time+=Math.max(0,Math.min(.25,Number(dt)||0));
  // Boolean remains supported; object lets the caller keep the people visible
  // during a drive/modal but disable speech until the player is on foot again.
  const visible=typeof enabled==='object'?enabled.visible!==false:!!enabled;
  const listen=typeof enabled==='object'?!!enabled.listen:!!enabled;canCaption=visible&&listen;
  if(!visible||!focus){if(rootVisible)root.setEnabled(false);rootVisible=false;return;}
  populate();if(!rootVisible)root.setEnabled(true);rootVisible=true;
  for(const site of sites){
   advanceAudience(site);const gap=dist(focus,site.p),on=gap<(site.visible?hideRadius:viewRadius);
   if(on!==site.visible){site.visible=on;if(on){build(site).holder.setEnabled(true);for(let i=0;i<site.listeners.length;i++)listenerFrame(site,i,false);}else site.visual?.holder.setEnabled(false);}
   if(gap>leaveRadius)site.inside=false;
   if(listen&&gap<listenRadius&&!site.inside){
    site.inside=true;
    // A site may be revisited, but never repeatedly speaks while the player stands still.
    if(time>=site.nextAllowed&&time>=nextAny){caption(SPEECH,4.0,speaker);site.heard++;site.nextAllowed=time+cooldown;nextAny=time+8;speechUntil=time+4.0;}
   }
  }
 }
 function reset(){time=0;nextAny=0;nextBumpCaption=0;speechUntil=0;canCaption=false;rootVisible=false;root.setEnabled(false);for(const s of sites??[]){s.visible=false;s.inside=false;s.heard=0;s.nextAllowed=0;s.listeners=s.listenerHome.map(p=>({...p}));s.motions=s.listeners.map(()=>null);s.bumpReady=s.listeners.map(()=>0);s.visual?.holder.setEnabled(false);}}
 function state(){return (sites??[]).map(s=>({key:s.key,location:s.name,x:s.p.x,z:s.p.z,pathId:s.pathId,people:1+s.listeners.length,visible:rootVisible&&s.visible,heard:s.heard,lectern:{...s.lectern},listeners:s.listeners.map(p=>({...p}))}));}
 return {update,reset,state,bumpPlayer};
}
