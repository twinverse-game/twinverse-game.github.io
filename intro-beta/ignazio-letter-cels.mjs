const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
const mix=(a,b,t)=>a+(b-a)*t;
const PALETTE={ink:'#201929',shadow:'#37303a',light:'#baaa8c',tan:'#776955',skin:'#bd7455',skinLight:'#de9b73',jeans:'#4c5151',denim:'#6b7065'};
export function drawLetterCel(g,heads,{frame,dir,viewAngle,w,h,project}){
 const c=PALETTE,t=frame/18,seat=ease((t-.30)/.69),arms=ease((t-1.02)/.50),writing=t>=1.55;
 const lean=seat*.045+arms*.085+Math.sin(t*5)*.008*arms;
 const hY=mix(.92,.467,seat),kn=mix(.46,.395,seat),shoulder=hY+.31;
 const A=Math.cos(viewAngle),S=Math.sin(viewAngle);
 // Authored local body, cuff, knee and shoe contours; the old atlas supplies only hair/face identity.
 const P=(u,y,v)=>[w*.5+(u*A+v*S)*w/1.60,h-(y+(u*S-v*A)*.11)*h/1.62];
 const foreground=(u,y,v)=>{const a=P(u,y,v);if(!project||v<.10||arms<.06)return a;const b=project(u,y,v),k=ease((v-.10)/.44)*arms;return b?[mix(a[0],b[0],k),mix(a[1],b[1],k)]:a;};
 const shape=(draw,fill,edge=c.ink,weight=3)=>{
  g.beginPath();draw();
  if(fill){g.fillStyle=fill;g.fill();}
  if(edge){g.strokeStyle=edge;g.lineWidth=weight;g.lineJoin='round';g.lineCap='round';g.stroke();}
 };
 const poly=(pts,fill,edge,weight,point=P)=>shape(()=>{pts.forEach((v,i)=>{const [x,y]=point(...v);i?g.lineTo(x,y):g.moveTo(x,y);});g.closePath()},fill,edge,weight);
 const ellipse=(X,Y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(X,Y,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2);g.fill();};
 function fabric(pts,flipped=false,point=P){
  poly(pts,c.tan,c.ink,3.8,point);
  g.save();g.clip();
  const shift=Math.round(P(0,shoulder,lean)[0]%12);
  for(let x=shift;x<w;x+=12){g.fillStyle=flipped?'#332b32':'#403536';g.fillRect(x,0,4,h);g.fillStyle='#b8aa8a99';g.fillRect(x+4,0,2,h);}
  for(let y=0;y<h;y+=10){g.fillStyle='#d2bf966e';g.fillRect(0,y,w,3);g.fillStyle='#30293299';g.fillRect(0,y+3,w,2);}
  g.restore();
  poly(pts,null,'#30252d',2,point);
 }
 function leg(d){
  const hip=d*.093,knee=d*.108,shoe=d*(.115+seat*.012),front=.09+.26*seat;
  poly([[hip-.070,hY+.026,0],[hip+.069,hY+.020,0],[knee+.062,kn+.059,front],[knee+.064,kn-.015,front+.022],[shoe+.050,.087,front+.01],[shoe-.05,.069,front+.01],[knee-.050,kn-.024,front-.030],[knee-.054,kn+.040,front-.028]],c.jeans,c.ink,3.8);
  poly([[hip-.041,hY,0],[knee-.029,kn+.039,front],[knee-.015,kn-.014,front+.013],[shoe-.025,.119,front+.012],[shoe-.044,.140,front-.015]],c.denim,null);
  poly([[shoe-.06,.108,front],[shoe+.060,.107,front],[shoe+.064,.052,front+.132],[shoe+.040,.019,front+.152],[shoe-.064,.022,front+.132],[shoe-.072,.042,front-.010]],'#3c3536',c.ink,3.3);
  poly([[shoe-.060,.027,front],[shoe+.052,.033,front],[shoe+.063,.037,front+.136],[shoe+.045,.016,front+.156],[shoe-.061,.017,front+.132]],'#d2bda5',c.ink,2.2);
 }
 function arm(d){
  const shoulderX=d*.151,elbowX=d*mix(.192,.153,arms),wristX=d*mix(.173,.095,arms);
  const tick=writing&&((frame+d*2+32)%4+4)%4===0?.016:0;
  const eY=mix(shoulder-.19,shoulder-.071,arms),wY=mix(shoulder-.35,.931-tick,arms);
  const eZ=mix(.040,.348,arms)+lean*.48,wZ=mix(.05,.705,arms),side=d*(.026+.01*arms);
  const sleeve=[[shoulderX-.054,shoulder+.016,lean],[shoulderX+.053,shoulder+.002,lean],[elbowX+.043,eY+.028,eZ],[elbowX-.042,eY+.007,eZ]];
  const knuckleY=wY+.005+(writing?Math.sin(frame*1.9+d)*.006:0);
  poly([[elbowX-.034,eY+.029,eZ],[elbowX+.033,eY+.023,eZ],[wristX+.026,wY+.014,wZ],[wristX+side,knuckleY,wZ+.041],[wristX+side-.017,knuckleY-.020,wZ+.064],[wristX-.021,wY-.012,wZ],[elbowX-.025,eY-.022,eZ]],c.skin,c.ink,3.3,foreground);
  poly([[elbowX-.013,eY+.01,eZ],[wristX-.010,wY+.010,wZ],[wristX+side*.7,knuckleY+.006,wZ+.042],[wristX-.019,wY-.004,wZ]],c.skinLight,null,1,foreground);
  fabric(sleeve,false,foreground);
  poly([[elbowX-.042,eY+.02,eZ],[elbowX+.044,eY+.03,eZ],[elbowX+.043,eY+.005,eZ+.014],[elbowX-.039,eY-.001,eZ+.014]],'#9a8870',c.ink,2,foreground);
 }
 const side=S<0?-1:1;
 leg(-side);leg(side);arm(-side);
 fabric([[-.169,shoulder+.013,lean],[-.090,shoulder+.061,lean],[.084,shoulder+.062,lean],[.167,shoulder+.018,lean],[.124,hY+.027,0],[.110,hY-.030,0],[-.116,hY-.028,0],[-.131,hY+.028,0]],A<0);
 if(A>.13){
  poly([[-.052,shoulder+.035,lean+.025],[.055,shoulder+.032,lean+.025],[.045,hY-.02,.041],[-.043,hY-.024,.041]],'#35323b','#30252d',2.4);
  poly([[-.049,shoulder+.054,lean],[.045,shoulder+.051,lean],[.034,shoulder-.012,lean+.037],[0,shoulder-.030,lean+.037],[-.036,shoulder-.01,lean+.037]],c.skinLight,c.ink,2.5);
 }
 arm(side);
 // Inked source face remains the same Ignazio from all eight exploration angles.
 const [X,Y]=P(0,shoulder+.071,lean+.020);
 g.imageSmoothingEnabled=false;
 g.drawImage(heads,dir*215+51,63,113,74,X-30,Y-61,60,62);
 if(writing&&A>.25){ellipse(X+4,Y-5,1.3,1.1,'#eed0a6');}
}
