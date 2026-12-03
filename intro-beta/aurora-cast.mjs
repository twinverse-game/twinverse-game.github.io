/** Original Aurora café cast: upright eight-way portraits at Ignazio's world scale. */
const C=Object.freeze({
 giornale:{role:'patron',name:'Il lettore',cut:'cap',coat:'cardigan',extra:'paper',skin:'#bd9478',hair:'#685b4d',hairLight:'#a08a6d',top:'#656b57',hi:'#919379',shade:'#475249',leg:'#504f4c',shoe:'#3b3933',width:1.04},
 pendolare:{role:'patron',name:'La pendolare',cut:'bob',coat:'trench',extra:'bag',skin:'#c49c83',hair:'#4e403b',hairLight:'#7d5d4b',top:'#9b856c',hi:'#c6ab86',shade:'#786653',leg:'#5f6062',shoe:'#5b4641',width:.88},
 operaio:{role:'patron',name:'L’operaio',cut:'crop',coat:'overalls',extra:'pocket',skin:'#aa7c65',hair:'#3c3a3c',hairLight:'#666368',top:'#576a77',hi:'#7e8d96',shade:'#444d5e',leg:'#535b62',shoe:'#383636',width:1.14},
 signora:{role:'patron',name:'La signora del quartiere',cut:'waves',coat:'shawl',extra:'brooch',skin:'#d0a990',hair:'#a1988f',hairLight:'#c5bbad',top:'#806475',hi:'#a78a98',shade:'#634f68',leg:'#635d64',shoe:'#6f5351',width:1.04},
 sportivo:{role:'patron',name:'Il ciclista',cut:'helmet',coat:'sport',extra:'bottle',skin:'#b8886e',hair:'#536264',hairLight:'#83948e',top:'#777454',hi:'#a7a579',shade:'#5d5b48',leg:'#495054',shoe:'#4f4e46',width:.88},
 studentessa:{role:'patron',name:'La studentessa',cut:'ponytail',coat:'jumper',extra:'book',skin:'#b98b7d',hair:'#50343b',hairLight:'#8a5e5a',top:'#776075',hi:'#a3849b',shade:'#544a63',leg:'#6d7886',shoe:'#77665c',width:.84},
 artigiana:{role:'patron',name:'L’artigiana',cut:'bandana',coat:'vest',extra:'satchel',skin:'#906751',hair:'#33373b',hairLight:'#6a6960',top:'#5a756a',hi:'#8b9b80',shade:'#4b6058',leg:'#645c55',shoe:'#443f36',width:1.06},
 impiegato:{role:'patron',name:'L’impiegato',cut:'bald',coat:'suit',extra:'briefcase',skin:'#cda182',hair:'#5d5454',hairLight:'#8b7b79',top:'#5c6171',hi:'#7e8590',shade:'#484854',leg:'#54545d',shoe:'#37363c',width:.96},
 amico:{role:'patron',name:'L’amico al bancone',cut:'curls',coat:'hoodie',extra:'scarf',skin:'#946c5c',hair:'#3d3942',hairLight:'#635962',top:'#69736a',hi:'#889886',shade:'#485b53',leg:'#71716b',shoe:'#6b5b4b',width:1.15},
 pensionato:{role:'patron',name:'Il pensionato',cut:'side',coat:'knit',extra:'cane',skin:'#c79575',hair:'#9b8e79',hairLight:'#c2b49d',top:'#7e6955',hi:'#a18d72',shade:'#655342',leg:'#66604f',shoe:'#544842',width:.91},
 insegnante:{role:'patron',name:'L’insegnante',cut:'bun',coat:'cardigan',extra:'book',skin:'#bd997c',hair:'#685251',hairLight:'#937568',top:'#797352',hi:'#9d9674',shade:'#5e654f',leg:'#504c5e',shoe:'#574a46',width:.89},
 muratore:{role:'patron',name:'Il muratore',cut:'side',coat:'vest',extra:'pocket',skin:'#a47d61',hair:'#6a6661',hairLight:'#9b8d7e',top:'#886c51',hi:'#b59572',shade:'#6a5347',leg:'#595f5a',shoe:'#474038',width:1.24},
 turista:{role:'patron',name:'La turista',cut:'cap',coat:'sport',extra:'satchel',skin:'#c29b79',hair:'#766453',hairLight:'#a18e76',top:'#576a77',hi:'#89989e',shade:'#415765',leg:'#665859',shoe:'#7a6854',width:.99},
 corriere:{role:'patron',name:'Il corriere',cut:'curls',coat:'hoodie',extra:'bag',skin:'#9e7767',hair:'#343638',hairLight:'#656342',top:'#7f5e54',hi:'#a78370',shade:'#684c4b',leg:'#54586c',shoe:'#61564f',width:.93},
 barista:{role:'staff',name:'Il barista',cut:'part',coat:'apron',extra:'towel',skin:'#c59b7b',hair:'#483b36',hairLight:'#7a5a46',top:'#d3c4a8',hi:'#e3d6b7',shade:'#a89d85',leg:'#4e5353',shoe:'#48413b',width:1.02,apron:'#6c5949'},
 cameriera:{role:'staff',name:'La cameriera',cut:'bun',coat:'apron',extra:'tray',skin:'#a47c68',hair:'#473f3f',hairLight:'#74615c',top:'#aeb5a5',hi:'#c9ceba',shade:'#909989',leg:'#5a6160',shoe:'#504a43',width:.86,apron:'#5b6b66'},
});
export const auroraRoster=Object.freeze(Object.entries(C).map(([id,v])=>Object.freeze({id,name:v.name,role:v.role})));
const N=72,H=N/2,ink='#232026';
const F=(c,x,y,w,h,co)=>{c.fillStyle=co;c.fillRect(x,y,w,h)};
function L(c,p,co,w=1){c.strokeStyle=co;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(const x of p.slice(1))c.lineTo(...x);c.stroke();}
function P(c,p,co,edge=false){c.fillStyle=co;c.beginPath();c.moveTo(...p[0]);for(const x of p.slice(1))c.lineTo(...x);c.closePath();c.fill();if(edge)L(c,[...p,p[0]],ink,edge===true?1.65:edge);}
// Upright finishing pass for the fixed 3/4 camera inside Aurora. Art is redrawn
// for front, front 3/4, profile, back 3/4 and back; mirrored for left variants.
function standing(c,v,face,frame,pose,tick){
 const moving=frame>0,step=moving?Math.sin((frame-.35)*Math.PI*2/8):0,t=tick%2?1:-1;
 const flip=face>4,look=flip?8-face:face,back=look<2,profile=look===2,diag=look===1||look===3;
 const sit=pose==='sit'||pose==='seated'||pose==='sip-seated',stun=pose==='startle'||pose==='recoil'||pose==='surprise'||pose==='stagger';
 const talk=pose==='talk'||pose==='argue'||pose==='shove'||pose==='apologize',work=pose==='work'||pose==='serve',sip=pose==='sip'||pose==='sip-seated';
 c.save();if(flip){c.translate(72,0);c.scale(-1,1);}
 const bodyDrop=sit?11:0,bob=moving?-Math.abs(step)*1.35:0;
 c.translate(stun?-t*1.1:0,bodyDrop+bob+(stun?-t*.6:0));
 const width=(profile?.66:diag?.88:1)*v.width;
 const nose=profile?6.2:diag?3.7:0;
 const sway=stun?-t*2.15:step*.6;
 const torso=36+sway,coatBase=48;
 // Both legs retain a dark contour and visible shoes across all directions.
 function leg(s,q,far){
  const anchor=torso+s*5.7*width,side=profile?1:diag?.65:0;
  const off=(moving?q*6.2:0)*side+(stun?s*1.2:0),footY=sit?58.8:67-(moving?Math.max(0,q)*1.75:0);
  const x=anchor+off+(sit?(profile?7:diag?3:s*1.7):0),y=footY;
  const knee=sit?[[anchor,coatBase],[anchor+3.1+(profile?4:0),52],[x,y]]:[[anchor,coatBase],[anchor+off*.48,57],[x,y]];
  L(c,knee,ink,8.05);L(c,knee,far?v.shade:v.leg,6.1);
  L(c,[[anchor-1.6,coatBase],[knee[1][0]-1.3,knee[1][1]],[x-1.45,y-1.8]],far?'#8b85825a':'#a3a09977',1.31);
  const toe=profile?5:diag?3:2;
  P(c,[[x-3.1,y-2.8],[x+2.1,y-2.1],[x+toe,y-.9],[x+toe+.1,y+1.15],[x-3.35,y+1.5]],v.shoe,1.35);
  L(c,[[x-2.5,y+.55],[x+toe-.7,y+.75]],'#bead938f',1.03);
 }
 leg(-1,-step,true);leg(1,step,false);
 const bx=(x)=>torso+(x-36)*width;
 function cuff(s,near){
  const x=bx(36+s*13.1),reach=stun?8.3:talk?6.5:work?5.8:sip?4.7:0;
  const raise=stun?11.2:talk?9:work?7.3:sip?15:0;
  const act=near&&(talk||work||sip)||stun;
  const elbow=[x+s*1.4+(near?step*2.2:0)+(act?s*3.1:0),36.3];
  const end=[x+s*(1.15+(act?reach:0))+(near?step*2.55:0),45.4-(act?raise+t*1.8:0)];
  if(sip&&act){end[0]=torso+nose+3;end[1]=27.9+t*.78;}
  L(c,[[x-s*2,28.1],elbow,end],ink,7.6);
  L(c,[[x-s*2,28.1],elbow,end],near?v.top:v.shade,5.75);
  L(c,[[x-s*1.5,29.3],[elbow[0]-1,elbow[1]],[end[0]-1.2,end[1]-.65]],v.hi,1.12);
  P(c,[[end[0]-1.75,end[1]-1],[end[0]-1.8,end[1]+1.64],[end[0]-.5,end[1]+2.9],[end[0]+1.4,end[1]+2.3],[end[0]+2,end[1]+.5],[end[0]+1.5,end[1]-1]],v.skin,1.12);
  if(sip&&act){
   P(c,[[end[0]-.7,end[1]-2.9],[end[0]+2.75,end[1]-3.2],[end[0]+3.7,end[1]-1.25],[end[0]+2.5,end[1]+.35],[end[0]-.5,end[1]]],'#d2c4ac',1.02);
   F(c,end[0]+.15,end[1]-2.8,2.4,.74,'#655047');
  }
  return end;
 }
 cuff(-1,false);
 const shoulder=29-(v.coat==='shawl'?1.9:0),jacket=[
  [bx(23),shoulder],[bx(28),25.2],[bx(32),24.8],[bx(40),24.8],[bx(45),25.8],[bx(49),29.5],[bx(46.1),38.5],[bx(46.7),46.3],[bx(41),48.5],[bx(28.6),47.7],[bx(24.8),44],[bx(25.5),36]
 ];
 P(c,jacket,v.top,2.05);
 P(c,[[bx(24.7),30],[bx(29.5),27.4],[bx(33),27.4],[bx(30.2),32],[bx(29.8),37],[bx(26.55),38.9]],v.hi);
 P(c,[[bx(44.8),27.2],[bx(47.6),29.3],[bx(45.3),35],[bx(45.6),43.9],[bx(42),46.65],[bx(39.6),44.0],[bx(43.06),37]],v.shade);
 L(c,[[bx(26.3),44.5],[bx(33),46],[bx(43),46]],v.shade,1.25);
 const seam=torso+nose*.72;
 if(v.coat==='apron'){
  L(c,[[bx(31),26.5],[bx(31.3),34],[bx(35.9),44]],v.apron,2.55);L(c,[[bx(42),26.5],[bx(41),34],[bx(38),44]],v.apron,2.55);
  if(!back){P(c,[[bx(29),33],[bx(42.4),33],[bx(45),48],[bx(27.5),48]],v.apron,1.13);F(c,bx(38.1),41,4.0,1.1,'#a89482');}
 }else if(v.coat==='overalls'){
  L(c,[[bx(31),26.8],[bx(31.5),34],[bx(31),46]],'#a59d89',2);L(c,[[bx(42),27.0],[bx(41.5),34.3],[bx(40.9),46]],'#a59d89',2);
  L(c,[[bx(31),36.5],[bx(42),36.5]],'#4e5e6a',2.45);F(c,bx(35),39.5,3.8,2.35,v.shade);
 }else if(v.coat==='shawl'){
  L(c,[[bx(24),31],[bx(30),29.8],[bx(39),31],[bx(46),34.8]],v.hi,3.1);
  L(c,[[bx(24.7),34],[bx(32),34],[bx(39),35],[bx(44),38.5]],v.shade,1.15);F(c,bx(41),34.9,1.8,2.0,'#c7ab7b');
 }else if(v.coat==='suit'){
  L(c,[[bx(28),27],[seam-1.8,35.9],[seam-1.1,43],[bx(43.7),28]],v.shade,2.1);
  if(!back)L(c,[[seam-1,32],[seam-.25,40.5]],'#b4a58c',1.9);
 }else if(v.coat==='sport'){
  L(c,[[bx(24),31],[bx(26),42]],'#c5bd89',1.6);L(c,[[bx(46),30],[bx(44),42]],'#c5bd89',1.6);
 }else{
  L(c,[[seam,31],[seam,44.4]],v.shade,back?.85:1.4);
  if(v.coat==='hoodie')L(c,[[bx(30),27],[bx(32),33],[bx(37),35],[bx(42),28]],v.hi,2.2);
  if(v.coat==='trench')L(c,[[bx(26),40.2],[bx(45),40.2]],v.hi,1.35);
  if(v.coat==='knit'||v.coat==='cardigan')for(let q=0;q<5;q++)F(c,bx(29+q*3.2),35.2,1.0,7.1,'#deccad2b');
 }
 const near=cuff(1,true);
 // Hair mass, profiles, eyes and mouth are redrawn per facing. The actor is
 // recognisable both in the queue's rear silhouettes and after it turns.
 const hx=36+nose+sway*.5,hy=16+(stun?-t*.66:0),ha=v.hair;
 if(v.cut==='bob'||v.cut==='waves'||v.cut==='ponytail')P(c,[[hx-7.9,hy-2],[hx-7.1,hy-7.3],[hx,hy-11],[hx+7.5,hy-7],[hx+8.2,hy+2.3],[hx+6.6,hy+8.7],[hx-6,hy+8.9],[hx-8.6,hy+4]],ha,1.45);
 if(v.cut==='ponytail')P(c,[[hx-6,hy-2],[hx-9.2,hy+2],[hx-12,hy+6],[hx-10,hy+11],[hx-6,hy+7],[hx-4,hy+4]],ha,1.32);
 if(v.cut==='bun')P(c,[[hx-7.9,hy-6],[hx-9,hy-10],[hx-7.2,hy-13],[hx-3.2,hy-13],[hx-1.8,hy-10.2],[hx-3.2,hy-7]],v.hairLight,1.4);
 if(!profile&&!diag){
  P(c,[[hx-7.4,hy-5],[hx-5.7,hy-8.3],[hx+3,hy-9.3],[hx+6.2,hy-6],[hx+7.2,hy-.1],[hx+5.9,hy+5.5],[hx+3.8,hy+8.35],[hx-3.2,hy+8.2],[hx-5.8,hy+5.5],[hx-7.3,hy+.2]],back?ha:v.skin,1.5);
 }else{
  P(c,[[hx-7.7,hy-4],[hx-5.6,hy-8],[hx-1.5,hy-9.25],[hx+4.8,hy-7.5],[hx+6.2,hy-3.7],[hx+(back?6.8:8.2),hy+.3],[hx+5.65,hy+2.1],[hx+6.2,hy+5],[hx+3.6,hy+8],[hx-1.55,hy+8.15],[hx-5.6,hy+5.4]],back?ha:v.skin,1.5);
 }
 if(v.cut!=='bald'){
  const high=v.cut==='waves'||v.cut==='curls';
  P(c,[[hx-7.6,hy-3],[hx-7.8,hy-6.0],[hx-5,hy-9.5],[hx-2.2,hy-(high?11.2:10)],[hx+1.0,hy-(high?11.4:10.4)],[hx+4.7,hy-9.8],[hx+6.85,hy-7],[hx+6.9,hy-4.4],[hx+3.3,hy-3.7],[hx-1.5,hy-4.0],[hx-5.3,hy-.9]],ha,1.4);
  for(const [x,y,a] of [[-5,-7.2,2.2],[-2.2,-8.6,2.7],[1.2,-8.2,2.6],[3.6,-6.8,2.1]])F(c,hx+x,hy+y,a,1.23,v.hairLight);
 }else if(back)L(c,[[hx-5.7,hy-2.5],[hx-4.5,hy+3],[hx,hy+5.3],[hx+4.8,hy+3]],v.hairLight,2.6);
 else {L(c,[[hx-4.8,hy-5.2],[hx-1.5,hy-7.8],[hx+1.2,hy-7.8]],'#d6b398',1.75);L(c,[[hx-6.3,hy-.5],[hx-4.7,hy+5.3]],v.hair,1.6);}
 if(v.cut==='cap'||v.cut==='helmet'){
  const hd=v.cut==='helmet';
  P(c,[[hx-8,hy-4],[hx-7.6,hy-8.6],[hx-3.6,hy-11.2],[hx+2.7,hy-10.8],[hx+7.1,hy-7.6],[hx+7.9,hy-4],[hx+(profile?10:8.2),hy-2.9],[hx+3.4,hy-2.4],[hx-4.1,hy-3.2]],v.hairLight,1.2);
  L(c,[[hx-3.1,hy-8.3],[hx+1.4,hy-9.3],[hx+4.3,hy-8.0]],ha,1.05);
  if(hd)for(const d of [-3.6,-.6,2.5,5.1])F(c,hx+d,hy-7,1.1,2.3,ha);
 }
 if(v.cut==='bandana')L(c,[[hx-6.6,hy-3],[hx-.5,hy-4.7],[hx+6.1,hy-3.45]],'#a3796e',2.6);
 if(!back){
  const ey=hy-.38,ex=hx+(profile?3.8:diag?2.45:0);
  F(c,ex-2.65,ey,1.68,1.25,'#4e3d39');if(!profile)F(c,ex+1.24,ey,1.55,1.25,'#4e3d39');
  if(v.extra==='briefcase'||v.extra==='book')L(c,[[ex-3.5,ey-.5],[ex+3.3,ey-.35]],'#796d69',.85);
  F(c,ex-.3,ey+2.2,1.2,.95,'#a27661');
  L(c,[[ex-1.15,hy+4.53],[ex+1.3,hy+4.60+(talk&&tick?1.1:0)]],'#986f62',talk&&tick?1.5:.85);
 }
 if(v.extra==='paper'&&(sit||!moving)){
  const y=sit?43.4:47;P(c,[[bx(24),y],[bx(43),y-2],[bx(45),y+7],[bx(26),y+9]],'#bfb59c',1.1);
  for(let i=0;i<3;i++){L(c,[[bx(26),y+2+i*2],[bx(33),y+1+i*2]],'#7c776d',.65);L(c,[[bx(36),y+1+i*2],[bx(42),y+i*2]],'#7c776d',.65);}
 }else if(['bag','satchel','briefcase','book','bottle','cane'].includes(v.extra)){
  const [nx,ny]=near,ex=nx+1.7,ey=ny+2.7;
  if(v.extra==='cane'){
   L(c,[[ex-1,ey-2],[ex+2,ey-3],[ex+4,ey-.7],[ex+3.4,ey+19]],ink,2.4);
   L(c,[[ex-1,ey-2],[ex+2,ey-3],[ex+4,ey-.7],[ex+3.4,ey+19]],'#9d8365',1.2);
  }else if(v.extra==='book'){
   P(c,[[ex-5.1,ey-2],[ex+2.6,ey-1.9],[ex+2.6,ey+5],[ex-4.6,ey+5.6]],'#827086',1.15);L(c,[[ex-4,ey+4.5],[ex+2,ey+4.1]],'#d4c6a9',.84);
  }else if(v.extra==='bottle'){
   P(c,[[ex-1,ey-2.2],[ex+.95,ey-2.3],[ex+2.5,ey+4.65],[ex+1.7,ey+5.9],[ex-1.9,ey+5.6]],'#919879',1.05);
  }else if(v.extra==='satchel'){
   L(c,[[bx(28),26.8],[bx(35),36],[bx(44),45.1]],'#92735d',1.65);
   P(c,[[bx(39.2),40.5],[bx(48),40.2],[bx(48.4),47.5],[bx(39.2),47.9]],'#77594a',1.21);
  }else{
   P(c,[[ex-4.1,ey-.5],[ex+4.0,ey-1.05],[ex+4.8,ey+6.6],[ex-3.6,ey+7.25]],v.extra==='briefcase'?'#67606a':'#76574a',1.25);
   L(c,[[ex-1.6,ey],[ex-1.3,ey-3.1],[ex+1.9,ey-3.1],[ex+2.4,ey]],'#b49575',.9);
   L(c,[[ex-3.25,ey+2],[ex+3.2,ey+1.6]],'#ac9477',.75);
  }
 }else if(v.extra==='tray'&&work){
  const [x,y]=near;P(c,[[x-4,y],[x+4.4,y-.6],[x+6.4,y+1.75],[x+2.7,y+3.1],[x-4.3,y+2]],'#a3a39a',1.2);
  P(c,[[x-1.9,y-1.9],[x+1.2,y-2.1],[x+1.1,y+.7],[x-1.65,y+.7]],'#d2c3ad',.82);
 }else if(v.extra==='towel'){F(c,bx(26.2),40.2,3,7.6,'#bdb3a3');}
 else if(v.extra==='scarf')L(c,[[bx(29),27],[bx(34),31],[bx(41),28]],'#ab856d',2.4);
 c.restore();
}
export function createAuroraCast(B,scene){
 function make(id){
  const k=typeof id==='number'?(auroraRoster[((Math.trunc(id)%auroraRoster.length)+auroraRoster.length)%auroraRoster.length]?.id):id;
  const v=C[k]??C.giornale,profile=C[k]?k:'giornale';
  const tex=new B.DynamicTexture('Aurora · '+v.name,{width:N,height:N},scene,false,B.Texture.NEAREST_SAMPLINGMODE);tex.hasAlpha=true;
  const m=new B.StandardMaterial('Aurora · '+v.name+' material',scene);
  m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=B.Color3.White();m.disableLighting=true;m.backFaceCulling=false;m.specularColor=B.Color3.Black();m.alphaCutOff=.42;m.transparencyMode=1;
  const mesh=B.MeshBuilder.CreatePlane('Aurora · '+v.name,{width:1.67,height:1.82},scene);
  mesh.material=m;mesh.isPickable=false;
  let previous=null,dir=4,dist=0,key='',clock=0,chosen='idle';
  const setEnabled=on=>{mesh.setEnabled(!!on);if(!on){previous=null;dist=0;clock=0;}};
  function update(pos,heading,moving=false,pose='idle'){
   const next=pose==='leave'?'idle':pose;
   if(next!==chosen){clock=0;chosen=next;}
   if(previous){const d=Math.hypot(pos.x-previous.x,pos.z-previous.z);if(moving&&d<.9)dist+=d;}
   previous={x:pos.x,z:pos.z};
   const camera=scene.activeCamera;
   // Use the fixed camera's projection for orientation, not a twisting overhead view.
   const point=camera?.globalPosition??camera?.position, dx=point?point.x-pos.x:0,dz=point?point.z-pos.z:-1;
   if(heading&&Math.hypot(heading.x,heading.z)>1e-4){
    const toward=dx*heading.x+dz*heading.z,right=-dz*heading.x+dx*heading.z;
    dir=(Math.round(Math.atan2(right,-toward)*4/Math.PI)+8)%8;
   }
   if(['work','talk','startle','sip','sip-seated','argue','shove','apologize','recoil','surprise','stagger','serve'].includes(chosen))clock+=Math.min(.075,Math.max(0,scene.getEngine().getDeltaTime()/1000));
   const frame=moving?1+Math.floor(dist*8/1.82)%8:0,tick=Math.floor(clock/(chosen==='startle'?.10:.20))%2;
   const newKey=[dir,frame,chosen,tick].join('|');
   if(newKey!==key){const ctx=tex.getContext();ctx.clearRect(0,0,N,N);ctx.imageSmoothingEnabled=false;standing(ctx,v,dir,frame,chosen,tick);tex.update(true);key=newKey;}
   const q=chosen==='sit'||chosen==='seated'||chosen==='sip-seated';
   mesh.position.set(pos.x,(pos.y??0)+(q?.882:.820),pos.z);
   // All actors stay vertically oriented; point to camera horizontally.
   mesh.rotation.y=Math.atan2(dx,dz)+Math.PI;
   mesh.metadata={id:profile,heading:dir,frame,pose:chosen,role:v.role};
  }
  update({x:0,z:0},{x:0,z:1});setEnabled(false);
  return {mesh,update,setEnabled,dispose(){mesh.dispose(false,true);}};
 }
 return {make,roster:auroraRoster};
}
