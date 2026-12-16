import {paintLuduboStrike} from './ludubo-strikes-r102.mjs';
import {paintLuduboStreetFx} from './ludubo-street-action-r102.mjs';
import {paintDemo6FloorRing} from './demo6-floor-ring.mjs';
import {HATCH_SHIP} from './night-hatch.mjs?v=r80';
import {DEMO6_ACTOR_SCALE as crewScale} from './demo6-actor-scale.mjs';
import {makeZenithAtlas,drawZenithResident} from './zenith-sprites-r96.mjs';
import {drawLuduboNpc} from './npc-overhead-r95.mjs?v=r95';
import {selectIgnazioOverhead} from './ignazio-topdown.mjs?v=r96';
import {makeLeadOverheadAtlas} from './lead-overhead-r95.mjs';
export const places={port:{x:144,y:406},shop:{x:526,y:356}};
const W=940,H=720;
const PORT={x:104,y:465,left:9,top:364,w:198,h:217};
// Compare the authored ship in units of the same crewmember's full cell,
// not screen pixels across the near hangar and the overhead view. The
// three-quarter and vertical cels have different transparent margins.
const HARBOR_CREW_PX_PER_UNIT=43, IGNACIO_MAP_CELL=44;
const HARBOR_HULL_W=184, TOP_HULL_W=169;
export const berthedShipSize=HATCH_SHIP.w*(IGNACIO_MAP_CELL/(crewScale.ignazio.height*HARBOR_CREW_PX_PER_UNIT))*(HARBOR_HULL_W/TOP_HULL_W);
export function luduboDockPose(age){
 const k=age===null?1:ease(age/2.36);
 return {x:PORT.x+(1-k)*63,y:PORT.y-(1-k)*156,size:berthedShipSize*(1+.87*(1-k)),settled:k===1,k};
}
const zones=[
 [13,157,914,40],[15,337,910,37],[24,516,900,44],[18,638,903,49],
 [123,15,45,676],[239,15,40,668],[602,18,55,674],[840,18,39,670],
 [62,374,130,110],[456,333,125,61],[675,420,150,84],[289,574,268,58],
 [416,126,17,214],[576,126,24,214],[804,145,22,187]
];
// Footprints end at the visible front step; heights and decorative roofs do
// not change the collision rectangle. Adjacent parcels share terrace edges.
const cityBuildings=[
 [-10,47,63,102,105,'residenza',1],[54,41,61,110,117,'residenza',0],
 [170,26,65,123,128,'residenza',2],[283,37,66,110,105,'residenza',1],[350,29,65,118,123,'residenza',3],
 [434,36,68,114,128,'residenza',2],[503,28,69,122,120,'residenza',0],
 [659,37,66,112,106,'residenza',3],[726,30,73,118,124,'residenza',1],[882,29,60,118,116,'residenza',5],
 [-10,226,64,102,104,'portico',1],[55,214,61,115,126,'residenza',0],
 [174,222,63,106,119,'residenza',3],[284,226,47,103,103,'legatoria',5],[332,216,51,113,126,'residenza',2],[384,230,31,99,97,'fucina',1],
 [434,223,45,107,105,'reliquie',0],[480,214,92,116,129,'shop',4],
 [660,226,67,103,126,'residenza',3],[728,218,49,111,113,'carta',5],[778,225,23,104,96,'residenza',1],
 [881,223,64,104,108,'residenza',2],
 [211,411,27,99,103,'residenza',3],[283,391,69,117,127,'residenza',2],[353,401,69,107,111,'residenza',0],
 [432,413,67,96,123,'residenza',5],[500,409,71,100,105,'legatoria',1],
 [661,394,67,24,101,'residenza',2],[729,389,80,30,113,'residenza',0],[882,414,59,94,115,'portico',3],
 [-9,580,61,49,112,'residenza',0],[53,581,67,48,105,'residenza',1],[174,578,61,51,112,'residenza',5],
 [290,610,68,19,88,'residenza',2],[359,609,57,20,104,'residenza',1],[659,571,65,57,106,'residenza',3],[725,575,78,53,118,'residenza',0]
];
const scooters=[[199,382,0],[218,390,1],[336,377,1],[357,377,0],[555,379,1],[572,383,0],[719,477,0],[766,471,1],[558,542,1],[773,189,0]];
const props=[[203,359,'gate'],[214,452,'lamp'],[196,438,'bench'],[308,339,'grate'],[374,371,'bench'],[408,340,'lamp'],[574,367,'kiosk'],[575,330,'lamp'],[645,365,'gate'],[720,454,'kiosk'],[739,462,'bench'],[795,479,'lamp'],[676,540,'grate'],[530,543,'gate'],[326,544,'bench'],[539,602,'lamp'],[97,547,'lamp'],[776,179,'gate'],[544,170,'kiosk'],[317,171,'lamp'],[799,658,'lamp'],[457,653,'bench'],[107,471,'lamp'],[23,365,'grate']];
const npcs=[
 [173,348,'pilot',45,1],[212,374,'drone',29,0],[322,365,'visitor',59,1],[446,346,'pilot',34,0],[499,367,'drone',38,0],[693,354,'visitor',65,1],[757,455,'pilot',39,1],[780,482,'drone',28,0],[571,546,'pilot',46,1],[355,553,'visitor',70,1],[312,183,'drone',53,1],[523,181,'visitor',50,1],[764,653,'pilot',50,1],[164,636,'drone',28,1],[794,189,'pilot',36,1]
];
export function cityPassersAt(t){
 return npcs.map(([x0,y,kind,span,walk],id)=>{
  const phase=t*.17+id*1.3,dx=Math.sign(Math.cos(phase)),x=x0+(walk?Math.sin(phase)*span*.5:0);
  return {id,x,y,kind,dx,walk};
 });
}
const contains=(x,y,[l,t,w,h],pad=0)=>x>=l-pad&&x<=l+w+pad&&y>=t-pad&&y<=t+h+pad;
export function onShipHull(x,y){
 const dx=Math.abs(x-PORT.x),dy=y-PORT.y;
 return (dx<22&&dy>-84&&dy<88)||(dy>-22&&dy<35&&dx<75-Math.abs(dy-5)*.8);
}
export const allowed=(x,y)=>!onShipHull(x,y)&&x>10&&x<W-10&&y>10&&y<H-10&&zones.some(b=>contains(x,y,b))&&!cityBuildings.some(b=>contains(x,y,b,5))&&!props.some(([a,b,k])=>k!=='grate'&&k!=='gate'&&Math.abs(x-a)<(k==='bench'?16:7)&&Math.abs(y-b)<(k==='bench'?6:7));
const palettes=[
 ['#333747','#5b6277','#171a2f','#40516a','#82fff5'],
 ['#3b2b50','#765580','#21172f','#593d68','#ff7bde'],
 ['#293950','#55718a','#172337','#3c5a71','#83bfff'],
 ['#514151','#927383','#2f202f','#6a4c65','#ffdb95']
];
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const box=(g,c,x,y,w,h,wc)=>{fill(g,c,x,y,w,h);g.strokeStyle=wc;g.strokeRect(x+.5,y+.5,w-1,h-1)};
const path=(g,c,p,l=1,closed=false)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(closed){g.closePath();g.fillStyle=c;g.fill();}else{g.strokeStyle=c;g.lineWidth=l;g.stroke();}};
const poly=(g,c,p)=>path(g,c,p,1,true);
const circ=(g,c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill();};
const text=(g,s,x,y,c='#e1ecfd',sz=9,align='left')=>{g.fillStyle=c;g.font=`bold ${sz}px monospace`;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y);};
const rand=n=>((Math.sin(n*173.37+3)*13591.21)%1+1)%1;
function glow(g,x,y,r,c){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');fill(g,a,x-r,y-r,r*2,r*2);}
const getArt=stem=>typeof Image==='function'?Array.from({length:6},(_,i)=>{const a=new Image();a.src=new URL('./'+stem+i+'.webp',import.meta.url);return a;}):[];
const frontArt=getArt('ludubo-house-r97-'),roofArt=getArt('ludubo-roof-r98-');
// The Ignazio street camera is vertical perspective (Babylon, height 32).
// Reproject the same rules onto Lùdubo's 2D atlas: a roof is a horizontal
// plate, enlarged about the optical center. Visible walls vary with the
// camera and their bottom corners always stay on the collision footprint.
export function houseProjection(a,v){
 const [x,y,w,d,h]=a,cx=v.x+v.vx/2,cy=v.y+v.vy/2;
 const factor=1/(1-clamp(.197+(h-96)*.0031,.18,.311));
 const base=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]];
 const roof=base.map(([a,b])=>[cx+(a-cx)*factor,cy+(b-cy)*factor]);
 return {base,roof,cx,cy,factor};
}
const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function wallBands(g,lb,rb,lr,rr,colors){
 const [wall,dark,neon]=colors;
 poly(g,dark,[lb,rb,rr,lr]);
 for(let k=0;k<4;k++){
  const t=(k+.16)/4,u=(k+.63)/4,L=blend(lb,lr,t),R=blend(rb,rr,t),L2=blend(lb,lr,u),R2=blend(rb,rr,u);
  poly(g,k%2?dark:wall,[L,R,R2,L2]);
  const slots=Math.max(2,Math.floor(Math.hypot(rb[0]-lb[0],rb[1]-lb[1])/15));
  for(let n=0;n<slots;n++){
   const j=(n+.22)/slots,z=(n+.50)/slots;
   const shade=(n+k)%3===0?neon:'#c38b718b';
   poly(g,shade,[blend(L,R,j),blend(L,R,z),blend(L2,R2,z),blend(L2,R2,j)]);
  }
 }
 path(g,'#0e1020', [lb,lr,rr,rb],1.7);
}
function facade(g,img,lb,rb,lr,rr,fallback){
 if(!img?.naturalWidth){wallBands(g,lb,rb,lr,rr,fallback);return;}
 poly(g,fallback[1],[lb,rb,rr,lr]);
 const sy=img.naturalHeight*.34, sh=img.naturalHeight-sy;
 const sw=img.naturalWidth*.89,N=10;
 // Coplanar rows of the illustrated facade; their sloped side edges follow
 // the slightly diverging footprint/roof widths, not a pre-tilted sprite.
 const up=lr[1], down=lb[1];
 if(down-up<1)return;
 for(let i=0;i<N;i++){
  const t=i/N,u=(i+1)/N,L=blend(lr,lb,t),R=blend(rr,rb,t),ll=blend(lr,lb,(t+u)*.5),rrr=blend(rr,rb,(t+u)*.5);
  g.drawImage(img,0,sy+sh*t,sw,sh/N,ll[0],L[1],rrr[0]-ll[0],(down-up)/N+.48);
 }
 path(g,'#0e1020',[lb,lr,rr,rb],1.25);
}
function roofSurface(g,img,corners,style,id){
 const [TL,TR,BR,BL]=corners,x=TL[0],y=TL[1],w=TR[0]-x,h=BL[1]-y;
 const [tile,edge,shadow,,neon]=style;
 poly(g,'#0d0e1c',[[x-1.6,y-1.6],[x+w+1.6,y-1.6],[x+w+1.6,y+h+1.6],[x-1.6,y+h+1.6]]);
 fill(g,tile,x,y,w,h);
 if(img?.naturalWidth){
  g.imageSmoothingEnabled=true;g.drawImage(img,x+1,y+1,w-2,h-2);
 }else{
  const seams=Math.max(3,Math.floor(w/9));
  for(let j=0;j<=seams;j++){const u=x+(j+.1)*w/seams;path(g,j%2?edge:shadow,[[u,y+2],[u,y+h-2]],1);}
  circ(g,edge,x+w*.52,y+h*.49,w*.33,h*.24);
 }
 path(g,edge,[TL,TR,BR,BL,TL],1.15);
 path(g,neon,[[x+2,y+h-.2],[x+w-2,y+h-.2]],.7);
}
function illustratedBuilding(g,a,p,evy,v){
 const [x,y,w,d,h,kind,id]=a,foot=y+d,z=houseProjection(a,v);
 const {base,roof,cx,cy}=z,[A,B,C,D]=base,[RA,RB,RC,RD]=roof;
 const styles=palettes[id%palettes.length],tone=[styles[3],styles[2],styles[4]];
 const overlays=actor=>actor&&actor.x>RA[0]+3&&actor.x<RB[0]-3&&actor.y>RA[1]+3&&actor.y<RD[1]-3&&!contains(actor.x,actor.y,a,2);
 g.save();
 poly(g,'#0b0a1a78',[[x,foot],[x+w,foot],[x+w+12,foot+10],[x+10,foot+10]]);
 if(overlays(p)||overlays(evy))g.globalAlpha=.48;
 if(cx>x+w+.6)wallBands(g,B,C,RB,RC,tone);
 else if(cx<x-.6)wallBands(g,A,D,RA,RD,tone);
 if(cy>foot+.6)facade(g,frontArt[id],D,C,RD,RC,tone);
 else if(cy<y-.6)wallBands(g,A,B,RA,RB,tone);
 roofSurface(g,roofArt[id],roof,styles,id);
 g.restore();
 if(kind!=='residenza'){
  const pos=kind==='shop'?526:x+w/2,name={shop:'L’ESPERTO',legatoria:'LEGATORIA',fucina:'FUCINA',reliquie:'RELIQUIE',carta:'CARTA',portico:'PORTICO'}[kind],pw=Math.min(w-6,kind==='shop'?63:47);
  const c=kind==='shop'?'#ffcd91':id%2?'#f994d3':'#8de4e4';
  if(kind==='shop'){
   glow(g,526,foot+9,37,'#ffb57550');
   poly(g,'#ffd7a22f',[[517,foot],[535,foot],[546,foot+22],[506,foot+22]]);
   path(g,'#efc48584',[[519,foot+3],[533,foot+3]],1);
  }
  if(name&&pw>20){box(g,'#201529ed',pos-pw/2,foot+2,pw,9,'#514358');text(g,name,pos,foot+7,c,kind==='shop'?7:6,'center');}
 }
}
function building(g,[x,y,w,d,h,kind,id]){
 const [,edge,,wall,neon]=palettes[id], foot=y+d, eave=foot-h, e=x+w, mid=x+w/2;
 const roofGothic=kind!=='shop', ridge=eave-(kind==='spire'?31:21), slant=9;
 poly(g,'#0b0917a0',[[x,foot],[e,foot],[e+30,foot+12],[x+10,foot+17]]);
 poly(g,'#161422',[[e,eave],[e+slant,eave-11],[e+slant,foot-10],[e,foot]]);
 poly(g,wall,[[x,foot],[x,eave],[mid,roofGothic?ridge:eave],[e,eave],[e,foot]]);
 path(g,'#100d1c',[[x,foot],[x,eave],[mid,roofGothic?ridge:eave],[e,eave],[e,foot]],2.6);
 if(roofGothic){
  poly(g,'#343048',[[x,eave],[mid,ridge],[mid+slant,ridge-16],[x+slant,eave-15]]);
  poly(g,'#1c1c2c',[[mid,ridge],[mid+slant,ridge-16],[e+slant,eave-14],[e,eave]]);
  for(let i=1;i<=5;i++){const u=i/6;path(g,i%2?edge:'#0f1120',[[x+(mid-x)*u,eave+(ridge-eave)*u],[x+(mid-x)*u+slant,eave+(ridge-eave)*u-15]],.8);}
  path(g,neon,[[mid+slant,ridge-16],[e+slant,eave-14]],.65);
  if(kind==='spire'){path(g,'#1a1424',[[mid+slant,ridge-15],[mid+slant,ridge-33],[mid+slant+5,ridge-37]],2.6);circ(g,neon,mid+slant+5,ridge-37,1.3,1.3);}
 }else{
  poly(g,'#343044',[[x,eave],[x+9,eave-22],[e+9,eave-22],[e,eave]]);
  path(g,neon,[[x+9,eave-22],[e+9,eave-22],[e,eave]],1);
 }
 for(let r=0,yy=eave+8;yy<foot-6;yy+=6,r++){
  const n=rand(x+yy*13);path(g,'#14122270',[[x+2,yy],[x+w*.48,yy+n-1],[e-2,yy+.5]],.7);
  for(let k=x+5+Math.round(n*6);k<e-3;k+=12)fill(g,'#19152a70',k,yy,1,3);
 }
 for(let xx=x+10;xx<e-7;xx+=Math.max(14,kind==='shop'?23:17)){
  for(let yy=eave+12;yy<foot-20;yy+=17){
   const lit=rand(xx+yy*3)>.56;
   poly(g,'#11101f',[[xx-4,yy+7],[xx-4,yy],[xx,yy-5],[xx+4,yy],[xx+4,yy+7]]);
   poly(g,lit?neon:'#272a45',[[xx-2.7,yy+6],[xx-2.7,yy+.5],[xx,yy-3.7],[xx+2.7,yy+.5],[xx+2.7,yy+6]]);
   path(g,'#111323',[[xx,yy-2],[xx,yy+6],[xx,yy+2],[xx+3,yy+2]],.7);
   fill(g,edge,xx-4,yy+7.5,8,1);
  }
 }
 for(const bx of [x+3,e-4]){
  path(g,'#181523',[[bx,eave+3],[bx,foot-6],[bx+2,foot-2]],2.5);
  path(g,edge,[[bx-1,eave+3],[bx-1,foot-6]],.75);
 }
 if(w>66||kind==='shop'){
  path(g,'#151326',[[x+4,foot-19],[e-4,foot-19]],3.5);
  for(let k=x+7;k<e-5;k+=6)path(g,edge,[[k,foot-19],[k+1,foot-13]],.8);
 }
 const n={exchange:'CAMBIO',gallery:'GALLERIA',archives:'ARCHIVIO',atelier:'ATELIER',shop:'BOTTEGA',relay:'RELÈ',spire:'TORRE'}[kind], bw=Math.min(w-8,n.length*5+10);
 box(g,'#151224',mid-bw/2,foot-20,bw,10,edge);text(g,n,mid,foot-15,neon,w<43?5:7,'center');
 poly(g,'#130f21',[[mid-7,foot],[mid-7,foot-6],[mid,foot-10],[mid+7,foot-6],[mid+7,foot]]);
 path(g,neon,[[mid-7,foot-1],[mid-7,foot-6],[mid,foot-10],[mid+7,foot-6],[mid+7,foot-1]],.9);
 if(kind==='shop'){
  poly(g,'#ffd3ab46',[[mid-7,foot],[mid+7,foot],[mid+17,foot+21],[mid-16,foot+21]]);
  path(g,'#f1bc8a',[[x+3,foot-25],[e-3,foot-25]],1.6);
 }
}
function scooter(g,x,y,id,t){
 const c=id?'#ff8bdf':'#8af5ed', lift=Math.sin(t*2.35+x)*.65;
 circ(g,'#130e2299',x,y+3,11,3);g.save();g.translate(x,y+lift);if(id)g.scale(-1,1);
 poly(g,'#100e1c',[[-11,1],[-10,-3],[-5,-6],[2,-5],[6,-8],[9,-7],[9,-4],[12,-1],[9,2],[-8,2]]);
 poly(g,'#625372',[[-9,-1],[-4,-4],[2,-3],[6,-6],[8,-5],[7,-2],[10,0],[4,1],[-6,1]]);
 path(g,c,[[-10,-.5],[-5,1.4],[5,1.4],[8,.3]],1.2);
 path(g,'#c7c4da',[[6,-5],[8,-10],[11,-10]],1.2);fill(g,'#27213c',-4,-4,6,2);g.restore();
}
function prop(g,[x,y,k],t){
 const c='#82fff5';
 if(k==='grate'){box(g,'#18182a',x-11,y-6,22,12,'#515273');for(let i=-8;i<10;i+=3)fill(g,'#555c72',x+i,y-4,1,8);return;}
 if(k==='bench'){circ(g,'#1513269b',x,y+3,18,5);box(g,'#473b55',x-13,y-8,26,10,'#282337');fill(g,'#907194',x-12,y-8,23,2);fill(g,'#201929',x-10,y+2,2,3);fill(g,'#201929',x+9,y+2,2,3);return;}
 if(k==='gate'){box(g,'#3b435f',x-22,y-9,44,14,'#15172b');for(let j=0;j<7;j++)fill(g,j%2?'#a6f0dc':'#364059',x-19+j*6,y-5,3,7);return;}
 if(k==='lamp'){circ(g,'#1916299b',x,y,9,4);glow(g,x,y-17,21,'#8fe9fc55');path(g,'#474e77',[[x,y+2],[x,y-17],[x+6,y-22]],3);path(g,'#b7fff2',[[x,y-17],[x+6,y-22]],1.25);return;}
 circ(g,'#181429a0',x,y+4,12,4);box(g,'#404a67',x-7,y-14,13,16,'#11192f');box(g,'#174057',x-5,y-13,9,7,'#171b2c');fill(g,c,x-4,y-12,7,2);fill(g,'#f57acc',x-3,y-9,4,1);
 glow(g,x,y-17,21,'#6bf8ff43'); if(Math.sin(t*5+x)>.05)fill(g,'#d7fff1',x-4,y-4,2,1);
}
const leadAtlases=new Map();
function oval(g,x,y,a,b,c){circ(g,c,x,y,a,b);}
function person(g,kind,x,y,t,f,moving,dx=0,dy=-1){
 if(kind==='pilot'||kind==='visitor'||kind==='drone'){if(!drawZenithResident(g,kind,x,y,t,f,moving,dx,dy))drawLuduboNpc(g,kind,x,y,t,f,moving,dx,dy);return;}
 oval(g,x,y+2,kind==='evy'?12:10,3,'#151225a8');
 if((kind==='ignazio'||kind==='evy')&&typeof document!=='undefined'){
  if(!leadAtlases.has(kind))leadAtlases.set(kind,makeZenithAtlas(kind)??makeLeadOverheadAtlas(kind));
  const atlas=leadAtlases.get(kind);
  const a=selectIgnazioOverhead({x:dx,z:-dy},t*2.7,moving);g.imageSmoothingEnabled=false;
  g.drawImage(atlas,a.frame*a.tile,a.dir*a.tile,a.tile,a.tile,x-(kind==='evy'?25:22),y-(kind==='evy'?32:28),kind==='evy'?50:44,kind==='evy'?50:44);return;
 }
}

