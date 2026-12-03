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
 const torso=[[24,28],[29,25],[43,25],[48,28],[52,34],[48,42],[44,46],[27,46],[23,42],[20,35]];
 silhouette(c,torso);plaid(c,torso);
 poly(c,[[31,27],[42,27],[40,36],[36,42],[32,36]],'#2f2927');
 line(c,[[24,32],[26,29],[31,27]],'#c5a77d',1.2);
 line(c,[[42,28],[47,30],[49,34]],'#97836a',1.0);
 line(c,[[26,44],[31,45],[40,45],[46,44]],'#342b28',1.3);
 line(c,[[32,40],[32,43],[34,44]],'#c1a684',.9);
 line(c,[[40,40],[40,43],[38,44]],'#b09979',.9);
 // The overhead camera sees the crown, not a tilted front-facing portrait.
 // Anchor the crown over the shoulders and keep the mid-stride bob subtle.
 const lift=frame>=0?Math.abs(stride)*.35:0;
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
export function overheadDirection(heading){return (Math.round(Math.atan2(heading.x,heading.z)*4/Math.PI)+8)%8;}
export function selectIgnazioOverhead(heading,travel,moving){
 const dir=overheadDirection(heading),frame=moving?1+Math.floor(travel*WALK/1.82)%WALK:0;
 return {dir,frame,tile:TILE,key:dir*(WALK+1)+frame};
}
