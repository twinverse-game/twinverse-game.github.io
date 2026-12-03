import {loadEngine} from './engine.mjs';
import {createApartment} from './apartment.mjs';
import {createNeighborhood} from './neighborhood.mjs';
import {createDrive} from './driving.mjs';

const $=id=>document.getElementById(id);
const canvas=$('view'),game=$('game'),fade=$('fade'),lids=$('lids');
const map=$('map'),mapCtx=map.getContext('2d');
const btn=$('startButton'),hud=$('hud'),controls=$('controls'),keys=$('keys'),act=$('action');
const hint=$('hint'),caption=$('caption'),chapter=$('chapter'),mini=$('mini');
const minimal=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dirMap={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
let B,engine,scene,camera,room,town,driver,insideAvatar,icon,shadow,carMarker;
let phase='title',phaseClock=0,last=0,paused=false,muted=false,serial=0,modeTarget=null,briefUntil=0,captionUntil=0,cafeVisited=false,crossing=false,wakeSaid=false;
let pos={x:0,z:0},heading={x:0,z:1},modeInfo='',closeKind='';
const down=new Set(), pointers=new Map();
const aim={eye:null,target:null,fov:.75,ortho:false,width:14,snap:false};
let camSwitch=false, oldMode=null;
const wakeDuration=minimal?3.9:6.25;
const riseTime=minimal?3.05:5.21;

function setPhase(next){
 phase=next;phaseClock=0;modeTarget=null;briefUntil=0;clearInput();document.body.dataset.introState=next;
 $('start').hidden=next!=='title';$('finish').hidden=next!=='complete';
 hud.hidden=next==='title'||next==='wake'||next==='complete';
 const contextual=next==='room'||next==='street'||next==='drive';
 controls.hidden=!contextual;mini.hidden=next!=='street'&&next!=='drive';
 hint.hidden=true;caption.hidden=true;captionUntil=0;
 chapter.textContent=next==='room'||next==='inspect'?'01 / CASA DI IGNAZIO':next==='street'?'02 / IL QUARTIERE':next==='drive'?'02 / VERSO IL LAVORO':'INTRO / BETA';
 keys.textContent=next==='drive'?'Su: accelera · Giù: frena / retro · E: esci':'Frecce / WASD · E o Spazio interagisce';
}
function say(text,seconds=3.0){caption.textContent=text;caption.hidden=false;captionUntil=phaseClock+seconds;}
function prompt(text){hint.textContent=text;hint.hidden=!text;}
function flashHint(text){modeInfo=text;briefUntil=phaseClock+2.25;prompt(text)}
function clearInput(){down.clear();pointers.clear();document.querySelectorAll('.pad button').forEach(e=>e.classList.remove('down'))}
function axes(){
 const q=[...pointers.values()];
 const a=n=>down.has(n)||q.includes(n);
 return {x:+a('right')-+a('left'),y:+a('up')-+a('down')};
}
function wakeSound(){
 if(muted)return;
 sound.open();
 if(sound.c?.state==='suspended')sound.c.resume().catch(()=>{});
}
function startGame(){
 if(!room)return;serial++;paused=false;crossing=false;cafeVisited=false;wakeSaid=false;closeKind='';$('modal').hidden=true;$('pause').textContent='Pausa';
 wakeSound();room.root.setEnabled(true);town.root.setEnabled(false);room.setDoor?.(false);
 room.ceiling?.(true);insideAvatar.plane.setEnabled(false);icon.setEnabled(false);shadow.setEnabled(false);
 pos={...room.spawn};heading={x:.4,z:.92};driver=createDrive(town.ownCar,{maxForward:7.8}); carPose();
 fade.classList.remove('on');setPhase('wake');lids.classList.add('on');lids.style.setProperty('--aperture','0%');
 camSwitch=true;
}
function togglePause(){
 if(['title','complete','wake','inspect'].includes(phase)||crossing)return;
 paused=!paused;clearInput();$('pause').textContent=paused?'Riprendi':'Pausa';$('pause').setAttribute('aria-pressed',String(paused));
 if(paused){hint.textContent='In pausa · premi P per riprendere';hint.hidden=false;sound.run(false)}
 else wakeSound();
}
function toggleMute(){muted=!muted;$('sound').textContent=muted?'Audio: no':'Audio: sì';$('sound').setAttribute('aria-pressed',String(muted));if(!muted)wakeSound();else sound.run(false)}
const sound={
 c:null,g:null,o:null,
 open(){
  if(!this.c){try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.c=new C();
    this.o=this.c.createOscillator();this.g=this.c.createGain();const f=this.c.createBiquadFilter();f.type='lowpass';f.frequency.value=350;
    this.o.type='triangle';this.o.frequency.value=42;this.g.gain.value=0;this.o.connect(f);f.connect(this.g);this.g.connect(this.c.destination);this.o.start();
  }catch{}}
 },
 run(active,speed=0){
  if(!this.c||!this.g)return;const t=this.c.currentTime;
  this.o.frequency.setTargetAtTime(38+Math.abs(speed)*10,t,.21);
  this.g.gain.setTargetAtTime(active&&!muted?.031+Math.abs(speed)*.004:0,t,.11);
 }
};
function loadImage(url){return new Promise((ok,no)=>{const a=new Image();a.onload=()=>ok(a);a.onerror=no;a.src=new URL(url,location.href);})}
async function run(){
 const textures=Promise.all([loadImage('../demo-6/assets/ignazio-arcade-r1-idle.webp'),loadImage('../demo-6/assets/ignazio-arcade-r1-walk.webp'),loadImage('../demo-6/assets/ignazio-arcade-r1-action.webp')]);B=await loadEngine();
 engine=new B.Engine(canvas,true,{stencil:true,preserveDrawingBuffer:false,premultipliedAlpha:false});
 engine.setHardwareScalingLevel(devicePixelRatio>1.8?Math.max(1,devicePixelRatio/1.5):1);
 scene=new B.Scene(engine);scene.clearColor=new B.Color4(.14,.143,.135,1);scene.ambientColor=new B.Color3(.43,.42,.38);
 camera=new B.FreeCamera('Camera di regia',new B.Vector3(0,8,-9),scene);camera.minZ=.04;camera.maxZ=136;camera.fov=.72;camera.inputs.clear();
 const hemi=new B.HemisphericLight('Mattino',new B.Vector3(.2,.94,-.3),scene);hemi.intensity=.85;hemi.groundColor=new B.Color3(.47,.44,.41);
 const direct=new B.DirectionalLight('Luce di finestra',new B.Vector3(-.6,-1,.3),scene);direct.intensity=.49;direct.diffuse=new B.Color3(.93,.93,.91);
 room=createApartment(B,scene);town=createNeighborhood(B,scene);town.root.setEnabled(false);room.ceiling?.(false);
 const [idle,walk,action]=await textures;insideAvatar=createCharacter(idle,walk,action);insideAvatar.plane.setEnabled(false);shadow=createShadow();shadow.setEnabled(false);
 icon=createOverhead();icon.setEnabled(false);carMarker=createCarMarker();carMarker.setEnabled(false);
 driver=createDrive(town.ownCar,{maxForward:7.8});pos={...room.spawn};carPose();
 setTitleCamera();captureSafe();
 window.addEventListener('resize',()=>{engine.resize();cameraAim(1/60)});
 last=performance.now();engine.runRenderLoop(loop);
 btn.disabled=false;btn.textContent='Inizia';
}
function grabMat(name,img,width,height){
 const tex=new B.DynamicTexture(name,{width,height},scene,false,B.Texture.NEAREST_SAMPLINGMODE);tex.hasAlpha=true;
 if(img)tex.getContext().drawImage(img,0,0,width,height);
 const m=new B.StandardMaterial(name+'-mat',scene);m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=B.Color3.White();m.disableLighting=true;m.backFaceCulling=false;m.specularColor=B.Color3.Black();m.alphaCutOff=.42;m.transparencyMode=1;
 if(img)tex.update(true);
 return {tex,m};
}
function createCharacter(idle,walk,action){
 const {tex,m}=grabMat('Ignazio atlas',null,210,210),plane=B.MeshBuilder.CreatePlane('Ignazio', {width:1.04,height:1.62},scene);
 plane.material=m;plane.isPickable=false;
 let lastKey='';
 return {plane,draw(dt,moving,rise=-1){
  const posCam=camera.position,dx=posCam.x-pos.x,dz=posCam.z-pos.z;
  const along=dx*heading.x+dz*heading.z;const right=-dz*heading.x+dx*heading.z;
  const index=(Math.round(Math.atan2(right,-along)/(Math.PI/4))+8)%8;
  const frame=rise>=0?Math.min(3,Math.floor(rise/.16)):moving?Math.floor(phaseClock/.095)%6:index,key=[moving,index,frame,rise>=0].join(':');
  if(key!==lastKey){
   const ctx=tex.getContext();ctx.clearRect(0,0,210,210);ctx.imageSmoothingEnabled=false;
   if(rise>=0)ctx.drawImage(action,frame*350,8*350,350,350,0,0,210,210);
   else ctx.drawImage(moving?walk:idle,frame*215,moving?index*350:0,215,350,0,0,210,210);
   tex.update(true);lastKey=key;
  }
  plane.scaling.x=rise>=0?1.53:1;
  plane.position.set(pos.x,.81,pos.z);plane.rotation.y=Math.atan2(dx,dz)+Math.PI;
 }};
}
function createOverhead(){
 const canvas=document.createElement('canvas');canvas.width=32;canvas.height=32;const g=canvas.getContext('2d');
 g.fillStyle='#252421';g.fillRect(10,12,12,14);g.fillStyle='#403a32';g.fillRect(8,15,4,9);g.fillRect(21,15,4,9);
 g.fillStyle='#887764';g.fillRect(11,14,10,9);g.fillStyle='#514940';for(let i=12;i<21;i+=3)g.fillRect(i,14,1,10);
 g.fillStyle='#1f1f1e';g.fillRect(11,6,10,9);g.fillStyle='#45362c';g.fillRect(18,9,3,5);
 g.fillStyle='#9f8b70';g.fillRect(12,10,8,2);g.fillStyle='#151616';g.fillRect(10,24,5,4);g.fillRect(17,24,5,4);
 const {m}=grabMat('Ignazio top view',canvas,32,32);
 const q=B.MeshBuilder.CreatePlane('Ignazio dall’alto',{size:1.09},scene);q.rotation.x=Math.PI/2;q.material=m;q.isPickable=false;return q;
}
function createCarMarker(){
 const c=document.createElement('canvas');c.width=32;c.height=32;
 const g=c.getContext('2d');g.fillStyle='#252117';g.fillRect(6,5,20,20);
 g.fillStyle='#f0cb78';g.fillRect(7,6,18,18);g.fillStyle='#3c2c14';g.fillRect(14,9,4,10);g.fillRect(10,15,12,4);g.fillRect(12,19,8,2);g.fillRect(14,21,4,1);
 const {m}=grabMat('Auto marker',c,32,32); const q=B.MeshBuilder.CreatePlane('Segnale auto di Ignazio',{size:1.04},scene);q.rotation.x=Math.PI/2;q.material=m;q.isPickable=false;
 return q;
}
function createShadow(){
 const m=new B.StandardMaterial('Ombra Ignazio',scene);m.diffuseColor=B.Color3.Black();m.emissiveColor=new B.Color3(.08,.07,.07);m.disableLighting=true;m.alpha=.21;
 const q=B.MeshBuilder.CreateDisc('Ombra',{radius:.38,tessellation:16},scene);q.rotation.x=Math.PI/2;q.scaling.y=.71;q.material=m;return q;
}
function setTitleCamera(){
 aim.eye=new B.Vector3(...Object.values(room.anchors?.overview??{x:.15,y:7.05,z:-8.15}));
 aim.target=new B.Vector3(.05,.85,.85);aim.ortho=false;aim.fov=.69;camSwitch=true;cameraAim(0);
}
function freeze(dt){
 let [a,b]=[aim.eye,aim.target];if(!a||!b)return;
 const useOrtho=aim.ortho;
 const sw=camSwitch||oldMode!==useOrtho;
 const q=sw?1:1-Math.exp(-dt*(phase==='drive'?5.8:6.6));
 camera.position=B.Vector3.Lerp(camera.position,a,q);
 if(!camera._tvTarget)camera._tvTarget=b.clone();
 camera._tvTarget=B.Vector3.Lerp(camera._tvTarget,b,q);
 camera.setTarget(camera._tvTarget);
 camera.mode=useOrtho?1:0;camera.fov=lerp(camera.fov,aim.fov,q);
 if(useOrtho){
   const asp=Math.max(.65,canvas.clientWidth/Math.max(1,canvas.clientHeight));
   const width=aim.width/Math.min(1,asp/1.25);
   camera._tvWidth=sw?width:lerp(camera._tvWidth??width,width,q);
   camera.orthoLeft=-camera._tvWidth;camera.orthoRight=camera._tvWidth;
   camera.orthoTop=camera._tvWidth/asp;camera.orthoBottom=-camera._tvWidth/asp;
 }
 camSwitch=false;oldMode=useOrtho;
}
function cameraAim(dt){
 if(!room)return;
 if(phase==='title'){freeze(dt);return;}
 if(phase==='wake'&&phaseClock<riseTime){
  const t=phaseClock,v=room.anchors?.eye??{x:-3.24,y:.92,z:2.55};
  const u=minimal?ease((t-1.6)/1.8):ease((t-3.15)/2.48);
  const target=new B.Vector3(lerp(v.x+.11,room.letter.x,u),lerp(3.1,room.letter.y+.15,u),lerp(v.z+.25,room.letter.z,u));
  aim.eye=new B.Vector3(v.x+Math.sin(t*1.83)*.012,v.y+Math.cos(t*2.15)*.024+u*.44,v.z-.32*u);
  aim.target=target;aim.ortho=false;aim.fov=.72;
 }else if(phase==='room'||phase==='inspect'||phase==='wake'){
  if(phase==='wake'){
   const v=room.anchors?.overview??{x:.15,y:7.05,z:-8.15};
   aim.eye=new B.Vector3(v.x-1.6,v.y-.72,v.z+1.23);aim.target=new B.Vector3(-1.6,.68,.88);aim.fov=.71;
  }else if(phase==='inspect'){
   const v=room.letter,t=clamp(phaseClock,0,2.4),a=ease(t/1.7);
   aim.eye=new B.Vector3(v.x+lerp(1.46,-1.15,a),v.y+1.12,v.z-1.82);
   aim.target=new B.Vector3(v.x,v.y+.10,v.z);aim.fov=.58;
  }else{
   const v=room.anchors?.overview??{x:.15,y:7.05,z:-8.15};
   aim.eye=new B.Vector3(v.x+pos.x*.15,v.y,v.z+pos.z*.095);
   aim.target=new B.Vector3(pos.x*.26,.78,.70+pos.z*.20);aim.fov=.78;
  }
  aim.ortho=false;
 }else{
  const c=phase==='drive'?driver:pos;
  const ahead=phase==='drive'?clamp(driver.speed*.35,-.65,2.6):0;
  let cx=c.x+Math.sin(driver?.yaw??0)*ahead,cz=c.z+Math.cos(driver?.yaw??0)*ahead;
  if(phase==='arrival'||phase==='complete'){cx=town.destination.x;cz=town.destination.z}
  const look=phase==='arrival'?ease(phaseClock/.85):0;
  if(phase==='arrival'){
   aim.eye=new B.Vector3(cx+4.0,lerp(26,3.8,look),cz-8.8);aim.target=new B.Vector3(cx,.9,cz);aim.ortho=false;aim.fov=lerp(.83,.64,look);
  }else{
   aim.eye=new B.Vector3(cx,47,cz-.027);aim.target=new B.Vector3(cx,0,cz);aim.ortho=true;
   aim.width=phase==='drive'?13.30+Math.abs(driver.speed)*.29:12.55;
  }
 }
 freeze(dt);
}
function aperture(t){
 if(minimal)return t<.24?0:100;
 const f=[[0,0],[.35,0],[.86,15],[1.00,9],[1.16,0],[1.47,0],[1.78,54],[2.12,77],[2.29,0],[2.43,0],[2.57,61],[2.66,0],[2.79,0],[2.95,69],[3.18,100],[7,100]];
 for(let i=1;i<f.length;i++) if(t<=f[i][0])return lerp(f[i-1][1],f[i][1],ease((t-f[i-1][0])/(f[i][0]-f[i-1][0])));
 return 100;
}
function captureSafe(){
 if(window.__introQA)return;
 window.__introQA={
  get state(){return {phase,pos:{...pos},engine:B?.Engine?.Version,driving:phase==='drive',car:{x:driver?.x,z:driver?.z,yaw:driver?.yaw,speed:driver?.speed},target:modeTarget?.kind??null,chapter:chapter.textContent}},
  get config(){return {room:{spawn:room.spawn,door:room.door.x===undefined?null:{x:room.door.x,z:room.door.z},typewriter:{x:room.letter.x,z:room.letter.z},solids:room.solids,bounds:room.bounds},town:{spawn:town.spawn,ownCar:{x:town.ownCar.x,z:town.ownCar.z,yaw:town.ownCar.yaw},park:parkTarget(),solids:town.solids,bounds:town.bounds}}}
 };
}
function loop(){
 const now=performance.now(),dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
 if(!paused){
  phaseClock+=dt;
  if(captionUntil&&phaseClock>captionUntil){caption.hidden=true;captionUntil=0;}
  if(phase==='wake'){
   lids.style.setProperty('--aperture',aperture(phaseClock)+'%');
   game.classList.toggle('blurry',!minimal&&phaseClock>1.47&&phaseClock<2.77);
   if(!wakeSaid&&phaseClock>(minimal?1.7:3.29)){wakeSaid=true;say('Ignazio: «Oddio, che ore sono? Ho fatto tardi anche ieri sera.»',2.45)}
   if(phaseClock>=riseTime){if(!insideAvatar.plane.isEnabled()){room.ceiling?.(false);lids.classList.remove('on');insideAvatar.plane.setEnabled(true);shadow.setEnabled(true);camSwitch=true;}insideAvatar.draw(0,false,phaseClock-riseTime);shadow.position.set(pos.x,.019,pos.z);}
   if(phaseClock>wakeDuration){room.ceiling?.(false);lids.classList.remove('on');game.classList.remove('blurry');insideAvatar.plane.setEnabled(true);shadow.setEnabled(true);setPhase('room');say('La Lettera 22 è ancora sul tavolino. È ora di uscire.',3.1);}
  }
  if(phase==='room'||phase==='street')walkStep(dt);
  if(phase==='drive')driveStep(dt);
  if(['street','drive','arrival'].includes(phase))town.update?.(dt,phase==='drive'?driver:pos);
  if(phase==='arrival'&&phaseClock>=3.15){setPhase('complete');$('restart').focus()}
  if(phase==='room'||phase==='inspect')roomFrame();
  if(phase==='street')outsideFrame();
  carMarker?.setEnabled(phase==='street');if(phase==='street'&&carMarker)carMarker.position.set(driver.x,1.76+Math.sin(phaseClock*3.2)*.10,driver.z);
  if(phase==='street'||phase==='drive')miniFrame();
  cameraAim(dt);
 }
 sound.run(phase==='drive'&&!paused,driver?.speed??0);
 scene.render();
}
let walking=false;
function overlap(x,z,solid,r=.19){
 return x>solid.minX-r&&x<solid.maxX+r&&z>solid.minZ-r&&z<solid.maxZ+r;
}
function parkedBoxes(){
 return (town.parked??[]).map(o=>o.bounds??{minX:o.x-.76,maxX:o.x+.76,minZ:o.z-1.48,maxZ:o.z+1.48});
}
function ownBox(){
 const sn=Math.abs(Math.sin(driver.yaw)),cs=Math.abs(Math.cos(driver.yaw));
 const x=.74*cs+1.42*sn,z=.74*sn+1.42*cs;
 return {minX:driver.x-x,maxX:driver.x+x,minZ:driver.z-z,maxZ:driver.z+z};
}
function canStand(x,z,area){
 const b=area.bounds;if(x<b.minX+.16||x>b.maxX-.16||z<b.minZ+.16||z>b.maxZ-.16)return false;
 return ![...(area.solids??[]),...(area===town?[...parkedBoxes(), ownBox()]:[])].some(o=>overlap(x,z,o,.15));
}
function walkStep(dt){
 walking=false;if(crossing)return;
 const a=axes(),v=Math.hypot(a.x,a.y);
 if(v){
  const speed=phase==='room'?3.45:5.25,area=phase==='room'?room:town;
  const mx=a.x/v,mz=a.y/v;
  const x=pos.x+mx*speed*dt,z=pos.z+mz*speed*dt;
  const before={...pos};
  if(canStand(x,pos.z,area))pos.x=x;
  if(canStand(pos.x,z,area))pos.z=z;
  walking=distance(pos,before)>.001;
  if(walking)heading={x:mx,z:mz};
 }
 if(phase==='room'){
  if(distance(pos,room.door)<1.50){modeTarget={kind:'leave'};setContext('Esci','A / E · Apri la porta')}
  else if(distance(pos,room.letter)<1.38){modeTarget={kind:'typewriter'};setContext('Osserva','A / E · Osserva la Lettera 22')}
  else{modeTarget=null;setContext('Interagisci','Raggiungi la porta. Puoi fermarti al tavolino.')}
 }else if(distance(pos,driver)<2.38){modeTarget={kind:'enter'};setContext('Sali','A / E · Sali sulla tua auto')}
 else{
  const nearby=(town.parked??[]).filter(o=>distance(pos,o)<2.05).sort((a,b)=>distance(pos,a)-distance(pos,b))[0];
  modeTarget=nearby?{kind:'parked',nearby}:null;
  setContext(nearby?'Osserva':'Interagisci',nearby?'A / E · Osserva l’auto':'Dov’è la mia auto? Cerca il segnale ambra.');
 }
}
function roomFrame(){
 insideAvatar.plane.setEnabled(true);insideAvatar.draw(0,walking&&phase==='room');
 shadow.position.set(pos.x,.019,pos.z);
}
function outsideFrame(){
 icon.setEnabled(true);icon.position.set(pos.x,.24+(walking?Math.sin(phaseClock*18)*.011:0),pos.z);
 icon.rotation.y=Math.atan2(heading.x,heading.z);
}
function carPose(){town.ownCar.mesh.position.x=driver.x;town.ownCar.mesh.position.z=driver.z;town.ownCar.mesh.rotation.y=driver.yaw}
function canCar(x,z,yaw,car){
 const b=town.bounds;if(x<b.minX+.75||x>b.maxX-.75||z<b.minZ+.75||z>b.maxZ-.75)return false;
 const s=Math.sin(yaw),c=Math.cos(yaw);
 const tests=[[0,0],[-.65,-1.30],[.65,-1.30],[-.65,1.30],[.65,1.30],[-.64,0],[.64,0]];
 const boxes=[...(town.solids??[]),...parkedBoxes()];
 const traffic=typeof town.trafficNow==='function'?town.trafficNow():[];
 for(const a of traffic)if(a&&Number.isFinite(a.x)&&Number.isFinite(a.z))boxes.push({minX:a.x-.62,maxX:a.x+.62,minZ:a.z-1.05,maxZ:a.z+1.05});
 for(const [a,b] of tests){
  const xx=x+c*a+s*b,zz=z-s*a+c*b;
  if(boxes.some(o=>overlap(xx,zz,o,.08)))return false;
 }
 return true;
}
function parkTarget(){
 if(town.destination.park)return town.destination.park;
 return {x:town.destination.x,z:town.destination.z-3.05};
}
function driveStep(dt){
 if(crossing)return;
 driver.step(dt,axes(),canCar);carPose();
 const left=distance(driver,parkTarget());
 if(left<4.2&&Math.abs(driver.speed)<1.8){
  cafeVisited=true;modeTarget={kind:'arrive'};setContext('Parcheggia','A / E · Parcheggia ed entra al caffè');
 }else if(left<4.5){
  cafeVisited=true;modeTarget=null;setContext('Rallenta','Rallenta e parcheggia davanti al caffè');
 }else if(Math.abs(driver.speed)<1.2){
  modeTarget={kind:'exit-car'};setContext('Scendi','Dirigiti al caffè seguendo l’indicazione sulla mappa.');
 }else{
  modeTarget=null;setContext('Scendi',driver.collided?'Attento al marciapiede e alle auto ferme.':'Dirigiti al caffè seguendo l’indicazione sulla mappa.');
 }
}
function setContext(label,t){
 act.querySelector('span').textContent=label;
 if(briefUntil>phaseClock){prompt(modeInfo);return}
 prompt(t);
}
function miniFrame(){
 const g=mapCtx,w=map.width,h=map.height,bb=town.bounds;
 const cx=x=>(x-bb.minX)/(bb.maxX-bb.minX)*(w-10)+5,cz=z=>h-5-(z-bb.minZ)/(bb.maxZ-bb.minZ)*(h-10);
 g.fillStyle='#211f1a';g.fillRect(0,0,w,h);g.fillStyle='#565243';
 for(const s of (town.solids??[])){
  g.fillRect(cx(s.minX),cz(s.maxZ),Math.max(1,cx(s.maxX)-cx(s.minX)),Math.max(1,cz(s.minZ)-cz(s.maxZ)));
 }
 const q=phase==='drive'?driver:pos,t=phase==='drive'?parkTarget():phase==='street'&&cafeVisited?town.destination:driver;
 g.strokeStyle='#c4aa6d';g.lineWidth=1.2;g.setLineDash([3.2,2.2]);
 g.beginPath();g.moveTo(cx(q.x),cz(q.z));
 const direct=Math.abs(q.z-t.z)<11;
 if(!direct){
  g.lineTo(cx(q.x),cz(0));g.lineTo(cx(t.x),cz(0));
 }
 g.lineTo(cx(t.x),cz(t.z));g.stroke();g.setLineDash([]);
 for(const [o,c,r] of [[t,'#d7b972',4.2],[q,'#f1e8cc',2.7]]){
  g.fillStyle=c;g.beginPath();g.arc(cx(o.x),cz(o.z),r,0,6.284);g.fill();
 }
 $('distance').textContent=(phase==='drive'?'Caffè':cafeVisited?'Caffè':'Auto')+' · '+Math.max(0,Math.round(distance(q,t)))+' m';
}
function showModal(title,text,kind){
 closeKind=kind;$('modalTag').textContent=kind==='typewriter'?'CASA / DETTAGLIO':'QUARTIERE / DETTAGLIO';
 $('modalTitle').textContent=title;$('modalText').textContent=text;$('modal').hidden=false;$('modalClose').focus();clearInput();
}
function dismiss(){
 if($('modal').hidden)return;
 $('modal').hidden=true;const back=closeKind;closeKind='';
 if(back==='typewriter'){setPhase('room');insideAvatar.plane.setEnabled(true);}
 clearInput();
}
async function leaveRoom(){
 if(crossing)return;crossing=true;clearInput();const token=++serial;
 if(minimal){room.setDoor?.(true);await wait(140)}else{for(let k=1;k<=8;k++){if(token!==serial)return;room.setDoor?.(ease(k/8));await wait(43)}}if(token!==serial)return;
 fade.classList.add('on');await wait(minimal?60:320);if(token!==serial)return;
 room.root.setEnabled(false);insideAvatar.plane.setEnabled(false);shadow.setEnabled(false);town.root.setEnabled(true);
 pos={...town.spawn};heading={x:1,z:0};setPhase('street');camSwitch=true;cameraAim(.1);crossing=false;
 setTimeout(()=>{if(token===serial)fade.classList.remove('on')},minimal?60:140);
 say('Ignazio: «Dov’è che ho parcheggiato?»',2.9);
}
function enterCar(){
 icon.setEnabled(false);setPhase('drive');wakeSound();say('Caffè prima di entrare al lavoro.',2.5);
}
function exitCar(nearEnd=false){
 const u=Math.sin(driver.yaw),v=Math.cos(driver.yaw),test=1.34;
 const spots=[{x:driver.x+v*test,z:driver.z-u*test},{x:driver.x-v*test,z:driver.z+u*test},{x:driver.x-u*1.85,z:driver.z-v*1.85}];
 const point=spots.find(z=>canStand(z.x,z.z,town));if(!point){flashHint('Serve spazio accanto alla portiera.');return}
 driver.stop?.();pos=point;heading={x:0,z:1};icon.setEnabled(true);outsideFrame();
 if(nearEnd){setPhase('arrival');say('«Ah, eccomi. Non sono neanche tanto in ritardo.»',2.75);}
 else setPhase('street');
}
function action(){
 if(!room)return;
 wakeSound();
 if(!$('modal').hidden){dismiss();return}
 if(phase==='title'){startGame();return}
 if(phase==='complete'){startGame();return}
 if(paused||crossing)return;
 const kind=modeTarget?.kind;
 if(kind==='leave')leaveRoom();
 else if(kind==='typewriter'){
  setPhase('inspect');showModal('Olivetti Lettera 22','Il foglio è ancora nel rullo, scritto solo a metà. La lampada è rimasta accesa tutta la notte.','typewriter');
 }else if(kind==='enter')enterCar();
 else if(kind==='parked'){
  const o=modeTarget.nearby;
  showModal(o.label??'Auto parcheggiata',o.inspect??'Non è la mia.',kind);
 }else if(kind==='arrive')exitCar(true);
 else if(kind==='exit-car')exitCar();
}
for(const button of document.querySelectorAll('.pad button')){
 button.addEventListener('pointerdown',e=>{e.preventDefault();wakeSound();pointers.set(e.pointerId,button.dataset.dir);button.classList.add('down');try{button.setPointerCapture(e.pointerId)}catch{}});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,e=>{if(pointers.get(e.pointerId)===button.dataset.dir)pointers.delete(e.pointerId);if(![...pointers.values()].includes(button.dataset.dir))button.classList.remove('down')});
}
act.addEventListener('click',action);btn.addEventListener('click',startGame);$('restart').addEventListener('click',startGame);
$('modalClose').addEventListener('click',dismiss);$('sound').addEventListener('click',toggleMute);$('pause').addEventListener('click',togglePause);
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 const k=e.code;if(dirMap[k]){e.preventDefault();if(!paused)down.add(dirMap[k]);}
 else if(!e.repeat&&['KeyE','Enter','Space'].includes(k)){e.preventDefault();action()}
 else if(!e.repeat&&k==='KeyM'){e.preventDefault();toggleMute()}
 else if(!e.repeat&&['Escape','KeyP'].includes(k)){e.preventDefault();if(!$('modal').hidden)dismiss();else togglePause()}
});
window.addEventListener('keyup',e=>{if(dirMap[e.code])down.delete(dirMap[e.code])});
window.addEventListener('blur',()=>{clearInput();sound.run(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();sound.run(false);}});
run().catch(e=>{console.error(e);btn.textContent='Ricarica la beta';btn.disabled=false;btn.addEventListener('click',()=>location.reload(),{once:true});document.querySelector('.pitch').textContent='Non sono riuscita a caricare la scena. Riprova.'});
