import './fonteviva-rail-r135.mjs?v=r136';
import {FONTEVIVA as geo} from './fonteviva-map-r130.mjs';
import {streetGuide as storyGuide,routeFor} from './fonte-viva-story-r132.mjs';
// A cached shortest-path tree on the actual joined OSM roads, built only when
// the player leaves the authored route. Turning direction is independent from
// the graphical tiles and does not run a Dijkstra search on every frame.
const kinds=new Set(['motorway','motorway_link','trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','unclassified','living_street','service','track','road']);
const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),P=o=>[o.x,o.z],key=p=>p.join(','),CELL=64;
let G=null,bins=null;const cache=new Map();
function graph(){if(G)return;G=new Map();bins=new Map();const node=p=>{const k=key(p);if(!G.has(k))G.set(k,{k,p,e:[],incoming:[]});return G.get(k);};
 for(const [id,name,k,w,points,,,service] of geo.roads){if(!kinds.has(k)||service==='driveway'||service==='parking_aisle')continue;for(let i=1;i<points.length;i++){const a=node(points[i-1]),b=node(points[i]),l=d(a.p,b.p);if(l<.05)continue;const weight=l*(k==='track'?1.5:k==='service'?1.18:1),edge={a,b,l,weight,oneway:id==='w170478581'};a.e.push({to:b,w:weight});b.incoming.push({to:a,w:weight});if(!edge.oneway){b.e.push({to:a,w:weight});a.incoming.push({to:b,w:weight});}for(let x=Math.floor(Math.min(a.p[0],b.p[0])/CELL);x<=Math.floor(Math.max(a.p[0],b.p[0])/CELL);x++)for(let z=Math.floor(Math.min(a.p[1],b.p[1])/CELL);z<=Math.floor(Math.max(a.p[1],b.p[1])/CELL);z++){const k=x+','+z;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(edge);}}}
}
function project(p,a,b){const x=b[0]-a[0],z=b[1]-a[1],l=x*x+z*z,t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/Math.max(l,.001)));return {p:[a[0]+t*x,a[1]+t*z],t};}
function nearest(p,accept=()=>true){let best=null,v=Infinity;const x=Math.floor(p[0]/CELL),z=Math.floor(p[1]/CELL),visited=new Set();for(let n=0;n<=4;n++){for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){if(n&&Math.abs(i)!==n&&Math.abs(j)!==n)continue;for(const e of bins.get((x+i)+','+(z+j))??[]){if(visited.has(e)||!accept(e))continue;visited.add(e);const q=project(p,e.a.p,e.b.p),l=d(p,q.p);if(l<v){v=l;best={...q,e,d:l};}}}if(v<CELL*n-2&&best)break;}return best;}
class Heap{constructor(){this.a=[];}push(o){const a=this.a;let i=a.length;a.push(o);while(i){const p=(i-1)>>1;if(a[p].v<=o.v)break;a[i]=a[p];i=p;}a[i]=o;}pop(){const a=this.a,root=a[0],last=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1].v<a[c].v)c++;if(a[c].v>=last.v)break;a[i]=a[c];i=c;}a[i]=last;}return root;}}
function tree(goal){const k=goal.map(x=>Math.round(x*10)).join(',');if(cache.has(k))return cache.get(k);graph();const target=nearest(goal);if(!target)return null;const costs=new Map(),next=new Map(),h=new Heap();for(const [n,v] of [[target.e.a,target.t*target.e.weight],...(!target.e.oneway?[[target.e.b,(1-target.t)*target.e.weight]]:[])]){costs.set(n.k,v);h.push({n,v});}
 while(h.a.length){const {n,v}=h.pop();if(v!==costs.get(n.k))continue;for(const e of n.e){const k=e.to.k,c=v+e.w;if(c<(costs.get(k)??Infinity)){costs.set(k,c);next.set(k,n);h.push({n:e.to,v:c});}}}
 const t={costs,next,target};cache.set(k,t);if(cache.size>6)cache.delete(cache.keys().next().value);return t;}
