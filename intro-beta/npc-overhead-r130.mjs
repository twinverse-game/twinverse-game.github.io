/** R130 residents: full-body ImageGen art, one concept + four true-overhead
 * drawings per identity. Atlas assembly only crops/scales complete drawings.
 * Nothing is redrawn procedurally. Every 72px cel shares the original lead's
 * rotation pivot (36,36), crown anchor and pixel-space height. */
const TILE=72;
// Exact alpha bounds in the two original source sheets: x,y,w,h,head-center-x.
const BOUNDS={
 fonteviva:[
  [[574,40,126,130,63],[921,40,135,146,77],[1289,40,131,136,66],[1649,39,135,147,69]],
  [[578,228,120,129,59],[925,228,128,141,71],[1293,228,124,129,61],[1652,228,128,141,68]],
  [[575,425,125,132,62],[917,425,139,148,78],[1290,426,130,131,66],[1647,426,139,147,69]],
  [[574,615,126,151,63],[918,615,136,165,75],[1289,615,132,151,65],[1648,615,139,165,68]],
 ],
 ludubo:[
  [[361,51,144,154,72],[636,51,153,178,81],[920,52,149,166,72],[1196,53,147,177,70]],
  [[367,315,126,180,64],[641,314,139,201,68.5],[919,314,138,190,72],[1199,312,141,208,65]],
  [[365,604,137,164,70],[634,601,147,194,79],[919,604,147,165,70],[1197,604,148,189,72.5]],
  [[360,888,144,175,74],[629,889,157,192,83],[916,889,148,183,76],[1198,889,148,196,73]],
 ],
};
// Idle heights intentionally straddle Ignazio's 41 px reference and Evy's 45 px
// reference rather than enlarging background figures to oversized icons.
const HEIGHTS={fonteviva:[43,42,43,41],ludubo:[45,44,42,44]};
const DIMENSIONS={fonteviva:[1983,793],ludubo:[1402,1122]};
const sheets={};
const cache=new Map();
const worldKey=w=>w==='ludubo'?'ludubo':'fonteviva';
if(typeof Image==='function')for(const world of Object.keys(BOUNDS)){
 const im=new Image();im.src=new URL(`./residents-${world}-r130.png`,import.meta.url).href;sheets[world]=im;
}
export function residentVariant(id, count=4){
 if(Number.isFinite(id))return ((Math.trunc(id)%count)+count)%count;
 let hash=0;for(const c of String(id??''))hash=(Math.imul(hash,31)+c.charCodeAt(0))|0;
 return ((hash%count)+count)%count;
}
export function residentAtlasReady(world){
 const w=worldKey(world),im=sheets[w],[width,height]=DIMENSIONS[w];
 return !!im?.complete&&im.naturalWidth===width&&im.naturalHeight===height;
}
export async function preloadResidents(){
 await Promise.all(Object.values(sheets).map(async im=>{try{await im.decode();}catch{}}));
 return Object.keys(BOUNDS).every(residentAtlasReady);
}
function makeCanvas(w,h){
 if(typeof document==='object')return Object.assign(document.createElement('canvas'),{width:w,height:h});
 if(typeof OffscreenCanvas==='function')return new OffscreenCanvas(w,h);
 return null;
}
function residentCells(world,id){
 const w=worldKey(world),i=residentVariant(id),key=`${w}:${i}`;
 if(cache.has(key))return cache.get(key);
 if(!residentAtlasReady(w))return null;
 const c=makeCanvas(TILE*4,TILE);if(!c)return null;
 const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 const frames=BOUNDS[w][i],s=HEIGHTS[w][i]/frames[0][3];
 for(let f=0;f<4;f++){
  const [x,y,sw,sh,hx]=frames[f];
  // Use same scale for each stride; the head and shoulders retain their size.
  const cropX=Math.max(0,x-2),cropY=Math.max(0,y-2);
  const cropW=sw+(x-cropX)+2,cropH=sh+(y-cropY)+2;
  const dx=f*TILE+36-(hx+x-cropX)*s,dy=(f===0?15:13.8)-(y-cropY)*s;
  ctx.drawImage(sheets[w],cropX,cropY,cropW,cropH,dx,dy,cropW*s,cropH*s);
 }
 cache.set(key,c);return c;
}
const walkPattern=[1,1,2,2,3,3,2,2];
/** Paint a 72px cell into a Babylon dynamic texture or a Canvas sprite.
 * dir: existing eight-way clockwise north-relative heading, frame: 0 idle,
 * 1..8 walking cycle. x/y are the upper-left of the cell; size may be scaled. */
export function drawResidentAtlasCell(g,world,variant,dir,frame,x=0,y=0,size=TILE){
 const w=worldKey(world),i=residentVariant(variant),a=residentCells(w,i);if(!a)return false;
 const walk=frame>0?((Math.floor(frame)-1)%8+8)%8:-1;
 let ix=walk<0?0:walkPattern[walk];
 // The handbag of the elderly resident should never swap to the other arm:
 // use her authored neutral cel for the passing pose.
 if(w==='fonteviva'&&i===3&&ix===2)ix=0;
 g.save();g.translate(x+size/2,y+size/2);g.rotate(dir*Math.PI/4);
 // Symmetric wardrobe: counterpart stride is a whole-cel reflection only.
 // Asymmetric bags remain on the same side of their authored frames.
 if(w==='fonteviva'&&(i===0||i===2)&&walk>=4&&ix===3)g.scale(-1,1);
 g.imageSmoothingEnabled=false;g.drawImage(a,ix*TILE,0,TILE,TILE,-size/2,-size/2,size,size);g.restore();
 return true;
}
function heading(dx,dy,f){
 const theta=(Math.abs(dx)+Math.abs(dy)>.12)?Math.atan2(dx,-dy):(f<0?-1:1)*Math.PI*.5;
 return Math.round(theta*4/Math.PI);
}
function drawResident(g,world,row,x,y,t,f,moving,dx,dy,size){
 if(!residentAtlasReady(world))return false;
 const phase=moving?1+Math.floor(Math.max(0,t)*13)%8:0;
 g.save();g.fillStyle='#151225a8';g.beginPath();g.ellipse(x,y+3,size*.24,size*.073,0,0,2*Math.PI);g.fill();
 // Same anchor used by old Lùdubo residents; shadow is separate from all art.
 const ok=drawResidentAtlasCell(g,world,row,heading(dx,dy,f),phase,x-size/2,y-size/2-3,size);
 g.restore();return ok;
}
/** Top-down Fonteviva Canvas resident. Stable id drives distinct wardrobe. */
export function drawTownResident(g,x,y,t,f,moving,dx=0,dy=-1,id=0,size=42){
 return drawResident(g,'fonteviva',residentVariant(id),x,y,t,f,moving,dx,dy,size);
}
/** Lùdubo's four civilian types; old pilot/visitor callers remain valid.
 * Stable id alternates related occupations/species within each original kind. */
export function drawLuduboResidentArt(g,kind,x,y,t,f,moving,dx=0,dy=-1,id=0,size=null){
 const row=kind==='pilot'?residentVariant(id,2)*2:kind==='visitor'?1+residentVariant(id,2)*2:kind==='mechanic'?2:kind==='merchant'?3:kind==='civilian'||kind==='alien'?residentVariant(id):null;
 if(row==null)return false;
 return drawResident(g,'ludubo',row,x,y,t,f,moving,dx,dy,size??(row===0?42:40));
}
