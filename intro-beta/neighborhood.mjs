import {AURORA_TRAFFIC_LOOP,AURORA_SHORT_STOPS,createAuroraRoute} from './fonteviva-aurora-r138.mjs?v=r138';
import {attachFonteviva,fonteParking,fonteTrafficLoops,fonteAmbulanceBase} from './fonteviva-r130.mjs?v=r138';
import {HOME,AURORA,RESCUE} from './fonte-viva-story-r132.mjs?v=r138';
import {createRoundedRoute,vehicleFootprint} from './driving.mjs?v=r138';
import {attachCarArt,smokeForCar} from './neighborhood-art.mjs?v=r35';
/** The entire playable city uses the original OSM geography at metre scale. */
export function createNeighborhood(B,scene){
 const root=new B.TransformNode('Fonteviva',scene),solids=[],props=[],decor=[],parked=[];
 const spawn={x:HOME.x,z:HOME.z},destination=AURORA,hospital=RESCUE;
 let town;
 const C=n=>B.Color3.FromHexString(n);
 const material=(name,base,emission)=>{const m=new B.StandardMaterial(name,scene);m.diffuseColor=C(base);m.specularColor=B.Color3.Black();if(emission)m.emissiveColor=C(emission);return m;};
 const box=(name,x,y,z,w,h,d,m,parent)=>{const o=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.parent=parent;o.material=m;o.isPickable=false;return o;};
 const rubber=material('Pneumatici','#242728','#121317');
 function carModel(name,color,x,z,yaw,kind='hatch',paintStyle,defer=false){
  const group=new B.TransformNode(name,scene),own=name==='Utilitaria di Ignazio';
  const d=kind==='van'?4.03:kind==='sedan'?3.76:3.37,w=kind==='van'?1.81:1.55;
  group.parent=root;group.position.set(x,.043,z);group.rotation.y=yaw;
  const base={mesh:group,x,z,yaw,kind,bounds:{minX:x-(Math.abs(Math.sin(yaw))>.5?d:w)*.5,maxX:x+(Math.abs(Math.sin(yaw))>.5?d:w)*.5,minZ:z-(Math.abs(Math.sin(yaw))>.5?w:d)*.5,maxZ:z+(Math.abs(Math.sin(yaw))>.5?w:d)*.5}};
  let art=null,damage=0,opening=0,doorSide=-1;
  const build=()=>{
   if(art)return art;
   const visual=new B.TransformNode(name+' · carrozzeria',scene),batches=new Map(),paintMaterial=material('Vernice '+name,color,C(color).scale(.23).toHexString());
   const parts=(suffix,lx,y,lz,a,b,c,m)=>{const part=box(name+' '+suffix,lx,y,lz,a,b,c,m,visual);if(!batches.has(m))batches.set(m,[]);batches.get(m).push(part);};
   parts('scocca',0,.41,0,w*.81,.38,d*.83,paintMaterial);parts('cofano',0,.615,d*.259,w*.76,.14,d*.31,paintMaterial);
   if(kind==='van')parts('vano basso',0,.69,-.46,w*.82,.48,2.31,paintMaterial);else parts('portellone basso',0,.63,-d*.316,w*.74,.15,d*.21,paintMaterial);
   for(const s of [-1,1])for(const k of [-1,1])parts('gomma',k*w*.394,.20,s*d*.285,.21,.38,.43,rubber);
   for(const [m,list] of batches){const merged=list.length>1?B.Mesh.MergeMeshes(list,true,true,undefined,false,false):list[0];if(merged){merged.material=m;merged.parent=visual;merged.isPickable=false;}}
   art=attachCarArt(B,scene,visual,kind,own,w,d,paintStyle);visual.parent=group;art.setDamage(damage);art.setDoor(opening,doorSide);return art;
  };
  if(!defer)return {...base,...build()};
  // Everything physical is available from the start; only the expensive sprite,
  // profiles and animated doors are created when approaching the parking lot.
  const doorAccess=(which=-1)=>({x:(which>0?1:-1)*w*.88,z:d*.04});
  return {...base,ensureArt:build,driverAccess:doorAccess(),doorAccess,
   setDamage(value){damage=value;art?.setDamage(value);},getDamage:()=>damage,
   setDoor(value,side=-1){opening=value;doorSide=side;if(value>.035)build();art?.setDoor(value,side);},getDoor:()=>opening,getDoorSide:()=>doorSide,
   setSideView(value,hidden=false){if(!hidden)build();art?.setSideView(value,hidden);}};
 }
 const ownCar=carModel('Utilitaria di Ignazio','#33383d',HOME.park.x,HOME.park.z,HOME.park.yaw),rescueBase=fonteAmbulanceBase();
 const places=fonteParking(120);
 for(const [i,p] of places.entries()){
  const name=i===0?'Berlina del vicino':i===1?'Utilitaria del bar':['Berlina del paese','Utilitaria del paese','Familiare parcheggiata','Compatta del quartiere'][i%4]+' '+(i+1),colors=['#626b60','#77766a','#71645d','#585f69'];
  parked.push({...carModel(name,colors[i%4],p.p[0],p.p[1],p.yaw,i%2?'hatch':'sedan',['sedan','blue','teal','hatch','ivory','wine'][i%6],true),name,parkingSlot:p.id,kind:i%2?'hatch':'sedan',inspect:'Una vettura parcheggiata a Fonteviva.'});
 }
 // Quick-stop cars outside Aurora. Each faces its own right-hand kerb;
 // deliberate narrowing without blocking either story parking pose.
 const coffeeStops=AURORA_SHORT_STOPS;
 const hazardMaterial=material('Indicatori arancio · sosta breve','#ed9b37','#ffbe65');
 const shortStops=coffeeStops.map((p,i)=>{
  const name='Sosta breve Aurora '+(i+1),car={...carModel(name,p.color,p.x,p.z,p.yaw,'hatch',p.style,true),name,kind:'hatch',shortStop:true,inspect:'Una macchina accostata con le quattro frecce.'};
  const lights=[];for(const x of [-.54,.54])for(const z of [-1.60,1.60]){
   const light=box('Indicatore di emergenza '+name,x,1.005,z,.19,.035,.15,hazardMaterial,car.mesh);light.setEnabled(false);lights.push(light);
  }
  let elapsed=p.phase;
  car.updateHazards=dt=>{elapsed=(elapsed+dt)%p.period;const lit=elapsed<p.period*.48&&!car.claimed&&!car.occupied&&!car.immobilized&&car.mesh.isEnabled(false);for(const light of lights)if(light.isEnabled(false)!==lit)light.setEnabled(lit);};
  parked.push(car);return car;
 });
 const passage={x:-135.7,z:-169.05,ux:.966,uz:.259,half:7.8};
 function inNarrowZone(p){const dx=p.x-passage.x,dz=p.z-passage.z;return Math.abs(dx*passage.ux+dz*passage.uz)<passage.half&&Math.abs(dx*passage.uz-dz*passage.ux)<3.7;}
 function yieldAtAurora(car,player){
  if(!player||!Number.isFinite(player.yaw)||!shortStops.some(e=>!e.claimed&&e.mesh.isEnabled(false)))return false;
  const dx=car.x-passage.x,dz=car.z-passage.z,u=dx*passage.ux+dz*passage.uz,v=dx*passage.uz-dz*passage.ux;
  if(Math.abs(v)>4||Math.abs(u)<passage.half||Math.abs(u)>passage.half+14)return false;
  const forward=Math.sin(car.yaw)*passage.ux+Math.cos(car.yaw)*passage.uz;
  if(forward*u>=0)return false; // driving away from the narrow section
  const pForward=Math.sin(player.yaw)*passage.ux+Math.cos(player.yaw)*passage.uz;
  return inNarrowZone(player)&&forward*pForward<-.3;
 }
 const ambulance={...carModel('Ambulanza','#d3c8ad',rescueBase.x,rescueBase.z,rescueBase.yaw,'van'),name:'Ambulanza',inspect:'Un’ambulanza, a sirena spenta.'};parked.splice(2,0,ambulance);
 const routes=[],traffic=[];
 // Use eight OSM loops whose full vehicle hull was verified clear, rather than
 // two old routes passing through mapped garages/buildings.
 const clearLoops=[...([0,1,3,4,5,6,8,10].map(i=>fonteTrafficLoops[i]).filter(Boolean)),AURORA_TRAFFIC_LOOP];
 for(const [i,loop] of clearLoops.entries()){
  try {const local=loop===AURORA_TRAFFIC_LOOP,ring=routes.length,route=local?createAuroraRoute(loop):createRoundedRoute(loop,1.3);if(!(route.length>10))continue;routes.push(route);const routeAt=local?route.length-29:i===0?8:i===1?10:i===2?18:route.length*(.11+i*.09),q=route.point(routeAt),name='Auto di Fonteviva '+(i+1),pace=local?7.2:9.0+i*.26;
   traffic.push({...carModel(name,['#5d6760','#756867','#727160','#535d6a'][i%4],q.x,q.z,q.yaw,local?'hatch':i%2?'hatch':'sedan'),name,kind:local?'hatch':i%2?'hatch':'sedan',ring,routeAt,pace,flow:pace,claimed:false,locked:false});}catch{}
 }
 const allCars=[ownCar,...parked,...traffic],damageFX=new Map();
 for(const car of allCars)if(car!==ownCar)car.mesh.setEnabled(false);
 function carVisibility(focus){if(!focus)return;for(const car of allCars){const p=car.mesh.position,on=Math.hypot(focus.x-p.x,focus.z-p.z)<60&&!town?.underpassVisual?.(p.x,p.z,true).covered;if(on)car.ensureArt?.();if(car.mesh.isEnabled(false)!==on)car.mesh.setEnabled(on);}}
 function update(dt,player,physics){
  dt=Math.min(.12,Math.max(0,Number(dt)||0));
  town?.streamFonteviva(player);
  carVisibility(player);for(const car of shortStops)car.updateHazards(dt);for(const car of allCars){if(car.mesh.isEnabled()&&car.getDamage()>=.46&&!damageFX.has(car))damageFX.set(car,smokeForCar(B,scene,root,car));damageFX.get(car)?.(dt);}
  ambulance.emergencyFrame?.(dt);
  const ahead=traffic.map(car=>car.routeAt);
  for(const [index,car] of traffic.entries()){
   if(car.claimed||car.locked||car.getDamage()>=.99){car.flow=0;continue}
   const route=routes[car.ring],gap=player?Math.hypot(player.x-car.x,player.z-car.z):Infinity;
   if(player&&gap>110){car.flow=0;continue;}
   const tight=traffic.some((other,i)=>{
    if(i===index||car.ring!==other.ring||other.claimed)return false;
    const distance=(ahead[i]-ahead[index]+route.length)%route.length;
    return distance>.001&&distance<5.4&&Math.hypot(other.x-car.x,other.z-car.z)<5.5;
   });
   // Brake early but creep until the car is actually within interaction reach.
   const narrow=inNarrowZone(car)||Math.hypot(car.x-passage.x,car.z-passage.z)<18;
   const target=tight||gap<2.17||physics?.shouldYield?.(car)||yieldAtAurora(car,player)?0:gap<8.5?Math.min(car.pace,1.20):narrow?Math.min(car.pace,3.8):car.pace;
   car.flow=car.flow>target?Math.max(target,car.flow-dt*23):Math.min(target,car.flow+dt*5.4);
   // Test each short pose including its continuously rotating hull. If rejected,
   // keep both the model and path cursor at the last valid pose.
   let t=dt;
   while(t>1e-8&&car.flow>1e-5){
    const sub=Math.min(t,1/120);t-=sub;
    const next=(car.routeAt+sub*car.flow)%route.length,q=route.point(next);
    const hit=physics?.canMove?.(car,q);
    if(hit&&hit!==true){
     const speed=car.flow;car.flow=0;physics?.onContact?.(car,hit,speed,q.yaw);
     break;
    }
    car.routeAt=next;car.x=q.x;car.z=q.z;car.yaw=q.yaw;town?.commitElevation?.(car,vehicleFootprint(car));
   }
   car.mesh.position.x=car.x;car.mesh.position.z=car.z;car.mesh.position.y=.043+(town?.elevationOf?.(car)??0);car.mesh.rotation.y=car.yaw;
  }
 }
 town=attachFonteviva(B,scene,{root,spawn,ownCar,parked,solids,props,destination,hospital,ambulance,decor,traffic,trafficNow:()=>traffic,carVisibility,update});return town;
}
