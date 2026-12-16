// Canonical 360-wide shop coordinates. elapsed is time since line 7 opened.
const clamp=(t,a,b)=>Math.max(a,Math.min(b,t));
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const rect=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function path(g,p,c,width=1,fill=''){
 g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
 if(fill){g.closePath();g.fillStyle=fill;g.fill();}
 if(c){g.strokeStyle=c;g.lineWidth=width;g.stroke();}
}
function ellipse(g,x,y,rx,ry,c){
 g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();
}
function portal(g,x,y,k,p,bg){
 const h=32,w=18,r=4;
 const frame=[[x-w*.5,y],[x-w*.5,y-h+r],[x-w*.5+r,y-h],[x+w*.5-r,y-h],[x+w*.5,y-h+r],[x+w*.5,y]];
 path(g,[...frame,[x-w*.5,y]],p.edge,.7,bg?'#72faff28':'');
 path(g,[...frame.slice(0,3),[x+4,y-h]],p.core,1.22);
 path(g,[[x-w*.5+3,y-1],[x-w*.5+3,y-h+5],[x-w*.5+5,y-h+3],[x+w*.5-5,y-h+3],[x+w*.5-3,y-h+5],[x+w*.5-3,y-1]],p.mid,.72);
 path(g,[[x-w*.5,y],[x+w*.5,y]],p.core,1.06);
 if(bg){
  ellipse(g,x,y-1,12,2.1,p.light);
  for(let i=0;i<5;i++){
   const j=(i*8+k*17)%27;
   path(g,[[x-5,y-3-j],[x+5,y-3-j]],p.soft,.55);
  }
  path(g,[[x-w*.5,y],[x-w*.5-4,y+2],[x+w*.5+4,y+2],[x+w*.5,y]],p.mid,.72);
 }
}
const gait=[[0,0,0,0],[2,-1,-2,0],[-2,0,2,-1]];
function person(g,kind,x,y,f,shake,p,handed,walk){
 const stranger=kind!==0, s=kind===2?.86:1;
 const [la,ly,ra,ry]=walk?gait[f]:gait[0], k=stranger&&kind===1?1.12:1;
 const bob=walk&&f!==0?-1:0;
 g.save();g.translate(Math.round(x),Math.round(y+bob));g.scale(handed,s*k);
 ellipse(g,0,1+bob,5.5,1.3,p.light);
 const head=kind===0?[[-2.2,-17],[-2.2,-21],[-.6,-22],[2,-21],[2.5,-18],[1,-16]]:
 kind===1?[[-4,-17],[-2.6,-21],[-4.8,-23],[-1.9,-22.3],[.6,-23],[3.3,-21],[3.5,-17],[.8,-15.8]]:
 [[-3,-17],[-4,-19],[-2.3,-23],[.5,-23.7],[3.2,-22],[4.4,-19.7],[2.2,-17.2],[1,-15.6]];
 const torso=kind===0?[[-3.4,-14.5],[-2,-16],[2,-16],[3.5,-14],[2.3,-7],[-2.4,-7]]:
 [[-4,-13.6],[-2,-16],[2,-16],[4.1,-13.6],[2.4,-7],[-2.5,-7]];
 path(g,head,p.mid,.58,p.core);
 path(g,torso,p.mid,.5,p.body);
 path(g,[[-1,-8],[-1.9+la*.38,-4],[-2+la,-.6+ly]],p.mid,1.55);
 path(g,[[1,-8],[1.7+ra*.38,-4],[2.1+ra,-.6+ry]],p.core,1.40);
 path(g,[[-2, -13.1],[-3.1,-10],[-3.7+(walk?la*.5:0),-7.5]],p.body,1.55);
 if(shake>0){
  const reach=ease(shake/.35),osc=Math.sin((shake-.25)*15)*Math.min(1,(shake-.25)*7)*1.5;
  path(g,[[2,-13],[3.3,-10],[mix(3.1,7,reach),mix(-6,-9+osc,reach)]],p.core,1.62);
  if(reach>=.67)rect(g,p.core,5.9,-9.6+osc,1.65,1.38);
 }else path(g,[[2,-13],[3.1,-9.5],[3.2+(walk?ra*.46:0),-6.7]],p.core,1.48);
 g.restore();
}
export const HOLO_SCENE_SECONDS=5.1;
export function paintExpertHologram(g,{elapsed=0,warm=false,clock=elapsed}={}){
 const age=Math.max(0,elapsed),k=Math.max(0,clock);
 const p=warm?
 {core:'#ffd3be',body:'#f39791',mid:'#ff777d',edge:'#ff807e9d',beam:'#f97c8429',light:'#ff747c55',soft:'#ffb49a67'}:
 {core:'#ccfff9',body:'#62dbe8',mid:'#8af8f1',edge:'#85fff1a1',beam:'#6eddec2d',light:'#62e9ec54',soft:'#cafff46d'};
 const rise=ease(age/.48),fx=.92+Math.sin(k*13)*.045+Math.sin(k*32)*.02;
 // Solid brass-and-glass projector on the workbench, not suspended in air.
 path(g,[[172,229],[185,229],[189,234],[168,234]],'#d2a474',.75,'#302b36');
 rect(g,'#1c1b27',168,234,21,3);rect(g,'#705a58',171,234,15,1);
 rect(g,'#2c3546',174,226,10,5);rect(g,'#5e6571',175,225,8,2);
 ellipse(g,179,226,5.4,1.9,p.mid);ellipse(g,179,225.7,3.8,1.3,p.core);
 rect(g,p.mid,171,234,2,1);rect(g,'#f1ba70',184,234,1,1);
 g.save();g.globalAlpha=rise*fx;
 const l=g.createLinearGradient(0,225,0,151);
 l.addColorStop(0,p.beam);l.addColorStop(.64,p.light);l.addColorStop(1,'#0000');
 path(g,[[175,226],[118,156],[241,156],[183,226]],'',0,l);
 path(g,[[175,225],[124,200]],p.soft,.45);
 path(g,[[183,225],[238,200]],p.soft,.45);
 path(g,[[122,200],[238,200],[234,203],[126,203],[122,200]],p.mid,.53);
 for(let i=0;i<19;i++){const x=124+(i*i*31+17)%113,y=154+((i*17+k*19)%45);rect(g,i%6===0?p.core:p.light,x,y,i%6===0?1.2:.67,.8);}
 for(let j=0;j<2;j++){
  const block=j*54, x=136+block,y=198,entry=149+block;
  const u=Math.max(0,age-.47-j*.18),d=ease(u/2.26), moving=u>.09&&u<2.26;
  const h=mix(x-4,x+26,d),a=mix(x+43,x+38,ease(u/2.1));
  const meet=clamp(u-2.27,0,1.33), friend=1+j;
  portal(g,entry,y-1,k+j*.43,p,true);
  // Very brief thinning at the threshold makes crossing legible, with
  // both complete bodies visible again on the far side.
  g.save();g.globalAlpha*=1-.28*Math.max(0,1-Math.abs(h-entry)/5);
  person(g,0,h,y,Math.floor(u*9)%3,meet,p,1,moving);g.restore();
  person(g,friend,a,y,Math.floor((u+.3)*7)%3,meet,p,-1,u<2.1&&u>.50);
  portal(g,entry,y-1,k+j*.43,p,false);
 }
 for(let i=0;i<8;i++){const y=157+(i*6+k*9)%45;path(g,[[120+(197-y)*.06,y],[240-(197-y)*.10,y]],p.soft,.27);}
 g.restore();
}
