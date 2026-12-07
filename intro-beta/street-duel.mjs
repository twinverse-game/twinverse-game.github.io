import {arcadeItems,paintObject} from './street-object-art.mjs?v=r37';
import {createAuroraCast} from './aurora-cast.mjs?v=r37';
import {createDriverNpc} from './driver-npc.mjs?v=r29';
import {createAmbulanceActors} from './ambulance-actors.mjs?v=r14';
export const alley=Object.freeze({minX:-17.6,maxX:-9.40,minZ:-5.37,maxZ:-3.48});
export const goHomePoint=Object.freeze({x:-11.84,z:-5.18,label:'Casa'});
export const approachRadius=6.7,contactRadius=3.15;
const starting=[{x:-13.74,z:-4.63},{x:-11.05,z:-4.53}];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const strip=({x,z})=>({x,z});
export function nearHome(player,r=contactRadius){return dist(player,goHomePoint)<=r;}
// Sample actual pavement and curb. Only actors connected to the spawn
// component are eligible; positions are tested against live car footprints.
export function planAlleyEntry(player,clear,rng=Math.random,spawnClear=clear){
 const points=[];
 for(let ix=0;ix<=30;ix++)for(let iz=0;iz<=6;iz++){
  const x=-17.30+ix*.25,z=-5.12+iz*.23;
  if(clear(x,z))points.push({x,z,ix,iz});
 }
 const anchors=points.filter(q=>q.z<=-4.39&&q.x>=-15.15&&spawnClear(q.x,q.z))
  .sort((a,b)=>dist(a,player)-dist(b,player));
 const cells=new Map(points.map(q=>[q.ix+':'+q.iz,q]));
 const scanned=new Set();
 for(const p of anchors){
  if(scanned.has(p))continue;
  const queue=[p],seen=new Set(queue);
  for(let i=0;i<queue.length;i++){
   const q=queue[i];scanned.add(q);
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const n=cells.get((q.ix+a)+':'+(q.iz+b));
    if(n&&!seen.has(n)&&clear((n.x+q.x)/2,(n.z+q.z)/2)){seen.add(n);queue.push(n);}
   }
  }
  const eligible=queue.filter(q=>q.z<=-4.39&&dist(q,p)>1.10&&spawnClear(q.x,q.z));
  const score=q=>Math.abs(dist(q,p)-2.15)+dist(q,goHomePoint)*.22+rng()*.52;
  const ordered=eligible.map(q=>({q,k:score(q)})).sort((a,b)=>a.k-b.k).map(x=>x.q);
  for(const a of ordered){
   const b=ordered.find(q=>dist(a,q)>=1.18&&(a.x-p.x)*(q.x-p.x)<0)??ordered.find(q=>dist(a,q)>=1.18);
   if(!b)continue;
   const stone=queue.filter(q=>dist(q,p)>.40&&dist(q,p)<1.50&&dist(q,a)>.65&&dist(q,b)>.65)
    .sort((u,v)=>Math.abs(dist(u,p)-.92)-Math.abs(dist(v,p)-.92))[0]??p;
   return {player:strip(p),spawns:[strip(a),strip(b)],stone:strip(stone)};
  }
 }
 return null;
}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const thugMaxHP=Object.freeze([80,92]);
const gear=[{name:'Tubo',damage:15,reach:1.84,warning:.48},{name:'Asse',damage:18,reach:1.96,warning:.58}];
const moves={punch:{r:1.55,damage:20},kick:{r:1.79,damage:24},grapple:{r:1.28,damage:31},stone:{r:arcadeItems.stone.reach,damage:arcadeItems.stone.damage},pipe:{r:arcadeItems.pipe.reach,damage:arcadeItems.pipe.damage},plank:{r:arcadeItems.plank.reach,damage:arcadeItems.plank.damage},pulse:{r:arcadeItems.pulse.reach,damage:arcadeItems.pulse.damage}};
export function createAlleyLogic(){
 let actors=[],clock=0,due=0,stone=null,shot=null,loose=[],held=null,impact=null;
 function reset(spawns=starting,loot){
  clock=0;due=.30;const initial=loot?{...loot,id:arcadeItems[loot.id]?loot.id:'stone',status:'ground'}:null;
  stone=initial?.id==='stone'?initial:null;shot=null;loose=initial?[initial]:[];held=null;impact=null;actors=spawns.map((p,id)=>({id,pos:{...p},heading:{x:-1,z:0},hp:thugMaxHP[id],pose:'idle',daze:0,tell:0,ready:.16+id*.43,moving:false,fallAge:0,swingUntil:0,swingDone:false,progress:0,gear:gear[id].name}));
 }
 reset();
 function update(dt,player,flat){
  let hit=0;clock+=dt;if(impact&&clock>impact.end)impact=null;
  if(shot){
   shot.age+=dt;
   if(shot.age>=shot.duration){
    const dx=shot.to.x-shot.from.x,dz=shot.to.z-shot.from.z,d=Math.hypot(dx,dz)||1;
    const dir={x:dx/d,z:dz/d};
    const candidates=actors.filter(a=>a.hp&&dist(a.pos,shot.to)<(arcadeItems[shot.id].area??.72))
     .sort((a,b)=>dist(a.pos,shot.to)-dist(b.pos,shot.to));
    let hits=0;
    for(const a of candidates.slice(0,arcadeItems[shot.id].area?2:1)){
     hits+=strike(shot.from,dir,shot.id,flat,a.id).length;
    }
    impact={...shot.to,hits,id:shot.id,end:clock+.23};
    shot=null;
   }
  }
  for(const a of actors){
   a.moving=false;a.progress=0;
   if(!a.hp){a.fallAge+=dt;a.pose=a.fallAge<.42?'fall':'down';continue;}
   const kit=gear[a.id];
   const d=dist(a.pos,player),h={x:(player.x-a.pos.x)/(d||1),z:(player.z-a.pos.z)/(d||1)};
   if(a.daze>0){a.daze-=dt;a.pose='recoil';continue;}
   a.heading=h;
   if(clock<a.swingUntil){
    a.pose='shove';a.progress=1-(a.swingUntil-clock)/.24;
    if(a.progress>=.25&&!a.swingDone){
     a.swingDone=true;
     if(d<=kit.reach&&Math.abs(player.z-a.pos.z)<.77)hit=Math.max(hit,kit.damage);
    }
    continue;
   }
   if(a.tell){
    if(clock<a.tell){a.pose='windup';a.progress=1-(a.tell-clock)/kit.warning;continue;}
    a.tell=0;a.pose='shove';a.swingUntil=clock+.24;a.swingDone=false;a.ready=clock+1.05+a.id*.19;
    continue;
   }
   if(d<kit.reach-.14&&Math.abs(player.z-a.pos.z)<.62&&clock>=a.ready&&clock>=due){
    a.tell=clock+kit.warning;due=a.tell+.27;a.pose='windup';continue;
   }
   if(d>.88){
    const flank=a.id===1&&actors[0].hp&&d>1.68?Math.max(alley.minZ+.28,player.z-.60):player.z;
    const fx=player.x-a.pos.x,fz=flank-a.pos.z,l=Math.hypot(fx,fz)||1;
    const speed=(a.id===0?2.55:2.40)*dt,x=a.pos.x+fx/l*speed,z=a.pos.z+fz/l*speed;
    if(flat(x,a.pos.z)&&!actors.some(o=>o!==a&&o.hp&&dist(o.pos,{x,z:a.pos.z})<.47)){a.pos.x=x;a.moving=true;}
    if(flat(a.pos.x,z)&&!actors.some(o=>o!==a&&o.hp&&dist(o.pos,{x:a.pos.x,z})<.47)){a.pos.z=z;a.moving=true;}
   }
   a.pose=a.moving?'walk':'idle';
  }
  return hit;
 }
 function strike(player,h,kind,clear=()=>true,targetId=null){
  const cfg=moves[kind];if(!cfg)return [];
  const hits=actors.filter(a=>{
   const dx=a.pos.x-player.x,dz=a.pos.z-player.z,d=Math.hypot(dx,dz)||.01;
   return a.hp>0&&(targetId==null||a.id===targetId)&&d<=cfg.r&&(d<.50||((dx*h.x+dz*h.z)/d>.30&&Math.abs(dx*h.z-dz*h.x)<.83));
  }).sort((a,b)=>dist(a.pos,player)-dist(b.pos,player)).slice(0,kind==='kick'?2:1);
  for(const a of hits){
   a.hp=Math.max(0,a.hp-cfg.damage);
   if(a.hp&&a.tell&&a.tell-clock<.17&&kind!=='stone'&&kind!=='grapple')continue;
   a.tell=0;a.swingUntil=0;a.daze=kind==='stone'?.61:.24;
   const shove=kind==='grapple'?.37:.16;
   const x=clamp(a.pos.x+h.x*shove,alley.minX+.27,alley.maxX-.27);
   const z=clamp(a.pos.z+h.z*shove,alley.minZ+.27,alley.maxZ-.27);
   if(clear(x,a.pos.z))a.pos.x=x;if(clear(a.pos.x,z))a.pos.z=z;
   if(!a.hp){
    a.fallAge=0;a.pose='fall';a.moving=false;
    const id=a.id===0?'pipe':'plank';loose.push({...a.pos,id,status:'ground',uses:arcadeItems[id].uses});
   }else a.pose='recoil';
  }
  return hits;
 }
 function itemAction(player){
  if(held)return {type:arcadeItems[held.id].action,item:held};
  const item=loose.filter(q=>q.status==='ground'&&dist(q,player)<.91).sort((a,b)=>dist(a,player)-dist(b,player))[0];
  return item?{type:'pickup',item}:null;
 }
 function pickup(player){
  const q=itemAction(player);if(q?.type!=='pickup')return false;
  held=q.item;held.status='held';return true;
 }
 function drop(player){
  if(!held)return false;Object.assign(held,{x:player.x,z:player.z,status:'ground'});held=null;return true;
 }
 function tool(player,h,flat){
  if(!held||arcadeItems[held.id].action!=='swing')return [];
  const hits=strike(player,h,held.id,flat);held.uses--;
  if(held.uses<=0){held.status='used';held=null;}
  return hits;
 }
 function throwStone(player,h,hand){
  if(!held||arcadeItems[held.id].action!=='throw')return false;
  const item=held,range=arcadeItems[item.id].reach;
  const facing=a=>((a.pos.x-player.x)*h.x+(a.pos.z-player.z)*h.z)/(dist(a.pos,player)||1);
  const target=actors.filter(a=>a.hp&&dist(a.pos,player)<=range-.15&&facing(a)>.28)
   .sort((a,b)=>dist(a.pos,player)-dist(b.pos,player))[0];
  shot={id:item.id,from:{...player},hand:hand??{...player,y:.77},to:target?{...target.pos}:{x:player.x+h.x*3.4,z:player.z+h.z*3.4},age:0,duration:.36};
  item.status='used';held=null;return true;
 }
 return {get actors(){return actors;},get cleared(){return actors.every(a=>a.hp===0);},
  get stone(){return stone;},get shot(){return shot;},get impact(){return impact;},get loose(){return loose;},get held(){return held;},
  itemAction,stoneAction(player){const a=itemAction(player);return a?.item.id==='stone'?a.type:null;},pickup,drop,tool,throwStone,strike,update,reset};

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
 const groundArt=new Map();
 function sprite(id,projectile=false){
  const t=new B.DynamicTexture('Oggetto arcade · '+id,{width:80,height:80},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
  t.hasAlpha=true;paintObject(t.getContext(),id,id==='stone'||id==='pulse'?40:30,40,0,id==='stone'?2:1);t.update(true);
  const m=new B.StandardMaterial('Oggetto arcade · '+id,scene);m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=B.Color3.White();m.disableLighting=true;m.backFaceCulling=false;m.alphaCutOff=.32;m.transparencyMode=1;
  const sizes={stone:.41,pipe:.73,plank:.74,pulse:.56},size=sizes[id];
  const q=B.MeshBuilder.CreatePlane('Sprite · '+id,{size},scene);q.parent=root;q.material=m;q.isPickable=false;
  if(projectile)q.billboardMode=B.Mesh.BILLBOARDMODE_ALL;else q.rotation.x=Math.PI*.42;
  q.setEnabled(false);return q;
 }
 for(const id of Object.keys(arcadeItems))groundArt.set(id,{ground:sprite(id),flight:arcadeItems[id].action==='throw'?sprite(id,true):null});
 const token=B.MeshBuilder.CreateTorus('Segnale raccolta arcade',{diameter:.40,thickness:.025,tessellation:14},scene);token.parent=root;token.material=ringMaterial;token.isPickable=false;token.setEnabled(false);
 const flash=B.MeshBuilder.CreateTorus('Conferma impatto oggetto',{diameter:.46,thickness:.065,tessellation:14},scene);flash.parent=root;flash.material=ringMaterial;flash.isPickable=false;flash.rotation.x=Math.PI*.42;flash.setEnabled(false);
 function drawLoot(player,enabled){
  const s=logic.shot,hit=logic.impact;
  let nearest=null;
  for(const [id,art] of groundArt){
   const q=enabled&&logic.loose.find(x=>x.id===id&&x.status==='ground');
   art.ground.setEnabled(!!q);if(q){
    art.ground.position.set(q.x,.19,q.z);art.ground.rotation.z=id==='plank'?-.44:.26;
    if(!nearest||dist(q,player)<dist(nearest,player))nearest=q;
   }
   if(!art.flight)continue;
   const move=enabled&&s?.id===id;art.flight.setEnabled(move);
   if(move){const t=Math.min(1,s.age/s.duration),x=s.hand.x+(s.to.x-s.hand.x)*t,z=s.hand.z+(s.to.z-s.hand.z)*t;
    art.flight.position.set(x,s.hand.y+(.83-s.hand.y)*t+Math.sin(Math.PI*t)*.35,z);art.flight.rotation.z=t*9;}
  }
  token.setEnabled(!!nearest);
  if(nearest)token.position.set(nearest.x,.117,nearest.z);
  flash.setEnabled(enabled&&hit?.hits>0);
  if(enabled&&hit?.hits>0)flash.position.set(hit.x,.83,hit.z);
 }
 function passers(dt,clear,player){
  root.setEnabled(true);
  for(const [i,a] of logic.actors.entries()){
   const d=dist(a.pos,player),pace=(i===0?1.26:1.16)*dt;
   const aimZ=Math.max(-5.07,Math.min(-4.46,player.z));
   const dx=player.x-a.pos.x,dz=aimZ-a.pos.z,l=Math.hypot(dx,dz)||1;
   let move=false;
   for(const [x,z] of [[a.pos.x+dx/l*pace,a.pos.z+dz/l*pace],[a.pos.x+Math.sign(dx)*pace,a.pos.z],[a.pos.x,a.pos.z+pace],[a.pos.x,a.pos.z-pace]]){
    if(d>1.22&&clear(x,z)&&logic.actors.every(o=>o===a||dist(o.pos,{x,z})>.66)){
     if(dist(a.pos,{x,z})<.0001)continue;
     a.heading={x:(x-a.pos.x)/pace,z:(z-a.pos.z)/pace};a.pos.x=x;a.pos.z=z;move=true;break;
    }
   }
   if(!tops[i].mesh.isEnabled())tops[i].setEnabled(true);tops[i].update({...a.pos,y:.20},a.heading,move,i===0?2:3);
  }
 }
 function draw(player,heading,active){
  root.setEnabled(true);
  for(const q of tops)q.setEnabled(false);
  drawLoot(player,active);
  for(const [i,a] of logic.actors.entries()){
   const q=avatars[i];q.setEnabled(true);
   const item=active&&a.hp>0?(i===0?'pipe':'plank'):null;
   q.update({...a.pos,y:.12},a.heading,a.moving,a.pose,a.pose==='fall'?a.fallAge/.42:a.progress,item);
   rings[i].setEnabled(a.pose==='windup');rings[i].position.set(a.pos.x,.14,a.pos.z);
   prone[i].setEnabled(false);
  }
 }
 function overhead(){
  root.setEnabled(true);drawLoot(null,false);
  for(const q of tops)q.setEnabled(false);
  for(const [i,a] of logic.actors.entries()){
   avatars[i].setEnabled(false);rings[i].setEnabled(false);
   const p=prone[i];p.update(a.pos,a.heading,false,i);p.setEnabled(true);
  }
 }
 function reset(spawns,loot){root.setEnabled(false);for(const v of avatars)v.setEnabled(false);drawLoot(null,false);for(const q of tops)q.setEnabled(false);logic.reset(spawns,loot);for(const p of prone)p.setEnabled(false);}
 reset();
 return {root,art,logic,draw,overhead,passers,reset};
}
