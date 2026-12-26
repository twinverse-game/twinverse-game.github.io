import {ALLEY,HOME} from './fonte-viva-story-r132.mjs?v=r138';
import {arcadeItems,paintObject} from './street-object-art.mjs?v=r64';
import {createViaVoltaSprite} from './via-volta-sprites.mjs?v=r138';
import {createVoltaOverhead} from './via-volta-overhead.mjs?v=r138';
export const alley=ALLEY;
export const goHomePoint=Object.freeze({x:HOME.x,z:HOME.z,label:'Casa'});
export const approachRadius=10.4,contactRadius=5.8;
const starting=[{x:alley.minX+3.1,z:alley.lane},{x:alley.maxX-1.6,z:alley.lane+.10}];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const strip=({x,z})=>({x,z});
export function nearHome(player,r=contactRadius){return dist(player,goHomePoint)<=r;}
// Sample actual pavement and curb. Only actors connected to the spawn
// component are eligible; positions are tested against live car footprints.
export function planAlleyEntry(player,clear,rng=Math.random,spawnClear=clear,staged=false){
 const points=[];
 for(let ix=0;ix<=36;ix++)for(let iz=0;iz<=14;iz++){
  const x=alley.minX+.26+ix*.25,z=alley.minZ+.25+iz*.23;
  if(clear(x,z))points.push({x,z,ix,iz});
 }
 const anchors=points.filter(q=>q.z<=alley.lane+.16&&(staged?q.x<=alley.minX+3.0:q.x>=alley.minX+2.2)&&spawnClear(q.x,q.z))
  .sort((a,b)=>staged?Math.abs(a.x-(alley.minX+1))-Math.abs(b.x-(alley.minX+1))||Math.abs(a.z-alley.lane)-Math.abs(b.z-alley.lane):dist(a,player)-dist(b,player));
 const cells=new Map(points.map(q=>[q.ix+':'+q.iz,q]));
 const scanned=new Set();
 for(const p of anchors){
  if(!staged&&scanned.has(p))continue;
  const queue=[p],seen=new Set(queue);
  for(let i=0;i<queue.length;i++){
   const q=queue[i];scanned.add(q);
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const n=cells.get((q.ix+a)+':'+(q.iz+b));
    if(n&&!seen.has(n)&&clear((n.x+q.x)/2,(n.z+q.z)/2)){seen.add(n);queue.push(n);}
   }
  }
  const eligible=queue.filter(q=>q.z<=alley.lane+.16&&(!staged||q.x>p.x+1.30)&&dist(q,p)>1.10&&spawnClear(q.x,q.z));
  const score=q=>Math.abs(dist(q,p)-2.15)+dist(q,goHomePoint)*.22+rng()*.52;
  const ordered=eligible.map(q=>({q,k:score(q)})).sort((a,b)=>a.k-b.k).map(x=>x.q);
  for(const a of ordered){
   const b=(!staged&&ordered.find(q=>dist(a,q)>=1.18&&(a.x-p.x)*(q.x-p.x)<0))||ordered.find(q=>dist(a,q)>=1.18);
   if(!b)continue;
   const stone=queue.filter(q=>(!staged||q.x>p.x+.45)&&dist(q,p)>.40&&dist(q,p)<1.50&&dist(q,a)>.65&&dist(q,b)>.65)
    .sort((u,v)=>Math.abs(dist(u,p)-.92)-Math.abs(dist(v,p)-.92))[0]??p;
   return {player:strip(p),spawns:[strip(a),strip(b)],stone:strip(stone)};
  }
 }
 return null;
}
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export const thugMaxHP=Object.freeze([160,184]);
// Demo 6: short 85 ms A+B window, 290 ms punch and 340 ms kick.
export const streetTiming=Object.freeze({
 punch:{active:.065,end:.29,row:0},kick:{active:.08,end:.34,row:2},grapple:{active:.19,end:.55,row:3}
});
export const streetReaction=Object.freeze({
 light:{end:.14,travel:.12,push:.12},
 medium:{end:.24,travel:.18,push:.43},
 heavy:{end:.90,travel:.29,push:.82}
});
export function streetKnockback(pos,dir,level,elapsed,dt,clear){
 const r=streetReaction[level],t=clamp(elapsed/r.travel,0,1),prev=clamp((elapsed-dt)/r.travel,0,1);
 const step=r.push*((1-prev)**2-(1-t)**2);
 // Split motion into short steps so a recoil cannot jump through a parked car or a wall.
 const n=Math.max(1,Math.ceil(step/.055));
 for(let i=0;i<n;i++){
  const x=pos.x+dir.x*step/n,z=pos.z+dir.z*step/n;
  if(clear(x,pos.z))pos.x=x;
  if(clear(pos.x,z))pos.z=z;
 }
}
// Distinct R39 sequences; the impact marker is within the authored contact cell.
export const thugAttacks=Object.freeze([
 [{variant:0,name:'diretto',damage:15,reach:1.84,warning:.44,level:'medium',swing:.26,contact:.13,width:.63},
  {variant:1,name:'spazzata bassa',damage:15,reach:1.75,warning:.66,level:'heavy',swing:.33,contact:.31,width:.57}],
 [{variant:0,name:'diretto',damage:18,reach:1.85,warning:.45,level:'medium',swing:.24,contact:.12,width:.61},
  {variant:1,name:'fendente dall’alto',damage:18,reach:1.96,warning:.66,level:'heavy',swing:.32,contact:.33,width:.60}]
]);
const moves={punch:{r:1.55,damage:20,level:'light'},kick:{r:1.79,damage:24,level:'medium'},grapple:{r:1.28,damage:31,level:'heavy'},...Object.fromEntries(Object.entries(arcadeItems).map(([id,item])=>[id,{r:item.reach,damage:item.damage,level:id==='pipe'?'medium':'heavy'}]))};
const approach=(a,b)=>{const d=dist(a,b)||1;return {x:(b.x-a.x)/d,z:(b.z-a.z)/d};};
const slide=(towards,a,dt,flat,actors,speed)=>{
 const dir=approach(a.pos,towards),step=Math.min(dist(a.pos,towards),speed*dt);
 const free=(x,z)=>flat(x,z)&&actors.every(o=>o===a||!o.hp||dist(o.pos,{x,z})>.59);
 const x=a.pos.x+dir.x*step,z=a.pos.z+dir.z*step;
 const old={...a.pos};
 if(free(x,a.pos.z))a.pos.x=x;
 if(free(a.pos.x,z))a.pos.z=z;
 a.moving=dist(old,a.pos)>.001;
};
const unarmedAttacks=[
 [{variant:0,name:'jab',damage:10,reach:1.35,warning:.40,level:'light',swing:.26,contact:.13,width:.55},
  {variant:1,name:'gancio',damage:12,reach:1.43,warning:.48,level:'medium',swing:.27,contact:.29,width:.54}],
 [{variant:0,name:'jab',damage:10,reach:1.36,warning:.41,level:'light',swing:.24,contact:.12,width:.55},
  {variant:1,name:'gancio',damage:12,reach:1.46,warning:.49,level:'medium',swing:.28,contact:.29,width:.54}]
];
export const viaVoltaLeftLimit=(actors)=>Math.min(Infinity,...actors.filter(a=>a.hp).map(a=>a.pos.x-.22));
export function createAlleyLogic({playerLeft=false}={}){
 let actors=[],clock=0,due=0,stone=null,shot=null,loose=[],held=null,impact=null,nextAttacker=0,lastThreat=null;
 function reset(spawns=starting,loot){
  clock=0;due=1.20;nextAttacker=0;lastThreat=null;const initial=loot?{...loot,id:arcadeItems[loot.id]?loot.id:'stone',status:'ground'}:null;
  stone=initial?.id==='stone'?initial:null;shot=null;loose=initial?[initial]:[];held=null;impact=null;actors=spawns.map((p,id)=>({id,pos:{...p},heading:{x:-1,z:0},hp:thugMaxHP[id],pose:'idle',reaction:null,tell:0,ready:1.18+id*.37,moving:false,fallAge:0,swingUntil:0,swingDone:false,progress:0,variant:id,nextVariant:id,armed:true,gear:id===0?'Tubo':'Asse'}));
 }
 reset();
 function update(dt,player,flat){
  let hit=0;lastThreat=null;clock+=dt;if(impact&&clock>impact.end)impact=null;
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
   if(a.reaction){
    const r=a.reaction;r.age+=dt;
    streetKnockback(a.pos,r.dir,r.level,r.age,dt,(x,z)=>(!playerLeft||x>player.x+.21)&&flat(x,z)&&actors.every(o=>o===a||!o.hp||dist(o.pos,{x,z})>.50));
    if(r.level==='heavy'){
     a.fallAge=r.age;
     a.pose=r.age<(r.trip?.47:.33)?'fall':!a.hp||r.age<.55?'down':'recover';
     a.progress=a.pose==='fall'?r.age/(r.trip?.47:.33):a.pose==='recover'?clamp((r.age-.55)/.35,0,1):0;
    }else{
     a.pose=r.level==='medium'?'stagger':'recoil';a.progress=r.age/streetReaction[r.level].end;
    }
    if(r.age>=streetReaction[r.level].end)a.reaction=null;
    continue;
   }
   if(!a.hp){a.pose='down';continue;}
   const choices=(a.armed?thugAttacks:unarmedAttacks)[a.id],kit=choices[a.variant],d=dist(a.pos,player),h=approach(a.pos,player);
   if(clock<a.swingUntil){
    a.pose='shove';a.progress=1-(a.swingUntil-clock)/kit.swing;
    if(a.progress>=kit.contact&&!a.swingDone){
     a.swingDone=true;
     if(d<=kit.reach&&Math.abs(player.z-a.pos.z)<kit.width&&(d<.48||h.x*a.heading.x+h.z*a.heading.z>.63)){
      hit=kit.damage;lastThreat={level:kit.level,dir:h,attacker:a.id,move:kit.name};
     }
    }
    continue;
   }
   if(a.tell){
    if(clock<a.tell){a.pose='windup';a.progress=1-(a.tell-clock)/kit.warning;continue;}
    a.tell=0;a.pose='shove';a.swingUntil=clock+kit.swing;a.swingDone=false;a.ready=clock+2.55;
    continue;
   }
   const partner=actors.find(o=>o!==a&&o.hp),isLead=!partner||nextAttacker===a.id;
   const primed=isLead&&clock>=a.ready&&clock>=due;
   a.heading=h;
   const upcoming=choices[a.nextVariant];
   if(primed&&d<upcoming.reach-.13&&Math.abs(player.z-a.pos.z)<.49){
    a.variant=a.nextVariant;a.nextVariant=1-a.nextVariant;
    a.tell=clock+upcoming.warning;due=a.tell+1.54;nextAttacker=partner?.id??a.id;a.pose='windup';continue;
   }
   // While the lead closes in, the other opponent changes lane, backs off
   // and circles at the edge of reach instead of stacking on the same spot.
   const side=!playerLeft&&a.pos.x<player.x?-1:1,beat=clock*2.15+a.id*2.6;
   const offset=primed?.97:(isLead?1.52:2.55)+Math.sin(beat)*.33;
   let desiredZ=primed?player.z:player.z+Math.cos(beat)*(isLead?.37:.69);
   // On a single side, the two fighters use different lanes to exchange
   // places rather than blocking each other while one waits for their turn.
   if(playerLeft&&partner){
    const sameLane=Math.abs(a.pos.z-partner.pos.z)<.65;
    const blocked=(a.pos.x-partner.pos.x)*(player.x+offset-partner.pos.x)<0;
    if((sameLane&&blocked)||!isLead){
     const low=alley.minZ+.27,high=alley.maxZ-.27;
     const lane=partner.pos.z<(low+high)*.5?high:low;
     desiredZ=lane;
    }
   }
   const target={x:clamp(player.x+side*offset,alley.minX+.26,alley.maxX-.26),z:clamp(desiredZ,alley.minZ+.27,alley.maxZ-.27)};
   const open=(x,z)=>(!playerLeft||x>player.x+.21)&&flat(x,z);
   if(dist(a.pos,target)>.075){
    slide(target,a,dt,open,actors,primed?2.85:2.22);
    if(playerLeft&&!a.moving){
     const sidesteps=[alley.minZ+.28,alley.maxZ-.28].sort((x,y)=>Math.abs(y-(partner?.pos.z??player.z))-Math.abs(x-(partner?.pos.z??player.z)));
     for(const z of sidesteps){slide({x:a.pos.x,z},a,dt,open,actors,2.4);if(a.moving)break;}
    }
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
   const level=a.hp?cfg.level:'heavy',before={...a.pos};
   // Even a light strike cancels a held wind-up. The global cadence still applies.
   a.tell=0;a.swingUntil=0;a.moving=false;a.progress=0;
   a.ready=Math.max(a.ready,clock+streetReaction[level].end+.20);
   // If the scheduled attacker is hit, give the mobile partner the next turn.
   if(nextAttacker===a.id&&actors.some(o=>o!==a&&o.hp))nextAttacker=1-a.id;
   a.reaction={level,dir:approach(player,a.pos),age:0,trip:kind==='grapple'};
   a.pose=level==='heavy'?'fall':level==='medium'?'stagger':'recoil';a.fallAge=0;
   if(level==='heavy'&&a.armed){
    const id=a.id===0?'pipe':'plank';loose.push({...before,id,status:'ground',uses:arcadeItems[id].uses});a.armed=false;
   }
  }
  return hits;
 }
 function itemAction(player){
  if(held)return {type:arcadeItems[held.id].action,item:held};
  const item=loose.filter(q=>q.status==='ground'&&dist(q,player)<=1.11).sort((a,b)=>dist(a,player)-dist(b,player))[0];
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
 return {get lastThreat(){return lastThreat;},get actors(){return actors;},get cleared(){return actors.every(a=>a.hp===0);},
  get stone(){return stone;},get shot(){return shot;},get impact(){return impact;},get loose(){return loose;},get held(){return held;},
  itemAction,stoneAction(player){const a=itemAction(player);return a?.item.id==='stone'?a.type:null;},pickup,drop,tool,throwStone,strike,update,reset};

}

export function createAlleyEncounter(B,scene,town,{body,kits,overhead:overheadAtlas,overheadGear}){
 const root=new B.TransformNode('Via Nikola Tesla · incontro sul marciapiede',scene);root.parent=town.root;
 const avatars=body.map((sheet,id)=>createViaVoltaSprite(B,scene,sheet,id,kits[id]));
 const names=['Giulio','Ginetto'];
 const tops=names.map((_,i)=>createVoltaOverhead(B,scene,overheadAtlas,i,false,overheadGear));
 for(const q of tops)q.mesh.parent=root;
 const art=avatars.map((avatar,i)=>({avatar,speaker:{portrait:'./via-volta-r77-'+(i?'asse':'tubo')+'-volto.webp',name:names[i],id:'alley-'+i}}));
 const prone=names.map((_,i)=>createVoltaOverhead(B,scene,overheadAtlas,i,true));
 const ringMaterial=new B.StandardMaterial('Via Nikola Tesla · preparazione attacco',scene);
 ringMaterial.emissiveColor=B.Color3.FromHexString('#f496dc');ringMaterial.disableLighting=true;
 const rings=names.map((n,i)=>{const ring=B.MeshBuilder.CreateTorus('Preavviso '+i,{diameter:.84,thickness:.045,tessellation:20},scene);
 ring.parent=root;ring.material=ringMaterial;ring.isPickable=false;return ring;});
 for(const v of [...avatars,...prone]){v.mesh.parent=root;v.setEnabled(false);}
 const logic=createAlleyLogic({playerLeft:true});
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
 const token=B.MeshBuilder.CreateTorus('Segnale raccolta arcade',{diameter:.65,thickness:.047,tessellation:14},scene);token.parent=root;token.material=ringMaterial;token.isPickable=false;token.setEnabled(false);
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
   const aimZ=Math.max(alley.minZ+.3,Math.min(alley.lane+.15,player.z));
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
   const tr=a.reaction?.trip?a.reaction.age:1.0,
    lift=tr<.25?.14*Math.sin(Math.PI*tr/.25):tr<.47?.08*Math.sin(Math.PI*(tr-.25)/.22):0;
   q.update({...a.pos,y:.12+lift},a.heading,a.moving,a.pose,a.progress,a.variant,a.armed);
   rings[i].setEnabled(a.pose==='windup'&&!a.armed);rings[i].position.set(a.pos.x,.14,a.pos.z);
   prone[i].setEnabled(false);
  }
 }
 function overhead(){
  root.setEnabled(true);drawLoot(null,false);
  for(const q of tops)q.setEnabled(false);
  for(const [i,a] of logic.actors.entries()){
   avatars[i].setEnabled(false);rings[i].setEnabled(false);
   prone[i].setEnabled(false);
  }
 }
 function reset(spawns,loot){root.setEnabled(false);for(const v of avatars)v.setEnabled(false);drawLoot(null,false);for(const q of tops)q.setEnabled(false);logic.reset(spawns,loot);for(const p of prone)p.setEnabled(false);}
 reset();
 return {root,art,logic,draw,overhead,prone,passers,reset};
}
