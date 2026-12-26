import {ELEVATED_IDS,EMBANKMENT_IDS,ELEVATED_WAYS,buildElevationSegments,elevationMove,commitElevation,elevationOf,elevatedCovered,heightAtWay} from './fonteviva-elevation-r138.mjs?v=r138';
import {MALL_STALLS} from './fonteviva-parking-mall-r138.mjs?v=r138';
import {CLEAR_BUILDINGS} from './fonteviva-roadclear-r138.mjs?v=r138';
import {URBAN_OBJECTS,URBAN_AREAS,ROAD_DECOR} from './fonteviva-urban-r136.mjs?v=r138';
import {PED_RULES} from './fonteviva-ped-r136.mjs';
import {rail,UNDERPASSES,tunnelAt,railCovered,underpassVisual,envelope} from './fonteviva-rail-r135.mjs?v=r138';
import {PARKING_STALLS,PARKING_AUDIT} from './fonteviva-parking-r134.mjs';
import {vehicleFootprint,footprintContact,obstacleFootprint} from './driving.mjs?v=r138';
import {LAYOUT} from './fonteviva-layout-r134.mjs';
import {ACCESS} from './fonteviva-access-r133.mjs';
import {FONTEVIVA as geo,FONTEVIVA_UNDERGROUND} from './fonteviva-map-r130.mjs?v=r138';
import {HOME,AURORA,OFFICE,ALLEY,STORY_TRAFFIC_LOOPS} from './fonte-viva-story-r132.mjs?v=r138';
/** Fonteviva: approved diorama topology, 1 unit=1m, native streamed Babylon mesh.
 * Complete municipal OSM geometry. Story doors attach to mapped building faces.
 */
