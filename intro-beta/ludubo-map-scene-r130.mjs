import data from './ludubo-map-data-r130.mjs';
import {drawParkedShip,parkedShipWidthRatio,preloadParkedShips} from './ludubo-parked-ships-r130.mjs';
export const METRE=14;  // 25px visible Ignazio at 1.8m; the authored 44px overhead cel remains unchanged.
export const WORLD_W=data.boundary[0][2][0]*METRE,WORLD_H=data.boundary[0][2][1]*METRE;
export const mapSource=data;
const TAU=Math.PI*2,clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
let ctx=null,width=1,height=1,cx=0,cy=0,zoom=METRE,ang=0,pitch=0,labels=false,occlude=[];
const CAMERA_H=48;
function project(p,z=0){const f=CAMERA_H/(CAMERA_H-clamp(z,-55,19.5));return [width/2+(p[0]-cx)*zoom*f,height/2+(p[1]-cy)*zoom*f];}
function inverse(x,y){return [cx+(x-width/2)/zoom,cy+(y-height/2)/zoom];}
const palettes={field:'#373633',grass:'#41433b',park:'#48443c',woods:'#383b36',industrial:'#4b4547',residential:'#414249',water:'#211a25',road:'#414047',sidewalk:'#6c6661',roof:['#484a50','#45464d','#55565c','#3e4148','#4d4d55','#56585f'],flat:['#3e4149','#494950','#51535a','#43444b']};
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
function color(col,k){if(!/^#[\da-f]{6}$/i.test(col))return col;let v=parseInt(col.slice(1),16);return '#'+[v>>16,(v>>8)&255,v&255].map(n=>Math.round(clamp(n*k,0,255)).toString(16).padStart(2,'0')).join('')}
function poly(ps,fill,stroke,lw=1){if(!ps.length)return;ctx.beginPath();ctx.moveTo(...ps[0]);for(const p of ps.slice(1))ctx.lineTo(...p);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}}
function line(ps,col,w=1,dash=[]){if(ps.length<2)return;ctx.beginPath();ctx.moveTo(...ps[0]);for(const p of ps.slice(1))ctx.lineTo(...p);ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=w;ctx.strokeStyle=col;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
function ellipse(x,y,rx,ry,col){if(rx<=0||ry<=0)return;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fillStyle=col;ctx.fill()}
function text(s,x,y,col='#eee4cc',size=11,align='center',outline=true){ctx.font='600 '+size+'px ui-monospace,monospace';ctx.textAlign=align;ctx.textBaseline='middle';if(outline){ctx.strokeStyle='#282d2c';ctx.lineWidth=3;ctx.strokeText(s,x,y)}ctx.fillStyle=col;ctx.fillText(s,x,y)}
function rbox(p){return [p[0],p[1],p[0],p[1]]}
function center(o){const b=o.box||rbox(o.xy);return [(b[0]+b[2])/2,(b[1]+b[3])/2]}
function index(items,size=120){const g=new Map();for(const o of items){const b=o.box||rbox(o.xy);for(let x=Math.floor(b[0]/size);x<=Math.floor(b[2]/size);x++)for(let y=Math.floor(b[1]/size);y<=Math.floor(b[3]/size);y++){let key=x+','+y;if(!g.has(key))g.set(key,[]);g.get(key).push(o)}}return {query(b){const s=new Set();for(let x=Math.floor(b[0]/size);x<=Math.floor(b[2]/size);x++)for(let y=Math.floor(b[1]/size);y<=Math.floor(b[3]/size);y++)for(const o of g.get(x+','+y)||[])s.add(o);return [...s].filter(o=>{const a=o.box||rbox(o.xy);return a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1]})}}}
const indexes={};for(const k of ['areas','roads','lines','buildings','pois'])indexes[k]=index(data[k],35);
function roadType(o){return o.t.highway||''}
const displayName=o=>o.t.name;
const driveTypes=new Set(['motorway','motorway_link','trunk','trunk_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','unclassified','living_street','service','track','road']);
function roadWidth(o){const t=o.t,k=t.highway;if(!driveTypes.has(k))return k==='cycleway'?2.4:k==='pedestrian'?4:1.55;const l=parseFloat(t.lanes)||(/motorway|trunk/.test(k)?2:/primary|secondary|tertiary/.test(k)?2:k==='service'?1:2);return clamp(l*3.1+(k==='service'?.3:1.2),3.2,18)}
function areaStyle(o){const t=o.t;if(t.natural==='water'||t.water)return palettes.water;if(t.amenity==='parking')return '#696d69';if(t.leisure==='pitch')return '#657d55';if(t.leisure==='playground')return '#ae9473';if(t.landuse==='farmland')return ['#727a50','#817951','#69754e','#887852'][hash(o.id)%4];if(['forest','orchard'].includes(t.landuse)||t.natural==='wood')return palettes.woods;if(['grass','meadow','village_green','recreation_ground'].includes(t.landuse)||t.leisure==='park'||t.leisure==='garden')return palettes.grass;if(t.landuse==='industrial')return palettes.industrial;if(t.landuse==='residential')return '#42424a';if(t.landuse==='retail'||t.landuse==='commercial')return '#41414a';return '#414249'}
function drawArea(o){const pts=o.p.map(p=>project(p));ctx.beginPath();const sub=a=>{ctx.moveTo(...a[0]);for(const p of a.slice(1))ctx.lineTo(...p);ctx.closePath()};sub(pts);for(const h of o.holes||[])sub(h.map(p=>project(p)));ctx.fillStyle=areaStyle(o);ctx.fill('evenodd');ctx.strokeStyle='#202e2630';ctx.lineWidth=.85;ctx.stroke();
 if(zoom>2.3){ctx.save();ctx.clip('evenodd');
  const b=o.box, t=o.t; if(t.landuse==='farmland'||t.landuse==='orchard'){for(let x=b[0]-30;x<b[2]+30;x+=8)line([project([x,b[1]-10]),project([x+12,b[3]+10])],'#273b2825',Math.max(1,zoom*.15))}
  if(t.amenity==='parking'){for(let x=b[0]+2;x<b[2];x+=2.6){line([project([x,b[1]+3]),project([x,b[1]+7.5])],'#d2d1bd90',zoom*.15);line([project([x,b[3]-3]),project([x,b[3]-7.5])],'#d2d1bd90',zoom*.15)}}
  if(t.leisure==='pitch'){const x=b[0]+2,y=b[1]+2,X=b[2]-2,Y=b[3]-2;poly([[x,y],[X,y],[X,Y],[x,Y]].map(p=>project(p)),null,'#d7d9b8',zoom*.15);line([project([(x+X)/2,y]),project([(x+X)/2,Y])],'#d7d9b8',zoom*.15)}
  if(t.natural==='water'||t.water){for(let y=b[1];y<b[3];y+=3)line([project([b[0],y]),project([b[2],y])],'#814e5f33',.8)}
  ctx.restore();}
}
function drawLine(o){const t=o.t,p=o.p.map(q=>project(q));if(t.waterway){let w=({river:9,stream:3.3,canal:5,ditch:1.4,drain:1.4})[t.waterway]||1.8;if(t.tunnel==='yes'||t.tunnel==='culvert')return;line(p,'#3e594e',(w+1.6)*zoom);line(p,'#45333d',w*zoom);if(zoom>3)line(p,'#92606c80',zoom*.25);return}
 if(t.railway&&['rail','light_rail','disused'].includes(t.railway)){line(p,'#777268',4*zoom);line(p,'#3c3e3e',2.4*zoom,[zoom*1.05,zoom*.6]);line(p,'#b4b1a1',zoom*.7);return}
 if(t.natural==='tree_row'||t.natural==='hedge'){line(p,'#43523b',Math.max(.7,1.3*zoom));if(zoom>2)line(p,'#677f50',zoom*.8,[zoom*1.5,zoom*.7]);return}
 if(t.barrier&&zoom>3)line(p,'#5b554d',Math.max(1,zoom*.35));}
function drawRoad(o,stage){const t=o.t,k=roadType(o);if(t.tunnel==='yes'&&stage!==3)return;const w=roadWidth(o),p=o.p.map(q=>project(q)),drive=driveTypes.has(k), bridge=t.bridge&&t.bridge!=='no';
 if(stage===0){line(p,bridge?'#656970':'#4b4c55',(w+(drive?1.9:.6))*zoom)}
 if(stage===1){line(p,bridge?'#6a6a6a':drive?'#3e4048':'#45464e',w*zoom);line(p,drive?'#3e3d42':'#57504d',Math.max(.5,w-.5)*zoom);if(zoom>2.6){line(p,'#98908333',Math.max(.6,w-.3)*zoom,[zoom*.58,zoom*.48]);line(p,'#3a353a55',Math.max(.5,w*.14)*zoom,[zoom*.48,zoom*.6])}}
 if(stage===2&&(drive||bridge)&&zoom>1.5){if(w>=9&&drive)line(p,'#ae967a72',Math.max(.6,zoom*.12),[1.0*zoom,3.8*zoom]);if(bridge&&zoom>2){for(const side of [-1,1]){const edges=o.p.map((q,i)=>{const a=o.p[Math.max(0,i-1)],b=o.p[Math.min(o.p.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return project([q[0]-dy/l*side*(w/2+.35),q[1]+dx/l*side*(w/2+.35)],.55)});line(edges,'#3e4242',Math.max(1,zoom*.29));line(edges,'#adada4',Math.max(.7,zoom*.12))}}}
 if(stage===3&&t.tunnel==='yes'){line(p,'#4d5152',w*zoom,[3*zoom,2*zoom])}
}
const neonPalette=['#ffd27a','#4faeff','#f05ad9','#6ed5ff','#ff9f61'];
function neonGlow(x,y,r,hue,alpha=.21){if(x<-r||y<-r||x>width+r||y>height+r)return;let g=ctx.createRadialGradient(x,y,0,x,y,Math.max(1,r));g.addColorStop(0,hue+Math.round(alpha*255).toString(16).padStart(2,'0'));g.addColorStop(.45,hue+Math.round(alpha*88).toString(16).padStart(2,'0'));g.addColorStop(1,hue+'00');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)}
// Local Gothic-Tech heritage accents: actual roof geometry, limited to the old quarter.
const heritage=new Set(['w1441851377','w1441851376','w1441851378','w226642602']);
const roofClawArt=typeof Image==="function"?new Image():null;if(roofClawArt)roofClawArt.src=new URL("./ludubo-roof-claw-r130.png",import.meta.url).href;
function roofHeritage(o,h){
 const m=center(o),near=dist(m,data.fictional.expert.xy),n=hash(o.id);if(o.roof==='dome')return;
 if(!heritage.has(o.id)&&!(near<84&&n%7===0&&o.roof==='gabled'))return;
 const box=o.box,span=Math.min(box[2]-box[0],box[3]-box[1]);
 if(span<3)return;const major=o.id==='w1441851377',z=zoom;
 const raw=o.p.slice(0,-1),edge=raw.map(q=>project(q,h+.12));
 if(major||n%3===0){for(let j=0;j<edge.length;j++)line([edge[j],edge[(j+1)%edge.length]],'#bc5a57',Math.max(1.4,z*.40));}
 // At the four exterior corners, continue the eave up and out in a hooked pointed silhouette.
 const targets=[[box[0],box[1]],[box[2],box[1]],[box[2],box[3]],[box[0],box[3]]];
 const corners=[...new Set(targets.map(t=>raw.reduce((a,b)=>dist(a,t)<dist(b,t)?a:b)))];
 for(const q of corners){
   const dx=q[0]-m[0],dy=q[1]-m[1],d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
   const length=Math.min(span*.18,major?2.7:1.9),rise=major?2.25:1.5;
   const v=(f,height)=>project([q[0]+ux*length*f,q[1]+uy*length*f],h+height);
   if(!roofClawArt?.complete||!roofClawArt.naturalWidth)continue;
   const base=project(q,h+.1),out=project([q[0]+ux*length,q[1]+uy*length],h);
   const screenDX=out[0]-base[0],screenDY=out[1]-base[1],side=screenDX>=0?1:-1;
   const rw=Math.max(4,z*Math.min(span*.25,major?2.7:2.1)),rh=rw*(256/384);
   // A proper inked bitmap ornament, anchored at its mounting bracket. The roof itself remains native geometry.
   ctx.save();ctx.translate(...base);ctx.rotate(clamp(Math.atan2(screenDY,Math.max(1,Math.abs(screenDX))),-.43,.43));ctx.scale(side,1);
   ctx.drawImage(roofClawArt,-rw*.11,-rh*.665,rw,rh);ctx.restore();

 }
}
// Fictional bright screens are located around the piazzas and the port, not across the streets.
const megaScreens=[
 {p:[1277.1,1291.8],rot:0,w:26,h:14,c:'#54cfff',caption:'NUCLEO'},
 {p:[1301.1,1315.8],rot:Math.PI/2,w:22,h:13,c:'#ff53d8',caption:'LÙDUBO'},
 {p:[749.9,1049.6],rot:0,w:24,h:12,c:'#f5cf76',caption:'ARRIVI'},
 {p:[779.9,1063.6],rot:Math.PI/2,w:17,h:10,c:'#54cfff',caption:'TRANSITO'},
 {p:[918.2,951.6],rot:Math.PI/2,w:9,h:6,c:'#ff53d8',caption:'ARCHIVIO'}
];
function screenVisible(o,b){return o.p[0]>b[0]-35&&o.p[0]<b[2]+35&&o.p[1]>b[1]-35&&o.p[1]<b[3]+35}
function screenGlow(o){const [x,y]=project(o.p),z=zoom;neonGlow(x,y,Math.max(8,z*16),o.c,.42);neonGlow(x,y+z*4,Math.max(8,z*9),o.c,.27)}
function drawMegaScreen(o){const [x,y]=o.p,ux=Math.cos(o.rot),uy=Math.sin(o.rot),z=zoom;
 const q=(a,b,h)=>project([x+a*ux-b*uy,y+a*uy+b*ux],h);
 const w=o.w,h=o.h,a=q(-w*.5,0,1.8),b=q(w*.5,0,1.8),B=q(w*.5,-6,h+1.8),A=q(-w*.5,-6,h+1.8);
 for(const i of [-.38,.38]){line([q(i*w,0,0),q(i*w,0,2.4)],'#55525a',Math.max(2,z*.6));}
 poly([q(-w*.55,-.7,0),q(w*.55,-.7,0),q(w*.55,1.3,0),q(-w*.55,1.3,0)],'#32333c','#86838d',Math.max(.6,z*.11));
 poly([a,b,B,A],'#191c2e','#8388a0',Math.max(1,z*.45));
 const t=(u,v)=>[mix(mix(a[0],b[0],u),mix(A[0],B[0],u),v),mix(mix(a[1],b[1],u),mix(A[1],B[1],u),v)];
 poly([t(.04,.08),t(.96,.08),t(.96,.92),t(.04,.92)],o.c+'b7');
 poly([t(.07,.17),t(.93,.17),t(.93,.38),t(.07,.38)],'#131a3c');
 for(let i=0;i<8;i++){const u=.10+i*.10;poly([t(u,.48),t(u+.042,.48),t(u+.042,.85),t(u,.85)],i%3===0?'#ffe9b0':'#ffffffcc');}
 line([t(.06,.08),t(.94,.08)],'#fff3fc',Math.max(1,z*.25));
 if(zoom>2.7){const m=t(.5,.27);text(o.caption,m[0],m[1],'#fff4fc',Math.max(5,Math.min(11,z*2.3)),'center',false);}
}
function drawEnergyCore(){const q=data.fictional.plaza.xy,z=zoom,[x,y]=project(q);if(z<.5)return;
 neonGlow(x,y,z*19,'#56e7fd',.43);
 ellipse(x,y,10*z,7*z,'#25272e');ellipse(x,y-1*z,9.5*z,6.6*z,'#816252');ellipse(x,y-2*z,8.2*z,5.5*z,'#29353b');
 for(let i=0;i<6;i++){const a=i*TAU/6,l=[q[0]+Math.cos(a)*7,q[1]+Math.sin(a)*7];line([project(l),project(l,4)],'#a47b5d',Math.max(1,z*.6));line([project(l,4),project(q,11)],'#655f6d',Math.max(1,z*.32));}
 const m=project(q,7.5);neonGlow(m[0],m[1],z*8,'#5de9ff',.8);ellipse(m[0],m[1],3.7*z,3.8*z,'#68eaff');ellipse(m[0]-.6*z,m[1]-.7*z,2.4*z,2.5*z,'#defaff');
}function nearestRoad(p,rad=12){const rr=indexes.roads.query([p[0]-rad,p[1]-rad,p[0]+rad,p[1]+rad]);let best={d:Infinity};for(const o of rr){if(!driveTypes.has(roadType(o)))continue;for(let i=1;i<o.p.length;i++){const a=o.p[i-1],b=o.p[i],dx=b[0]-a[0],dy=b[1]-a[1],d2=dx*dx+dy*dy;if(!d2)continue;const t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/d2,0,1),q=[a[0]+t*dx,a[1]+t*dy],d=dist(q,p);if(d<best.d)best={d,q,dx,dy,o,i,t}}}return best}
function tree(p,id){const [x,y]=project(p),z=zoom,r=clamp(z*(1.55+hash(id)%8*.15),1.2,22);ellipse(x+r*.34,y+r*.49,r*1.1,r*.69,'#25382f78');ctx.fillStyle='#6b5942';ctx.fillRect(x-z*.22,y-r*.25,z*.44,r*.75);ellipse(x,y-r*.55,r,r*.75,'#344935');ellipse(x-r*.19,y-r*.71,r*.82,r*.61,'#52694b');ellipse(x+r*.28,y-r*.41,r*.64,r*.5,'#435c43');if(z>2)ellipse(x-r*.3,y-r*.92,r*.44,r*.29,'#78845b')}
function poi(o){const p=o.xy,[x,y]=project(p),z=zoom,k=o.kind,t=o.t;
 if(k==='tree'){if(hash(o.id)%5===0)tree(p,o.id);return}
 if(z<1.6&&!['mall','supermarket','station','fuel','spring'].includes(k))return;
 if(k==='crossing'){const q=nearestRoad(p,18);if(!q.o)return;const l=Math.hypot(q.dx,q.dy)||1,A=[q.dx/l,q.dy/l],B=[-A[1],A[0]],half=roadWidth(q.o)/2;for(let n=-half+.25;n<half;n+=.9){const pts=[[-1.2,n], [1.2,n],[1.2,n+.48],[-1.2,n+.48]].map(([a,b])=>project([p[0]+A[0]*a+B[0]*b,p[1]+A[1]*a+B[1]*b]));poly(pts,'#e1ddc6')};return;}
 if(k==='street_lamp'){line([[x+2,y+2],[x+2+z*.55,y+z*.85]],'#1b242c60',Math.max(1,z*.38));line([[x,y],[x,y-z*1.6]],'#353a37',Math.max(1,z*.27));neonGlow(x+z*.3,y-z*1.6,Math.max(4,z*4.4),'#ffd27a',.23);ellipse(x+z*.3,y-z*1.6,z*.48,z*.24,'#ffd27a');return}
 if(k==='bench'){ctx.fillStyle='#4b3b2f';ctx.fillRect(x-z,y-z*.18,2*z,z*.5);ctx.fillStyle='#b3946b';ctx.fillRect(x-z,y-z*.35,2*z,z*.22);return}
 if(k==='waste_basket'){ellipse(x,y+z*.17,z*.41,z*.36,'#292d29');ellipse(x,y-z*.1,z*.35,z*.26,'#728074');return}
 if(k==='spring'){ellipse(x,y,z*1.55,z*1.02,'#344a41');ellipse(x,y,z*1.19,z*.81,'#729896');if(labels&&z>2)text(t.name||'FONTANILE',x,y-z*1.4,'#c7e0d4',10);return}
 if(['stop','give_way','traffic_signals'].includes(k)||t.traffic_sign){line([[x,y],[x,y-z]],'#75796c',1);if(k==='stop'){ellipse(x,y-z,z*.45,z*.42,'#98504a');if(z>4)text('S',x,y-z,'#fff',5,'center',false)}else if(k==='traffic_signals'){ctx.fillStyle='#262c2b';ctx.fillRect(x-z*.25,y-z*1.55,z*.5,z*.8);ellipse(x,y-z*1.45,z*.13,z*.13,'#c05b4f');ellipse(x,y-z*.92,z*.13,z*.13,'#839c62')}else{poly([[x-z*.43,y-z*1.35],[x+z*.43,y-z*1.35],[x,y-z*.65]],'#eee0c7','#a0514a',1)}return}
 if(k==='bus_stop'){ctx.fillStyle='#424f54';ctx.fillRect(x-z*.4,y-z,4*z,1.3*z);ctx.fillStyle='#97aba4';ctx.fillRect(x,y-z*.9,2.7*z,z*.25);line([[x+4*z,y],[x+4*z,y-z*1.8]],'#aa9d73',2);if(labels)text('NAV',x+2*z,y-z*1.9,'#c0add0',9);return}
 if(k==='playground'){line([[x-z*2,y+z],[x,y-z],[x+z*2,y+z]],'#b79b65',z*.28);return}
 if(k==='drinking_water'){ellipse(x,y,z*.45,z*.42,'#727a6e');ellipse(x,y-z*.3,z*.23,z*.23,'#b4cec4');return}
 if(['mall','supermarket','fuel','charging_station','station','pharmacy','bar','restaurant','place_of_worship','school','sports_centre','parking','car_wash'].includes(k)){
   const marker={mall:'▣',supermarket:'▥',fuel:'◇',charging_station:'ϟ',station:'▤',pharmacy:'+',bar:'◉',restaurant:'⋮',place_of_worship:'◆',school:'⬡',sports_centre:'●',parking:'○',car_wash:'∴'}[k];
   if(k==='parking'&&z<3.2)return;
   if(z>2.7&&hash(o.id)%3===0){ellipse(x,y,5,5,'#262831b4');text(marker,x,y,'#c6af8a',9,'center',false)}
   return;
 }
 if(z>4&&['manhole','fire_hydrant','bollard','street_cabinet','gate','bicycle_parking','planter'].includes(k)){ellipse(x,y,z*.24,z*.17,k==='fire_hydrant'?'#9c6657':'#6d7569');return}
 
}function drawCoast(){let grad=ctx.createRadialGradient(width*.35,height*.82,0,width*.35,height*.82,Math.max(width,height));grad.addColorStop(0,'#572f35');grad.addColorStop(.45,'#2c2330');grad.addColorStop(1,'#14151e');ctx.fillStyle=grad;ctx.fillRect(0,0,width,height);
 const coast=data.coast, land=data.land; const top=coast.map(p=>project(p)), low=coast.map(p=>project(p,-45)); // actual coastline, fictional vertical drop
 for(let i=0;i<top.length-1;i++){let a=top[i],b=top[i+1],A=low[i],B=low[i+1];poly([a,b,B,A],i%3===0?'#514343':'#41373b','#252629',.6);for(let j=1;j<=3;j++)line([[mix(a[0],A[0],j*.25),mix(a[1],A[1],j*.25)],[mix(b[0],B[0],j*.25),mix(b[1],B[1],j*.25)]],j===3?'#814a42':'#24242b65',Math.max(.5,zoom*.16))}
 poly(land.map(p=>project(p)),'#383941');line(top,'#b5a187',Math.max(.9,zoom*.5));line(top,'#3b3d42',Math.max(.8,zoom*.23));}
function ship(o){
 const p=o.xy,a=o.angle,co=Math.cos(a),si=Math.sin(a),l=o.length,w=o.width,z=zoom;
 const tr=(x,y,h=4)=>project([p[0]+x*l*co-y*w*si,p[1]+x*l*si+y*w*co],h);
 const P=(points,h,fill,edge='#17202c',sw=1)=>poly(points.map(q=>tr(...q,h)),fill,edge,Math.max(.5,sw*z*.40));
 const L=(points,h,c,sw=1)=>line(points.map(q=>tr(...q,h)),c,Math.max(.7,sw*z*.26));
 const E=(x,y,h,c,r=.045)=>{const q=tr(x,y,h);neonGlow(q[0],q[1],Math.max(3,z*w*r*2.7),c,.45);ellipse(q[0],q[1],Math.max(.7,z*w*r),Math.max(.55,z*w*r*.65),c)};
 const role=o.role,cruise=role==='crociera',cargo=role==='cargo';
 let hull=cruise?[[-.5,-.28],[-.35,-.43],[.06,-.48],[.35,-.29],[.5,-.07],[.5,.07],[.35,.29],[.06,.48],[-.35,.43],[-.5,.28]]:
 cargo?[[-.48,-.42],[-.34,-.53],[.08,-.46],[.23,-.27],[.5,-.18],[.5,.18],[.23,.27],[.08,.46],[-.34,.53],[-.48,.42]]:
 [[-.48,-.47],[-.2,-.55],[.13,-.34],[.49,0],[.13,.34],[-.2,.55],[-.48,.47],[-.34,0]];
 P(hull,-34,'#17131dcc',null);P(hull,-2,'#262632');P(hull,4,cruise?'#8795a7':cargo?'#8a7567':'#637380');
 if(cruise){
  // Liner with panoramic capsule, crosswise stabilizers, twin engine galleries.
  P([[-.30,-.30],[.13,-.32],[.36,-.16],[.43,0],[.36,.16],[.13,.32],[-.30,.30],[-.38,0]],9,'#b5b7bd');
  P([[-.16,-.15],[.19,-.18],[.35,0],[.19,.18],[-.16,.15],[-.25,0]],13,'#4e738a');
  L([[-.15,-.15],[.20,-.18],[.35,0],[.20,.18],[-.15,.15]],14,'#90dfff',1.8);
  for(const side of [-1,1]){
   P([[-.43,side*.25],[-.31,side*.67],[-.08,side*.74],[.06,side*.40]],7,'#6a7485');
   P([[-.48,side*.17],[-.37,side*.17],[-.37,side*.43],[-.48,side*.43]],6,'#323944');
   for(let i=0;i<9;i++){const x=-.32+i*.071;P([[x-.015,side*.34],[x+.017,side*.34],[x+.017,side*.38],[x-.015,side*.38]],8,i%3===0?'#62d9ff':'#ffe6ad',null);}
   L([[-.36,side*.48],[.04,side*.48]],7,side<0?'#55bfff':'#eb67e2',1.8);
   E(-.49,side*.30,6,'#76eaff',.085);
  }
  for(let i=0;i<3;i++){const x=-.17+i*.12;L([[x,-.12],[x,.12]],14,'#a8c6cf',1);}
 }else if(cargo){
  // Retro freighter: industrial truss body with independent square nacelles.
  P([[-.33,-.19],[.32,-.18],[.49,0],[.32,.18],[-.33,.19]],10,'#987e6e');
  P([[.22,-.13],[.44,-.13],[.48,0],[.44,.13],[.22,.13]],13,'#3f5968');L([[.25,-.11],[.43,-.11],[.46,0],[.43,.11],[.25,.11]],13,'#7beeff',1.6);
  for(const side of [-1,1]){
   P([[-.47,side*.24],[-.36,side*.55],[-.05,side*.55],[.07,side*.27]],7,'#434c58');
   P([[-.45,side*.30],[-.39,side*.50],[-.12,side*.51],[-.055,side*.34]],10,'#a19680');
   for(let j=0;j<3;j++){const x=-.28+j*.15;P([[x,side*.21],[x+.12,side*.21],[x+.10,side*.38],[x,side*.38]],11,['#7b7168','#7c8790','#955e62'][j]);L([[x+.03,side*.22],[x+.03,side*.36]],12,'#d7c6a1',.7);}
   E(-.46,side*.41,10,side<0?'#59ddff':'#ef65df',.095);L([[-.35,side*.49],[-.11,side*.49]],11,'#ffd181',1.5);
  }
  P([[-.40,-.12],[-.30,-.12],[-.30,.12],[-.40,.12]],12,'#5e6876');E(-.43,0,9,'#8de6ed',.06);
 }else{
  // Heavy cruiser: angular swept wings, armored central spine, three thrusters.
  P([[-.42,-.39],[-.19,-.48],[.11,-.29],[.45,0],[.11,.29],[-.19,.48],[-.42,.39],[-.27,0]],9,'#465666');
  P([[-.33,-.15],[-.03,-.20],[.40,0],[-.03,.20],[-.33,.15]],14,'#8797a2');
  P([[-.03,-.085],[.30,0],[-.03,.085],[-.12,0]],17,'#364c5c');L([[-.11,-.07],[.29,0],[-.11,.07]],17,'#75defe',1.7);
  for(const side of [-1,1]){
   P([[-.34,side*.22],[-.21,side*.50],[-.10,side*.46],[.07,side*.25]],14,'#586e7b');L([[-.19,side*.46],[.13,side*.26],[.46,0]],11,'#b4c3cd',1);
   P([[-.48,side*.24],[-.36,side*.23],[-.36,side*.43],[-.48,side*.43]],8,'#28303f');
   E(-.49,side*.33,8,'#62b9ff',.105);
   for(let i=0;i<4;i++)E(-.18+i*.105,side*(.35-i*.055),12,side===1?'#e961d0':'#ffd78d',.026);
  }
  E(-.43,0,13,'#84eafa',.11);
 }
 if(o.floating)return;
 let near=data.coast.reduce((p0,q)=>dist(q,p)<dist(p0,p)?q:p0,data.coast[0]);const A=project(near),B=tr(0,.50,5);if(dist(A,B)>8){line([A,B],'#302e37',Math.max(4,z*4));line([A,B],'#7e7567',Math.max(2,z*2));line([A,B],'#c1a978',.9,[2,6])}
}
function storyMarker(o,col){const [x,y]=project(o.xy);if(x<-100||x>width+100||y<-100||y>height+100)return;ellipse(x,y,Math.max(8,zoom*2.7),Math.max(5,zoom*1.85),col+'33');ctx.strokeStyle=col;ctx.lineWidth=1.6;ctx.beginPath();ctx.ellipse(x,y,Math.max(8,zoom*2.7),Math.max(5,zoom*1.85),0,0,TAU);ctx.stroke();if(labels)text(o.name.toUpperCase(),x,y-17,col,12)}
const dockLamps=[];{const coast=data.coast;let carry=0;for(let i=1;i<coast.length;i++){let a=coast[i-1],b=coast[i],d=dist(a,b);if(!d)continue;for(let q=carry;q<d;q+=17){let u=q/d,x=mix(a[0],b[0],u),y=mix(a[1],b[1],u);if(dist([x,y],data.fictional.port.xy)<650)dockLamps.push({p:[x,y],hue:neonPalette[dockLamps.length%5]});}carry=(carry-d)%17;if(carry<0)carry+=17;}}
function drawDockLights(b){if(zoom<.28)return;for(const o of dockLamps){if(o.p[0]<b[0]||o.p[0]>b[2]||o.p[1]<b[1]||o.p[1]>b[3])continue;let [x,y]=project(o.p);neonGlow(x,y,Math.max(4,zoom*3.4),o.hue,.35);ellipse(x,y,Math.max(.8,zoom*.45),Math.max(.6,zoom*.30),o.hue);}}
/** Collision uses real footprints, not visually enlarged roof silhouettes.
 * Query an indexed neighbourhood, then a point-in-polygon and radius margin.
 * Player, ally, autonomous NPCs and reactive street combat all use same rule. */
export function pointIn(p,ring){
 let inside=false;
 for(let i=0,j=ring.length-1;i<ring.length;j=i++){
  const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
function segmentDistance(p,a,b){const x=b[0]-a[0],y=b[1]-a[1],t=clamp(((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y||1),0,1);return Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-y*t);}
const queryAround=(key,p,r)=>indexes[key].query([p[0]-r,p[1]-r,p[0]+r,p[1]+r]);
function footprintContains(p,o,r=.27){
 if(o.t.building==='roof'||o.t.building==='boat')return false;
 if(pointIn(p,o.p)&&!(o.holes||[]).some(h=>pointIn(p,h)))return true;
 if(r<=0)return false;for(let i=1;i<o.p.length;i++)if(segmentDistance(p,o.p[i-1],o.p[i])<r)return true;return false;
}
const solidAreas=data.areas.filter(o=>o.t.natural==='water'||o.t.water||o.t.waterway==='dock');
const waterIndex=index(solidAreas,35);
const pods=(data.fictional.parkedPods??[]).map((o,i)=>({...o,variant:i%18,length:6.2,box:[o.xy[0]-4,o.xy[1]-4,o.xy[0]+4,o.xy[1]+4]}));
const podIndex=index(pods,35);
const storyPier={x:749.9,y:1083.6,halfW:2.9,halfH:5.7};
export const ownShipXY=[storyPier.x,storyPier.y];
function onPod(p,o,r=.23){const c=Math.cos(o.angle),s=Math.sin(o.angle),dx=p[0]-o.xy[0],dy=p[1]-o.xy[1],u=c*dx+s*dy,v=-s*dx+c*dy;const len=o.length,ratio=parkedShipWidthRatio(o.variant)||.55;return Math.abs(u)<len*.5+r&&Math.abs(v)<len*.5*ratio+r;}
export function isOwnShipMetres(p){return Math.abs(p[0]-storyPier.x)<storyPier.halfW+.35&&Math.abs(p[1]-storyPier.y)<storyPier.halfH+.35;}
const cache=new Map();
export function allowedMetres(p,r=.34,skipPods=false){
 if(!p||!Number.isFinite(p[0])||!Number.isFinite(p[1])||p[0]<1||p[1]<1||p[0]>WORLD_W/METRE-1||p[1]>WORLD_H/METRE-1)return false;
 const pier=p[0]>741.5&&p[0]<763.5&&p[1]>1072&&p[1]<1094;
 if((!pier&&!pointIn(p,data.land))||(!pier&&waterIndex.query([p[0],p[1],p[0],p[1]]).some(o=>pointIn(p,o.p)&&!(o.holes||[]).some(h=>pointIn(p,h))))||isOwnShipMetres(p))return false;
 if(queryAround('buildings',p,r).some(o=>footprintContains(p,o,r)))return false;
 if(!skipPods&&podIndex.query([p[0]-r,p[1]-r,p[0]+r,p[1]+r]).some(o=>onPod(p,o,r)))return false;
 if(dist(p,data.fictional.plaza.xy)<8.7)return false;
 // Standing street furniture is solid; mapped traffic markings are not.
 if(queryAround('pois',p,.8).some(o=>['bench','tree','street_lamp','bollard'].includes(o.kind)&&dist(p,o.xy)<(o.kind==='bench'?.7:o.kind==='tree'?.55:.35)))return false;
 return true;
}
export function allowedWorld(x,y){return allowedMetres([x/METRE,y/METRE]);}
function nearestWalkable(p,max=18){
 if(allowedMetres(p))return p;for(let r=.5;r<=max;r+=.5)for(let k=0;k<24;k++){const a=k*TAU/24,q=[p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r];if(allowedMetres(q))return q;}
 throw new Error('No walkable point near '+p);
}
const p0=nearestWalkable([758.1,1076.9]),s0=nearestWalkable([945,951.6]);
export const cityPlaces={port:{x:p0[0]*METRE,y:p0[1]*METRE},shop:{x:s0[0]*METRE,y:s0[1]*METRE}};
export function mapBounds(){return {width:WORLD_W,height:WORLD_H,scale:METRE,buildings:data.buildings.length,pods:pods.length,roads:data.roads.length};}
export function safeCompanionPoint(p,offsetX=18,offsetY=10){const q=nearestWalkable([(p.x+offsetX)/METRE,(p.y+offsetY)/METRE],4);return{x:q[0]*METRE,y:q[1]*METRE};}

/** Spatial details and floor scale checked in metres. Only the vertical
 * projection compresses facade height; windows are not compressed into rows of dots. */
export function buildingDimensions(o){
 const realHeight=Number(o.h)||9.5,near=dist(center(o),s0)<160;
 const levels=clamp(Math.round(realHeight/3.2),1,near?5:6),height=levels*3.2;
 return{levels,height,floorHeight:3.2,door:{w:1.2,h:2.25},window:{w:1.12,h:1.48}};
}
export function projectHouse(o,view){
 const q=buildingDimensions(o),c=[(view.x+view.vx*.5)/METRE,(view.y+view.vy*.5)/METRE],f=CAMERA_H/(CAMERA_H-q.height);
 return {base:o.p.map(p=>p.map(x=>x*METRE)),roof:o.p.map(p=>[(c[0]+(p[0]-c[0])*f)*METRE,(c[1]+(p[1]-c[1])*f)*METRE]),factor:f,...q};
}
function wallWindow(q,u,v,w,h,light,k){
 const pts=[q(u,v),q(u+w,v),q(u+w,v+h),q(u,v+h)];poly(pts,'#1c1c25','#171622',Math.max(.7,zoom*.08));
 const p=[q(u+.09,v+.10),q(u+w-.09,v+.10),q(u+w-.09,v+h-.10),q(u+.09,v+h-.10)];
 poly(p,light?neonPalette[k%neonPalette.length]:'#242734');
 line([q(u+w*.5,v+.11),q(u+w*.5,v+h-.12)],'#25252caa',Math.max(.6,zoom*.045));
 const ledge=[q(u-.12,v-.04),q(u+w+.12,v-.04)];line(ledge,'#5d5865',Math.max(.8,zoom*.08));
}
function drawBuilding(o){
 const {levels,height:h,door,window}=buildingDimensions(o),p=o.p,base=p.map(q=>project(q)),roof=p.map(q=>project(q,h)),k=hash(o.id),flat=o.roof==='flat'||o.t.building==='industrial';
 const pal=flat?palettes.flat:palettes.roof,c=pal[k%pal.length],m=center(o),overlay=occlude.some(a=>pointIn(a,roof));
 ctx.save();if(overlay)ctx.globalAlpha*=.38;
 const shade=base.map(q=>[q[0]+h*zoom*.16,q[1]+h*zoom*.11]);poly(shade,'#11101f58');
 // Polygon ring winding identifies walls facing the optical centre. Every building
 // remains a genuine 3D-extruded footprint; top-down perspective is radial.
 let signed=0;for(let i=1;i<p.length;i++)signed+=p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1];
 const orient=Math.sign(signed)||1,edges=[];
 for(let i=1;i<p.length;i++){
  const a=p[i-1],b=p[i],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
  if(len<.6||((dx*(cy-a[1])-dy*(cx-a[0]))*orient)>=0)continue;
  edges.push({a,b,len,depth:dist([(a[0]+b[0])/2,(a[1]+b[1])/2],[cx,cy]),i});
 }
 edges.sort((a,b)=>b.depth-a.depth);
 for(const {a,b,len,i} of edges){
  const u=[(b[0]-a[0])/len,(b[1]-a[1])/len],q=(x,z)=>project([a[0]+u[0]*x,a[1]+u[1]*x],z);
  poly([q(0,0),q(len,0),q(len,h),q(0,h)],color(c,u[0]>.4?.75:.92),'#292832',Math.max(.7,zoom*.07));
  for(let f=1;f<levels;f++)line([q(0,f*3.2),q(len,f*3.2)],'#77727b60',Math.max(.6,zoom*.055));
  const n=Math.max(1,Math.floor(len/2.5));for(let f=0;f<levels;f++){
   for(let j=0;j<n;j++){
    if(f===0&&j===Math.floor(n/2))continue;const width=Math.min(window.w,len/n*.58),x=(j+.5)*len/n-width*.5,y=f*3.2+.88;
    if(width<.35)continue;wallWindow(q,x,y,width,window.h,(k+f*7+j*3)%11<4,k+j+f);
   }
  }
  if(len>=1.8){
   const w=Math.min(len-.4,door.w),x=(len-w)/2;
   poly([q(x,0),q(x+w,0),q(x+w,door.h),q(x,door.h)],'#27212b','#807180',Math.max(.7,zoom*.075));
   poly([q(x+.15,.07),q(x+w-.15,.07),q(x+w-.15,door.h-.16),q(x+.15,door.h-.16)],'#413c4e');
   line([q(x+.12,door.h+.11),q(x+w-.12,door.h+.11)],k%3?'#8f8290':'#ffb572',Math.max(1,zoom*.10));
  }
  if(len>5&&k%3!==0){const x=len*.12,end=Math.min(len*.88,x+3.4),color=neonPalette[k%5];line([q(x,2.77),q(end,2.77)],color,Math.max(1,zoom*.10));const v=q((x+end)/2,2.77);neonGlow(v[0],v[1],zoom*1.9,color,.28);}
 }
 poly(roof,c,'#252537',Math.max(.8,zoom*.09));
 if(zoom>1.9){ctx.save();ctx.beginPath();ctx.moveTo(...roof[0]);for(const q of roof.slice(1))ctx.lineTo(...q);ctx.closePath();ctx.clip();const b=o.box;
  if(!flat){let a=p[0],bb=p[1];for(let i=1;i<p.length;i++)if(dist(p[i-1],p[i])>dist(a,bb)){a=p[i-1];bb=p[i];}const len=dist(a,bb)||1,u=[(bb[0]-a[0])/len,(bb[1]-a[1])/len],v=[-u[1],u[0]],extent=Math.max(b[2]-b[0],b[3]-b[1])*1.5;
   const q=(i,j,z=h)=>project([m[0]+i*u[0]+j*v[0],m[1]+i*u[1]+j*v[1]],z);
   poly([q(-extent,-extent),q(extent,-extent),q(extent,0),q(-extent,0)],color(c,.72));poly([q(-extent,0),q(extent,0),q(extent,extent),q(-extent,extent)],color(c,1.15));
   for(let a=-extent;a<extent;a+=1.3)line([q(a,-extent),q(a,extent)],'#24242f68',Math.max(.5,zoom*.045));line([q(-extent,0),q(extent,0)],'#89848a',Math.max(1.0,zoom*.09));
  }else{for(let y=b[1]+1;y<b[3];y+=3.2)line([project([b[0],y],h),project([b[2],y],h)],'#2b2c37',Math.max(.7,zoom*.04));const q=project(m,h);ellipse(q[0],q[1],zoom*1.1,zoom*.68,'#282936');line([[q[0]-zoom*.8,q[1]],[q[0]+zoom*.8,q[1]]],'#6b6975',zoom*.07);}
  ctx.restore();}
 roofHeritage(o,h);ctx.restore();
 // The expert's storefront keeps a warm, recognisable local marker.
 if(o.id==='w223050020'||o.id==='w1441851377'){const q=project(s0);neonGlow(q[0],q[1],zoom*3.4,'#e7c184',.48);const x=q[0],y=q[1]-zoom*.8;ctx.fillStyle='#24232d';ctx.fillRect(x-zoom*2.7,y-10,zoom*5.4,18);text('L’ESPERTO',x,y,'#ffe0a2',Math.max(9,Math.min(16,zoom*.8)));}
}
let pavementTile;
function paveLand(){
 if(zoom<5||typeof document==='undefined')return;
 if(!pavementTile){pavementTile=document.createElement('canvas');pavementTile.width=112;pavementTile.height=80;const c=pavementTile.getContext('2d');for(let row=0;row<8;row++)for(let col=-1;col<9;col++){const x=col*14+(row%2)*7,y=row*10,k=(row*17+col*13+100)%7;c.fillStyle=k===0?'#ada0a319':k===1?'#151b2828':'#0d10151a';c.fillRect(x+1,y+1,12,8);c.fillStyle='#958c9724';c.fillRect(x+1,y+1,11,1);}}
 ctx.save();const a=data.land.map(p=>project(p));ctx.beginPath();ctx.moveTo(...a[0]);for(const p of a.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.clip();ctx.translate(width/2-cx*zoom,height/2-cy*zoom);const scale=zoom/14;ctx.scale(scale,scale);ctx.fillStyle=ctx.createPattern(pavementTile,'repeat');ctx.fillRect((cx*zoom-width/2)/scale,(cy*zoom-height/2)/scale,width/scale,height/scale);ctx.restore();
}
function pad(){
 const p=[[741.5,1072],[758.5,1072],[762.8,1077],[762.8,1094],[741.5,1094]],pts=p.map(q=>project(q));
 poly(pts,'#343842','#8bb1b6',Math.max(1,zoom*.17));
 const x=storyPier.x,y=storyPier.y;
 const r=[[x-5.3,y-7.5],[x+5.3,y-7.5],[x+5.3,y+7.5],[x-5.3,y+7.5],[x-5.3,y-7.5]].map(q=>project(q));
 line(r,'#78e2e8',Math.max(1,zoom*.10),[zoom*.6,zoom*.4]);const q=project([x+7.6,y-9.4]);text('PORTO 07',q[0],q[1],'#aeeafb',Math.max(10,zoom*.75));
}
function parkingCraft(o){
 const q=project(o.xy);ctx.save();ctx.translate(...q);ctx.rotate(o.angle);
 const z=zoom,len=o.length,w=len*(parkedShipWidthRatio(o.variant)||.55);
 ctx.strokeStyle='#c6ad7077';ctx.lineWidth=Math.max(.6,z*.07);ctx.strokeRect(-len*z*.59,-w*z*.63,len*z*1.18,w*z*1.26);ctx.restore();
 if(!drawParkedShip(ctx,{x:q[0],y:q[1],angle:o.angle,length:len*zoom,variant:o.variant})){
  ctx.save();ctx.translate(...q);ctx.rotate(o.angle);poly([[-3.1*z,-.7*z],[-1.85*z,-1.2*z],[1.3*z,-1.12*z],[3.1*z,0],[1.3*z,1.12*z],[-1.85*z,1.2*z]],'#809aaa','#202631',1.5);ctx.restore();
 }
}
function pavementDetails(roads,b){ // restrained paving strokes at real scale; no giant tiled canvas/cache.
 if(zoom<3)return;ctx.save();for(const o of roads){
  if(!['pedestrian','footway','steps','living_street'].includes(o.t.highway)||o.t.tunnel==='yes'||o.t.bridge==='yes')continue;
  const w=Math.min(roadWidth(o),4);let carry=0;
  for(let i=1;i<o.p.length;i++){
   const a=o.p[i-1],bb=o.p[i],len=dist(a,bb);if(len<.001)continue;const dx=(bb[0]-a[0])/len,dy=(bb[1]-a[1])/len;
   let t=(1.15-carry)%1.15;for(;t<len;t+=1.15){const x=a[0]+dx*t,y=a[1]+dy*t;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;line([project([x-dy*w*.45,y+dx*w*.45]),project([x+dy*w*.45,y-dx*w*.45])],'#72707952',Math.max(.5,zoom*.055));}
   carry=(carry+len)%1.15;
  }
 }ctx.restore();}
export function renderMap(g,w,h,view,{actors=[],p=null,evy=null,ambient=true,showAttribution=true}={}){
 ctx=g;width=w;height=h;zoom=METRE*view.scale;ang=0;pitch=0;cx=(view.x+view.vx*.5)/METRE;cy=(view.y+view.vy*.5)/METRE;
 occlude=[p,evy].filter(Boolean).map(a=>project([a.x/METRE,a.y/METRE]));
 const margin=9,b=[cx-w/zoom*.5-margin,cy-h/zoom*.5-margin,cx+w/zoom*.5+margin,cy+h/zoom*.5+margin];
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();
 drawCoast();
 const areas=indexes.areas.query(b).sort((a,b)=>(b.box[2]-b.box[0])*(b.box[3]-b.box[1])-(a.box[2]-a.box[0])*(a.box[3]-a.box[1]));for(const a of areas)drawArea(a);
 for(const o of indexes.lines.query(b))drawLine(o);
 const roads=indexes.roads.query(b).filter(o=>o.t.tunnel!=='yes'&&o.t.layer!=='1'&&o.t.highway!=='construction').sort((a,b)=>roadWidth(a)-roadWidth(b));
 const normal=roads.filter(o=>!o.t.bridge||o.t.bridge==='no'),bridge=roads.filter(o=>o.t.bridge&&o.t.bridge!=='no');
 for(const stage of [0,1,2])for(const o of normal)drawRoad(o,stage);
 for(const stage of [0,1,2])for(const o of bridge)drawRoad(o,stage);
 pavementDetails(roads,b);paveLand();drawDockLights(b);
 for(const o of megaScreens)if(screenVisible(o,b))screenGlow(o);
 const ps=indexes.pois.query(b);for(const o of ps)if(o.kind==='crossing')poi(o);
 // Scenic fleet is a static environmental asset, never a usable vehicle.
 for(const o of data.fictional.dockShips)if(o.xy[0]+o.length>=b[0]&&o.xy[0]-o.length<=b[2]&&o.xy[1]+o.length>=b[1]&&o.xy[1]-o.length<=b[3])ship(o);
 if(Math.abs(cx-storyPier.x)<w/zoom*.5+25&&Math.abs(cy-storyPier.y)<h/zoom*.5+25)pad();
 const nearCore=dist([cx,cy],data.fictional.plaza.xy)<Math.hypot(w/zoom,h/zoom)*.5+25;
 if(nearCore)drawEnergyCore();
 const jobs=[];
 const buildingBounds=[cx-w/zoom*.5-25,cy-h/zoom*.5-25,cx+w/zoom*.5+25,cy+h/zoom*.5+25];
 for(const o of indexes.buildings.query(buildingBounds))jobs.push({depth:o.box[3]*METRE,draw:()=>drawBuilding(o)});
 for(const o of ps)if(['tree','street_lamp','bench','waste_basket','bus_stop','playground','spring'].includes(o.kind))jobs.push({depth:o.xy[1]*METRE,draw:()=>poi(o)});
 for(const o of podIndex.query(b))jobs.push({depth:o.xy[1]*METRE,draw:()=>parkingCraft(o)});
 for(const o of megaScreens)if(screenVisible(o,b))jobs.push({depth:o.p[1]*METRE,draw:()=>drawMegaScreen(o)});
 jobs.push(...actors);
 jobs.sort((a,b)=>a.depth-b.depth);for(const item of jobs)item.draw();
 for(const o of ps)if(!['crossing','tree','street_lamp','bench','waste_basket','bus_stop','playground','spring'].includes(o.kind))poi(o);
 g.restore();
 if(showAttribution){g.save();g.font='8px monospace';g.textAlign='right';g.textBaseline='bottom';g.fillStyle='#1a1825c0';g.fillRect(w-140,h-13,137,12);g.fillStyle='#c2adc7';g.fillText('© OSM · ODbL · Lùdubo',w-5,h-3);g.restore();}
}
