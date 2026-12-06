/** Ignazio's overhead atlas. Original art from his approved flannel/denim
 * palette: one idle pose and eight advancing stride poses for each heading. */
const TILE=72,WALK=8,HALF=TILE/2;
const canvas=()=>Object.assign(document.createElement('canvas'),{width:TILE,height:TILE});
const poly=(c,p,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.closePath();c.fill()};
const fill=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
function line(c,p,color,width=1){c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...p[0]);for(const q of p.slice(1))c.lineTo(...q);c.stroke();}
function silhouette(c,p){poly(c,p,'#171315');line(c,[...p,p[0]],'#171315',2.30);}
function denim(c,x,footY,sign){
 const hipY=41,knee=hipY+(footY-hipY)*.56,off=sign*(footY<36?2.45:.8),fx=x+off;
 line(c,[[x,hipY],[x+off*.65,knee],[fx,footY]],'#14161a',8.4);
 line(c,[[x,hipY],[x+off*.65,knee],[fx,footY]],'#48504c',5.9);
 line(c,[[x-sign*1.6,hipY+1],[x+off*.65-sign*1.4,knee],[fx-sign*1.4,footY]],'#697069',1.45);
 line(c,[[x+off*.52+sign*1.0,knee-2],[x+off*.65+sign*1.3,knee+.4]],'#303937',1.35);
 // Cream welt and toe of the same low sneakers seen in the side sprite.
 const shoe=[[fx-3.8,footY+2.7],[fx-4.4,footY-.5],[fx-3.7,footY-5.0],[fx-1.6,footY-7],[fx+2.3,footY-7],[fx+4.0,footY-4.8],[fx+3.9,footY+2.0]];
 silhouette(c,shoe);
 poly(c,[[fx-3.0,footY+1.9],[fx-3.4,footY-4.1],[fx-1.6,footY-6.3],[fx+2.1,footY-6.3],[fx+3.1,footY-4.6],[fx+3.1,footY+1.4]],'#dbcaac');
 poly(c,[[fx-2.6,footY+1.1],[fx-2.7,footY-2.8],[fx-1.8,footY-4.2],[fx+1.9,footY-4.2],[fx+2.5,footY-2.8],[fx+2.6,footY+1.1]],'#4b403a');
 line(c,[[fx-1.9,footY-5.3],[fx+2.0,footY-5.3]],'#dbcaac',1.45);
 line(c,[[fx-1.4,footY-3.2],[fx+1.2,footY-2.0]],'#d6c6a9',1);
}
function plaid(c,shape,shadow=.0){
 c.save();c.beginPath();c.moveTo(...shape[0]);for(const p of shape.slice(1))c.lineTo(...p);c.closePath();c.clip();
 fill(c,9,16,54,49,'#6d6354');
 for(let i=12;i<65;i+=6){fill(c,i,16,2,49,'#3b342f');fill(c,i+2,16,1,49,'#c7af86');}
 for(let i=24;i<65;i+=6){fill(c,9,i,54,2,'rgba(39,34,32,.65)');fill(c,9,i+2,54,1,'rgba(231,210,165,.72)');}
 for(let y=26;y<63;y+=6)for(let x=14;x<65;x+=6)fill(c,x,y,1,1,'#e1c89d');
 if(shadow)fill(c,8,16,56,49,'rgba(39,28,30,'+shadow+')');
 c.restore();
}
function arm(c,side,armY){
 const x=36+side*15;
 const fore=[[x-side*2,36],[x+side*3,37],[x+side*4,armY-2],[x+side*3,armY+3],[x-side*.4,armY+4],[x-side*2.7,armY+1]];
 silhouette(c,fore);
 poly(c,[[x-side*1.6,37],[x+side*2.2,38],[x+side*3,armY-2],[x+side*2.4,armY+2.4],[x-side*.45,armY+3.1],[x-side*1.8,armY+.4]],'#b77c58');
 line(c,[[x-side,39],[x-side*.8,armY-.5],[x+side*.4,armY+2]],'#e5a377',1.4);
 const sleeve=[[x-side*4,29],[x+side*2,30],[x+side*4,34],[x+side*3.1,40],[x-side*2.3,40]];
 silhouette(c,sleeve);plaid(c,sleeve,.11);
 line(c,[[x-side*2.5,39.7],[x+side*2.5,39.7]],'#a58c70',1.1);
}
function pose(c,frame){
 const stride=frame<0?0:Math.sin((frame+.42)*Math.PI*2/WALK);
 const foot=(t)=>44+(t>0?-29*t:-19*t);
 const l=frame<0?48:foot(stride),r=frame<0?48:foot(-stride);
 const leftArm=45+stride*6,rightArm=45-stride*6;
 // The feet pass under the torso and can project beyond it at either end.
 if(l<r){denim(c,42,r,1);denim(c,30,l,-1);}
 else{denim(c,30,l,-1);denim(c,42,r,1);}
 arm(c,-1,leftArm);arm(c,1,rightArm);
 torso(c);
 crown(c,frame>=0?Math.abs(stride)*.35:0);
}
function torso(c){
 const torso=[[24,28],[29,25],[43,25],[48,28],[52,34],[48,42],[44,46],[27,46],[23,42],[20,35]];
 silhouette(c,torso);plaid(c,torso);
 poly(c,[[31,27],[42,27],[40,36],[36,42],[32,36]],'#2f2927');
 line(c,[[24,32],[26,29],[31,27]],'#c5a77d',1.2);
 line(c,[[42,28],[47,30],[49,34]],'#97836a',1.0);
 line(c,[[26,44],[31,45],[40,45],[46,44]],'#342b28',1.3);
 line(c,[[32,40],[32,43],[34,44]],'#c1a684',.9);
 line(c,[[40,40],[40,43],[38,44]],'#b09979',.9);
}
 // The overhead camera sees the crown, not a tilted front-facing portrait.
 // Anchor the crown over the shoulders and keep the mid-stride bob subtle.
