const TAU=Math.PI*2;
const records=new WeakMap();
function seeded(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
function disc(g,ink,x,y,r){
 g.fillStyle=ink;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
}
function gradient(g,x0,y0,r0,x1,y1,r1,stops){
 const q=g.createRadialGradient(x0,y0,r0,x1,y1,r1);
 for(const [p,c] of stops)q.addColorStop(p,c);
 return q;
}
function polygon(g,ink,pts){
 g.fillStyle=ink;g.beginPath();g.moveTo(...pts[0]);
 for(const p of pts.slice(1))g.lineTo(...p);
 g.closePath();g.fill();
}
export function paintPorthole(texture,w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const g=canvas.getContext('2d'),rnd=seeded(918273);
 g.fillStyle=gradient(g,w*.5,h*.48,15,w*.5,h*.5,w*.62,[[0,'#100a19'],[.56,'#080710'],[1,'#02040b']]);g.fillRect(0,0,w,h);
 // Tiny pinpricks of light, without any second large shape in the window.
 for(let i=0;i<100;i++){
  const x=rnd()*w,y=rnd()*h,r=.24+rnd()**3*.62;
  g.globalAlpha=.22+rnd()*.62;disc(g,i%9===0?'#ecc8af':i%4===0?'#a7c7e4':'#e5e3ec',x,y,r);
 }
 g.globalAlpha=1;
 const x=w*.5,y=h*.49,r=w*.181;
 g.fillStyle=gradient(g,x,y,r*.58,x,y,r*2.08,[[0,'rgba(255,176,98,.78)'],[.32,'rgba(236,96,44,.39)'],[.57,'rgba(187,37,44,.14)'],[1,'rgba(120,18,44,0)']]);g.fillRect(0,0,w,h);
 for(let j=0;j<12;j++){
  const a=j/12*TAU+(rnd()-.5)*.24,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;
  const f=r*(.07+rnd()*.16);
  disc(g,gradient(g,px,py,0,px,py,f,[[0,'rgba(255,144,65,.56)'],[1,'rgba(255,72,37,0)']]),px,py,f);
 }
 // Reuse the original red-orange sun's hot center and deep copper limb.
 const sun=gradient(g,x-r*.145,y-r*.11,r*.086,x,y,r,[[0,'#fff6dc'],[.38,'#ffe294'],[.72,'#f97316'],[.92,'#c2410c'],[1,'#7c2d12']]);
 disc(g,sun,x,y,r);
 g.save();g.beginPath();g.arc(x,y,r-.65,0,TAU);g.clip();
 for(let j=0;j<410;j++){
  const a=rnd()*TAU,d=Math.sqrt(rnd())*r;
  const px=x+d*Math.cos(a),py=y+d*Math.sin(a),rs=.7+rnd()*3;
  g.globalAlpha=.024+rnd()*.1;
  disc(g,j%4===0?'#fff5b0':'#ba301c',px,py,rs);
 }
 g.restore();
 g.fillStyle=gradient(g,w*.5,h*.5,w*.38,w*.5,h*.5,w*.5,[[0,'rgba(0,0,0,0)'],[1,'rgba(3,5,12,.52)']]);g.fillRect(0,0,w,h);
 records.set(texture,{canvas,w,h,ctx:texture.getContext(),last:-Infinity});
 paintDebris(texture,0);
}
const FRAGMENTS=[
 // x, y, size, slow relative motion, resting roll, angular drift, silhouette
 [.08,.32,10,.020,-.35,.17,0],[.45,.14,6,.026,.29,.12,2],[.76,.24,11,.018,-.43,.11,1],
 [.27,.72,8,.021,.61,.09,2],[.75,.74,12,.016,-.3,.16,0],[.53,.85,7,.025,.75,.10,1],
 [.07,.57,6,.020,-.62,.15,1]
];
export function paintDebris(texture,time){
 const r=records.get(texture);
 if(!r||(time>=r.last&&time-r.last<1/15))return;
 if(r.start===undefined)r.start=time;
 r.last=time;const elapsed=time-r.start,{ctx:g,w,h,canvas}=r;
 g.drawImage(canvas,0,0);
 for(const [u,v,size,speed,roll,spin,shape] of FRAGMENTS){
  const px=((u+elapsed*speed+.08)%1.16+1.16)%1.16-.08,py=v+(px-u)*.13;
  g.save();g.translate(px*w,py*h);g.rotate(roll+Math.sin(elapsed*spin+u*5)*.36);g.scale(size/10,size/10);
  // Tumbled hull/solar panel chips, not stars or planets.
  if(shape===0){
   polygon(g,'#1c2435',[[-6,-2],[-3,-4],[4,-3],[6,0],[2,2],[.5,4],[-5,3]]);
   polygon(g,'#8a6154',[[-6,-2],[-3,-4],[4,-3],[1,-1],[-3,0]]);
   polygon(g,'#45526c',[[-3,0],[1,-1],[6,0],[2,2],[-5,3]]);
   polygon(g,'#6d6f7a',[[0,0],[3,-.4],[2,1.3],[0,1.7]]);
  }else if(shape===1){
   polygon(g,'#1b2439',[[-6,-2],[4,-3],[6,-.5],[3,2],[-5,2.4]]);
   polygon(g,'#405b78',[[-5,-1.7],[3,-2.5],[4.3,-1.2],[1,1],[-4.5,1.5]]);
   g.strokeStyle='#7d685e';g.lineWidth=.55;
   g.beginPath();g.moveTo(-2,-2);g.lineTo(-1,1.4);g.moveTo(1,-2);g.lineTo(1.7,.3);g.stroke();
  }else{
   polygon(g,'#303343',[[-4,-2],[1,-3],[4,-1],[2,2],[-2,2.5]]);
   polygon(g,'#8b6656',[[-4,-2],[1,-3],[4,-1],[0,-.8]]);
  }
  g.restore();
 }
 texture.update();
}
export function patchPorthole(s,replaceOnce){
 const start='a=i.getContext();a.imageSmoothingEnabled=!0;',tail='i.update(),i.updateSamplingMode(K.TRILINEAR_SAMPLINGMODE);let g=new U0(';
 const method=s.indexOf('buildSpacePortholeFromRef2229(){'),from=s.indexOf(start,method),to=s.indexOf(tail,from);
 if(method<0||from<0||to<0||to-from>5300)throw new Error('Demo 6 porthole drawing anchors changed');
 const source=s.slice(from,to);
 s=replaceOnce(s,source,'a=i.getContext();window.__twinVersePort.paintPorthole(i,n,r);');
 s=replaceOnce(s,'let n=1024,r=1024,i=new q0(`DeepUniversePortholeTex`','let n=512,r=512,i=new q0(`DeepUniversePortholeTex`');
 return replaceOnce(s,'this.portholeUniverseDisc.rotation.z=l*.012','window.__twinVersePort.paintDebris(this.portholeUniverseDisc.material.emissiveTexture,l)');
}
