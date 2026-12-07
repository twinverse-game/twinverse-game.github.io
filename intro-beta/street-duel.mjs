import {createAuroraCast} from './aurora-cast.mjs?v=r28';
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
const moves={punch:{r:1.55,damage:20},kick:{r:1.79,damage:24},grapple:{r:1.28,damage:31},stone:{r:4.15,damage:44}};
export function createAlleyLogic(){
 let actors=[],clock=0,due=0,stone=null,shot=null;
 function reset(spawns=starting,loot){
  clock=0;due=.30;stone=loot?{...loot,status:'ground'}:null;shot=null;actors=spawns.map((p,id)=>({id,pos:{...p},heading:{x:-1,z:0},hp:thugMaxHP[id],pose:'idle',daze:0,tell:0,ready:.16+id*.43,moving:false,fallAge:0,swingUntil:0,gear:gear[id].name}));
 }
 reset();
 function update(dt,player,flat){
  let hit=0;clock+=dt;
  if(shot){
   shot.age+=dt;
   if(shot.age>=shot.duration){
    const dx=shot.to.x-shot.from.x,dz=shot.to.z-shot.from.z,d=Math.hypot(dx,dz)||1;
    const target=actors.find(a=>a.hp&&dist(a.pos,shot.to)<.72);
    if(target)strike(shot.from,{x:dx/d,z:dz/d},'stone',flat,target.id);
    shot=null;
   }
  }
  for(const a of actors){
   a.moving=false;
   if(!a.hp){a.fallAge+=dt;a.pose=a.fallAge<.42?'fall':'down';continue;}
   const kit=gear[a.id];
   const d=dist(a.pos,player),h={x:(player.x-a.pos.x)/(d||1),z:(player.z-a.pos.z)/(d||1)};
   if(a.daze>0){a.daze-=dt;a.pose='recoil';continue;}
   a.heading=h;
   if(clock<a.swingUntil){a.pose='shove';continue;}
   if(a.tell){
    if(clock<a.tell){a.pose='windup';continue;}
    a.tell=0;a.pose='shove';a.swingUntil=clock+.20;a.ready=clock+1.05+a.id*.19;
    if(d<=kit.reach&&Math.abs(player.z-a.pos.z)<.77)hit=Math.max(hit,kit.damage);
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
   if(!a.hp){a.fallAge=0;a.pose='fall';a.moving=false;}else a.pose='recoil';
  }
  return hits;
 }
 function stoneAction(player){
  if(stone?.status==='held')return 'throw';
  return stone?.status==='ground'&&dist(stone,player)<.91?'pickup':null;
 }
 function pickup(player){
  if(stoneAction(player)!=='pickup')return false;
  stone.status='held';return true;
 }
 function throwStone(player,h){
  if(stone?.status!=='held')return false;
  const facing=a=>((a.pos.x-player.x)*h.x+(a.pos.z-player.z)*h.z)/(dist(a.pos,player)||1);
  const target=actors.filter(a=>a.hp&&dist(a.pos,player)<=4.0&&facing(a)>.28)
   .sort((a,b)=>dist(a.pos,player)-dist(b.pos,player))[0];
  shot={from:{...player},to:target?{...target.pos}:{x:player.x+h.x*3.4,z:player.z+h.z*3.4},age:0,duration:.32};
  stone.status='used';return true;
 }
 return {get actors(){return actors;},get cleared(){return actors.every(a=>a.hp===0);},
  get stone(){return stone;},get shot(){return shot;},stoneAction,pickup,throwStone,strike,update,reset};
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
 const makeMaterial=(name,color)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.FromHexString(color);m.emissiveColor=m.diffuseColor.scale(.60);m.specularColor=B.Color3.Black();return m;};
 const metals=[makeMaterial('Tubo · metallo grigio','#83858c'),makeMaterial('Asse · legno chiaro','#a98253')];
 const dark=[makeMaterial('Tubo · colletto','#404652'),makeMaterial('Asse · venature','#61462e')];
 function box(parent,name,w,h,d,m,x=0,y=0,z=0){
  const q=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);q.parent=parent;q.material=m;q.position.set(x,y,z);q.isPickable=false;return q;
 }
 const props=names.map((_,i)=>{
  const hub=new B.TransformNode(gear[i].name+' del teppista',scene);hub.parent=root;hub.setEnabled(false);
  if(!i){const q=B.MeshBuilder.CreateCylinder('Tubo metallico',{height:.79,diameter:.070,tessellation:8},scene);q.parent=hub;q.position.y=.26;q.material=metals[i];q.isPickable=false;
   for(const y of [-.11,.60])box(hub,'Bordo del tubo',.078,.034,.078,dark[i],0,y);}
  else{box(hub,'Asse di legno',.139,.95,.059,metals[i],0,.30);
   box(hub,'Venatura lunga',.011,.62,.002,dark[i],.025,.27,-.031);
   box(hub,'Venatura corta',.015,.22,.002,dark[i],-.039,.48,-.031);}
  return hub;
 });
 const rockMat=makeMaterial('Sasso · detrito','#a9a197');
 const rock=B.MeshBuilder.CreateSphere('Sasso raccoglibile',{diameter:.245,segments:3},scene);rock.parent=root;rock.material=rockMat;rock.scaling.set(1.20,.69,.87);rock.isPickable=false;rock.setEnabled(false);
 const token=B.MeshBuilder.CreateTorus('Segnale del sasso',{diameter:.44,thickness:.025,tessellation:14},scene);token.parent=root;token.material=ringMaterial;token.isPickable=false;token.setEnabled(false);
 function drawLoot(player,heading,enabled){
  const q=logic.stone,s=logic.shot;
  const shown=enabled&&(!!s||(q?.status==='ground'||q?.status==='held'));
  rock.setEnabled(shown);token.setEnabled(enabled&&q?.status==='ground');
  if(!shown)return;
  if(s){const t=Math.min(1,s.age/s.duration),x=s.from.x+(s.to.x-s.from.x)*t,z=s.from.z+(s.to.z-s.from.z)*t;
   rock.position.set(x,.76+Math.sin(Math.PI*t)*.46,z);rock.rotation.z=t*9;}
  else if(q.status==='held'){rock.position.set(player.x+(heading.x<0?-.22:.22),.78,player.z-.06);rock.rotation.z=0;}
  else {rock.position.set(q.x,.20,q.z);rock.rotation.z=.35;token.position.set(q.x,.12,q.z);}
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
  drawLoot(player,heading,active);
  for(const [i,a] of logic.actors.entries()){
   const q=avatars[i];q.setEnabled(true);q.update({...a.pos,y:.12},a.heading,a.moving,a.pose,a.pose==='fall'?a.fallAge/.42:1);
   const prop=props[i],sign=a.heading.x<-.14?-1:a.heading.x>.14?1:prop.metadata?.sign??1;
   prop.metadata={sign};prop.setEnabled(active&&a.hp>0);
   const swing=a.pose==='shove',up=a.pose==='windup',step=a.moving?Math.sin((q.mesh.metadata?.frame??0)*Math.PI/6)*.035:0;
   prop.position.set(a.pos.x+sign*(swing?.33:up?.13:.19),.79+step+(up?.30:0),a.pos.z-.10);
   prop.rotation.z=sign*(swing?-1.35:up?.58:-.27);
   rings[i].setEnabled(a.pose==='windup');rings[i].position.set(a.pos.x,.14,a.pos.z);
   prone[i].setEnabled(false);
  }
 }
 function overhead(){
  root.setEnabled(true);drawLoot(null,null,false);for(const q of props)q.setEnabled(false);
  for(const q of tops)q.setEnabled(false);
  for(const [i,a] of logic.actors.entries()){
   avatars[i].setEnabled(false);rings[i].setEnabled(false);
   const p=prone[i];p.update(a.pos,a.heading,false,i);p.setEnabled(true);
  }
 }
 function reset(spawns,loot){root.setEnabled(false);for(const v of avatars)v.setEnabled(false);for(const q of props)q.setEnabled(false);drawLoot(null,null,false);for(const q of tops)q.setEnabled(false);logic.reset(spawns,loot);for(const p of prone)p.setEnabled(false);}
 reset();
 return {root,art,logic,draw,overhead,passers,reset};
}