export function navigationGuide(from,to,mode='aurora'){
 const p=P(from),goal=P(to);if(d(p,goal)<7)return to;const authored=routeFor(mode);let close=Infinity;for(let i=1;i<authored.length;i++){const q=project(p,authored[i-1],authored[i]);close=Math.min(close,d(p,q.p));}if(close<11)return storyGuide(from,to,mode);
 const t=tree(goal);if(!t)return storyGuide(from,to,mode);const road=nearest(p,e=>t.costs.has(e.a.k)||t.costs.has(e.b.k));if(!road)return storyGuide(from,to,mode);
 if(road.d>4.5)return {x:road.p[0],z:road.p[1]};
 const costA=road.e.oneway?Infinity:road.t*road.e.weight+(t.costs.get(road.e.a.k)??Infinity),costB=(1-road.t)*road.e.weight+(t.costs.get(road.e.b.k)??Infinity);let n=costA<=costB?road.e.a:road.e.b,travel=d(road.p,n.p);const seen=new Set();while(travel<11&&t.next.has(n.k)&&!seen.has(n.k)){seen.add(n.k);const z=t.next.get(n.k);travel+=d(n.p,z.p);n=z;}const q=t.next.has(n.k)||travel>3?n.p:t.target.p;return {x:q[0],z:q[1]};
}

// Full itinerary on joined road edges, rather than a single waypoint followed
// by an aerial chord. The same cached shortest-path tree powers the navigator.
let lastRoute=null;
export function navigationRoute(from,to,mode='aurora'){
 const p=P(from),goal=P(to);
 if(lastRoute&&lastRoute.mode===mode&&d(p,lastRoute.p)<.8&&d(goal,lastRoute.goal)<.4)return [{x:p[0],z:p[1]},...lastRoute.path.slice(1)];
 const result=points=>{const path=points.filter((q,i,a)=>!i||d(q,a[i-1])>.10).map(([x,z])=>({x,z}));if(path.length>2&&d(p,points[1])>.1)path[1].connector=true;lastRoute={p,goal,mode,path};return path;};
 const t=tree(goal);if(!t)return result([p,goal]);
 const road=nearest(p,e=>t.costs.has(e.a.k)||t.costs.has(e.b.k));if(!road)return result([p,goal]);
 if(road.e===t.target.e&&(!road.e.oneway||road.t<=t.target.t))return result([p,road.p,t.target.p,goal]);
 const costA=road.e.oneway?Infinity:road.t*road.e.weight+(t.costs.get(road.e.a.k)??Infinity),costB=(1-road.t)*road.e.weight+(t.costs.get(road.e.b.k)??Infinity);
 let n=costA<=costB?road.e.a:road.e.b;const points=[p,road.p,n.p],seen=new Set();
 while(t.next.has(n.k)&&!seen.has(n.k)){seen.add(n.k);n=t.next.get(n.k);points.push(n.p);}
 points.push(t.target.p,goal);return result(points);
}
// Upcoming turn relative to the trajectory, not its absolute screen angle.
export function navigationTurn(path,yaw){
 if(path.length<2)return 'straight';
 const delta=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
 let prev=null,travel=0,base=null;
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i];if(i===1&&b.connector)continue;const l=Math.hypot(b.x-a.x,b.z-a.z);if(l<1.6)continue;
  const dir=delta(a,b);
  if(base===null){base=dir;const diff=angle(dir-yaw);if(Math.abs(diff)>2.35)return 'uturn';if(Math.abs(diff)>.70)return diff>0?'right':'left';}
  if(prev!==null&&travel>=2&&travel<=32){const turn=angle(dir-prev);if(Math.abs(turn)>.48)return Math.abs(turn)>2.35?'uturn':turn>0?'right':'left';}
  travel+=l;if(travel>32)break;prev=dir;
 }
 return 'straight';
}