function crown(c,lift=0){
 c.save();c.translate(0,-lift);
 poly(c,[[26,27],[24.8,28.5],[24.9,31],[26.8,32],[28,29.4]],'#a76c51');
 poly(c,[[45,27],[46.9,28.5],[47,30.5],[45.3,31.8],[44,29.4]],'#95614d');
 const crown=[[27,25],[27.5,23],[30,22.7],[31.8,21],[34,21.5],[36.3,20.4],[38.6,21.7],[41,21.6],[42.4,23.2],[44.5,24],[45.3,26.4],[46,28.4],[45,30.3],[44.6,33],[42.6,34.9],[40,36],[37.6,36.1],[35,36.8],[32.5,35.6],[30.4,35],[28.7,33.6],[28,31.8],[26.2,29.9],[27,27.7]];
 silhouette(c,crown);poly(c,crown,'#161318');
 for(const [x,y,w] of [[29,26,2],[31,24,3],[34.6,23,2.4],[38,24,2],[41,25,2],[42,28,2],[32,29,2],[36,27,2],[37,32,1.7],[31,32,1.3]])fill(c,x,y,w,1.15,'#27222a');
 c.restore();
}
export function makeIgnazioOverheadAtlas(){
 const cells=Array.from({length:WALK+1},(_,i)=>{const a=canvas();pose(a.getContext('2d'),i-1);return a});
 const atlas=Object.assign(document.createElement('canvas'),{width:TILE*(WALK+1),height:TILE*8});
 const g=atlas.getContext('2d');g.imageSmoothingEnabled=false;
 for(let dir=0;dir<8;dir++)for(let frame=0;frame<cells.length;frame++){
  g.save();g.translate(HALF+frame*TILE,HALF+dir*TILE);g.rotate(dir*Math.PI/4);g.drawImage(cells[frame],-HALF,-HALF);g.restore();
 }
 return atlas;
}
// Two authored overhead strike cels, keeping the approved head and plaid silhouette.
export function makeIgnazioOverheadPunch(){
 const out=Object.assign(document.createElement('canvas'),{width:TILE*2,height:TILE*8});
 const g=out.getContext('2d');
 for(let dir=0;dir<8;dir++)for(let frame=0;frame<2;frame++){
  const t=canvas(),c=t.getContext('2d');pose(c,-1);
  const x=frame?45:50,y=frame?8:27;
  line(c,[[47,38],[51,29],[x,y]],'#171315',9);
  line(c,[[47,38],[51,29],[x,y]],'#947258',6.5);
  line(c,[[50,34],[51,29],[x,y]],'#c39773',2.4);
  line(c,[[x,y+3],[x,y]],'#bf855d',7);
  line(c,[[x-1.6,y-2],[x+1.6,y-2]],'#efb68b',1.8);
  g.save();g.translate(HALF+frame*TILE,HALF+dir*TILE);g.rotate(dir*Math.PI/4);g.drawImage(t,-HALF,-HALF);g.restore();
 }
 return out;
}
export function overheadDirection(heading){return (Math.round(Math.atan2(heading.x,heading.z)*4/Math.PI)+8)%8;}
export function selectIgnazioOverhead(heading,travel,moving){
 const dir=overheadDirection(heading),frame=moving?1+Math.floor(travel*WALK/1.82)%WALK:0;
 return {dir,frame,tile:TILE,key:dir*(WALK+1)+frame};
}

