import {attachFonteviva,fonteParking,fonteTrafficLoops,fonteAmbulanceBase} from './fonteviva-r130.mjs?v=r132';
import {HOME,AURORA,RESCUE} from './fonte-viva-story-r132.mjs';
import {createRoundedRoute} from './driving.mjs?v=r15';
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
 function carModel(name,color,x,z,yaw,kind='hatch',paintStyle){
  const group=new B.TransformNode(name,scene), batches=new Map();
  const own=name==='Utilitaria di Ignazio';
  const paintMaterial=material('Vernice '+name,color,C(color).scale(.23).toHexString());
  const d=kind==='van'?4.03:kind==='sedan'?3.76:3.37,w=kind==='van'?1.81:1.55;
  const parts=(suffix,lx,y,lz,a,b,c,m)=>{
   const part=box(name+' '+suffix,lx,y,lz,a,b,c,m,group);
   if(!batches.has(m))batches.set(m,[]);batches.get(m).push(part);
   return part;
  };
  parts('scocca',0,.41,0,w*.81,.38,d*.83,paintMaterial);
  parts('cofano',0,.615,d*.259,w*.76,.14,d*.31,paintMaterial);
  // The unmistakable overhead silhouette is a raster sprite, not a row of 3D boxes.
  // A low hull keeps its physical volume legible from a tilted camera.
  if(kind==='van')parts('vano basso',0,.69,-.46,w*.82,.48,2.31,paintMaterial);
  else parts('portellone basso',0,.63,-d*.316,w*.74,.15,d*.21,paintMaterial);
  for(const s of [-1,1])for(const k of [-1,1])parts('gomma',k*w*.394,.20,s*d*.285,.21,.38,.43,rubber);
  // These are still independent from other cars, but each surface uses one draw call.
  for(const [m,list] of batches){
   const merged=list.length>1?B.Mesh.MergeMeshes(list,true,true,undefined,false,false):list[0];
   if(merged){merged.material=m;merged.parent=group;merged.isPickable=false}
  }
  group.parent=root;group.position.set(x,.043,z);group.rotation.y=yaw;
  return {mesh:group,x,z,yaw,...attachCarArt(B,scene,group,kind,own,w,d,paintStyle),bounds:{minX:x-(Math.abs(Math.sin(yaw))>.5?d:w)*.5,maxX:x+(Math.abs(Math.sin(yaw))>.5?d:w)*.5,minZ:z-(Math.abs(Math.sin(yaw))>.5?w:d)*.5,maxZ:z+(Math.abs(Math.sin(yaw))>.5?w:d)*.5}};
 }
 const ownCar=carModel('Utilitaria di Ignazio','#33383d',HOME.park.x,HOME.park.z,HOME.park.yaw),rescueBase=fonteAmbulanceBase();
 const places=fonteParking(15);
 for(const [i,p] of places.entries()){
  const name=i===0?'Berlina del vicino':i===1?'Utilitaria del bar':['Berlina del paese','Utilitaria del paese','Familiare parcheggiata','Compatta del quartiere'][i%4]+' '+(i+1),colors=['#626b60','#77766a','#71645d','#585f69'];
  parked.push({...carModel(name,colors[i%4],p.p[0],p.p[1],p.yaw,i%2?'hatch':'sedan'),name,inspect:'Una vettura parcheggiata a Fonteviva.'});
 }
 const ambulance={...carModel('Ambulanza','#d3c8ad',rescueBase.x,rescueBase.z,rescueBase.yaw,'van'),name:'Ambulanza',inspect:'Un’ambulanza, a sirena spenta.'};parked.splice(2,0,ambulance);
 const routes=[],traffic=[];
 for(const [i,loop] of fonteTrafficLoops.slice(0,8).entries()){
  try {const ring=routes.length,route=createRoundedRoute(loop,1.3);if(!(route.length>10))continue;routes.push(route);const routeAt=i===0?8:i===1?10:i===2?18:route.length*(.11+i*.09),q=route.point(routeAt),name='Auto di Fonteviva '+(i+1),pace=3.55+i*.1;
   traffic.push({...carModel(name,['#5d6760','#756867','#727160','#535d6a'][i%4],q.x,q.z,q.yaw,i%2?'hatch':'sedan'),name,kind:i%2?'hatch':'sedan',ring,routeAt,pace,flow:pace,claimed:false,locked:false});}catch{}
 }
 const damageFX=[ownCar,...parked,...traffic].map(car=>smokeForCar(B,scene,root,car));
 function update(dt,player,physics){
  dt=Math.min(.12,Math.max(0,Number(dt)||0));
  town?.streamFonteviva(player);
  for(const puff of damageFX)puff(dt);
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
   const target=tight||gap<2.17?0:gap<3.8?Math.min(car.pace,.91):car.pace;
   car.flow=car.flow>target?Math.max(target,car.flow-dt*12):Math.min(target,car.flow+dt*2.7);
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
    car.routeAt=next;car.x=q.x;car.z=q.z;car.yaw=q.yaw;
   }
   car.mesh.position.x=car.x;car.mesh.position.z=car.z;car.mesh.rotation.y=car.yaw;
  }
 }
 town=attachFonteviva(B,scene,{root,spawn,ownCar,parked,solids,props,destination,hospital,ambulance,decor,traffic,trafficNow:()=>traffic,update});return town;
}