export function camera(p,w,h){
 const scale=Math.max(.56,Math.min(1.48,w/360, h/260));
 const vx=w/scale,vy=h/scale;
 return {scale,vx,vy,x:clamp(p.x-vx*.5,0,Math.max(0,W-vx)),y:clamp(p.y-vy*.60,0,Math.max(0,H-vy))};
}
let paved=null;
function floor(g,v){
 if(typeof document==='undefined'){paintPaving(g,v);return;}
 if(!paved){const c=document.createElement('canvas');c.width=W;c.height=H;
  paintPaving(c.getContext('2d'),{x:0,y:0,vx:W,vy:H});paved=c;}
 g.drawImage(paved,0,0);
}
function paintPaving(g,v){
 fill(g,'#1d1929',v.x,v.y,v.vx,v.vy);
 // Cross-laid uneven pavé: each row staggers and every stone's corners are inked separately.
 for(let gy=Math.floor(v.y/8)*8-8;gy<v.y+v.vy+8;gy+=8){
  const shift=Math.round(rand(gy+17)*10);
  for(let gx=Math.floor(v.x/13)*13-26+shift;gx<v.x+v.vx+14;gx+=13){
   const n=rand(gx*29+gy*13), m=rand(gx+gy*7), x=gx+n*2,y=gy+m*1.6,w=10.4+(n-.5)*3;
   const street=zones.some(b=>contains(x+5,y+3,b));
   const ramp=street?['#353047','#393347','#443b50','#302d43','#3c3650']:['#252239','#2a253b','#30283f','#242237','#2c2841'];
   const q=[[x+1,y+.3],[x+w-1,y],[x+w+.15,y+1.5],[x+w-.5,y+5.1],[x+1.2,y+5.9],[x-.4,y+4.4]];
   poly(g,ramp[Math.floor(n*5)],q);
   if(m>.42)path(g,street?'#61516b83':'#4c405881',[q[5],q[0],q[1]],.72);
   if(n>.94&&street)path(g,y%3?'#df6eaa7a':'#76b9cf7a',[[x+2,y+3],[x+5,y+2.5]],.7);
  }
 }
 for(const [x,y,w] of [[292,355,105],[420,354,73],[686,355,135],[307,538,180],[681,540,125],[310,664,214],[315,176,112],[590,176,140]])for(let k=0;k<w;k+=14)fill(g,'#95858c85',x+k,y,6,1);
 const {left,top,w,h}=PORT;
 fill(g,'#232a44',left,top,w,h);
 box(g,'#343a51',left+3,top+3,w-6,h-6,'#607990');
 box(g,'#2c3750',left+9,top+9,w-18,h-18,'#459cb4');
 for(const sx of [left+6,left+w-9]){
  fill(g,'#141e34',sx,top+8,3,h-16);
  for(let i=0;i<9;i++)fill(g,i%2?'#67cdda':'#ad76b7',sx,top+15+i*21,2,6);
 }
 for(let i=0;i<10;i++){fill(g,'#4a2d61',left+8+i*18,top+h-9,11,4);fill(g,'#cc8dd4',left+9+i*18,top+h-8,8,1);}
 box(g,'#243047',121,top+5,73,25,'#4c869a');
 text(g,'PORTO 07',158,top+17,'#a5e9f4',8,'center');

}
const ageShadow=k=>'rgba(10,9,25,'+(.15+.40*k)+')';
export function paintLudubo(g,w,h,{p,evy,t,heading,landing=null,backward=false,line=2,vessel,dialogues,street=null}){
 const v=camera(p,w,h);
 g.save();g.beginPath();g.rect(0,0,w,h);g.clip();g.scale(v.scale,v.scale);g.translate(-v.x,-v.y);
 floor(g,v);
 const local=(x,y,margin=30)=>x>v.x-margin&&x<v.x+v.vx+margin&&y>v.y-margin&&y<v.y+v.vy+margin;
 for(const [x,y,id] of [[178,355,0],[525,354,1],[715,457,1],[400,538,0],[775,177,1],[133,418,0]])if(local(x,y,95))glow(g,x,y,66,id?'#f75ccd50':'#41badf49');
 // Readable paving markers remain a small part of the street, not a lane barrier.
 if(landing===null){
  for(const [x,y,theta] of [[144,371,-Math.PI/2],[237,354,0],[416,354,0]]){
   if(!local(x,y,18))continue;g.save();g.translate(x,y);g.rotate(theta+(backward?Math.PI:0));
   path(g,'#916743a0',[[-3,-4],[2,0],[-3,4]],2.6);
   path(g,'#e3b787bd',[[-3,-4],[2,0],[-3,4]],.9);g.restore();
  }
 }
 const jobs=[];
 for(const a of cityBuildings)if(local(a[0]+a[2]/2,a[1]+a[3],170))jobs.push([a[1]+a[3],()=>illustratedBuilding(g,a,p,evy,v)]);
 for(const [x,y,i] of scooters)if(local(x,y,25))jobs.push([y,()=>scooter(g,x,y,i,t)]);
 for(const a of props)if(local(a[0],a[1],40))jobs.push([a[1],()=>prop(g,a,t)]);
 for(const {id,x,y,kind,dx,walk,mode,flinchUntil} of street?.passers??cityPassersAt(t)){
  if(local(x,y))jobs.push([y,()=>{
   g.save();
   if(flinchUntil>t)g.globalAlpha=.72+.27*Math.abs(Math.sin(t*56));
   if(mode==='stumble'){g.translate(x,y);g.rotate(dx*.35);g.translate(-x,-y);}
   person(g,kind,x,y,t+id,dx,!!walk,dx,.1);g.restore();
  }]);
 }
 const q=backward?places.port:places.shop;
 if(landing===null&&local(q.x,q.y)){
  const nearby=Math.hypot(p.x-q.x,p.y-q.y)<(backward?24:32);
  jobs.push([q.y-.1,()=>{paintDemo6FloorRing(g,{...q,rx:backward?18:25,ry:backward?13:18,t,active:nearby});if(nearby)text(g,'A',q.x,q.y-23,'#fff1ae',10,'center');}]);
 }
 const berth=luduboDockPose(landing);
 if(local(PORT.x,PORT.y,berthedShipSize/2+15)){
  const bw=berth.size,shadow=ageShadow(berth.k);
  jobs.push([PORT.y-1,()=>{oval(g,PORT.x,PORT.y+13,berthedShipSize*.33,berthedShipSize*.22,shadow);if(landing!==null&&berth.k>.89)glow(g,PORT.x,PORT.y+47,35,'#79f9f066');}]);
  jobs.push([berth.settled?PORT.y:900,()=>vessel(g,berth.x,berth.y,bw,1,true)]);
 }
 if(landing===null){
  const drawLead=(kind,a,dx,dy,attack)=>{
   if(attack){
    if(paintLuduboStrike(g,{kind,x:a.x,y:a.y,dx:attack.dx,dy:attack.dy,move:attack.kind==='trip'?'kick':attack.kind,progress:attack.progress}))return;
   }
   person(g,kind,a.x,a.y,t+(kind==='evy'?.25:0),dx<0?-1:1,a.moving,dx,dy);
  };
  jobs.push([p.y,()=>drawLead('ignazio',p,heading.x,heading.y,street?.move)]);
  jobs.push([evy.y,()=>drawLead('evy',evy,evy.dx,evy.dy,street?.assist)]);
 }

 jobs.sort((a,b)=>a[0]-b[0]);for(const [,draw] of jobs)draw();
 if(street)paintLuduboStreetFx(g,street.fx);
 g.restore();
 g.save(); const banner=backward?'PORTO  ·  RIENTRO':'QUARTIERE DEL COLLEZIONISMO';
 fill(g,'#101122d9',8,8,Math.min(w-16,231),32);fill(g,'#ff7bde',8,8,2,32);
 text(g,'LÙDUBO',15,17,'#ffe0f4',10);text(g,banner,15,32,'#c7c8e2',8);
 const advice=landing!==null?'Attracco · Porto 07':backward?'Torna alla nave.':'Bottega dell’Esperto · segui le luci ambrate verso est.';
 if(backward&&line<2){g.restore();return;}
 const max=w-30;g.font='bold 10px monospace';const rows=[''];for(const word of advice.split(' ')){const i=rows.length-1,add=rows[i]?rows[i]+' '+word:word;if(g.measureText(add).width>max-14&&rows[i])rows.push(word);else rows[i]=add;}
 const hh=rows.length*12+10;fill(g,'#121323e3',9,h-hh-5,w-18,hh);fill(g,'#dc89d5',9,h-hh-5,2,hh);
 rows.forEach((s,i)=>text(g,s,16,h-hh+6+i*12,'#eeedf8',10));g.restore();
}
