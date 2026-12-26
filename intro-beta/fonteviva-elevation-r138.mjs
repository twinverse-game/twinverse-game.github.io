import {FONTEVIVA as geo} from './fonteviva-map-r130.mjs?v=r138';
// Actual OSM way IDs, bridge:layer and incline directions. Heights are
// game-scale estimates (not surveyed elevations); the geographic routing is exact.
const profiles={
 // Commercial precinct: elevated east roundabout, one-lane entrance descending
 // west, short return ramp facing east. Surface level remains independent below.
 w299530962:[0,3.8],w299530965:[3.8,3.8],w299531090:[3.8,3.8],
 w299536797:[3.8,0,'longDown'],
 w268290015:[3.8,3.8],w379446898:[3.8,3.8],w379620995:[3.8,3.8],w379620998:[3.8,3.8],w401099889:[3.8,3.8],
 w540257840:[0,3.8],w540257841:[3.8,0],w540257846:[0,3.8],w540257847:[3.8,0],
 // Provincial highway overpass, layer two; upstream/downstream arms and the
 // parallel pedestrian bridge use their own mapped geometry and access.
 w540257843:[5.2,3.8],w540257844:[3.8,5.2],w540257845:[5.2,4.5,'crest'],
 w540258628:[4.5,0],w540258642:[0,4.5],
 w268290037:[0,5.2],w540257842:[5.2,4.5,'crest'],w268290023:[4.5,0]
};
export const ELEVATED_IDS=new Set(Object.keys(profiles));
export const EMBANKMENT_IDS=new Set(['w299530965','w299531090','w268290015','w379446898','w379620995','w379620998','w401099889','w540257840','w540257841','w540257846','w540257847','w540257843','w540257844','w540258628','w540258642']);
export const HIGHWAY_ONEWAY=new Set(['w170478581','w299530962','w299536797','w299530966','w299530965','w299531090','w299536796','w540257843','w540257844','w540258628','w540258642','w268290015','w379446898','w379620995','w379620998','w401099889','w540257840','w540257841','w540257846','w540257847']);
const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v)),mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
export const ELEVATED_WAYS=geo.roads.filter(r=>ELEVATED_IDS.has(r[0])).map(r=>{
 const [id,name,k,w,p]=r,legs=[];let length=0;
 for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],l=dist(a,b);if(l<.01)continue;legs.push({a,b,l,start:length});length+=l;}
 const [h0,h1,type]=profiles[id];
 const height=s=>{const t=clamp(s/length);if(type==='crest'){if(t<.25)return mix(h0,6.2,smooth(t/.25));if(t>.76)return mix(6.2,h1,smooth((t-.76)/.24));return 6.2;}if(type==='longDown'){return mix(h0,h1,smooth((t-.82)/.18));}return mix(h0,h1,smooth(t));};
 const at=s=>{s=clamp(s,0,length);const o=legs.find(o=>s<=o.start+o.l)??legs.at(-1),v=clamp((s-o.start)/o.l);return [mix(o.a[0],o.b[0],v),mix(o.a[1],o.b[1],v)];};
 return {id,name,k,w,p,legs,length,height,at,footOnly:k==='footway'||k==='cycleway'||k==='path',bbox:{minX:Math.min(...p.map(a=>a[0]))-w,maxX:Math.max(...p.map(a=>a[0]))+w,minZ:Math.min(...p.map(a=>a[1]))-w,maxZ:Math.max(...p.map(a=>a[1]))+w}};
});
const byId=new Map(ELEVATED_WAYS.map(o=>[o.id,o]));
const endpoint=(o,i)=>i?o.p.at(-1):o.p[0];
function project(x,z,way){
 let best=null,dd=Infinity;
 for(const o of way.legs){const dx=o.b[0]-o.a[0],dz=o.b[1]-o.a[1],t=clamp(((x-o.a[0])*dx+(z-o.a[1])*dz)/(o.l*o.l)),px=mix(o.a[0],o.b[0],t),pz=mix(o.a[1],o.b[1],t),g=Math.hypot(px-x,pz-z);
  if(g<dd){dd=g;const s=o.start+t*o.l;best={way,s,x:px,z:pz,d:g,h:way.height(s),nx:-dz/o.l,nz:dx/o.l,ux:dx/o.l,uz:dz/o.l};}}
 return best;
}
const local=(x,z,car)=>ELEVATED_WAYS.filter(o=>(!car||!o.footOnly)&&x>=o.bbox.minX&&x<=o.bbox.maxX&&z>=o.bbox.minZ&&z<=o.bbox.maxZ).map(o=>project(x,z,o)).filter(Boolean);
const connected=(a,b,x,z)=>[a,b].some((from,i)=>{
 const to=i?a:b;
 return [0,1].some(j=>{const e=endpoint(from,j);if(dist([x,z],e)>6.0)return false;const q=project(e[0],e[1],to);
 return q.d<.15&&Math.abs(from.height(j?from.length:0)-q.h)<.30;});
});
export function heightAtWay(id,p){const w=byId.get(id);return w?project(p[0],p[1],w)?.h??0:0;}

