import {createAuroraCast} from './aurora-cast.mjs?v=r28';
import {createDriverNpc} from './driver-npc.mjs?v=r29';
import {createAmbulanceActors} from './ambulance-actors.mjs?v=r14';
export const alley=Object.freeze({minX:-17.6,maxX:-9.40,minZ:-5.37,maxZ:-3.48});
export const encounterX=-15.15;
export const alleyStart=Object.freeze({x:-15.3,z:-4.12});
export const goHomePoint=Object.freeze({x:-11.84,z:-5.18,label:'Casa'});
const starting=[{x:-13.74,z:-4.63},{x:-12.51,z:-4.53}];
// Spawn on the actual pavement, not the road. Flood the playable lane so a
// free but unreachable pocket behind a parked vehicle does not qualify.
export function planAlleyEntry(player,clear,rng=Math.random,spawnClear=clear){
 const points=[];
 for(let ix=0;ix<=30;ix++)for(let iz=0;iz<=6;iz++){
  const x=-17.30+ix*.25,z=-5.12+iz*.23;
  if(clear(x,z))points.push({x,z,ix,iz});
 }
 const p=points.filter(q=>spawnClear(q.x,q.z)&&q.x<-14.7&&q.z<=-4.39)
  .sort((a,b)=>dist(a,player)-dist(b,player))[0];
 if(!p)return null;
 const cells=new Map(points.map(q=>[q.ix+':'+q.iz,q])),queue=[p],seen=new Set([p]);
 for(let i=0;i<queue.length;i++){
  const q=queue[i];
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const n=cells.get((q.ix+a)+':'+(q.iz+b));
   if(n&&!seen.has(n)&&clear((n.x+q.x)/2,(n.z+q.z)/2)){seen.add(n);queue.push(n);}
  }
 }
 const possible=queue.filter(q=>Math.abs(q.x-p.x)>1.05&&q.x<-10.45&&q.z<=-4.39&&spawnClear(q.x,q.z))
  .map(q=>({q,score:Math.abs(q.x-(p.x+2.18))*.45+Math.abs(q.z+4.62)*.27+rng()*.50}))
  .sort((a,b)=>a.score-b.score).map(o=>o.q);
 const strip=({x,z})=>({x,z});
 for(const a of possible){
  const b=possible.find(q=>dist(a,q)>=.90);
  if(b)return {player:strip(p),spawns:[strip(a),strip(b)].sort((u,v)=>u.x-v.x)};
 }
 return null;
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const thugMaxHP=Object.freeze([48,50]);
const moves={punch:{r:1.55,damage:20},kick:{r:1.79,damage:24},grapple:{r:1.28,damage:31}};
export function createAlleyLogic(){
 let actors=[],clock=0,due=0;
 function reset(spawns=starting){
  clock=0;due=.30;actors=spawns.map((p,id)=>({id,pos:{...p},heading:{x:-1,z:0},hp:thugMaxHP[id],pose:'idle',daze:0,tell:0,ready:.16+id*.43,moving:false,fallAge:0}));
 }
 reset();
 function update(dt,player,flat){
  let hit=false;clock+=dt;
  for(const a of actors){
   a.moving=false;
   if(!a.hp){a.fallAge+=dt;a.pose=a.fallAge<.42?'fall':'down';continue;}
   const d=dist(a.pos,player),h={x:(player.x-a.pos.x)/(d||1),z:(player.z-a.pos.z)/(d||1)};
   if(a.daze>0){a.daze-=dt;a.pose='recoil';continue;}
   a.heading=h;
   if(a.tell){
    if(clock<a.tell){a.pose='windup';continue;}
    a.tell=0;a.pose='shove';a.ready=clock+1.62+a.id*.24;
    if(d<=1.24&&Math.abs(player.z-a.pos.z)<.83)hit=true;
    continue;
   }
   if(d<1.17&&Math.abs(player.z-a.pos.z)<.70&&clock>=a.ready&&clock>=due){
    a.tell=clock+.49;due=clock+.79;a.pose='windup';continue;
   }
   if(d>.88){
    const speed=(a.id===0?2.45:2.28)*dt,x=a.pos.x+h.x*speed,z=a.pos.z+h.z*speed;
    if(flat(x,a.pos.z)&&!actors.some(o=>o!==a&&o.hp&&dist(o.pos,{x,z:a.pos.z})<.47)){a.pos.x=x;a.moving=true;}
    if(flat(a.pos.x,z)&&!actors.some(o=>o!==a&&o.hp&&dist(o.pos,{x:a.pos.x,z})<.47)){a.pos.z=z;a.moving=true;}
   }
   a.pose=a.moving?'walk':'idle';
  }
  return hit;
 }
 function strike(player,h,kind,clear=()=>true){
  const cfg=moves[kind];if(!cfg)return [];
  const hits=actors.filter(a=>{
   const dx=a.pos.x-player.x,dz=a.pos.z-player.z,d=Math.hypot(dx,dz)||.01;
   return a.hp>0&&d<=cfg.r&&(d<.50||((dx*h.x+dz*h.z)/d>.30&&Math.abs(dx*h.z-dz*h.x)<.83));
  }).sort((a,b)=>dist(a.pos,player)-dist(b.pos,player)).slice(0,kind==='kick'?2:1);
  for(const a of hits){
   a.hp=Math.max(0,a.hp-cfg.damage);a.tell=0;a.daze=.34;
   const shove=kind==='grapple'?.37:.16;
   const x=clamp(a.pos.x+h.x*shove,alley.minX+.27,alley.maxX-.27);
   const z=clamp(a.pos.z+h.z*shove,alley.minZ+.27,alley.maxZ-.27);
   if(clear(x,a.pos.z))a.pos.x=x;if(clear(a.pos.x,z))a.pos.z=z;
   if(!a.hp){a.fallAge=0;a.pose='fall';a.moving=false;}else a.pose='recoil';
  }
  return hits;
 }
 return {get actors(){return actors;},get cleared(){return actors.every(a=>a.hp===0);},strike,update,reset};
}

