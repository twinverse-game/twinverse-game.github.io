import {drawArmedNPC} from './street-object-art.mjs?v=r37';
import {drawAuroraSprite} from './aurora-sprite.mjs?v=r26';
/** Original Aurora café cast: upright eight-way portraits at Ignazio's world scale. */
// Six human silhouettes. Repeated models have independent dye/hair/accessory sets.
const TYPES=Object.freeze({
 suit:{cut:'part',coat:'suit',extra:'none',width:1.04,height:1.10},
 dress:{cut:'bob',coat:'dress',extra:'none',width:.92,height:.99},
 student:{cut:'cap',coat:'zip',extra:'backpack',width:.88,height:.92},
 pigtails:{cut:'pigtails',coat:'cardigan',extra:'satchel',width:.86,height:.89},
 casual:{cut:'reverse-cap',coat:'tee',extra:'none',width:1.08,height:1.00},
 tracksuit:{cut:'ponytail',coat:'sport',extra:'none',width:.97,height:1.02}
});
const character=(archetype, name, colors, changes={})=>{
 const [skin,hair,hairLight,top,hi,shade,leg,shoe,accessory,accessoryLight]=colors.split(' ');
 return Object.freeze({...TYPES[archetype],archetype,name,skin,hair,hairLight,top,hi,shade,leg,shoe,accessory,accessoryLight,role:'patron',...changes});
};
const C=Object.freeze({
 giornale:character('suit','Il lettore','#bd9478 #3c332c #6a5948 #44434b #696871 #303038 #3e3b45 #2a2930 #29262d #ab9379',{extra:'paper'}),
 pendolare:character('dress','La pendolare','#c49c83 #423331 #725644 #45464d #6d6c6d #32313a #3c3942 #423c44 #60535d #a18b86'),
 operaio:character('casual','L’operaio','#aa7c65 #333035 #615355 #616659 #929380 #435044 #53524e #343130 #566057 #9a9575',{height:1.05}),
 signora:character('tracksuit','La signora del quartiere','#d0a990 #6e605f #9c8686 #695e72 #978899 #4c4557 #544d64 #49444a #77788a #c4b8aa',{height:.96}),
 sportivo:character('tracksuit','Il ciclista','#b8886e #50443d #7e6653 #596a66 #829688 #3d514e #475953 #363d3a #879788 #c0be9a'),
 studentessa:character('pigtails','La studentessa','#b98b7d #4b3336 #805651 #745c66 #a37c88 #584652 #585866 #49414a #71574a #b38c68'),
 artigiana:character('dress','L’artigiana','#906751 #333138 #656063 #4b4d52 #74777a #373945 #434650 #333139 #726568 #a78578',{height:1.03}),
 impiegato:character('suit','L’impiegato','#cda182 #453a36 #775f50 #41454f #686f79 #2d313a #3d4149 #2e2f37 #28252c #bca699',{height:1.06,extra:'briefcase'}),
 amico:character('casual','L’amico al bancone','#946c5c #353238 #63545a #68736b #879687 #495a53 #565650 #514549 #63736a #989d82'),
 pensionato:character('suit','Il pensionato','#c79575 #69615a #a79784 #504b49 #78746a #3b373b #474444 #3e3538 #28252b #a98e72',{height:.96,cut:'side'}),
 insegnante:character('pigtails','L’insegnante','#bd997c #493735 #795a4f #6d6a53 #999577 #515542 #56505f #403841 #68505f #a27b87',{height:.95}),
 muratore:character('casual','Il muratore','#a47d61 #625348 #997c63 #7b6654 #a58469 #5f4b43 #4f5951 #3e3836 #635554 #a78271',{height:1.06}),
 turista:character('student','La turista','#c29b79 #655343 #967b5f #516975 #7b8e9b #3e5261 #62585a #4d4244 #716356 #a69479'),
 corriere:character('student','Il corriere','#9e7767 #343034 #655754 #786050 #aa8068 #5b4846 #515663 #4e4442 #5b6379 #9f8c7c',{height:.97}),
 barista:character('suit','Il barista','#c59b7b #443533 #795643 #b7ad94 #d8cbb1 #8e8579 #4e5353 #48413b #6c5949 #a89482',{role:'staff',coat:'apron',extra:'towel',apron:'#6c5949',height:1.02}),
 cameriera:character('dress','La cameriera','#a47c68 #443639 #745a57 #a2ac9a #c2cbb7 #7e897a #5a6160 #504a43 #5b6b66 #a09283',{role:'staff',coat:'apron',cut:'bun',extra:'tray',apron:'#5b6b66',height:.94})
});
const auroraRoster=Object.freeze(Object.entries(C).map(([id,v])=>Object.freeze({id,name:v.name,role:v.role,archetype:v.archetype,height:1.27*v.height})));
const N=72,PIXELS=144,ink='#232026';
const F=(c,x,y,w,h,co)=>{c.fillStyle=co;c.fillRect(x,y,w,h)};
function L(c,p,co,w=1){c.strokeStyle=co;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.beginPath();c.moveTo(...p[0]);for(const x of p.slice(1))c.lineTo(...x);c.stroke();}
function P(c,p,co,edge=false){c.fillStyle=co;c.beginPath();c.moveTo(...p[0]);for(const x of p.slice(1))c.lineTo(...x);c.closePath();c.fill();if(edge)L(c,[...p,p[0]],ink,edge===true?1.65:edge);}
// Upright finishing pass for the fixed 3/4 camera inside Aurora. Art is redrawn
// for front, front 3/4, profile, back 3/4 and back; mirrored for left variants.
function standing(c,v,face,frame,pose,tick){
 const moving=frame>0,step=moving?Math.sin((frame-.35)*Math.PI*2/8):0,t=tick%2?1:-1;
 const flip=face>4,look=flip?8-face:face,back=look<2,profile=look===2,diag=look===1||look===3;
 const sit=['sit','seated','sip-seated'].includes(pose),stun=['startle','recoil','surprise','stagger','hit'].includes(pose),guard=['windup','guard','ready'].includes(pose),strike=['shove','attack','punch','kick'].includes(pose),fall=['fall','down','ground','ko','recover'].includes(pose);
 const talk=pose==='talk'||pose==='argue'||pose==='apologize',work=pose==='work'||pose==='serve',sip=pose==='sip'||pose==='sip-seated';
 c.save();if(flip){c.translate(N,0);c.scale(-1,1);}
 if(fall){const lean=pose==='fall'?.69:pose==='recover'?1.16:1.41;c.translate(6,64);c.rotate(lean);c.translate(-36,-68);}
 const bodyDrop=sit?11:guard?1.15:0,bob=moving?-Math.abs(step)*1.35:0;
 c.translate(stun?-t*1.1:0,bodyDrop+bob+(stun?-t*.6:0));
 const width=(profile?.67:diag?.94:1)*v.width;
 const nose=profile?6.2:diag?3.7:0;
 const sway=stun?-t*2.15:strike?1.8:step*.6;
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
  if(v.coat==='sport')L(c,[[anchor+s*2.35,coatBase],[knee[1][0]+s*2.35,knee[1][1]],[x+s*2.01,y-1.6]],v.accessoryLight,.84);
  if(!far&&v.coat!=='suit'&&v.coat!=='dress')L(c,[[x-.52,y-1.57],[x+1.6,y-1.27]],'#d6c6ad94',.65);
 }
 leg(-1,-step,true);leg(1,step,false);
 const bx=(x)=>torso+(x-36)*width;
 function cuff(s,near){
  const x=bx(36+s*13.1),reach=strike?11:guard?2.8:stun?8.3:talk?6.5:work?5.8:sip?4.7:0;
  const raise=strike?10:guard?12:stun?11.2:talk?9:work?7.3:sip?15:0;
  const act=near&&(talk||work||sip||strike)||stun||guard;
  const elbow=[x+s*1.4+(near?step*2.2:0)+(act?s*3.1:0),36.3];
  const end=[x+s*(1.15+(act?reach:0))+(near?step*2.55:0),45.4-(act?raise+t*1.8:0)];
  if(sip&&act){end[0]=torso+nose+3;end[1]=27.9+t*.78;}
  L(c,[[x-s*2,28.1],elbow,end],ink,7.6);
  L(c,[[x-s*2,28.1],elbow,end],near?v.top:v.shade,5.75);
  if(v.coat==='tee')L(c,[[elbow[0],elbow[1]],[end[0],end[1]]],v.skin,4.92);
  if(v.coat==='sport')L(c,[[x-s*2.9,29.3],[elbow[0]-1.45,elbow[1]-.65],[end[0]-.65,end[1]-.89]],v.accessoryLight,1.08);
  L(c,[[x-s*1.5,29.3],[elbow[0]-1,elbow[1]],[end[0]-1.2,end[1]-.65]],v.hi,1.12);
  P(c,[[end[0]-1.75,end[1]-1],[end[0]-1.8,end[1]+1.64],[end[0]-.5,end[1]+2.9],[end[0]+1.4,end[1]+2.3],[end[0]+2,end[1]+.5],[end[0]+1.5,end[1]-1]],v.skin,1.12);
  if(sip&&act){
   P(c,[[end[0]-.7,end[1]-2.9],[end[0]+2.75,end[1]-3.2],[end[0]+3.7,end[1]-1.25],[end[0]+2.5,end[1]+.35],[end[0]-.5,end[1]]],'#d2c4ac',1.02);
   F(c,end[0]+.15,end[1]-2.8,2.4,.74,'#655047');
  }
  return end;
 }
 cuff(-1,false);
 const shoulder=29-(v.coat==='suit'?1.2:0),jacket=[
  [bx(23),shoulder],[bx(28),25.2],[bx(32),24.8],[bx(40),24.8],[bx(45),25.8],[bx(49),29.5],[bx(46.1),38.5],[bx(46.7),46.3],[bx(41),48.5],[bx(28.6),47.7],[bx(24.8),44],[bx(25.5),36]
 ];
 P(c,jacket,v.top,2.05);
 P(c,[[bx(24.7),30],[bx(29.5),27.4],[bx(33),27.4],[bx(30.2),32],[bx(29.8),37],[bx(26.55),38.9]],v.hi);
 P(c,[[bx(44.8),27.2],[bx(47.6),29.3],[bx(45.3),35],[bx(45.6),43.9],[bx(42),46.65],[bx(39.6),44.0],[bx(43.06),37]],v.shade);
 L(c,[[bx(26.3),44.5],[bx(33),46],[bx(43),46]],v.shade,1.25);
 L(c,[[bx(25.1),29.9],[bx(28.3),27.7],[bx(32.3),26.6]],'#e4cfb66a',.72);
 L(c,[[bx(26.2),36.8],[bx(29.1),38.1],[bx(28.7),39.98]],v.shade,.72);
 L(c,[[bx(42),42.4],[bx(45.65),41.0]],v.hi,.53);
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
 }else if(v.coat==='suit'||v.coat==='dress'){
  if(back){L(c,[[bx(31),26.9],[bx(36),29.3],[bx(41),26.9]],v.shade,1.48);L(c,[[bx(36),29.2],[bx(36),42.9],[bx(39),47.0]],v.shade,1.16);}
  else {
   const shirt=v.coat==='suit'?'#d8caba':'#9e9197';
   P(c,[[seam-4.1,26.8],[seam+4.4,26.6],[seam+1.4,36.61],[seam-1.6,37.05]],shirt);
   P(c,[[bx(28),27],[seam-3.8,28.65],[seam-1.35,39.4],[bx(31),33.7]],v.hi);
   P(c,[[bx(43.5),28],[seam+3.89,28.52],[seam-1.10,39.85],[bx(42),34.5]],v.shade);
   if(v.coat==='suit')P(c,[[seam-1.5,28.8],[seam+1.6,28.7],[seam+1.12,31.95],[seam+1.55,38.85],[seam-.50,41.08],[seam-1.68,38.78],[seam-.58,32.01]],v.accessory,.62);
   for(let q=0;q<2;q++)F(c,seam-1.2,40.1+q*3.1,1.15,1.13,v.accessoryLight);
  }
 }else if(v.coat==='sport'){
  L(c,[[bx(24),31],[bx(26),42]],v.accessoryLight,1.16);L(c,[[bx(46),30],[bx(44),42]],v.accessoryLight,1.16);
  if(!back){L(c,[[seam,27.3],[seam,46.2]],v.shade,1.63);F(c,seam-.55,32,1.15,1.53,'#d0bdb0');}
 }else if(v.coat==='tee'){
  L(c,[[bx(30.5),27.45],[bx(34),30.25],[bx(39.1),30],[bx(42),27.40]],v.shade,1.38);if(!back)L(c,[[bx(40),36.4],[bx(43),36.2],[bx(42.2),39.4]],v.shade,.96);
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
 c.save();c.translate(hx,24.3);c.scale(.88,.81);c.translate(-hx,-24.3);
 if(v.cut==='bob'||v.cut==='waves'||v.cut==='ponytail'||v.cut==='pigtails')P(c,[[hx-7.9,hy-2],[hx-7.1,hy-7.3],[hx,hy-11],[hx+7.5,hy-7],[hx+8.2,hy+2.3],[hx+6.6,hy+8.7],[hx-6,hy+8.9],[hx-8.6,hy+4]],ha,1.45);
 if(v.cut==='pigtails'){
  for(const s of [-1,1]){if(profile&&s>0)continue;const x=hx+s*(profile?6.6:7.8),w=moving?step*s*1.3:0;P(c,[[x,hy-2],[x+s*3.5,hy-.1],[x+s*(4.4+w),hy+6.6],[x+s*(2.45+w),hy+9.4],[x-s*.3,hy+5.9]],ha,1.25);F(c,x+(s<0?-2.5:.6),hy+.18,2.0,1.4,v.accessoryLight);}
 }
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
 if(v.cut==='cap'||v.cut==='reverse-cap'){
  const rev=v.cut==='reverse-cap',side=rev?-1:1,brim=!back&&!rev||back&&rev;
  P(c,[[hx-8,hy-4],[hx-7.6,hy-8.6],[hx-3.6,hy-11.2],[hx+2.7,hy-10.8],[hx+7.1,hy-7.6],[hx+7.9,hy-4],[hx+3.4,hy-3.7],[hx-4.1,hy-3.6]],v.accessory,1.25);
  L(c,[[hx-3.1,hy-8.3],[hx+1.4,hy-9.3],[hx+4.3,hy-8.0]],v.accessoryLight,1.14);
  if(profile||diag)P(c,[[hx+side*2.7,hy-4.55],[hx+side*(profile?12.75:10.1),hy-4.1],[hx+side*(profile?12.2:9.1),hy-1.9],[hx+side*4.2,hy-2.3]],v.accessory,1.15);
  else if(brim)P(c,[[hx-6,hy-4.4],[hx+6.2,hy-4.3],[hx+8.32,hy-2.35],[hx+4.22,hy-1.50],[hx-5.8,hy-1.7],[hx-8.18,hy-2.6]],v.accessory,1.05);
  else {P(c,[[hx-2.65,hy-5.03],[hx+2.65,hy-5.03],[hx+2,hy-3.45],[hx-2,hy-3.45]],ha,.64);F(c,hx-2.03,hy-3.06,4.14,.90,v.accessoryLight);}
 }
 if(v.cut==='bandana')L(c,[[hx-6.6,hy-3],[hx-.5,hy-4.7],[hx+6.1,hy-3.45]],'#a3796e',2.6);
 if(!back){
  const ey=hy-.38,ex=hx+(profile?3.8:diag?2.45:0);
  P(c,[[hx-7.15,hy-.5],[hx-4.9,hy+.2],[hx-4.0,hy+4.4],[hx-1.6,hy+6.6],[hx+4.0,hy+5.4],[hx+2.7,hy+7.82],[hx-2.85,hy+7.76],[hx-5.3,hy+5.42]],'#663a304f');
  F(c,hx-5.1,hy-2.25,2.1,1.05,'#f2c39a56');
  if(profile||diag){P(c,[[hx-4.5,hy+.1],[hx-2.6,hy+.49],[hx-3.1,hy+2.6],[hx-4.81,hy+2.28]],'#ab7959');F(c,hx-3.90,hy+.58,.83,1.23,'#794c3f');}
  L(c,[[ex-3.03,ey-1.2],[ex-1.3,ey-1.65]],'#39282b',.59);if(!profile)L(c,[[ex+1.12,ey-1.48],[ex+3.03,ey-1.22]],'#39282b',.59);
  F(c,ex-2.65,ey,1.68,1.25,'#4e3d39');if(!profile)F(c,ex+1.24,ey,1.55,1.25,'#4e3d39');
  if(v.extra==='briefcase'||v.extra==='book')L(c,[[ex-3.5,ey-.5],[ex+3.3,ey-.35]],'#796d69',.85);
  F(c,ex-.3,ey+2.2,1.2,.95,'#a27661');
  L(c,[[ex-1.15,hy+4.53],[ex+1.3,hy+4.60+(talk&&tick?1.1:0)]],'#986f62',talk&&tick?1.5:.85);
 }
 c.restore();
 if(v.extra==='paper'&&(sit||!moving&&!strike&&!guard&&!fall)){
  const y=sit?43.4:47;P(c,[[bx(24),y],[bx(43),y-2],[bx(45),y+7],[bx(26),y+9]],'#bfb59c',1.1);
  for(let i=0;i<3;i++){L(c,[[bx(26),y+2+i*2],[bx(33),y+1+i*2]],'#7c776d',.65);L(c,[[bx(36),y+1+i*2],[bx(42),y+i*2]],'#7c776d',.65);}
 }else if(v.extra==='backpack'){
  if(back||profile){const ox=back?0:-7;const pk=y=>bx(y)+ox;
   P(c,[[pk(24),33],[pk(28),29.2],[pk(41.8),29.5],[pk(45),34],[pk(45.5),45.2],[pk(40.4),48],[pk(27),47.8],[pk(23.8),43.6]],v.accessory,1.8);
   P(c,[[pk(26.9),38],[pk(41.5),37.9],[pk(42.85),45.1],[pk(26.7),45.6]],v.shade,1.06);
   L(c,[[pk(27.5),39.5],[pk(41),39.3]],v.accessoryLight,.96);F(c,pk(31),32.2,3.8,1.13,v.accessoryLight);
  }else for(const side of [-1,1]){const x=36+side*7;L(c,[[bx(x),26.9],[bx(x+side*1.4),32.56],[bx(x+side*.4),41.45]],v.accessory,2.36);L(c,[[bx(x),29],[bx(x+side*1.26),35.25]],v.accessoryLight,.87);}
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
   L(c,[[bx(28),26.8],[bx(35),36],[bx(44),45.1]],v.accessoryLight,1.28);
   P(c,[[bx(38.45),41.7],[bx(46.75),40.29],[bx(48),46.7],[bx(40.2),47.7]],v.accessory,1.32);
   L(c,[[bx(39.5),43.6],[bx(46.4),43.15]],v.accessoryLight,.93);F(c,bx(42.6),44,1.2,1.2,v.accessoryLight);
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
export function createAuroraCast(B,scene,bundle=null){
 function make(id,reprise=0){
  const k=typeof id==='number'?(auroraRoster[((Math.trunc(id)%auroraRoster.length)+auroraRoster.length)%auroraRoster.length]?.id):id;
  const v=C[k]??C.giornale,profile=C[k]?k:'giornale';
  const spriteSize=bundle?.idle?192:PIXELS;
  const tex=new B.DynamicTexture('Aurora · '+v.name,{width:spriteSize,height:spriteSize},scene,false,B.Texture.NEAREST_SAMPLINGMODE);tex.hasAlpha=true;
  const m=new B.StandardMaterial('Aurora · '+v.name+' material',scene);
  m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=B.Color3.White();m.disableLighting=true;m.backFaceCulling=false;m.specularColor=B.Color3.Black();m.alphaCutOff=.42;m.transparencyMode=1;
  // Ignazio's deployed sprite spans ~275/350 of its 1.62-unit plane (1.27 world units).
  // The tighter Aurora drawings span ~61/72 of this base height; keep all soles on the same floor.
  const height=(bundle?.idle?1.69:1.50)*v.height;
  const mesh=B.MeshBuilder.CreatePlane('Aurora · '+v.name,{width:bundle?.idle?1.24:1.10,height},scene);
  mesh.material=m;mesh.isPickable=false;
  const slot=auroraRoster.findIndex(q=>q.id===profile),instance=typeof id==='number'?Math.trunc(id):slot;
  const variant=slot<0?0:(Math.floor(instance/auroraRoster.length)+slot+reprise)%5;
  let previous=null,dir=4,dist=0,key='',clock=0,chosen='idle',stepHold=0;
  const setEnabled=on=>{mesh.setEnabled(!!on);if(!on){previous=null;dist=0;clock=0;stepHold=0;}};
  function update(pos,heading,moving=false,pose='idle',poseProgress=0,held=null){
   const dt=Math.min(.075,Math.max(0,scene.getEngine().getDeltaTime()/1000));
   const delta=previous?Math.hypot(pos.x-previous.x,pos.z-previous.z):0;
   if(moving&&delta>.001&&delta<.9){dist+=delta;stepHold=.092;}
   else stepHold=Math.max(0,stepHold-dt);
   const movingNow=moving||stepHold>0;
   const next=movingNow&&['leave','idle','talk','work'].includes(pose)?'walk':pose==='leave'?'idle':pose;
   if(next!==chosen){clock=0;chosen=next;}
   previous={x:pos.x,z:pos.z};
   const camera=scene.activeCamera;
   // Use the fixed camera's projection for orientation, not a twisting overhead view.
   const point=camera?.globalPosition??camera?.position, dx=point?point.x-pos.x:0,dz=point?point.z-pos.z:-1;
   if(heading&&Math.hypot(heading.x,heading.z)>1e-4){
    const toward=dx*heading.x+dz*heading.z,right=-dz*heading.x+dx*heading.z;
     const turn=(Math.atan2(right,-toward)*4/Math.PI-dir+12)%8-4;
    if(pose==='sit'||pose==='sip-seated'||Math.abs(turn)>.60)dir=(dir+Math.round(turn)+8)%8;
   }
   if(['work','talk','startle','sip','sip-seated','argue','shove','apologize','recoil','surprise','stagger','serve','windup','guard','ready','attack','punch','kick','hit','fall','recover'].includes(chosen))clock+=dt;
   const frame=movingNow?1+Math.floor(dist*12/(pose==='leave'?1.34:1.04))%12:0,tick=Math.floor(clock/(chosen==='startle'?.10:.20))%2;
   const armFace=dir>4?-1:dir<4?1:heading.x<0?-1:1,armed=held&&!['down','fall','ground','ko','recover'].includes(chosen);
   const newKey=[armed?held:null,armFace,armed?Math.floor(poseProgress*18):0,dir,frame,chosen,tick,chosen==='fall'?(poseProgress<.21?0:poseProgress<.82?1:2):chosen==='recover'?+(poseProgress>=.79):0].join('|');
   if(newKey!==key){
    const ctx=tex.getContext();ctx.clearRect(0,0,spriteSize,spriteSize);ctx.imageSmoothingEnabled=false;
    const drawn=armed&&drawArmedNPC(ctx,bundle,v.archetype,variant,held,armFace,chosen,Math.floor(poseProgress*18)/18,frame)||bundle?.idle&&drawAuroraSprite(ctx,bundle,v.archetype,dir,chosen,frame||tick,variant,{width:spriteSize,height:spriteSize,progress:poseProgress});
    if(!drawn){ctx.save();ctx.scale(spriteSize/N,spriteSize/N);standing(ctx,v,dir,frame,chosen,tick);ctx.restore();}
    tex.update(true);key=newKey;
   }
   const q=chosen==='sit'||chosen==='seated'||chosen==='sip-seated';
   mesh.position.set(pos.x,(pos.y??0)+(bundle?.idle?height*(222/240-.5):(q?.064:.043)+height*.455),pos.z);
   // All actors stay vertically oriented; point to camera horizontally.
   mesh.rotation.y=Math.atan2(dx,dz)+Math.PI;
   mesh.metadata={id:profile,archetype:v.archetype,heading:dir,frame,pose:chosen,held:armed?held:null,actionFrame:armed?Math.floor(poseProgress*18):null,role:v.role,height:1.27*v.height,walkSource:chosen==='walk'?(dir===4?'front':[0,1,7].includes(dir)?'rear':'side'):null,art:bundle?.walk?'r26-walk':bundle?.poses?'r25-poses':bundle?.idle?'r24-atlas':'fallback'};
  }
  update({x:0,z:0},{x:0,z:1});setEnabled(false);
  return {mesh,update,setEnabled,speaker:{id:profile,name:v.name,archetype:v.archetype,variant},dispose(){mesh.dispose(false,true);}};
 }
 return {make,roster:auroraRoster};
}