const lateral=(q,shape,ped)=>ped?.19:shape?shape.hw*Math.abs(q.nx*shape.ux+q.nz*shape.uz)+shape.hl*Math.abs(q.nx*shape.vx+q.nz*shape.vz):.82;
export function elevationOf(actor){
 if(!actor?.surface)return 0;const way=byId.get(actor.surface);if(!way)return 0;
 return project(actor.x,actor.z,way)?.h??0;
}
export function elevationMove(actor,target,shape=null,ped=false){
 const x=target.x,z=target.z,current=byId.get(actor?.surface),near=local(x,z,!ped),fit=q=>q.d<=q.way.w/2-lateral(q,shape,ped)+.08;
 if(current){
  const old=project(actor.x,actor.z,current);
  const candidates=near.filter(q=>(q.way===current||connected(current,q.way,x,z))&&fit(q)).sort((a,b)=>a.d-b.d+(a.way===current?-.015:.015));
  if(candidates.length){const q=candidates[0];return {ok:true,surface:q.way.id,height:q.h};}
  // Only release the deck through its ground-level ramp mouths.
  if(old.h<.42&&(old.s<4||current.length-old.s<4))return {ok:true,surface:null,height:0};
  return {ok:false,surface:current.id,height:old.h,kind:'wall',id:'parapetto-'+current.id};
 }
 const entry=near.filter(q=>q.h<=.45&&fit(q)&&(q.s<4||q.way.length-q.s<4)).sort((a,b)=>a.d-b.d)[0];
 if(entry)return {ok:true,surface:entry.way.id,height:entry.h};
 // A low embanked ramp cannot be entered sideways. A high bridge does not
 // obstruct or promote vehicles on the independently mapped ground road.
 const abutment=near.find(q=>q.h>.45&&(q.h<2.55||EMBANKMENT_IDS.has(q.way.id))&&q.d<q.way.w/2+(ped?.10:.35));
 if(abutment)return {ok:false,surface:null,height:0,kind:'wall',id:'rilevato-'+abutment.way.id};
 if(Math.hypot(x+322.7,z-840.4)<19)return {ok:false,surface:null,height:0,kind:'wall',id:'isola-rotatoria-la-fonte'};
 return {ok:true,surface:null,height:0};
}
export function commitElevation(actor,shape=null,ped=false){
 const result=elevationMove(actor,actor,shape,ped);
 if(result.ok){actor.surface=result.surface;actor.elevation=result.height;}return result;
}
export function levelDifference(a,b){return Math.abs(elevationOf(a)-elevationOf(b));}
export function elevatedCovered(actor){return !actor?.surface&&local(actor.x,actor.z,false).some(q=>q.h>2.55&&q.d<q.way.w/2);}
export function buildElevationSegments(){
 const out=[];
 for(const o of ELEVATED_WAYS){const n=Math.max(1,Math.ceil(o.length/2.5));for(let i=0;i<n;i++){
  const s=o.length*i/n,t=o.length*(i+1)/n,a=o.at(s),b=o.at(t);
  const cross=u=>{const p=o.at(u),l=o.at(Math.max(0,u-.30)),r=o.at(Math.min(o.length,u+.30)),dx=r[0]-l[0],dz=r[1]-l[1],d=Math.hypot(dx,dz)||1;return {p,nx:-dz/d,nz:dx/d,h:o.height(u)}};
  const u=cross(s),v=cross(t);out.push({id:o.id,way:o,a,b,u,v,mid:[(a[0]+b[0])/2,(a[1]+b[1])/2]});
 }}return out;
}