const CAFE_FRAMES=4,CAFE_COLUMNS=12;
const CAFE={kungfu:0,sip:4,croissant:8};
const STUNT=[
 // shoulder-relative wind-up, over-the-top left palm, then right palm, sheepish reset
 {hands:[[25,23],[46,23]],elbows:[[15,36],[57,36]],feet:[49,51],tilt:0},
 {hands:[[15,20],[44,25]],elbows:[[15,29],[55,38]],feet:[46,52],tilt:-.10},
 {hands:[[28,25],[57,20]],elbows:[[17,38],[57,29]],feet:[52,46],tilt:.10},
 {hands:[[22,32],[50,32]],elbows:[[16,40],[56,40]],feet:[51,51],tilt:0}
];
const BREATHER=[
 {hands:[[26,37],[51,42]],elbows:[[17,43],[54,41]],feet:[48,50]},
 {hands:[[31,24],[48,42]],elbows:[[18,34],[55,42]],feet:[48,50]},
 {hands:[[33,17],[48,43]],elbows:[[19,28],[55,43]],feet:[48,50]},
 {hands:[[28,32],[51,43]],elbows:[[18,38],[55,43]],feet:[48,50]}
];

function cafeArm(c,side,elbow,hand){
 const shoulder=[36+side*12.7,32.6];
 const cuff=[shoulder[0]+(elbow[0]-shoulder[0])*.72,shoulder[1]+(elbow[1]-shoulder[1])*.72];
 const p=[shoulder,cuff,elbow,hand];
 line(c,[shoulder,elbow,hand],'#191417',8.4);
 line(c,[cuff,elbow,hand],'#b77c58',5.9);
 line(c,[elbow,[hand[0]+.65,hand[1]+.45]],'#e5a377',1.45);
 line(c,p.slice(0,2),'#191417',9.4);
 line(c,p.slice(0,2),'#6d6354',7.0);
 line(c,p.slice(0,2),'#3b342f',3.3);
 line(c,p.slice(0,2),'#c7af86',.85);
 line(c,[[cuff[0]-2,cuff[1]-.2],[cuff[0]+2,cuff[1]+.2]],'#a58c70',1.1);
}
function palm(c,from,hand,open){
 const angle=Math.atan2(hand[0]-from[0],from[1]-hand[1]);
 c.save();c.translate(hand[0],hand[1]);c.rotate(angle);
 if(open){
  const shape=[[-3,1.8],[-3.4,-1.7],[-2.2,-4],[-1.2,-6.7],[.1,-6.6],[.9,-7.3],[2,-6.4],[2.5,-5.7],[3.5,-5.4],[3.9,-4],[3.9,-.6],[2.8,1.9]];
  silhouette(c,shape);poly(c,shape,'#d59b72');
  line(c,[[-1,-1.2],[1,-.1],[2.7,-1.45]],'#9e654d',.8);
  line(c,[[-.55,-4.8],[-.7,-6.05]],'#efbd8b',.72);
  line(c,[[1.3,-4.7],[1.45,-6.06]],'#efbd8b',.72);
 }else{
  const grip=[[-3.25,.7],[-3.45,-1.7],[-1.4,-3.85],[1.45,-3.6],[3.1,-1.55],[2.7,1.4]];
  silhouette(c,grip);poly(c,grip,'#ca906e');
  line(c,[[-1.4,-2],[.7,-2.4],[1.8,-1.8]],'#efaf84',1.1);
 }
 c.restore();
}
function espresso(c,x,y){
 c.save();c.translate(x,y);
 line(c,[[2.9,-1.8],[5.3,-1.5],[5.7,.45],[4.3,1.6],[2.9,1.25]],'#211a1b',2.4);
 line(c,[[3,-1.3],[5,-1.1],[5.25,.35],[4.15,1.2],[3,1.05]],'#f2dec0',1.25);
 const rim=[[-3.7,-2],[-2.55,-3.6],[2,-3.9],[3.72,-2.35],[4,1.3],[2.5,3.55],[-2.25,3.85],[-3.8,1.8]];
 silhouette(c,rim);poly(c,rim,'#fae8cb');
 poly(c,[[-2.7,-1.4],[-1.55,-2.55],[1.6,-2.61],[2.72,-1.5],[2.74,1.48],[1.28,2.4],[-1.7,2.49],[-2.7,1.55]],'#4c271c');
 line(c,[[-1.62,-.91],[-.8,-1.48],[1.27,-1.48]],'#c77945',.9);
 c.restore();
}
function pastry(c,x,y,bitten){
 c.save();c.translate(x,y);c.rotate(-.27);
 const top=bitten?[[-5,1.7],[-5.7,-.6],[-4.8,-2.8],[-2.25,-3.5],[.6,-3.2],[1.6,-2.1],[.85,-.7],[2.6,.15],[2.4,1.2],[-.55,.55],[-3,.9],[-4.05,2.35]]:
 [[-5.8,1.3],[-5.65,-1.45],[-3.3,-3.85],[.2,-4.55],[3.76,-3.37],[5.55,-1.15],[5.4,1.73],[4.13,2.83],[2.2,1.32],[-.5,.67],[-3.04,1.08],[-4.35,2.55]];
 silhouette(c,top);poly(c,top,'#c37932');
 poly(c,[[-4.95,-.74],[-3.39,-2.76],[-.3,-3.47],[bitten?1.02:2.9,-2.74],[1.17,-1.32],[-1.1,-1.11],[-3.17,-.37]],'#f3b356');
 line(c,[[-2.7,-2.54],[-1.75,-1.58],[-1.8,.11]],'#a45c29',.9);
 line(c,[[.15,-3.55],[.95,-2.55],[.65,-1.1]],'#9e4e22',.85);
 if(!bitten)line(c,[[3.12,-2.6],[3.55,-1.66],[3.34,-.6]],'#914720',.85);
 else poly(c,[[.98,-2],[.54,-.74],[1.84,.09],[1.35,.69],[.35,.43],[-.25,-1]],'#ffd390');
 c.restore();
}
function cafePose(c,pose,frame){
 const stunt=pose==='kungfu',g=(stunt?STUNT:BREATHER)[frame];
 const {hands,elbows,feet}=g;
 denim(c,30,feet[0],-1);denim(c,42,feet[1],1);
 cafeArm(c,-1,elbows[0],hands[0]);cafeArm(c,1,elbows[1],hands[1]);
 c.save();c.translate(36,36);c.rotate(g.tilt??0);c.translate(-36,-36);torso(c);crown(c,frame===2&&!stunt?.65:0);c.restore();
 palm(c,elbows[0],hands[0],stunt);
 palm(c,elbows[1],hands[1],stunt);
 if(!stunt){
  const [x,y]=hands[0];
  if(pose==='sip')espresso(c,x+1.6,y-2.7);
  else pastry(c,x+.1,y-2.8,frame>=2);
 }
}
export function makeIgnazioCafeAtlas(){
 const cells=Object.keys(CAFE).flatMap(name=>Array.from({length:CAFE_FRAMES},(_,i)=>{
  const a=canvas();cafePose(a.getContext('2d'),name,i);return a;
 }));
 const atlas=Object.assign(document.createElement('canvas'),{width:TILE*CAFE_COLUMNS,height:TILE*8});
 const g=atlas.getContext('2d');g.imageSmoothingEnabled=false;
 for(let dir=0;dir<8;dir++)for(let frame=0;frame<cells.length;frame++){
  g.save();g.translate(HALF+frame*TILE,HALF+dir*TILE);g.rotate(dir*Math.PI/4);g.drawImage(cells[frame],-HALF,-HALF);g.restore();
 }
 return atlas;
}
export function selectIgnazioCafe(heading,pose,progress){
 const dir=overheadDirection(heading),time=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0));
 const frame=(Object.hasOwn(CAFE,pose)?CAFE[pose]:0)+Math.min(CAFE_FRAMES-1,Math.floor(time*CAFE_FRAMES));
 return {dir,frame,tile:TILE,key:dir*CAFE_COLUMNS+frame};
}

