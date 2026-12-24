/** Six original civilian craft, fixed zenith projection, randomized original livrees.
 * Each craft is scenery only; caller owns the world collision and never makes it boardable. */
const sourceRects=Object.freeze([[110,17,290,415],[574,12,388,424],[1075,12,406,422],[26,496,463,477],[548,527,441,384],[1093,487,373,492]]);
const variants=Object.freeze(['none','hue-rotate(27deg) saturate(.87)','hue-rotate(-34deg) saturate(.93)']);
let atlas=null;const cache=new Map();
export function preloadParkedShips(){
 if(typeof Image==='undefined')return null;
 if(!atlas){atlas=new Image();atlas.src=new URL('./ludubo-parked-ships-r130.png',import.meta.url).href;}
 return atlas;
}
if(typeof Image==='function')preloadParkedShips();
export const parkedShipWidthRatio=variant=>{const r=sourceRects[(Math.abs(variant|0)%6)];return r[2]/r[3];};
function art(variant){
 const img=preloadParkedShips();if(!img?.complete||!img.naturalWidth)return null;
 variant=((variant|0)%18+18)%18;if(cache.has(variant))return cache.get(variant);
 const [x,y,w,h]=sourceRects[variant%6],targetH=192,targetW=Math.round(targetH*w/h);
 const c=document.createElement('canvas');c.width=targetW;c.height=targetH;
 const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.filter=variants[Math.floor(variant/6)];g.drawImage(img,x,y,w,h,0,0,targetW,targetH);g.filter='none';cache.set(variant,c);return c;
}
/** angle radians from east (0 = nose east, -π/2 = north), length in world units. */
export function drawParkedShip(g,{x,y,angle=0,length=92,variant=0}){
 if(!Number.isFinite(x+y+angle+length)||length<=0)return false;const im=art(variant);if(!im)return false;
 const w=length*im.width/im.height;
 g.save();g.translate(x,y);g.rotate(angle+Math.PI/2);
 g.fillStyle='#11131e80';g.beginPath();g.ellipse(2,5,w*.42,length*.43,0,0,Math.PI*2);g.fill();
 g.imageSmoothingEnabled=false;g.drawImage(im,-w/2,-length/2,w,length);g.restore();return true;
}