export function createAlleyEncounter(B,scene,town,atlas){
 const root=new B.TransformNode('Via Volta · incontro sul marciapiede',scene);root.parent=town.root;
 const cast=createAuroraCast(B,scene,atlas),avatars=[cast.make('operaio',3),cast.make('corriere',4)];
 const names=['Primo teppista','Secondo teppista'];
 const tops=names.map(()=>createDriverNpc(B,scene));
 for(const q of tops)q.mesh.parent=root;
 const art=avatars.map((avatar,i)=>({avatar,speaker:{...avatar.speaker,name:names[i],id:'alley-'+i}}));
 const proneFactory=createAmbulanceActors(B,scene),prone=names.map(()=>proneFactory.createProne());
 const ringMaterial=new B.StandardMaterial('Via Volta · preparazione attacco',scene);
 ringMaterial.emissiveColor=B.Color3.FromHexString('#f496dc');ringMaterial.disableLighting=true;
 const rings=names.map((n,i)=>{const ring=B.MeshBuilder.CreateTorus('Preavviso '+i,{diameter:.84,thickness:.045,tessellation:20},scene);
 ring.parent=root;ring.material=ringMaterial;ring.isPickable=false;return ring;});
 for(const v of [...avatars,...prone,...proneFactory.params,proneFactory.stretcher]){v.mesh.parent=root;v.setEnabled(false);}
 const logic=createAlleyLogic();
 function passers(dt,clear){
  root.setEnabled(true);
  for(const [i,a] of logic.actors.entries()){
   const x=a.pos.x-dt*(i===0?1.03:.91),z=a.pos.z;
   const move=clear(x,z)&&logic.actors.every(o=>o===a||dist(o.pos,{x,z})>.66);
   if(move)a.pos.x=x;
   if(!tops[i].mesh.isEnabled())tops[i].setEnabled(true);tops[i].update({...a.pos,y:.20},{x:-1,z:0},move,i===0?2:3);
  }
 }
 function draw(){
  root.setEnabled(true);
  for(const q of tops)q.setEnabled(false);
  for(const [i,a] of logic.actors.entries()){
   const q=avatars[i];q.setEnabled(true);q.update({...a.pos,y:.12},a.heading,a.moving,a.pose,a.pose==='fall'?a.fallAge/.42:1);
   rings[i].setEnabled(a.pose==='windup');rings[i].position.set(a.pos.x,.14,a.pos.z);
   prone[i].setEnabled(false);
  }
 }
 function overhead(){
  root.setEnabled(true);
  for(const q of tops)q.setEnabled(false);
  for(const [i,a] of logic.actors.entries()){
   avatars[i].setEnabled(false);rings[i].setEnabled(false);
   const p=prone[i];p.update(a.pos,a.heading,false,i);p.setEnabled(true);
  }
 }
 function reset(spawns){root.setEnabled(false);for(const q of tops)q.setEnabled(false);logic.reset(spawns);for(const p of prone)p.setEnabled(false);}
 reset();
 return {root,art,logic,draw,overhead,passers,reset};
}
