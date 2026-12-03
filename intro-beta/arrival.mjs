/** Front-on arcade staging. All x positions are lane positions; the player stays at z=0. */
export function createArrival(B,scene){
 const root=new B.TransformNode('Arrivo al Caffè Aurora',scene);
 const M=B.MeshBuilder, color=h=>B.Color3.FromHexString(h);
 const mat=(id,h,light=.85)=>{
  const m=new B.StandardMaterial('Arrival '+id,scene);m.diffuseColor=B.Color3.Black();m.emissiveColor=color(h).scale(light);m.specularColor=B.Color3.Black();m.disableLighting=true;return m;
 };
 const canvas=(id,w,h,paint)=>{
  const t=new B.DynamicTexture('Arrival '+id+' texture',{width:w,height:h},scene,false,B.Texture.NEAREST_SAMPLINGMODE),m=mat(id,'#ffffff',1);
  const c=t.getContext();c.imageSmoothingEnabled=false;paint(c,w,h);t.update(true);
  t.updateSamplingMode(B.Texture.NEAREST_SAMPLINGMODE);m.emissiveTexture=t;m.emissiveColor=B.Color3.Black();m.backFaceCulling=false;return m;
 };
 function node(name,x=0,y=0,z=0,par=root){
  const n=new B.TransformNode('Arrival '+name,scene);n.parent=par;n.position.set(x,y,z);return n;
 }
 function mesh(o,x,y,z,m,p=root){o.parent=p;o.position.set(x,y,z);o.material=m;o.isPickable=false;return o}
 function box(n,x,y,z,w,h,d,m,p=root){return mesh(M.CreateBox('Arrival '+n,{width:w,height:h,depth:d},scene),x,y,z,m,p)}
 function plane(n,x,y,z,w,h,m,p=root){return mesh(M.CreatePlane('Arrival '+n,{width:w,height:h},scene),x,y,z,m,p)}
 const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const poly=(g,ps,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...ps[0]);for(const p of ps.slice(1))g.lineTo(...p);g.closePath();g.fill()};
 const path=(g,ps,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...ps[0]);for(const p of ps.slice(1))g.lineTo(...p);g.stroke()};
 let seed=5491;
 const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const stipple=(g,w,h,k=1000,ink=['#16171c16','#ead9ba24','#392e331c'])=>{for(let i=0;i<k;i++)rect(g,r()*w|0,r()*h|0,(1+r()*4)|0,(1+r()*2)|0,ink[i%ink.length]);};
 const wall=(key,base,shade,rim)=>canvas(key,432,182,(g,w,h)=>{
  rect(g,0,0,w,h,base);rect(g,0,0,w,14,shade);rect(g,0,13,w,2,rim);
  rect(g,0,h-19,w,19,shade);rect(g,0,h-21,w,2,rim);
  for(let i=0;i<12;i++){
   const x=r()*w,y=r()*h,ww=10+r()*30;
   poly(g,[[x,y],[x+ww*.5,y-4],[x+ww,y+3],[x+ww*.88,y+7],[x+ww*.2,y+5]],'#33303b1f');
  }
  stipple(g,w,h,3400);
 });
 const stucco=wall('Cafe stucco','#887c71','#726960','#9a8b7b');
 const rental=wall('Next house','#686763','#575754','#77766f');
 const service=wall('Service wall','#766771','#5e535a','#867781');
 const asphalt=mat('Asphalt','#494b4c'),road=canvas('Road texture',416,44,(g,w,h)=>{
  rect(g,0,0,w,h,'#4d5152');stipple(g,w,h,1840,['#272b3126','#b0aaa530','#11151b1c']);
  path(g,[[2,29],[25,28],[39,31],[63,29],[70,32]],'#3d414146');
 });
 const paving=canvas('Pavement',416,30,(g,w,h)=>{
  rect(g,0,0,w,h,'#625f5a');
  for(let y=0;y<3;y++)for(let x=-1;x<29;x++){
   const t=97+(r()*22|0),p=x*15+y%2*7;rect(g,p+1,y*10+1,14,9,'rgb('+t+','+(t-4)+','+(t-9)+')');
   rect(g,p+1,y*10+1,13,1,'#aaa29a68');rect(g,p+2,(y+1)*10-1,12,1,'#393a3a63');
  }stipple(g,w,h,900);
 });
 const iron=mat('Iron','#36383c'),trim=mat('Sills','#98897a'),plinth=mat('Base','#514b49'),tile=mat('Dark brick','#423c39');
 const window=canvas('Closed upstairs shutters',128,128,(g,w,h)=>{
  rect(g,0,0,w,h,'#292d31');rect(g,6,5,w-12,h-10,'#846f62');rect(g,10,9,w-20,h-18,'#393d3b');
  for(const [x,w1] of [[13,47],[68,47]]){
   rect(g,x,11,w1,h-22,'#616961');
   for(let y=15;y<h-13;y+=7){rect(g,x+3,y,w1-6,2,'#3e4945');rect(g,x+3,y+2,w1-6,1,'#7c8072');}
   rect(g,x,11,3,h-22,'#889282');rect(g,x+w1-3,11,3,h-22,'#414943');
  }
  rect(g,60,8,7,h-16,'#2b3632');stipple(g,w,h,520);
 });
 const banner=canvas('CAFFÈ AURORA',512,95,(g,w,h)=>{
  rect(g,0,0,w,h,'#262421');rect(g,6,6,w-12,h-12,'#745946');rect(g,10,10,w-20,h-20,'#332a25');
  g.strokeStyle='#b48a5f';g.lineWidth=2;g.strokeRect(16,16,w-32,h-32);
  g.fillStyle='#be9d73';g.textAlign='center';g.textBaseline='middle';g.font='bold 54px Georgia, serif';g.fillText('CAFFÈ AURORA',w/2,h/2+3);
  for(const x of [38,w-38])poly(g,[[x,h/2-5],[x+5,h/2],[x,h/2+5],[x-5,h/2]],'#a87456');
  stipple(g,w,h,700,['#14131816','#eee0bf1f','#392e3325']);
 });
 const awning=canvas('Striped burgundy awning',360,40,(g,w,h)=>{
  rect(g,0,0,w,h,'#523c3d');
  for(let x=0;x<w;x+=39){
   rect(g,x,0,21,h,'#725653'); rect(g,x,0,2,h,'#ab807173');
   rect(g,x+23,0,2,h,'#211b2853');
   poly(g,[[x,31],[x+21,31],[x+18,h],[x+3,h]],'#6c4a4b');
  }
  rect(g,0,1,w,3,'#ae80787e');rect(g,0,h-6,w,2,'#2f222c84');stipple(g,w,h,410);
 });
 const vitrine=canvas('Morning glass',156,133,(g,w,h)=>{
  rect(g,0,0,w,h,'#282d30');rect(g,5,5,w-10,h-10,'#686056');rect(g,8,8,w-16,h-16,'#485254');
  rect(g,10,9,w-20,h-18,'#485253');rect(g,10,75,w-20,48,'#41474a');
  // Faded street reflection from the opposite sidewalk.
  poly(g,[[18,8],[42,8],[12,98],[9,98],[9,64]],'#a0a6982a');
  poly(g,[[97,8],[118,8],[76,h-9],[70,h-9]],'#b2b4a429');
  rect(g,8,81,w-16,3,'#81817247');rect(g,6,92,w-12,9,'#2b3031');
  for(let x=14;x<w-16;x+=23){rect(g,x,83,13,8,'#928068');rect(g,x,82,13,2,'#b3a082');}
  rect(g,8,115,w-16,12,'#403838');rect(g,7,58,w-14,4,'#535152');
  rect(g,w/2-2,7,4,h-14,'#5d5950');
  rect(g,14,104,28,4,'#787061');rect(g,w-28,14,10,9,'#afa08a4d');
  stipple(g,w,h,490,['#30313623','#bac0ad23','#15212623']);
 });
 const entrance=canvas('Front door glass',106,178,(g,w,h)=>{
  rect(g,0,0,w,h,'#282526');rect(g,8,5,w-16,h-8,'#685950');rect(g,12,10,w-24,112,'#454e51');
  rect(g,13,12,w-26,3,'#697475');rect(g,15,114,w-30,4,'#697475');
  poly(g,[[19,13],[37,13],[19,87],[15,94],[15,49]],'#a9aa992e');
  rect(g,41,90,25,3,'#a09a83');rect(g,61,83,4,18,'#b0a38e');
  rect(g,14,126,w-28,45,'#4f4542');rect(g,19,131,w-38,35,'#65554e');rect(g,22,135,w-44,27,'#574944');
  rect(g,38,33,32,14,'#d7c7aa');rect(g,40,36,28,1,'#6d6154');rect(g,41,39,26,1,'#6d6154');
  stipple(g,w,h,575);
 });
 const board=canvas('Menu slate',88,126,(g,w,h)=>{
  rect(g,0,0,w,h,'#644e42');rect(g,6,6,w-12,h-12,'#353837');g.textAlign='center';g.font='12px Georgia';g.fillStyle='#d5ccab';g.fillText('OGGI',w/2,24);
  for(const y of [41,54,67,85,97])path(g,[[14,y],[27,y-1],[42,y+1],[57,y]],'#a29c85',1);
  stipple(g,w,h,300);
 });
 const strip=(n,x,y,z,w,h,m)=>plane(n,x,y,z,w,h,m);
 // A single front-facing arcade wall/seam. No diagonals, lanes or free camera motion.
 box('Road',0,-.115,-1.7,21,.22,6,asphalt);
 box('Sidewalk platform',0,-.065,.16,21,.13,2.4,plinth);
 strip('Road foreground',0,-1.23,2.35,21,2.46,road);
 strip('Road lower extension',0,-4.50,2.38,29,4.15,road);
 strip('Stone curb front',0,-.13,2.24,21,.21,trim);
 strip('Setts sidewall',0,-.032,2.21,21,.085,paving);
 strip('Pavement perspective band',0,.02,3.10,21,.15,paving);
 strip('House to left',-6.25,2.43,2.55,9.25,5.1,rental);
 strip('Service house to right',8.4,2.48,2.53,4.0,5.2,service);
 strip('Cafe main facade',2.55,2.48,2.51,8.35,5.2,stucco);
 strip('Upper house front',-6.25,7.44,2.55,9.25,5.05,rental);
 strip('Upper service front',8.4,7.48,2.53,4.0,5.1,service);
 strip('Upper cafe front',2.55,7.48,2.52,8.35,5.12,stucco);
 for(const x of [-.92,1.35,3.76,6.0,-6.7,-9.3,8.3]){
  for(const y of [6.1,8.35])strip('Upper shutter',x,y,2.37,1.07,1.1,window);
 }
 box('Front stone sill',2.55,.19,2.475,8.36,.41,.13,plinth);
 box('Belting ledge',2.55,3.30,2.465,8.32,.095,.15,trim);
 box('Old gutter fascia',2.55,4.44,2.469,8.48,.13,.16,iron);
 box('Cafe entry threshold',2.55,.065,2.388,1.48,.14,.53,trim);
 for(const x of [-.22,5.35]){
  strip('Cafe display glass',x,1.25,2.429,2.25,1.76,vitrine);
  box('Projecting sill',x,.386,2.371,2.28,.102,.198,trim);
 }
 strip('Cafe front door',2.55,1.185,2.401,1.35,2.37,entrance);
 strip('Cafe canopy',2.55,2.321,2.354,7.51,.34,awning);
 strip('Cafe sign CAFFÈ AURORA',2.55,2.914,2.402,5.83,.72,banner);
 for(const x of [-.92,1.35,3.76,6.0,-6.7,-9.3,8.3]){
  strip('Upstairs closed shutters',x,3.9,2.382,1.15,1.08,window);
  box('Upstairs sills',x,3.34,2.38,1.28,.061,.099,trim);
 }
 box('Downspout',-1.58,2.03,2.392,.069,4.02,.087,iron);
 box('Downspout',6.73,2.03,2.392,.069,4.02,.087,iron);
 strip('Side doorway',-3.68,1.15,2.434,1.12,2.15,entrance);
 strip('Street chalkboard',4.00,.48,1.765,.56,.81,board);
 for(const [x,rot] of [[-1.17,-.07],[6.36,.08]]){
  const p=node('Terracotta planter',x,0,1.91);p.rotation.y=rot;
  const leaf=mat('Plant leaves '+x,'#59564c'),pot=mat('Plant pot '+x,'#6f584b');
  box('Bollard planter base',0,.15,0,.32,.29,.28,pot,p);box('Planter lip',0,.31,0,.36,.065,.30,pot,p);
  for(let j=0;j<4;j++)box('Flat pruning foliage',-.09+j*.06,.40+r()*.13,-.023,.13,.16,.11,leaf,p).rotation.z=j*.32-.4;
 }
 // Cut-in side of the same steel blue compact hatchback. Windows and trim are flat textured art.
 const car=node('Utilitaria di Ignazio',-6.48,0,.61);
 const hatch=canvas('Slate hatchback profile',300,143,(g,w,h)=>{
  rect(g,0,0,w,h,'#454c51');
  rect(g,0,0,w,3,'#333a3f');
  // Texture covers the rectangular body only; glass cabin and tyres are volumetric silhouettes.
  poly(g,[[1,32],[50,29],[154,32],[297,18],[297,113],[1,125]],'#5b666f');
  poly(g,[[1,34],[42,33],[191,34],[297,20],[297,26],[87,43],[1,45]],'#7d8483');
  path(g,[[6,104],[99,101],[212,101],[297,91]],'#2f373c',5);
  path(g,[[90,31],[94,109]],'#363c42',2);path(g,[[201,32],[197,105]],'#333b40',3);
  rect(g,105,68,22,4,'#283136');rect(g,122,67,4,2,'#828787');
  rect(g,215,34,8,5,'#8a8b85');
  stipple(g,w,h,700,['#2d32362b','#d5d6be27','#161a1c24']);
 });
 const blue=mat('Steel blue car','#697984'),darkGlass=mat('Smoked glass','#44535d'),black=mat('Tire rubber','#27292e'),wheel=mat('Worn hubcap','#909290'),bumper=mat('Bumper','#414449');
 const bright=mat('Halogen','#c5b88b'),red=mat('Rear reflector','#89574f');
 box('Main hatch shell',0,.39,0,3.37,.54,1.05,blue,car);
 plane('Textured car side',0,.443,-.53,3.36,.52,hatch,car);
 const windowCar=canvas('Hatchback cabin profile',196,77,(g,w,h)=>{
  rect(g,0,0,w,h,'#46545d');
  poly(g,[[0,h],[0,17],[16,8],[159,6],[193,61],[193,h]],'#687780');
  poly(g,[[10,16],[57,13],[57,67],[10,67]],'#43545d');
  poly(g,[[64,13],[153,12],[184,65],[65,67]],'#465662');
  path(g,[[11,18],[46,17],[54,18]],'#9aa6a178',3);
  path(g,[[66,18],[150,18],[177,57]],'#b1b19b54',4);
  rect(g,57,12,7,59,'#30363d');rect(g,10,h-10,w-21,4,'#3d4446');
  stipple(g,w,h,350);
 });
 box('Cabin mass',-.17,.801,0,1.97,.34,.96,darkGlass,car);
 plane('Cabin side art',-.17,.805,-.487,1.99,.35,windowCar,car);
 box('Bonnet',1.25,.592,-.006,.67,.15,.995,blue,car);
 box('Rear bumper',-1.61,.269,-.008,.26,.12,1.03,bumper,car);
 box('Front bumper',1.61,.269,-.008,.26,.115,1.03,bumper,car);
 box('Headlamp',1.54,.519,-.526,.22,.11,.025,bright,car);
 box('Rear car lamp',-1.55,.526,-.53,.125,.139,.032,red,car);
 for(const q of [-1.04,1.04]){
  const tire=mesh(M.CreateCylinder('Arrival car tire',{height:.22,diameter:.48,tessellation:18},scene),q,.245,-.53,black,car);
  const metal=mesh(M.CreateCylinder('Arrival car hubcap',{height:.015,diameter:.28,tessellation:14},scene),q,.245,-.647,wheel,car);
  tire.rotation.x=metal.rotation.x=Math.PI/2;
 }
 const carDoor=node('Driver swing hinge',.53,.47,-.55,car);
 box('Driver door panel',-.403,-.003,0,.79,.43,.037,blue,carDoor);
 box('Driver door handle',-.52,.107,-.026,.117,.023,.024,bumper,carDoor);
 const setCarDoor=value=>{
  const d=typeof value==='number'?Math.max(0,Math.min(1,value)):+!!value;
  carDoor.rotation.y=-d*1.31;carDoor.setEnabled(d>.02);
 };
 setCarDoor(false);
 const wear=node('Parking damage',0,0,0,car),smoke=node('Bonnet smoke',1.31,.68,0,car);
 const scratch=mat('Scratch metal','#a1a39b'),shadowWear=mat('Dent shadows','#323437');
 const dents=node('Deeper bodywork dents',0,0,0,wear);
 for(const [i,[x,y,a,l]] of [[-.85,.46,.12,.19],[-.61,.44,-.15,.22],[.54,.48,.21,.23],[.69,.43,.14,.13]].entries()){
  const p=i<2?wear:dents;
  box('Recessed scratch',x,y,-.543,l,.026,.004,shadowWear,p).rotation.z=a;
  box('Scratch glint',x+.014,y-.012,-.545,l*.69,.006,.003,scratch,p).rotation.z=a;
 }
 const puffs=[];
 for(let i=0;i<5;i++){
  const m=mat('Smoke '+i,'#555951',.99);m.alpha=.26-i*.035;m.disableDepthWrite=true;
  const p=mesh(M.CreateSphere('Arrival smoke puff '+i,{diameter:.27,segments:7},scene),-.035*i,.12+i*.135,-.06,m,smoke);
  puffs.push({p,m});
 }
 let smokeAge=0;
 scene.onBeforeRenderObservable.add(()=>{
  if(!smoke.isEnabled())return;
  smokeAge+=Math.min(.08,scene.getEngine().getDeltaTime()/1000);
  for(let i=0;i<puffs.length;i++){
   const {p,m}=puffs[i],t=(smokeAge*.26+i*.2)%1,k=.62+t*1.1;
   p.position.x=-.19*t+Math.sin(t*7+i)*.047;p.position.y=.12+t*.79;
   p.scaling.set(k*1.18,k,.84*k);m.alpha=Math.sin(Math.PI*t)*.28;
  }
 });
 const setDamage=stage=>{
  const n=typeof stage==='number'?stage:((stage==='wreck'||stage==='smoke')?3:stage==='damaged'?2:stage==='worn'?1:0);
  wear.setEnabled(n>=1);dents.setEnabled(n>=2);smoke.setEnabled(n>=3);
 };
 setDamage(0);
 return {
  root,spawn:{x:-7.1,z:0},door:{x:2.55,z:0},bounds:{minX:-8.15,maxX:8.15,minZ:0,maxZ:0},
  camera:{eye:{x:0,y:2.2,z:-12},target:{x:0,y:2.2,z:0},width:16.5},car,carDoor,setCarDoor,setDamage
 };
}
