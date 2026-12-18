const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
const progress=(t,start,end)=>ease((t-start)/(end-start));
export const ENDING_START=1.86, CLOSE_START=2.57, CLOSE_END=3.45;
export const LOGO_START=5.12, ENDING_END=6.55;
const wordmark=new Image();
wordmark.src=new URL('./twinverse-titolo-r58.svg',import.meta.url);
export function endingBeat(t){
 return {shade:progress(t,ENDING_START,CLOSE_START),
  close:progress(t,CLOSE_START,CLOSE_END),
  cut:1-progress(t,CLOSE_END,4.62),
  glow:(.08+.92*progress(t,CLOSE_START,CLOSE_END))*(1-progress(t,3.98,4.62)),
  logo:progress(t,LOGO_START,5.78)};
}
function shape(g,points){g.moveTo(...points[0]);for(const p of points.slice(1))g.lineTo(...p);g.closePath();}
export function paintDoorEnding(g,w,h,points,t){
 const {shade,close,cut,glow}=endingBeat(t);
 if(shade<=0)return;
 g.save();
 // Fade the room without fading the view through the original aperture.
 g.fillStyle='#000';g.globalAlpha=shade;
 g.beginPath();g.rect(0,0,w,h);shape(g,points);g.fill('evenodd');
 if(close>0){
  g.globalAlpha=close;g.beginPath();shape(g,points);g.fill();
 }
 // Reverse the same three-edge path. The lower edge disappears first.
 if(cut>0 && glow>0){
  const seg=points.slice(0,3).map((a,i)=>[a,points[i+1],Math.hypot(points[i+1][0]-a[0],points[i+1][1]-a[1])]);
  let left=cut*seg.reduce((n,q)=>n+q[2],0);
  g.beginPath();g.moveTo(...points[0]);
  for(const [a,b,length] of seg){
   if(left<=0)break;
   const f=Math.min(1,left/Math.max(.001,length));
   g.lineTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);left-=length;
  }
  g.lineJoin=g.lineCap='round';
  for(const [color,width,opacity] of [['#8f85bf',6,.22],['#aeabd1',2.7,.50],['#efedf8',1.05,.94]]){
   g.strokeStyle=color;g.lineWidth=Math.max(.65,Math.min(1.7,w/500)*width);
   g.globalAlpha=glow*opacity;g.stroke();
  }
 }
 g.restore();
}
export function paintWordmark(g,w,h,t){
 g.save();g.fillStyle='#000';g.fillRect(0,0,w,h);
 const {logo}=endingBeat(t);
 if(logo>0&&wordmark.complete&&wordmark.naturalWidth){
  const width=Math.min(w*.82,h*2.9,940),height=width*143/803;
  g.globalAlpha=logo;g.drawImage(wordmark,(w-width)/2,(h-height)/2,width,height);
 }
 g.restore();
}
