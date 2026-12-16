/** Original non-graphic pixel sprites for an overhead roadside response. */
const T=80,H=T/2;
const fill=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const shape=(g,p,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...p[0]);for(const q of p.slice(1))g.lineTo(...q);g.closePath();g.fill()};
const line=(g,p,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();g.moveTo(...p[0]);for(const q of p.slice(1))g.lineTo(...q);g.stroke();};
const border=(g,p,c,w=1.6)=>{shape(g,p,c);line(g,[...p,p[0]],'#262526',w)};
const headingIndex=h=>h&&Math.hypot(h.x,h.z)>.001?(Math.round(Math.atan2(h.x,h.z)*4/Math.PI)+8)%8:null;
function boot(g,x,y,side,hi){
 border(g,[[x-3.1,y+1.9],[x-3.6,y-3.5],[x-2.0,y-6.2],[x+2.1,y-6.2],[x+3.45,y-3.5],[x+3.15,y+1.6]],'#353637',1.45);
 line(g,[[x-2.20,y-4.1],[x+2.1,y-4.1]],hi??'#666669',1.07);
 line(g,[[x-side*2.15,y+.9],[x-side*2.65,y-3.0]],'#57564e',.70);
}
const uniforms=[
 {main:'#a97949',light:'#ba9367',low:'#765644',stripe:'#c8c0a3',trouser:'#4b5255',skin:'#bd997d',hair:'#554b42',hairHi:'#85715e'},
 {main:'#9a8262',light:'#bd9c72',low:'#685547',stripe:'#cfc3a2',trouser:'#48525b',skin:'#a9816c',hair:'#655b4e',hairHi:'#91806b'},
];
function paintResponder(g,n,frame,carrying){
 const palette=uniforms[n%2],s=frame?Math.sin((frame-.19)*Math.PI*2/8):0;
 const {main,light,low,stripe,trouser,skin,hair,hairHi}=palette;
 // Rear step first; equipment trousers stay muted charcoal-blue.
 function leg(side,stride){
  const x=40+side*5.2,hip=46,y=53+stride*16,offset=side*(stride<0?2.45:.90);
  const pts=[[x,hip],[x+offset*.61,(hip+y)*.5],[x+offset,y]];
  line(g,pts,trouser,7.1);
  line(g,[[x-1.6,hip],[x+offset*.61-1.35,(hip+y)*.5],[x+offset-1.1,y-1.3]],'#797773',1.2);
  if(y>47)line(g,[[x+offset-2.15,y-4.8],[x+offset+1.87,y-4.7]],'#a49d83',1.25);
  boot(g,x+offset,y,side);
 }
 if(s>=0){leg(1,-s);leg(-1,s);}else{leg(-1,s);leg(1,-s);}
 function arm(side,stride){
  const x=40+side*14.1,f=x+side*(carrying?2.1:2.8+Math.abs(stride)),y=carrying==='front'?47:carrying==='back'?32:47+stride*6;
  const pts=[[x-side*2,35],[x+side*2,40+stride*2],[f,y]];
  line(g,pts,main,6.5);
  line(g,[[x-1.2,36],[x+side*1-.6,40+stride*2],[f-.8,y-1]],light,1.15);
  line(g,[[f-2.0,y-.75],[f+1.8,y-.75]],stripe,1.35);
  border(g,[[f-1.8,y+.35],[f-1.9,y+3.0],[f-.7,y+4.3],[f+1.25,y+3.7],[f+1.9,y+2.15],[f+1.55,y+.15]],'#68727a',1.15);
 }
 arm(-1,-s);arm(1,s);
 const coat=[[40,27.7],[47.1,28.5],[51,31],[54.8,36],[51.8,44.7],[47.5,49],[32,49],[27.2,44.6],[25.6,37],[28.7,31],[33.5,28.5]];
 shape(g,coat,main);
 shape(g,[[27.2,36.4],[32,31.5],[35,31],[33.7,35],[31.0,41],[27.8,41.25]],light);
 shape(g,[[48.75,33.6],[53.6,36],[51.2,43.6],[48,46.6],[45.5,43.4]],low);
 line(g,[[29.0,35.9],[32.5,35],[35,35.5]],stripe,2.35);
 line(g,[[45.8,35.45],[48.9,36],[51,36.9]],stripe,2.35);
 line(g,[[29.6,43.3],[34.5,44],[45.8,44],[50.1,43.1]],stripe,2.0);
 line(g,[[40,32],[40,46.7]],low,1.2);
 fill(g,43.7,38.0,4.0,3.8,'#525e63');fill(g,45.05,38.65,1.25,2.55,'#d0cdc0');fill(g,44.28,39.32,2.7,1.17,'#d0cdc0');
 // An uncovered crown and glove hands keep the pair readable as people rather than equipment.
 g.save();g.translate(0,-Math.abs(s)*.42);
 shape(g,[[30.5,30],[29.5,31],[30.4,34],[32.4,34],[33.1,31]],skin);
 shape(g,[[49.5,30],[50.3,31.45],[49.1,33.8],[46.9,33.8],[47.1,31]],skin);
 const head=[[31.2,28],[32.1,24.4],[35.3,22.0],[39.8,21],[44,21.8],[47.0,24.7],[48.6,28.3],[47.8,32.2],[45.4,35],[40.6,36.2],[35.7,35.6],[32.6,33.1]];
 border(g,head,hair,1.42);
 shape(g,[[32.6,26.8],[35.7,23.1],[40,22.5],[44,23.5],[46.4,26.2],[43.9,29.3],[39.7,29.8],[36.2,29],[33.8,28.9]],hairHi);
 if(n%2)line(g,[[35,24.9],[39.3,23.0],[43.2,24.6]],hair,1.0);
 else for(const [x,y] of [[35,26],[37,25],[40.2,25.7],[43.3,26.1],[45.5,29.2]])fill(g,x,y,1.65,1.0,hair);
 line(g,[[35.8,34.2],[40,35.2],[44.3,33.8]],hairHi,.65);
 g.restore();
}
const civilians=[
 ['#6b7a74','#8f9b84','#4a514f','#503f3b','#b5937a'],
 ['#785e6c','#9c8290','#4c505c','#373338','#af8d78'],
 ['#827658','#a59673','#4a5154','#47403b','#9d7969'],
 ['#617384','#889a9d','#4d5158','#413c3a','#bc9c88'],
];
function paintProne(g,variant){
 const [cloth,hi,pants,hair,skin]=civilians[variant%civilians.length];
 // Neutral clothed/resting pose. No injury marks or medical detail.
 
 for(const [x,a,k] of [[36,-1,-1],[44,1,1]]){
  const pts=[[x,45],[x+a*1.1,54],[x+k*1.45,64]];
  line(g,pts,pants,7.1);
  line(g,[[x-1.8,47],[x+a*1.0-1.8,54],[x+k*1.3-1.3,63]],'#777871',1.24);
  boot(g,x+k*1.45,67.1,k);
 }
 for(const s of [-1,1]){
  const pts=[[40+s*11,30],[40+s*13.8,38],[40+s*17.6,49]];
  line(g,pts,cloth,5.5);
  line(g,[[40+s*15.3,44],[40+s*17.6,50]],skin,3.1);
 }
 const top=[[33.3,25.2],[46.8,25.2],[52.1,29],[50.0,40],[47.7,47.5],[32.2,47.5],[29.9,40],[27.6,29.4]];
 shape(g,top,cloth);
 line(g,[[30.4,29.7],[33.6,27.3],[36.1,28.1]],hi,1.6);
 line(g,[[40.4,30],[40.4,45.4]],'#3c4141',1.25);
 line(g,[[33.1,44.7],[40,45.2],[46.7,44.7]],hi,1.0);
 const face=[[34.1,23.5],[33.4,18.3],[35.0,14.4],[38.1,12.9],[42.0,12.9],[45.8,15.2],[47.0,19],[45.85,23.65],[43.8,26.8],[39.9,27.7],[36.6,26.6]];
 border(g,face,skin,1.5);
 shape(g,[[34,19],[34.6,15.2],[37.6,13.3],[42.1,13.2],[45.8,15.4],[46.2,19.1],[43.4,17.3],[39.1,17.5],[35,19.1]],hair);
 line(g,[[36.9,21],[38.7,21]],'#654f48',.65);line(g,[[41.4,21],[43.2,21]],'#654f48',.65);
}
const integrated=new Map();
function fullPose(g,key,draw){
 if(typeof document==='undefined'){draw(g);return;}
 let cell=integrated.get(key);
 if(!cell){
  const c=document.createElement('canvas');c.width=T;c.height=T;draw(c.getContext('2d'));
  cell=document.createElement('canvas');cell.width=T;cell.height=T;const o=cell.getContext('2d');
  for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1],[-.65,-.65],[.65,-.65],[-.65,.65],[.65,.65]])o.drawImage(c,x,y);
  o.globalCompositeOperation='source-in';fill(o,0,0,T,T,'#262526');
  o.globalCompositeOperation='source-over';o.drawImage(c,0,0);integrated.set(key,cell);
 }
 g.drawImage(cell,0,0);
}
function responder(g,n,f,carrying){fullPose(g,'r|'+n+'|'+f+'|'+carrying,c=>paintResponder(c,n,f,carrying));}
function prone(g,v){fullPose(g,'p|'+v,c=>paintProne(c,v));}
function stretcher(g,loaded,variant){
 // Long axis along the heading; handles at both ends (the responders are separate sprites).
 for(const x of [25.7,54.3]){
  line(g,[[x,12],[x,67]],'#292929',4.5);
  line(g,[[x,12],[x,67]],'#7e8685',2.45);
  line(g,[[x-1.15,10.8],[x-1.15,19]],'#53504a',2.5);
  line(g,[[x+1.0,60.9],[x+1.0,69.9]],'#53504a',2.5);
 }
 border(g,[[26.5,16],[53.7,16],[54.3,64.1],[25.9,64.1]],'#9b8866',1.8);
 fill(g,28.4,18.3,23.2,43.7,'#b3a184');
 fill(g,29.1,19.5,21.8,1.1,'#d3c09d');
 for(const y of [26,35,44,55])line(g,[[29.4,y],[50.7,y]],'#877658',1.15);
 border(g,[[30,19.4],[50,19.4],[50,31],[30,31]],'#c5c1a8',1.03);
 if(loaded){
  g.save();g.translate(40,40);g.scale(.65,.76);g.translate(-40,-39);prone(g,variant);g.restore();
  // One folded dusty blue-green cover over the lower body; the head stays visible.
  border(g,[[31.1,34],[48.7,34],[50,55.55],[48.2,59.15],[31.4,59.15],[30.1,54.35]],'#758b83',1.25);
  line(g,[[31.4,35.85],[47.9,35.85]],'#a4a99a',1.15);
  line(g,[[31.3,51],[36.7,48.6],[44.2,50.7],[49.4,48.8]],'#687d75',.73);
 }
}
function createTopSprite(B,scene,{name,size,y,paint}){
 const tex=new B.DynamicTexture(name+' texture',{width:T,height:T},scene,false,B.Texture.NEAREST_SAMPLINGMODE);tex.hasAlpha=true;
 const m=new B.StandardMaterial(name+' material',scene);
 m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=B.Color3.White();m.disableLighting=true;m.backFaceCulling=false;m.specularColor=B.Color3.Black();m.alphaCutOff=.42;m.transparencyMode=1;
 const mesh=B.MeshBuilder.CreatePlane(name,{size},scene);
 mesh.rotation.x=Math.PI/2;mesh.material=m;mesh.isPickable=false;
 let last=null,travel=0,dir=0,key='',frame=0,variant=0,extra=false;
 function render(){
  const k=[dir,frame,variant,extra].join('|');if(k===key)return;
  const g=tex.getContext();g.clearRect(0,0,T,T);g.imageSmoothingEnabled=false;
  g.save();g.translate(H,H);g.rotate(dir*Math.PI/4);g.translate(-H,-H);paint(g,variant,frame,extra);g.restore();
  tex.update(true);key=k;
  mesh.metadata={heading:dir,frame,variant};
 }
 function setEnabled(on){mesh.setEnabled(!!on);if(!on){last=null;travel=0;}}
 function update(pos,heading,moving=false,kind=0){
  if(last){const delta=Math.hypot(pos.x-last.x,pos.z-last.z);if(moving&&delta<.9)travel+=delta;}
  last={x:pos.x,z:pos.z};dir=headingIndex(heading)??dir;
  frame=moving?1+Math.floor(travel*8/1.82)%8:0;
  if(typeof kind==='number'&&Number.isFinite(kind))variant=((Math.trunc(kind)%4)+4)%4;
  mesh.position.set(pos.x,pos.y??y,pos.z);render();
 }
 update({x:0,z:0},{x:0,z:1});setEnabled(false);
 return {mesh,update,setEnabled,setExtra(value){extra=value;render();}};
}
export function createAmbulanceActors(B,scene){
 const params=[0,1].map(n=>{
  const a=createTopSprite(B,scene,{name:'Soccorritore '+(n+1),size:2.46,y:.246,paint:(g,variant,frame,carrying)=>responder(g,(n+variant)%2,frame,carrying)});
  return {...a,setCarrying(ahead=false){a.setExtra(ahead);}};
 });
 const cot=createTopSprite(B,scene,{name:'Barella da trasporto',size:2.46,y:.220,paint:(g,v,f,c)=>stretcher(g,c,v)});
 const createProne=()=>createTopSprite(B,scene,{name:'Persona a terra',size:2.46,y:.035,paint:(g,variant)=>prone(g,variant)});
 return {params,paramedics:params,stretcher:{...cot,setPatient(on){cot.setExtra(!!on);}},createProne};
}
