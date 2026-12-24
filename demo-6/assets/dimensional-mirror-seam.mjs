// Canonical three free edges: hinge-side top → free-side top → free-side bottom → hinge-side bottom.
// Shared across the physical dimensional mirror only. Pascalz/TWP gameplay rifts are separate.
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{const u=clamp(t);return u*u*(3-2*u);};
export function mirrorProfile(progress){
 const p=clamp(progress);
 return {cut:clamp(p/.62),reveal:ease((p-.61)/.13),open:ease((p-.72)/.28)};
}
export function traceMirrorSeam(path,t){
 const edges=path.slice(1).map((b,i)=>({a:path[i],b,len:Math.hypot(b[0]-path[i][0],b[1]-path[i][1])}));
 let remaining=clamp(t)*edges.reduce((n,a)=>n+a.len,0),tip=path[0];
 const points=[tip];
 for(const {a,b,len} of edges){
  if(remaining<=0)break;
  const u=clamp(remaining/Math.max(.1,len));tip=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];points.push(tip);remaining-=len;
 }
 return {points,tip};
}
// R127's original stroke weights, four glow layers and spiral of sparks. Exactly the same trace in reverse.
export function paintMirrorSeam(g,path,t,w,opening=0){
 const {points,tip}=traceMirrorSeam(path,t);
 g.save();g.lineJoin=g.lineCap='round';g.beginPath();g.moveTo(...points[0]);points.slice(1).forEach(p=>g.lineTo(...p));
 const f=1-.92*opening;
 for(const [color,width] of [['#6b44d452',11],['#7768fb92',6],['#f076ebd5',2.8],['#fff4ff',1]]){
  g.globalAlpha=f;g.strokeStyle=color;g.lineWidth=Math.max(.65,w/700*width);g.stroke();
 }
 if(t<1||opening<.4){
  const k=w/550;g.translate(...tip);g.scale(k,k);g.globalAlpha=f;
  for(let i=0;i<14;i++){const a=i*2.39+t*33,r=(i%7)*2+t% .07*70;g.fillStyle=i%2?'#e79bf9':'#99b6f9';g.fillRect(Math.cos(a)*r,Math.sin(a)*r,1.9,1.9)}
  g.fillStyle='#ffedfd';g.fillRect(-2,-2,4,4);
 }
 g.restore();
}
export function paintMirrorTexture(texture,padX,padY,cut,open,rightHinge=false){
 const g=texture.getContext(),{width:w,height:h}=texture.getSize();
 g.clearRect(0,0,w,h);
 const hinge=rightHinge?w-padX:padX,free=rightHinge?padX:w-padX;
 if(cut>0)paintMirrorSeam(g,[[hinge,padY],[free,padY],[free,h-padY],[hinge,h-padY]],cut,w,open);
 texture.update(true);
}
// Canvas depiction of the same flat, hinge-side-right mirror. Gray room and leaf are distinct;
// no black finale or premature flash, no fourth drawn edge.
export function paintCanvasMirror(g,path,profile,w){
 const [a,b,c,d]=path,{cut,reveal,open}=profile;
 if(reveal>0){
  g.save();g.globalAlpha=reveal;
  const polygon=pts=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();};
  polygon(path);g.fillStyle='#9b98a4';g.fill();g.clip();
  const top=Math.min(a[1],b[1]),bottom=Math.max(c[1],d[1]),left=Math.min(b[0],c[0]),right=Math.max(a[0],d[0]),h=bottom-top;
  g.fillStyle='#a1a1aa';g.fillRect(left,top,right-left,h*.18);
  g.fillStyle='#5e5a65';g.fillRect(left,top+h*.72,right-left,h*.28);
  g.restore();
  g.save();g.globalAlpha=reveal;
  // Closed leaf follows the actual cut; when open it swings toward the hinge side.
  const mirror=p=>[p[0]+(rightOf(a,d)-p[0])*open*1.72,p[1]];
  function rightOf(a,d){return (a[0]+d[0])*.5;}
  const freeTop=mirror(b),freeBottom=mirror(c);
  polygon([a,freeTop,freeBottom,d]);g.fillStyle='#312a38';g.fill();
  const knob=[freeTop[0]+(a[0]-freeTop[0])*.14,freeTop[1]+(freeBottom[1]-freeTop[1])*.57];
  g.fillStyle='#c9a464';g.beginPath();g.arc(...knob,Math.max(1,w/480),0,Math.PI*2);g.fill();
  g.restore();
 }
 if(cut>0)paintMirrorSeam(g,path,cut,w,open);
}