const CELL=64,CORE={minX:-32,maxX:32,minZ:-29,maxZ:29};
const col=(c,k=1)=>[parseInt(c.slice(1,3),16)/255*k,parseInt(c.slice(3,5),16)/255*k,parseInt(c.slice(5,7),16)/255*k,1].map((x,i)=>i===3?1:Math.max(0,Math.min(1,x)));
const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
const hash=id=>{let h=2166136261;for(const c of String(id))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0;};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const boxOf=p=>({minX:Math.min(...p.map(a=>a[0])),maxX:Math.max(...p.map(a=>a[0])),minZ:Math.min(...p.map(a=>a[1])),maxZ:Math.max(...p.map(a=>a[1]))});
const over=(a,b,pad=0)=>a.minX<b.maxX+pad&&a.maxX>b.minX-pad&&a.minZ<b.maxZ+pad&&a.maxZ>b.minZ-pad;
const pointIn=(x,z,b,pad=0)=>x>b.minX-pad&&x<b.maxX+pad&&z>b.minZ-pad&&z<b.maxZ+pad;
const inCore=()=>false;
const center=o=>[(o.minX+o.maxX)/2,(o.minZ+o.maxZ)/2];
function inside(p,ring){let hit=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
const ring=p=>{const a=[];for(const q of p)if(!a.length||dist(a.at(-1),q)>.035)a.push(q);if(a.length>2&&dist(a[0],a.at(-1))<.04)a.pop();return a;};
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function tris(arr){
 let p=ring(arr),n=p.length;if(n<3)return {p,t:[]};
 // Remove almost collinear points, but keep the mapped curved edges.
 for(let i=p.length-1;i>=0&&p.length>3;i--)if(Math.abs(cross(p[(i+p.length-1)%p.length],p[i],p[(i+1)%p.length]))<.002)p.splice(i,1);
 n=p.length;let area=0;for(let i=0;i<n;i++)area+=p[i][0]*p[(i+1)%n][1]-p[(i+1)%n][0]*p[i][1];
 let idx=Array.from({length:n},(_,i)=>area>0?i:n-1-i),t=[];
 function inTri(q,a,b,c){return cross(a,b,q)>1e-6&&cross(b,c,q)>1e-6&&cross(c,a,q)>1e-6;}
 let tries=n*n;
 while(idx.length>3&&tries-->0){
  let found=false;
  for(let i=0;i<idx.length;i++){
   const j=idx[(i+idx.length-1)%idx.length],k=idx[i],l=idx[(i+1)%idx.length];if(cross(p[j],p[k],p[l])<.00001)continue;
   if(idx.some(s=>s!==j&&s!==k&&s!==l&&inTri(p[s],p[j],p[k],p[l])))continue;
   t.push(j,k,l);idx.splice(i,1);found=true;break;
  }if(!found)break;
 }
 if(idx.length===3)t.push(...idx);
 return {p,t};
}
function clipped(arr,b){
 let p=arr.slice();for(const [axis,v,greater] of [[0,b.minX,true],[0,b.maxX,false],[1,b.minZ,true],[1,b.maxZ,false]]){
  const q=[];if(!p.length)break;
  const valid=a=>greater?a[axis]>=v:a[axis]<=v;
  for(let i=0,j=p.length-1;i<p.length;j=i++){
   const A=p[j],B=p[i],okA=valid(A),okB=valid(B);
   if(okA!==okB){const f=(v-A[axis])/(B[axis]-A[axis]);const C=[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f];C[axis]=v;q.push(C);}
   if(okB)q.push(B);
  }p=q;
 }return ring(p);
}
function gridIndex(size,items,getBox=x=>x){
 const g=new Map();
 function add(o){const b=getBox(o);for(let z=Math.floor(b.minZ/size);z<=Math.floor(b.maxZ/size);z++)for(let x=Math.floor(b.minX/size);x<=Math.floor(b.maxX/size);x++){const k=x+','+z;if(!g.has(k))g.set(k,[]);g.get(k).push(o);}}
 for(const o of items)add(o);
 return {add,query:b=>{const s=new Set();for(let z=Math.floor(b.minZ/size);z<=Math.floor(b.maxZ/size);z++)for(let x=Math.floor(b.minX/size);x<=Math.floor(b.maxX/size);x++)for(const o of g.get(x+','+z)||[])if(over(getBox(o),b,.001))s.add(o);return [...s];}};
}
const around=(p,r)=>({minX:p[0]-r,maxX:p[0]+r,minZ:p[1]-r,maxZ:p[1]+r});
const DRIVE=new Set(['motorway','motorway_link','trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','unclassified','living_street','service','track','road']);
const palettes={ground:'#77776e',green:'#707a62',forest:'#616b58',grass:'#78816c',water:'#59747c',parking:'#74736c',industrial:'#75736c',retail:'#7a776c',asphalt:'#4d4e51',pave:'#89887e',paveEdge:'#73746d',paint:'#c5c6bc',browns:['#715e50','#897866','#7a7064','#9b8b73','#666460','#817d75'],walls:['#a4a094','#9a8f81','#8f8e85','#a59b8c','#9c9b91','#8b8b84']};
function nearestOn(a,b,p){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?clip(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l,0,1):0;return[a[0]+dx*t,a[1]+dz*t];}
function splitSegment(a,b){const l=dist(a,b),n=Math.max(1,Math.ceil(l/18)),out=[];for(let i=0;i<n;i++)out.push([[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n]]);return out;}
function outsideSegments(a,b){return [[a,b]];}
const sourceBuildings=geo.buildings.flatMap(([id,name,kind,h,roof,p])=>{
 const fix=CLEAR_BUILDINGS[id],parts=fix?.parts??[p];
 return parts.map((part,i)=>({id:i?id+'-part-'+i:id,name,kind,h,roof,p:ring(part),b:boxOf(part),canopy:!!fix?.canopy}));
});
const sourceAreas=geo.areas.map(([k,name,p,holes],i)=>({k,name,p,holes,b:boxOf(p),i}));
const urbanAreas=URBAN_AREAS.map(a=>({...a,b:boxOf(a.p)})),urbanAreaIndex=gridIndex(CELL,urbanAreas,o=>o.b);
const roads=[];
for(const [id,name,k,w,p,lit,bridge,service] of geo.roads)for(let i=1;i<p.length;i++){
 for(const [a,b] of outsideSegments(p[i-1],p[i]))for(const [c,d] of splitSegment(a,b)){
  if(dist(c,d)<.15)continue;const bb=boxOf([c,d]);roads.push({id,name,k,w,a:c,b:d,lit,bridge,service,bb:{minX:bb.minX-w/2-2,maxX:bb.maxX+w/2+2,minZ:bb.minZ-w/2-2,maxZ:bb.maxZ+w/2+2}});
 }
}
const roadIndex=gridIndex(CELL,roads,r=>r.bb);
const publicDrive=r=>DRIVE.has(r.k)&&!['driveway','parking_aisle','drive-through'].includes(r.service)&&!/privat/i.test(r.name);
const publicClear=(p,pad=0)=>!roadIndex.query(around(p,4+pad)).some(r=>publicDrive(r)&&dist(p,nearestOn(r.a,r.b,p))<Math.max(r.w/2+.24,1.95)+pad);

function nearestRoad(p,r=48){let best=null,v=Infinity;for(const o of roadIndex.query(around(p,r))){if(!DRIVE.has(o.k)||o.service==='driveway')continue;const q=nearestOn(o.a,o.b,p),d=dist(q,p);if(d<v){v=d;best={o,q,d}}}return best;}
const buildingIndex=gridIndex(CELL,sourceBuildings,o=>o.b);
const mappedPOIs=geo.pois.map(([id,k,name,p])=>({id,k,name,p,b:around(p,3)}));
for(const [id,k,name,p] of URBAN_OBJECTS)if(!mappedPOIs.some(o=>o.id===id))mappedPOIs.push({id,k,name,p,b:around(p,k==='plaza_planter'?4:2)});

const trees=gridIndex(CELL,mappedPOIs.filter(o=>o.k==='tree'),o=>o.b);
const poiIndex=gridIndex(CELL,mappedPOIs,o=>o.b);
const areaIndex=gridIndex(CELL,sourceAreas,o=>o.b);
// OSM tunnel=yes/culvert: exact geometry matches against the immutable R130 map.
// These channels are underground, so no surface water, walls or collision.

const lineSegments=[];
for(const [k,p] of geo.lines.filter(line=>!FONTEVIVA_UNDERGROUND.has(line)))for(let i=1;i<p.length;i++)for(const [a,b] of outsideSegments(p[i-1],p[i]))for(const [c,d] of splitSegment(a,b)){lineSegments.push({k,a:c,b:d,bb:boxOf([c,d])});}
const lineIndex=gridIndex(CELL,lineSegments,o=>o.bb);
function buildingsAt(p,r=.5){return buildingIndex.query(around(p,r)).some(o=>!o.canopy&&inside(p,o.p));}
// Add lamp posts at actual mapped coordinates and at observed lit-road spacing, as in the approved diorama.
const lamps=mappedPOIs.filter(q=>q.k==='street_lamp'),lampIndex=gridIndex(24,lamps,o=>o.b);
let lampNo=0;
for(const r of roads){
 if(!r.lit||!DRIVE.has(r.k)||r.service==='driveway')continue;const l=dist(r.a,r.b);if(l<8)continue;
 const h=hash(r.id),side=h%2?1:-1,dx=(r.b[0]-r.a[0])/l,dz=(r.b[1]-r.a[1])/l;
 const p=[(r.a[0]+r.b[0])/2-dz*side*(r.w/2+.90),(r.a[1]+r.b[1])/2+dx*side*(r.w/2+.90)];
 if(inCore(p,.5)||buildingsAt(p)||roadIndex.query(around(p,12)).some(q=>DRIVE.has(q.k)&&q.id!==r.id&&dist(p,nearestOn(q.a,q.b,p))<q.w/2+.48)||lampIndex.query(around(p,16)).some(o=>dist(o.p,p)<16))continue;
 const o={id:'lamp-fiction-'+(++lampNo),k:'street_lamp',name:'Lampione',p,b:around(p,3),inferred:true,look:[dz*side,-dx*side]};lamps.push(o);lampIndex.add(o);
}
// Orient arms over the carriageway, not globally toward +X. For OSM
// lamp locations use the nearest actual road; synthetic poles keep the exact
// inward normal of the lane for which they were placed.
for(const o of lamps){if(o.look)continue;const q=nearestRoad(o.p,24);if(q&&q.d>.04)o.look=[(q.q[0]-o.p[0])/q.d,(q.q[1]-o.p[1])/q.d];else o.look=[1,0];}
const propRadius={spring:1.55,tree:.18,street_lamp:.13,bench:.75,waste_basket:.24,plaza_planter:1.92,planter:.54,fountain:.65,bicycle_parking:.34,drinking_water:.22,public_bookcase:.32,charging_station:.28,information:.35,artwork:.50,bus_stop:.22};
const drawPoiIndex=gridIndex(CELL,[...mappedPOIs.filter(o=>o.k!=='street_lamp'),...lamps].filter(o=>!propRadius[o.k]||publicClear(o.p,propRadius[o.k])),o=>o.b);
export function fonteLampDirections(){return lamps.map(o=>({id:o.id,p:o.p,look:o.look,inferred:!!o.inferred}));}
// Axis-aligned collision approximation of irregular mapped footprints. Use
// inward-tested strips rather than bounding box of a diagonal building.
function collisionStrips(o){
 const b=o.b,w=b.maxX-b.minX,h=b.maxZ-b.minZ;
 if(w<2.2||h<2.2)return [{...b,label:o.name,id:o.id}];
 const step=Math.max(1.05,Math.min(2.6,Math.max(w,h)/20));const out=[],active=new Map();
 for(let z=b.minZ;z<b.maxZ-.03;z+=step){
  const endZ=Math.min(b.maxZ,z+step),midZ=(z+endZ)/2;
  const xs=[];for(let i=0;i<o.p.length;i++){const a=o.p[i],c=o.p[(i+1)%o.p.length];if((a[1]>midZ)!==(c[1]>midZ))xs.push(a[0]+(midZ-a[1])*(c[0]-a[0])/(c[1]-a[1]));}
  xs.sort((a,b)=>a-b);const live=new Set();
  for(let i=0;i+1<xs.length;i+=2){
   const l=xs[i],r=xs[i+1];if(r-l<.15)continue;
   const key=Math.round(l/.45)+':'+Math.round(r/.45);live.add(key);const old=active.get(key);
   if(old&&Math.abs(old.maxZ-z)<.02){old.maxZ=endZ;old.minX=Math.min(l,old.minX);old.maxX=Math.max(r,old.maxX);}
   else{const q={minX:l,maxX:r,minZ:z,maxZ:endZ,label:o.name,id:o.id+':'+out.length};out.push(q);active.set(key,q);}
  }
  for(const k of active.keys())if(!live.has(k))active.delete(k);
 }
 return out.length?out:[{...b,label:o.name,id:o.id}];
}
const mappedSolids=sourceBuildings.filter(o=>!o.canopy).flatMap(collisionStrips);
const mappedProps=[];
for(const o of drawPoiIndex.query(geo.bounds)){
 const r=o.k==='spring'?1.55:o.k==='tree'?.18:o.k==='street_lamp'?.13:o.k==='bench'?.36:o.k==='waste_basket'?.22:o.k==='plaza_planter'?1.92:o.k==='planter'?.48:o.k==='fountain'?.65:o.k==='bicycle_parking'?.34:o.k==='drinking_water'?.22:o.k==='public_bookcase'?.32:0;
 if(r&&!(o.k==='street_lamp'&&buildingsAt(o.p))&&(!URBAN_OBJECTS.some(q=>q[0]===o.id)||!buildingsAt(o.p)&&!roadIndex.query(around(o.p,r+2)).some(q=>DRIVE.has(q.k)&&dist(o.p,nearestOn(q.a,q.b,o.p))<q.w/2+r+.2)))mappedProps.push({...around(o.p,r),label:o.name||o.k,id:o.id,kind:o.k==='tree'?'tree':o.k==='street_lamp'?'lamp':o.k==='waste_basket'?'bin':'object'});
}
const mappedPropIndex=gridIndex(24,mappedProps);
// Preserve the actual public street network and story doors. Real OSM gates and
// private barriers were omitted from R132, so the city looked open everywhere.
const parkingAreas=ACCESS.parking.filter(([, ,access,type])=>!['private','no','permit'].includes(access)&&!['underground','multi-storey','rooftop','garage_boxes'].includes(type)).map(([id,name,access,type,p,holes])=>({id,name,access,type,p,holes,b:boxOf(p)}));
const parkingIndex=gridIndex(32,parkingAreas,o=>o.b);
const inArea=(p,a)=>inside(p,a.p)&&!(a.holes??[]).some(h=>inside(p,h));
const protection=[... [HOME,AURORA,OFFICE].flatMap(o=>[[o.x,o.z],[o.door.x,o.door.z],[o.park.x,o.park.z]]),geo.rescueBase];
const privateLand=new Set(['garden','industrial','farmyard','allotments','cemetery','orchard','farmland']);
const privateAreas=sourceAreas.filter(a=>privateLand.has(a.k));
const privateIndex=gridIndex(64,privateAreas,a=>a.b);
const publicParkIndex=gridIndex(32,[...sourceAreas.filter(a=>['park','recreation_ground','village_green','playground'].includes(a.k)),...urbanAreas.filter(a=>a.kind==='plaza')],a=>a.b);
const protectedPoint=(p,r=0)=>protection.some(q=>dist(p,q)<4+r)||pointIn(p[0],p[1],ALLEY,2+r);
function roadClearance(p,margin=0,gate=false){return roadIndex.query(around(p,12+margin)).every(r=>{
 if(gate&&r.service==='driveway')return true;
 return dist(p,nearestOn(r.a,r.b,p))>=r.w/2+margin;
});}
const barriers=[],barrierIndex=gridIndex(24,[],o=>o.bb);
function addBarrier(a,b,k,id,natural=false){
 // Short collision pieces follow real diagonal walls, while openings remain at
 // every mapped road/path or parking access. No enclosing story area.
 const l=dist(a,b);if(l<.18)return;const n=Math.ceil(l/(Math.min(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))/l<.12?3.5:1.55));
 for(let i=0;i<n;i++){
  const u=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],v=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n],p=midpoint(u,v);
  const margin=natural?1.40:.55;
  if(protectedPoint(p,.75)||!roadClearance(p,margin,k==='gate')||parkingIndex.query(around(p,.45)).some(o=>inArea(p,o)))continue;
  if(buildingsAt(p)||natural&&barrierIndex.query(around(p,.5)).some(o=>dist(p,nearestOn(o.a,o.b,p))<.55))continue;
  registerBarrier(u,v,k,id+':'+i);
 }
}
function registerBarrier(a,b,k,id){
 const p=midpoint(a,b);
 // Keep actual public green spaces open, including mapped park entrances.
 if(publicParkIndex.query(around(p,.85)).some(o=>inArea(p,o)||o.p.some((q,i)=>dist(p,nearestOn(q,o.p[(i+1)%o.p.length],p))<.8)))return;
 const thickness=k==='hedge'?.28:k==='fence'||k==='gate'?.16:.23;
 const bb=boxOf([a,b]);bb.minX-=thickness;bb.maxX+=thickness;bb.minZ-=thickness;bb.maxZ+=thickness;
 const o={a,b,k,id,bb};barriers.push(o);barrierIndex.add(o);
 mappedSolids.push({...bb,id:o.id,label:k==='gate'?'Cancello chiuso':k==='fence'?'Recinzione':'Muro',kind:'wall'});
}
const BARRIER_KINDS=['fence','wall','hedge','retaining_wall','city_wall','gate','chain','guard_rail'];
if(LAYOUT){
 const data=Uint8Array.from(atob(LAYOUT.barriers),c=>c.charCodeAt(0)),v=new DataView(data.buffer);
 for(let i=0;i<data.length;i+=13){const ax=v.getInt32(i,true),az=v.getInt32(i+4,true);registerBarrier([ax/100,az/100],[(ax+v.getInt16(i+8,true))/100,(az+v.getInt16(i+10,true))/100],BARRIER_KINDS[v.getUint8(i+12)],'boundary-'+i/13);}
}else{
for(const [id,k,points] of ACCESS.lines)for(let i=1;i<points.length;i++)addBarrier(points[i-1],points[i],k,id+':'+i);
for(const [id,k,p] of ACCESS.gates){
 if(k==='bollard'||k==='jersey_barrier')continue;
 const r=nearestRoad(p,25);if(!r||protectedPoint(p,1))continue;
 const driveways=roadIndex.query(around(p,4)).filter(q=>q.service==='driveway').sort((a,b)=>dist(p,nearestOn(a.a,a.b,p))-dist(p,nearestOn(b.a,b.b,p)));const access=driveways[0];
 // A property gate is crosswise to the driveway, not across the public street.
 const q=access??r.o,dx=q.b[0]-q.a[0],dz=q.b[1]-q.a[1],l=Math.hypot(dx,dz),w=1.45,ux=access?-dz/l:dx/l,uz=access?dx/l:dz/l;
 addBarrier([p[0]-ux*w,p[1]-uz*w],[p[0]+ux*w,p[1]+uz*w],'gate',id);
}
// Close mapped private parcel edges where no original boundary was mapped;
// public parks, paths and road/parking entrances stay permeable.
for(const a of privateAreas)for(let i=0;i<a.p.length;i++)addBarrier(a.p[i],a.p[(i+1)%a.p.length],a.k==='garden'?'fence':'wall','parcel-'+a.i+':'+i,true);
}
// Water is scenery, not traversable ground. Low visible masonry borders follow
// actual fontanili, mapped ponds and canals, leaving genuine bridges open.
const WATERWAYS=new Set(['stream','river','canal','ditch','drain']);
const isPublicPassage=r=>DRIVE.has(r.k)||['footway','path','cycleway','pedestrian','steps','bridleway'].includes(r.k);
const waterWidth=k=>k==='river'?5:k==='canal'?3:k==='stream'?1.9:1.15;
const waterWalls=[],waterWallIndex=gridIndex(CELL,[],o=>o.bb),waterPaintIndex=gridIndex(CELL,[],o=>o.bb);
function bridgeAt(p,a=null,b=null){
 return roadIndex.query(around(p,10)).some(r=>{if(!isPublicPassage(r)&&!r.bridge)return false;const d=dist(p,nearestOn(r.a,r.b,p));if(d>r.w/2+.55)return false;if(r.bridge)return true;if(!a||!b)return false;const l=dist(a,b),m=dist(r.a,r.b);return l>.05&&m>.05&&Math.abs((b[0]-a[0])*(r.b[1]-r.a[1])-(b[1]-a[1])*(r.b[0]-r.a[0]))/(l*m)>.52;});
}
function nearUrbanWater(p){return publicParkIndex.query(around(p,12)).length>0||roadIndex.query(around(p,19)).some(r=>DRIVE.has(r.k)&&r.k!=='track'&&r.service!=='driveway'&&dist(p,nearestOn(r.a,r.b,p))<19);}
function coveredDitch(p,k){return ['ditch','drain'].includes(k)&&roadIndex.query(around(p,9)).some(r=>DRIVE.has(r.k)&&dist(p,nearestOn(r.a,r.b,p))<r.w/2+.7);}
function waterWall(a,b,id,physical=true){const bb=boxOf([a,b]);bb.minX-=.16;bb.maxX+=.16;bb.minZ-=.16;bb.maxZ+=.16;const o={a,b,bb,id};waterWalls.push(o);waterWallIndex.add(o);if(physical)mappedSolids.push({...bb,id,kind:'wall',label:'Muretto del fontanile'});}
for(const o of mappedPOIs.filter(q=>q.k==='spring')){
 const p=Array.from({length:24},(_,i)=>[o.p[0]+1.99*Math.cos(i*2*Math.PI/24),o.p[1]+1.99*Math.sin(i*2*Math.PI/24)]);
 const source={id:'water-spring-'+o.id,name:'Acqua del fontanile',p,b:boxOf(p)};mappedSolids.push(...collisionStrips(source).map(v=>({...v,kind:'wall'})));
 // The physical spring rim is drawn by furniture(), at the same radius.
}
for(const a of sourceAreas.filter(o=>o.k==='water'||o.k==='basin')){
 // Decompose water as tight colliders; the bridge crossing remains legal.
 for(const q of collisionStrips({id:'water-area-'+a.i,name:'Acqua',p:a.p,b:a.b})){if(!bridgeAt(center(q)))mappedSolids.push({...q,kind:'wall'});}
 const p=ring(a.p);for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],l=dist(u,v),n=Math.max(1,Math.ceil(l/1.35));for(let j=0;j<n;j++){const x=[u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n],z=[u[0]+(v[0]-u[0])*(j+1)/n,u[1]+(v[1]-u[1])*(j+1)/n];if(!bridgeAt(midpoint(x,z),x,z))waterWall(x,z,'water-edge-'+a.i+'-'+i+'-'+j);}}
}
for(const o of lineSegments.filter(o=>WATERWAYS.has(o.k))){const l=dist(o.a,o.b);if(l<.10)continue;const n=Math.max(1,Math.ceil(l/(Math.min(Math.abs(o.b[0]-o.a[0]),Math.abs(o.b[1]-o.a[1]))/l<.12?3.5:2.0))),r=waterWidth(o.k)/2,dx=(o.b[0]-o.a[0])/l,dz=(o.b[1]-o.a[1])/l;
 for(let i=0;i<n;i++){const a=[o.a[0]+dx*l*i/n,o.a[1]+dz*l*i/n],b=[o.a[0]+dx*l*(i+1)/n,o.a[1]+dz*l*(i+1)/n],mid=midpoint(a,b);if(areaIndex.query(around(mid,3)).some(q=>['water','basin'].includes(q.k)&&inArea(mid,q)&&[a,b].some(p=>inArea(p,q))))continue;if(bridgeAt(mid,a,b)||[a,mid,b].some(p=>coveredDitch(p,o.k)))continue;const paintBB=boxOf([a,b]);paintBB.minX-=r+.3;paintBB.maxX+=r+.3;paintBB.minZ-=r+.3;paintBB.maxZ+=r+.3;waterPaintIndex.add({a,b,k:o.k,bb:paintBB});const bb=boxOf([a,b]);bb.minX-=Math.abs(dz)*r+.16;bb.maxX+=Math.abs(dz)*r+.16;bb.minZ-=Math.abs(dx)*r+.16;bb.maxZ+=Math.abs(dx)*r+.16;mappedSolids.push({...bb,id:'watercourse-'+mid.join(','),label:'Acqua',kind:'wall'});
  if(nearUrbanWater(mid))for(const sign of [-1,1]){const u=[a[0]-dz*r*sign,a[1]+dx*r*sign],v=[b[0]-dz*r*sign,b[1]+dx*r*sign];waterWall(u,v,'watercourse-wall-'+mid.join(',')+':'+sign,false);}
 }
}
// Map crossing points first, then protect along the direction of the
// crossing road, never across it. Explicit bridge decks also get parapets.
const crossingParapets=[],crossingParapetIndex=gridIndex(CELL,[],o=>o.bb);
const crossPairs=new Set();
function addParapets(a,b,w,id){
 const l=dist(a,b);if(l<.4)return;const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
 for(const side of [-1,1]){const r=w/2+.24,u=[a[0]-dz*r*side,a[1]+dx*r*side],v=[b[0]-dz*r*side,b[1]+dx*r*side],p=midpoint(u,v);
  // Exclude parapets where a separately mapped access crosses the side.
  if(roadIndex.query(around(p,4)).some(q=>q.id!==id&&isPublicPassage(q)&&dist(p,nearestOn(q.a,q.b,p))<q.w/2+.15))continue;
  const bb=boxOf([u,v]);bb.minX-=.16;bb.maxX+=.16;bb.minZ-=.16;bb.maxZ+=.16;
  const o={a:u,b:v,bb,id:'bridge-parapet-'+id+'-'+side};crossingParapets.push(o);crossingParapetIndex.add(o);
 }
}
for(const r of roads.filter(q=>q.bridge&&!ELEVATED_IDS.has(q.id)))addParapets(r.a,r.b,r.w,r.id);
for(const o of lineSegments.filter(q=>WATERWAYS.has(q.k)))for(const r of roadIndex.query(o.bb)){
 if(!isPublicPassage(r)||r.bridge||ELEVATED_IDS.has(r.id)||r.k==='steps')continue;
 const x=r.b[0]-r.a[0],z=r.b[1]-r.a[1],u=o.b[0]-o.a[0],v=o.b[1]-o.a[1],det=x*v-z*u,L=Math.hypot(x,z),M=Math.hypot(u,v);
 if(L<.2||M<.2||Math.abs(det)/(L*M)<.55)continue;
 const dx=o.a[0]-r.a[0],dz=o.a[1]-r.a[1],t=(dx*v-dz*u)/det,s=(dx*z-dz*x)/det;if(t<0||t>1||s<0||s>1)continue;
 const p=[r.a[0]+x*t,r.a[1]+z*t],key=r.id+':'+Math.round(p[0]/3)+':'+Math.round(p[1]/3);if(crossPairs.has(key))continue;crossPairs.add(key);
 // Culverted narrow ditches underneath a road do not need a fake bridge.
 if(['ditch','drain'].includes(o.k)&&coveredDitch(p,o.k))continue;
 const half=Math.min(6,(waterWidth(o.k)/2+.55)/(Math.abs(det)/(L*M)));
 addParapets([p[0]-x/L*half,p[1]-z/L*half],[p[0]+x/L*half,p[1]+z/L*half],r.w,r.id);
}
function drawWaterWall(d,o){d.strip(o.a,o.b,.32,.43,col('#87897d'));d.face(o.a,o.b,0,.43,col('#676b62'));d.face(o.b,o.a,0,.43,col('#676b62'));}
// Green public spaces remain walkable, but a vehicle cannot drive across the
// grass. Existing street/parking approaches stay open; low kerbs and bollards
// communicate the distinction visually, rather than invisible blanket walls.
const parkKerbs=[],kerbIndex=gridIndex(CELL,[],o=>o.bb),vehicleOnly=[];
const parkAreaKinds=new Set(['park','recreation_ground','village_green','playground']);
for(const o of [...sourceAreas.filter(a=>parkAreaKinds.has(a.k)),...urbanAreas.filter(a=>a.kind==='plaza').map((a,i)=>({...a,i:'plaza-'+i}))]){const p=ring(o.p);for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],l=dist(u,v),n=Math.max(1,Math.ceil(l/1.4));if(l<.1)continue;
 for(let j=0;j<n;j++){const a=[u[0]+(v[0]-u[0])*j/n,u[1]+(v[1]-u[1])*j/n],b=[u[0]+(v[0]-u[0])*(j+1)/n,u[1]+(v[1]-u[1])*(j+1)/n],mid=midpoint(a,b);if(protectedPoint(mid,.5)||parkingIndex.query(around(mid,.6)).some(q=>inArea(mid,q))||roadIndex.query(around(mid,9)).some(r=>DRIVE.has(r.k)&&dist(mid,nearestOn(r.a,r.b,mid))<r.w/2+.75))continue;
  const bb=boxOf([a,b]);bb.minX-=.14;bb.maxX+=.14;bb.minZ-=.14;bb.maxZ+=.14;const path=roadIndex.query(around(mid,4)).some(r=>!DRIVE.has(r.k)&&dist(mid,nearestOn(r.a,r.b,mid))<r.w/2+.3),k={a,b,bb,path};parkKerbs.push(k);kerbIndex.add(k);vehicleOnly.push({...bb,kind:'wall',label:path?'Dissuasore':'Bordo area verde',id:'park-kerb-'+o.i+'-'+i+'-'+j});
 }
}}
const mappedBollards=[];for(const [id,k,p] of ACCESS.gates){if(k!=='bollard'||protectedPoint(p,.35)||buildingsAt(p)||!publicClear(p,.30))continue;const q={id,p,b:around(p,.25)};mappedBollards.push(q);const prop={...q.b,id,kind:'object',label:'Dissuasore'};mappedProps.push(prop);mappedPropIndex.add(prop);}
const bollardIndex=gridIndex(CELL,mappedBollards,o=>o.b);
function drawParkKerb(d,o){if(o.path){const p=midpoint(o.a,o.b);d.cube(p[0],.37,p[1],.17,.74,.17,col('#777c78'));return;}d.strip(o.a,o.b,.28,.20,col('#8e9082'));d.face(o.a,o.b,0,.20,col('#77796b'));d.face(o.b,o.a,0,.20,col('#77796b'));}
// Existing property/ditch geometry must not close surveyed tunnel mouths.
for(let i=mappedSolids.length-1;i>=0;i--){const o=mappedSolids[i],p=center(o);if(o.kind==='wall'&&tunnelAt(p[0],p[1],false,.2,1.4))mappedSolids.splice(i,1);}
for(let i=vehicleOnly.length-1;i>=0;i--){const o=vehicleOnly[i],p=center(o);if(tunnelAt(p[0],p[1],true,.2,1.4))vehicleOnly.splice(i,1);}
// A bridge is a real walkable deck over water: subtract its narrow
// corridor from the water rectangles, including strips whose centre lies
// elsewhere. Keep the remaining water and banks solid.
function bridgeCarve(box){
 const candidates=roadIndex.query(box).filter(r=>r.bridge||isPublicPassage(r));
 if(!candidates.length)return [box];
 const gap=(p,r)=>dist(p,nearestOn(r.a,r.b,p))-r.w/2-.25;
 const out=[];function cut(q,depth=0){const p=center(q),rx=(q.maxX-q.minX)/2,rz=(q.maxZ-q.minZ)/2,rad=Math.hypot(rx,rz),g=Math.min(...candidates.map(r=>gap(p,r)));
  if(g>rad){out.push(q);return;}if(g<-rad)return;
  if(depth>20||Math.max(rx,rz)<.12){if(g>0)out.push(q);return;}
  if(rx>rz){cut({...q,maxX:p[0]},depth+1);cut({...q,minX:p[0]},depth+1);}else{cut({...q,maxZ:p[1]},depth+1);cut({...q,minZ:p[1]},depth+1);}
 }cut(box);return out;
}
for(let i=mappedSolids.length-1;i>=0;i--){const o=mappedSolids[i];if(!String(o.id).startsWith('water-')&&!String(o.id).startsWith('watercourse-'))continue;const parts=bridgeCarve(o);if(parts.length===1&&parts[0]===o)continue;mappedSolids.splice(i,1,...parts);}
for(const r of roads.filter(r=>r.bridge&&!DRIVE.has(r.k)&&!ELEVATED_IDS.has(r.id))){const mid=midpoint(r.a,r.b),bb=around(mid,.28);if(!publicClear(mid,.35))continue;vehicleOnly.push({...bb,id:'bridge-foot-'+r.id,kind:'wall',label:'Ponticello ciclopedonale'});}
mappedSolids.push(...rail.solids);vehicleOnly.push(...rail.vehicleOnly);
const railWallIndex=gridIndex(CELL,rail.walls,o=>o.bb);
const mappedSolidIndex=gridIndex(24,mappedSolids);
function drawBarrier(d,o){
 const {a,b,k}=o,h=k==='hedge'?1.03:k==='wall'||k==='city_wall'||k==='retaining_wall'?1.32:1.55,w=k==='hedge'?.50:k==='wall'||k==='city_wall'||k==='retaining_wall'?.38:.22;
 const l=dist(a,b),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,ox=-dz*w/2,oz=dx*w/2;
 const c=col(k==='hedge'?'#56654c':k==='gate'?'#454e50':k==='fence'?'#59605a':'#77786d');
 d.quad([a[0]-ox,h,a[1]-oz],[b[0]-ox,h,b[1]-oz],[b[0]+ox,h,b[1]+oz],[a[0]+ox,h,a[1]+oz],c);
 d.face([a[0]-ox,a[1]-oz],[b[0]-ox,b[1]-oz],k==='fence'||k==='gate'?h-.10:0,h,c);d.face([b[0]+ox,b[1]+oz],[a[0]+ox,a[1]+oz],k==='fence'||k==='gate'?h-.10:0,h,c);
 if(k==='fence'||k==='gate'){d.strip(a,b,w+.03,.22,col('#96958a'));const n=Math.max(1,Math.ceil(l/.42));for(let i=0;i<n;i++){const t=i/n;d.cube(a[0]+(b[0]-a[0])*t,h/2,a[1]+(b[1]-a[1])*t,.10,h,.10,c);}}
}