/** Side/three-quarter breakfast, composited over the approved raised-hand sprite.
 * Use the same display aspect as the existing 350×350 action cells.
 */
export function drawIgnazioCafeBreakfastSide(ctx,actionAtlas,index,pose,progress,w=350,h=350){
 if(pose!=='sip'&&pose!=='croissant')return false;
 const t=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0));
 const frame=Math.min(3,Math.floor(t*4)),up=frame===1||frame===2,mirror=(index|0)>=5;
 ctx.save();ctx.imageSmoothingEnabled=false;
 ctx.scale(w/350,h/350);
 if(mirror){ctx.translate(350,0);ctx.scale(-1,1);}
 ctx.drawImage(actionAtlas,(up?0:3)*350,5*350,350,350,0,0,350,350);
 // The movement uses the original bent arm (cell 0) and its lower recovery position
 // (cell 3). The snack is painted in front of the same hand, not a floating icon.
 const x=[210,210,207,211][frame],y=[140,121,117,141][frame];
 ctx.save();ctx.translate(x,y);
 ctx.rotate(pose==='sip'&&up?-Math.PI/7:-.035);
 ctx.scale(2.35,2.35);
 if(pose==='sip')espresso(ctx,0,0);
 else pastry(ctx,0,0,frame>=2);
 ctx.restore();
 ctx.restore();
 return true;
}
