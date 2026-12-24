// Same Evy full-body atlas for the two arcade renderers, not legacy Demo 5 art.
// One pixel-space anchor per whole-body cel. The stance compresses naturally.
export const KICK_DURATION=.50,KICK_IMPACT=.25;
const anchors=[273,270,264,300,274,251],baseline=[448,447,448,451,451,450];
let img=null;
export function preloadEvyKick(){if(typeof Image==='undefined')return null;if(!img){img=new Image();img.src=new URL('./evy-kick-r3.png',import.meta.url);}return img;}
export function kickFrame(elapsed,duration=KICK_DURATION){
 const q=Math.max(0,Math.min(.999,elapsed/Math.max(.001,duration)));
 return q<.18?0:q<.42?1:q<.50?2:q<.66?3:q<.82?4:5;
}
export function drawEvyKick(g,n,scale,face=1,y=0){
 const a=preloadEvyKick();if(!a?.complete||!a.naturalWidth)return false;
 n=Math.max(0,Math.min(5,n|0));const k=scale*(321/425);
 g.save();g.scale(face,1);g.drawImage(a,(n%3)*512,Math.floor(n/3)*512,512,512,-anchors[n]*k,y-baseline[n]*k-12*scale,512*k,512*k);g.restore();return true;
}
