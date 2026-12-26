// Cartografia OpenStreetMap (ODbL): tratti tunnel originariamente esclusi dalla conversione.
// Incrociati con Comune di Fonteviva, Studio rischio idraulico, relazione generale, tab. 7.
import {FONTEVIVA as geo} from './fonteviva-map-r130.mjs?v=r138';
export const UNDERPASSES=[{"id":"w170478581","name":"Centro — Via del Vecchio Ospizio","w":4.3,"car":true,"p":[[-0.7,-271.0],[-2.6,-230.2]],"oneway":true},{"id":"w172270020","name":"Ovest","w":7.4,"car":true,"p":[[-551.9,-369.7],[-547.5,-395.1],[-545.2,-407.3]],"oneway":false},{"id":"w174347109","name":"Stazione","w":1.55,"car":false,"p":[[-135.8,-269.4],[-132.2,-283.3],[-124.9,-312.3]],"oneway":false},{"id":"w194077007","name":"Stazione","w":1.55,"car":false,"p":[[-209.4,-289.6],[-243.0,-299.1]],"oneway":false},{"id":"w194089697","name":"Stazione","w":1.55,"car":false,"p":[[-243.0,-299.1],[-243.6,-299.3]],"oneway":false},{"id":"w194089699","name":"Stazione","w":1.55,"car":false,"p":[[-243.0,-299.1],[-232.9,-340.7],[-231.8,-345.4]],"oneway":false},{"id":"w194111419","name":"Ciclopedonale Ovest","w":2.4,"car":false,"p":[[-545.9,-369.2],[-537.6,-418.1]],"oneway":false},{"id":"w194214081","name":"Fontechiara","w":2.4,"car":false,"p":[[155.9,-231.0],[155.2,-228.0],[154.7,-225.7],[154.5,-224.1],[155.9,-210.4]],"oneway":false},{"id":"w200771387","name":"Est — Provinciale del Levante","w":7.4,"car":true,"p":[[563.9,-76.1],[569.5,-114.9]],"oneway":false},{"id":"w250093838","name":"Stazione","w":1.55,"car":false,"p":[[-137.1,-269.7],[-135.8,-269.4]],"oneway":false},{"id":"w250093839","name":"Stazione","w":1.55,"car":false,"p":[[-39.8,-258.5],[-132.2,-283.3]],"oneway":false},{"id":"w250093841","name":"Stazione","w":1.55,"car":false,"p":[[-135.8,-269.4],[-101.4,-260.4]],"oneway":false},{"id":"w250093843","name":"Stazione","w":1.55,"car":false,"p":[[-132.2,-283.3],[-140.4,-285.5]],"oneway":false},{"id":"w250093844","name":"Stazione","w":1.55,"car":false,"p":[[-177.6,-277.5],[-176.8,-280.6],[-209.4,-289.6]],"oneway":false},{"id":"w250095543","name":"Stazione","w":1.55,"car":false,"p":[[-208.2,-288.0],[-209.4,-289.6]],"oneway":false},{"id":"w274630658","name":"Ciclopedonale Centro","w":1.55,"car":false,"p":[[-6.7,-229.7],[-4.9,-267.6]],"oneway":false},{"id":"w362281605","name":"Stazione","w":1.55,"car":false,"p":[[-232.9,-340.7],[-250.7,-344.9],[-250.2,-347.0],[-233.9,-343.1],[-233.3,-345.6],[-252.1,-350.1]],"oneway":false},{"id":"w362378520","name":"Stazione","w":1.55,"car":false,"p":[[-101.4,-260.4],[-74.0,-253.3]],"oneway":false},{"id":"w362378522","name":"Stazione","w":1.55,"car":false,"p":[[-124.9,-312.3],[-122.3,-322.1]],"oneway":false},{"id":"w362378525","name":"Stazione","w":1.55,"car":false,"p":[[-124.9,-312.3],[-99.1,-305.2],[-98.6,-307.3],[-122.8,-314.0],[-122.3,-316.0],[-104.3,-311.0],[-96.6,-308.9]],"oneway":false},{"id":"w379649753","name":"Fontechiara","w":2.4,"car":false,"p":[[155.9,-210.4],[159.5,-193.1]],"oneway":false}];
// Restore the original surveyed geometries before road-graph construction.
const restoredRoads=[["w170478581","Via del Vecchio Ospizio","unclassified",4.3,[[-0.7,-271.0],[-2.6,-230.2]],true,false,""],["w172270020","Sottopasso Ovest","tertiary",7.4,[[-551.9,-369.7],[-547.5,-395.1],[-545.2,-407.3]],true,false,""],["w174347109","","footway",1.55,[[-135.8,-269.4],[-132.2,-283.3],[-124.9,-312.3]],true,false,""],["w194077007","","footway",1.55,[[-209.4,-289.6],[-243.0,-299.1]],true,false,""],["w194089697","","steps",1.55,[[-243.0,-299.1],[-243.6,-299.3]],false,false,""],["w194089699","","footway",1.55,[[-243.0,-299.1],[-232.9,-340.7],[-231.8,-345.4]],false,false,""],["w194111419","","cycleway",2.4,[[-545.9,-369.2],[-537.6,-418.1]],false,false,""],["w194214081","Sottopasso Fontechiara","cycleway",2.4,[[155.9,-231.0],[155.2,-228.0],[154.7,-225.7],[154.5,-224.1],[155.9,-210.4]],true,false,""],["w200771387","Provinciale del Levante","secondary",7.4,[[563.9,-76.1],[569.5,-114.9]],true,false,""],["w250093838","","steps",1.55,[[-137.1,-269.7],[-135.8,-269.4]],false,false,""],["w250093839","","footway",1.55,[[-39.8,-258.5],[-132.2,-283.3]],true,false,""],["w250093841","","footway",1.55,[[-135.8,-269.4],[-101.4,-260.4]],true,false,""],["w250093843","","steps",1.55,[[-132.2,-283.3],[-140.4,-285.5]],false,false,""],["w250093844","","footway",1.55,[[-177.6,-277.5],[-176.8,-280.6],[-209.4,-289.6]],true,false,""],["w250095543","","steps",1.55,[[-208.2,-288.0],[-209.4,-289.6]],false,false,""],["w274630658","Via del Vecchio Ospizio","path",1.55,[[-6.7,-229.7],[-4.9,-267.6]],true,false,""],["w362281605","","footway",1.55,[[-232.9,-340.7],[-250.7,-344.9],[-250.2,-347.0],[-233.9,-343.1],[-233.3,-345.6],[-252.1,-350.1]],true,false,""],["w362378520","","footway",1.55,[[-101.4,-260.4],[-74.0,-253.3]],true,false,""],["w362378522","","steps",1.55,[[-124.9,-312.3],[-122.3,-322.1]],true,false,""],["w362378525","","footway",1.55,[[-124.9,-312.3],[-99.1,-305.2],[-98.6,-307.3],[-122.8,-314.0],[-122.3,-316.0],[-104.3,-311.0],[-96.6,-308.9]],true,false,""],["w379649753","Sottopasso Fontechiara","cycleway",2.4,[[155.9,-210.4],[159.5,-193.1]],true,false,""]];
const restoredTracks=[["rail",[[-2885.4,-958.3],[-2046.5,-733.0],[-1820.0,-672.3],[-1438.6,-569.9],[-1299.8,-534.5],[-1209.3,-512.0],[-1123.3,-491.6],[-1019.6,-468.4],[-920.3,-447.6],[-540.5,-373.6],[-443.8,-354.2],[-400.6,-345.1],[-360.4,-336.2],[-311.8,-324.2],[-256.0,-309.5],[-197.3,-293.0]]],["rail",[[-196.6,-296.6],[-254.6,-312.8],[-311.2,-327.7],[-359.2,-339.4],[-399.7,-348.7],[-443.0,-358.2],[-519.0,-373.3],[-684.4,-404.8],[-919.6,-451.2],[-1018.8,-472.4],[-1122.6,-495.0],[-1208.1,-515.6],[-1299.1,-538.1],[-1437.4,-573.7],[-1819.0,-676.2],[-1917.1,-702.8],[-2045.7,-737.0],[-2884.4,-962.3]]]];
if(!geo.roads.some(r=>r[0]==="w172270020")){geo.roads.push(...restoredRoads);let count=0,i=0;for(;i<geo.lines.length;i++){if(geo.lines[i][0]==="rail"&&++count===6)break;}geo.lines.splice(i+1,0,...restoredTracks);}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hypot=Math.hypot;
const segments=UNDERPASSES.flatMap(t=>t.p.slice(1).map((b,i)=>({t,a:t.p[i],b})));
const bounds=(a,b,pad=0)=>({minX:Math.min(a[0],b[0])-pad,maxX:Math.max(a[0],b[0])+pad,minZ:Math.min(a[1],b[1])-pad,maxZ:Math.max(a[1],b[1])+pad});
function projection(p,a,b,extension=0){
 const dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz);if(l<.001)return {d:hypot(p[0]-a[0],p[1]-a[1]),s:0,l:0};
 const s=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/l,q=clamp(s,-extension,l+extension);
 return {d:hypot(p[0]-a[0]-dx*q/l,p[1]-a[1]-dz*q/l),s,l};
}
export function tunnelAt(x,z,carOnly=false,pad=0,extension=0){
 const p=[x,z];let nearest=null;
 for(const o of segments){if(carOnly&&!o.t.car)continue;const b=bounds(o.a,o.b,o.t.w/2+Math.abs(pad)+extension+1);if(x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)continue;const q=projection(p,o.a,o.b,extension);if(q.d<=o.t.w/2+pad&&(!nearest||q.d<nearest.d))nearest={...q,tunnel:o.t};}
 return nearest;
}
// Four parallel mainline tracks. Their outer envelope is wider at the station.
// Other mapped sidings are painted too, without inventing railway crossings.
const tracks=geo.lines.filter(([k])=>k==='rail').slice(0,8).map(([,p])=>p);
const railEdges=tracks.flatMap(p=>p.slice(1).map((b,i)=>({a:p[i],b})));
export function envelope(x){
 let min=Infinity,max=-Infinity;
 for(const {a,b} of railEdges){if(x<Math.min(a[0],b[0])||x>Math.max(a[0],b[0])||Math.abs(b[0]-a[0])<.001)continue;const z=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);min=Math.min(min,z);max=Math.max(max,z);}
 return min===Infinity?null:[min-2.25,max+2.25];
}
export function railCovered(x,z){const e=envelope(x);return !!e&&z>=e[0]&&z<=e[1];}
export function underpassVisual(x,z,car=false){
 const q=tunnelAt(x,z,car,0,0);if(!q)return {covered:false,depth:0};
 // As the vehicle approaches the railway, lower its visual representation.
 // Direct occlusion happens only below the railway deck; position never jumps.
 const e=envelope(x);if(!e)return {covered:false,depth:0};
 const gap=Math.max(e[0]-z,z-e[1],0),covered=gap===0;
 return {covered,depth:covered?3.1:Math.max(0,3.1*(1-gap/9)),name:q.tunnel.name};
}
// Build colliders only for the rail reserve, with precise openings for the
// surveyed tunnel centre lines. Near a crossing, finer slices preserve its
// usable width; elsewhere long walls use fewer collision records.
export function railGeometry(){
 const solids=[],vehicleOnly=[],walls=[];
 const span=Math.max(geo.bounds.minX,Math.min(...tracks.flat().map(p=>p[0]))),end=Math.min(geo.bounds.maxX,Math.max(...tracks.flat().map(p=>p[0])));
 const cuts=UNDERPASSES.flatMap(t=>t.p.map(p=>p[0]));
 for(let x=span;x<end;){
  const near=cuts.some(q=>Math.abs(q-x)<15),step=near?.4:3.0,x2=Math.min(end,x+step),m=(x+x2)/2,e=envelope(m),l=envelope(x),r=envelope(x2);if(!e||!l||!r){x=x2;continue;}
  const lo=Math.min(l[0],r[0]),hi=Math.max(l[1],r[1]),id='ferrovia-'+x.toFixed(2);
  const rec=(z0,z1,only)=>{if(z1-z0<.04)return;(only?vehicleOnly:solids).push({minX:x,maxX:x2,minZ:z0,maxZ:z1,id:id+'-'+z0.toFixed(2),kind:'wall',label:only?'Sottopasso ciclopedonale':'Ferrovia · muro invalicabile'});};
  if(!near)rec(lo,hi,false);
  else{
   let type=null,start=lo;
   for(let z=lo;z<hi;z+=.4){const zz=Math.min(hi,z+.2),car=tunnelAt(m,zz,true,.20,3.0),foot=tunnelAt(m,zz,false,.18,2.0),k=car?0:foot?1:2;if(type===null){type=k;start=z;}else if(k!==type){if(type!==0)rec(start,z,type===1);type=k;start=z;}}
   if(type!==null&&type!==0)rec(start,hi,type===1);
  }
  for(const side of [0,1]){const a=[x,l[side]],b=[x2,r[side]],mid=[m,e[side]];if(!tunnelAt(mid[0],mid[1],false,.75,3))walls.push({a,b,k:'wall',id:id+'-bordo-'+side,bb:bounds(a,b,.30)});}
  x=x2;
 }
 // Retaining walls on the short open approaches; no transverse obstruction.
 for(const t of UNDERPASSES.filter(t=>t.car))for(let i=1;i<t.p.length;i++){
  const a=t.p[i-1],b=t.p[i],l=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,n=Math.ceil(l/1.1);
  for(let j=0;j<n;j++){const f=j/n,g=(j+1)/n,m=(f+g)/2,x=a[0]+(b[0]-a[0])*m,z=a[1]+(b[1]-a[1])*m;if(railCovered(x,z))continue;
   for(const side of [-1,1]){const r=t.w/2+.42,ox=-dz*r*side,oz=dx*r*side,u=[a[0]+(b[0]-a[0])*f+ox,a[1]+(b[1]-a[1])*f+oz],v=[a[0]+(b[0]-a[0])*g+ox,a[1]+(b[1]-a[1])*g+oz],q=[(u[0]+v[0])/2,(u[1]+v[1])/2];
    if(UNDERPASSES.some(other=>other!==t&&other.p.slice(1).some((end,k)=>projection(q,other.p[k],end,.35).d<other.w/2+.22)))continue;
    // End the retaining wall before the adjacent public carriageway, not at
    // the tunnel polyline's abstract endpoint. Test both ends and midpoint
    // so the visible mesh and physical collider cannot obstruct the turn.
    if(geo.roads.some(([id,,kind,w,points])=>id!==t.id&&['motorway','motorway_link','trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','unclassified','living_street','service','track','road','pedestrian','cycleway','footway','path'].includes(kind)&&points.slice(1).some((end,k)=>{const a=points[k],bb=bounds(a,end,w/2+.45);return [u,q,v].some(p=>p[0]>=bb.minX&&p[0]<=bb.maxX&&p[1]>=bb.minZ&&p[1]<=bb.maxZ&&projection(p,a,end).d<w/2+.40); })))continue;
    const bb=bounds(u,v,.17),id='rampa-'+t.id+'-'+i+'-'+j+'-'+side;walls.push({a:u,b:v,k:'retaining_wall',id,bb});solids.push({...bb,id,kind:'wall',label:'Muretto rampa sottopasso'});
   }
  }
 }
 return {solids,vehicleOnly,walls};
}
export const rail=railGeometry();
