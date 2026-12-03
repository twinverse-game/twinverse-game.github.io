import {loadEngine} from './engine.mjs';
import {createApartment} from './apartment.mjs';
import {createNeighborhood} from './neighborhood.mjs?v=r2';
import {createDriveFleet} from './driving.mjs?v=r2';
import {createArrival} from './arrival.mjs?v=r2';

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
let B,engine,scene,camera,room,town,arrival,driver,fleet,activeCar,insideAvatar,icon,shadow;
const stick=$('joystick'),brake=$('actionB'),brakes=new Set(),spots=new Map();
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
 const contextual=['room','inspect','street','drive','arrival'].includes(next);
 requestAnimationFrame(()=>engine?.resize());
 $('console-phase').textContent=next==='drive'?'GUIDA':next==='arrival'?'CAFFÈ AURORA':'ESPLORAZIONE';
 $('b-label').textContent=next==='drive'?'Frena':next==='inspect'?'Chiudi':'Pausa';
 $('b-key').textContent=next==='drive'?'MAIUSC':'P / ESC';
 brake.setAttribute('aria-label','Tasto B: '+$('b-label').textContent.toLowerCase());
 controls.hidden=!contextual;mini.hidden=next!=='street'&&next!=='drive';
 hint.hidden=true;caption.hidden=true;captionUntil=0;
 chapter.textContent=next==='room'||next==='inspect'?'01 / CASA DI IGNAZIO':next==='street'?'02 / IL QUARTIERE':next==='drive'?'02 / VERSO IL LAVORO':next==='arrival'?'03 / CAFFÈ AURORA':'INTRO / BETA';
 keys.textContent=next==='drive'?'Su: accelera · Giù: frena / retro · E: esci':'Frecce / WASD · E o Spazio interagisce';
}
function say(text,seconds=3.0){caption.textContent=text;caption.hidden=false;captionUntil=phaseClock+seconds;}
function prompt(text){hint.textContent=text;hint.hidden=!text;}
function flashHint(text){modeInfo=text;briefUntil=phaseClock+2.25;prompt(text)}
function resetStick(){stick.style.setProperty('--jx','0px');stick.style.setProperty('--jy','0px')}
function clearInput(){down.clear();pointers.clear();brakes.clear();brake.classList.remove('held');resetStick();document.querySelectorAll('.pad button').forEach(e=>e.classList.remove('down'))}
function axes(){
 const q=[...pointers.values()];
 const a=n=>down.has(n)||q.some(p=>p.dir?.split('-').includes(n));
 const joy=q.find(p=>p.stick);
 return {x:clamp(+a('right')-+a('left')+(joy?.x??0),-1,1),y:clamp(+a('up')-+a('down')+(joy?.y??0),-1,1)};
}
function wakeSound(){
 if(muted)return;
 sound.open();
 if(sound.c?.state==='suspended')sound.c.resume().catch(()=>{});
}
function startGame(){
 if(!room)return;serial++;paused=false;crossing=false;cafeVisited=false;wakeSaid=false;closeKind='';$('modal').hidden=true;$('pause').textContent='Pausa';
 wakeSound();room.root.setEnabled(true);town.root.setEnabled(false);arrival.root.setEnabled(false);room.setDoor?.(false);
 room.ceiling?.(true);insideAvatar.plane.setEnabled(false);icon.setEnabled(false);shadow.setEnabled(false);
 pos={...room.spawn};heading={x:.4,z:.92};resetFleet();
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
 room=createApartment(B,scene);town=createNeighborhood(B,scene);arrival=createArrival(B,scene);arrival.root.setEnabled(false);town.root.setEnabled(false);room.ceiling?.(false);
 const [idle,walk,action]=await textures;insideAvatar=createCharacter(idle,walk,action);insideAvatar.plane.setEnabled(false);shadow=createShadow();shadow.setEnabled(false);
 icon=createOverhead();icon.setEnabled(false);
 resetFleet();pos={...room.spawn};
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
   const width=aim.width/(phase==='arrival'||phase==='complete'?1:Math.min(1,asp/1.25));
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
   const tall=canvas.clientWidth<canvas.clientHeight;
   aim.eye=new B.Vector3(v.x+pos.x*(tall?.84:.15),v.y,v.z+pos.z*.095);
   aim.target=new B.Vector3(pos.x*(tall?.92:.26),.78,.70+pos.z*.20);aim.fov=.78;
  }
  aim.ortho=false;
 }else if(phase==='arrival'||phase==='complete'){
  const c=arrival.camera, portrait=canvas.clientWidth<canvas.clientHeight,follow=portrait?pos.x*.83:clamp(pos.x*.26,-2.05,2.05);
  aim.eye=new B.Vector3(c.eye.x+follow,c.eye.y,c.eye.z);
  aim.target=new B.Vector3(c.target.x+follow,c.target.y,c.target.z);
  aim.ortho=true;
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  aim.width=aspect<.9?5.0:Math.max(c.width*.5,aspect*2.35);
 }else{
  const c=phase==='drive'?driver:pos;
  const ahead=phase==='drive'?clamp(driver.speed*.35,-.65,2.6):0;
  let cx=c.x+Math.sin(driver?.yaw??0)*ahead,cz=c.z+Math.cos(driver?.yaw??0)*ahead;
  // GTA2-style roof parallax from a vertical view. Never tilt/orbit this camera.
  const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),h=32;
  const halfWidth=(aspect<1?10.4:12.65)+(phase==='drive'?Math.abs(driver.speed)*.28:0);
  aim.eye=new B.Vector3(cx,h,cz-.017);aim.target=new B.Vector3(cx,0,cz);aim.ortho=false;
  aim.fov=2*Math.atan(halfWidth/(h*Math.max(.48,aspect)));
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
  get state(){return {phase,pos:{...pos},engine:B?.Engine?.Version,driving:phase==='drive',car:{x:driver?.x,z:driver?.z,yaw:driver?.yaw,speed:driver?.speed},target:modeTarget?.kind??null,chapter:chapter.textContent,axes:axes(),camera:{x:camera.position.x,y:camera.position.y,z:camera.position.z,mode:camera.mode},damageStage:driver?.damageStage}},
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
  if(['street','drive'].includes(phase))town.update?.(dt,phase==='drive'?driver:pos);
  if(phase==='arrival')arrivalStep(dt);
  if(phase==='room'||phase==='inspect')roomFrame();
  if(phase==='street')outsideFrame();
  if(phase==='street'||phase==='drive')miniFrame();
  cameraAim(dt);
 }
 sound.run(phase==='drive'&&!paused&&!driver?.immobilized,driver?.speed??0);
 scene.render();updateSpots();
}
let walking=false;
function overlap(x,z,solid,r=.19){
 return x>solid.minX-r&&x<solid.maxX+r&&z>solid.minZ-r&&z<solid.maxZ+r;
}
function carBox(d){
 const sn=Math.abs(Math.sin(d.yaw)),cs=Math.abs(Math.cos(d.yaw));
 const x=.74*cs+1.40*sn,z=.74*sn+1.40*cs;
 return {minX:d.x-x,maxX:d.x+x,minZ:d.z-z,maxZ:d.z+z};
}
function resetFleet(){
 town.ownCar.owned=true;
 for(const entry of town.parked??[])entry.usable=entry.name!=='Ambulanza';
 for(const entry of town.traffic??[])entry.traffic=true;
 fleet=createDriveFleet([town.ownCar,...(town.parked??[]),...(town.traffic??[])],{maxForward:7.8});
 activeCar=town.ownCar;driver=fleet.get(activeCar);carPose();
}
function parkedBoxes(){
 return fleet.entries.filter(e=>!e.traffic).map(e=>carBox(fleet.get(e)));
}
function canStand(x,z,area){
 const b=area.bounds;if(x<b.minX+.16||x>b.maxX-.16||z<b.minZ+.16||z>b.maxZ-.16)return false;
 return ![...(area.solids??[]),...(area===town?[...parkedBoxes()]:[])].some(o=>overlap(x,z,o,.15));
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
 }else if(cafeVisited&&distance(pos,town.destination)<2.65){modeTarget={kind:'on-foot-arrive'};setContext('Caffè','A / E · Raggiungi il Caffè Aurora')}
 else if(fleet.nearest(pos,{reach:2.38})){
  const next=fleet.nearest(pos,{reach:2.38});modeTarget={kind:'enter',entry:next.entry};setContext('Sali',next.entry.owned?'A / E · Sali sulla tua auto':'A / E · Sali su quest’auto');
 }
 else{
  const nearby=fleet.entries.filter(e=>!e.traffic&&distance(pos,fleet.get(e))<2.1).sort((a,b)=>distance(pos,fleet.get(a))-distance(pos,fleet.get(b)))[0];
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
function carPose(){
 for(const entry of fleet.entries){
  const d=fleet.get(entry);
  if(!entry.traffic){entry.mesh.position.x=d.x;entry.mesh.position.z=d.z;entry.mesh.rotation.y=d.yaw;}
  entry.setDamage?.([0,.36,.72,1][d.damageStage]??0);
  entry.immobilized=d.immobilized;
 }
}
function canCar(x,z,yaw,car){
 const b=town.bounds;if(x<b.minX+.75||x>b.maxX-.75||z<b.minZ+.75||z>b.maxZ-.75)return {kind:'wall',id:'fine-strada'};
 const s=Math.sin(yaw),c=Math.cos(yaw);
 const tests=[[0,0],[-.65,-1.30],[.65,-1.30],[-.65,1.30],[.65,1.30],[-.64,0],[.64,0]];
 const boxes=[...(town.solids??[]).map((box,i)=>({box,kind:box.kind??'wall',id:box.id??'solido-'+i})),
 ...(town.props??[]).map((box,i)=>({box,kind:'object',id:box.id??'oggetto-'+i}))];
 for(const entry of fleet.entries)if(entry!==activeCar){
  const vehicle=fleet.get(entry);
  boxes.push({box:carBox(entry.traffic?entry:vehicle),kind:'car',id:entry.mesh.name,vehicle});
 }
 for(const hit of boxes)for(const [a,b] of tests){
  const xx=x+c*a+s*b,zz=z-s*a+c*b;
  if(overlap(xx,zz,hit.box,.08))return hit;
 }
 return true;
}
function parkTarget(){
 if(town.destination.park)return town.destination.park;
 return {x:town.destination.x,z:town.destination.z-3.05};
}
function driveStep(dt){
 if(crossing)return;
 const input=axes();if(brakes.size){input.y=Math.abs(driver.speed)>.35?-Math.sign(driver.speed):0;}
 driver.step(dt,input,canCar);if(brakes.size&&Math.abs(driver.speed)<.35)driver.stop();carPose();
 const left=distance(driver,parkTarget());
 if(driver.immobilized){modeTarget={kind:left<4.2?'arrive':'exit-car'};setContext('Scendi','Motore fermo · A / E per scendere.');
 }else if(left<4.2&&Math.abs(driver.speed)<1.8){
  cafeVisited=true;modeTarget={kind:'arrive'};setContext('Scendi','A / E · Parcheggia e scendi davanti al caffè');
 }else if(left<4.5){
  cafeVisited=true;modeTarget=null;setContext('Rallenta','Rallenta e parcheggia davanti al caffè');
 }else if(Math.abs(driver.speed)<1.2){
  modeTarget={kind:'exit-car'};setContext('Scendi','Dirigiti al caffè seguendo l’indicazione sulla mappa.');
 }else{
  modeTarget=null;setContext('Scendi',driver.collided?'Attento al marciapiede e alle auto ferme.':'Dirigiti al caffè seguendo l’indicazione sulla mappa.');
 }
}
function setContext(label,t){
 $('a-label').textContent=label;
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
 const q=phase==='drive'?driver:pos,t=phase==='drive'?parkTarget():phase==='street'&&cafeVisited?town.destination:fleet.get(town.ownCar);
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
function enterCar(entry){
 activeCar=entry;driver=fleet.get(entry);cafeVisited=true;icon.setEnabled(false);setPhase('drive');wakeSound();say('Caffè prima di entrare al lavoro.',2.5);
}
function exitCar(nearEnd=false){
 const u=Math.sin(driver.yaw),v=Math.cos(driver.yaw),test=1.34;
 const spots=[{x:driver.x+v*test,z:driver.z-u*test},{x:driver.x-v*test,z:driver.z+u*test},{x:driver.x-u*1.85,z:driver.z-v*1.85}];
 const point=spots.find(z=>canStand(z.x,z.z,town));if(!point){flashHint('Serve spazio accanto alla portiera.');return}
 driver.stop?.();pos=point;heading={x:0,z:1};icon.setEnabled(true);outsideFrame();
 if(nearEnd)enterArrival();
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
 }else if(kind==='enter')enterCar(modeTarget.entry);
 else if(kind==='on-foot-arrive')enterArrival();
 else if(kind==='cafe-door'){setPhase('complete');$('restart').focus();}
 else if(kind==='parked'){
  const o=modeTarget.nearby;
  showModal(o.label??'Auto parcheggiata',o.inspect??'Non è la mia.',kind);
 }else if(kind==='arrive')exitCar(true);
 else if(kind==='exit-car')exitCar();
}
function enterArrival(){
 town.root.setEnabled(false);icon.setEnabled(false);arrival.root.setEnabled(true);
 arrival.setDamage?.(driver.damageStage);arrival.setCarDoor?.(.65);pos={...arrival.spawn};heading={x:1,z:0};walking=false;setPhase('arrival');camSwitch=true;cameraAim(.1);
 say('Ignazio: «Chissà quanta gente ci sarà. Mi voglio fare un caffè.»',3.3);
}
function arrivalStep(dt){
 if(phaseClock<.6||phaseClock-dt<.6)arrival.setCarDoor?.(.65*(1-ease(phaseClock/.6)));
 const a=axes(),x=clamp(pos.x+a.x*dt*3.3,arrival.bounds.minX,arrival.bounds.maxX);
 walking=Math.abs(x-pos.x)>.0001;pos.x=x;
 if(walking)heading={x:Math.sign(a.x),z:0};
 insideAvatar.plane.setEnabled(true);insideAvatar.draw(0,walking);shadow.setEnabled(true);shadow.position.set(pos.x,.016,pos.z);
 const canEnter=Math.abs(pos.x-arrival.door.x)<.95;
 modeTarget=canEnter?{kind:'cafe-door'}:null;
 setContext(canEnter?'Entra':'Interagisci',canEnter?'A / E · Entra al Caffè Aurora':'Raggiungi l’ingresso del Caffè Aurora.');
}
function updateSpots(){
 const all=[];
 if(!crossing&&!paused&&$('modal').hidden){
  if(phase==='room'){
   all.push(['typewriter','Lettera 22',room.letter.x,(room.letter.y??.76)+.42,room.letter.z]);
   all.push(['leave','Porta',room.door.x,1.47,room.door.z]);
  }else if(phase==='street'){
   const own=fleet.get(town.ownCar);
   all.push(['enter','Auto di Ignazio',own.x,.6,own.z,town.ownCar]);
   for(const parked of town.parked??[]){const d=fleet.get(parked);if(distance(pos,d)<7)all.push(['enter',parked.name??'Auto',d.x,.5,d.z,parked]);}
   if(cafeVisited)all.push(['on-foot-arrive','Caffè Aurora',town.destination.x,.55,town.destination.z]);
  }else if(phase==='drive'){const d=parkTarget();all.push(['arrive','Parcheggio · Caffè Aurora',d.x,.28,d.z]);}
  else if(phase==='arrival')all.push(['cafe-door','Ingresso',arrival.door.x,1.93,arrival.door.z]);
 }
 for(const e of spots.values())e.hidden=true;
 for(const [kind,label,x,y,z,entry] of all){
  if(phase==='street'&&entry&&entry!==town.ownCar&&distance(pos,fleet.get(entry))>3.9)continue;
  const v=B.Vector3.TransformCoordinates(new B.Vector3(x,y,z),scene.getTransformMatrix());
  if(location.search.includes('marksdebug')&&phase!=='room')console.log('SPOT',phase,label,v.x,v.y,v.z);
  if(!Number.isFinite(v.x)||v.z< -1.001||v.z>1.001||Math.abs(v.x)>.94||Math.abs(v.y)>.93)continue;
  let e=spots.get(label);
  if(!e){e=document.createElement('span');e.className='hotspot';e.innerHTML='<b>A</b><span></span>';e.lastChild.textContent=label;$('spots').append(e);spots.set(label,e);}
  const live=modeTarget?.kind===kind&&(!entry||modeTarget.entry===entry);
  e.style.left=((v.x+1)*50)+'%';e.style.top=((1-v.y)*50)+'%';
  e.firstChild.hidden=!live;e.classList.toggle('live',live);e.hidden=false;
 }
}
function releasePointer(e){
 const p=pointers.get(e.pointerId);
 if(p?.button)p.button.classList.remove('down');
 if(p?.stick)resetStick();
 pointers.delete(e.pointerId);brakes.delete(e.pointerId);
 if(!brakes.size)brake.classList.remove('held');
}
function trackStick(e){
 const p=pointers.get(e.pointerId);if(!p?.stick)return;
 const r=stick.getBoundingClientRect(),rx=e.clientX-r.left-r.width/2,ry=e.clientY-r.top-r.height/2;
 const d=Math.hypot(rx,ry),cap=r.width*.265,scale=d?Math.min(1,cap/d):0;
 stick.style.setProperty('--jx',rx*scale+'px');stick.style.setProperty('--jy',ry*scale+'px');
 p.x=d>6?rx/d:0;p.y=d>6?-ry/d:0;
}
stick.addEventListener('pointerdown',e=>{if(paused||pointers.has(e.pointerId))return;e.preventDefault();wakeSound();pointers.set(e.pointerId,{stick:true,x:0,y:0});try{stick.setPointerCapture(e.pointerId)}catch{}trackStick(e)});
stick.addEventListener('lostpointercapture',releasePointer);
for(const button of document.querySelectorAll('.pad button')){
 button.addEventListener('pointerdown',e=>{if(paused||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();wakeSound();pointers.set(e.pointerId,{dir:button.dataset.dir,button});button.classList.add('down');try{button.setPointerCapture(e.pointerId)}catch{}});
 button.addEventListener('lostpointercapture',releasePointer);
}
window.addEventListener('pointermove',e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 if(e.pointerType==='mouse'&&e.buttons===0){releasePointer(e);return}
 if(p.stick){trackStick(e);return}
 const r=p.button?.getBoundingClientRect();
 if(r&&(e.clientX<r.left-7||e.clientX>r.right+7||e.clientY<r.top-7||e.clientY>r.bottom+7))releasePointer(e);
},{capture:true});
for(const k of ['pointerup','pointercancel'])window.addEventListener(k,releasePointer,{capture:true});
$('controls').addEventListener('contextmenu',e=>e.preventDefault());
brake.addEventListener('pointerdown',e=>{if(phase!=='drive'||paused)return;e.preventDefault();brakes.add(e.pointerId);brake.classList.add('held');try{brake.setPointerCapture(e.pointerId)}catch{}});
brake.addEventListener('lostpointercapture',releasePointer);
brake.addEventListener('click',()=>{if(!$('modal').hidden)dismiss();else if(phase!=='drive')togglePause()});
act.addEventListener('click',action);btn.addEventListener('click',startGame);$('restart').addEventListener('click',startGame);
$('modalClose').addEventListener('click',dismiss);$('sound').addEventListener('click',toggleMute);$('pause').addEventListener('click',togglePause);
window.addEventListener('keydown',e=>{
 if((e.ctrlKey&&!e.code.startsWith('Control'))||e.metaKey||e.altKey)return;
 const k=e.code;if(phase==='drive'&&['ShiftLeft','ShiftRight'].includes(k)){e.preventDefault();brakes.add(k);brake.classList.add('held');}
 else if(dirMap[k]){e.preventDefault();if(!paused)down.add(dirMap[k]);}
 else if(!e.repeat&&['KeyE','Enter','Space','ControlRight','ControlLeft'].includes(k)){e.preventDefault();action()}
 else if(!e.repeat&&k==='KeyM'){e.preventDefault();toggleMute()}
 else if(!e.repeat&&['Escape','KeyP'].includes(k)){e.preventDefault();if(!$('modal').hidden)dismiss();else togglePause()}
});
window.addEventListener('keyup',e=>{if(dirMap[e.code])down.delete(dirMap[e.code]);brakes.delete(e.code);if(!brakes.size)brake.classList.remove('held')});
window.addEventListener('blur',()=>{clearInput();sound.run(false)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInput();sound.run(false);}});
run().catch(e=>{console.error(e);btn.textContent='Ricarica la beta';btn.disabled=false;btn.addEventListener('click',()=>location.reload(),{once:true});document.querySelector('.pitch').textContent='Non sono riuscita a caricare la scena. Riprova.'});
