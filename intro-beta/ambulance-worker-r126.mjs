import {createAmbulanceRouter,exportRouteMotion} from './ambulance-routing.mjs?v=r132';
import {vehicleFootprint,footprintInside,footprintContact} from './driving.mjs?v=r138';

let navigator,bounds;
self.onmessage=({data})=>{
 if(data.config){bounds=data.config.bounds;navigator=createAmbulanceRouter({...data.config,cell:data.config.cell??.65,radius:.92,roadBias:data.config.legacyBias===false?undefined:(x,z)=>Math.min(Math.abs(x),Math.abs(x-25),Math.abs(x+25),Math.abs(z),Math.abs(z-21),Math.abs(z+21))<=3.35?0:1.75});return;}
 const {id,kind,start,goal,obstacles,shapes,hull,distances,egress}=data;
 try{
  // The snapshot is fixed during this job. Bucket the footprints once so
  // a candidate turn checks nearby geometry instead of the whole district.
  const cell=4,width=Math.ceil((bounds.maxX-bounds.minX)/cell)+2;
  const ix=x=>Math.floor((x-bounds.minX)/cell)+1, iz=z=>Math.floor((z-bounds.minZ)/cell)+1;
  const grid=new Map();
  for(const q of shapes){
   for(let j=iz(q.minZ);j<=iz(q.maxZ);j++)for(let i=ix(q.minX);i<=ix(q.maxX);i++){
    const key=j*width+i,bin=grid.get(key);
    if(bin)bin.push(q);else grid.set(key,[q]);
   }
  }
  const canPose=(x,z,yaw)=>{
   const p=vehicleFootprint({x,z,yaw},hull);
   if(!footprintInside(p,bounds))return false;
   for(let j=iz(p.minZ);j<=iz(p.maxZ);j++)for(let i=ix(p.minX);i<=ix(p.maxX);i++){
    const bin=grid.get(j*width+i);
    if(bin)for(const q of bin)if(footprintContact(p,q))return false;
   }
   return true;
  };
  const opts={obstacles,distances,canPose,egress},fallback={distances,canPose,egress};
  const pickup=kind==='pickup'?(navigator.findPickup(start,goal,opts)??navigator.findPickup(start,goal,fallback)):null;
  const path=kind==='pickup'?pickup?.path:(navigator.findPath(start,goal,opts)??navigator.findPath(start,goal,fallback));
  const motion=path?exportRouteMotion(path):null;
  self.postMessage({id,path,motion,pickup:pickup&&{...pickup,path:undefined}});
 }catch{self.postMessage({id,failed:true});}
};
