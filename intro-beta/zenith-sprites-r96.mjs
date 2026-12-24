import {drawLuduboResidentArt,preloadResidents} from './npc-overhead-r130.mjs';
/** Author-drawn zenith cels; orientation maps to the existing TwinVerse
 * eight-way heading key. Body art is kept intact for every frame. */
const size=72,frames=8;
const plans={ignazio:[0,1,2],evy:[1,1,2],pilot:[2,0,3],visitor:[2,1,3],drone:[2,2,2]};
const names=['ignazio','evy','pilot','visitor','drone'];
const url=(name,i)=>new URL('./zenith-r96-'+name+'-'+i+'.webp',import.meta.url);
const assets={};
if(typeof Image==='function')for(const [kind] of Object.entries(plans)){
 const count=kind==='drone'?2:kind==='pilot'||kind==='visitor'?2:4;
 assets[kind]=Array.from({length:count},(_,i)=>{const a=new Image();a.src=url(kind,i).href;return a;});
}
export function readyZenith(kind){return assets[kind]?.every(x=>x.complete&&x.naturalWidth===72&&x.naturalHeight===72);}
export async function preloadZenith(){
 await Promise.all([preloadResidents(),...['ignazio','evy'].flatMap(id=>(assets[id]??[]).map(async i=>{try{await i.decode();}catch{}}))]);
}
const offsets=[0,-.8,-1.2,-.55,0,.4,.7,.25];
const pattern=[1,1,2,2,3,3,2,2];
function cel(c,kind,phase,dir=0){
 const f=phase<0?0:phase%8, im=assets[kind], roll=phase<0?0:.020*Math.sin(f*Math.PI*.25);
 const lead=kind==='ignazio'||kind==='evy';
 const ix=phase<0?0:lead?pattern[f]:kind==='drone'?Math.floor(f/4):f%8<3||f%8>6?1:0;
 c.save();c.rotate(dir+roll);
 if(!lead&&kind!=='drone'&&f>=4)c.scale(-1,1);
 c.drawImage(im[ix],-36,-36+(phase<0?0:offsets[f]),72,72);
 c.restore();
}
export function makeZenithAtlas(kind){
 if(!readyZenith(kind))return null;
 const a=document.createElement('canvas');a.width=size*(frames+1);a.height=size*8;
 const g=a.getContext('2d');g.imageSmoothingEnabled=false;
 for(let d=0;d<8;d++)for(let f=0;f<=frames;f++){
  g.save();g.translate(f*size+36,d*size+36);cel(g,kind,f-1,d*Math.PI/4);g.restore();
 }
 return a;
}
export function drawZenithResident(g,kind,x,y,t,f,moving,dx=0,dy=-1,id=0,size=null){
 if(kind!=='drone'&&drawLuduboResidentArt(g,kind,x,y,t,f,moving,dx,dy,id,size))return true;
 if(!readyZenith(kind)||!['pilot','visitor','drone'].includes(kind))return false;
 const a=kind==='visitor'?42:kind==='drone'?32:39;
 const float=kind==='drone'?Math.sin(t*5)*1.3:0;
 g.save();g.translate(x,y);
 g.fillStyle='#0f111b9e';g.beginPath();g.ellipse(0,5,a*.28,a*.095,0,0,2*Math.PI);g.fill();
 g.translate(0,-3+float);g.scale(a/size,a/size);g.imageSmoothingEnabled=false;
 const angle=(Math.abs(dx)+Math.abs(dy)>.12)?Math.atan2(dx,-dy):(f<0?-1:1)*Math.PI*.5;
 cel(g,kind,moving||kind==='drone'?Math.floor(t*13)%8:-1,angle);g.restore();
 return true;
}
