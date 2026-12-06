import {createAuroraCast} from './aurora-cast.mjs?v=r28';
import {createAmbulanceActors} from './ambulance-actors.mjs?v=r14';
export const alley=Object.freeze({minX:-17.6,maxX:-9.40,minZ:-5.11,maxZ:-.96});
export const encounterX=-15.15;
export const alleyStart=Object.freeze({x:-15.3,z:-4.12});
export const goHomePoint=Object.freeze({x:-11.84,z:-5.18,label:'Casa'});
const starting=[{x:-13.65,z:-4.16},{x:-12.50,z:-3.24}];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const moves={punch:{r:1.55,damage:20},kick:{r:1.79,damage:24},grapple:{r:1.28,damage:31}};
export function createAlleyLogic(){
 let actors=[],clock=0,due=0;
 function reset(){
  clock=0;due=.30;actors=starting.map((p,id)=>({id,pos:{...p},heading:{x:-1,z:0},hp:42,pose:'idle',daze:0,tell:0,ready:.16+id*.43,moving:false,fallAge:0}));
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
    a.tell=clock+.43;due=clock+.62;a.pose='windup';continue;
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
 function strike(player,h,kind){
  const cfg=moves[kind];if(!cfg)return [];
  const hits=actors.filter(a=>{
   const dx=a.pos.x-player.x,dz=a.pos.z-player.z,d=Math.hypot(dx,dz)||.01;
   return a.hp>0&&d<=cfg.r&&(d<.50||((dx*h.x+dz*h.z)/d>.30&&Math.abs(dx*h.z-dz*h.x)<.83));
  }).sort((a,b)=>dist(a.pos,player)-dist(b.pos,player)).slice(0,kind==='kick'?2:1);
  for(const a of hits){
   a.hp=Math.max(0,a.hp-cfg.damage);a.tell=0;a.daze=.34;
   const shove=kind==='grapple'?.37:.16;
   a.pos.x=clamp(a.pos.x+h.x*shove,alley.minX+.27,alley.maxX-.27);
   a.pos.z=clamp(a.pos.z+h.z*shove,alley.minZ+.27,alley.maxZ-.27);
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
 const art=avatars.map((avatar,i)=>({avatar,speaker:{...avatar.speaker,name:names[i],id:'alley-'+i}}));
 const proneFactory=createAmbulanceActors(B,scene),prone=names.map(()=>proneFactory.createProne());
 const ringMaterial=new B.StandardMaterial('Via Volta · preparazione attacco',scene);
 ringMaterial.emissiveColor=B.Color3.FromHexString('#f496dc');ringMaterial.disableLighting=true;
 const rings=names.map((n,i)=>{const ring=B.MeshBuilder.CreateTorus('Preavviso '+i,{diameter:.84,thickness:.045,tessellation:20},scene);
 ring.parent=root;ring.material=ringMaterial;ring.isPickable=false;return ring;});
 for(const v of [...avatars,...prone,...proneFactory.params,proneFactory.stretcher]){v.mesh.parent=root;v.setEnabled(false);}
 const logic=createAlleyLogic();
 function draw(){
  root.setEnabled(true);
  for(const [i,a] of logic.actors.entries()){
   const q=avatars[i];q.setEnabled(true);q.update({...a.pos,y:.12},a.heading,a.moving,a.pose,a.pose==='fall'?a.fallAge/.42:1);
   rings[i].setEnabled(a.pose==='windup');rings[i].position.set(a.pos.x,.14,a.pos.z);
   prone[i].setEnabled(false);
  }
 }
 function overhead(){
  root.setEnabled(true);
  for(const [i,a] of logic.actors.entries()){
   avatars[i].setEnabled(false);rings[i].setEnabled(false);
   const p=prone[i];p.update(a.pos,a.heading,false,i);p.setEnabled(true);
  }
 }
 function reset(){root.setEnabled(false);logic.reset();for(const p of prone)p.setEnabled(false);}
 reset();
 return {root,art,logic,draw,overhead,reset};
}
