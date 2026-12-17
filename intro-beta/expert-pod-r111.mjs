const TAU=Math.PI*2;
const clip=(v)=>Math.max(0,Math.min(1,v));
const sd=(x)=>{x=clip(x);return x*x*(3-2*x)};
const seq=(i)=>((Math.imul(i+3,2654435761)>>>0)/4294967296);
export const POD_EJECT=1.96, POD_BLAST=1.82;
export function expertPodPose(age,source){
 const u=sd((age-.40)/1.44),h=1-Math.exp(-Math.max(0,age-1.6)*2.1);
 return {x:source+(151-source)*u-28*Math.sin(Math.PI*u)+h*Math.sin((age-1.6)*1.13)*9,
         y:137+39*u+h*Math.sin((age-1.6)*2)*3,
         size:.50+.40*u,angle:.19*Math.sin(Math.PI*u)+.045*h*Math.sin(age*2)};
}
function shape(g,p,fill,stroke,width=1){
 g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function line(g,p,c,w=1){
 g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
 g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function gradient(g,x0,y0,x1,y1,stops){const a=g.createLinearGradient(x0,y0,x1,y1);stops.forEach(([x,c])=>a.addColorStop(x,c));return a;}
function aura(g,x,y,r,color){const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'#0000');g.fillStyle=a;g.fillRect(x-r,y-r,r*2,r*2);}
const glass=[[-13,-12],[-9,-19],[8,-19],[13,-13],[12,7],[8,12],[-8,12],[-12,7]];
export function hitsExpertPod(shot,q){
 const c=Math.cos(q.angle),s=Math.sin(q.angle),dx=(shot.x-q.x)/q.size,dy=(shot.y-q.y)/q.size;
 return ((dx*c+dy*s)/24)**2+((-dx*s+dy*c-9)/43)**2<1;
}
export function paintExpertPod(g,q,age,cast,targetable){
 const eject=clip((age-.40)/1.44);
 g.save();g.translate(q.x,q.y);g.rotate(q.angle);g.scale(q.size,q.size);
 g.lineJoin='round';
 if(eject<1 && eject>0){
  const flame=(1-eject)*27;
  aura(g,0,-29,24,'#ffb34e8d');
  shape(g,[[-8,-24],[-6,-31],[-5,-38-flame*.55],[0,-35-flame],[4,-42-flame*.38],[8,-27]],'#d978a5','#f6ad99');
  shape(g,[[-5,-24],[-2,-33-flame*.57],[1,-28-flame*.82],[5,-26]],'#fff1ab','#ffaa59');
 }
 aura(g,0,12,53,'#b0306840');
 const brass=gradient(g,-24,0,24,0,[[0,'#6c2d21'],[.17,'#e2a04b'],[.35,'#ffd891'],[.52,'#965129'],[.68,'#fac06a'],[.88,'#c77638'],[1,'#5d2435']]);
 const enamel=gradient(g,-16,-25,16,30,[[0,'#8e314a'],[.26,'#471525'],[.6,'#851a38'],[1,'#280f27']]);
 for(const s of [-1,1]){
  g.save();g.scale(s,1);
  shape(g,[[13,-21],[20,-16],[24,-1],[23,25],[18,37],[13,41]],'#220d24','#100a1a',2.4);
  shape(g,[[14,-20],[18,-16],[21,-2],[20,24],[17,33],[14,36]],brass,'#ffdc9b',.8);
  shape(g,[[16,-16],[19,-11],[19,23],[16,30],[16,18]],'#5b2335','#b46244',.8);
  line(g,[[21,-5],[21,7],[20,17],[20,24]],'#ffd390',1.25);
  shape(g,[[17,-7],[20,-3],[17,1],[15,-3]],'#ee436b','#ffad9e',.6);
  g.restore();
 }
 const frame=[[-9,-29],[9,-29],[17,-20],[18,17],[15,38],[10,49],[5,56],[-5,56],[-10,49],[-15,38],[-18,17],[-17,-20]];
 shape(g,frame,brass,'#1c1021',2.4);
 shape(g,[[-7,-25],[7,-25],[14,-18],[15,18],[12,37],[8,46],[4,52],[-4,52],[-8,46],[-12,37],[-15,18],[-14,-18]],enamel,'#ffb96a',1.15);
 shape(g,[[-9,-24],[9,-24],[16,-15],[15,9],[9,16],[-9,16],[-15,9],[-16,-15]],'#31182c','#ffda91',1.3);
 shape(g,glass,'#14283d','#92654d',1.1);
 g.save();shape(g,glass);g.clip();
 g.fillStyle=gradient(g,0,-19,0,13,[[0,'#203d58'],[.65,'#304154'],[1,'#0e1223']]);g.fillRect(-14,-20,28,34);
 line(g,[[-11,-14],[-9,9]],'#51889a',.9);
 if(cast?.complete&&cast.naturalWidth){
  // First seated cel, the original face, ears, and beard centered in the glass.
  g.drawImage(cast,94,4,73,80,-11+Math.sin(age*1.1)*.30,-16,22,24);
 }
 g.fillStyle=gradient(g,-13,-18,13,14,[[0,'#95dfff38'],[.47,'#ffffff00'],[.74,'#18314f00'],[1,'#203b636e']]);
 g.fillRect(-14,-20,28,34);
 line(g,[[-12,-11],[-6,-18],[6,-18]],'#b2e3e3a8',.8);
 line(g,[[11,-13],[10,-5],[8,-2]],'#d0f9f67d',.8);
 line(g,[[-11,9],[6,11],[12,6]],'#72bbc2a1',.88);
 g.restore();
 // The longer lower pressure hull gives the seated passenger legroom.
 shape(g,[[-10,17],[10,17],[12,27],[9,39],[5,46],[-5,46],[-9,39],[-12,27]],'#47152b','#d99053',.85);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  line(g,[[13,18],[12,32],[8,43],[4,49]],'#ffc071',1.25);
  line(g,[[11,22],[7,25],[7,31],[10,30]],'#c67e53',.8);
  line(g,[[7,40],[5,44],[3,45]],'#fac180',.7);
  g.fillStyle='#ffcd89';g.fillRect(10,33,1.3,1.6);g.restore();
 }
 line(g,[[-7,47],[-3,50],[3,50],[7,47]],'#fbc381',.95);
 g.save();g.translate(0,8);
 shape(g,[[0,14],[7,19],[0,26],[-7,19]],'#390f26','#ffc778',1);
 shape(g,[[0,16],[5,19],[0,23],[-5,19]],'#df2e57','#fff1ad',.62);
 line(g,[[0,17],[-3,19],[-1,20]],'#ffc9b1',.82);g.restore();
 for(const x of [-10,10]){
  g.fillStyle='#ffe0a2';g.fillRect(x-1,-23,2,2);
  g.fillStyle='#fca552';g.fillRect(x-1,15,2,2);
 }
 if(targetable){
  const k=30+Math.sin(age*5)*2;
  for(const s of [-1,1])line(g,[[s*(k-6),-24],[s*k,-24],[s*k,-15]],'#ffdd9c',.85);
  for(const s of [-1,1])line(g,[[s*(k-6),43],[s*k,43],[s*k,34]],'#ffdd9c',.85);
 }
 g.restore();
}
export function paintExpertPodBlast(g,q,t){
 g.save();g.translate(q.x,q.y);g.lineJoin='round';
 const u=clip(t/POD_BLAST),ember=1-u;
 if(t<.74){
  const q=clip(t/.74),a=(1-q)**1.4;
  g.globalAlpha=a;aura(g,0,0,37+63*q,'#ff6647ad');
  for(let j=0;j<3;j++){
   const k=clip((t-j*.065)/(.55-j*.05));if(k<=0||k>=1)continue;
   const r=(10+57*k)*(1-j*.19);
   const p=Array.from({length:28},(_,i)=>{const a=i/28*TAU+j*.24;const d=r*(i%2?(.52+seq(i+j*84)*.21):(.85+seq(i+j*63)*.28));return [Math.cos(a)*d,Math.sin(a)*d*(.74+j*.13)];});
   shape(g,p,['#da465d','#ff8a40','#ffe78e'][j],['#ff9b72','#ffd38d','#fff8d4'][j],1.35);
  }
  g.globalAlpha=(1-q)*.8;g.strokeStyle='#ffcb9c';g.lineWidth=1.25;g.beginPath();g.ellipse(0,0,8+94*q,6+70*q,.29,0,TAU);g.stroke();
 }
 for(let i=0;i<32;i++){
  const a=seq(i*7)*TAU,v=(29+seq(i*11)*74),d=5+t*v;
  const x=Math.cos(a)*d,y=Math.sin(a)*d;
  const heat=Math.max(0,1-t/(.57+seq(i*13)*1.24));if(!heat)continue;
  const r=1+seq(i*17)*3.3;
  g.globalAlpha=.88*heat;
  line(g,[[x,y],[x-Math.cos(a)*(4+10*heat),y-Math.sin(a)*(4+10*heat)]],i%4?'#ff8b57':'#fff0b0',.7+i%3*.45);
  if(i<14){
   g.save();g.translate(x,y);g.rotate(a+t*(i%2?-4:4));
   shape(g,[[-r,-r*.55],[r*.75,-r],[r*1.35,r*.45],[-r*.29,r*.82]],['#703040','#c98850','#b52d57'][i%3],'#ffbc7b',.68);
   g.restore();
  }
 }
 if(t<.115){g.globalAlpha=clip(1-t/.115)*.92;aura(g,0,0,40,'#fffbdd');line(g,[[-33,0],[33,0]],'#fff3c4',1.65);}
 if(ember>0&&t>.42&&t<1.46){g.globalAlpha=.38*ember;aura(g,0,0,21,'#eb5571');}
 g.restore();
}
