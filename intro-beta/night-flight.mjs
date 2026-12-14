// P06.05 / ritorno da Lùdubo. World coordinates are independent of display size.
const W=360,H=528,TAU=Math.PI*2;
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
 [4.0,'Evy','So cos’è una storia. Le leggo tutti i giorni sul mio zacchi.'],
 [3.4,'Evy','Mi sa che i nostri mondi sono veramente molto distanti.'],
 [3.9,'Ignazio','Se sono così distanti, come faccio ad averti immaginata?'],
 [0.8,'Evy','Io…'],
];
const introExpert=[
 [5.1,'',''],
 [3.8,'Radio','L’Autore non lo permetterà mai.'],
];
const capsuleLines=[
 [4,'Evy','Posso aiutarti. O ci rivediamo dall’altra parte dello specchio.'],
 [5,'L’Esperto','Tutto quello che mi portavi lo trasformavo in gemme.'],
];
const assets=Object.freeze({
 ai:'./night-ai.webp', expert:'./night-expert-ship.webp',ludubo:'./night-ludubo-orbit.webp',polyps:'./night-polipi.webp',ship:'./evy-ship-art.webp',
});
export function createNightFlight(kind,{onFinish=()=>{},onCue=()=>{},onDialogue=()=>{},assetUrls={}}={}){
 if(!['ai','expert'].includes(kind))throw Error('Tratta sconosciuta');
 const ai=kind==='ai';
 const art={};
 if(typeof Image==='function')for(const [key,val] of Object.entries({...assets,...assetUrls})){
  if(!val)continue;
  art[key]=new Image();
  art[key].src=new URL(val,import.meta.url).href;
 }
 let aiMatte=null;
 let seed=ai?97118:48093;
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
 const stars=Array.from({length:100},()=>({x:rng()*W,y:rng()*H,r:.25+rng()*1.3,s:14+rng()*100,a:.25+rng()*.75}));
 const me={x:180,y:425,hp:7,max:7,iframe:0,roll:0,rollCd:0,charge:0,cd:0,special:1};
 const foes=[],bullets=[],shots=[],dust=[],rocks=[],expertLayers=new Map();
 const eyeAnchor={dx:10,y:99},armSource={dx:-118,y:216};
 const boss={x:180,y:128,max:390,hp:390,scars:0,arm:null,can:[],delay:0,open:0,flash:0};
 const palette=['#b1a799','#f5c763','#f46770','#c9abfa'];
 let now=0,t=0,stage='intro',script=ai?introAi:introExpert,idx=0,dtime=0,caption=null,wave=0,waveDelay=.3,cleared=0,astTime=2.3;
 let hurtFlash=0,shake=0,finish=false,passed=0,lastA=false,lastB=false,retryFrom='waves';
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
 function phase(s){stage=s;t=0;boss.delay=0;boss.open=0;boss.arm=null;}
 function spark(x,y,c,n=7,force=55){
  for(let i=0;i<n;i++){
   const a=rng()*TAU,v=(.35+rng()*.65)*force,l=.22+rng()*.52;
   dust.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l,max:l,c,r:1+rng()*3.8});
  }
 }
 function hit(p=1){
  if(me.iframe>0||me.roll>0||stage==='intro'||stage==='retry'||stage==='warp'||stage==='capsuleScene')return;
  me.hp=Math.max(0,me.hp-p);me.charge=Math.max(0,me.charge-1);me.iframe=1.15;shake=.25;hurtFlash=.19;
  spark(me.x,me.y,ai?'#8dff4b':'#ff88ed',21,105);onCue('hit');
  if(!me.hp){passed+=1;retryFrom=stage;phase('retry');bullets.length=0;shots.length=0;foes.length=0;}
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
 function group(n,variant,expert=false){
  const step=38,half=(n-1)/2*step,cx=lerp(27+half,333-half,rng());
  for(let i=0;i<n;i++){
   const x=clamp(cx+(i-(n-1)/2)*step,30,330),y=-24-i%3*22;
   (expert?spawnWing:spawnPolyp)(variant+i%2,x,y);
   if(ai&&['eye','acid'].includes(stage)){
    const f=foes[foes.length-1];f.origin={x:boss.x-91,y:157};f.x=f.origin.x;f.y=f.origin.y-i%3*3;
   }
  }
  if(ai&&['eye','acid'].includes(stage))spark(boss.x-91,157,'#caa6e9',15,78);
  onCue('wave');
 }
 function asteroid(){
  const x=29+rng()*302,r=6+rng()*9;
  rocks.push({x,y:-r,r,vx:-10+rng()*20,vy:46+rng()*35,a:rng()*TAU,k:rng()*2-1,seed:rng()});
 }
 function restart(){
  bullets.length=shots.length=foes.length=rocks.length=0;
  me.hp=me.max;me.iframe=.9;me.rollCd=0;me.charge=0;me.special=1;me.x=180;me.y=425;
  boss.hp=boss.max;boss.flash=0;boss.arm=null;boss.scars=0;boss.delay=0;
  if(ai){
   const target=['eye','acid','hand'].includes(retryFrom)?retryFrom:'waves';
   wave=0;waveDelay=.45;cleared=0;
   boss.hp=({waves:390,eye:390,acid:260,hand:130})[target];
   phase(target);say('Evy','Un’altra volta. Non mollare adesso.',2.7);
  }else if(retryFrom==='nose'){
   boss.hp=boss.max=290;boss.can.forEach(c=>c.hp=0);phase('nose');boss.delay=1.6;
   say('Evy','Riprendiamo dal muso.',2.5);
  }else{setCannons();phase('cannons');say('Evy','Tieni duro. Abbattiamo i suoi cannoni.',2.8)}

 }
 function setCannons(){
  boss.can=[[-97,16],[-60,16],[60,16],[97,16]].map(([x,y])=>({x:180+x,y:93+y,dx:x,dy:y,max:70,hp:70,cd:.46+Math.abs(x)/140+rng()*.3,flash:0}));
 }
 function defeat(){
  bullets.length=foes.length=shots.length=0;shake=.8;onCue('defeat');
  spark(boss.x,boss.y,ai?'#b4eef8':'#ffce94',84,175);
  if(ai){phase('warp');say('Evy','Passaggio libero. Rotta per Lùdubo.',3.1)}
  else{phase('capsuleScene');scriptStart(capsuleLines);}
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
  shots.push({x:me.x,y:me.y-18,vx:0,vy:-415,dmg:5+me.charge,r:3});
  if(me.charge>=2||alternate){shots.push({x:me.x-8,y:me.y-10,vx:-27,vy:-340,dmg:3,r:2},{x:me.x+8,y:me.y-10,vx:27,vy:-340,dmg:3,r:2});}
 }
 function moveFoes(dt){
  for(let j=foes.length-1;j>=0;j--){
   const f=foes[j];f.t+=dt;f.u+=dt;
   f.y+=f.vy*dt;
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
 function updateAi(dt){
  if(stage==='waves'){
   waveDelay-=dt;
   if(waveDelay<0&&wave<4){group(4+wave,wave);wave++;waveDelay=1.8;}
   if(wave>=4&&(t>8.3&&foes.length<5||t>15)){
    phase('eye');say('Evy','Quello è AY. L’occhio sembra il suo punto debole.',3.7);
    boss.open=2.3;onCue('roar');
   }
   return;
  }
  if(stage==='eye'){
   const cycle=t%5.3;
   boss.open=cycle>2.25||t<1.4?1:0;
   if(boss.delay<=0){boss.delay=5.3;group(t<.1?3:5,Math.floor(t/5.3));}
   if(boss.hp<=260){me.hp=Math.min(me.max,me.hp+3);bullets.length=0;foes.length=0;phase('acid');say('Evy','Attento. Si sta staccando altre scaglie!',2.9);onCue('roar');}
   return;
  }
  if(stage==='acid'){
   const cycle=t%8;
   boss.open=cycle>1.83&&cycle<4.84||cycle>5.79?1:0;
   if(boss.delay<=0){
    boss.delay=cycle<2.4?2.12:cycle>5.2?.76:1.28;
    if(cycle<2.4&&foes.length<4||cycle>5.2&&foes.length<3)group(3+Number(cycle>5),2);
    if(cycle>2.4)aimed(boss.x-6,137,149,cycle>5.2?5:3,.175,{r:5.2});
   }
   if(boss.hp<=130){me.hp=Math.min(me.max,me.hp+2);bullets.length=0;foes.length=0;me.iframe=Math.max(me.iframe,.85);phase('hand');say('Evy','La mano! Schivala, poi colpisci mentre è ferma.',3.4);onCue('roar');}
   return;
  }
  if(stage==='hand'){
   if(!boss.arm&&boss.delay<=0){
    const wind=clamp(1.17-(130-boss.hp)*.0048,.58,1.17);
    boss.arm={t:0,wind,x:clamp(me.x,62,298),y:clamp(me.y-6,298,477),hit:false};
    boss.delay=wind+.33+1.37+.33+clamp(.7-boss.scars*.07,.26,.7);
    onCue('telegraph');
   }
   const a=boss.arm;if(!a)return;
   a.t+=dt;
   let q=a.t-a.wind,fx=a.x,fy=a.y;
   if(q>0&&q<.34){
    let blend=ease(q/.29);fx=lerp(boss.x+armSource.dx,a.x,blend);fy=lerp(armSource.y,a.y,blend);
    if(!a.hit&&overlap(me,{x:fx,y:fy},49)){a.hit=true;hit();}
   }
   if(q>=.34&&q<1.71)boss.open=1;else boss.open=0;
   if(q>2.0)boss.arm=null;
  }
 }
 function updateExpert(dt){
  if(stage==='cannons'){
   const live=boss.can.filter(c=>c.hp>0),n=live.length;
   for(const c of boss.can){
    c.x=boss.x+c.dx;c.y=93+c.dy;c.flash=Math.max(0,c.flash-dt);
    if(c.hp<=0)continue;
    c.cd-=dt;if(c.cd>0)continue;
    c.cd=.91+n*.36+rng()*.29;
    aimed(c.x,c.y+12,173+(4-n)*18,Math.min(4,5-n),.138,{r:n<=2?5.4:4.4});
   }
   if(n&&n<4&&boss.delay<=0){boss.delay=5.1-n*.56;group(2+4-n,4-n,true);}
   if(!n){phase('nose');boss.hp=boss.max=290;boss.delay=2.4;say('L’Esperto','Non ho ancora finito, Sima Evy!',2.6);onCue('alarm');}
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
    const o=foes[f];o.hp-=1;spark(s.x,s.y,'#e4fb98',3,42);
    if(o.hp<=0){spark(o.x,o.y,o.type==='polyp'?palette[o.p]:'#fadb8a',10,82);foes.splice(f,1);cleared++;if(cleared%8===0){me.charge=Math.min(3,me.charge+1);me.special=Math.min(1,me.special+.5);}}
    shots.splice(i,1);continue;
   }
   const rock=rocks.findIndex(r=>overlap(r,s,r.r+2));
   if(rock>=0){spark(rocks[rock].x,rocks[rock].y,'#afbed7',8,43);rocks.splice(rock,1);shots.splice(i,1);continue}
   if(ai&&['eye','acid','hand'].includes(stage)){
    const a=boss.arm;
    const target=stage==='hand'&&a&&boss.open?{x:a.x,y:a.y,r:42}:stage!=='hand'?{x:boss.x+eyeAnchor.dx,y:eyeAnchor.y,r:23}:null;
    if(target&&overlap(s,target,target.r)){
     shots.splice(i,1);
     if(boss.open){boss.hp=Math.max(0,boss.hp-s.dmg);boss.flash=.12;spark(s.x,s.y,'#effcb3',5,65);if(boss.hp<=0){defeat();return}}
     else spark(s.x,s.y,'#90a8bc',2,30);
    }
   }
   if(!ai&&stage==='cannons'){
    const c=boss.can.find(c=>c.hp>0&&overlap(s,c,22));
    if(c){c.hp=Math.max(0,c.hp-s.dmg);c.flash=.12;shots.splice(i,1);spark(s.x,s.y,'#ffcb8e',4,68);if(c.hp<=0){onCue('part');shake=.32;spark(c.x,c.y,'#fff0a8',25,130);boss.delay=Math.min(boss.delay,.36);for(const q of boss.can)q.cd=Math.min(q.cd,.49);}continue;}
   }
   if(!ai&&stage==='nose'&&overlap(s,{x:boss.x,y:boss.y+29},43)){
    boss.hp=Math.max(0,boss.hp-s.dmg);boss.flash=.13;spark(s.x,s.y,'#ffdbad',5,70);shots.splice(i,1);
    if(boss.hp<=0){defeat();return;}
   }
   if(!ai&&stage==='capsule'&&overlap(s,capPos(),25)){
    spark(capPos().x,capPos().y,'#fff3aa',50,140);shake=.43;shots.length=0;
    phase('warp');onCue('part');return;
   }
  }
 }
 function capPos(){return {x:180+11*Math.sin(t*.82),y:214+4*Math.sin(t*2)}}
 scriptStart(script);
 function tick(dt,input={}){
  if(finish)return;
  dt=clamp(Number(dt)||0,0,.05);if(!dt)return;
  now+=dt;t+=dt;me.iframe=Math.max(0,me.iframe-dt);me.roll=Math.max(0,me.roll-dt);me.rollCd=Math.max(0,me.rollCd-dt);
  boss.flash=Math.max(0,boss.flash-dt);hurtFlash=Math.max(0,hurtFlash-dt);shake=Math.max(0,shake-dt);boss.delay-=dt;
  if(caption){caption.left-=dt;if(caption.left<=0)caption=null;}
  for(const s of stars){s.y+=dt*s.s*(stage==='warp'?(3+t*3):1);if(s.y>H+10){s.y%=H;s.x=rng()*W;}}
  for(let i=dust.length-1;i>=0;i--){const d=dust[i];d.l-=dt;d.x+=d.vx*dt;d.y+=d.vy*dt;if(d.l<=0)dust.splice(i,1);}
  if(stage==='retry'){
   if(t>.7&&((input.a&&!lastA)||input.aPressed)||t>5.8)restart();
   lastA=!!input.a;lastB=!!input.b;return;
  }
  if(stage==='warp'){
   me.x=lerp(me.x,W/2,ease(dt*7));me.y=lerp(me.y,246,ease(dt*6));if(t>1.44)me.y-=95*dt;
   if(t>(ai?6.35:3.7)&&!finish){finish=true;onFinish({kind,outcome:'cleared'});}
   return;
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
  const deck=caption?444:475;
  me.y=clamp(me.y+(Number(input.y)||0)*dt*speed,stage==='intro'?63:154,deck);
  if(stage==='intro'){
   scriptTick(dt,()=>{
    if(ai){phase('waves');say('Evy','Cavolo, lo sapevo. Questa tratta è maledetta.',3.5);onCue('alarm')}
    else{phase('cannons');setCannons();say('L’Esperto','L’Ignazio lo prendo io!',3.3);onCue('alarm')}
   });
  }
  astTime-=dt;
  if(astTime<0&&(stage==='intro'||stage==='waves'||stage==='eye'||stage==='cannons')){
   asteroid();astTime=stage==='intro'?3.7+rng()*1.8:5.7+rng()*2;
  }
  for(let i=rocks.length-1;i>=0;i--){
   const r=rocks[i];r.x+=r.vx*dt;r.y+=r.vy*dt;r.a+=r.k*dt;
   if(stage!=='intro'&&overlap(r,me,r.r+7)){hit();rocks.splice(i,1);spark(r.x,r.y,'#adc5d0',9,65);}
   else if(r.y>H+23)rocks.splice(i,1);
  }
  if(stage!=='intro'||t>.1)fire(input,dt);
  boss.x=180+Math.sin(t*1.36)*(!ai&&stage==='nose'?26:!ai?18:5);
  if(['eye','acid','hand'].includes(stage)||stage==='waves')updateAi(dt);
  else if(['cannons','nose'].includes(stage))updateExpert(dt);
  if(stage==='retry')return;
  moveFoes(dt);
  if(stage==='retry')return;
  for(let i=bullets.length-1;i>=0;i--){
   const b=bullets[i];b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(overlap(b,me,b.r+8)){if(me.iframe<=0&&me.roll<=0){hit(b.hurt);if(stage==='retry')return;spark(me.x,me.y,b.style==='acid'?'#9fff45':'#ffe5b5',8,85)}bullets.splice(i,1);}
   else if(b.y>H+30||b.y<-35||b.x<-35||b.x>W+35)bullets.splice(i,1);
  }
  shootCollisions(dt);
  lastA=!!input.a;lastB=!!input.b;
 }
 function draw(g,w,h){
  const scale=Math.min(w/W,h/H),ox=(w-W*scale)/2,oy=(h-H*scale)/2;
  g.save();g.fillStyle='#030513';g.fillRect(0,0,w,h);g.translate(ox,oy);g.scale(scale,scale);g.beginPath();g.rect(0,0,W,H);g.clip();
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
   const warp=stage==='warp';
   if(warp)line([[s.x,s.y],[s.x+(s.x-180)*t*.035,s.y+Math.min(86,6+t*t*s.s*.15)]],s.s>66?'#b1f0ff':'#bc9df8',s.r);
   else if(s.r>.84){line([[s.x,s.y],[s.x,s.y+3]],s.s>66?'#94deeb':'#aab3dd',s.r*.68);if(s.r>1.35)line([[s.x-2,s.y+1],[s.x+2,s.y+1]],'#aeefff',.55);}
   else rect('#d7e4fa',s.x,s.y,s.r,s.r);
  }
  g.globalAlpha=1;
  // A brief illustrated horizon after the light jump. No camera change while
  // the player is in control; this starts only once the ship is centered.
  if(ai&&stage==='warp'&&t>2.25){
   const scene=art.ludubo,v=ease((t-2.25)/1.65);
   if(scene?.complete&&scene.naturalWidth){
    g.save();g.globalAlpha=v;
    const z=1+(t-2.25)*.025,zW=H/scene.naturalHeight*scene.naturalWidth*z;
    g.imageSmoothingEnabled=true;g.drawImage(scene,-(zW-W)*.52,-(z-1)*H*.34,zW,H*z);
    g.globalAlpha=.42*v;rect('#0e0928',0,H-54,W,54);
    g.restore();
   }
  }
  function drawRock(a){
   g.save();g.translate(a.x,a.y);g.rotate(a.a);const r=a.r,m=a.seed;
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
  function drawWing(o){
   const c=o.p<2?'#f4cb7b':'#ff8637';
   g.save();g.translate(o.x,o.y);g.rotate(Math.sin(o.t*2)*.20);
   poly([[-15,-7],[-10,-11],[-6,-6],[-2,-15],[2,-15],[6,-6],[10,-11],[15,-7],[11,5],[5,6],[2,13],[-2,13],[-5,6],[-11,5]],'#443052','#ffe6a1',1.1);
   poly([[-12,-5],[-5,-3],[-3,6],[-8,5]],c);poly([[12,-5],[5,-3],[3,6],[8,5]],c);
   poly([[0,-11],[4,-1],[2,6],[-2,6],[-4,-1]],'#fa6ca6','#914981',1.1);
   line([[-14,-5],[-9,-4],[-8,-1]],'#fff1a3');line([[14,-5],[9,-4],[8,-1]],'#fff1a3');
   line([[-6,-8],[-7,-15]],'#87dbf6',1.1);line([[6,-8],[7,-15]],'#87dbf6',1.1);
   g.restore();
  }
  function drawAi(){
   const x=boss.x, y=boss.y;
   g.save();g.translate(x-180,0);g.globalAlpha=stage==='waves'?.55+.3*ease(t/8):1;
   const source=art.ai;
   if(!aiMatte&&source?.complete&&source.naturalWidth&&typeof document!=='undefined'){
    aiMatte=document.createElement('canvas');aiMatte.width=source.naturalWidth;aiMatte.height=source.naturalHeight;
    const mask=aiMatte.getContext('2d'),h=aiMatte.height;
    mask.drawImage(source,0,0);
    const fog=mask.createLinearGradient(0,0,0,h);
    fog.addColorStop(0,'#fff');fog.addColorStop(.77,'#fff');fog.addColorStop(.90,'#fff9');fog.addColorStop(1,'#fff0');
    mask.globalCompositeOperation='destination-in';mask.fillStyle=fog;mask.fillRect(0,0,aiMatte.width,h);
   }
   const image=aiMatte?Boolean(g.drawImage(aiMatte,18,64,324,216)||true):stamp('ai',18,64,324,216);
   if(!image){
    g.save();g.translate(346,-23);g.scale(-1,1);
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
    const cracks=[[273,154,266,171,281,180,273,201],[283,169,292,183,287,195,294,209],[246,182,246,192,256,207,246,220]];
    const amount=Math.floor((390-boss.hp)/128);
    for(let i=0;i<amount;i++){
     const [a,b,c,d,e,f,u,v]=cracks[i];
     glow(e,f,12,'#ff7b6452');line([[a,b],[c,d],[e,f],[u,v]],'#ff9a76',1.55);
    }
    for(let i=0;i<3;i++){
     const x=164+i*6,y=134+i*5,u=(Math.sin(now*4+i)+1)*6;
     line([[x,y],[x-2,y+8],[x+1,y+12+u]],'#a4d87b91',.7);
     ell('#b1ef8e8c',x+1,y+12+u,.77,1.3);
    }
   }
   if(stage==='eye'||stage==='acid'){
    const ey={x:180+eyeAnchor.dx,y:eyeAnchor.y};
    if(boss.open){
     glow(ey.x,ey.y,30,boss.flash?'#fefabbdd':'#a8e7db80');
     ell('#06090e',ey.x,ey.y,15.5,9.1);g.strokeStyle=boss.flash?'#ffffc1':'#a6eac7';g.lineWidth=1.7;g.beginPath();g.ellipse(ey.x,ey.y,17.5,11.2,0,0,TAU);g.stroke();
     line([[ey.x-23,ey.y-8],[ey.x-23,ey.y-16],[ey.x-14,ey.y-16]],'#e0ffca',1.2);
     line([[ey.x+23,ey.y+8],[ey.x+23,ey.y+16],[ey.x+14,ey.y+16]],'#e0ffca',1.2);
    }else{line([[ey.x-17,ey.y-1],[ey.x,ey.y+3],[ey.x+17,ey.y-1]],'#c0cdb99a',1.5);}
   }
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
   const sx=boss.x+armSource.dx,sy=armSource.y;
   const ax=lerp(sx,x,u),ay=lerp(sy,y,u),w=19+u*13,tx=(ax-sx)*.58,ty=(ay-sy)*.5;
   poly([[sx+19,sy-15],[sx+tx+28,sy+ty-7],[ax+w,ay-7],[ax-w,ay+7],[sx+tx-22,sy+ty+26],[sx-21,sy+12]],'#5a7380','#2b354f',2.6);
   for(let i=0;i<6;i++){
    const v=i/6;line([[lerp(sx,ax,v)+10,lerp(sy,ay,v)],[lerp(sx,ax,v)+22,lerp(sy,ay,v)-11]],'#b6c3a2',1.1);
   }
   g.save();g.translate(ax,ay);g.scale(.64+u*.36,.67+u*.33);g.rotate(motion<.33?-.26:.14);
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
  if(ai&&['waves','eye','acid','hand'].includes(stage))drawAi();
  if(!ai&&['cannons','nose'].includes(stage))drawExpert();
  if(ai&&stage==='hand')drawArm(boss.arm);
  if(stage==='capsule'||stage==='capsuleScene'){
   const c=capPos();
   glow(c.x,c.y,55,'#fac99345');
   poly([[c.x-8,c.y-18],[c.x+8,c.y-18],[c.x+14,c.y-8],[c.x+13,c.y+14],[c.x+6,c.y+21],[c.x-6,c.y+21],[c.x-13,c.y+14],[c.x-14,c.y-8]],'#c49683','#ffe6b2',1.8);
   poly([[c.x,c.y-14],[c.x+9,c.y-8],[c.x+7,c.y+6],[c.x-7,c.y+6],[c.x-9,c.y-8]],'#6b477b','#f7c794',1.05);
   ell('#ff6da7',c.x,c.y-4,4.8,4.7);ell('#80d8f9',c.x-1.5,c.y-6,1.05,1.2);
   rect('#f3c67a',c.x-4,c.y-15,8,1);
   if(stage==='capsule'){
    const d=23+Math.sin(t*5)*3;
    line([[c.x-d,c.y-8],[c.x-d,c.y-16],[c.x-(d-7),c.y-16]],'#ffe298',1.1);line([[c.x+d,c.y+8],[c.x+d,c.y+16],[c.x+(d-7),c.y+16]],'#ffe298',1.1);
   }
  }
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
  for(const s of shots){
   glow(s.x,s.y,s.r*3,'#85eaff55');
   line([[s.x,s.y-4],[s.x-s.vx*.014,s.y+9]],'#aeedfe',s.r);ell('#fff7ed',s.x,s.y-3,s.r*.47,s.r*.86);
  }
  if(!(ai&&stage==='warp'&&t>3.95)&&stage!=='retry'&&(me.iframe<=0||Math.floor(me.iframe*13)%2===0)){
   const x=me.x,y=me.y,roll=me.roll,d=shake>0&&stage!=='warp'?Math.cos(now*83)*shake*3:0;
   g.save();g.globalAlpha=roll>0?.75:1;g.translate(x+d,y);
   const flame=4+Math.sin(now*42)*3+Number(stage==='warp')*8;
   glow(0,12,29+flame,'#bb52fa5f');
   const shipAsset=art.ship,haveShip=!!(shipAsset?.complete&&shipAsset.naturalWidth);
   if(haveShip){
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
  g.globalAlpha=1;
  if(hurtFlash>0){g.fillStyle='rgba(255,100,128,'+hurtFlash*.77+')';g.fillRect(0,0,W,H);}
  const level=ai?'STRETTO DI AY':'LÙDUBO · RIENTRO';
  rect('#0a1024df',0,0,W,30);rect('#71658d',0,29,W,1);
  font(level,9,14,9,'#ceb9ef');
  for(let i=0;i<me.max;i++){
   const x=200+i*10;
   poly([[x,10],[x+4,14],[x,18],[x-4,14]],i<me.hp?'#8eefdf':'#384458','#8fc5d7',.65);
  }
  font('TONO',274,15,7,'#c9b4df');
  for(let i=0;i<3;i++)rect(i<me.charge?'#eb9ef7':'#51445e',299+i*8,12,6,5);
  if(me.special>=1)font('◈',338,14,11,'#f5dfa1');
  const bossStage=['eye','acid','hand','cannons','nose'].includes(stage);
  if(bossStage){
   const intact=boss.can.filter(c=>c.hp>0).length;
   const label=ai?('TITANO AY · '+(stage==='eye'?'OCCHIO':stage==='acid'?'GETTI ACIDI':'MANO')):stage==='cannons'?'L’ESPERTO · CANNONI '+intact+'/4':'L’ESPERTO · MUSO';
   const q=stage==='cannons'?boss.can.reduce((a,b)=>a+b.hp,0)/280:boss.hp/boss.max;
   rect('#0b0e24ea',74,35,212,21);
   font(label,180,42,8,ai?'#d3e4fd':'#ffe3c7','center');rect('#2b243a',85,50,190,3);rect(ai?'#90e7c4':'#e884a5',85,50,q*190,3);
  }
  if(caption){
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
  }else{
   let txt=stage==='capsule'?'A · COLPISCI LA CAPSULA':stage==='hand'&&boss.open?'COLPISCI LA MANO':stage==='hand'?'SCHIVA L’AFFONDO':stage==='eye'&&boss.open||stage==='acid'&&boss.open?'PUNTA ALL’OCCHIO':stage==='cannons'?'DISTRUGGI I QUATTRO CANNONI':stage==='warp'?(ai&&t>3.1?'LÙDUBO IN VISTA':'SALTO LUCE'):stage==='intro'?'VOLO LIBERO':'A · FUOCO   B · SCHIVA';
   font(txt,W/2,H-12,8,'#9cb2c9','center');
  }
  if(stage==='retry'){
   rect('#07091dec',0,184,W,110);rect('#a57599',0,185,W,1);rect('#a57599',0,293,W,1);
   font('NAVICELLA COLPITA',180,223,18,'#ffd1ed','center');font('A · RIPROVA',180,254,10,'#b0def2','center');
  }
  g.restore();
 }
 return {tick,draw,get state(){return Object.freeze({kind,stage,time:t,now,hp:me.hp,bossHP:boss.hp,cannons:boss.can.map(c=>c.hp),me:{x:me.x,y:me.y},bossX:boss.x,eyeX:boss.x+eyeAnchor.dx,eyeY:eyeAnchor.y,bossOpen:!!boss.open,arm:boss.arm?{...boss.arm}:null,caption:caption?.line??'',ships:foes.length,shots:shots.length,bullets:bullets.length,passed,finished:finish});}};
}
