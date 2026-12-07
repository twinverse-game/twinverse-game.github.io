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
 function lightning(pts,t,ink,outline){
  const q=pts.map(([x,y],i)=>i===0||i===pts.length-1?[x,y]:[x+Math.sin(t*22+i*12)*3,y+Math.cos(t*18+i*47)*2]);
  poly(null,q,outline,reduced?2:4);poly(null,q,ink,1);
 }
 function reprise(s,W,H,margin){
  const t=s.stageTime;
  g.clearRect(0,-margin,W,H);
  const t0=ease(t/.54);
  if(t0<1){g.globalAlpha=1-t0;rect('#121021',0,-margin,W,H);g.globalAlpha=1;}
  if(t>1.82&&t<3.41){
   const Y=H*.49-margin,center=[W*.56,Y],reach=ease((t-1.82)/.96),tail=ease((3.41-t)/.35);
   const from=(origin,p)=>[...p.map(([x,y])=>[mix(origin[0],x,reach),mix(origin[1],y,reach)])];
   g.globalAlpha=tail;
   lightning(from([W*.05,Y+H*.23],[[W*.05,Y+H*.23],[W*.26,Y+H*.13],[W*.21,Y+H*.10],[W*.40,Y+H*.09],[W*.38,Y+3],center]),t,'#fff9ed','#bbbaca');
   lightning(from([W*.99,Y-H*.28],[[W*.99,Y-H*.28],[W*.77,Y-H*.16],[W*.82,Y-H*.12],[W*.69,Y-H*.07],[W*.73,Y-2],center]),t,'#fff1c8','#f087ee');
   if(t>2.70&&t<2.96){const k=ease((t-2.70)/.12)*(1-ease((t-2.86)/.10));g.globalAlpha=k*(reduced?.39:.70);rect('#fff3ed',0,-margin,W,H);}
   if(t>=2.78){for(let j=0;j<25;j++){const v=clamp((t-2.78)*2.1),a=sample(j)*6.283,d=v*(12+sample(j+43)*53);g.globalAlpha=tail*(1-v*.57);rect(hue[j%4],center[0]+Math.cos(a)*d,center[1]+Math.sin(a)*d,1+j%2,1.7);}}
   g.globalAlpha=1;
  }
  if(t>=6.20&&t<8.30){
   const s0=ease((t-6.20)/2);g.globalAlpha=(1-s0)*.62;
   for(let j=0;j<19;j++){const x=sample(j+21)*W,y=sample(j+45)*H-margin;poly(null,[[x,y],[mix(x,W*.53,s0*.52),mix(y,H*.59-margin,s0*.52)]],hue[j%4],1);}
   g.globalAlpha=1;
  }
  if(t>7.86){const u=ease((t-7.86)/.45);g.globalAlpha=u;rect('#100e21',0,-margin,W,H);g.globalAlpha=1;}
 }
 return {lair,reprise,knobImage,near};
}
