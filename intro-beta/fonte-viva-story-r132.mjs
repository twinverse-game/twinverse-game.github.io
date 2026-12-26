import {FONTEVIVA as geo} from './fonteviva-map-r130.mjs?v=r138';
/** Fictional story doors attached to the existing OSM building outlines. No replacement street geometry. */
export const HOME=Object.freeze({x:-200.02,z:-71.3,label:'Casa',building:'w250166908',fictionalAddress:'Via Italo Svevo 41',door:{x:-201.02,z:-71.3,yaw:Math.PI/2},park:{x:-192.25,z:-76.5,yaw:Math.PI}});
export const AURORA=Object.freeze({x:-128.6,z:-167.65,label:'Caffè Aurora',building:'w250105882',fictionalAddress:'Via della Concordia 24',door:{x:-128.62,z:-168.95,yaw:.19},park:{x:-138.6,z:-172.55,yaw:1.13}});
export const AFTER_SPAWN=Object.freeze({x:-129.2,z:-167.40});
// Interim office: use the existing building across the street, never an invented footprint.
export const OFFICE=Object.freeze({x:-129.15,z:-164.0,label:'Ufficio',building:'w250191773',door:{x:-128.9,z:-162.55,yaw:Math.PI-.24},exit:{x:-129.3,z:-165.0},park:{x:-136.25,z:-165.58,yaw:1.28}});
export const ALLEY=Object.freeze({minX:-211.05,maxX:-201.6,minZ:-78.65,maxZ:-74.90,lane:-76.64});
export const RESCUE=Object.freeze({x:-236.7,z:220.6,label:'Base soccorso Fermi / Galilei',approach:{x:-236.1,z:219.5,yaw:-1.3734}});
const drive=new Set(['motorway','motorway_link','trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','unclassified','living_street','service','track','road']);
const G=new Map(),key=p=>p[0]+','+p[1],d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
for(const [id,n,k,w,points] of geo.roads){if(!drive.has(k))continue;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i];if(d(a,b)<.01)continue;for(const [x,y] of [[a,b],[b,a]]){let o=G.get(key(x));if(!o){o={p:x,e:[]};G.set(key(x),o);}o.e.push({to:key(y),w:d(x,y)});}}}
const closest=p=>{let best=null,v=Infinity;for(const [k,o] of G){const u=d(p,o.p);if(u<v){v=u;best=k;}}return best;};
function path(a,b){
 const s=closest(a),t=closest(b);if(!s||!t)return [a,b];const best=new Map([[s,0]]),prev=new Map(),heap=[{k:s,v:0}],seen=new Set();
 while(heap.length){heap.sort((a,b)=>b.v-a.v);const {k,v}=heap.pop();if(seen.has(k))continue;seen.add(k);if(k===t)break;for(const e of G.get(k).e){if(v+e.w<(best.get(e.to)??Infinity)){best.set(e.to,v+e.w);prev.set(e.to,k);heap.push({k:e.to,v:v+e.w});}}}
 if(!seen.has(t))return [a,b];const p=[];for(let q=t;q!=null;q=prev.get(q)){p.push(G.get(q).p);if(q===s)break;}p.reverse();return [a,...p,b].filter((q,i,all)=>!i||d(q,all[i-1])>.1);
}
const P=o=>[o.x,o.z];
const HOME_AURORA=path(P(HOME.park),P(AURORA.park));
const AURORA_OFFICE=path(P(AURORA),P(OFFICE));
const OFFICE_HOME=path(P(OFFICE.exit),P(HOME));
export const STORY_ROUTES=Object.freeze({homeAurora:HOME_AURORA,auroraOffice:AURORA_OFFICE,officeHome:OFFICE_HOME});
function project(p,a,b){const x=b[0]-a[0],z=b[1]-a[1],l=x*x+z*z,t=Math.min(1,Math.max(0,((p[0]-a[0])*x+(p[1]-a[1])*z)/Math.max(l,.001)));return{p:[a[0]+t*x,a[1]+t*z],t};}
export function routeFor(mode){return mode==='office'?AURORA_OFFICE:mode==='home'?OFFICE_HOME:HOME_AURORA;}
export function streetGuide(from,to,mode='aurora'){
 const p=P(from),goal=P(to);if(d(p,goal)<7)return to;const route=routeFor(mode),last=route.length-1;
 let best=null,near=Infinity;for(let i=1;i<route.length;i++){const q=project(p,route[i-1],route[i]),v=d(q.p,p);if(v<near){best={...q,i};near=v;}}
 if(!best||near>75)return to;if(near>8)return {x:best.p[0],z:best.p[1]};
 let k=best.i,travel=d(best.p,route[k]);while(k<last&&travel<7){travel+=d(route[k],route[k+1]);k++;}const q=route[k];return {x:q[0],z:q[1]};
}
// Closed courses from the original joined OSM road nodes, not synthetic city rings.
export const STORY_TRAFFIC_LOOPS=[
 [[-194.3,-68.6],[-193.9,-61.8],[-192.2,-26.6],[-193,-19],[-197.7,-10.4],[-223.8,-7.6],[-256.9,-8.2],[-255.6,-76.9],[-194.7,-77.6]],
 [[-199.5,-113.8],[-196.8,-103.4],[-194.7,-77.6],[-255.6,-76.9],[-307.5,-76.3],[-305.7,-116.9],[-303.2,-169],[-246.9,-166.1],[-210.2,-164.3],[-209.7,-146.9],[-208.2,-135.9]],
 [[-135.8,-168.7],[-153.9,-176.6],[-186.2,-184.6],[-196.7,-186.1],[-205,-185],[-210.2,-177.7],[-210.2,-164.3],[-209.7,-146.9],[-208.2,-135.9],[-199.5,-113.8],[-196.8,-103.4],[-194.7,-77.6],[-192.2,-26.6],[-193,-19],[-197.7,-10.4],[-179,-8.4],[-94.7,-4.5],[-36.1,.8],[0,0],[53,-4],[157.2,-6.2],[167.4,21.9],[187.4,31],[235.1,21.4],[227.1,7.5],[198.7,-72.6],[183.2,-120.4],[170,-151.3],[163.1,-162.8],[155.6,-167.2],[148.7,-167.1],[102.6,-155.8],[56,-155.2],[.7,-155.8],[-52.3,-154.4],[-79.6,-157.3],[-113,-163.2]]
];