const landColors={grass:palettes.grass,meadow:'#7f8571',forest:palettes.forest,wood:palettes.forest,park:palettes.green,garden:'#7b826d',pitch:'#6c7864',playground:'#948776',water:palettes.water,parking:palettes.parking,industrial:palettes.industrial,commercial:palettes.retail,residential:'#89877c',retail:palettes.retail,orchard:'#7b816a',farmyard:'#827b6b',recreation_ground:'#71806b',village_green:'#77816b',grassland:'#777f6a',scrub:'#727c66',allotments:'#807b65',cemetery:'#828477',basin:palettes.water,farmland:'#84826e'};
const bboxOfChunk=(x,z)=>({minX:x*CELL,maxX:(x+1)*CELL,minZ:z*CELL,maxZ:(z+1)*CELL});
class MeshData{
 constructor(){this.p=[];this.c=[];this.u=[];this.t=[];}
 vertex(x,y,z,c){const i=this.p.length/3;this.p.push(x,y,z);this.c.push(...c);this.u.push(x*.45,z*.45);return i;}
 tri(a,b,c,co){const i=[a,b,c].map(q=>this.vertex(...q,co));this.t.push(...i);}
 quad(a,b,c,d,co){const i=[a,b,c,d].map(q=>this.vertex(...q,co));this.t.push(i[0],i[1],i[2],i[0],i[2],i[3]);}
 poly(p,y,c){const v=tris(p);if(!v.t.length)return;const start=this.p.length/3;for(const q of v.p)this.vertex(q[0],typeof y==='function'?y(q):y,q[1],c);this.t.push(...v.t.map(n=>n+start));}
 strip(a,b,w,y,c){const l=dist(a,b);if(l<.001)return;const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,ox=-dz*w/2,oz=dx*w/2;this.quad([a[0]-ox,y,a[1]-oz],[b[0]-ox,y,b[1]-oz],[b[0]+ox,y,b[1]+oz],[a[0]+ox,y,a[1]+oz],c);}
 disc(p,r,y,c,n=12){const i=this.vertex(p[0],y,p[1],c);for(let k=0;k<n;k++){const a=k*Math.PI*2/n,b=(k+1)*Math.PI*2/n;this.t.push(i,this.vertex(p[0]+Math.cos(a)*r,y,p[1]+Math.sin(a)*r,c),this.vertex(p[0]+Math.cos(b)*r,y,p[1]+Math.sin(b)*r,c));}}
 rect(x,z,w,d,y,c){this.quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],c);}
 cube(x,y,z,w,h,d,c){
  const a=x-w/2,b=x+w/2,k=z-d/2,l=z+d/2,v=y-h/2,t=y+h/2;
  this.quad([a,t,k],[b,t,k],[b,t,l],[a,t,l],c);
  for(const [p,q] of [[[a,k],[b,k]],[[b,k],[b,l]],[[b,l],[a,l]],[[a,l],[a,k]]])this.quad([p[0],v,p[1]],[q[0],v,q[1]],[q[0],t,q[1]],[p[0],t,p[1]],c);
 }
 face(a,b,y1,y2,c,offset=0){const l=dist(a,b),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,ox=dz*offset,oz=-dx*offset;this.quad([a[0]+ox,y1,a[1]+oz],[b[0]+ox,y1,b[1]+oz],[b[0]+ox,y2,b[1]+oz],[a[0]+ox,y2,a[1]+oz],c);}
 mesh(B,scene,root,mat,name){if(!this.t.length)return null;const m=new B.Mesh(name,scene),v=new B.VertexData();v.positions=this.p;v.indices=this.t;v.colors=this.c;v.uvs=this.u;const normals=[];B.VertexData.ComputeNormals(this.p,this.t,normals);v.normals=normals;v.applyToMesh(m);m.material=mat;m.parent=root;m.isPickable=false;m.freezeWorldMatrix();return m;}
}
function areaParts(p,b){const q=clipped(p,b);return q.length>2?[q]:[];}
function building(mesh,roofMesh,o){
 if(o.canopy){
  // Open car wash/canopy, not a fictional wall across a surveyed road.
  const h=3.45;roofMesh.poly(o.p,()=>h,col('#77756e'));
  for(let i=0;i<o.p.length;i++){const a=o.p[i],b=o.p[(i+1)%o.p.length];roofMesh.face(a,b,h-.14,h,col('#686863'));if(publicClear(a,.20))mesh.cube(a[0],h/2,a[1],.13,h,.13,col('#77756d'));}
  return;
 }
 let p=o.p;let area=0;for(let i=0;i<p.length;i++)area+=p[i][0]*p[(i+1)%p.length][1]-p[(i+1)%p.length][0]*p[i][1];if(area<0)p=p.slice().reverse();
 const h=clip(Math.round(o.h/2.95),1,6)*2.95,id=hash(o.id),b=o.b,precinct=center(b),grey=precinct[0]>-750&&precinct[0]<-335&&precinct[1]>635&&precinct[1]<940,tone=grey?'#969696':palettes.walls[id%palettes.walls.length],roofColor=grey?'#737373':palettes.browns[(id>>>3)%palettes.browns.length];
 const c=center(b),roofType=o.roof==='gabled'||o.roof==='hipped',w=b.maxX-b.minX,d=b.maxZ-b.minZ;
 const axis=w>d?1:0,s=axis?d:w,rise=roofType?Math.min(1.4,s*.16):.12;
 const roofY=q=>h+.09+(roofType?rise*Math.max(0,1-Math.abs(q[axis]-c[axis])/Math.max(.5,s/2)):.0);
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],l=dist(a,b);if(l<.08)continue;
  const k=.82+.17*Math.abs((b[0]-a[0])/l);mesh.face(a,b,.01,h,col(tone,k));
  // A floor is 2.95m and a window 1.26m tall, with minimum 2.6m bay spacing.
  const dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,at=(n)=>[a[0]+dx*n,a[1]+dz*n];
  const count=Math.floor(l/2.6),levels=Math.round(h/2.95);
  for(let f=0;f<levels;f++){
   mesh.face(a,b,f*2.95+.08,f*2.95+.16,col('#807b72',k),.015);
   for(let j=0;j<count;j++){
    const x=(j+.5)*l/count,ww=Math.min(1.07,l/count*.43);
    if(f===0&&j===Math.floor(count/2)&&i===0){
     mesh.face(at(x-.55),at(x+.55),.025,2.1,col('#4c4a44'),.027);
     mesh.face(at(x-.42),at(x+.42),.07,1.96,col('#686359'),.033);
    }else{
     const y=f*2.95+.86;
     mesh.face(at(x-ww*.67),at(x+ww*.67),y-.07,y+1.34,col('#746d62'),.021);
     mesh.face(at(x-ww*.50),at(x+ww*.50),y,y+1.26,col((id+j+f*7)%7===0?'#d7cdb5':'#4c585c'),.029);
     mesh.face(at(x-.045),at(x+.045),y,y+1.26,col('#807c74'),.033);
    }
   }
  }
  mesh.face(a,b,h-.08,h+.06,col('#666058'),.02);
  const aH=roofY(a),bH=roofY(b);roofMesh.quad([a[0],h,a[1]],[b[0],h,b[1]],[b[0],bH,b[1]],[a[0],aH,a[1]],col(roofColor,.85));
 }
 if(roofType){
  // Separate halves along the ridge so a physically sloped roof never becomes a flat polygon fan.
  const ba={...b},bb={...b};if(axis===1){ba.maxZ=c[1];bb.minZ=c[1];}else{ba.maxX=c[0];bb.minX=c[0];}
  roofMesh.poly(clipped(p,ba),roofY,col(roofColor,1.06));roofMesh.poly(clipped(p,bb),roofY,col(roofColor,.86));
 }else roofMesh.poly(p,roofY,col(roofColor));
}
// The shopping complex is a single recognisable place, not apartments with
// tiled roofs. Analysed against 2024 aerial reference; original vector art.
const mallFootprints=geo.buildings.filter(b=>['r10701696:0','w545721941'].includes(b[0])).map(([id,name,kind,h,roof,p])=>({id,p:ring(p),b:boxOf(p),h:6.2}));
const raisedDecks=buildElevationSegments().map(o=>({...o,bb:around(o.mid,o.way.w/2+4)}));
const raisedDeckIndex=gridIndex(CELL,raisedDecks,o=>o.bb);
function drawRaisedDeck(d,o){
 const {u,v,way}=o,half=way.w/2;const at=(q,off,y)=>[q.p[0]+q.nx*off,y,q.p[1]+q.nz*off];
 const deck=col(way.footOnly?'#8a8980':'#55575a'),edge=col('#85877f'),wall=col('#777975');
 if(Math.max(u.h,v.h)<.015)return;
 d.quad(at(u,-half,u.h+.027),at(v,-half,v.h+.027),at(v,half,v.h+.027),at(u,half,u.h+.027),deck);
 for(const side of [-1,1]){
  const off=half*side,botU=u.h<2.55||EMBANKMENT_IDS.has(way.id)?0:u.h-.37,botV=v.h<2.55||EMBANKMENT_IDS.has(way.id)?0:v.h-.37;
  d.quad(at(u,off,botU),at(v,off,botV),at(v,off,v.h),at(u,off,u.h),wall);
  const a=at(u,off,u.h+.025),b=at(v,off,v.h+.025),c=at(v,off-side*.14,v.h+.025),e=at(u,off-side*.14,u.h+.025);d.quad(a,b,c,e,edge);
  // No transverse wall at junctions. Panels taper away at ground-level ends.
  const joint=ELEVATED_WAYS.some(q=>q!==way&&[0,1].some(i=>dist(i?q.p.at(-1):q.p[0],o.mid)<4.5&&Math.abs(q.height(i?q.length:0)-(u.h+v.h)/2)<.55));
  if(!joint&&Math.min(u.h,v.h)>.35){d.quad(at(u,off,u.h+.04),at(v,off,v.h+.04),at(v,off,v.h+.73),at(u,off,u.h+.73),wall);d.quad(at(u,off,u.h+.73),at(v,off,v.h+.73),at(v,off-side*.27,v.h+.73),at(u,off-side*.27,u.h+.73),edge);}
 }
 if(!way.footOnly&&way.w>5.6)d.quad(at(u,-.055,u.h+.038),at(v,-.055,v.h+.038),at(v,.055,v.h+.038),at(u,.055,u.h+.038),col('#c8c9bf'));
}
function mallTile(d,b,o,keyX,keyZ){
 const p=clipped(o.p,b);if(p.length<3)return;
 const h=o.h,wall=col('#828384'),roof=col('#646565'),rim=col('#9a9b9b');
 d.poly(p,()=>h,roof);
 // Only draw actual perimeter walls; tile cut edges are never walls.
 for(let i=0;i<o.p.length;i++){
  const a=o.p[i],q=o.p[(i+1)%o.p.length],len=dist(a,q),n=Math.max(1,Math.ceil(len/2));
  for(let j=0;j<n;j++){const u=[lerpLocal(a[0],q[0],j/n),lerpLocal(a[1],q[1],j/n)],v=[lerpLocal(a[0],q[0],(j+1)/n),lerpLocal(a[1],q[1],(j+1)/n)],m=midpoint(u,v);if(!owned(keyX,keyZ,m))continue;
   const access=!publicClear(m,.1);d.face(u,v,access?3.15:.015,h,wall);d.face(u,v,h-.12,h+.04,rim,.02);
   if(!access&&j%5===1)d.face(u,v,1.3,2.7,col('#65696b'),.027);
  }
 }
 if(o.id==='r10701696:0'){
  // Two distinctive octagonal entrance towers and muted curved glazing.
  for(const [x,z,r] of [[-634.5,734.5,17.1],[-405,771,17.1]]){
   if(!owned(keyX,keyZ,[x,z]))continue;
   const pts=Array.from({length:8},(_,i)=>[x+r*Math.cos((i+.5)*Math.PI/4),z+r*Math.sin((i+.5)*Math.PI/4)]);
   for(let i=0;i<8;i++){const a=pts[i],q=pts[(i+1)%8];d.face(a,q,h,8.35,col('#747575'));d.face(a,q,8.35,8.53,rim);}
   d.poly(pts,()=>8.52,col('#818284'));
   for(let i=0;i<12;i++){const a=Math.PI+i*Math.PI/12,q=Math.PI+(i+1)*Math.PI/12;
    const u=[x+10.7*Math.cos(a),z+10.7*Math.sin(a)],v=[x+10.7*Math.cos(q),z+10.7*Math.sin(q)];
    d.quad([x+3.1*Math.cos(a),9.35,z+3.1*Math.sin(a)],[u[0],8.6,u[1]],[v[0],8.6,v[1]],[x+3.1*Math.cos(q),9.35,z+3.1*Math.sin(q)],col(i%2?'#9b9d9e':'#8c8f91'));
   }
  }
  // Ribbed flat roof: low charcoal mechanical units and white skylights,
  // distributed in rows following the footprint rather than photographic pixels.
  for(let x=Math.floor(b.minX/13)*13;x<=b.maxX;x+=13)for(let z=Math.floor(b.minZ/12)*12;z<=b.maxZ;z+=12){
   if(!owned(keyX,keyZ,[x,z])||!inside([x,z],o.p)||![[x-2,z],[x+2,z],[x,z-1],[x,z+1]].every(q=>inside(q,o.p)))continue;
   if(Math.hypot(x+634.5,z-734.5)<19||Math.hypot(x+405,z-771)<19)continue;
   const n=hash(x+':'+z);if(n%3===0)d.cube(x,h+.22,z,2.9,.44,1.8,col('#96989a'));else d.cube(x,h+.045,z,2.15,.09,.75,col('#b0b0b0'));
  }
 }else{
  // Independent western wing, rows of dark-grey photovoltaic modules.
  for(let x=Math.floor(b.minX/6)*6;x<=b.maxX;x+=6)for(let z=Math.floor(b.minZ/7)*7;z<=b.maxZ;z+=7){if(!owned(keyX,keyZ,[x,z])||![[x-2.4,z-2.8],[x+2.4,z-2.8],[x-2.4,z+2.8],[x+2.4,z+2.8]].every(q=>inside(q,o.p)))continue;d.cube(x,h+.1,z,4.7,.20,5.6,col('#434748'));for(let i=-1;i<=1;i++)d.cube(x+i*1.35,h+.21,z,.045,.02,5.6,col('#939596'));}
 }
}
const lerpLocal=(a,b,t)=>a+(b-a)*t;
function storyDoor(mesh,o){
 const d=o.door,t=[-Math.cos(d.yaw),Math.sin(d.yaw)],a=(w)=>[d.x+t[0]*w,d.z+t[1]*w],p=o===AURORA?'#8f7658':'#898477';
 mesh.face(a(-.70),a(.70),.025,2.25,col('#4c4741'),.035);mesh.face(a(-.60),a(.60),.09,2.10,col(p),.043);mesh.face(a(-.49),a(.49),.17,1.98,col(o===HOME?'#464d4c':'#3e4c4e'),.052);
 mesh.face(a(.27),a(.40),.94,1.01,col('#d1c5aa'),.064);
 if(o===AURORA){mesh.face(a(-1.5),a(1.5),2.29,2.57,col('#695444'),.04);}
}
function midpoint(p,q){return [(p[0]+q[0])/2,(p[1]+q[1])/2]}
function owned(x,z,p){return Math.floor(p[0]/CELL)===x&&Math.floor(p[1]/CELL)===z;}
// A single opaque texture per 64m ground tile. All land, asphalt, water and
// paint are composed *before* upload to the GPU: exactly one physical surface,
// no stacked transparent color projections or coplanar pavement triangles.
function groundTile(B,scene,holder,b,key){
 const size=512,scale=size/CELL,texture=new B.DynamicTexture('Fonteviva suolo unico '+key,{width:size,height:size},scene,true,B.Texture.TRILINEAR_SAMPLINGMODE),c=texture.getContext();
 c.save();c.setTransform(scale,0,0,-scale,-b.minX*scale,b.maxZ*scale);c.globalAlpha=1;c.globalCompositeOperation='source-over';
 const rect=(x,z,w,d,color)=>{c.fillStyle=color;c.fillRect(x-w/2,z-d/2,w,d);};
 const disc=(p,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(p[0],p[1],r,0,Math.PI*2);c.fill();};
 const stroke=(a,z,w,color,cap='butt')=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap=cap;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(z[0],z[1]);c.stroke();};
 const polygon=(a,color)=>{c.fillStyle=color;c.beginPath();for(const ring of [a.p,...(a.holes??[])]){if(!ring.length)continue;c.moveTo(...ring[0]);for(let i=1;i<ring.length;i++)c.lineTo(...ring[i]);c.closePath();}c.fill('evenodd');};
 rect((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2,CELL,CELL,palettes.ground);
 const priority={residential:1,farmland:1,industrial:1,retail:1,commercial:1,farmyard:1,forest:2,wood:2,grass:2,meadow:2,park:3,garden:3,parking:4,water:5,basin:5,pitch:4,playground:4};
 // Pixel-art water highlights are baked into the opaque ground atlas.
 // World-anchored dashes stay aligned across adjacent streamed tiles.
 const ripples=(bb=b)=>{const loX=Math.max(b.minX,bb.minX),hiX=Math.min(b.maxX,bb.maxX),loZ=Math.max(b.minZ,bb.minZ),hiZ=Math.min(b.maxZ,bb.maxZ);for(let z=Math.floor(loZ/1.35)*1.35;z<hiZ+1.4;z+=1.35){const row=Math.round(z/1.35);for(let x=Math.floor(loX/2.6)*2.6+(row%2)*.73-2.6;x<hiX+2.6;x+=2.6){const n=hash(Math.round(x*100)+':'+row),l=.48+(n%5)*.11;stroke([x,z],[x+l,z],.11,n%4===0?'#a0afb0':'#7b9397');if(n%3===0)stroke([x+.15,z+.21],[x+l-.06,z+.21],.08,'#49656d');}}};
 const areas=areaIndex.query(b).sort((a,z)=>(priority[a.k]??2)-(priority[z.k]??2)||a.i-z.i);
 for(const a of areas){polygon(a,landColors[a.k]??palettes.ground);if(a.k==='water'||a.k==='basin'){c.save();c.clip('evenodd');ripples(a.b);c.restore();}}
 const pavedPattern=(bb,base='#96938a')=>{for(let z=Math.floor(Math.max(b.minZ,bb.minZ)/.64)*.64;z<Math.min(b.maxZ,bb.maxZ)+.64;z+=.64){const row=Math.round(z/.64);for(let x=Math.floor(Math.max(b.minX,bb.minX)/.92)*.92-(row%2)*.46;x<Math.min(b.maxX,bb.maxX)+.92;x+=.92){rect(x+.43,z+.29,.86,.54,hash(Math.round(x*100)+':'+row)%4===0?'#aaa69b':base);}}};
 for(const a of urbanAreaIndex.query(b)){
  if(a.kind==='plaza'){polygon(a,'#76766f');c.save();c.clip('evenodd');pavedPattern(a.b);c.restore();continue;}
  if(a.kind==='playground'){polygon(a,a.surface==='tartan'?'#9a7868':'#8c8975');continue;}
  if(a.kind!=='pitch')continue;
  const soccer=a.sport==='soccer',basket=a.sport.includes('basketball'),tennis=a.sport==='tennis',athletics=a.sport==='athletics';
  if(!soccer&&!basket&&!tennis&&!athletics)continue;
  const tone=soccer?'#657d59':basket?'#967b68':tennis?'#767b69':'#8d7165';
  polygon(a,tone);c.save();c.clip('evenodd');
  // Oriented line art from the mapped field footprint, no floating overlays.
  let edge=null,len=0;for(let i=1;i<a.p.length;i++){const l=dist(a.p[i-1],a.p[i]);if(l>len){len=l;edge=[a.p[i-1],a.p[i]];}}
  if(edge&&len>2){const ux=(edge[1][0]-edge[0][0])/len,uz=(edge[1][1]-edge[0][1])/len,vx=-uz,vz=ux,us=a.p.map(p=>p[0]*ux+p[1]*uz),vs=a.p.map(p=>p[0]*vx+p[1]*vz),u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs),L=u1-u0,W=v1-v0,at=(u,v)=>[ux*u+vx*v,uz*u+vz*v],m=(u0+u1)/2,n=(v0+v1)/2;
   const line=(u,v,x,z,w=.11)=>stroke(at(u,v),at(x,z),w,'#d7d4be','butt'),outline=(l,r,t,d)=>{line(l,t,r,t);line(r,t,r,d);line(r,d,l,d);line(l,d,l,t);};
   if(L>3&&W>3){if(athletics){for(const k of [.1,.24,.38]){const cen=at(m,n);c.save();c.translate(...cen);c.rotate(Math.atan2(uz,ux));c.strokeStyle='#c9bbaa';c.lineWidth=.11;c.beginPath();c.ellipse(0,0,L*(.5-k/3),W*(.5-k/3),0,0,Math.PI*2);c.stroke();c.restore();}}
    else{const l=u0+.55,r=u1-.55,t=v0+.55,d=v1-.55;outline(l,r,t,d);line(m,t,m,d);const cen=at(m,n);c.beginPath();c.arc(cen[0],cen[1],Math.min(W*.20,L*.15),0,Math.PI*2);c.strokeStyle='#d7d4be';c.lineWidth=.11;c.stroke();if(soccer){const a=Math.min(L*.16,15),k=W*.25;outline(l,l+a,n-k,n+k);outline(r-a,r,n-k,n+k);}else if(basket){const a=Math.min(L*.16,5.2),k=W*.17;outline(l,l+a,n-k,n+k);outline(r-a,r,n-k,n+k);}else if(tennis){line(l,n,r,n);line(m-L*.23,t,m-L*.23,d);line(m+L*.23,t,m+L*.23,d);}}
   }
  }c.restore();
 }
 const wide={minX:b.minX-9,maxX:b.maxX+9,minZ:b.minZ-9,maxZ:b.maxZ+9};
 for(const o of waterPaintIndex.query(wide)){const w=waterWidth(o.k);stroke(o.a,o.b,w+.45,'#606f65','round');stroke(o.a,o.b,w,palettes.water,'round');const l=dist(o.a,o.b);if(l<.05)continue;const dx=(o.b[0]-o.a[0])/l,dz=(o.b[1]-o.a[1])/l;for(let t=.28;t<l-.12;t+=.95){const k=Math.min(l,t+.40);stroke([o.a[0]+dx*t-dz*w*.12,o.a[1]+dz*t+dx*w*.12],[o.a[0]+dx*k-dz*w*.12,o.a[1]+dz*k+dx*w*.12],.095,'#8fa2a4','round');}}
 for(const o of lineIndex.query(wide)){
  if(['rail','light_rail','disused'].includes(o.k))continue;
  else if(o.k==='hedge'||o.k==='tree_row')stroke(o.a,o.b,.72,'#627155','round');
 }
 const roadsHere=roadIndex.query(wide).filter(q=>!ELEVATED_IDS.has(q.id)||heightAtWay(q.id,midpoint(q.a,q.b))<.08);
 for(const q of roadsHere)if(DRIVE.has(q.k))stroke(q.a,q.b,q.w+2.35,palettes.paveEdge,'round');
 for(const q of roadsHere)if(DRIVE.has(q.k))stroke(q.a,q.b,q.w+1.8,palettes.pave,'round');
 for(const q of roadsHere)if(!DRIVE.has(q.k))stroke(q.a,q.b,q.w,palettes.pave,'round');
 for(const q of roadsHere)if(DRIVE.has(q.k))stroke(q.a,q.b,q.w,palettes.asphalt,'round');
 // Real mapped paving and cycleways. Paint into the road atlas, no second mesh.
 for(const q of roadsHere){const info=ROAD_DECOR[q.id];if(!info)continue;const l=dist(q.a,q.b);if(l<.05)continue;const dx=(q.b[0]-q.a[0])/l,dz=(q.b[1]-q.a[1])/l;
  if(['sett','cobblestone','paving_stones','unhewn_cobblestone'].includes(info.surface)&&!q.bridge){const w=q.w,ox=-dz*w/2,oz=dx*w/2;c.save();c.beginPath();c.moveTo(q.a[0]+ox,q.a[1]+oz);c.lineTo(q.b[0]+ox,q.b[1]+oz);c.lineTo(q.b[0]-ox,q.b[1]-oz);c.lineTo(q.a[0]-ox,q.a[1]-oz);c.closePath();c.clip();pavedPattern(q.bb,'#8e8b82');c.restore();}
  if(info.bike&&!DRIVE.has(q.k)&&!q.bridge){stroke(q.a,q.b,q.w,'#906f62','round');if(l>5){const p=midpoint(q.a,q.b),at=(x,z)=>[p[0]+dx*x-dz*z,p[1]+dz*x+dx*z],paint='#d1c9b8';for(const x of [-.35,.35]){const v=at(x,0);c.beginPath();c.arc(...v,.23,0,Math.PI*2);c.strokeStyle=paint;c.lineWidth=.07;c.stroke();}stroke(at(-.35,0),at(0,.29),.075,paint);stroke(at(0,.29),at(.35,0),.075,paint);stroke(at(-.35,0),at(.35,0),.075,paint);stroke(at(.06,.29),at(.06,.44),.07,paint);}}
  else if(info.bike&&DRIVE.has(q.k)){for(const side of [-1,1]){const tag=(side<0?info.left:info.right)||info.both||info.cycleway;if(!['lane','opposite_lane','track','opposite_track'].includes(tag))continue;const r=q.w/2-.65,u=[q.a[0]-dz*r*side,q.a[1]+dx*r*side],v=[q.b[0]-dz*r*side,q.b[1]+dx*r*side];stroke(u,v,.95,'#906f62','round');}}
 }
 // Wood-toned planks clearly distinguish the pedestrian deck from water.
 for(const q of roadsHere.filter(r=>r.bridge&&!DRIVE.has(r.k))){const l=dist(q.a,q.b);if(l<.05)continue;const dx=(q.b[0]-q.a[0])/l,dz=(q.b[1]-q.a[1])/l;stroke(q.a,q.b,q.w+.16,'#4e4e46','butt');stroke(q.a,q.b,q.w,'#a2967c','butt');for(let t=.16;t<l;t+=.38){const p=[q.a[0]+dx*t,q.a[1]+dz*t],r=q.w/2;stroke([p[0]-dz*r,p[1]+dx*r],[p[0]+dz*r,p[1]-dx*r],.075,'#776f60');}}
 // Paint marks into the same opaque pixel buffer, never on a second plane.
 for(const q of roadsHere){if(!DRIVE.has(q.k)||q.w<5.6)continue;const l=dist(q.a,q.b);for(let t=1;t<l-.75;t+=3.8){const k=t/l,u=Math.min(1,(t+1.6)/l),a=[q.a[0]+(q.b[0]-q.a[0])*k,q.a[1]+(q.b[1]-q.a[1])*k],z=[q.a[0]+(q.b[0]-q.a[0])*u,q.a[1]+(q.b[1]-q.a[1])*u];stroke(a,z,.09,palettes.paint);}}
 for(const o of drawPoiIndex.query(wide)){
  const [x,z]=o.p;if(o.k==='spring'){disc(o.p,2.2,'#73816b');disc(o.p,1.85,palettes.water);c.save();c.clip();ripples(around(o.p,1.85));c.restore();}
  if(o.k==='crossing'){const q=nearestRoad(o.p,13);if(!q||q.d>4)continue;const l=dist(q.o.a,q.o.b),dx=(q.o.b[0]-q.o.a[0])/l,dz=(q.o.b[1]-q.o.a[1])/l;for(let i=-Math.floor(q.o.w*.66);i<=Math.floor(q.o.w*.66);i++){const p=[x-dz*i*.7,z+dx*i*.7];stroke([p[0]-dx*.48,p[1]-dz*.48],[p[0]+dx*.48,p[1]+dz*.48],.33,palettes.paint);}}
 }
 for(const o of stallIndex.query(wide)){const {p,along,side}=o,at=(u,v)=>[p[0]+along[0]*u+side[0]*v,p[1]+along[1]*u+side[1]*v];const hl=o.halfLength,hw=o.halfWidth;for(const v of [-hw,hw])stroke(at(-hl,v),at(hl,v),.10,palettes.paint);if(o.mode==='parallel'){stroke(at(-hl,-hw),at(-hl,hw),.10,palettes.paint);stroke(at(hl,-hw),at(hl,hw),.10,palettes.paint);}else stroke(at(-hl,-hw),at(-hl,hw),.10,palettes.paint);}
 // R135: short tunnel approaches, then the continuous above-ground tracks.
 for(const t of UNDERPASSES){if(!over(boxOf(t.p),wide,2))continue;for(let i=1;i<t.p.length;i++){
  const a=t.p[i-1],z=t.p[i],l=dist(a,z),n=Math.max(1,Math.ceil(l/1.2));
  for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n,p=[a[0]+(z[0]-a[0])*u,a[1]+(z[1]-a[1])*u],q=[a[0]+(z[0]-a[0])*v,a[1]+(z[1]-a[1])*v],m=midpoint(p,q);
   if(railCovered(...m))continue;
   // Station passages are below the surface; their approach shading must
   // never be drawn transversely across Via dell'Armistizio (or another
   // mapped surface road). Cut the visible slope back from the intersection.
   if([p,m,q].some(v=>roadIndex.query(around(v,2)).some(r=>r.id!==t.id&&DRIVE.has(r.k)&&!UNDERPASSES.some(u=>u.id===r.id)&&dist(v,nearestOn(r.a,r.b,v))<r.w/2+.45)))continue;
   const depth=underpassVisual(...m,t.car).depth,shade=Math.round(85-34*depth/3.1),gray='#'+[shade,shade,shade+3].map(x=>x.toString(16).padStart(2,'0')).join('');stroke(p,q,t.w+0.65,'#85827a');stroke(p,q,t.w,gray);
  }
 }}
 // One continuous ballast surface covers all road markings below the deck.
 const railLow=[],railHigh=[];for(let x=b.minX-1;x<=b.maxX+1;x+=1){const e=envelope(x);if(e){railLow.push([x,e[0]]);railHigh.push([x,e[1]]);}}
 if(railLow.length>1&&Math.min(...railLow.map(p=>p[1]))<b.maxZ+2&&Math.max(...railHigh.map(p=>p[1]))>b.minZ-2)polygon({p:[...railLow,...railHigh.reverse()]},'#6e685e');
 const railHere=lineIndex.query(wide).filter(o=>['rail','light_rail','disused'].includes(o.k));
 for(const o of railHere)stroke(o.a,o.b,3.3,'#80766a','round');
 for(const o of railHere){
  const l=dist(o.a,o.b);if(l<.05)continue;const dx=(o.b[0]-o.a[0])/l,dz=(o.b[1]-o.a[1])/l;
  for(let j=0;j<l;j+=.65){const x=o.a[0]+dx*j,z=o.a[1]+dz*j;stroke([x-dz*1.12,z+dx*1.12],[x+dz*1.12,z-dx*1.12],.19,'#4e4841');}
  for(const sign of [-1,1]){const x=-dz*.76*sign,z=dx*.76*sign;stroke([o.a[0]+x,o.a[1]+z],[o.b[0]+x,o.b[1]+z],.15,'#34393a','round');stroke([o.a[0]+x-.045,o.a[1]+z],[o.b[0]+x-.045,o.b[1]+z],.06,'#a5a8a2','round');}
 }
 if(pointIn(geo.rescueBase[0],geo.rescueBase[1],wide)){const p=geo.rescueBase;rect(p[0],p[1],7,5,'#5b605e');rect(p[0],p[1],.38,1.7,'#b4c6bc');rect(p[0],p[1],1.7,.38,'#b4c6bc');}
 c.restore();texture.update();texture.hasAlpha=false;texture.wrapU=texture.wrapV=B.Texture.CLAMP_ADDRESSMODE;texture.anisotropicFilteringLevel=4;
 const mat=makeMat(B,scene,'Fonteviva suolo opaco '+key,0);mat.disableLighting=true;mat.emissiveColor=B.Color3.White();mat.diffuseTexture=texture;mat.diffuseColor=B.Color3.White();mat.specularColor=B.Color3.Black();
 const mesh=new B.Mesh('Fonteviva unico piano '+key,scene),v=new B.VertexData(),normals=[];v.positions=[b.minX,0,b.minZ,b.maxX,0,b.minZ,b.maxX,0,b.maxZ,b.minX,0,b.maxZ];v.indices=[0,1,2,0,2,3];v.uvs=[0,0,1,0,1,1,0,1];B.VertexData.ComputeNormals(v.positions,v.indices,normals);v.normals=normals;v.applyToMesh(mesh);mesh.parent=holder;mesh.material=mat;mesh.isPickable=false;mesh.freezeWorldMatrix();holder.metadata={...holder.metadata,groundMat:mat};
}
function furniture(d,lamp,o){
 const [x,z]=o.p,h=hash(o.id);
 if(o.k==='street_lamp'){
  d.cube(x,1.41,z,.13,2.8,.13,col('#4b5150'));const [ux,uz]=o.look??[1,0],a=[x,z],b=[x+ux*.50,z+uz*.50],metal=col('#4e5554');d.strip(a,b,.095,2.80,metal);d.face(a,b,2.72,2.80,metal,.0475);d.face(b,a,2.72,2.80,metal,.0475);lamp.cube(x+ux*.49,2.70,z+uz*.49,.27,.13,.27,col('#fffdf0'));
 }else if(o.k==='plaza_planter'||o.k==='planter'){
  if(buildingsAt(o.p)||roadIndex.query(around(o.p,3)).some(q=>DRIVE.has(q.k)&&dist(o.p,nearestOn(q.a,q.b,o.p))<q.w/2+(o.k==='plaza_planter'?2:.5)))return;
  const r=o.k==='plaza_planter'?1.90:.54,inner=r*.68,h=o.k==='plaza_planter'?.48:.50,N=20;
  d.disc(o.p,inner,h-.08,col('#514a3e'),N);for(let i=0;i<N;i++){const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N,u=[x+r*Math.cos(a),z+r*Math.sin(a)],v=[x+r*Math.cos(b),z+r*Math.sin(b)],s=[x+inner*Math.cos(a),z+inner*Math.sin(a)],t=[x+inner*Math.cos(b),z+inner*Math.sin(b)];d.face(u,v,0,h,col('#85847b'));d.quad([u[0],h,u[1]],[v[0],h,v[1]],[t[0],h,t[1]],[s[0],h,s[1]],col('#aba495'));}
  for(let i=0;i<(o.k==='plaza_planter'?21:5);i++){const a=i*2.399,r0=inner*.78*Math.sqrt((i+.5)/(o.k==='plaza_planter'?21:5)),p=[x+Math.cos(a)*r0,z+Math.sin(a)*r0];d.disc(p,.19,.59,col('#627653'),7);d.disc(p,.075,.64,col(['#a99581','#b29d68','#a97578'][i%3]),6);}
 }else if(o.k==='bicycle_parking'){
  if(!buildingsAt(o.p)&&roadClearance(o.p,.25)){for(let i=-1;i<=1;i++){const z0=z+i*.40;d.cube(x-.28,.32,z0,.06,.64,.06,col('#6e7472'));d.cube(x+.28,.32,z0,.06,.64,.06,col('#6e7472'));d.cube(x,.63,z0,.60,.06,.06,col('#8e928d'));}}
 }else if(o.k==='drinking_water'){if(roadClearance(o.p,.20)&&!buildingsAt(o.p)){d.cube(x,.44,z,.22,.88,.22,col('#707c7b'));d.cube(x,.78,z+.17,.16,.09,.22,col('#b0b3a5'));}}
 else if(o.k==='public_bookcase'){if(!buildingsAt(o.p)&&roadClearance(o.p,.3)){d.cube(x,.77,z,.63,1.54,.35,col('#736a5b'));d.cube(x,.91,z-.19,.52,.62,.045,col('#5b6b72'));}}
 else if(o.k==='charging_station'){if(!buildingsAt(o.p)&&roadClearance(o.p,.2)){d.cube(x,.66,z,.36,1.32,.26,col('#a3a6a0'));d.cube(x,.94,z-.15,.25,.28,.05,col('#496064'));}}
 else if(o.k==='information'){if(!buildingsAt(o.p)&&roadClearance(o.p,.3)){d.cube(x,.76,z,.10,1.52,.1,col('#565d59'));d.cube(x,1.27,z,.63,.54,.08,col('#a2a796'));}}
 else if(o.k==='fountain'){if(!buildingsAt(o.p)&&roadClearance(o.p,.65)){d.disc(o.p,.64,.18,col('#89887e'),14);d.disc(o.p,.48,.21,col('#59747c'),14);d.cube(x,.35,z,.12,.55,.12,col('#a5a59b'));}}
 else if(o.k==='artwork'){if(!buildingsAt(o.p)&&roadClearance(o.p,.5)){d.cube(x,.20,z,.74,.40,.74,col('#88867e'));d.cube(x,.82,z,.36,.95,.30,col('#8b8171'));}}
 else if(o.k==='tree'){
  d.cube(x,.75,z,.16,1.5,.16,col('#645647'));const r=.65+(h%8)*.10;
  d.disc([x,z],r,1.9,col('#52634f'),9);d.disc([x-.17,z+.20],r*.72,2.02,col('#697b60'),10);d.disc([x+.30,z-.23],r*.62,1.96,col('#5b6d54'),8);
 }else if(o.k==='bench'){d.cube(x,.37,z,1.45,.09,.43,col('#817060'));d.cube(x,.65,z-.16,1.45,.38,.07,col('#756557'));}
 else if(o.k==='waste_basket'){d.cube(x,.42,z,.46,.84,.42,col('#505a57'));d.rect(x,z,.51,.47,.86,col('#72756b'));}
 else if(o.k==='bus_stop'){d.cube(x,.9,z,.10,1.8,.1,col('#777c78'));d.cube(x,1.85,z,.37,.31,.16,col('#a7ae9a'));}
 else if(o.k==='spring'){
  // Low masonry rim: visible and physically impassable; the water is part of the ground atlas.
  const N=20,R=1.98;for(let i=0;i<N;i++){const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N;const u=[x+R*Math.cos(a),z+R*Math.sin(a)],v=[x+R*Math.cos(b),z+R*Math.sin(b)];d.strip(u,v,.30,.42,col('#85867a'));d.face(u,v,0,.42,col('#6b6e63'));}
 }
 else if(o.k==='fuel'){
  if(!buildingsAt(o.p)){d.cube(x,2.4,z,6.2,.19,4.0,col('#838178'));for(const [dx,dz] of [[-2.5,-1.3],[2.5,-1.3],[-2.5,1.3],[2.5,1.3]])d.cube(x+dx,1.22,z+dz,.17,2.44,.17,col('#535552'));for(const dx of [-1.4,1.4])d.cube(x+dx,.65,z,.5,1.3,.57,col('#a49d83'));}
 }
}
// Quiet Fonteviva: sidewalk/shoulder corridors and deliberate crosswalks.
// A resident is never assigned a path casually across a carriageway.
const routeCandidates=[];
const walkDenied=r=>['no','private'].includes(PED_RULES[r.id]?.foot)||['no','private'].includes(PED_RULES[r.id]?.access);
const motorRoad=r=>DRIVE.has(r.k)&&r.service!=='driveway'&&r.service!=='parking_aisle';
const inTraffic=(p,pad=.12)=>roadIndex.query(around(p,pad)).some(r=>motorRoad(r)&&dist(p,nearestOn(r.a,r.b,p))<r.w/2+pad);
function pedFree(p){return !buildingsAt(p)&&!mappedSolidIndex.query(around(p,.19)).length&&!mappedPropIndex.query(around(p,.20)).length;}
function walkSide(r,side){const tags=PED_RULES[r.id]??{},tag=tags[side>0?'sidewalk:left':'sidewalk:right']??tags.sidewalk;if(tag==='no'||tag==='none'||tag==='separate'||r.k==='track')return 'shoulder';if(tag==='left'&&side<0||tag==='right'&&side>0)return 'shoulder';return 'sidewalk';}
function pushRoute(a,b,r,kind,crossing=null){
 const l=dist(a,b);if(l<3.2&&!crossing)return;
 const key=(crossing?'cross-'+crossing.key:r.id)+':'+a.map(n=>n.toFixed(1)).join(',');
 const offset=crossing?(hash(key)%2?.02:.98):kind==='shoulder'?.08:.2+(hash(key)%61)/100;
 routeCandidates.push({key,a:{x:a[0],z:a[1]},b:{x:b[0],z:b[1]},offset,speed:crossing?1.52:1.04+(hash(key)%33)/100,variant:hash(key)%12,mid:midpoint(a,b),bbox:boxOf([a,b]),kind,...(crossing?{crossing}:{}),...(kind==='shoulder'?{oneWay:true}: {})});
}
for(const r of roads){
 if(ELEVATED_IDS.has(r.id)||['motorway','motorway_link','trunk','trunk_link'].includes(r.k)||walkDenied(r)||r.service==='driveway'||r.service==='parking_aisle'||dist(r.a,r.b)<4||!isPublicPassage(r))continue;
 const l=dist(r.a,r.b),dx=(r.b[0]-r.a[0])/l,dz=(r.b[1]-r.a[1])/l,offset=DRIVE.has(r.k)?r.w/2+.60:0;
 for(const side of (offset?[-1,1]:[0])){
  const kind=offset?walkSide(r,side):'path';
  let a=[r.a[0]+dx*.5-dz*offset*side,r.a[1]+dz*.5+dx*offset*side],b=[r.b[0]-dx*.5-dz*offset*side,r.b[1]-dz*.5+dx*offset*side];
  // A shoulder resident walks with the shoulder on their right. Do not have
  // them reverse in the same lane when they reach the end of the segment.
  if(kind==='shoulder'&&side>0)[a,b]=[b,a];
  const n=Math.max(2,Math.ceil(dist(a,b)/.6));let begin=null,last=null;
  for(let i=0;i<=n;i++){const f=i/n,p=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f],ok=!inTraffic(p,.33)&&pedFree(p);
   if(ok){begin??=p;last=p;}if((!ok||i===n)&&begin){if(last&&dist(begin,last)>=3.2)pushRoute(begin,last,r,kind);begin=null;last=null;}
  }
 }
}
const crossLocations=[],crossLocationIndex=gridIndex(24,[],o=>o.bb);
function makeCrossing(p,r,marked,key){
 if(!r||!motorRoad(r)||['motorway','motorway_link','trunk','trunk_link'].includes(r.k)||walkDenied(r))return;
 const center=nearestOn(r.a,r.b,p),l=dist(r.a,r.b);if(l<.05)return;
 if(crossLocationIndex.query(around(center,marked?3:26)).some(o=>dist(o.p,center)<(marked?3:26)))return;
 const dx=(r.b[0]-r.a[0])/l,dz=(r.b[1]-r.a[1])/l,normal=[-dz,dx];
 const end=side=>{for(let extra=.65;extra<3.0;extra+=.35){const q=[center[0]+normal[0]*(r.w/2+extra)*side,center[1]+normal[1]*(r.w/2+extra)*side];if(!inTraffic(q,.25)&&pedFree(q))return q;}return null;};
 const a=end(-1),b=end(1);if(!a||!b)return;const length=dist(a,b);
 if(length>r.w+6)return;
 for(let i=0;i<=Math.ceil(length/.25);i++){const f=i/Math.ceil(length/.25),q=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];if(!pedFree(q))return;}
 const ent=Math.max(.08,(dist(a,center)-r.w/2)/length),exit=Math.min(.92,1-(dist(b,center)-r.w/2)/length);
 const crossing={key,marked,from:ent,to:exit,center:{x:center[0],z:center[1]},width:r.w};pushRoute(a,b,r,'crossing',crossing);
 const o={p:center,bb:around(center,.3)};crossLocations.push(o);crossLocationIndex.add(o);
}
for(const o of mappedPOIs.filter(q=>q.k==='crossing')){const q=nearestRoad(o.p,8);if(q&&q.d<Math.min(4,q.o.w/2+.8))makeCrossing(o.p,q.o,true,o.id);}
// Where no marked crossing is nearby, permit a mapped foot/cycle path that
// physically intersects an ordinary road. Prefer any nearby marked crossing.
for(const f of roads.filter(q=>!DRIVE.has(q.k)&&isPublicPassage(q)&&!walkDenied(q)))for(const r of roadIndex.query(f.bb)){
 if(!motorRoad(r)||['primary','secondary','trunk','motorway'].includes(r.k))continue;
 const x=r.b[0]-r.a[0],z=r.b[1]-r.a[1],u=f.b[0]-f.a[0],v=f.b[1]-f.a[1],det=x*v-z*u,L=Math.hypot(x,z),M=Math.hypot(u,v);
 if(L<.2||M<.2||Math.abs(det)/(L*M)<.70)continue;const dx=f.a[0]-r.a[0],dz=f.a[1]-r.a[1],t=(dx*v-dz*u)/det,j=(dx*z-dz*x)/det;if(t<0||t>1||j<0||j>1)continue;
 const p=[r.a[0]+x*t,r.a[1]+z*t];if(!crossLocationIndex.query(around(p,28)).some(o=>dist(o.p,p)<28))makeCrossing(p,r,false,f.id+'-'+r.id);
}
export function fontePedestrianRoutes(){return routeCandidates;}
const routeIndex=gridIndex(CELL,routeCandidates,r=>r.bbox);
export function fontePopulationDensity(focus){
 const p=[focus.x,focus.z],b=around(p,110);
 const dwellings=buildingIndex.query(b).filter(o=>!o.canopy&&['residential','house','apartments','yes','terrace','detached','commercial','retail'].includes(o.kind)&&dist(center(o.b),p)<108);
 const central=clip(1-Math.hypot(p[0]+90,p[1]+60)/540,0,1);
 const mall=clip(1-Math.hypot(p[0]+520,p[1]-825)/190,0,1);
 const publicPlaces=publicParkIndex.query(around(p,55)).length*.04;
 return clip(dwellings.length/65*.72+central*.28+mall*.85+publicPlaces,0,1);
}
function cityRoutesNear(focus,max=9){
 const p=[focus.x,focus.z],b=around(p,38),q=routeIndex.query(b).filter(o=>dist(o.mid,p)<45);
 q.sort((a,b)=>dist(a.mid,p)-dist(b.mid,p)-(a.crossing?.marked?3:0)+(b.crossing?.marked?3:0));const kept=[];
 for(const a of q){if(kept.some(k=>dist(k.mid,a.mid)<8))continue;kept.push(a);if(kept.length>=max)break;}return kept;
}
function makeMat(B,scene,name,em=.2,alpha=false){
 const m=new B.StandardMaterial(name,scene);m.diffuseColor=B.Color3.White();m.emissiveColor=new B.Color3(em,em,em);m.specularColor=B.Color3.Black();m.backFaceCulling=false;
 if(alpha){m.alpha=.9;m.transparencyMode=2;}
 return m;
}
function tileLabels(B,scene,holder,items){
 if(!items.length)return;
 const rows=items.length,H=Math.min(1024,Math.max(64,2**Math.ceil(Math.log2(rows*48)))),W=512,t=new B.DynamicTexture('Toponimi '+holder.name,{width:W,height:H},scene,true,B.Texture.TRILINEAR_SAMPLINGMODE),c=t.getContext();
 t.hasAlpha=true;c.clearRect(0,0,W,H);const m=makeMat(B,scene,'Toponimi '+holder.name,.55,true);m.diffuseTexture=t;m.useAlphaFromDiffuseTexture=true;m.emissiveTexture=t;m.alpha=1;const positions=[],uvs=[],colors=[],indices=[];
 for(const [i,o] of items.entries()){
  const y=i*48,sz=o.important?40:32; c.font='bold '+sz+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
  const tw=Math.min(502,c.measureText(o.name).width+18);c.fillStyle=o.important?'rgba(26,36,35,.90)':'rgba(47,48,46,.80)';c.fillRect((W-tw)/2,y+2,tw,43);c.fillStyle=o.important?'#ece3cc':'#d7d4cb';c.fillText(o.name,W/2,y+24,tw-12);
  const len=Math.max(2.4,tw/(o.important?60:68)),half=.56+(o.important?.15:0),cos=Math.cos(o.angle??0),sin=Math.sin(o.angle??0),[x,z]=o.p,start=positions.length/3;
  for(const [u,v] of [[-len/2,-half],[len/2,-half],[len/2,half],[-len/2,half]]){positions.push(x+u*cos-v*sin,o.height??.215,z+u*sin+v*cos);colors.push(1,1,1,1);}
  const u0=(W-tw)/2/W,u1=(W+tw)/2/W,v0=1-(y+46)/H,v1=1-y/H;uvs.push(u0,v0,u1,v0,u1,v1,u0,v1);indices.push(start,start+1,start+2,start,start+2,start+3);
 }
 t.update();const mesh=new B.Mesh('Targhe e segnaletica '+holder.name,scene),v=new B.VertexData(),normals=[];v.positions=positions;v.colors=colors;v.uvs=uvs;v.indices=indices;B.VertexData.ComputeNormals(positions,indices,normals);v.normals=normals;v.applyToMesh(mesh);mesh.parent=holder;mesh.material=m;mesh.isPickable=false;holder.metadata={...holder.metadata,labelMat:m};
}
function roofMat(B,scene){
 const m=makeMat(B,scene,'Fonteviva · coppi e materiali bruni',.28);
 const t=new B.DynamicTexture('Coppi Fonteviva · scala in metri',{width:128,height:128},scene,true,B.Texture.TRILINEAR_SAMPLINGMODE),g=t.getContext();
 g.fillStyle='#bab4aa';g.fillRect(0,0,128,128);
 for(let z=0;z<16;z++)for(let x=-1;x<16;x++){const k=151+hash(z+':'+x)%42;g.fillStyle='rgb('+k+','+k+','+k+')';g.fillRect(x*8+(z%2)*4,z*8,7.75,7.35);g.fillStyle='rgba(50,45,43,.35)';g.fillRect(x*8+(z%2)*4,z*8+7,8,.75);}
 t.update();t.anisotropicFilteringLevel=4;t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;m.diffuseTexture=t;return m;
}
export function attachFonteviva(B,scene,town){
 const root=new B.TransformNode('Fonteviva — tessere del diorama',scene);root.parent=town.root;
 const mat=makeMat(B,scene,'Fonteviva · architettura'),roof=roofMat(B,scene),lamp=makeMat(B,scene,'Lampione bianco · vetro',.9);
 // The entire mapped municipality now participates in every story stage.
 town.coreBounds=null;town.bounds={...geo.bounds};for(const o of mappedSolids)town.solids.push(o);for(const o of mappedProps)town.props.push(o);
 const solidsIdx=gridIndex(24,town.solids),propsIdx=gridIndex(24,town.props),driveOnlyIdx=gridIndex(24,vehicleOnly);town.vehicleOnly=vehicleOnly;town.nearVehicleOnly=b=>driveOnlyIdx.query(b);
 town.nearSolids=b=>solidsIdx.query(b);town.nearProps=b=>propsIdx.query(b);town.nearRoads=b=>roadIndex.query(b).filter(o=>DRIVE.has(o.k));
 town.underpassVisual=underpassVisual;town.elevationMove=elevationMove;town.commitElevation=commitElevation;town.elevationOf=elevationOf;town.elevatedCovered=elevatedCovered;town.cityRoutesNear=cityRoutesNear;town.cityDensity=fontePopulationDensity;town.pedestrianRoad=p=>inTraffic([p.x,p.z]);town.fontePrivate=p=>privateIndex.query(around([p.x,p.z],1)).some(a=>inArea([p.x,p.z],a))&&roadClearance([p.x,p.z],1.6)&&!protectedPoint([p.x,p.z])&&!parkingIndex.query(around([p.x,p.z],1)).some(a=>inArea([p.x,p.z],a));town.fonteviva={source:geo.source,origin:geo.origin,buildings:sourceBuildings.length,roads:geo.roads.length,lamps:lamps.length,trees:mappedPOIs.filter(o=>o.k==='tree').length,springs:mappedPOIs.filter(o=>o.k==='spring').map(o=>({name:o.name,x:o.p[0],z:o.p[1]})),rescueBase:geo.rescueBase,parkingAudit:PARKING_AUDIT};
 const tiles=new Map(),wanted=new Set();let foregroundHidden=false;
 town.setForegroundHidden=hidden=>{foregroundHidden=hidden;for(const t of tiles.values())t.metadata?.foreground?.setEnabled(!hidden);};
 let lastKey='',pending=[],built=0;
 function build(x,z){
  const key=x+','+z;if(tiles.has(key))return;
  const b=bboxOfChunk(x,z),g=new MeshData(),r=new MeshData(),l=new MeshData(),fg=new MeshData(),fr=new MeshData();
  const roadList=roadIndex.query(b).filter(o=>owned(x,z,midpoint(o.a,o.b)));
  for(const o of raisedDeckIndex.query(b))if(owned(x,z,o.mid))drawRaisedDeck(g,o);
  if(owned(x,z,[-322.7,840.4])){g.disc([-322.7,840.4],20.5,3.98,col('#7f8177'),40);g.disc([-322.7,840.4],19.9,4.01,col('#707966'),40);}
  for(const o of buildingIndex.query(b))if(!mallFootprints.some(m=>o.id===m.id||o.id.startsWith(m.id+'-part-')||inside(center(o.b),m.p))&&owned(x,z,center(o.b))){const f=o.b.maxZ<ALLEY.minZ+.5&&o.b.maxZ>ALLEY.minZ-25&&o.b.maxX>ALLEY.minX-12&&o.b.minX<ALLEY.maxX+12;building(f?fg:g,f?fr:r,o);}
  for(const o of mallFootprints)if(over(o.b,b))mallTile(g,b,o,x,z);
  for(const o of drawPoiIndex.query(b))if(owned(x,z,o.p))furniture(g,l,o);
  for(const o of barrierIndex.query(b))if(owned(x,z,midpoint(o.a,o.b))&&!tunnelAt(...midpoint(o.a,o.b),false,.2,1.4))drawBarrier(g,o);
  for(const o of railWallIndex.query(b))if(owned(x,z,midpoint(o.a,o.b)))drawBarrier(g,o);
  for(const o of waterWallIndex.query(b))if(owned(x,z,midpoint(o.a,o.b))&&!tunnelAt(...midpoint(o.a,o.b),false,.2,1.4)&&!roadIndex.query(around(midpoint(o.a,o.b),4)).some(r=>(r.bridge||isPublicPassage(r))&&[o.a,o.b,midpoint(o.a,o.b)].some(p=>dist(p,nearestOn(r.a,r.b,p))<r.w/2+.25)))drawWaterWall(g,o);
  for(const o of crossingParapetIndex.query(b))if(owned(x,z,midpoint(o.a,o.b)))drawWaterWall(g,o);
  for(const o of kerbIndex.query(b))if(owned(x,z,midpoint(o.a,o.b))&&!tunnelAt(...midpoint(o.a,o.b),true,.2,1.4))drawParkKerb(g,o);
  for(const o of bollardIndex.query(b))if(owned(x,z,o.p))g.cube(o.p[0],.39,o.p[1],.22,.78,.22,col('#777c78'));
  for(const a of urbanAreaIndex.query(b).filter(o=>o.kind==='pitch'&&(o.sport==='soccer'||o.sport.includes('basketball')||o.sport==='tennis'))){
   let edge=null,len=0;for(let i=1;i<a.p.length;i++){const l=dist(a.p[i-1],a.p[i]);if(l>len){len=l;edge=[a.p[i-1],a.p[i]];}}if(!edge||len<6)continue;
   const ux=(edge[1][0]-edge[0][0])/len,uz=(edge[1][1]-edge[0][1])/len,vx=-uz,vz=ux,us=a.p.map(p=>p[0]*ux+p[1]*uz),vs=a.p.map(p=>p[0]*vx+p[1]*vz),u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs),W=v1-v0,L=u1-u0,n=(v0+v1)/2,at=(u,v)=>[ux*u+vx*v,uz*u+vz*v],white=col('#cdc9b7'),metal=col('#686e6c');
   if(W<4||L<8)continue;
   if(a.sport==='tennis'){const p=at((u0+u1)/2,n);if(owned(x,z,p)){const aa=at((u0+u1)/2,v0+.5),bb=at((u0+u1)/2,v1-.5);g.face(aa,bb,.15,.86,metal);g.strip(aa,bb,.075,.88,white);}}
   else for(const side of [-1,1]){const u=side<0?u0+.7:u1-.7,p=at(u,n);if(!owned(x,z,p)||!inside(p,a.p))continue;
    if(a.sport==='soccer'){const half=Math.min(3.1,W*.19),h=Math.min(2.44,half*.8),aa=at(u,n-half),bb=at(u,n+half);for(const q of [aa,bb])g.cube(q[0],h/2,q[1],.12,h,.12,white);g.strip(aa,bb,.12,h,white);const back=side*.75,cc=at(u+back,n-half),dd=at(u+back,n+half);g.strip(aa,cc,.065,.09,metal);g.strip(bb,dd,.065,.09,metal);g.strip(cc,dd,.065,.09,metal);}
    else {const h=2.8,back=at(u+side*.4,n),aa=at(u,n-.65),bb=at(u,n+.65);g.cube(back[0],h/2,back[1],.11,h,.11,metal);g.face(aa,bb,h-.28,h+.24,white);const hoop=at(u-side*.35,n);for(let i=0;i<12;i++){const f=i*Math.PI/6,k=(i+1)*Math.PI/6;g.strip([hoop[0]+Math.cos(f)*.22,hoop[1]+Math.sin(f)*.22],[hoop[0]+Math.cos(k)*.22,hoop[1]+Math.sin(k)*.22],.045,h-.18,col('#a27763'));}}
   }
  }
  for(const a of urbanAreaIndex.query(b).filter(o=>o.kind==='playground')){const p=center(a.b);if(!owned(x,z,p)||!inside(p,a.p)||buildingsAt(p)||!roadClearance(p,1.2))continue;const [px,pz]=p,metal=col('#6c7776'),seat=col('#a28a62');if(a.b.maxX-a.b.minX>3.5&&a.b.maxZ-a.b.minZ>3.5){for(const dx of [-.9,.9])for(const dz of [-.48,.48])g.cube(px+dx,.83,pz+dz,.10,1.66,.10,metal);g.cube(px,1.68,pz,2.0,.10,.10,metal);for(const dx of [-.39,.39]){g.cube(px+dx-.16,1.05,pz,.04,1.12,.04,metal);g.cube(px+dx+.16,1.05,pz,.04,1.12,.04,metal);g.cube(px+dx,.49,pz,.38,.07,.29,seat);}}}
  for(const story of [HOME,AURORA,OFFICE])if(owned(x,z,[story.door.x,story.door.z]))storyDoor(g,story);
  const holder=new B.TransformNode('Fonteviva tile '+key,scene);holder.parent=root;groundTile(B,scene,holder,b,key);
  const labels=[],names=new Set();for(const q of roadList.slice().sort((a,b)=>dist(b.a,b.b)-dist(a.a,a.b))){if(!q.name||q.name==='Raccordo San Bartolomeo'||names.has(q.name)||dist(q.a,q.b)<8||!DRIVE.has(q.k))continue;names.add(q.name);let angle=Math.atan2(q.b[1]-q.a[1],q.b[0]-q.a[0]);if(angle>Math.PI/2)angle-=Math.PI;if(angle<-Math.PI/2)angle+=Math.PI;labels.push({name:q.name,p:midpoint(q.a,q.b),angle,height:.215+heightAtWay(q.id,midpoint(q.a,q.b))});if(labels.length===6)break;}
  for(const a of urbanAreaIndex.query(b).filter(a=>a.kind==='plaza'&&a.name)){const p=center(a.b);if(owned(x,z,p))labels.unshift({name:a.name,p,important:true,height:.09});}
  for(const o of drawPoiIndex.query(b))if(owned(x,z,o.p)&&['spring','fuel','supermarket','mall','station'].includes(o.k)){const height=buildingIndex.query(around(o.p,1)).find(q=>inside(o.p,q.p))?.h??0;labels.unshift({name:o.k==='mall'?'Centro commerciale La Fonte':o.k==='supermarket'?'Supermercato':o.k==='fuel'?'Stazione di servizio':o.k==='station'?'Stazione Fonteviva':o.name||'Fontanile',p:o.p,important:true,height:height?Math.max(3,Math.round(height/2.95)*2.95+1.6):.09});}
  if(owned(x,z,geo.rescueBase)){const p=geo.rescueBase;labels.unshift({name:'Base soccorso · Meitner/Keplero',p,important:true,height:.245});}
  for(const story of [HOME,AURORA,OFFICE])if(owned(x,z,[story.x,story.z]))labels.unshift({name:story.label,p:[story.x,story.z],important:true,height:.245});
  tileLabels(B,scene,holder,labels.slice(0,12));
  const foreground=new B.TransformNode('Via della Costituzione · edifici davanti alla regia',scene);foreground.parent=holder;foreground.setEnabled(!foregroundHidden);fg.mesh(B,scene,foreground,mat,'Fonteviva facciate primo piano '+key);fr.mesh(B,scene,foreground,roof,'Fonteviva coppi primo piano '+key);holder.metadata={...holder.metadata,foreground};
  g.mesh(B,scene,holder,mat,'Fonteviva terreno/muri '+key);r.mesh(B,scene,holder,roof,'Fonteviva coppi '+key);
  l.mesh(B,scene,holder,lamp,'Fonteviva lampade '+key);
  tiles.set(key,holder);built++;
 }
 function updateTileFocus(focus){
  if(!focus)return;const x=Math.floor(focus.x/CELL),z=Math.floor(focus.z/CELL),key=x+','+z;
  if(key!==lastKey){lastKey=key;wanted.clear();pending=[];for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const a=x+dx,b=z+dz,k=a+','+b;wanted.add(k);if(!tiles.has(k))pending.push([a,b,Math.hypot(dx,dz)]);}
   pending.sort((a,b)=>a[2]-b[2]);for(const [k,t] of tiles)if(!wanted.has(k)){const labelMat=t.metadata?.labelMat,groundMat=t.metadata?.groundMat;t.dispose(false,false);labelMat?.dispose(false,true);groundMat?.dispose(false,true);tiles.delete(k);}
  }
  // At most one newly streamed neighborhood tile per rendered frame.
  if(pending.length){const [a,b]=pending.shift();build(a,b);}
 }
 // Preload one tile at the actual house before first street frame.
 updateTileFocus(town.spawn);
 town.streamFonteviva=updateTileFocus;town.fontevivaStats=()=>({loadedTiles:tiles.size,builtTiles:built,queuedTiles:pending.length,totalBuildings:sourceBuildings.length,totalRoads:geo.roads.length,collisionStrips:mappedSolids.length,walkRoutes:routeCandidates.length,urbanDetails:URBAN_OBJECTS.length,urbanAreas:URBAN_AREAS.length,cycleWays:Object.values(ROAD_DECOR).filter(o=>o.bike).length,markedCrossings:routeCandidates.filter(r=>r.crossing?.marked).length,unmarkedCrossings:routeCandidates.filter(r=>r.crossing&&!r.crossing.marked).length,anchor:'Via Italo Svevo / Via della Concordia',legacyPocket:false,opaqueGroundSurfaces:tiles.size,overlaidGroundSurfaces:0,railwayWalls:rail.walls.length,railwayColliders:rail.solids.length,roadUnderpasses:UNDERPASSES.filter(t=>t.car).length,waterBarriers:waterWalls.length,parkKerbs:parkKerbs.length,mappedBollards:mappedBollards.length,...fonteAccessStats()});
 town.routeConfig=(start,goal)=>{
  
  const pad=26,b={minX:Math.max(geo.bounds.minX,Math.min(start.x,goal.x)-pad),maxX:Math.min(geo.bounds.maxX,Math.max(start.x,goal.x)+pad),minZ:Math.max(geo.bounds.minZ,Math.min(start.z,goal.z)-pad),maxZ:Math.min(geo.bounds.maxZ,Math.max(start.z,goal.z)+pad)};
  const area=(b.maxX-b.minX)*(b.maxZ-b.minZ),cell=Math.max(.65,Math.sqrt(area/115000));
  return {bounds:b,solids:[...town.nearSolids(b),...town.nearVehicleOnly(b)],props:town.nearProps(b),cell:Math.min(15,cell),legacyBias:false};
 };
 return town;
}
// Observed parking rows, not generated rectangles filling the entire OSM lot.
// The aerial reference was consulted privately; only vector slot geometry is
// retained. Omit a bay if this revision's new water/curb colliders conflict.
const stalls=[],stallIndex=gridIndex(24,[],o=>o.bb);
for(const [x,z,ax,az,id,lot,name,halfLength=2.39,halfWidth=1.17,mode='perpendicular'] of [...PARKING_STALLS,...MALL_STALLS]){
 const p=[x,z],along=[ax,az],side=[az,-ax],yaw=Math.atan2(ax,az),bb=boxOf([-halfLength,halfLength].flatMap(u=>[-halfWidth,halfWidth].map(v=>[x+ax*u+side[0]*v,z+az*u+side[1]*v]))),shape=vehicleFootprint({x,z,yaw},{halfWidth:.775,halfLength:1.88});
 if([...mappedSolidIndex.query(shape),...mappedPropIndex.query(shape),...kerbIndex.query(shape).map(a=>a.bb)].some(o=>footprintContact(shape,obstacleFootprint(o))))continue;
 if(id.startsWith('la-fonte-r138-')){
  const corners=[-halfLength,halfLength].flatMap(u=>[-halfWidth,halfWidth].map(v=>[x+ax*u+side[0]*v,z+az*u+side[1]*v]));if(!parkingIndex.query(around(p,1)).some(o=>o.id===lot&&inArea(p,o))||!publicClear(p,.30)||!corners.every(q=>publicClear(q,0))||stallIndex.query(bb).some(o=>dist(o.p,p)<2.05))continue;
 }
 const o={p,yaw,along,side,bb,id,lot,name,halfLength,halfWidth,mode};stalls.push(o);stallIndex.add(o);
}
export function fonteParking(max=120){
 const story=p=>Math.min(dist(p,[HOME.x,HOME.z]),dist(p,[AURORA.x,AURORA.z]));
 const lists=new Map();for(const o of stalls){if(!lists.has(o.lot))lists.set(o.lot,[]);lists.get(o.lot).push(o);}
 const lots=[...lists.values()].sort((a,b)=>Math.min(...a.map(o=>story(o.p)))-Math.min(...b.map(o=>story(o.p))));
 for(const a of lots)a.sort((x,y)=>story(x.p)-story(y.p));
 // More vehicles around the narrative neighborhoods, then distributed across
 // Fonteviva. Occupy only a fraction of each real row; preserve the aisles.
 const freeStalls=stalls.filter(o=>publicClear(o.p,.95)&&elevationMove({x:o.p[0],z:o.p[1],surface:null},{x:o.p[0],z:o.p[1]}).ok);const allowed=new Set(freeStalls.map(o=>o.id));for(const a of lots){for(let i=a.length-1;i>=0;i--)if(!allowed.has(a[i].id))a.splice(i,1);}const selected=[];const mallStalls=freeStalls.filter(o=>o.p[0]>-750&&o.p[0]<-335&&o.p[1]>790&&o.p[1]<940).sort((a,b)=>hash(a.id)-hash(b.id));
 for(const o of mallStalls){if(selected.length>=Math.min(18,max))break;if(!selected.some(q=>dist(q.p,o.p)<8.5))selected.push(o);}
 const pick=o=>{if(o&&selected.length<max&&!selected.some(q=>q.id===o.id))selected.push(o);};
 for(let pass=0;pass<3;pass++)for(const a of lots.slice(0,15)){const j=pass*2;pick(a[j]);}
 for(const a of lots.slice(15))pick(a[0]);
 return selected;
}
export function fonteBuildLayout(){return {barriers,stalls,kindOrder:BARRIER_KINDS};}
export function fonteAccessStats(){return {barriers:barriers.length,mappedBarrierLines:ACCESS.lines.length,parkingLots:parkingAreas.length,verifiedParkingLots:new Set(stalls.map(o=>o.lot)).size,stalls:stalls.length,occupied:fonteParking().length,parkingSourceYear:PARKING_AUDIT.sourceYear};}
export const fonteTrafficLoops=[...STORY_TRAFFIC_LOOPS,...geo.trafficLoops];
/** Legal rescue-vehicle starting pose: actual road shoulder adjacent to the
 * approved Meitner/Keplero base, chosen by physical hull clearance. */
export function fonteAmbulanceBase(){
 const c=geo.rescueBase,r=roadIndex.query(around(c,34)).filter(o=>DRIVE.has(o.k));let best=null,score=Infinity;
 for(const o of r){const l=dist(o.a,o.b),dx=(o.b[0]-o.a[0])/l,dz=(o.b[1]-o.a[1])/l,yaw=Math.atan2(dx,dz),q=nearestOn(o.a,o.b,c);
  for(const u of [-12,-6,0,6,12])for(const side of [-1,1,0]){
   const off=side*(o.w/2+.24),p=[q[0]+u*dx-dz*off,q[1]+u*dz+dx*off];
   if(mappedSolidIndex.query(around(p,2.4)).length||mappedPropIndex.query(around(p,2.1)).length)continue;
   const d=dist(p,c)+(side===0?2:0);if(d<score){score=d;best={x:p[0],z:p[1],yaw};}
  }
 }return best??{x:c[0],z:c[1],yaw:0};
}
