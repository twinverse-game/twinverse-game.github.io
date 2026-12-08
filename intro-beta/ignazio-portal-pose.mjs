const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>x*x*(3-2*x);
export function portalPose(t){
 const drag=unit((t-6.12)/1.50);
 const pull=drag<.24?drag*.34:.0816+.9184*((drag-.24)/.76)**1.62;
 return {
  pull,lift:smooth(unit((t-6.28)/.16))*(.32+.22*pull),
  tilt:-.07-pull*.25,scale:1-.20*smooth(unit((pull-.67)/.33)),
  cel:t<6.28?0:t<6.42?1:t<7.19?2:3
 };
}
// New frontal fear cels based on the original plaid sprite and catapult atlas.
const cells=[
 {r:5,c:1,d:[103,57],mask:[[108,55],[181,55],[183,105],[178,122],[156,135],[117,125]]},
 {r:9,c:1,d:[75,74],mask:[[65,70],[144,62],[150,107],[150,132],[107,149],[76,137]]},
 {r:9,c:2,d:[123,80],mask:[[117,76],[203,75],[208,117],[193,148],[152,151],[123,134]]},
 {r:9,c:2,d:[125,81],mask:[[117,76],[203,75],[208,117],[193,148],[152,151],[123,134]]},
];
export function drawPortalCel(g,idle,action,idx){
 const f=cells[idx];
 g.save();g.drawImage(action,f.c*350,f.r*350,350,350,0,0,350,350);
 g.globalCompositeOperation='destination-out';g.beginPath();f.mask.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill();
 g.globalCompositeOperation='source-over';g.translate(...f.d);
 g.drawImage(idle,4*215+70,55,74,79,0,0,74,79);
 // Raised brows, points of light inside the glasses, and an open mouth.
 const sw=(col,x,y,w,h)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 sw('#21161b',24,39,11,3);sw('#21161b',43,39,11,3);
 sw('#f7eee1',24,48,11,6);sw('#f7eee1',43,48,11,6);
 sw('#261d24',29,49,3,4);sw('#261d24',48,49,3,4);
 sw('#52292e',32,65,13,idx?9:7);sw('#f6d2aa',34,65,9,2);
 if(idx>0){sw('#87423c',34,71,8,2);}
 g.restore();
}
