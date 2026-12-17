import {expertPodPose,hitsExpertPod,paintExpertPod,paintExpertPodBlast,POD_EJECT,POD_BLAST} from './expert-pod-r111.mjs';
import {paintExpertEscort} from './expert-escorts-r108.mjs';
import {paintLuduboShipBank} from './ludubo-ship-bank-r105.mjs';
import {paintLuduboApproach,luduboShipApproach,LUDUBO_APPROACH_START,LUDUBO_APPROACH_END} from './ludubo-approach-r95.mjs?v=r107';
import {EVY_MAX_HP,healthPercent} from './character-vitals.mjs';
// P06.05 / ritorno da Lùdubo. World coordinates are independent of display size.
const W=360,H=528,TAU=Math.PI*2;
const AY_LOWER=31;
export const EXPERT_HOME_BLEND=2.86;
export const EXPERT_WARP_END=3.70;
const ayY=y=>y+AY_LOWER+169*Math.max(0,(y-301)/65)**1.38;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const overlap=(a,b,r)=>((a.x-b.x)**2+(a.y-b.y)**2)<r*r;
const introAi=[
 [3.4,'Evy','Dunque, mi vorresti dire come sei finito in casa mia?'],
 [3.8,'Ignazio','Te l’ho già detto. Si è aperta una porta e sono stato risucchiato.'],
 [2.0,'Evy','Ma da dove cavolo arrivi?'],
 [1.8,'Ignazio','Di San Bartolomeo.'],
 [2.8,'Evy','Bene. E su che pianeta sarebbe, San Bartolomeo?'],
 [1.7,'Ignazio','Sulla Terra.'],
 [3.2,'Evy','Mai sentita. Non è che mi stai fregando?'],
 [3.2,'Ignazio','Ma che ti devo dire, me ne invento un altro? Magari conosci Plutone.'],
 [2.8,'Evy','Di male in peggio. Almeno la terra so cos’è.'],
 [2.5,'Ignazio','Lasciamo stare. Dove mi stai portando?'],
 [4.0,'Evy','Dall’Esperto. Saprà cosa sei e forse anche come rispedirti indietro.'],
 [3.5,'Ignazio','La tua astronave assomiglia davvero a come l’ho immaginata.'],
 [1.5,'Evy','In che senso?'],
 [3.0,'Ignazio','Credo proprio di essere entrato nel mio libro.'],
 [1.9,'Evy','Un libro? Cos’è?'],
 [2.5,'Ignazio','È dove scrivi una storia.'],
 [4.0,'Evy','So cos’è una storia. Le leggo tutti i giorni sul mio ZaKi.'],
 [3.4,'Evy','Mi sa che i nostri mondi sono veramente molto distanti.'],
 [3.9,'Ignazio','Se sono così distanti, come faccio ad averti immaginata?'],
 [0.8,'Evy','Io…'],
];
const introExpert=[
 [5.1,'',''],
 [3.8,'Radio','L’Autore non lo permetterà mai.'],
];
// Sparse foreground hazards while the standard dialogue lane remains active.
const narrativeRocks=[
 [3.4,74,14,109,18],
 [13.5,180,17,115,0],
 [24.5,293,13,121,-13],
 [36.8,107,17,112,21],
 [47.9,267,15,119,-15],
];
const capsuleLines=[
 [4,'Evy','Posso aiutarti. O ci rivediamo dall’altra parte dello specchio.'],
 [5,'L’Esperto','Tutto quello che mi portavi lo trasformavo in gemme.'],
];
const POD_DIALOGUE_TIME=capsuleLines.reduce((sec,[len])=>sec+len,0);
const assets=Object.freeze({
 ai:'./night-ay-crown-r93.webp',ayBare:'./night-ay-bare-r93.webp',ayCrown:'./ay-crown-loose-r93.webp',ayPlanet:'./ay-planet-r89.webp',ayGrip:'./ay-grip-r89.webp',ayAnchor:'./ay-anchor-r89.webp',aySweep:'./ay-sweep-r89.webp', expert:'./night-expert-ship.webp',expertPodCast:'./expert-motion-r101.webp',ludubo:'./night-ludubo-orbit.webp',polyps:'./night-polipi.webp',ship:'./evy-ship-art.webp',
});
export function createNightFlight(kind,{onFinish=()=>{},onCue=()=>{},onDialogue=()=>{},assetUrls={},externalDialogue=false,externalVitals=false}={}){
 if(!['ai','expert'].includes(kind))throw Error('Tratta sconosciuta');
 const ai=kind==='ai';
 const art={};
 if(typeof Image==='function')for(const [key,val] of Object.entries({...assets,...assetUrls})){
  if(!val)continue;
  art[key]=new Image();
  art[key].src=new URL(val,import.meta.url).href;
 }
 let seed=ai?97118:48093;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
 const stars=Array.from({length:100},()=>({x:rng()*W,y:rng()*H,r:.25+rng()*1.3,s:14+rng()*100,a:.25+rng()*.75}));
 const damageUnit=EVY_MAX_HP/7;
 const me={x:180,y:425,hp:EVY_MAX_HP,max:EVY_MAX_HP,lives:3,iframe:0,roll:0,rollCd:0,charge:0,cd:0,special:1};
 const foes=[],bullets=[],shots=[],dust=[],rocks=[],gems=[],impactMarks=[],expertLayers=new Map();
 let captionLimit=393;
 let ultraDropped=false,ultraTaken=false,ultraEye=0,ultraNotice=0,expertStarter=false,expertGemNext=0;
 const ultraThreshold=()=>boss.hp<=boss.max*.20;
 const eyeAnchor={dx:105,y:ayY(111)},armSource={x:W+106,y:H+112};
 const GRIP_CONTACT=.86, RISE_START=1.31, RISE_END=3.94;
 const AY_FALL_END=2.42, AY_CROWN_EXIT=3.25;
 // Detached asset uses the same registered source rectangle as the boss.
 const CROWN={x:165,y:0,w:330,h:135};
 const crownPose=age=>{
  const u=clamp(age/AY_CROWN_EXIT,0,1);
  return {x:435-.9*(-70+450*(CROWN.x+CROWN.w/2)/768)-120*u+11*Math.sin(u*8.6),
          y:ayY(66+300*(CROWN.y+CROWN.h/2)/512)-65*(1-Math.exp(-age*3))-194*u**2.4,
          angle:-.66*u+.27*Math.sin(u*9.4)};
 };
 const ayLayer={body:null,anchor:null};let gripContact=false;
 const sweepPose=a=>{
  const q=a.t-a.wind;
  const u=q<0?0:q<.34?ease(q/.31):q<1.71?1:1-ease((q-1.71)/.29);
  return {x:lerp(armSource.x,a.x,u),y:lerp(armSource.y,a.y,u),u,q};
 };
 const boss={x:180,y:128,max:390,hp:390,scars:0,arm:null,can:[],delay:0,open:0,flash:0};
 const SWEEP_PALM_X=[.55,.56,.58,.59,.56,.57,.55,.56,.55],SWEEP_PALM_Y=[.63,.61,.58,.59,.59,.60,.58,.50,.49];
 const approach=[{n:2,p:0},{n:3,p:1},{n:3,p:2},{n:5,p:2},{n:7,p:3},{n:9,p:3}];
 const planet={x:174,y:ayY(222),r:61},scratchSpot={x:335,y:ayY(232)};
 let scratchAge=-1,scratchWave=null;
 const cutX=x=>435-.9*x;
 const palette=['#b1a799','#f5c763','#f46770','#c9abfa'];
 let now=0,t=0,stage='intro',script=ai?introAi:introExpert,idx=0,dtime=0,caption=null,wave=0,waveDelay=.3,cleared=0,astTime=2.3;
 let capsuleSource=180,capsuleHit=null;
 let hurtFlash=0,shake=0,finish=false,passed=0,lastA=false,lastB=false,retryFrom='waves',introRock=0;
 const notify=(speaker,line,len)=>{caption=line?{speaker,line,left:len}:null;onDialogue(speaker,line,len)};
 function say(s,line,d){notify(s,line,d)}
 function scriptStart(lines){script=lines;idx=0;dtime=lines[0]?.[0]??0;const q=lines[0];if(q)notify(q[1],q[2],q[0]);}
 function scriptTick(dt,end){
  dtime-=dt;
  if(dtime>0)return;
  const q=script[++idx];
  if(!q){end();return}
  dtime=q[0];notify(q[1],q[2],q[0]);
 }
 function phase(s){stage=s;t=0;boss.delay=0;boss.open=0;boss.arm=null;scratchAge=-1;scratchWave=null;}
 function spark(x,y,c,n=7,force=55){
  for(let i=0;i<n;i++){
   const a=rng()*TAU,v=(.35+rng()*.65)*force,l=.22+rng()*.52;
   dust.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l,max:l,c,r:1+rng()*3.8});
  }
 }
 function impactAt(x,y,kind){
  const n=kind==='armor'?5:kind==='ship'?16:12;
  const col=kind==='armor'?'#9cc9e1':kind==='ship'?'#ff8b89':kind==='palm'?'#ffbd76':'#fff58a';
  impactMarks.push({x,y,kind,col,life:.24,max:.24,turn:rng()*TAU});
  if(impactMarks.length>18)impactMarks.shift();
  spark(x,y,col,n,kind==='armor'?47:110);
 }
 function dropUltra(){
  if(ultraDropped)return;
  ultraDropped=true;ultraNotice=2.4;
  gems.push({x:boss.x+eyeAnchor.dx,y:eyeAnchor.y+18,age:0,ultra:true});
  impactAt(boss.x+eyeAnchor.dx,eyeAnchor.y,'eye');
  onCue('pickup');
 }
 function expertGem(x,y,ultra=false){
  if(ultra){
   if(ultraDropped)return;
   ultraDropped=true;ultraNotice=2.4;
  }else if(gems.filter(g=>!g.ultra).length>=3)return;
  gems.push({x:clamp(x,22,W-22),y:clamp(y,125,345),age:0,ultra,expert:true});
  if(ultra)impactAt(x,y,'eye');else spark(x,y,'#b3fffb',8,44);
 }
 function hit(p=1,source='enemy'){
  if(me.iframe>0||me.roll>0||(stage==='intro'&&source!=='meteor')||stage==='retry'||stage==='warp'||stage==='capsuleScene')return false;
  me.hp=Math.max(0,me.hp-p*damageUnit);if(me.hp<1e-6)me.hp=0;me.charge=Math.max(0,me.charge-1);me.iframe=1.15;shake=.25;hurtFlash=.19;
  impactAt(me.x,me.y,'ship');onCue('hit');
  if(!me.hp){passed+=1;me.lives=Math.max(0,me.lives-1);retryFrom=stage;phase('retry');bullets.length=0;shots.length=0;foes.length=0;}
  return true;
 }
 function addShot(x,y,vx,vy,{style=ai?'acid':'gem',r=5,hurt=1}={}){
  if(bullets.length<170)bullets.push({x,y,vx,vy,r,style,hurt,age:0});
 }
 function aimed(x,y,speed,count=1,spread=.23,opt={}){
  const a=Math.atan2(me.y-y,me.x-x);
  for(let i=0;i<count;i++){const q=a+(i-(count-1)/2)*spread;addShot(x,y,Math.cos(q)*speed,Math.sin(q)*speed,opt);}
 }
 function spawnPolyp(i,x,y=-26){
  const p=i%4;foes.push({x,y,bx:x,vx:0,vy:28+p*8,hp:2+(p>1?2:0)+(p===3?1:0),r:12+p,t:rng()*3,u:0,fire:.53+rng()*.96,type:'polyp',p});
 }
 function spawnWing(i,x,y=-24){
  foes.push({x,y,bx:x,vx:0,vy:50+i*4,hp:3+i%3,r:12,t:i*.82,u:0,fire:.9+rng()*.9,type:'wing',p:i%4});
 }
 function group(n,variant,expert=false,formation=false){
  const step=Math.min(48,270/Math.max(1,n-1)),half=(n-1)/2*step,cx=formation?180:lerp(27+half,333-half,rng());
  for(let i=0;i<n;i++){
   const x=clamp(cx+(i-(n-1)/2)*step,30,330),y=-24-i%3*22;
   (expert?spawnWing:spawnPolyp)(formation?variant:variant+i%2,x,y);
   if(formation){const f=foes.at(-1);f.formation=true;f.t=i*.32;f.vy=76+variant*9;f.band=87+i%3*27;f.fire=1.6+i*.16;}
   if(ai&&['eye','acid'].includes(stage)){
    const f=foes[foes.length-1];f.origin={...scratchSpot};f.x=f.origin.x;f.y=f.origin.y-i%3*3;
   }
  }
  if(ai&&['eye','acid'].includes(stage))spark(scratchSpot.x,scratchSpot.y,'#caa6e9',15,78);
  onCue('wave');
 }
 function asteroid(){
  const x=29+rng()*302,r=6+rng()*9;
  rocks.push({x,y:-r,r,vx:-10+rng()*20,vy:46+rng()*35,a:rng()*TAU,k:rng()*2-1,seed:rng()});
 }
 function restart(){
  bullets.length=shots.length=foes.length=rocks.length=gems.length=0;
  const fresh=!me.lives;
  if(fresh){me.lives=3;retryFrom='intro';ultraDropped=false;ultraTaken=false;}
  ultraEye=0;ultraNotice=0;impactMarks.length=0;
  me.hp=me.max;me.iframe=.9;me.rollCd=0;me.charge=0;me.special=1;me.x=180;me.y=425;
  boss.hp=boss.max;boss.flash=0;boss.arm=null;boss.scars=0;boss.delay=0;
  if(ai){
   if(retryFrom==='intro'){
    introRock=0;astTime=2.3;phase('intro');scriptStart(introAi);return;
   }
   const target=['eye','acid','hand'].includes(retryFrom)?retryFrom:'waves';
   wave=0;waveDelay=.45;cleared=0;
   boss.hp=({waves:390,eye:390,acid:260,hand:130})[target];
   if(target!=='waves')me.charge=ultraTaken?4:2;
   if(target==='hand'&&ultraDropped&&!ultraTaken)gems.push({x:boss.x+eyeAnchor.dx,y:eyeAnchor.y+18,age:0,ultra:true});
   phase(target);say('Evy','Un’altra volta. Non mollare adesso.',2.7);
  }else if(retryFrom==='intro'){astTime=2.3;phase('intro');scriptStart(introExpert);
  }else if(retryFrom==='nose'){
   boss.hp=boss.max=290;boss.can.forEach(c=>c.hp=0);phase('nose');boss.delay=1.6;
   if(ultraTaken)me.charge=4;
   else if(ultraDropped)gems.push({x:180,y:164,age:0,ultra:true,expert:true});
   say('Evy','Riprendiamo dal muso.',2.5);
  }else{setCannons();phase('cannons');say('Evy','Tieni duro. Abbattiamo i suoi cannoni.',2.8)}

 }
 function setCannons(){
  expertStarter=false;expertGemNext=0;cleared=0;
  boss.can=[[-97,16],[-60,16],[60,16],[97,16]].map(([x,y])=>({x:180+x,y:93+y,dx:x,dy:y,max:70,hp:70,cd:.46+Math.abs(x)/140+rng()*.3,flash:0}));
 }
 function defeat(){
  bullets.length=foes.length=shots.length=0;shake=.8;onCue('defeat');
  spark(boss.x,boss.y,ai?'#b4eef8':'#ffce94',84,175);
  if(ai){
   phase('ayFall');say('','',0);
   rocks.length=gems.length=0;ultraNotice=0;me.iframe=me.roll=0;
  }
  else{capsuleSource=boss.x;capsuleHit=null;rocks.length=gems.length=0;say('','',0);phase('capsuleEject');}
 }
 function fire(input,dt){
  me.cd=Math.max(0,me.cd-dt);
  const shooting=!!(input.a||input.aPressed);
  const alternate=!!input.bPressed||!!input.b&&!lastB;
  if(alternate&&me.rollCd<=0){
   me.roll=.55;me.rollCd=1.25;onCue('evade');
   if(me.special>=1){
    me.special-=1;
    for(let i=bullets.length-1;i>=0;i--)if(overlap(me,bullets[i],100)){spark(bullets[i].x,bullets[i].y,'#75e9ff',4,28);bullets.splice(i,1)}
   }
  }
  if(!shooting||me.cd>0)return;
  me.cd=.104;
  shots.push({x:me.x,y:me.y-18,vx:0,vy:-415,dmg:5+me.charge*2,r:3+me.charge*.45});
  if(me.charge>=1||alternate){for(const dir of [-1,1])shots.push({x:me.x+dir*9,y:me.y-10,vx:dir*32,vy:-365,dmg:3+me.charge,r:2});}
  if(me.charge>=3){for(const dir of [-1,1])shots.push({x:me.x+dir*15,y:me.y-7,vx:dir*76,vy:-340,dmg:5,r:2.1});}
  if(me.charge>=4){for(const dir of [-1,1])shots.push({x:me.x+dir*19,y:me.y-3,vx:dir*110,vy:-326,dmg:6,r:2.65});}
 }
 function moveFoes(dt){
  for(let j=foes.length-1;j>=0;j--){
   const f=foes[j];f.t+=dt;f.u+=dt;
   if(f.formation&&(f.settled!==undefined||f.y>=f.band)){f.settled??=f.u;const z=f.u-f.settled;f.y=f.band+Math.sin(z*1.9)*Math.min(z*30,24)+Math.min(135,Math.max(0,z-2)*9);}
   else f.y+=f.vy*dt;
   const goal=f.bx+Math.sin(f.t*(f.type==='polyp'?3.05+f.p*.52:1.92))*((f.type==='polyp'?28:41)+f.p*6);
   f.x=clamp(f.origin?lerp(f.origin.x,goal,ease(f.u/.84)):goal,16,344);
   if(overlap(f,me,f.r+8)){hit();if(stage==='retry')return;}
   f.fire-=dt;
   if(f.fire<=0&&f.y>28&&f.y<(f.type==='polyp'?285:315)){
    f.fire=1.58+rng()*.76-(f.p===3?.25:0);
    aimed(f.x,f.y+8,f.type==='polyp'?121+f.p*13:157,f.p===3?3:1,.25,{r:f.p===3?5:4});
   }
   if(f.y>H+50)foes.splice(j,1);
  }
 }
 function prepareScratch(n,variant){scratchAge=0;scratchWave={n,variant};}
 function updateAi(dt){
  if(scratchAge>=0){
   scratchAge+=dt;
   if(scratchAge>=.57&&scratchWave){group(scratchWave.n,scratchWave.variant);scratchWave=null;}
   if(scratchAge>=1.02)scratchAge=-1;
  }
  if(stage==='waves'){
   if(foes.length)return;
   waveDelay-=dt;
   if(waveDelay>0)return;
   if(wave<approach.length){
    const q=approach[wave++];group(q.n,q.p,false,true);waveDelay=wave<=2?.9:.47;
   }else{bullets.length=rocks.length=0;phase('calm');}
   return;
  }
  if(stage==='calm'){
   if(t>1.6)phase('planet');
   return;
  }
  if(stage==='planet'){
   if(t>2.65){phase('grasp');gripContact=false;}
   return;
  }
  if(stage==='grasp'){
   if(t>=GRIP_CONTACT&&!gripContact){gripContact=true;onCue('impact');shake=.21;spark(planet.x,planet.y,'#f3a481',28,100);}
   if(t>RISE_END){phase('eye');say('Evy','Quello è AY. L’occhio sembra il suo punto debole.',3.7);boss.open=2.3;onCue('roar');}
   return;
  }
  if(stage==='eye'){
   const cycle=t%5.3;
   boss.open=cycle>2.25||t<1.4?1:0;
   if(boss.delay<=0){boss.delay=5.3;prepareScratch(t<.1?6:5,Math.floor(t/5.3)+2);}
   if(boss.hp<=260){me.hp=Math.min(me.max,me.hp+3*damageUnit);bullets.length=0;foes.length=0;phase('acid');say('Evy','Attento. Si sta staccando altre scaglie!',2.9);onCue('roar');}
   return;
  }
  if(stage==='acid'){
   const cycle=t%8;
   boss.open=cycle>1.83&&cycle<4.84||cycle>5.79?1:0;
   if(boss.delay<=0){
    boss.delay=cycle<2.4?2.12:cycle>5.2?.76:1.28;
    if(!scratchWave&&(cycle<2.4&&foes.length<4||cycle>5.2&&foes.length<3))prepareScratch(3+Number(cycle>5),2);
    if(cycle>2.4)aimed(boss.x+93,ayY(145),149,cycle>5.2?5:3,.175,{r:5.2});
   }
   if(boss.hp<=130){me.hp=Math.min(me.max,me.hp+2*damageUnit);bullets.length=0;foes.length=0;me.iframe=Math.max(me.iframe,.85);phase('hand');say('Evy','La mano! Schivala, poi colpisci mentre è ferma.',3.4);onCue('roar');}
   return;
  }
  if(stage==='hand'){
   if(t>3&&foes.length===0&&Math.floor(t/9)!==boss.scars){boss.scars=Math.floor(t/9);group(3,3);}
   if(!boss.arm&&boss.delay<=0){
    const wind=clamp(1.17-(130-boss.hp)*.0048,.58,1.17);
    boss.arm={t:0,wind,x:clamp(me.x,62,298),y:clamp(me.y-6,298,477),hit:false};
    boss.delay=wind+.33+1.37+.33+clamp(.7-boss.scars*.07,.26,.7);
    onCue('telegraph');
   }
   const a=boss.arm;if(!a)return;
   a.t+=dt;
   const palm=sweepPose(a),q=palm.q;
   if(q>0&&q<.34&&!a.hit&&overlap(me,palm,46)){a.hit=true;hit();}
   if(q>=.34&&q<1.71)boss.open=1;else boss.open=0;
   if(q>=1.49&&!a.eyeChecked){
    a.eyeChecked=true;
    if(ultraThreshold()&&!ultraDropped)ultraEye=1.78;
   }
   if(q>2.0)boss.arm=null;
  }
 }
 function updateExpert(dt){
  if(stage==='cannons'){
   const live=boss.can.filter(c=>c.hp>0),n=live.length;
   if(n&&!expertStarter&&t>=.68){
    expertStarter=true;expertGemNext=t+7.5;expertGem(clamp(me.x,52,308),207);
   }else if(n&&t>=expertGemNext&&expertStarter&&me.charge<3&&!gems.some(q=>!q.ultra)){
    expertGemNext=t+8.0;expertGem(clamp(me.x,52,308),208);
   }
   for(const c of boss.can){
    c.x=boss.x+c.dx;c.y=93+c.dy;c.flash=Math.max(0,c.flash-dt);
    if(c.hp<=0)continue;
    c.cd-=dt;if(c.cd>0)continue;
    c.cd=.91+n*.36+rng()*.29;
    aimed(c.x,c.y+12,173+(4-n)*18,Math.min(4,5-n),.138,{r:n<=2?5.4:4.4});
   }
   if(n&&n<4&&boss.delay<=0){boss.delay=5.1-n*.56;group(2+4-n,4-n,true);}
   if(!n){expertGem(boss.x,145,true);phase('nose');boss.hp=boss.max=290;boss.delay=2.4;say('L’Esperto','Non ho ancora finito, Sima Evy!',2.6);onCue('alarm');}
   return;
  }
  if(stage==='nose'){
   const interval=clamp(3.5-(290-boss.hp)*.004,2.4,3.5);
   if(boss.delay<=0){
    boss.delay=interval;
    const a=Math.atan2(me.y-(boss.y+43),me.x-boss.x);
    addShot(boss.x,boss.y+43,Math.cos(a)*224,Math.sin(a)*224,{style:'bolt',r:13,hurt:2});
    group(3+Math.floor((290-boss.hp)/95),Math.floor(t/2)%3,true);
    onCue('heavy');
   }
  }
 }
 function shootCollisions(dt){
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i];s.x+=s.vx*dt;s.y+=s.vy*dt;
   if(s.y<-19||s.x<-12||s.x>W+12){shots.splice(i,1);continue}
   const f=foes.findIndex(f=>overlap(s,f,f.r+2));
   if(f>=0){
    const o=foes[f];o.hp-=ai?Math.max(1,Math.floor(s.dmg/4)):1;spark(s.x,s.y,'#e4fb98',3,42);
    if(o.hp<=0){spark(o.x,o.y,o.type==='polyp'?palette[o.p]:'#fadb8a',10,82);foes.splice(f,1);cleared++;if(ai&&((stage==='waves'&&!foes.length)||cleared%6===0))gems.push({x:o.x,y:o.y,age:0});else if(!ai&&cleared%3===0&&me.charge<3)expertGem(o.x,o.y);}
    shots.splice(i,1);continue;
   }
   const rock=rocks.findIndex(r=>overlap(r,s,r.r+2));
   if(rock>=0){
    const a=rocks[rock];a.hp=(a.hp??1)-1;
    if(!a.hp){spark(a.x,a.y,a.front?'#ffb180':'#afbed7',a.front?14:8,58);rocks.splice(rock,1);}
    else{a.flash=.12;spark(s.x,s.y,'#e6bb98',3,29);}
    shots.splice(i,1);continue;
   }
   if(ai&&['eye','acid','hand'].includes(stage)){
    const a=boss.arm,eye={x:boss.x+eyeAnchor.dx,y:eyeAnchor.y,r:23};
    const palm=a&&a.t>=a.wind&&a.t-a.wind<1.94?sweepPose(a):null;
    const directEye=overlap(s,eye,eye.r);
    if(stage==='hand'&&directEye&&ultraEye>0&&!ultraDropped&&ultraThreshold()){
     shots.splice(i,1);boss.hp=Math.max(1,boss.hp-s.dmg);boss.flash=.2;dropUltra();ultraEye=0;continue;
    }
    const target=stage==='hand'?palm:eye;
    if(target&&overlap(s,target,stage==='hand'?41:23)){
     shots.splice(i,1);
     if(boss.open){
      const before=boss.hp;
      boss.hp=Math.max(0,boss.hp-s.dmg);boss.flash=.19;
      if(a&&stage==='hand')a.flash=.19;
      if(stage==='hand'&&before>boss.max*.20&&ultraThreshold()&&!ultraDropped){
       ultraEye=2.15;
       if(a)a.eyeChecked=true;
       onCue('telegraph');
      }
      impactAt(s.x,s.y,stage==='hand'?'palm':'eye');
      if(boss.hp<=0){defeat();return}
     }else impactAt(s.x,s.y,'armor');
     continue;
    }
    if(stage==='hand'&&directEye){shots.splice(i,1);impactAt(s.x,s.y,'armor');continue}
   }
   if(!ai&&stage==='cannons'){
    const c=boss.can.find(c=>c.hp>0&&overlap(s,c,22));
    if(c){c.hp=Math.max(0,c.hp-s.dmg);c.flash=.12;shots.splice(i,1);spark(s.x,s.y,'#ffcb8e',4,68);if(c.hp<=0){onCue('part');shake=.32;spark(c.x,c.y,'#fff0a8',25,130);boss.delay=Math.min(boss.delay,.36);for(const q of boss.can)q.cd=Math.min(q.cd,.49);if(boss.can.some(q=>q.hp>0))expertGem(c.x,c.y+19);}continue;}
   }
   if(!ai&&stage==='nose'&&overlap(s,{x:boss.x,y:boss.y+29},43)){
    boss.hp=Math.max(0,boss.hp-s.dmg);boss.flash=.13;spark(s.x,s.y,'#ffdbad',5,70);shots.splice(i,1);
    if(boss.hp<=0){defeat();return;}
   }
   if(!ai&&stage==='capsule'&&hitsExpertPod(s,capPos())){
    capsuleHit=capPos();shake=.36;shots.length=0;
    phase('capsuleBlast');onCue('defeat');return;
   }
  }
 }
 function capAge(){return stage==='capsuleEject'?t:stage==='capsuleScene'?POD_EJECT+t:POD_EJECT+POD_DIALOGUE_TIME+t}
 function capPos(){return expertPodPose(capAge(),capsuleSource)}
 scriptStart(script);
 function tick(dt,input={}){
  if(finish)return;
  dt=clamp(Number(dt)||0,0,.05);if(!dt)return;
  now+=dt;t+=dt;me.iframe=Math.max(0,me.iframe-dt);me.roll=Math.max(0,me.roll-dt);me.rollCd=Math.max(0,me.rollCd-dt);
  ultraEye=Math.max(0,ultraEye-dt);ultraNotice=Math.max(0,ultraNotice-dt);
  if(boss.arm)boss.arm.flash=Math.max(0,(boss.arm.flash||0)-dt);
  for(let i=impactMarks.length-1;i>=0;i--)if((impactMarks[i].life-=dt)<=0)impactMarks.splice(i,1);
  boss.flash=Math.max(0,boss.flash-dt);hurtFlash=Math.max(0,hurtFlash-dt);shake=Math.max(0,shake-dt);boss.delay-=dt;
  if(caption){caption.left-=dt;if(caption.left<=0)caption=null;}
  for(const s of stars){s.y+=dt*s.s*(stage==='warp'?(3+t*3):1);if(s.y>H+10){s.y%=H;s.x=rng()*W;}}
  for(let i=dust.length-1;i>=0;i--){const d=dust[i];d.l-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.l<=0)dust.splice(i,1);}
  if(stage==='retry'){
   if(t>.7&&((input.a&&!lastA)||input.aPressed)||(me.lives>0&&t>5.8))restart();
   lastA=!!input.a;lastB=!!input.b;return;
  }
  if(stage==='ayFall'){
   me.x=lerp(me.x,W/2,ease(dt*4));me.y=lerp(me.y,397,ease(dt*4));
   if(t>=AY_CROWN_EXIT){phase('warp');say('Evy','Passaggio libero. Rotta per Lùdubo.',3.1);}
   return;
  }
  if(stage==='warp'){
   me.x=lerp(me.x,W/2,ease(dt*7));me.y=lerp(me.y,246,ease(dt*6));if(t>1.44)me.y-=95*dt*(ai?1-ease((t-LUDUBO_APPROACH_START+.18)/.56):1);
   if(t>(ai?LUDUBO_APPROACH_END:EXPERT_WARP_END)&&!finish){finish=true;onFinish({kind,outcome:'cleared'});}
   return;
  }
  if(stage==='capsuleEject'||stage==='capsuleBlast'){
   me.x=lerp(me.x,180,dt*1.65);me.y=lerp(me.y,398,dt*1.65);
   if(stage==='capsuleEject'&&t>=POD_EJECT){phase('capsuleScene');scriptStart(capsuleLines);}
   else if(stage==='capsuleBlast'&&t>=POD_BLAST){phase('warp');}
   lastA=!!input.a;lastB=!!input.b;return;
  }
  if(stage==='capsuleScene'){
   me.x=lerp(me.x,180,ease(dt*4));me.y=lerp(me.y,398,ease(dt*4));
   scriptTick(dt,()=>{phase('capsule');say('','',0)});
   lastA=!!input.a;lastB=!!input.b;return;
  }
  const speed=188*(me.roll>0?1.35:1);
  me.x=clamp(me.x+(Number(input.x)||0)*dt*speed,16,344);
  // The caption occupies the bottom strip on tall phones. Keep the ship above
  // it rather than forcing the pilot to aim through the overlay.
  const deck=caption?(externalDialogue?captionLimit:444):475;
  me.y=clamp(me.y+(Number(input.y)||0)*dt*speed,stage==='intro'?63:154,deck);
  if(stage==='intro'){
   scriptTick(dt,()=>{
    if(ai){phase('waves');say('Evy','Cavolo, lo sapevo. Questa tratta è maledetta.',3.5);onCue('alarm')}
    else{phase('cannons');setCannons();say('L’Esperto','L’Ignazio lo prendo io!',3.3);onCue('alarm')}
   });
  }
  astTime-=dt;
  if(stage==='intro'&&ai&&introRock<narrativeRocks.length&&t>=narrativeRocks[introRock][0]){
   const [time,x,r,vy,vx]=narrativeRocks[introRock++];
   rocks.push({x,y:-r-1,r,vx,vy,a:introRock*.74,k:(introRock%2?1:-1)*.86,seed:introRock*.16,front:true,hp:r>=16?2:1,flash:0});
  }else if(astTime<0&&((stage==='intro'&&!ai)||stage==='waves'||stage==='eye'||stage==='cannons')){
   asteroid();astTime=stage==='intro'?3.7+rng()*1.8:5.7+rng()*2;
  }
  for(let i=rocks.length-1;i>=0;i--){
   const r=rocks[i];r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=r.k*dt;r.flash=Math.max(0,(r.flash??0)-dt);
   if((stage!=='intro'||r.front)&&overlap(r,me,r.r+6)){
    if(hit(1,'meteor')){rocks.splice(i,1);spark(r.x,r.y,r.front?'#f9af7a':'#adc5d0',13,82);}
    if(stage==='retry')return;
   }else if(r.y>H+23)rocks.splice(i,1);
  }
  if((stage!=='intro'||t>.1)&&!['calm','planet','grasp'].includes(stage))fire(input,dt);
  boss.x=180+(ai?0:Math.sin(t*1.36)*(stage==='nose'?26:18));
  if(ai&&['waves','calm','planet','grasp','eye','acid','hand'].includes(stage))updateAi(dt);
  else if(['cannons','nose'].includes(stage))updateExpert(dt);
  if(stage==='retry')return;
  moveFoes(dt);
  if(stage==='retry')return;
  for(let i=bullets.length-1;i>=0;i--){
   const b=bullets[i];b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(overlap(b,me,b.r+8)){if(me.iframe<=0&&me.roll<=0){hit(b.hurt);if(stage==='retry')return;spark(me.x,me.y,b.style==='acid'?'#9fff45':'#ffe5b5',8,85)}bullets.splice(i,1);}
   else if(b.y>H+30||b.y<-35||b.x<-35||b.x>W+35)bullets.splice(i,1);
  }
  for(let i=gems.length-1;i>=0;i--){
   const q=gems[i];q.age+=dt;
   const dx=me.x-q.x,dy=me.y-q.y,d=Math.hypot(dx,dy);
   if(d<(q.ultra?23:18)){
    gems.splice(i,1);
    if(q.ultra){ultraTaken=true;ultraNotice=3.0;me.hp=me.max;me.charge=4;me.special=1;me.iframe=Math.max(me.iframe,1.3);impactAt(me.x,me.y,'eye');}
    else{me.charge=Math.max(me.charge,Math.min(3,me.charge+1));me.special=Math.min(1,me.special+.5);}
    spark(q.x,q.y,q.ultra?'#fff5b4':'#b3fffb',q.ultra?25:12,66);onCue('pickup');continue;
   }
   if((d<(q.ultra?(q.expert?255:145):100)||stage==='calm'||stage==='planet'||stage==='grasp')&&d>0){const v=d<100?208:163;q.x+=dt*v*dx/d;q.y+=dt*v*dy/d;}
   else q.y=Math.min(q.expert&&caption?deck-4:H-42,q.y+dt*(q.ultra?147:128));
   if(!q.ultra&&q.age>13)gems.splice(i,1);
  }
  shootCollisions(dt);
  lastA=!!input.a;lastB=!!input.b;
 }
 function draw(g,w,h){
  // Preserve the canonical flight coordinates and fill the arcade viewport.
  g.save();g.scale(w/W,h/H);g.beginPath();g.rect(0,0,W,H);g.clip();
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const ell=(c,x,y,rx,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
  const poly=(p,c,s=null,l=1)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();if(c){g.fillStyle=c;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=l;g.stroke()}};
  const line=(p,c,w=1)=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  const glow=(x,y,r,c)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,'#00000000');rect(a,x-r,y-r,r*2,r*2)};
  const font=(str,x,y,size,color,align='left',family='monospace')=>{
   g.fillStyle=color;g.font='bold '+size+'px '+family;g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y);
  };
  const stamp=(key,x,y,w,h)=>{
   const im=art[key];if(!im?.complete||!im.naturalWidth)return false;
   g.imageSmoothingEnabled=true;g.drawImage(im,x,y,w,h);return true;
  };
  const bk=g.createLinearGradient(0,0,0,H);
  bk.addColorStop(0,ai?'#10152c':'#1a0d29');bk.addColorStop(.55,ai?'#0a1023':'#100b20');bk.addColorStop(1,'#050614');
  rect(bk,0,0,W,H);
  glow(ai?257:113,113,138,ai?'#1d658438':'#9e32703f');glow(ai?112:298,348,126,ai?'#887b7731':'#6435a33d');
  if(stage==='intro'||stage==='cannons'||stage==='nose'){
   g.save();g.globalAlpha=ai?.24:.19;
   if(ai){ell('#264371',314,71,33,34);line([[305,40],[324,50],[328,68]],'#b4cafb',1.3)}
   else{
    ell('#6f3167',294,99,42,44);ell('#b5336f',292,99,38,38);
    for(let i=0;i<15;i++){const x=258+i*5,y=104+Math.sin(i*2)*9;line([[x,y+18],[x,y],[x+2,y-6*(i%3)],[x+3,y-6*(i%3)]],i%2?'#f995b9':'#a5d5ff',1)}
   }
   g.restore();
  }
  for(const s of stars){
   g.globalAlpha=s.a;
   const warp=stage==='warp'&&(!ai||t<LUDUBO_APPROACH_START+.70);
   if(warp){
    const braking=ai?1:1-.94*ease((t-2.37)/1.12);
    line([[s.x,s.y],[s.x+(s.x-180)*t*.035*braking,s.y+Math.min(86,6+t*t*s.s*.15)*braking]],s.s>66?'#b1f0ff':'#bc9df8',s.r);
   }
   else if(s.r>.84){line([[s.x,s.y],[s.x,s.y+3]],s.s>66?'#94deeb':'#aab3dd',s.r*.68);if(s.r>1.35)line([[s.x-2,s.y+1],[s.x+2,s.y+1]],'#aeefff',.55);}
   else rect('#d7e4fa',s.x,s.y,s.r,s.r);
  }
  g.globalAlpha=1;
  if(ai&&stage==='warp'&&t>=LUDUBO_APPROACH_START)paintLuduboApproach(g,t,{city:art.ludubo});
  function drawRock(a){
   g.save();g.translate(a.x,a.y);const r=a.r,m=a.seed;
   if(a.front){
    const dx=a.vx*.12,dy=a.vy*.24;
    const plume=g.createLinearGradient(0,-r*.25,-dx,-dy-r);
    plume.addColorStop(0,'#ffb76bb0');plume.addColorStop(.4,'#ed795a55');plume.addColorStop(1,'#e7479100');
    poly([[-r*.67,-r*.21],[r*.71,-r*.33],[-dx+r*.18,-dy],[-dx,-dy-r*.6],[-dx-r*.47,-dy*.57]],plume);
    for(let i=0;i<5;i++){
     const frac=((now*4+i*.223+m)%1),xx=(i-2)*r*.23-dx*frac,yy=-r*.77-frac*(19+r);
     g.globalAlpha=(1-frac)*.7;
     rect(i%2?'#ffcb9c':'#df7f87',xx,yy,1.3,1.6+frac*2.7);
    }
    g.globalAlpha=1;g.rotate(a.a);
    const q=r*m*.12;
    const ring=[[-r*.98,-r*.24],[-r*.71,-r*.68],[-r*.26,-r*.93],[r*.45+q,-r*.79],[r*.91,-r*.39],[r*.84,r*.22],[r*.45,r*.69],[r*.01,r*.91],[-r*.64,r*.73],[-r*.88,r*.35]];
    poly(ring,a.flash?'#e4b7a3':'#413146','#23182d',2.2);
    poly([ring[0],ring[1],ring[2],ring[3],[r*.22,-r*.14],[-r*.43,r*.14]],'#97685b');
    poly([ring[3],ring[4],ring[5],[r*.39,r*.42],[r*.22,-r*.14]],'#634453');
    poly([ring[0],[-r*.43,r*.14],[r*.22,-r*.14],[r*.39,r*.42],ring[7],ring[8],ring[9]],'#624c62');
    poly([[-r*.66,-r*.31],[-r*.46,-r*.50],[-r*.09,-r*.41],[-r*.16,-r*.12],[-r*.53,-r*.06]],'#3c3348');
    poly([[-r*.44,r*.41],[-r*.19,r*.24],[r*.04,r*.34],[r*.1,r*.57],[-r*.22,r*.68]],'#41384e');
    line([ring[1],ring[2],ring[3],[r*.22,-r*.14]],'#f6bd92',1.25);
    line([[r*.6,-r*.28],[r*.28,-r*.02],[r*.14,r*.09],[r*.29,r*.21],[r*.20,r*.47]],'#f0a286',1.25);
    line([[r*.14,r*.09],[-r*.19,r*.19],[-r*.31,r*.37]],'#c67f78',.8);
    rect('#eab69b',-r*.49,-r*.56,r*.15,1);rect('#9b768a',-r*.69,r*.34,r*.16,1.2);
    g.restore();return;
   }
   g.rotate(a.a);
   poly([[-r*.87,-r*.43],[-r*.25,-r*.95],[r*.52,-r*.83],[r,-r*.12],[r*.72,r*.52],[r*.05,r*.91],[-r*.76,r*.61]],'#2b374b','#6b7089',1.2);
   poly([[-r*.87,-r*.43],[-r*.25,-r*.95],[r*.52,-r*.83],[r*.27,-r*.26],[-r*.49,r*.15]],m>.5?'#776f82':'#565b75');
   poly([[-r*.49,r*.15],[r*.27,-r*.26],[r*.76,-r*.03],[r*.59,r*.47],[-r*.06,r*.49]],'#41485e');
   if(r>10)line([[-r*.26,-r*.48],[-r*.05,-.4],[r*.19,r*.03],[r*.43,r*.14]],'#918790',.8);
   g.restore();
  }
  function drawPolyp(o){
   const t=o.t,x=o.x,y=o.y,r=o.r,c=palette[o.p];
   g.save();g.translate(x,y);g.rotate(Math.sin(t*4.5)*.14);
   const drawn=art.polyps;
   if(drawn?.complete&&drawn.naturalWidth){
    const cw=drawn.naturalWidth/4,ch=drawn.naturalHeight/2,f=Math.floor(t*9.5)%2;
    // The core keeps the collision radius, even when the soft feelers fan out.
    const q=35+o.p*3;
    g.imageSmoothingEnabled=true;g.drawImage(drawn,o.p*cw,f*ch,cw,ch,-q*.5,-q*.58,q,q);
    g.restore();return;
   }
   for(let i=0;i<7;i++){
    const u=(i-3)*4.2,yy=8+Math.abs(i-3)*.8;
    const v=Math.sin(t*(8+i*.21)+i*1.2)*8.4;
    g.lineCap='round';line([[u*.95,4],[u*.95+v*.37,yy+8],[u+v*.60,yy+13],[u+v,yy+10+Math.sin(t*12+i)*3.7]],'#151725',3.7);
    line([[u*.95,4],[u*.95+v*.37,yy+8],[u+v*.60,yy+13],[u+v,yy+10+Math.sin(t*12+i)*3.7]],c,1.75);
    if(i%2===0)ell('#eeedb9',u+v*.60,yy+12,.65,.84);
   }
   poly([[-r*.92,3],[-r*.82,-5],[-r*.36,-r],[-r*.12,-r*.85],[r*.32,-r*.97],[r*.76,-r*.57],[r,.5],[r*.61,7],[-r*.4,8]],c,'#191420',2);
   poly([[-r*.76,0],[-r*.47,-r*.57],[-r*.1,-r*.63],[r*.54,-5],[r*.67,2],[r*.26,7],[-r*.46,5]],o.p===0?'#7b746d':o.p===1?'#bf7b4e':o.p===2?'#a63b68':'#716bbd');
   line([[-r*.65,-4],[-r*.22,-8],[r*.25,-7]],'#efe2c1',1.15);
   if(o.p===3)line([[-r*.84,-1],[-r*.4,-r*.31],[r*.43,-r*.31],[r*.72,-1]],'#64f2ef',2.1);
   ell('#151321',-3.4,0,2.2,1.6);ell('#151321',4,0,2.6,1.6);
   ell('#a8ff65',-.8,4,3.2,1.3);line([[-1,5],[-2,9],[1,10]],'#7ad865',.65);
   g.restore();
  }
  function drawWing(o){paintExpertEscort(g,o);}
  function splitBody(){
   const source=art.ai,anchor=art.ayAnchor;
   if(ayLayer.body||!source?.naturalWidth||!anchor?.naturalWidth)return ayLayer.body;
   const body=typeof OffscreenCanvas==='function'?new OffscreenCanvas(source.naturalWidth,source.naturalHeight):Object.assign(document.createElement('canvas'),{width:source.naturalWidth,height:source.naturalHeight});
   const ctx=body.getContext('2d');ctx.drawImage(source,0,0);
   ctx.globalCompositeOperation='destination-out';ctx.drawImage(anchor,0,0,body.width,body.height);
   ayLayer.body=body;return body;
  }
  function drawAyAnchor(){
   const img=art.ayAnchor;
   if(!img?.naturalWidth)return false;
   if(!ayLayer.anchor){
    const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(W*2,H*2):Object.assign(document.createElement('canvas'),{width:W*2,height:H*2});
    const v=c.getContext('2d');v.scale(2,2);
    v.translate(435,0);v.scale(-.9,1);v.imageSmoothingEnabled=true;
    const linear=235,sh=img.height;
    v.drawImage(img,0,0,img.width,sh*linear/300,-70,ayY(66),450,linear);
    for(let i=0;i<200;i++){
     const dy=linear+i*(300-linear)/200,next=linear+(i+1)*(300-linear)/200;
     const top=ayY(66+dy),bottom=ayY(66+next),depth=Math.max(0,(66+dy-301)/65)**1.4;
     v.drawImage(img,0,sh*dy/300,img.width,sh*(next-dy)/300,-70-40*depth,top,450,bottom-top+.15);
    }
    ayLayer.anchor=c;
   }
   g.drawImage(ayLayer.anchor,0,0,W,H);
   return true;
  }
  function drawAi(reveal=1,depart=0){
   const x=boss.x, y=boss.y;
   g.save();g.translate(x-180+(1-reveal)*76+depart*188,(1-reveal)*458+depart*525);
   const source=(stage==='ayFall'&&art.ayBare?.naturalWidth)?art.ayBare:art.ai;
   // The authored titan is animated in horizontal texture bands. Keep the
   // anchor and eye almost still while the mane, torso and shoulders breathe.
   g.save();g.translate(435,0);g.scale(-.9,1);
   const img=(reveal<1?splitBody():null)??(source?.complete&&source.naturalWidth?source:null);
   const image=!!img;
   if(image){
    const sw=img.width,sh=img.height,strips=150,band=sh/strips;
    g.imageSmoothingEnabled=true;
    for(let i=0;i<strips;i++){
     const y=i*band, dy=i*2;
     const pivot=Math.sin(dy/300*Math.PI);
     const anchorLock=dy>112&&dy<215?.3:1;
     const motion=Math.sin(now*1.95+dy*.019)*3*pivot*anchorLock+(scratchAge>=0?Math.sin(scratchAge*Math.PI)*1.6*pivot:0);
     const top=ayY(66+dy),bottom=ayY(68+dy);
     // Extend the lower torso only; the viewport, not a fade, hides its end.
     const depth=Math.max(0,(66+dy-301)/65)**1.4;
     g.drawImage(img,0,y,sw,Math.min(sh-y,band),-70+motion-40*depth,top,450,bottom-top+.65);
    }
   }
   g.restore();
   if(!image){
    g.save();g.translate(346,AY_LOWER-23);g.scale(-1,1);
    glow(181,113,135,'#7abbd456');
    poly([[46,229],[30,182],[63,123],[99,100],[116,45],[145,32],[195,40],[218,61],[229,107],[259,141],[278,199],[256,229]],'#27364a','#85a4a3',2);
    poly([[69,218],[56,170],[89,127],[126,113],[139,140],[180,155],[212,136],[241,132],[258,181],[232,222]],'#43566a','#4d6d80',2);
    poly([[117,98],[128,58],[152,46],[202,51],[219,68],[217,124],[206,150],[196,153],[192,180],[171,170],[158,158],[143,149],[128,132]],'#a0aa94','#283849',2.5);
    poly([[128,92],[148,72],[166,74],[175,88],[195,72],[214,78],[220,98],[214,114],[185,109],[170,120],[158,111],[134,119]],'#71877e','#47545d',1.2);
    ell('#050911',156,113,20,14);ell('#030710',199,104,13,8);
    line([[138,112],[142,104],[151,101],[160,101],[173,109]],'#ccd1ad',2.1);line([[185,102],[197,96],[208,100]],'#b1c3a6',2.1);
    poly([[149,139],[160,129],[192,126],[206,133],[202,154],[185,167],[174,158],[158,155]],'#142034','#576273',2.1);
    for(let k=0;k<6;k++){
     let a=152+k*7,j=Math.sin(k*.9)*2;
     poly([[a,134-j],[a+5,132-j],[a+4,146-j],[a+2,148-j]],'#d6d4a5','#6a7970',.8);
    }
    poly([[158,147],[164,161],[181,175],[194,172],[202,157],[194,177],[173,183]],'#5b7381','#243746',1.15);
    for(const [x,y,k] of [[129,77,0],[187,58,1],[151,65,2],[207,119,3],[130,134,4],[164,174,5]]){
     line([[x-7,y],[x-1,y+4],[x+7,y-1],[x+11,y+2]],k%2?'#cad3ad':'#556765',1.1);
    }
    ell('#382c49',73,166,34,33);ell('#697287',71,163,30,30);ell('#81778d',65,157,22,24);ell('#47516d',78,174,17,13);
    poly([[59,208],[38,191],[37,182],[48,169],[54,171],[46,184],[54,193],[70,199],[88,196],[94,185],[94,172],[102,178],[103,195],[97,206],[78,218]],'#8da098','#3d5264',2.2);
    poly([[241,140],[264,136],[281,113],[292,98],[300,100],[293,119],[285,137],[296,125],[304,125],[301,137],[281,157],[265,191],[250,199]],'#a4ad94','#436074',2.1);
   }
   // Independent ink layers for saliva strings, cracks and the very readable exposed eye.
   if(!image){
    for(let i=0;i<4;i++){
     let x=161+i*11,y=148+i%2*6,k=(Math.sin(now*3.1+i)+1)*9;
     line([[x,y],[x-1.3,y+10],[x+2.3,y+15+k]],'#b6ed9c9e',1.1);
     ell('#9fd688',x+2.3,y+15+k,1.1,1.7);
    }
    const cr=boss.hp<260?4:2;
    for(let i=0;i<cr;i++){
     let x=45+i*12,y=151+(i*11)%29;
     line([[x,y],[x+10,y+6],[x+7,y+14],[x+21,y+20]],boss.hp<130?'#fbabd3':'#d290b5',i===0?1.4:.85);
     line([[x+6,y+13],[x+3,y+18],[x+8,y+22]],'#d3aab9',.85);
    }
    g.restore();
   }else{
    const cracks=[[[289,192],[279,211],[287,222],[273,245]],[[300,203],[311,217],[303,234],[309,249]],[[263,224],[271,228],[263,240],[270,252]]];
    for(let i=0;i<cracks.length;i++){
     const path=cracks[i].map(([x,y])=>[cutX(x),ayY(y)]);
     const grip=ease((t+.1*i)/1.35)*(.65+.35*Math.sin(now*3.1+i)**2);
     let span=grip*(.55+(390-boss.hp)/740)*(path.length-1);
     const trace=[path[0]];
     for(let j=1;j<path.length&&span>0;j++,span--){
      const k=Math.min(1,span),a=path[j-1],b=path[j];trace.push([lerp(a[0],b[0],k),lerp(a[1],b[1],k)]);
     }
     if(trace.length>1){glow(...trace.at(-1),10,'#ff7b6460');line(trace,'#ffb071',1.25+grip);}
    }
    for(let i=0;i<3;i++){
     const x=cutX(164+i*6),y=ayY(134+i*5),u=(Math.sin(now*4+i)+1)*6;
     line([[x,y],[x+2,y+8],[x-1,y+12+u]],'#a4d87b91',.7);
     ell('#b1ef8e8c',x-1,y+12+u,.77,1.3);
    }
    if(scratchAge>=0){
     const n=scratchAge;
     const reach=ease(n/.27)*(1-ease((n-.67)/.33)), scrape=ease((n-.29)/.29);
     const x=lerp(365,scratchSpot.x+10,reach),y=lerp(ayY(309),scratchSpot.y-15,reach)+24*scrape;
     poly([[365,ayY(299)],[x+16,y+11],[x+12,y-4],[x+5,y-10],[x-2,y-9],[x-6,y-2],[x-5,y+11],[x+1,y+16],[358,ayY(322)]],'#96627c','#472447',2);
     for(let j=0;j<4;j++){
      const b=x-j*2.7,d=y+j*4.5;
      line([[b+14,d-7],[b+5,d-3],[b-2,d+1]],'#d79aac',4.4);
      poly([[b-1,d-2],[b+1,d+2],[b-8,d+5]],'#ffd1b4','#75485c',.75);
     }
     if(scrape>0){for(let j=0;j<3;j++)line([[scratchSpot.x-j*4,scratchSpot.y-14],[scratchSpot.x-j*4+4,scratchSpot.y-14+29*scrape]],'#fe9aca',1.5);}
    }
   }
   if(stage==='eye'||stage==='acid'||(stage==='hand'&&ultraEye>0&&!ultraDropped)){
    const ey={x:180+eyeAnchor.dx,y:eyeAnchor.y};
    if(boss.open||ultraEye>0){
     glow(ey.x,ey.y,30,boss.flash?'#fefabbdd':'#a8e7db80');
     ell('#06090e',ey.x,ey.y,15.5,9.1);g.strokeStyle=boss.flash?'#ffffc1':'#a6eac7';g.lineWidth=1.7;g.beginPath();g.ellipse(ey.x,ey.y,17.5,11.2,0,0,TAU);g.stroke();
     line([[ey.x-23,ey.y-8],[ey.x-23,ey.y-16],[ey.x-14,ey.y-16]],'#e0ffca',1.2);
     line([[ey.x+23,ey.y+8],[ey.x+23,ey.y+16],[ey.x+14,ey.y+16]],'#e0ffca',1.2);
    }else{line([[ey.x-17,ey.y-1],[ey.x,ey.y+3],[ey.x+17,ey.y-1]],'#c0cdb99a',1.5);}
   }
   g.restore();
  }
  function drawLooseCrown(){
   const img=art.ayCrown,p=crownPose(t),w=CROWN.w*405/768,h=CROWN.h*300/512;
   g.save();g.translate(p.x,p.y);g.rotate(p.angle);g.scale(-1,1);
   if(img?.naturalWidth)g.drawImage(img,-w/2,-h/2,w,h);
   g.restore();
  }
  function drawArm(a){
   if(!a)return;
   const motion=a.t-a.wind,x=a.x,y=a.y;
   if(motion<0){
    const v=a.t/a.wind;
    glow(x,y,72,'#ff57802f');
    g.strokeStyle='#ff829d';g.lineWidth=2;g.globalAlpha=.33+v*.58;g.setLineDash([6,5]);g.beginPath();g.ellipse(x,y,52,39,0,0,TAU);g.stroke();g.setLineDash([]);g.globalAlpha=1;
    poly([[x-8,y+49],[x+8,y+49],[x,y+42]],'#ffc5c4');
   }
   const u=motion<0?0:motion<.34?ease(motion/.29):motion<1.71?1:1-ease((motion-1.71)/.29);
   if(motion<0)return;
   const palm=sweepPose(a),sx=armSource.x,sy=armSource.y;
   const ax=palm.x,ay=palm.y,w=19+u*13,tx=(ax-sx)*.58,ty=(ay-sy)*.5;
   const sweep=art.aySweep;
   if(sweep?.naturalWidth){
    const curl=motion<.34?ease(motion/.32):motion<1.71?1:1-ease((motion-1.71)/.23);
    const frame=Math.min(8,Math.floor(curl*8.99));
    const cellW=sweep.width/3,cellH=sweep.height/3,span=244;
    const px=SWEEP_PALM_X[frame],py=SWEEP_PALM_Y[frame];
    if(boss.open)glow(ax,ay,58,a.flash?'#fff2a4d5':'#d7e69862');
    // Keep the original flesh/clothing all the way to the offscreen root:
    // extend the authored cuff, not a separately drawn straight beam.
    const sourceX=(frame%3)*cellW,sourceY=Math.floor(frame/3)*cellH;
    const originX=ax-px*span,originY=ay-py*span,cut=.73;
    // Mirror each authored drawing around its palm. The cuff remains rooted
    // offscreen on the lower right, on AY's body side of the fixed grip.
    const rootX=Math.min(0,2*ax-(W+90)-originX),rootY=Math.max(0,H+50-(originY+span));
    g.save();g.translate(2*ax,0);g.scale(-1,1);
    g.drawImage(sweep,sourceX,sourceY,cellW,cellH*cut,originX,originY,span,span*cut);
    for(let i=0;i<80;i++){
     const v=i/80,v2=(i+1)/80;
     const top=span*(cut+(1-cut)*v)+v*rootY,bottom=span*(cut+(1-cut)*v2)+v2*rootY;
     const left=originX+rootX*v;
     g.drawImage(sweep,sourceX,sourceY+cellH*(cut+(1-cut)*v),cellW,cellH*(1-cut)/80,left,originY+top,span,bottom-top+.35);
    }
    g.restore();
    if(boss.open){g.strokeStyle=boss.flash?'#fff5b2':'#dfedaa';g.lineWidth=1.5;g.beginPath();g.ellipse(ax,ay,29,25,0,0,TAU);g.stroke();}
    return;
   }
   poly([[sx+19,sy-15],[sx+tx+28,sy+ty-7],[ax+w,ay-7],[ax-w,ay+7],[sx+tx-22,sy+ty+26],[sx-21,sy+12]],'#5a7380','#2b354f',2.6);
   for(let i=0;i<6;i++){
    const v=i/6;line([[lerp(sx,ax,v)+10,lerp(sy,ay,v)],[lerp(sx,ax,v)+22,lerp(sy,ay,v)-11]],'#b6c3a2',1.1);
   }
   g.save();g.translate(ax,ay);g.scale(-(.64+u*.36),.67+u*.33);g.rotate(motion<.33?-.26:.14);
   if(boss.open)glow(0,0,60,'#d7e6987d');
   const skin=boss.flash?'#edffd9':'#a7b7a1',border=boss.open?'#dbe6a5':'#384d68';
   poly([[-30,-13],[-24,-25],[-12,-30],[6,-34],[27,-29],[37,-14],[32,14],[15,25],[-5,25],[-23,18],[-34,2]],'#728d88',border,1.8);
   const fingers=[[-27,-8,-47,-25,-59,-13],[-12,-20,-27,-49,-37,-39],[4,-23,2,-56,-10,-46],[18,-20,25,-49,16,-39],[30,-9,47,-37,37,-29]];
   for(const [x,y,a,b,c,d] of fingers){
    poly([[x-4,y],[a-5,b+2],[a-2,b-4],[a+4,b-2],[x+6,y+7]],skin,'#395269',1.18);
    poly([[a-5,b+1],[a-3,b-6],[a+1,b-7],[c,d],[a+3,b-2]],'#d1cdb9','#455064',1);
    line([[x-2,y-2],[a,b+5]],'#dce3b8',.92);
   }
   poly([[-29,-6],[-16,-16],[4,-23],[23,-17],[32,-5],[25,14],[2,23],[-19,13]],skin,border,1.8);
   [[[-25,-.1],[-11,-5],[7,-15]],[[3,19],[9,11],[19,6]],[[9,-14],[17,-13],[27,-9]],[[-13,9],[-5,5],[3,3]]].forEach(p=>line(p,'#567678',1.2));
   g.restore();
  }
  function expertShell(){
   const im=art.expert;
   if(!im?.complete||!im.naturalWidth)return false;
   const mask=boss.can.reduce((m,c,i)=>m|(c.hp<=0?1<<i:0),0);
   if(!mask)return stamp('expert',44,21,272,156);
   try{
    if(!expertLayers.has(mask)){
     const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(544,312):Object.assign(document.createElement('canvas'),{width:544,height:312});
     const q=c.getContext('2d');q.drawImage(im,0,0,544,312);q.scale(2,2);q.globalCompositeOperation='destination-out';
     boss.can.forEach((u,i)=>{
      if(!(mask&(1<<i)))return;
      const x=136+u.dx;
      q.beginPath();q.moveTo(x-11,76);q.lineTo(x-7,72);q.lineTo(x-1,76);q.lineTo(x+5,71);q.lineTo(x+10,76);q.lineTo(x+11,100);q.lineTo(x-11,100);q.closePath();q.fill();
     });
     expertLayers.set(mask,c);
    }
    g.drawImage(expertLayers.get(mask),44,21,272,156);return true;
   }catch{return stamp('expert',44,21,272,156);}
  }
  function drawExpert(){
   const x=boss.x;
   g.save();g.translate(x-180,0);
   glow(180,98,132,'#d7579f4d');
   const img=expertShell();
   if(!img){
    const body=g.createLinearGradient(75,30,273,147);body.addColorStop(0,'#6a4d71');body.addColorStop(.41,'#bf805f');body.addColorStop(.56,'#593869');body.addColorStop(1,'#e8a56f');
    poly([[49,73],[65,63],[112,64],[140,45],[164,45],[180,19],[196,45],[220,45],[248,64],[295,63],[311,73],[295,118],[254,135],[211,134],[197,159],[180,172],[162,160],[149,134],[106,135],[65,118]],body,'#f1b781',2.1);
    poly([[83,92],[140,63],[164,63],[153,92],[133,108],[104,114]],'#48355a','#bd7084',1.1);
    poly([[277,92],[220,63],[196,63],[207,92],[227,108],[256,114]],'#48355a','#bd7084',1.1);
    poly([[157,71],[168,59],[179,53],[192,62],[203,72],[197,95],[182,106],[167,97]],'#93cedc','#dfbdbb',1.3);
    poly([[163,73],[177,62],[186,65],[193,84],[179,96],[168,88]],'#664989','#c095d4',1);
    poly([[151,118],[178,106],[209,118],[195,153],[180,163],[165,151]],'#442c57','#f0bc88',2);
    poly([[164,132],[180,122],[197,132],[182,148]],'#f88fa8','#fff3b0',1.15);
    for(let k=0;k<8;k++){
     const u=75+k*29,y=k===0||k===7?92:104;
     ell('#ffcfa4',u,y,2.2,1.3);
    }
   }
   g.restore();
   if(stage==='cannons'){
    for(const c of boss.can){
     if(c.hp<=0){
      if(img){
       poly([[c.x-10,c.y-12],[c.x-5,c.y-16],[c.x,c.y-12],[c.x+7,c.y-17],[c.x+10,c.y-12],[c.x+6,c.y-8],[c.x-5,c.y-7]],'#383044','#c7786c',1.15);
       if(Math.sin(now*12+c.x)>.45)ell('#ffb582',c.x+Math.sin(now*33)*3,c.y-11,1.5,1.5);
      }else{ell('#493440',c.x,c.y,15,8);line([[c.x-10,c.y-4],[c.x,c.y+4],[c.x+8,c.y-7]],'#1a1427',1.8);}
      continue;
     }
     const y=c.y,flash=c.flash>0;
     g.save();g.translate(c.x,y);
     if(img){
      const c0=flash?'#fff4be':'#f9b58b';
      if(flash||c.cd<.24)glow(0,0,23,flash?'#ffdc9bcf':'#f97a877c');
      line([[-10,-4],[-13,-4],[-13,8],[-6,8]],c0,1.1);line([[10,-4],[13,-4],[13,8],[6,8]],c0,1.1);
      rect('#151429',-13,10,26,4);rect('#f4be7d',-12,11,24*c.hp/c.max,2);
      g.restore();continue;
     }
     poly([[-12,-13],[10,-13],[16,-7],[16,9],[11,17],[-11,17],[-16,8],[-16,-7]],flash?'#ffedbe':'#a2756c','#fcce92',1.8);
     poly([[-6,-10],[6,-10],[8,13],[4,19],[-4,19],[-8,13]],'#62325a','#d89a87',1.2);
     glow(0,16,17,c.cd<.24?'#ffb485aa':'#e06f7b46');ell(c.cd<.24?'#ffe8b0':'#d6698d',0,16,4,2.8);
     rect('#151429',-14,-23,28,4);rect('#f4be7d',-13,-22,26*c.hp/c.max,2);
     g.restore();
    }
   }else if(stage==='nose'){
    glow(x,boss.y+31,46,boss.delay<.62?'#ff8146c8':'#ec98c966');
    poly([[x,boss.y+13],[x+17,boss.y+33],[x,boss.y+50],[x-17,boss.y+33]],boss.flash?'#fff4bb':boss.delay<.62?'#ffc483':'#ce76a0','#fff2ab',2);
    line([[x-27,boss.y+23],[x-27,boss.y+14],[x-17,boss.y+14]],'#fef0ae',1.1);line([[x+27,boss.y+39],[x+27,boss.y+48],[x+17,boss.y+48]],'#fef0ae',1.1);
   }
  }
  for(const a of rocks)drawRock(a);
  if(ai&&['planet','grasp'].includes(stage)){
   const y=stage==='planet'?lerp(-82,planet.y,ease(t/2.2)):planet.y;
   const grip=art.ayGrip,orb=art.ayPlanet;
   const anchored=stage==='grasp'&&t>=GRIP_CONTACT+.07&&!!art.ayAnchor?.naturalWidth;
   if(anchored){
    const rise=ease((t-RISE_START)/(RISE_END-RISE_START));
    drawAi(Math.min(.99999,rise));drawAyAnchor();
   }else{
    glow(planet.x,y,93,'#c34b966b');
    if(orb?.naturalWidth){
     const d=planet.r*2;g.drawImage(orb,planet.x-d/2,y-d/2,d,d);
    }else{
     const a=g.createRadialGradient(planet.x-25,y-23,6,planet.x,y,planet.r);
     a.addColorStop(0,'#a56b96');a.addColorStop(.5,'#634473');a.addColorStop(1,'#291c3a');
     ell(a,planet.x,y,planet.r,planet.r);
    }
    if(stage==='grasp'){
     const approach=ease(t/GRIP_CONTACT),curl=ease((t-.53)/.58);
     const x=lerp(W+140,planet.x+28,approach),yy=lerp(H+135,y,approach);
     if(grip?.naturalWidth){
      const frame=Math.min(3,Math.floor(curl*3.99)),sx=grip.width/3,sy=grip.height/2,sz=255;
      const gx=(frame%3)*sx,gy=Math.floor(frame/3)*sy;
      const ox=x-sz*[.28,.30,.34,.36,.38][frame],oy=yy-sz*[.46,.45,.43,.42,.39][frame],cut=.73;
      g.drawImage(grip,gx,gy,sx,sy*cut,ox,oy,sz,sz*cut);
      const rootX=Math.max(0,W+36-(ox+sz)),rootY=Math.max(0,H+34-(oy+sz));
      for(let j=0;j<90;j++){
       const v=j/90,w=(j+1)/90;
       const start=sz*(cut+(1-cut)*v)+v*rootY,end=sz*(cut+(1-cut)*w)+w*rootY;
       g.drawImage(grip,gx,gy+sy*(cut+(1-cut)*v),sx,sy*(1-cut)/90,ox+rootX*v,oy+start,sz,end-start+.35);
      }
      if(orb?.naturalWidth&&t>.68){
       // The palm goes behind the disk; narrow talon tips remain in front.
       const d=planet.r*2;g.drawImage(orb,planet.x-d/2,y-d/2,d,d);
       g.save();g.beginPath();
       g.moveTo(planet.x-62,y-45);g.lineTo(planet.x-34,y-63);
       g.lineTo(planet.x-12,y-44);g.lineTo(planet.x-29,y-19);
       g.lineTo(planet.x-41,y+14);g.lineTo(planet.x-19,y+45);
       g.lineTo(planet.x-39,y+62);g.lineTo(planet.x-67,y+45);g.closePath();g.clip();
       g.drawImage(grip,gx,gy,sx,sy,ox,oy,sz,sz);g.restore();
      }
     }else{
      // Transitional fallback still reads as a single claw from bottom-right.
      for(let j=0;j<4;j++)line([[x+177,yy+131],[x+65,yy+59+j*7],[x+38-j*9,yy-42+j*17],[x-8-j*5,yy-49+j*18]],j%2?'#ce899b':'#9d5c7e',15);
     }
    }
   }
   if(stage==='grasp'&&t>=GRIP_CONTACT){
    const k=ease((t-GRIP_CONTACT)/.54);
    if(t-GRIP_CONTACT<.20){g.save();g.globalAlpha=Math.sin((t-GRIP_CONTACT)*Math.PI/.20)*.69;glow(planet.x+23,y-13,74,'#ffd3a0cf');g.restore();}
    for(let i=0;i<3;i++){
     const x=planet.x-23+i*17,yy=y-28+i*14;
     glow(x+21*k,yy+16*k,12,'#ffb48666');
     line([[x,yy],[x+12*k,yy+8*k],[x+9*k,yy+15*k],[x+27*k,yy+18*k]],'#ffb274',1.8);
    }
   }
  }
  if(ai&&['eye','acid','hand'].includes(stage))drawAi();
  if(ai&&stage==='ayFall'){
   if(t<AY_FALL_END)drawAi(1,ease((t-.10)/(AY_FALL_END-.10)));
   drawLooseCrown();
  }
  if(!ai&&['cannons','nose'].includes(stage))drawExpert();
  if(ai&&stage==='hand')drawArm(boss.arm);
  if(stage==='capsuleEject'){
   const leave=ease((t-.53)/1.23);
   if(leave<1){
    g.save();g.translate(0,-leave*76);g.globalAlpha=1-leave;
    drawExpert();
    if(t>.18){
     const x=capsuleSource,y=141;
     poly([[x,y-12],[x+13,y],[x,y+13],[x-13,y]],'#190e1c','#f0a368',1.1);
     glow(x,y,24,'#eb8b674d');
    }
    g.restore();
   }
   if(t>.38&&t<1.08)paintExpertPodBlast(g,{x:capsuleSource,y:139},(t-.38)*1.9);
  }
  if(stage==='capsule'||stage==='capsuleScene'||(stage==='capsuleEject'&&t>=.40)){
   paintExpertPod(g,capPos(),capAge(),art.expertPodCast,stage==='capsule');
  }
  if(stage==='capsuleBlast'&&capsuleHit)paintExpertPodBlast(g,capsuleHit,t);
  for(const f of foes){if(f.type==='polyp')drawPolyp(f);else drawWing(f);}
  for(const b of bullets){
   if(b.style==='acid'){
    const a=Math.atan2(b.vy,b.vx),nx=Math.cos(a),ny=Math.sin(a),tail=b.r*2.3+Math.sin(b.age*17);
    glow(b.x,b.y,b.r*2.5,'#9efd4f44');
    poly([[b.x-nx*tail-ny*b.r*.4,b.y-ny*tail+nx*b.r*.4],[b.x+ny*b.r ,b.y-nx*b.r],[b.x+nx*b.r,b.y+ny*b.r],[b.x-ny*b.r,b.y+nx*b.r]],'#81de49','#bbff8e',.7);
    ell('#d1fb89',b.x-nx*2,b.y-ny*2,b.r*.33,b.r*.42);
   }else if(b.style==='bolt'){
    glow(b.x,b.y,b.r*3,'#fb658acb');ell('#e95895',b.x,b.y,b.r,b.r*1.42);ell('#fff1bf',b.x,b.y,b.r*.48,b.r);
   }else{
    glow(b.x,b.y,b.r*2,'#ff987461');
    poly([[b.x,b.y-b.r],[b.x+b.r,b.y],[b.x,b.y+b.r],[b.x-b.r,b.y]],'#ff987b','#fff1ad',.7);
   }
  }
  for(const q of gems){
   if(q.ultra){
    glow(q.x,q.y,28,'#ffd57ee8');glow(q.x,q.y,12,'#fff6bbc9');
    const d=10+Math.sin(q.age*7)*1.5;
    poly([[q.x,q.y-d],[q.x+9,q.y],[q.x,q.y+d],[q.x-9,q.y]],'#ffd477','#fff7cc',1.6);
    line([[q.x-6,q.y],[q.x,q.y-6],[q.x+6,q.y],[q.x,q.y+6]],'#fff9e6',1);
    font('ULTRA',q.x,q.y-21,8,'#ffe4a0','center');
   }else{
    glow(q.x,q.y,15,'#68eaffaa');
    poly([[q.x,q.y-7],[q.x+5,q.y],[q.x,q.y+7],[q.x-5,q.y]],'#83e9e9','#d9ffff',1);
   }
  }
  for(const s of shots){
   glow(s.x,s.y,s.r*3,'#85eaff55');
   line([[s.x,s.y-4],[s.x-s.vx*.014,s.y+9]],'#aeedfe',s.r);ell('#fff7ed',s.x,s.y-3,s.r*.47,s.r*.86);
  }
  if(stage!=='retry'&&((ai&&stage==='warp')||me.iframe<=0||Math.floor(me.iframe*13)%2===0)){
   const x=me.x,y=me.y,roll=me.roll,d=shake>0&&stage!=='warp'?Math.cos(now*83)*shake*3:0;
   const glide=!ai&&stage==='warp'?ease((t-2.28)/1.19):0;
   const approach=ai&&stage==='warp'?luduboShipApproach(t,x,y):{x:lerp(x,281,glide),y:lerp(y,193,glide),scale:1-.38*glide,angle:.76*glide};
   const warpFade=!ai&&stage==='warp'?1-ease((t-EXPERT_HOME_BLEND)/.43):1;
   g.save();g.globalAlpha=(roll>0?.75:1)*warpFade;g.translate(approach.x+d,approach.y);g.rotate(approach.angle);g.scale(approach.scale,approach.scale);
   const flame=4+Math.sin(now*42)*3+Number(stage==='warp')*8;
   glow(0,12,29+flame,'#bb52fa5f');
   const shipAsset=art.ship,haveShip=!!(shipAsset?.complete&&shipAsset.naturalWidth);
   const banked=haveShip&&paintLuduboShipBank(g,shipAsset,approach.bank??0);
   if(haveShip&&!banked){
    g.imageSmoothingEnabled=true;
    if(shipAsset.naturalWidth>=shipAsset.naturalHeight*2.7&&shipAsset.naturalHeight>=192)g.drawImage(shipAsset,192,0,192,192,-25,-25,50,50);
    else g.drawImage(shipAsset,-22,-24,44,47);
   }
   if(!haveShip){
    poly([[-17,3],[-18,14],[-11,15],[-6,9],[-3,14],[3,14],[6,9],[11,15],[18,14],[17,3],[10,-1],[6,-14],[0,-22],[-6,-14],[-10,-1]],'#57496f','#aaeff7',1.2);
    poly([[-7,-10],[0,-19],[7,-10],[7,6],[-7,6]],'#8883a5','#473463',.8);poly([[-3,-10],[0,-15],[3,-10],[3,-3],[-3,-3]],'#bff2f3','#686392',.8);
    poly([[-17,4],[-8,0],[-8,8],[-14,11]],'#c959ad');poly([[17,4],[8,0],[8,8],[14,11]],'#c959ad');
    ell('#e8beed',-13,6,1.8,1.2);ell('#e8beed',13,6,1.8,1.2);
   }
   poly([[-5,12],[5,12],[1,17+flame],[-1,17+flame]],'#bf5df5','#f2a2ff',.6);
   ell('#fcf2f7',0,16,1.8,4.5+flame*.36);
   if(roll>0){g.strokeStyle='#93eeff';g.lineWidth=1.45;g.beginPath();g.ellipse(0,0,24,26,0,0,TAU);g.stroke();}
   g.restore();
  }
  for(const s of dust){g.globalAlpha=clamp(s.l/s.max,0,1);ell(s.c,s.x,s.y,s.r,s.r*.76);}
  for(const a of impactMarks){
   const f=1-a.life/a.max,r=(a.kind==='ship'?12:8)+22*f;
   g.globalAlpha=.9*(1-f);glow(a.x,a.y,r,a.col+'a0');
   const points=[];
   for(let i=0;i<16;i++){const q=a.turn+i*TAU/16,d=i%2?r*.29:r;points.push([a.x+Math.cos(q)*d,a.y+Math.sin(q)*d]);}
   poly(points,a.kind==='armor'?'#8baabc':'#fff1c8',a.col,.85);
   const v=r+5;line([[a.x-v,a.y+3],[a.x-v+6,a.y+1]],a.col,1.55);line([[a.x+v,a.y-4],[a.x+v-7,a.y-2]],a.col,1.55);
  }
  g.globalAlpha=1;
  if(hurtFlash>0){g.fillStyle='rgba(255,100,128,'+hurtFlash*.77+')';g.fillRect(0,0,W,H);}
  const level=ai?'STRETTO DI AY':'LÙDUBO · RIENTRO';
  if(!externalVitals){
   rect('#0a1024df',0,0,W,30);rect('#71658d',0,29,W,1);
   font(level,9,14,9,'#ceb9ef');
   for(let i=0;i<3;i++){const x=222+i*14;poly([[x,10],[x+5,15],[x,20],[x-5,15]],i<me.lives?'#e7a5db':'#352737','#ca97bb',.75);}
   font(String(Math.round(me.hp/me.max*100))+'%',330,14,9,'#a4eddc','right');
  }
  const hudFloor=caption&&externalDialogue?Math.min(H,captionLimit+31):H;
  font('RISONANZA',12,hudFloor-22,7,'#d7c6f7');
  for(let i=0;i<3;i++){const x=18+13*i,y=hudFloor-12;poly([[x,y-4],[x+5,y],[x,y+4],[x-5,y]],me.special*3>i?'#dd91f2':'#34294c','#c297bc',.7);}
  font(me.charge>=4?'FUOCO ULTRA':'POTENZA DI FUOCO',W-12,hudFloor-22,7,me.charge>=4?'#ffe89a':'#a9efe9','right');
  for(let i=0;i<4;i++)rect(i<me.charge?(i===3?'#ffee9d':'#8deadd'):'#463952',W-52+i*10,hudFloor-15,7,4);
  if(ultraNotice>0)font(ultraTaken?'SCUDO E FUOCO ULTRA':'GEMMA ULTRA',W/2,externalVitals?104:80,10,'#ffe8aa','center');
  const bossStage=['eye','acid','hand','cannons','nose'].includes(stage);
  if(bossStage){
   const intact=boss.can.filter(c=>c.hp>0).length;
   const label=ai?('TITANO AY · '+(stage==='eye'?'OCCHIO':stage==='acid'?'GETTI ACIDI':'MANO')):stage==='cannons'?'L’ESPERTO · CANNONI '+intact+'/4':'L’ESPERTO · MUSO';
   const q=stage==='cannons'?boss.can.reduce((a,b)=>a+b.hp,0)/280:boss.hp/boss.max;
   const lineY=externalVitals?64:35;
   rect('#0b0e24ea',74,lineY,212,21);
   font(label,180,lineY+7,8,ai?'#d3e4fd':'#ffe6c7','center');rect('#2b243a',85,lineY+15,190,3);rect(ai?'#90e7c4':'#e884a5',85,lineY+15,190*q,3);
  }
  if(caption&&!externalDialogue){
   const text=caption.line,spk=caption.speaker,house=spk==='Ignazio'?'#bdc8e3':spk==='Evy'?'#ffa6d9':'#ffd894';
   const runs=[];let row='';
   g.font='bold 10.5px monospace';
   for(const word of text.split(' ')){
    const q=row?row+' '+word:word;
    if(g.measureText(q).width>296&&row){runs.push(row);row=word}else row=q;
   }
   if(row)runs.push(row);
   const height=20+runs.length*13,yy=H-height-8;
   rect('#101024ee',15,yy,330,height);rect(house,15,yy,2,height);rect('#4c4268',17,yy,328,1);rect('#4c4268',17,yy+height-1,328,1);
   font(spk.toLocaleUpperCase('it'),25,yy+10,8,house);
   runs.forEach((l,i)=>font(l,25,yy+24+i*13,10.5,'#f6eff9'));
  }else if(!caption){
   let txt=stage==='capsule'?'A · COLPISCI LA CAPSULA':stage==='hand'&&ultraEye>0&&!ultraDropped?'OCCHIO APERTO · GEMMA ULTRA':stage==='hand'&&boss.open?'COLPISCI LA MANO':stage==='hand'?'SCHIVA L’AFFONDO':stage==='eye'&&boss.open||stage==='acid'&&boss.open?'PUNTA ALL’OCCHIO':stage==='cannons'?'DISTRUGGI I QUATTRO CANNONI':stage==='warp'?(ai&&t>3.1?'LÙDUBO IN VISTA':'SALTO LUCE'):stage==='intro'?'VOLO LIBERO':(stage==='ayFall'||stage==='capsuleEject'||stage==='capsuleBlast')?'':'A · FUOCO   B · SCHIVA';
   font(txt,W/2,H-12,8,'#9cb2c9','center');
  }
  if(stage==='retry'){
   rect('#07091dec',0,184,W,110);rect('#a57599',0,185,W,1);rect('#a57599',0,293,W,1);
   font(me.lives?'NAVICELLA COLPITA':'VITE ESAURITE',180,223,18,'#ffd1ed','center');font('A · RIPROVA',180,254,10,'#b0def2','center');
  }
  g.restore();
 }
 return {tick,draw,setCaptionLimit(ratio){captionLimit=clamp(ratio*H-38,190,475)},get state(){return Object.freeze({kind,stage,time:t,now,hp:me.hp,maxHp:me.max,health:Math.round(healthPercent(me.hp,me.max)),lives:me.lives,ultraEye:ultraEye>0,ultraDropped,ultraTaken,impactCount:impactMarks.length,ultra: gems.find(x=>x.ultra)?{...gems.find(x=>x.ultra)}:null,bossHP:boss.hp,cannons:boss.can.map(c=>c.hp),me:{x:me.x,y:me.y},crown:stage==='ayFall'?{...crownPose(t),titanGone:t>=AY_FALL_END}:null,bossX:boss.x,eyeX:boss.x+eyeAnchor.dx,eyeY:eyeAnchor.y,bossOpen:!!boss.open,arm:boss.arm?{...boss.arm,palm:sweepPose(boss.arm)}:null,capsule:['capsuleEject','capsuleScene','capsule'].includes(stage)?capPos():capsuleHit,caption:caption?.line??'',dialogue:caption?{...caption}:null,scratchAge,power:me.charge,gems:gems.length,pickups:gems.map(({x,y,ultra})=>({x,y,ultra:!!ultra})),meteors:rocks.filter(r=>r.front).map(({x,y,r,hp})=>({x,y,r,hp})),wave,foes:foes.map(f=>({x:f.x,y:f.y,p:f.p,hp:f.hp})),ships:foes.length,shots:shots.length,bullets:bullets.length,passed,finished:finish});}};
}
