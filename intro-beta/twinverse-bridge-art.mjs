import {dimensionalBolt} from './dimensional-bolt.mjs?v=r50';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),mix=(a,b,x)=>a+(b-a)*x;
const joints=[[.52,.62],[.48,.57],[.54,.48],[.64,.42],[.61,.37],[.76,.30],[.71,.25],[.90,.17]];
const hue=['#f992c9','#ad8bf4','#81e9fc','#ffcc92'];
const sample=i=>{const f=Math.sin(863*i+.71)*12346.431;return f-Math.floor(f);};
export function createBridgeArt(g,{rect,poly,oval,evy,reduced}){
 const pic=path=>{const i=new Image();i.src=new URL(path,import.meta.url);return i;};
 const wide=pic('./evy-lair-demo6-wide.webp'),near=pic('./evy-lair-demo6-near.webp');
 const seated=pic('../demo-6/assets/evy-jazz-seated-r1.webp'),knobImage=pic('./pomello-demo6.webp');
 const ready=i=>i.complete&&i.naturalWidth;
 function ribbon(x,y,sw,sh,t,k){
  for(let n=0;n<3;n++){
   const line=joints.map(([a,b],i)=>[x+(a-.51)*sw*(.86+n*.09),y+(b-.56)*sh+Math.sin(t*5-i*1.5+n)*2.5]);
   g.save();g.globalAlpha=k*(n===1?.79:.39);poly(null,line,hue[n],n===1?2:1);g.restore();
   for(let j=0;j<13;j++){
    const u=((j*.127+t*.64) % 1),walk=u*(line.length-1),i=Math.floor(walk),w=walk-i;
    const a=line[i],b=line[Math.min(i+1,line.length-1)];
    g.globalAlpha=k*(.25+.75*(1-u));rect(hue[(j+n)%4],mix(a[0],b[0],w),mix(a[1],b[1],w),1+j%2,1.3);
   }g.globalAlpha=1;
  }
 }
 function atlas(frame,x,y,H,alpha=1){
  if(!ready(seated))return;
  const w=H*300/373;
  g.save();g.globalAlpha=alpha;g.imageSmoothingEnabled=false;
  g.drawImage(seated,frame%4*300,Math.floor(frame/4)*373,300,373,x-w*.66,y-H,w,H);
  g.restore();
 }
 function lair(s,W,H,margin){
  const t=s.stageTime,readyNear=t>=2.30&&ready(near),image=readyNear?near:wide;
  rect('#1a1529',0,-margin,W,H);if(ready(image))g.drawImage(image,0,-margin,W,H);
  if(!readyNear){
   const q=ease(t/1.94),X=mix(.81,.268,q)*W,Y=mix(.776,.623,q)*H-margin;
   if(t<1.78)evy({...s,p:{...s.p,face:-1,moving:true,artDir:q<.65?6:5}},X,Y,1.02);
   else{
    const easeSit=ease((t-1.79)/.45);
    if(easeSit<.69)evy({...s,p:{...s.p,face:-1,moving:false,artDir:4}},X,Y-10*easeSit,1.02-.14*easeSit);
    else atlas(0,X,Y,75);
   }
   if(t>2.12){g.save();g.globalAlpha=ease((t-2.12)/.18)*.86;rect('#141020',0,-margin,W,H);g.restore();}
  }else{
   const pose=[.145,.275,.435,.565,.710,.840,1,1.12].findIndex(x=>(t-2.30)%1.12<x);
   atlas(Math.max(0,pose),W*.466,H*.755-margin,H*.366);
   if(t>=2.38)ribbon(W*.52,H*.65-margin,W*1.04,H*.93,t,ease((t-2.38)/1.27));
   // The stolen Pomello responds to the tune, vibrates, then floats to the future cut.
   if(t>3.32&&ready(knobImage)){
    const lift=ease((t-4.43)/2.69),v=ease((t-3.32)/1.25);
    const X=mix(W*.65,W*.76,lift)+Math.sin(t*41)*(1-lift)*v*2.7;
    const Y=mix(H*.655,H*.36,lift)-margin+Math.cos(t*46)*(1-lift)*v*1.9;
    const R=12+8*v+Math.sin(t*9)*3;
    const halo=g.createRadialGradient(X,Y,1,X,Y,R);
    halo.addColorStop(0,'#fff0bdc9');halo.addColorStop(.24,'#fc9ed99c');halo.addColorStop(.66,'#aa8af238');halo.addColorStop(1,'#be6ded00');
    g.save();g.globalAlpha=v;rect(halo,X-R,Y-R,R*2,R*2);
    g.drawImage(knobImage,X-7,Y-7,14,14);
    if(lift>.3)for(let j=0;j<7;j++){const a=j*2.399+t,dist=5+j*.75;rect(hue[j%4],X+Math.cos(a)*dist,Y+Math.sin(a)*dist,1,1);}
    g.restore();
   }
   if(t>7.38){g.save();g.globalAlpha=ease((t-7.38)/.52);rect('#121021',0,-margin,W,H);g.restore();}
  }
 }
 function reprise(s,W,H,margin){
  const t=s.stageTime;
  g.clearRect(0,-margin,W,H);
  const t0=ease(t/.54);
  if(t0<1){g.globalAlpha=1-t0;rect('#121021',0,-margin,W,H);g.globalAlpha=1;}
  if(t>1.82&&t<3.41){
   const Y=H*.49-margin,center=[W*.56,Y],reach=ease((t-1.82)/.96),tail=ease((3.41-t)/.35);
   const wave=t-1.82,fade=tail*(.63+.37*ease(wave/.52)),after=ease((wave-.93)/.10)*(1-ease((wave-1.08)/.25));
   dimensionalBolt(g,{from:[W*.025,Y+H*.24],to:center,t,seed:41,reach,alpha:fade,width:2.1,color:'#b3b0d1',core:'#fffdf3',reduced,forks:6});
   dimensionalBolt(g,{from:[W*.994,Y-H*.28],to:center,t,seed:86,reach,alpha:fade,width:2.5,color:'#e277f0',core:'#ffebfb',reduced,forks:6});
   if(after>0){
    dimensionalBolt(g,{from:[W*.08,Y+H*.27],to:center,t,seed:46,reach:1,alpha:after*.74,color:'#afaee3',reduced,width:1.35});
    dimensionalBolt(g,{from:[W*.94,Y-H*.21],to:center,t,seed:83,reach:1,alpha:after*.81,color:'#7eecff',reduced,width:1.55});
    const r=28+10*after,glow=g.createRadialGradient(center[0],Y,1,center[0],Y,r);
    glow.addColorStop(0,'#fff1dde5');glow.addColorStop(.22,'#fde1fa8f');glow.addColorStop(1,'#b586ff00');
    g.globalAlpha=after*(reduced?.44:.79);rect(glow,center[0]-r,Y-r,r*2,r*2);g.globalAlpha=1;
   }
   if(t>=2.78){for(let j=0;j<25;j++){const v=clamp((t-2.78)*2.1),a=sample(j)*6.283,d=v*(12+sample(j+43)*53);g.globalAlpha=tail*(1-v*.57);rect(hue[j%4],center[0]+Math.cos(a)*d,center[1]+Math.sin(a)*d,1+j%2,1.7);}}
   g.globalAlpha=1;
  }
  if(t>=6.04&&t<7.84){
   const q=s.bridgeScreen??{x:.64,y:.50},cx=q.x*W,cy=q.y*H-margin;
   const pull=clamp((t-6.04)/1.80),tail=1-ease((t-7.60)/.24);
   for(let j=0;j<(reduced?8:28);j++){
    const a=sample(j+43)*Math.PI*2;
    const d=(1-(sample(j+21)+pull*(1.15+sample(j+57)*.7))%1)**1.7;
    const dx=Math.cos(a)*W*.72*d,dy=Math.sin(a)*H*.71*d;
    const len=.018+d*.085;
    g.globalAlpha=tail*(.28+sample(j+9)*.32)*(1-d*.7);
    poly(null,[[cx+dx,cy+dy],[cx+dx*(1+len),cy+dy*(1+len)]],hue[j%4],1+j%3*.45);
   }
   g.globalAlpha=1;
  }
  if(t>=7.75&&t<8.23){
   const q=s.bridgeScreen??{x:.64,y:.50},cx=q.x*W,cy=q.y*H-margin;
   const a=ease((t-7.75)/.055)*(1-ease((t-7.805)/.40));
   const span=Math.min(W,H),r=span*(.055+.285*ease((t-7.75)/.24));
   const gl=g.createRadialGradient(cx,cy,1,cx,cy,Math.max(2,r));
   gl.addColorStop(0,'#fff2fd');gl.addColorStop(.14,'#ffb1ffed');
   gl.addColorStop(.42,'#ed28cabe');gl.addColorStop(.70,'#514aff93');gl.addColorStop(1,'#2c7dff00');
   g.save();g.globalAlpha=a*(reduced?.49:.88);rect(gl,cx-r,cy-r,2*r,2*r);
   for(const [color,f,alpha] of [['#498aff',1,.84],['#ff45d4',.77,1],['#fff2fd',.43,1]]){
    const l=span*(.065+.17*a)*f,k=l*.19;
    g.globalAlpha=a*alpha*(reduced?.59:.88);
    poly(color,[[cx,cy-l],[cx+k,cy-k],[cx+l*1.10,cy],[cx+k,cy+k],[cx,cy+l],[cx-k,cy+k],[cx-l*1.10,cy],[cx-k,cy-k]]);
   }
   g.restore();
  }
  if(t>8.12){const u=ease((t-8.12)/.22);g.globalAlpha=u;rect('#100e21',0,-margin,W,H);g.globalAlpha=1;}
 }
 return {lair,reprise,knobImage,near};
}
