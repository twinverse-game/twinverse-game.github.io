// R48: the dealer's bunker. Every floor-space prop shares gameplay coordinates.
import {BUNKER,crew,bunkerTarget} from './evy-bunker.mjs?v=r48';
import {sportLoop} from './evy-sport-loop.mjs?v=r47';
const loop=(t,n)=>((t%n)+n)%n;
const rock=[
 [[0,0],[32,0],[22,15],[15,43],[0,59]],
 [[24,0],[77,0],[78,10],[66,17],[38,12],[23,28],[15,42],[22,15]],
 [[69,0],[127,0],[113,10],[92,7],[79,14],[69,10]],
 [[122,0],[190,0],[182,17],[157,12],[126,15],[114,9]],
 [[178,0],[238,0],[230,10],[209,17],[185,16]],
 [[232,0],[288,0],[278,19],[250,12],[232,27],[211,16]],
 [[282,0],[320,0],[320,59],[303,48],[290,22],[271,17]]
];
const gang=[
 {skin:'#adc4a4',shadow:'#567d78',mark:'#f1baa5'},
 {skin:'#a4ed76',shadow:'#377667',mark:'#e2ffc5'},
 {skin:'#e6a3bd',shadow:'#a05f92',mark:'#ffdcca'},
 {skin:'#9aa3dc',shadow:'#61658e',mark:'#80dcde'}
];
const blue='#24477c',blueShadow='#1c2956',blueLight='#5276b4',brass='#d5a77d';
const crewAtlas=typeof Image==='undefined'?null:new Image();
if(crewAtlas)crewAtlas.src=new URL('./chank-crew-atlas.webp?v=r48',import.meta.url);
const deep='#141523',ink='#10111d';
const noise=i=>{const f=Math.sin(i*12.9898+23.93)*43758.5453;return f-Math.floor(f);};
export function drawBunker(g,s,{rect,poly,oval,label,evy,ring,knobImage}){
 const t=s.t??0, state=s.bunker, alarm=s.stage==='escape', deal=s.stage==='deal';
 const wash=g.createLinearGradient(0,7,0,229);wash.addColorStop(0,'#1a1529');wash.addColorStop(.31,'#282032');wash.addColorStop(1,'#1b2436');rect(wash,0,0,320,240);
 const path=(c,p,w=1)=>poly(null,p,c,w);
 const strip=(x,y,n,c,d='#9c5e9d')=>{
  rect('#111220',x-1,y-2,n+2,6);rect(d,x,y,n,3);rect(c,x+1,y,n-2,1);
 };
 const glow=(x,y,r,c)=>{
  const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,'#00000000');rect(grad,x-r,y-r,2*r,2*r);
 };
 const grade=(a,b,c,d,stops)=>{
  const fill=g.createLinearGradient(a,b,c,d);for(const [v,col] of stops)fill.addColorStop(v,col);return fill;
 };
 // Exposed basalt pockets against the recessed terraced bulkheads.
 const crust=grade(16,-9,284,83,[[0,'#2d273b'],[.46,'#524259'],[.68,'#29283c'],[1,'#3f3044']]);
 poly(crust,[[0,-6],[320,-6],[320,123],[289,106],[264,81],[58,79],[31,103],[0,125]],'#111421',2);
 for(let i=0;i<rock.length;i++){
  const p=rock[i],shade=grade(i*45,0,i*45+27,35,[[0,'#302b3e'],[.43,i%2?'#69516a':'#594b63'],[.79,'#43354b'],[1,'#241f36']]);
  poly(shade,p,'#242237',1.45);
  path('#a0809458',p.slice(1,Math.min(p.length,5)),
    .7+(i%3)*.14);
 }
 for(let i=0;i<46;i++){
  const x=noise(i+1)*320,y=2+noise(i+90)*30,wx=4+noise(i+180)*17;
  path(i%3?'#84657c54':'#2223389a',[[x,y],[x+wx*.55,y+noise(i+90)*6-3],[x+wx,y+1]],.88);
 }
 // Uneven shoulders hide the buried shop edges. Highlights describe thickness.
 for(const side of [-1,1]){
  g.save();g.translate(side<0?0:320,0);g.scale(-side,1);
  poly('#171a29',[[0,15],[19,21],[33,37],[50,47],[52,80],[38,97],[11,115],[0,113]],'#121422',2);
  poly(grade(0,27,42,99,[[0,'#524157'],[.25,'#776075'],[.47,'#473a51'],[.71,'#24273a'],[1,'#58516a']]),[[0,20],[17,25],[27,39],[42,47],[45,65],[36,74],[42,79],[26,100],[13,106],[0,109]],'#2a273c',1.5);
  path('#947d925e',[[1,28],[16,34],[23,47],[40,52],[41,65]]);
  path('#a87c8e66',[[35,75],[24,80],[23,89],[9,100],[2,100]]);
  for(let i=0;i<13;i++){
   const x=4+noise(i+532)*29,y=25+noise(i+618)*65;
   path('#21243b58',[[x,y],[x+3,y+1],[x+7,y-2]]);
  }
  g.restore();
 }
 const inset=grade(109,28,207,87,[[0,'#523c4c'],[.22,'#363449'],[.54,'#2a2e3e'],[.77,'#403140'],[1,'#272c43']]);
 poly('#171b2c',[[22,43],[46,28],[69,22],[250,23],[273,29],[299,44],[298,87],[22,92]],'#101320',3);
 poly(grade(160,21,160,91,[[0,'#988193'],[.22,'#4e4c64'],[.58,'#303548'],[1,'#54485d']]),[[28,44],[53,29],[71,24],[249,25],[268,30],[292,44],[289,86],[32,86]],'#8b7385',1.2);
 poly(inset,[[42,47],[67,34],[254,34],[277,48],[277,80],[42,80]],'#161b2c',2);
 path('#d5ac9960',[[30,45],[55,31],[72,27],[248,28],[270,34],[289,44]],1.25);
 path('#191e33',[[29,43],[48,25],[69,20],[249,21],[272,27],[292,44]],2);
 for(const x of [37,93,131,186,221,281]){
  poly('#22293c',[[x-3,35],[x+4,35],[x+6,44],[x+6,76],[x+3,84],[x-3,84],[x-3,76],[x-3,43]],'#14182a');
  path('#8b758a',[[x-1,39],[x+1,44],[x+1,79]],1.1);rect('#ad7e81',x+2,83,2,1.7);
 }
 // Small recessed lamps, caged side conduits and painted wall wear.
 for(const [x,y,j] of [[43,43,0],[103,39,1],[217,39,2],[276,43,3]]){
  poly('#111a2b',[[x-5,y-3],[x+5,y-3],[x+7,y],[x+4,y+3],[x-4,y+3],[x-7,y]],'#5a5270');
  strip(x-3,y-1,6,j%2?'#eecfb3':'#9ae2da',j%2?'#987a78':'#6289a0');
  glow(x,y,14,j%2?'#e9ad852a':'#8fc2d629');
 }
 for(let i=0;i<41;i++){
  const x=50+noise(i+80)*222,y=38+noise(i+141)*43,k=noise(i+222);
  rect(i%3?'#91717b47':'#10172d70',x,y,k*5+.6,i%4===0?1.5:.7);
 }
 const lamp=alarm?(Math.sin(t*7)>.1?'#ff648a':'#ab5371'):'#ee7fc2';
 strip(51,48,38,lamp);strip(233,48,38,lamp);
 glow(70,49,32,alarm?'#e6536f27':'#c95cb420');glow(252,49,34,alarm?'#e6536f27':'#c95cb420');
 for(let i=0;i<11;i++){const x=46+i*22;path('#1e2030',[[x+3,52],[x,58],[x,80]]);rect('#67546d',x+2,70,2,2);}
 // The far blast door is closed; its amber lock distinguishes it from the playable left exit.
 poly('#161923',[[141,74],[141,46],[148,39],[172,39],[179,47],[179,74]],'#6d5268',2);
 poly('#2c3445',[[145,73],[145,48],[151,43],[169,43],[175,49],[175,73]],'#50596c');
 path('#151c30',[[160,43],[160,73]],2);
 path('#62718c',[[146,50],[152,47],[157,47],[157,71]]);
 path('#62718c',[[174,50],[168,47],[163,47],[163,71]]);
 rect('#a38470',153,57,14,7);rect('#2e2839',154,58,12,5);rect('#f3b77f',158,60,4,1);
 for(const x of [51,224]){
  poly('#171a2a',[[x,42],[x+42,42],[x+45,47],[x+45,74],[x,74]],'#766179');
  rect('#293346',x+2,46,40,25);rect('#101d2e',x+4,48,36,21);
  strip(x+3,72,37,'#a5eae2','#486b8a');path('#445067',[[x+5,48],[x+5,69],[x+39,69]]);
 }
 // Cybernetic ampoule: a palm and long fingers suspended in the liquid.
 g.save();g.translate(64,58);
 glow(0,0,13,'#6be4bf29');poly('#26464e',[[0,-11],[13,-11],[15,-7],[15,9],[13,13],[1,13],[-1,10],[-1,-7]],'#aaccbd');
 poly('#458171',[[0,-4],[4,-5],[8,-3],[14,-4],[14,9],[12,11],[1,11],[0,9]],'#518f81');
 poly('#849f7a',[[5,8],[4,2],[1,0],[1,-2],[3,-3],[5,0],[5,-5],[6,-7],[7,-5],[7,-2],[8,-6],[9,-6],[9,-2],[10,-5],[11,-4],[10,-1],[11,-2],[12,0],[9,4],[8,8]],'#2f4d51');
 rect('#9db2a9',1,-12,13,3);rect('#1a2c39',0,-14,15,2);rect('#394959',2,10,10,3);rect('#8d9ca6',0,13,14,2);
 for(let i=0;i<5;i++){const u=loop(t*.19+i*.21,1);oval('#e4f6c093',2+(i*3)%10,9-u*13,.63,.63);}
 rect('#b9f1d5',0,-6,1,13);rect('#dce5b5',10,-12,2,1);g.restore();
 // Triple chained diamond collar with explicit tri-pearl glints on its bust.
 poly('#322944',[[229,66],[232,53],[238,49],[254,49],[260,53],[263,66],[260,69],[232,69]],'#584862');
 for(let i=0;i<3;i++){
  const y=53+i*3;
  path('#d2b7c9',[[234,y],[238,y+2],[246,y+4],[254,y+2],[258,y]],.7);
  for(const [x,yy] of [[237,y+1],[242,y+3],[246,y+4],[250,y+3],[255,y+1]]){
   poly(i===2?'#b4dce6':'#e6d1ed',[[x,yy-1.6],[x+1.4,yy],[x,yy+1.7],[x-1.3,yy]],'#9c8ead',.45);
   if(loop(t*.52+x+i*.3,1)<.11)rect('#fff4e2',x,yy-1,1,1);
  }
 }
 // The oversized energy blade hangs dead, polished metal with an unlit central core.
 poly('#626980',[[210,21],[172,11],[117,10],[106,16],[116,19],[168,21],[209,26]],'#ae9caa',1.2);
 poly('#393c54',[[119,14],[169,15],[202,22],[165,17],[118,17]],'#25293b');
 poly('#b2979c',[[207,17],[211,17],[215,27],[211,29],[207,24]],'#32293c');
 path('#6a566e',[[213,23],[227,24]],4);path('#aa8595',[[216,23],[221,24]],1);
 rect('#50415e',120,12,2,10);rect('#50415e',196,18,2,9);
 for(const [x,y,j] of [[104,58,0],[97,62,1],[185,63,2],[222,64,3],[83,60,4]]){
  poly(j%2?'#79516c':'#594e69',[[x,y],[x+11,y-1],[x+12,y+4],[x+11,y+7],[x,y+7]],'#33283e');
  path('#ad849b',[[x+1,y+1],[x+9,y]]);if(j%2)rect('#e3be83',x+6,y+3,2,1);
 }
 // Perspective, stepped walls, inset conduits. Lower center stays unobstructed.
 poly('#312b42',[[0,62],[54,75],[56,96],[19,147],[0,154]],'#121321',2);
 poly('#302b42',[[320,62],[270,77],[265,99],[296,145],[320,154]],'#121321',2);
 poly('#47405d',[[2,68],[41,80],[42,92],[8,122],[2,118]],'#67526b');
 poly('#47405d',[[318,68],[280,82],[278,94],[311,123],[318,118]],'#67526b');
 path('#9f658a',[[2,75],[37,84],[37,90],[5,117]],2);
 path('#9f658a',[[318,75],[285,85],[283,92],[314,116]],2);
 for(let i=0;i<5;i++){
  path('#27283c',[[7+i*6,84+i*2],[9+i*5,94+i*2],[6+i*5,101+i*2]]);
  path('#27283c',[[312-i*6,85+i*2],[312-i*5,95+i*2],[316-i*5,101+i*2]]);
 }
 sportLoop(g,t,{rect,poly,oval},8,9,92,32);
 const pavement=grade(20,82,296,235,[[0,'#353141'],[.28,'#665261'],[.55,'#48445f'],[.76,'#3c475d'],[1,'#292c42']]);
 poly(pavement,[[46,77],[272,77],[320,143],[320,234],[0,234],[0,142]],'#191d2d',2);
 g.save();g.clip();
 const row=[78,87,101,119,143,176,219,251],xProj=(i,y)=>160+i*(18+(y-78)*.203);
 for(let j=0;j<row.length-1;j++){
  const y=row[j],z=row[j+1];
  for(let i=-8;i<8;i++){
   const p=[[xProj(i,y),y],[xProj(i+1,y),y],[xProj(i+1,z),z],[xProj(i,z),z]];
   const v=noise(j*43+i+88),h=(i===-1||i===0)?'#e0af9b21':v>.5?'#90b4c61c':'#130f2326';
   poly(h,p,'#222637a8',.8);
   if(v>.44)path('#dac2ac31',[[p[0][0]+2,y+2],[p[1][0]-2,y+2]],.8);
   if(j>2&&v>.66)path('#b7c8cf28',[[p[0][0]+3,y+6],[p[0][0]+7,y+9],[p[0][0]+16,y+11]],.7);
   if(j>2&&i%3===0){rect('#171b2a84',p[0][0]+5,z-5,2,1);rect('#65728984',p[0][0]+6,z-5,1,1);}
  }
 }
 const rug=[[119,97],[200,97],[247,218],[72,218]];
 poly(grade(160,98,160,214,[[0,'#544753'],[.45,'#594655'],[1,'#49394a']]),rug,'#1f1b30',2);
 const insetRug=[[123,101],[197,101],[237,212],[83,212]];
 poly('#6f536066',insetRug,'#bb8d816d',1.6);
 path('#d8ad9776',[[122,104],[196,104],[231,207],[89,207],[122,104]],1);
 for(let j=0;j<5;j++){
  const y=114+j*16,w=15+j*6;
  poly(null,[[160,y-4],[160+w,y],[160,y+5],[160-w,y]],'#d6a99532',.88);
 }
 for(let i=0;i<94;i++){
  const x=noise(i+15)*320,y=86+noise(i+400)*147;
  rect(i%3?'#221f3041':'#c1a8ac32',x,y,.6+noise(i+190)*3,.6);
 }
 const lightFloor=(x,y,rx,ry,c)=>{
  g.save();g.translate(x,y);g.scale(1,ry/rx);
  const a=g.createRadialGradient(0,0,2,0,0,rx);a.addColorStop(0,c);a.addColorStop(1,'#00000000');
  g.fillStyle=a;g.fillRect(-rx,-rx,rx*2,rx*2);g.restore();
 };
 lightFloor(96,114,55,26,'#b0e4ea21');lightFloor(249,125,56,35,'#93b7cb2b');
 lightFloor(170,124,80,40,'#edc0a23b');lightFloor(37,156,62,27,alarm?'#ff8b8b21':'#98d8d834');
 g.restore();
 path('#141a2a8f',[[0,143],[44,85],[57,79],[263,79],[275,86],[320,144]],3);
 // Foreground service shelves on the margins, drawn like deep parallax framing.
 // Their front edges never enter the central collision/interaction lane.
 poly('#171928',[[283,162],[318,171],[323,193],[307,201],[274,182]],'#161725',2);
 poly(grade(280,124,319,183,[[0,'#846174'],[.47,'#473f54'],[1,'#28293e']]),[[304,115],[320,121],[320,187],[286,171],[286,132]],'#181c2c',1.8);
 poly('#53495f',[[303,115],[320,119],[302,131],[286,131]],'#978096');
 poly('#31354a',[[291,132],[315,138],[315,180],[291,169]],'#786779');
 for(let i=0;i<4;i++){
  const y=139+i*8;
  poly(i%2?'#543e53':'#453b51',[[294,y],[311,y+5],[311,y+9],[294,y+5]],'#242436',.8);
  path('#ac8897',[[296,y+2],[302,y+4]],.85);rect('#75b0a7',309,y+6,1,1);
 }
 path('#a38ba5',[[288,133],[288,166],[311,179]],1);
 // Small assay tank and tools break the hard lines of the service cabinet.
 oval('#211d31',305,126,9,3);
 poly('#744f68',[[297,123],[298,117],[307,117],[309,122],[307,125],[298,125]],'#251a30');
 rect('#b98783',299,118,7,2);rect('#d7b3a5',304,119,1,1);
 poly('#3a5369',[[310,123],[310,118],[316,118],[316,124],[312,125]],'#293749');rect('#81c9c4',312,120,2,1);
 // Brass brackets and cyan stanchions keep the escape lane visible.
 for(const side of [-1,1])for(let i=0;i<7;i++){
  const x=160+side*(35+i*6),y=112+i*14;
  poly(i%2?'#765a67':'#597680',[[x,y],[x+side*4,y],[x+side*6,y+3],[x+side*2,y+3]],'#292739');
 }
 // Left entrance: side-on door, cold spill and lit threshold. The far door never shares this glint.
 const dx=BUNKER.door.x,dy=BUNKER.door.y;
 poly('#171824',[[4,dy-46],[20,dy-46],[39,dy-34],[42,dy-4],[30,dy+5],[4,dy+9]],'#5b485d',2);
 poly('#51455f',[[5,dy-42],[19,dy-42],[35,dy-32],[38,dy-4],[28,dy+1],[5,dy+5]],'#7b6c84');
 poly('#151e31',[[7,dy-39],[18,dy-39],[31,dy-30],[34,dy-5],[24,dy-1],[7,dy+4]],'#2c475d');
 poly('#29394b',[[8,dy-36],[17,dy-36],[27,dy-29],[30,dy-7],[23,dy-3],[8,dy+1]],'#46596e');
 path('#152434',[[15,dy-35],[23,dy-28],[25,dy-5]],2);
 path('#67968d',[[6,dy+5],[20,dy+2],[32,dy-3],[40,dy-3]],2);
 rect(alarm?'#ff8b76':'#8de6ca',30,dy-18,3,7);rect('#f6d2a4',30,dy-18,1,2);
 glow(29,dy-2,19,alarm?'#e98a6527':'#6be4d12a');
 function stool(x,y,side){
  oval('#13182599',x+2,y+2,12,4);oval('#403d51',x,y-.5,8,2.4);oval('#78677a',x,y-1.6,7,1.3);
  path('#171724',[[x,y-16],[x+side*2,y-2]],4);path('#87748a',[[x,y-13],[x+side*2,y-3]],1);
  path('#6a566d',[[x-5,y-7],[x+4,y-6],[x+side*5,y-7]],1.3);path('#a08483',[[x-4,y-7],[x+4,y-6]],.65);
  oval('#4b3b58',x,y-13,10,3.8);oval('#976778',x,y-14.4,9,2.6);
  path('#bc8a91',[[x-6,y-15],[x-3,y-16],[x+3,y-16]],.6);
 }
 function glass(x,y,k){
  poly('#648f7e',[[x-4,y-8],[x+4,y-8],[x+3,y],[x-3,y]],'#25283f');
  poly('#cd965b',[[x-3,y-6],[x+3,y-6],[x+2,y-1],[x-2,y-1]]);
  path('#a6d7bd',[[x+4,y-7],[x+6,y-7],[x+6,y-3],[x+3,y-3]]);
  oval('#b3ead1',x-2,y-8,3,2);oval('#eec882',x+2,y-8,3,2);oval('#f6efdb',x,y-8,2,1);
  for(let i=0;i<8;i++){
   const u=loop(t*(.42+.04*i)+i*.19+k,1),bx=x+Math.sin(u*9+i+k)*(1+u*5),by=y-9-u*(12+i%3*3),r=.6+i%3*.45;
   const hue=Math.round(loop(u*260+t*80+i*49+k*40,360));
   g.strokeStyle='hsla('+hue+',90%,77%,'+(1-u*.68)+')';g.lineWidth=.6;g.beginPath();g.ellipse(bx,by,r,r,0,0,7);g.stroke();
   if(i%3===0)rect('#eadfebcc',bx,by-.4,1,1);
  }
 }
 function drinkTable(x,y,j){
  oval('#16172799',x,y+1,17,5);oval('#2c2d42',x,y-1,12,3);
  path('#171725',[[x,y-4],[x,y-19]],6);path('#80758a',[[x+1,y-4],[x+1,y-19]]);
  oval('#26283b',x,y-18,16,5.5);
  oval(grade(x-13,y-22,x+14,y-17,[[0,'#574861'],[.47,'#966f80'],[1,'#635467']]),x,y-20,15,5);
  path('#c39a9e',[[x-11,y-20],[x-8,y-22],[x-4,y-23],[x+5,y-23]],1);
  path('#433a55',[[x+14,y-18],[x+9,y-16],[x+2,y-15]],.9);
  oval('#697282',x-3,y-20,5,1.4);oval('#697282',x+6,y-19,4.6,1.4);glass(x-3,y-21,j);glass(x+6,y-20,j+.53);
 }
 function tunic(collar,slime=false){
  const silhouette=slime?
   [[-10,-25],[-5,-29],[5,-29],[11,-24],[13,-17],[10,-11],[12,-5],[7,-3],[2,-5],[-5,-3],[-13,-6],[-10,-10],[-13,-16]]:
   [[-9,-27],[-4,-30],[3,-30],[10,-26],[12,-20],[7,-16],[9,-7],[5,-3],[0,-5],[-6,-2],[-9,-5],[-7,-16],[-13,-20]];
  poly(grade(-12,-27,10,-4,[[0,'#617caa'],[.27,blue],[.63,'#365382'],[1,'#181f44']]),silhouette,ink,1.65);
  path(blueLight,[[-8,-26],[-4,-28],[-1,-28]]);
  poly(blueShadow,[[9,-25],[9,-21],[6,-16],[8,-8],[4,-5],[0,-6],[1,-13]],'#26355b');
  // The right lapel crosses to the character's left; exactly two fastening buttons.
  path('#829eca',[[5,-28],[3,-24],[-1,-21],[-5,-16],[-5,-9]],1);
  path('#182b52',[[6,-28],[4,-24],[0,-21],[-4,-16],[-4,-9]],1);
  oval(collar,-2,-21,1.05,1.05);oval(collar,-4,-16,1.05,1.05);
  path('#829eca9c',[[-9,-17],[-7,-15],[-7,-11],[-8,-7]],.8);
  path('#141f3e',[[-5,-6],[-4,-11],[-3,-13]],.68);
  path('#7b95b16a',[[4,-13],[5,-10],[5,-8]],.72);
  path('#8ca8ba6e',[[-10,-21],[-9,-24],[-6,-27]],.75);
 }
 function guard(n,i){
  const c=gang[i],seated=n.pose==='sit',tell=state.tells?.[i]>0,slime=i===1,snail=i===2;
  const toward=s.p.x-n.x,d=Math.abs(toward)>12&&(alarm||Math.hypot(toward,s.p.y-n.y)<101)?Math.sign(toward):n.face;
  const pivot=Math.abs(toward)<21&&(alarm||Math.abs(s.p.y-n.y)<55);
  const bob=Math.sin(t*(3+i*.3)+i)*.37-(tell?1:0);
  if(seated)stool(n.x,n.y,n.face);
  oval('#15192676',n.x+4,n.y+2,18,4.6);oval('#10152298',n.x+1,n.y+1,12,2.4);
  if(crewAtlas?.complete&&crewAtlas.naturalWidth){
   const H=(seated?[45,49,42,49]:[58,55,49,58])[i]+(alarm&&seated?8:0),W=H*224/256;
   const foot=n.y+1+Math.sin(t*3+i)*.44;
   g.save();g.translate(n.x,foot);if(d<0)g.scale(-1,1);
   g.imageSmoothingEnabled=false;
   g.drawImage(crewAtlas,i*224,(alarm?1:0)*256,224,256,-W*.5,-H,W,H);
   if(alarm&&tell){
    const gl=g.createRadialGradient(W*.39,-H*.67,1,W*.39,-H*.67,7);gl.addColorStop(0,'#ffefe9c9');gl.addColorStop(1,'#ff74ad00');
    rect(gl,W*.39-7,-H*.67-7,14,14);
   }
   g.restore();return;
  }
  g.save();g.translate(n.x,n.y);g.scale(d,1);
  if(slime){
   const f=Math.sin(t*4)*2;
   poly(c.shadow,[[-10,1],[-12,-1],[-11,-6],[-8,-11],[-1,-10],[2+f,-8],[6,-10],[11,-7],[13,-1],[9,1]],ink,1.25);
   path(c.skin,[[-10,-3],[-6,-5],[-4,-4],[-1,-6],[1,-4],[7,-4],[10,-3]]);
  }else if(snail){
   poly('#927097',[[-8,-12],[-4,-14],[4,-13],[9,-10],[10,-5],[7,-4],[-2,-5],[-9,-6]],ink,1.35);
   oval('#684b78',-7,-11,6,6);oval('#b274a0',-8,-12,5,5);path('#cf9db5',[[-11,-14],[-7,-15],[-5,-12],[-8,-11],[-8,-13]]);
   poly(c.shadow,[[-4,-7],[4,-7],[11,-5],[10,-2],[3,-2],[-3,-4]],ink);rect('#f4b9d1',6,-5,2,1);
  }else if(seated){
   poly('#272943',[[-6,-15],[3,-16],[11,-12],[10,-5],[13,-2],[13,0],[6,0],[6,-7],[2,-10],[-5,-9]],ink,1.4);
   poly('#3b4262',[[-8,-15],[-1,-14],[4,-9],[2,-2],[3,0],[-4,0],[-4,-3],[-1,-8],[-7,-9]],ink);
  }else{
   poly('#292b42',[[-8,-18],[-2,-16],[2,-9],[1,-1],[3,1],[-5,1],[-5,-2],[-4,-8],[-9,-12]],ink,1.2);
   poly('#3c4463',[[1,-17],[8,-18],[9,-11],[7,-3],[11,-1],[11,1],[4,1],[3,-3],[4,-10],[-1,-13]],ink,1.2);
   rect('#5b6d8b',5,-11,2,4);
  }
  g.save();g.translate(0,bob+(seated?4:0));g.scale(snail?.80:1,snail?.84:1);
  tunic(brass,slime);
  if(alarm){
   poly(blueLight,[[6,-25],[10,-24],[12,-19],[15,-21],[16,-17],[9,-15],[6,-22]],ink,1.2);
   poly('#4d4169',[[13,-23],[20,-23],[22,-21],[21,-18],[14,-17]],'#201a31');
   rect(tell?'#ffd4ae':'#6a8c94',19,-22,2,1);
   if(tell){rect('#f0679a',22,-22,2,3);rect('#ffeece',23,-22,2,1);}
  }else if(seated&&loop(t*.30+i*.43,1)>.86){
   path(blueShadow,[[7,-25],[11,-20],[11,-30]],3);glass(12,-29,i);
  }else{
   poly(blueLight,[[7,-25],[11,-24],[11,-21],[7,-19],[4,-21]],'#26355b');rect(c.skin,6,-21,4,2);
  }
  g.translate(pivot?-2:1,-35);
  if(i===0){
   // Tall humanoid, deep orbital sockets with very large black eyes.
   poly(c.shadow,[[-8,2],[-7,-6],[-3,-10],[4,-9],[8,-4],[8,3],[5,8],[0,11],[-5,8]],ink,1.5);
   poly(c.skin,[[-6,-2],[-4,-7],[2,-7],[6,-4],[6,3],[3,7],[-2,8],[-5,4]],'#6e9a86');
   oval('#121420',-2,-1,pivot?2.45:2.05,2.4);oval('#090b17',4,-1,2.25,2.8);
   rect('#daf1bd',4,-2,1,.6);
   path('#4c6864',[[1,4],[3,4],[3,5]]);
  }else if(i===1){
   // A changing lime silhouette with independent gelatinous crown and cheek lobes.
   const wobble=Math.sin(t*4)*2, nod=Math.cos(t*2.7)*1.5;
   poly(c.shadow,[[-10,5],[-12,1],[-8,-5],[-9+wobble,-10],[-4,-12+nod],[1,-8],[5+wobble,-12],[9,-9],[9,-4],[12,0],[10,7],[3,9],[-6,8]],ink,1.4);
   poly(c.skin,[[-8,2],[-6,-4],[-5+wobble,-9],[-3,-8],[1,-5],[5+wobble,-9],[7,-7],[6,-3],[10,1],[7,6],[-3,7]],'#6baf76');
   oval('#41735e',3,0,3.8,2.15);rect('#d7ffb2',1,-1,2,1);rect('#f3ffd1',5,-1,1,1);
   path('#e3ffac',[[-7,1],[-5,-5],[-4,-6]],.8);
  }else if(i===2){
   // Short pink snail, two moving eyes visibly above its small collar.
   poly(c.shadow,[[-7,-1],[-5,-6],[2,-7],[7,-4],[8,1],[5,7],[-3,8],[-7,4]],ink,1.5);
   poly(c.skin,[[-5,-1],[-2,-5],[3,-5],[6,-2],[7,2],[3,6],[-3,6],[-5,3]],'#946786');
   const wave=Math.sin(t*3)*1.2;
   for(const [x,sign] of [[-2,-1],[3,1]]){
    path('#4a324e',[[x,-4],[x+sign*2,-9],[x+sign*3+wave,-12]],2.3);
    path(c.skin,[[x,-4],[x+sign*2,-9],[x+sign*3+wave,-12]],1);
    oval('#f5cad1',x+sign*3+wave,-12,2.5,2.2);oval('#40324e',x+sign*3+wave+.6,-12,1.1,1.1);
   }
   path('#9e5e84',[[0,4],[4,3]]);
  }else{
   // Violet humanoid with osseous crest and asymmetric glass monocular.
   poly(c.shadow,[[-7,0],[-5,-6],[-6,-11],[-1,-9],[3,-12],[5,-7],[8,-4],[10,2],[5,8],[-4,8]],ink,1.4);
   poly(c.skin,[[-4,-3],[-2,-6],[3,-6],[6,-4],[8,2],[3,6],[-3,6]],'#786d9d');
   path('#394567',[[-4,-2],[-1,-5],[6,-3]],1.3);oval('#24283f',4,-1,3.4,2.3);rect(c.mark,4,-1,2,1);
   if(pivot){oval('#24283f',-2,-1,2,2);rect(c.mark,-2,-1,1,1);}
   path('#5f507e',[[-2,5],[2,5],[4,3]]);
  }
  g.restore();g.restore();
 }
 function boss(){
  // Chank-Cki X, seated; tailored earth-brown suit against the cobalt guards.
  poly('#2c2230',[[140,92],[137,84],[139,76],[144,72],[180,72],[185,77],[184,90]],'#7d5869',2);
  poly('#5a4653',[[140,87],[142,77],[180,77],[183,86],[172,91],[143,91]],'#433040');
  poly(grade(143,85,175,105,[[0,'#a88067'],[.47,'#725042'],[.75,'#684637'],[1,'#4e3439']]),[[142,112],[143,97],[149,88],[154,85],[165,85],[172,87],[178,97],[180,112]],'#302334',1.6);
  poly('#50333b',[[150,91],[157,89],[162,92],[167,88],[173,92],[170,110],[153,110]],'#b08769');
  poly('#c9b0a3',[[153,87],[159,89],[163,89],[168,87],[167,95],[162,101],[156,94]],'#65464c',.8);
  poly('#aa4053',[[158,91],[163,91],[164,94],[162,96],[164,105],[160,108],[158,105],[160,96],[157,94]],'#592d3b');
  path('#ac826a',[[153,88],[150,92],[154,94],[150,97],[157,106]]);
  path('#b28d75',[[169,88],[173,91],[170,95],[174,98],[167,106]]);
  path('#d09177a0',[[145,95],[147,91],[153,89]],1.15);
  path('#931e3e55',[[174,94],[177,98],[177,104]],1.3);
  path('#e4bc81',[[162,104],[165,107],[168,108],[171,105]],.9);
  oval('#e3b481',172,105,1.45,1.12);
  rect('#a9856d',155,103,1,1);rect('#a9856d',155,106,1,1);
  const talk=deal&&state.dealBeat===1, jaw=talk&&Math.sin(t*13)>.05?1.4:0;
  // Slim bald lizard head, sparse ashy wisps immediately below the cheek–ear seam.
  poly('#697c68',[[150,76],[149,69],[152,64],[154,59],[159,57],[165,57],[169,62],[171,72],[175,77],[172,82],[168,85+jaw],[159,86+jaw],[155,83+jaw],[152,80]],'#263537',1.5);
  poly(grade(151,57,171,84,[[0,'#eee0aa'],[.38,'#b3b081'],[.7,'#8a9678'],[1,'#68796e']]),[[153,70],[154,64],[157,60],[163,60],[167,63],[168,70],[168,73],[173,77],[171,81],[167,84+jaw],[160,84+jaw],[154,80]],'#7d806e');
  poly('#7a8a74',[[154,72],[158,74],[159,77],[157,81],[154,79]],'#7a806e');
  path('#9fa097',[[153,75],[151,77],[152,81]],1);path('#d3c7b1',[[152,77],[150,78],[150,80]],.7);
  path('#b6aca2',[[156,77],[154,80],[154,82]],.8);path('#d5c7b1',[[171,75],[172,76],[172,79]],.7);
  path('#472f46',[[152,69],[158,69],[159,72],[157,74],[153,73],[152,69]],1);
  path('#472f46',[[161,69],[169,69],[169,73],[166,74],[163,73],[161,69]],1);
  path('#785b67',[[158,70],[163,70]]);
  oval('#ab3a4b',155.5,71,1.05,1.2);oval('#ab3a4b',165.5,71,1.05,1.2);
  rect('#ffe28d',155.5,70.82,.8,.8);rect('#ffe28d',165.6,70.82,.8,.8);
  path('#5e4247',[[163,79+jaw*.5],[168,80+jaw],[171,79]],.65);rect('#e1ba91',172,76,1,1);
 }
 function desk(){
  oval('#15152475',160,122,57,11);
  oval('#1716269c',166,119,52,7);
  poly(grade(108,105,212,123,[[0,'#513d49'],[.22,'#745762'],[.52,'#534552'],[.76,'#684851'],[1,'#352f42']]),[[107,100],[211,100],[212,115],[203,122],[116,122],[107,115]],'#1b2029',2);
  poly('#29283b',[[111,109],[116,112],[116,121],[111,117]],'#633d50');
  poly('#372a3c',[[204,112],[210,109],[210,117],[204,120]],'#67525e');
  poly(grade(118,93,191,110,[[0,'#745b68'],[.42,'#cc9f86'],[.73,'#946d71'],[1,'#66576e']]),[[106,100],[117,94],[201,94],[212,100],[204,107],[116,107]],'#d5ada0',1.15);
  poly(grade(114,95,203,106,[[0,'#3e3a4b'],[.41,'#755f64'],[.76,'#5d4c59'],[1,'#514252']]),[[111,100],[118,96],[200,96],[207,100],[202,104],[116,104]],'#665965');
  path('#a27e7b',[[117,108],[203,108]],1.3);path('#2b2c3d',[[119,119],[201,119]],1.2);
  rect('#402f3e',141,111,40,6);rect('#664853',142,112,38,4);rect('#d7a984',155,112,13,1.3);
  for(const x of [113,202]){rect('#221f2b',x,113,4,8);rect('#876c6f',x+1,113,1,6);}
  for(const [x,y] of [[125,101],[129,102],[133,102],[137,103]])rect('#ac8981',x,y,3,1);
  // Articulated loupe lamp; the pool anchors the assay pad and gauge visually.
  path('#262238',[[193,101],[193,92],[200,88],[197,83],[187,86]],3.5);
  path('#b99b87',[[193,101],[193,92],[200,88],[197,83],[187,86]],1);
  oval('#756570',194,102,5,2);oval('#b28c87',199,88,1.6,1.6);
  poly('#91717e',[[186,84],[190,84],[191,87],[188,89],[185,88]],'#513d4c');
  glow(185,95,16,'#ffd7af41');rect('#b49387',180,99,10,3);path('#c5a196',[[175,101],[178,98],[181,100]],.8);
  if(deal)gem(165,97);
 }
 function pedestal(x,y,wide=12){
  oval('#12162499',x,y,wide+2,4);
  poly('#443b56',[[x-wide,y-6],[x+wide,y-6],[x+wide-3,y+1],[x-wide+3,y+1]],'#27263a');
  poly('#625070',[[x-wide,y-6],[x-wide+4,y-11],[x+wide-3,y-11],[x+wide,y-6]],'#a27f9c');
  rect('#8b758e',x-wide+5,y-5,wide*2-10,1);
 }
 function gem(x,y){
  const yy=y+Math.sin(t*5)*1.3;
  glow(x,yy,13,'#c67cff57');
  poly('#a46fe7',[[x,yy-8],[x+5,yy-4],[x+4,yy+1],[x,yy+4],[x-5,yy]],'#fbe2fa',1.1);
  path('#f5bff8',[[x,yy-7],[x+1,yy],[x,yy+3]]);rect('#fff4e8',x-3,yy-4,1,1);
 }
 function knob(x,y,active=false){
  const yy=y+Math.sin(t*4+.9)*.8;
  const iw=knobImage?.naturalWidth??knobImage?.width,ih=knobImage?.naturalHeight??knobImage?.height;
  if(iw>0&&ih>0&&knobImage?.complete!==false){
   g.save();g.imageSmoothingEnabled=false;
   const k=Math.min(14/iw,14/ih);
   g.drawImage(knobImage,x-iw*k/2,yy-ih*k/2,iw*k,ih*k);g.restore();return;
  }
  if(active)glow(x,yy,11,'#ebac6d36');
  poly('#a86946',[[x-2,yy-3],[x+2,yy-3],[x+2,yy+2],[x+4,yy+3],[x+4,yy+5],[x-4,yy+5],[x-4,yy+3],[x-2,yy+1]],'#44303b');
  oval('#58384a',x,yy-4,6.6,4.4);oval('#b98a5d',x,yy-4.9,5.3,3.3);oval('#e1b78a',x-1,yy-6,3.3,1.5);
  rect('#fff1bc',x-3,yy-6,2,1);
 }
 const actors=crew.map((n,i)=>[n.y,()=>guard(n,i)]);
 actors.push([120,()=>{boss();desk();}]);
 actors.push([119,()=>drinkTable(76,120,.18)],[197,()=>drinkTable(76,198,.55)]);
 actors.push([BUNKER.fragment.y+8,()=>{
  const {x,y}=BUNKER.fragment;
  if(alarm&&!state.loot.fragment){ring(x,y+3,t,true);gem(x,y-7);}
 }]);
 actors.push([BUNKER.knob.y,()=>{
  const {x,y}=BUNKER.knob;
  const active=alarm&&state.loot.fragment&&!state.loot.knob;
  const pane=state.loot.knob?1:state.collect?.kind==='knob'?Math.max(0,Math.min(1,(state.collect.t??0)/.60)):0;
  const spread=pane*pane*(3-2*pane);
  if(active)glow(x,y-11,23,'#62f1d04b');
  pedestal(x,y,17);
  poly('#283c50',[[x-15,y-23],[x-10,y-27],[x+11,y-27],[x+15,y-23],[x+15,y-5],[x-15,y-5]],active?'#aaf4d3':'#889da8',1.2);
  rect('#1f2c42',x-13,y-22,26,15);
  poly('#58536d',[[x-12,y-7],[x-8,y-10],[x+8,y-10],[x+13,y-7]],'#1b2837');
  if(!state.loot.knob)knob(x,y-13,active);
  const sx=x-13, sy=y-22-spread*14, ph=15-spread*1.35;
  poly(spread>.98?'#6889a42c':'#739eac46',[[sx,sy],[sx+26,sy],[sx+26,sy+ph],[sx,sy+ph]],active?'#abf7d9':'#7f9dad',1);
  path('#d2e7dd',[[sx+2,sy+2],[sx+2,sy+7]],.75);
  path('#85afb8',[[sx+20,sy+2],[sx+23,sy+3],[sx+23,sy+11]],.85);
  rect(active?'#d8ffdf':'#8ba4ac',x-2,sy+ph-2,4,1);
  if(active)ring(x,y+5,t,true);
 }]);
 actors.push([s.p.y,()=>{
  oval('#141824a5',s.p.x,s.p.y+1,13,3);
  evy(s,s.p.x,s.p.y,.91);
 }]);
 actors.sort((a,b)=>a[0]-b[0]).forEach(([,draw])=>draw());
 if(alarm){
  if(state.loot.fragment&&state.loot.knob)ring(dx,dy+1,t,true);
  for(const b of state.bolts??[]){
   const length=Math.hypot(b.vx,b.vy)||1, tx=b.x-b.vx/length*14,ty=b.y-b.vy/length*14;
   path('#a74a7c',[[tx,ty],[b.x,b.y]],3);path('#f783a4',[[tx,ty],[b.x,b.y]],1.4);
   oval('#ffebc1',b.x,b.y,1.8,1.1);
  }
  const impact=state.lastHit,residue=impact?state.t-impact.t:1;
  if(residue>=0&&residue<.24){
   const fade=1-residue/.24;
   g.save();g.globalAlpha=fade;
   for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7,r=5+residue*68;
    path(i%2?'#ff8b9b':'#ffd89c',[[impact.x+Math.cos(a)*r,impact.y-17+Math.sin(a)*r],[impact.x+Math.cos(a)*(r+5),impact.y-17+Math.sin(a)*(r+5)]],1);
   }
   g.restore();
  }
 }
 const target=bunkerTarget(s);
 if(s.stage==='office'&&target?.kind==='deal')ring(BUNKER.desk.x,BUNKER.desk.y+2,t,true);
 // Quest ribbon deliberately uses readable, quiet geometry, not spoken dialogue.
 if(!deal){
  rect('#151524',0,225,320,15);rect(alarm?'#b5739c':'#719f9d',0,225,320,1);
  if(alarm){
   label(state.loot.fragment?'✓ FRAMMENTO':'· FRAMMENTO',12,235,6,state.loot.fragment?'#8aebc8':'#f9d1f6');
   label(state.loot.knob?'✓ POMELLO':'· POMELLO',89,235,6,state.loot.knob?'#8aebc8':'#f5d6a2');
   label(target?.kind==='door'?'A · SFONDA':target?'A · RACCOGLI':state.loot.fragment&&state.loot.knob?'VERSO L’USCITA':'EVITA I COLPI',307,235,6,'#ffd3dd','right');
  }else label(target?'A · MOSTRA IL FRAMMENTO':'AVVICINATI A CHANK-CKI X',160,235,6,'#f1dae6','center');
 }
}
