const W=320,H=240;
const mix=(a,b,t)=>a+(b-a)*t, unit=v=>Math.max(0,Math.min(1,v));
const ease=t=>unit(t)**2*(3-2*unit(t));
const seed=i=>{const x=Math.sin(i*81.178+32.718)*43758.5453;return x-Math.floor(x);};
const stars=Array.from({length:104},(_,i)=>[seed(i)*W,seed(i+400)*H,seed(i+800)]);
const bolts=[[10,203],[92,175],[125,182],[154,116],[188,125],[254,53],[279,65],[317,11]];
export function makeMissionArt(canvas,reduced){
 canvas.width=W;canvas.height=H;
 const g=canvas.getContext('2d',{alpha:false});
 const sprites=['idle','walk','actions'].map(k=>{const i=new Image();i.src=new URL('../demo-6/assets/evy-arcade-r1-'+k+'.webp',import.meta.url);return i;});
 const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};
 const poly=(c,p,edge=null,lw=1)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(Math.round(x),Math.round(y)):g.moveTo(Math.round(x),Math.round(y)));if(c){g.closePath();g.fillStyle=c;g.fill();}if(edge){g.lineJoin='bevel';g.lineCap='square';g.strokeStyle=edge;g.lineWidth=lw;g.stroke();}};
 const oval=(c,x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill();};
 const label=(s,x,y,sz=8,c='#e8f4ec',align='left')=>{g.font='bold '+sz+'px monospace';g.textAlign=align;g.fillStyle=c;g.fillText(s,x,y);};
 const bar=(x,y,w,frac,color)=>{rect('#0c101b',x,y,w+2,5);rect('#4e5262',x+1,y+1,w,3);if(frac>0)rect(color,x+1,y+1,w*frac,3);};
 function space(time=0,speed=0){
  const v=g.createLinearGradient(0,0,250,240);v.addColorStop(0,'#101129');v.addColorStop(.42,'#19152e');v.addColorStop(1,'#080e20');rect(v,0,0,W,H);
  for(const [x,y,z] of stars){const s=z>.93?2:1,yy=(y+time*(1+z)*speed)%H;rect(z>.8?'#d9badd':z>.46?'#677ba4':'#4a4065',x,yy,s,s);}
 }
 function panel(x,y,w,h,base='#30374b',top='#61748a',dark='#151a2a'){
  poly(base,[[x,y+4],[x+5,y],[x+w-5,y],[x+w,y+5],[x+w,y+h],[x,y+h]],dark,1);poly(null,[[x+2,y+h-1],[x+2,y+5],[x+6,y+1],[x+w-6,y+1]],top,1);
 }
 function station(x,y,k=1){
  g.save();g.translate(x,y);g.scale(k,k);
  poly('#19182e',[[-86,2],[-38,-15],[-25,-35],[24,-39],[43,-24],[67,-14],[76,4],[32,15],[9,27],[-52,21]],'#78528f',2);
  poly('#342744',[[-86,2],[-36,-9],[-21,-28],[22,-33],[36,-22],[61,-14],[72,-1],[32,8],[-44,14]],'#514462');
  for(let i=0;i<8;i++){const xx=i*15-62;rect(i%3?'#ee427c':'#ffb86a',xx,i%2?7:4,6,2);rect('#2e6a84',xx+2,i%2?-1:-4,7,1);}
  poly('#302e4b',[[-19,15],[8,16],[19,32],[-7,37],[-20,27]],'#704b78');rect('#d470ba',-9,28,17,3);g.restore();
 }
 function ship(x,y,k=1,burn=0){
  g.save();g.translate(x,y);g.scale(k,k);
  if(burn){const a=5+Math.sin(burn*55)*4;poly('#e54f77',[[-8,10],[-5,24+a],[0,17],[5,25+a],[8,10]]);poly('#fff797',[[-5,12],[-4,22+a],[0,16],[4,21+a],[5,12]]);}
  poly('#262536',[[0,-21],[8,-13],[10,-5],[18,4],[19,12],[12,16],[6,12],[-6,12],[-12,16],[-19,12],[-18,4],[-10,-5],[-8,-13]],'#080f1c',2);
  poly('#687f88',[[0,-19],[7,-10],[8,1],[16,5],[16,11],[11,12],[4,7],[0,9],[-7,7],[-13,12],[-17,10],[-15,5],[-8,0],[-7,-10]],'#9aa9a2');
  poly('#163b52',[[0,-13],[5,-7],[5,-1],[-5,-1],[-5,-7]],'#a4eee4');
  rect('#fdc45d',-14,6,4,2);rect('#fdc45d',10,6,4,2);rect('#872c58',-6,9,12,2);g.restore();
 }
 function deck(t){
  space(t);oval('#27223c',266,50,53,52);oval('#332546',266,47,51,48);poly(null,[[219,42],[236,29],[263,31],[279,27],[306,37]],'#583348',2);
  rect('#0c1527',0,94,W,14);rect('#647b8a',0,95,W,2);rect('#275266',0,101,W,3);
  for(let i=0;i<9;i++){const x=i*42-4;poly('#26273d',[[x,96],[x+13,96],[x+25,68],[x+25,58],[x+19,58],[x+15,72]],'#38394f');rect(i%2?'#f572a6':'#53d4dc',x+2,96,7,2);}
  poly('#353c53',[[0,105],[W,105],[W,223],[0,223]],'#202736');
  const v=g.createLinearGradient(0,106,0,224);v.addColorStop(0,'#4e5470');v.addColorStop(1,'#262b42');rect(v,0,106,W,114);
  for(let j=0;j<7;j++){const y=108+j*j*2.9;poly(null,[[0,y],[W,y]],j%2?'#393d53':'#5b5e74');}
  for(let j=-5;j<=5;j++)poly(null,[[160+j*29,105],[160+j*58,219]],'#262c42');
  poly(null,[[244,133],[281,133],[307,150],[310,171],[287,183],[241,183],[222,169],[225,150],[244,133]],'#7a7785',2);
  poly(null,[[230,153],[297,153],[299,167],[229,167]],'#b39272',2);
  rect('#191b30',0,220,W,20);rect('#757283',0,220,W,2);rect('#433650',0,228,W,2);
  for(let i=0;i<16;i++){const x=i*21;poly(i%3===0?'#e1af55':'#615264',[[x,221],[x+9,221],[x+15,225],[x+6,225]]);rect('#4b9eaa',x,233,6,1);}
  ship(271,145,1.08);panel(285,91,21,35,'#382c53','#866581');rect('#73edcf',290,100,10,5);rect('#3d806c',291,109,8,2);
 }
 function gaunt(x,y,ax,ay,c,h,rad=4){poly(null,[[x,y],[ax,ay]],'#140f22',rad+3);poly(null,[[x,y],[ax,ay]],c,rad);poly(null,[[x+1,y-1],[ax+1,ay-1]],h,1);}
 function thug(id,x,y,scale,face,t,{tell=0,hit=0,down=false,move=false,front=false,strike=0}={}){
  g.save();g.translate(x,y);g.scale(face*scale,scale);
  if(down){g.translate(0,-5);g.rotate(-1.30);}
  if(hit>0)g.translate(Math.round(Math.sin(hit*60)*2),0);
  const a=move?Math.sin(t*21)*5:0,l=Math.sin(t*6)*.8, lean=strike>0?Math.sin(strike/.28*Math.PI)*14:tell>0?-4:0;
  if(strike>0&&id==='raptor')g.translate(lean*.24,0);
  if(id==='raptor'){
   gaunt(-9,-16,-11-a,-1,'#384657','#78838c',7);gaunt(6,-16,10+a,-1,'#4f6269','#8d9996',7);
   poly('#20272f',[[-19,-1],[-7,-5],[-3,0],[-4,2],[-20,2]],'#12131a');poly('#384653',[[4,-3],[13,-4],[17,0],[17,2],[4,2]],'#12131a');
   poly('#677260',[[-17,-19],[-31,-12],[-35,-15],[-29,-21],[-13,-28]],'#182324',2);
   for(const side of [-1,1]){const n=side*12;poly('#382a42',[[n-6,-37],[n-7,-53],[n-5,-60],[n+5,-61],[n+8,-56],[n+6,-39]],'#131321',2);poly('#7d687a',[[n-5,-55],[n+6,-55],[n+5,-50],[n-4,-50]],'#b0968d');rect(tell>0?'#ffcd58':'#c26758',n-2,-56,6,3);}
   poly('#38434b',[[-17,-40],[-8,-46],[9,-44],[18,-35],[11,-17],[-12,-17],[-18,-25]],'#1b2029',2);
   poly('#7a8a82',[[-13,-38],[-3,-43],[11,-37],[8,-30],[-12,-28]],'#a2a68a');
   poly('#94786d',[[-12,-25],[9,-29],[7,-22],[-10,-20]],'#4b3f4b');
   gaunt(-13,-34,-16+lean,-21+a,'#495761','#83948b',9);gaunt(13,-34,19+lean,-20-a,'#637274','#a8a89b',10);
   rect('#8a9d68',14+lean,-19-a,10,5);rect('#e0b374',16+lean,-13-a,6,1);
   const shift=front?0:4;g.translate(shift,l);
   poly('#7e9869',[[-13,-46],[-11,-57],[-2,-60],[9,-59],[15,-52],[21,-50],[22,-44],[13,-41],[4,-42],[-3,-38],[-11,-42]],'#20242a',2);
   poly('#6c7776',[[-14,-46],[-13,-57],[-7,-63],[6,-65],[14,-60],[16,-54],[8,-52],[0,-55],[-10,-48]],'#383b49',2);
   poly('#1a1725',[[-8,-54],[13,-54],[17,-51],[6,-49],[-8,-51]],'#675365');
   rect('#ffb749',-5,-53,front?19:16,1);
   poly(null,[[4,-46],[14,-45],[21,-46]],'#33293a');rect('#f3e8b6',16,-45,2,2);
  }else if(id==='shark'){
   gaunt(-5,-16,-8-a,-2,'#4392a0','#8dcacf',5);gaunt(6,-14,9+a,-3,'#41728f','#85b6c1',6);
   poly('#365074',[[-13,-2],[-5,-7],[-2,-3],[-1,1],[-14,1]],'#171b31');poly('#526e87',[[5,-4],[10,-5],[15,-1],[15,1],[4,1]],'#171b31');
   poly('#456377',[[-10,-26],[-25,-18],[-28,-11],[-20,-13],[-9,-19]],'#25243a',2);
   poly('#66a6ac',[[-10,-33],[-6,-38],[9,-37],[13,-32],[8,-16],[-8,-16]],'#20253a',2);
   poly('#b2cac1',[[5,-34],[12,-34],[8,-19],[1,-19]],'#6a8e95');
   for(let j=0;j<7;j++){const xx=j*3-10;poly(j%2?'#84a55c':'#457668',[[xx,-21],[xx+4,-22],[xx+4,-18],[xx+2,-12+(j%3)*2],[xx,-15]],'#427253');}
   poly('#5296a8',[[-14,-42],[-8,-52],[-2,-52],[2,-61],[7,-51],[10,-47],[19,-43],[19,-39],[10,-36],[-7,-37]],'#20243b',2);
   poly('#bccec3',[[0,-41],[17,-42],[19,-39],[12,-36],[1,-37]],'#214458');
   rect('#191b32',7,-46,3,2);rect('#ebcd86',8,-46,1,1);rect('#20354d',12,-41,6,1);rect('#ede4ca',14,-40,1,2);
   gaunt(-10,-30,-12,-18,'#578da0','#9ac0c3',5);gaunt(10,-30,20+lean,-24-a,'#5196a6','#a4c9c6',5);
   poly(null,[[17+lean,-23-a],[27+lean,-28-a],[36+lean,-29-a]],'#dfd7a4',2);
   for(let j=0;j<4;j++)poly(null,[[25+lean+j*2,-28-a],[25+lean+j*2,-25-a]],'#b9ab75');
  }else{
   if(move){oval('#508447',-16,0,18,3);rect('#a5c96a',-26,1,8,1);}
   poly('#614374',[[-19,-3],[-16,-12],[-9,-17],[-5,-28],[5,-33],[12,-28],[13,-16],[20,-10],[19,-4],[10,1],[-16,1]],'#231b35',2);
   poly('#9c617f',[[-12,-8],[-8,-12],[-2,-14],[11,-12],[17,-8],[13,-5],[-8,-2]],'#b67c94');
   for(let j=0;j<6;j++){const d=j-2.5,s=-4+3*d,u=l+Math.sin(t*5+j)*3;
    const es=[[s,-23],[s+d*3,-38],[s+d*5+lean,-51+Math.abs(d)*4+u],[s+d*7+lean,-47+Math.abs(d)*5+u]];
    poly(null,es,'#281a36',7);poly(null,es,j%2?'#a15982':'#c77296',4);
    if(j===0||j===5){poly(null,es.slice(1),'#667989',7);poly(null,es.slice(1),'#abb6a2',2);rect(tell>0?'#fbd07c':'#7be6d1',es[2][0]-2,es[2][1]-1,4,2);}
   }
   oval('#cf8eab',4,-24,8,9);rect('#352940',5,-26,6,2);rect('#ffec8c',8,-26,2,1);
  }
  g.restore();
 }
 function evy(s,x,y,k=1){
  const p=s.p,right=p.face>0,row=right?2:6,m=p.attack;
  const i=m?2:p.moving?1:0,im=sprites[i],sw=m?350:215,sh=373;
  g.save();g.translate(x,y);
  if(m&&!right)g.scale(-1,1);
  if(p.hit>0&&Math.floor(p.hit*22)%2)g.globalAlpha=.52;
  if(im.complete&&im.naturalWidth){
   const col=m?Math.min(3,Math.floor(m.t/.073)):p.moving?Math.floor(s.t*12)%6:row;
   const width=sw*51/373*k,height=51*k;
   g.drawImage(im,col*sw,(m?7:p.moving?row:0)*sh,sw,sh,-width/2,-height+3,width,height);
  }else{
   poly('#412e58',[[-8,-27],[7,-27],[11,-11],[8,-1],[3,-1],[1,-9],[-3,-10],[-6,0],[-11,0],[-11,-7]],'#0c091a',2);
   poly('#ef4d9d',[[-8,-30],[-9,-42],[-3,-47],[6,-45],[11,-37],[6,-32],[-2,-32],[-3,-26]],'#412043');rect('#d9959d',0,-37,8,5);rect('#9beddc',1,-37,7,1);
  }
  if(m&&m.key==='b'&&m.t>.11&&m.t<.27){poly(null,[[12,-24],[25,-22],[31,-15],[22,-8]],'#7ee5d2',2);}
  g.restore();
 }
 function paper(s){
  const t=s.stageTime, p=ease((t-1.6)/2.52),r=ease((t-4.1)/.75);
  const v=g.createLinearGradient(0,0,W,H);v.addColorStop(0,'#262520');v.addColorStop(.52,'#6b5b3e');v.addColorStop(1,'#15141c');rect(v,0,0,W,H);
  for(let j=0;j<23;j++){const y=seed(j)*H;poly(null,[[0,y],[W,y+seed(j+30)*15]],'#a38a622c');}
  g.save();g.translate(160,mix(137,206,p));g.scale(mix(1,4.35,p),mix(1,4.35,p));
  panel(-113,-26,226,86,'#66665a','#aca088','#24231f');
  poly('#393c37',[[-105,8],[103,8],[112,56],[-110,56]],'#2a2926',2);
  poly('#262925',[[-90,8],[-74,-10],[75,-10],[95,8]],'#a3a293');
  for(let j=0;j<4;j++)for(let i=0;i<14;i++){const x=i*13-88+j*2,y=j*10+12;panel(x,y,10,7,'#252828','#888579','#131718');if(i%3!==0)rect('#bdb2a2',x+4,y+2,2,1);}
  rect('#ae9f83',-30,55,60,2);
  poly('#e5dfc6',[[-55,-78],[51,-78],[55,-13],[-52,-13]],'#b0a68d');
  for(let j=0;j<6;j++)rect('#d8d1b8',-46,-66+j*7,91,1);
  const text='THE TWIN VERSE'.slice(0,Math.max(0,Math.floor((t-1.02)*10)));
  label(text,-43,-55,8,'#39362d');if(t>2.65)label('CAPITOLO I'.slice(0,Math.floor((t-2.6)*11)),-43,-42,6,'#53463a');
  rect('#21252a',-71,-16,142,7);rect('#76786b',-68,-15,132,2);
  for(const k of [-1,1]){
   const q=Math.floor(t*13)+(k===1?2:0),dx=seed(q+150)*15,dy=seed(q+120)*8;
   g.save();g.scale(k,1);g.translate(dx,dy);
   poly('#3c4143',[[69,51],[84,35],[96,47],[129,78],[73,80]],'#21252a',2);
   poly('#a98772',[[62,23],[70,14],[75,14],[77,20],[72,27],[88,28],[92,36],[83,48],[70,51],[60,37],[50,32],[50,27],[55,25],[63,28]],'#513d3c',2);
   poly('#c4a58c',[[62,24],[69,17],[72,18],[70,27],[76,28],[83,33],[82,37],[64,34],[54,29]]);g.restore();
  }g.restore();
  if(t>3.74){g.globalAlpha=reduced?r*.57:r;rect('#fff9ec',0,0,W,H);g.globalAlpha=1;}
  if(s.beat==='rift'){
   const f=ease((t-4.23)/.9);
   poly('#381c48',[[0,201],[71,169],[110,174],[151,115],[179,117],[254,53],[276,61],[320,10],[320,mix(14,230,f)],[258,mix(61,205,f)],[185,mix(122,221,f)],[108,mix(181,233,f)],[0,mix(204,240,f)]]);
   poly(null,bolts,'#b086ed',reduced?2:5);poly(null,bolts,'#fff2dc',1);
   for(let j=0;j<32;j++){const x=seed(j+182)*W,y=seed(j+199)*H;rect(j%2?'#e5a9ed':'#ffce87',x,y,1+f*2,1);}
  }
 }
 function title(a,b){rect('#13172bd8',37,38,246,39);rect('#d9688f',37,38,246,1);label(a,160,55,10,'#fff3dc','center');if(b)label(b,160,68,6,'#abd0d9','center');}
 function controls(s,top=0,bottom=0){
  g.save();g.translate(0,top);
  const h=s.stage==='flight'?'EVY / VOLO':'EVY';
  rect('#101329e8',5,5,85,21);label(h,9,13,7,'#ffb2d8');bar(9,17,75,s.p.hp/100,'#e75b9c');
  if(s.stage==='fight'){
   for(const [i,e] of s.enemies.entries()){const x=103+i*71;label(e.name.toUpperCase(),x,13,6,e.hp?'#e4d7f0':'#85839f');bar(x,17,53,e.hp/e.max,'#ecad72');}
   label('CROCE MUOVE    A COLPISCE    B CALCIA',160,233+bottom-top,6,'#e9dfed','center');
  }
  if(s.stage==='boarding'){
   label('GO  >>>',304,111-top,12,Math.floor(s.t*5)%2?'#fff5b4':'#ffbb58','right');
   label(s.p.x>=276?'A · SALI SULLA NAVICELLA':'RAGGIUNGI LA NAVICELLA A DESTRA',160,233+bottom-top,7,'#fff1c7','center');
  }
  if(s.stage==='flight'){
   label('CROCE PILOTA   A SPARA   B SCHIVA',160,233+bottom-top,6,'#c7e4f2','center');
   label('BERSAGLI '+s.score,303,13,7,'#d7e8ee','right');
  }
  g.restore();
 }
 function home(s){
  const v=g.createLinearGradient(0,0,W,H);v.addColorStop(0,'#1c1c36');v.addColorStop(.63,'#30263e');v.addColorStop(1,'#11192a');rect(v,0,0,W,H);
  poly('#41445d',[[37,61],[278,61],[306,112],[272,168],[45,168],[15,111]],'#657b8c',2);
  poly('#253248',[[49,72],[265,72],[287,112],[257,151],[56,151],[34,112]],'#1b2233',2);
  poly('#515364',[[17,112],[44,155],[273,155],[304,112],[320,193],[0,193]],'#575167');
  for(let i=0;i<9;i++)poly(null,[[44+i*28,156],[7+i*39,194]],'#333649');
  panel(157,82,89,55,'#1e2134','#587886');
  g.save();g.beginPath();g.ellipse(202,109,35,23,0,0,7);g.clip();rect('#120e24',166,85,72,48);
  for(let j=0;j<20;j++)rect('#a28fb6',169+seed(j)*67,87+seed(j+32)*44,1,1);
  oval('#7d3a63',215,107,14,14);oval('#e48a72',216,106,12,12);rect('#864357',204,108,23,3);g.restore();
  panel(48,131,75,31,'#645665','#a08391');rect('#ad6b8c',52,134,67,13);rect('#deb1a6',55,136,18,8);
  panel(249,125,23,43,'#2d3747','#5c7388');rect('#87e1c8',253,130,13,3);rect('#8d4c82',255,137,9,19);
  poly(null,[[57,151],[148,151],[154,155]],'#c970a8',2);poly(null,[[245,153],[261,153],[285,124]],'#7ebfc3',2);
  const x=mix(38,120,ease(s.stageTime/.83));oval('#1d2434',x,169,12,3);
  evy({...s,p:{...s.p,face:1,moving:s.stageTime<.83,attack:null}},x,169,1.12);
  rect('#111828',0,196,W,44);
  label('STAZIONE RESIDENZIALE',160,210,8,'#d7e3ed','center');
  label('FINE ANTEPRIMA   ·   A: RIVEDI LA SCENA',160,226,6,'#a8cbd8','center');
  const fade=1-ease(s.stageTime/.64);g.globalAlpha=fade;rect('#101126',0,0,W,H);g.globalAlpha=1;
 }
 function explosion(x,y,k,t){
  for(let j=0;j<37;j++){
   const tt=unit(t*1.7-seed(j)*.42),angle=seed(j+44)*6.283,dist=(13+seed(j+17)*75)*tt*k;
   const xx=x+Math.sin(angle)*dist,yy=y+Math.cos(angle)*dist*.8,rr=Math.max(1,(2+seed(j+8)*11)*(1-tt)*k);
   if(tt>0&&tt<1){oval(j%4===0?'#fff5a7':j%3===0?'#d94764':'#f19545',xx,yy,rr,rr*.8);rect('#ffdda5',xx,yy,rr*.32,1);}
  }
 }
 return s=>{
  const paperMode=canvas.hasAttribute('data-paper'),ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  const hh=!paperMode&&ratio>0?Math.round(Math.max(H,Math.min(640,W/ratio))):H;
  if(canvas.height!==hh)canvas.height=hh;
  const margin=(hh-H)/2;
  g.setTransform(1,0,0,1,0,margin);g.globalAlpha=1;g.imageSmoothingEnabled=false;
  if(margin>0){
   const b=g.createLinearGradient(0,-margin,0,hh-margin);b.addColorStop(0,'#14152c');b.addColorStop(.4,'#19152e');b.addColorStop(.65,'#201e35');b.addColorStop(1,'#111528');
   rect(b,0,-margin,W,hh);
   for(const [x,y,z] of stars){if(y<H/2)rect(z>.87?'#b18fb7':'#4e4b74',x,-margin+(y/(H/2))*margin,1,1);if(s.stage==='flight'&&y>H/2)rect('#4e5676',x,H+(y-H/2)/(H/2)*margin,1,1);}
   if(s.stage==='fight'||s.stage==='boarding'){
    const deckBase=g.createLinearGradient(0,H,0,H+margin);deckBase.addColorStop(0,'#27263c');deckBase.addColorStop(1,'#101427');rect(deckBase,0,H,W,margin);
    rect('#4e3c56',0,H+2,W,2);rect('#2f3c55',0,H+6,W,1);
   }
  }
  const t=s.stageTime;
  if(s.stage==='writing'){
   if(t<5.35){paper(s);return;}
   const q=t-5.35;
   deck(s.t);
   if(q<1.6){
    const jump=ease(q/1.12),sc=mix(.66,2.52,jump),y=mix(133,222,jump)-Math.sin(unit(q/1.25)*Math.PI)*55;
    thug('raptor',160,y,sc,1,s.t,{front:true,tell:q>.7?1:0});
    if(q>.85){const b=ease((q-.85)/.64);for(const d of [-1,1]){const x=160+d*(11+70*b),z=78+d*5+54*b;oval('#8d2541',x,z,6+31*b,6+28*b);oval('#e06243',x+d*4,z,4+22*b,4+19*b);oval('#fff38d',x,z,2+11*b,2+9*b);}}
    if(q<.34){g.globalAlpha=(.34-q)*(.9/(reduced?1:.45));rect('#fff4ab',0,0,W,H);g.globalAlpha=1;}
   }else{
    const v=ease((q-1.6)/1.20),roll=reduced?0:-.12*(1-v);
    g.save();g.translate(160,131);g.rotate(roll);g.scale(1.19-.19*v,1.19-.19*v);g.translate(-160,-131);
    deck(s.t);for(const e of s.enemies){const x=mix(e.id==='raptor'?160:254,e.x,v),y=147+e.y;oval('#18182e',x,y,19,4);thug(e.id,x,y,1,-1,s.t,{front:v<.35});}
    evy(s,mix(-27,s.p.x,v),173);g.restore();
   }return;
  }
  if(s.stage==='fight'||s.stage==='boarding'){
   deck(s.t);
   const ordered=[...s.enemies,{...s.p,id:'evy'}].sort((a,b)=>a.y-b.y);
   for(const e of ordered){const x=e.x,y=147+e.y;oval('#171c30',x,y,e.id==='evy'?12:17,3);
    if(e.id==='evy')evy(s,x,y,1.18);else thug(e.id,x,y,1.1,e.face,s.t,{tell:e.tell,hit:e.hit,down:!e.hp,move:e.moving,strike:e.strike});
    if(e.tell>0){const color=e.id==='shark'?'#99ece2':'#ffcf70';rect(color,x-1,y-73,2,5);rect(color,x-1,y-66,2,2);}
   }
   for(const b of s.projectiles){const y=147+b.y-26;oval(b.kind==='raptor'?'#fa803d':'#80dfcc',b.x,y,5,3);oval('#fff7ab',b.x,y,2,1);}
   controls(s,-Math.max(0,margin-27),Math.max(0,margin-13));return;
  }
  if(s.stage==='launch'){
   space(t);const q=ease(t/3.5);
   station(155,132+61*q,1.35-.35*q);
   if(t>1.3)explosion(145,137+61*q,1.4,(t-1.3)*.65%1);
   if(t>1.7)explosion(193,124+61*q,1.1,(t-1.7)*.9%1);
   if(t>2.35)explosion(92,144+61*q,.8,(t-2.35)*.8%1);
   g.save();g.translate(mix(202,160,q),mix(148,68,q));g.rotate(mix(1.15,0,q));ship(0,0,1.17,t);g.restore();
   if(t<1.32){label('FRAMMENTO A BORDO',16,223,7,'#c0f8e6');rect('#9ae9d9',12,213,2,10);}return;
  }
  if(s.stage==='flight'){
   space(s.t,46);oval('#28314b',-3,58+s.stageTime*6,48,33);
   for(const e of s.projectiles){
    if(e.kind==='meteor')poly('#74607b',[[e.x-12,e.y-4],[e.x-5,e.y-10],[e.x+8,e.y-9],[e.x+12,e.y],[e.x+3,e.y+8],[e.x-8,e.y+6]],'#bf907e');
    else{poly('#803e71',[[e.x,e.y-9],[e.x+13,e.y+5],[e.x+4,e.y+3],[e.x,e.y+8],[e.x-4,e.y+3],[e.x-13,e.y+5]],'#ef9893');rect('#ffbd75',e.x-2,e.y,4,2);}
   }
   for(const b of s.shots){rect('#7cf7e7',b.x,b.y,1,8);rect('#ecffdf',b.x,b.y,1,3);}
   if(s.p.dodge>0)oval('#70bad165',s.p.x,s.p.y,23,19);
   if(s.p.hit<=0||Math.floor(s.p.hit*24)%2===0)ship(s.p.x,s.p.y,.74,t);
   controls(s,-Math.max(0,margin-27),Math.max(0,margin-13));if(t<2.1)label('ROTTA: STAZIONE RESIDENZIALE',160,49,7,'#a4e1e2','center');
   return;
  }
  space(s.t,2);
  if(s.stage==='retry'){title('RIPROVA','A · RIPARTI DA QUESTO TRATTO');return;}
  station(169,109,1.72);ship(mix(270,209,ease(t/3.2)),mix(198,133,ease(t/3.2)),mix(.88,.52,ease(t/3.2)),t);
  if(s.stage==='safe')home(s);
 };
}
