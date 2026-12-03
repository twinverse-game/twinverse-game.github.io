/** Original, deliberately low-resolution overhead vehicle art and district pavement. */
const CARS={
 ignazio:{body:'#363b3e',mid:'#454a4d',hi:'#565b5b',shade:'#24292d',glass:'#343e45',glint:'#657071',rust:'#585047'},
 sedan:{body:'#564643',mid:'#675554',hi:'#806865',shade:'#372f30',glass:'#343e42',glint:'#647477',rust:'#594c42'},
 hatch:{body:'#545347',mid:'#646253',hi:'#817b65',shade:'#33362d',glass:'#3a4649',glint:'#6c8180',rust:'#675a4e'},
 van:{body:'#b2a288',mid:'#c4b598',hi:'#d9c9ae',shade:'#706961',glass:'#3f535b',glint:'#788f95',rust:'#8c7566'},
 teal:{body:'#3d5352',mid:'#50665e',hi:'#6f8073',shade:'#2e3e3d',glass:'#37464d',glint:'#677e7d',rust:'#65594c'},
 blue:{body:'#3c4656',mid:'#4d596b',hi:'#667183',shade:'#2b313c',glass:'#33444d',glint:'#667780',rust:'#59544e'},
 ivory:{body:'#837c65',mid:'#938a70',hi:'#aca68a',shade:'#535144',glass:'#4d5756',glint:'#7a8584',rust:'#7c6855'},
 wine:{body:'#62494c',mid:'#78565a',hi:'#8a6c68',shade:'#432f32',glass:'#384249',glint:'#69737a',rust:'#70544d'}
};
const seedGen=start=>()=>{start=(Math.imul(start,1664525)+1013904223)>>>0;return start/4294967296};
function rect(g,color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
function raster(g,color,polygon){
 const lo=Math.min(...polygon.map(p=>p[1])), hi=Math.max(...polygon.map(p=>p[1]));
 g.fillStyle=color;
 for(let y=lo;y<hi;y++){
  const pts=[];
  polygon.forEach(([x,a],i)=>{
   const [u,b]=polygon[(i+1)%polygon.length];
   if((a<=y+.5&&b>y+.5)||(b<=y+.5&&a>y+.5))pts.push(x+(y+.5-a)*(u-x)/(b-a));
  });
  pts.sort((a,b)=>a-b);
  for(let i=0;i<pts.length;i+=2){
   const l=Math.round(pts[i]),r=Math.round(pts[i+1]);if(r>l)g.fillRect(l,y,r-l,1);
  }
 }
}
function stripe(g,color,x,y,cells){for(const [a,b] of cells)rect(g,color,x+a,y+b,1,1)}
export function drawCar(g,style='ignazio',stage=0,openSide=0,kind=style,rearOpen=false){
 const p=CARS[style]??CARS.ignazio,van=kind==='van',long=kind==='sedan';
 const r=seedGen(24931+style.length);
 const back=van?61:long?58:56,front=van?3:6,bw=van?4:6;
 g.clearRect(0,0,36,64);
 // Shadow and distinctly sculpted wheel wells.
 raster(g,'rgba(9,10,12,.57)',[[8,front+4],[28,front+3],[33,front+12],[33,back-2],[26,back+5],[9,back+5],[3,back-2],[3,front+13]]);
 for(const y of [front+8,back-14])for(const x of [bw-2,33-bw]){
  rect(g,'#141515',x,y,4,8);rect(g,'#26282a',x+1,y+1,2,6);rect(g,'#353734',x+1,y+2,1,3);
 }
 const shell=[[bw+3,front],[36-bw-3,front],[36-bw,front+4],[36-bw+1,back-7],[36-bw-2,back],[bw+2,back],[bw-1,back-7],[bw,front+4]];
 raster(g,'#151819',shell);
 raster(g,p.body,[[bw+3,front+2],[36-bw-4,front+2],[36-bw-1,front+5],[36-bw,back-8],[36-bw-3,back-1],[bw+3,back-1],[bw,back-7],[bw+1,front+5]]);
 rect(g,p.hi,bw+1,front+13,1,back-front-22);
 rect(g,p.shade,35-bw,front+12,1,back-front-20);
 rect(g,p.mid,bw+2,front+5,31-bw*2,8);
 rect(g,p.shade,bw+3,front+13,30-bw*2,1);
 const windshieldTop=front+(van?9:14),windshieldBottom=windshieldTop+7;
 raster(g,p.glass,[[bw+2,windshieldTop],[36-bw-2,windshieldTop],[36-bw-5,windshieldBottom],[bw+5,windshieldBottom]]);
 raster(g,p.glint,[[bw+3,windshieldTop+1],[bw+10,windshieldTop+1],[bw+12,windshieldBottom-1],[bw+8,windshieldBottom-1]]);
 rect(g,p.shade,bw+4,windshieldBottom-1,29-bw*2,2);
 const roofTop=windshieldBottom+1,roofEnd=van?back-4:back-11;
 raster(g,p.mid,[[bw+5,roofTop],[36-bw-5,roofTop],[36-bw-3,roofEnd],[bw+3,roofEnd]]);
 rect(g,p.hi,bw+6,roofTop+2,24-bw*2,1);
 rect(g,p.shade,36-bw-5,roofTop+3,2,roofEnd-roofTop-3);
 rect(g,p.glass,bw+2,roofTop,2,roofEnd-roofTop);
 rect(g,p.glass,32-bw,roofTop,2,roofEnd-roofTop);
 rect(g,p.mid,bw+1,roofTop+8,3,1);rect(g,p.mid,32-bw,roofTop+8,3,1);
 if(!van){
  raster(g,'#313b40',[[bw+4,roofEnd],[36-bw-4,roofEnd],[36-bw-2,roofEnd+7],[bw+2,roofEnd+7]]);
  rect(g,p.glint,bw+5,roofEnd+1,7,1);
  rect(g,p.mid,bw+3,back-4,29-bw*2,2);
 }else{
  rect(g,'#a35343',bw+4,roofTop+1,28-bw*2,3);
  rect(g,'#5b8295',bw+3,roofTop+1,4,2);rect(g,'#79a0b0',29-bw,roofTop+1,4,2);
  rect(g,'#ba4a37',17,roofTop+11,3,10);rect(g,'#ba4a37',13,roofTop+14,11,3);
  rect(g,'#a95040',bw+2,back-7,30-bw*2,2);
 }
 // Dust catches around panel edges instead of evenly sprinkling the glass.
 for(let i=0;i<62;i++){
  const x=bw+2+(r()*(32-bw*2)|0),y=front+3+(r()*(back-front-7)|0);
  if((y<windshieldTop-1||y>roofTop+1&&y<roofEnd-1)&&(x<9||x>25||r()>.54)){
   rect(g,r()>.55?p.rust:p.shade,x,y,r()>.81?2:1,1);
  }
 }
 if(style==='ignazio'){
  stripe(g,'#81675a',8,front+7,[[0,0],[1,1],[1,2],[2,2],[2,3]]);
  stripe(g,'#676b68',22,roofTop+5,[[0,0],[1,0],[1,1],[2,1],[3,2]]);
  stripe(g,'#776656',9,back-10,[[0,0],[1,0],[0,1],[1,2],[1,3],[2,3]]);
 }
 for(const x of [bw+2,29-bw]){
  rect(g,'#a39c80',x,front+2,5,3);rect(g,'#d7cba0',x+1,front+2,3,1);
  rect(g,'#693839',x,back-3,5,2);rect(g,'#9b544c',x+1,back-2,3,1);
 }
 rect(g,'#1c2021',14,front+1,8,2);rect(g,'#74736d',15,front+1,6,1);
 rect(g,'#302f2b',13,back-1,10,2);rect(g,'#a9a492',15,back-1,6,1);
 for(const x of [bw-2,34-bw])rect(g,p.shade,x,windshieldBottom,4,2);
 if(stage){
  raster(g,'#282425',[[bw+1,front+3],[13,front+2],[16,front+7],[12,front+9],[bw+2,front+7]]);
  stripe(g,'#988478',10,front+2,[[0,0],[1,1],[2,2],[3,3],[4,2]]);
  rect(g,'#655047',bw+2,front+2,4,1);
  stripe(g,'#9b9383',26,roofTop+9,[[0,0],[-1,1],[-1,2],[-2,3]]);
 }
 if(stage>=2){
  raster(g,'#201e1e',[[11,front+4],[26,front+4],[28,front+10],[26,front+13],[16,front+10],[14,front+12],[9,front+10]]);
  raster(g,'#4d4440',[[12,front+5],[15,front+4],[23,front+8],[22,front+9],[15,front+7],[13,front+10]]);
  stripe(g,'#b3b4a1',17,windshieldTop+1,[[0,0],[-1,1],[-2,2],[-3,3],[-4,3],[0,1],[1,2],[2,3],[3,3],[4,4],[1,3],[0,4]]);
  rect(g,'#54433c',29-bw,front+2,4,3);
 }
 if(stage>=3){
  raster(g,'#211d1a',[[7,front+4],[14,front+4],[21,front+8],[29,front+6],[30,front+14],[25,front+15],[11,front+9],[7,front+11]]);
  raster(g,'#4d3d35',[[11,front+8],[14,front+6],[20,front+8],[23,front+8],[25,front+10],[21,front+11],[15,front+9],[13,front+10]]);
  stripe(g,'#79685a',14,front+8,[[0,0],[2,0],[3,1],[4,1],[6,2],[7,0]]);
  rect(g,'#271d1a',bw+2,front+2,4,2);
 }
 if(van&&rearOpen){
  // Stylized empty cabin, kept clean and non-graphic.
  rect(g,'#1d2527',8,back-9,20,10);rect(g,'#38423f',9,back-9,18,8);
  rect(g,'#657268',10,back-8,3,7);rect(g,'#807c67',22,back-8,3,6);
  rect(g,'#c7b99b',8,back-1,20,1);
 }
 if(openSide){
  // The missing sill and seat make either side readable, even at 1x.
  g.save();if(openSide>0){g.translate(36,0);g.scale(-1,1)}
  const y=roofTop+3,len=Math.min(van?15:13,Math.max(7,roofEnd-y));
  g.clearRect(bw-3,y,6,len);
  rect(g,'#141619',bw+3,y,len<10?5:6,len);
  rect(g,'#323133',bw+5,y+2,3,len-4);
  rect(g,'#58534e',bw+5,y+3,1,len-6);
  rect(g,p.hi,bw+3,y+len-1,5,1);g.restore();
 }
}
function emergencyRig(B,scene,root,roofY,w,d){
 const rearTex=new B.DynamicTexture('Porta posteriore ambulanza',{width:20,height:12},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const q=rearTex.getContext();
 raster(q,'#3b3733',[[2,0],[18,0],[20,3],[20,10],[18,12],[0,12],[0,3]]);
 rect(q,'#c4b598',2,2,16,8);rect(q,'#ddc9aa',2,2,16,1);
 rect(q,'#495657',6,4,8,4);rect(q,'#707a74',7,4,6,1);
 rect(q,'#a64439',2,8,16,2);rect(q,'#d7c3a2',2,10,16,1);rect(q,'#383835',15,6,2,1);
 rearTex.update(true);
 const m=pixelMat(B,scene,'Lamiera sportelli posteriori',rearTex);
 const panels=[-1,1].map(side=>{
  const pivot=new B.TransformNode('Cerniera posteriore '+side,scene);
  pivot.parent=root;pivot.position.set(side*w*.445,roofY+.025,-d*.51);
  const panel=B.MeshBuilder.CreateGround('Battente posteriore '+side,{width:w*.436,height:d*.103},scene);
  panel.parent=pivot;panel.position.x=-side*w*.202;panel.material=m;panel.isPickable=false;
  panel.setEnabled(false);return {side,pivot,panel};
 });
 const lightTex=new B.DynamicTexture('Impulso lampeggiante',{width:24,height:24},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const b=lightTex.getContext();
 raster(b,'rgba(49,117,230,.38)',[[10,1],[14,1],[17,6],[22,9],[23,14],[18,17],[16,21],[8,22],[6,17],[2,14],[2,8],[6,6]]);
 raster(b,'rgba(77,154,255,.82)',[[8,5],[16,5],[20,9],[20,15],[16,19],[8,19],[4,15],[4,9]]);
 rect(b,'#9bdeff',8,8,8,8);rect(b,'#d6f1ff',10,10,4,4);lightTex.update(true);
 const flashMat=pixelMat(B,scene,'Blu lampeggiante',lightTex);flashMat.transparencyMode=2;
 const lights=[-1,1].map(side=>{
  const light=B.MeshBuilder.CreateGround('Lampeggiante blu '+side,{width:.55,height:.55},scene);
  light.parent=root;light.position.set(side*w*.294,roofY+.06,d*.245);
  light.material=flashMat;light.isPickable=false;light.setEnabled(false);return light;
 });
 let open=0,active=false,t=0;
 function setRearDoors(value){
  open=Math.max(0,Math.min(1,Number(value)||0));
  for(const {side,pivot,panel} of panels){pivot.rotation.y=-side*open*1.52;panel.setEnabled(open>.035)}
 }
 function emergencyFrame(dt){
  t=(t+Math.max(0,dt||0))%1.12;
  for(let i=0;i<lights.length;i++){
   const tt=t-i*.56;
   lights[i].setEnabled(active&&((tt>=0&&tt<.135)||(tt>=.20&&tt<.335)));
  }
 }
 function setEmergency(value){
  const next=!!value;if(next&&!active)t=0;active=next;emergencyFrame(0);
 }
 return {panels,lights,setRearDoors,getRearDoors:()=>open,setEmergency,getEmergency:()=>active,emergencyFrame};
}
function pixelMat(B,scene,name,tex){
 const m=new B.StandardMaterial(name,scene);
 m.diffuseTexture=tex;tex.hasAlpha=true;m.useAlphaFromDiffuseTexture=true;m.transparencyMode=1;m.alphaCutOff=.18;
 m.emissiveColor=B.Color3.White();m.disableLighting=true;m.specularColor=B.Color3.Black();m.backFaceCulling=false;
 return m;
}
export function attachCarArt(B,scene,root,kind,own,w,d,paintStyle){
 const tex=new B.DynamicTexture('Sprite vettura '+root.name,{width:36,height:64},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const mat=pixelMat(B,scene,'Vernice pixel '+root.name,tex);
 const art=B.MeshBuilder.CreateGround('Sprite alto '+root.name,{width:w*1.21,height:d*1.16},scene);
 art.material=mat;art.parent=root;art.position.y=kind==='van'?1.43:.94;art.isPickable=false;
 const style=own?'ignazio':paintStyle??kind,palette=CARS[style]??CARS.ignazio;
 const doorTex=new B.DynamicTexture('Sportello '+root.name,{width:8,height:26},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const q=doorTex.getContext();
 raster(q,'#141718',[[2,0],[6,0],[8,5],[8,24],[6,26],[0,26],[0,4]]);
 raster(q,palette.body,[[2,1],[5,1],[7,5],[7,23],[5,25],[1,25],[1,4]]);
 rect(q,palette.glass,2,4,3,13);rect(q,palette.glint,2,4,1,7);
 rect(q,palette.hi,1,5,1,17);rect(q,palette.mid,3,20,3,2);
 rect(q,'#929181',5,17,1,4);doorTex.update(true);
 const hinge=new B.TransformNode('Cerniera sportello sinistro '+root.name,scene);
 hinge.parent=root;hinge.position.set(-w*.343,art.position.y+.018,d*(kind==='van'?.245:.166));
 const door=B.MeshBuilder.CreateGround('Sportello guidatore '+root.name,{width:w*.154,height:d*.296},scene);
 door.parent=hinge;door.position.z=-d*.135;door.material=pixelMat(B,scene,'Vernice sportello '+root.name,doorTex);door.isPickable=false;
 door.setEnabled(false);
 const ambulance=kind==='van'?emergencyRig(B,scene,root,art.position.y,w,d):null;
 let stage=-1,damage=0,opening=0,side=-1,lastPaint='';
 const paint=()=>{
  const openSide=opening>.14?side:0,rear=ambulance&&ambulance.getRearDoors()>.14,key=[stage,openSide,rear].join('|');
  if(lastPaint===key)return;
  lastPaint=key;drawCar(tex.getContext(),style,stage,openSide,kind,rear);tex.update(true);
 };
 const setDamage=value=>{
  damage=Math.max(0,Math.min(1,Number(value)||0));
  stage=damage>=.79?3:damage>=.49?2:damage>=.18?1:0;paint();
 };
 const setDoor=(value,which=-1)=>{
  opening=Math.max(0,Math.min(1,Number(value)||0));side=which>0?1:-1;
  hinge.position.x=side*w*.343;hinge.rotation.y=-side*opening*1.22;door.scaling.x=-side;
  door.setEnabled(opening>.035);paint();
 };
 setDamage(0);
 const doorAccess=(which=-1)=>({x:(which>0?1:-1)*w*.88,z:d*.04});
 const rear=ambulance?{
  rearAccess:{x:0,z:-d*.79},
  rearPanels:ambulance.panels.map(o=>o.panel),emergencyLights:ambulance.lights,
  setRearDoors:value=>{ambulance.setRearDoors(value);paint()},getRearDoors:ambulance.getRearDoors,
  setEmergency:ambulance.setEmergency,getEmergency:ambulance.getEmergency,emergencyFrame:ambulance.emergencyFrame
 }:{};
 return {art,door,driverAccess:doorAccess(),doorAccess,setDamage,getDamage:()=>damage,setDoor,getDoor:()=>opening,getDoorSide:()=>side,...rear};
}
export function smokeForCar(B,scene,root,own){
 const tex=new B.DynamicTexture('Fumo da radiatore',{width:20,height:20},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const g=tex.getContext(),r=seedGen(2518);
 const shape=[[2,10],[4,6],[7,5],[8,2],[13,2],[15,5],[19,8],[18,14],[15,16],[13,19],[7,18],[4,15]];
 raster(g,'rgba(106,107,99,.48)',shape);
 raster(g,'rgba(154,153,140,.46)',[[4,9],[7,7],[9,4],[13,4],[16,7],[16,11],[13,15],[8,15],[6,13]]);
 for(let i=0;i<17;i++)rect(g,'rgba(179,176,160,.23)',5+(r()*10|0),6+(r()*9|0),2,1);
 tex.hasAlpha=true;tex.update(true);
 const m=new B.StandardMaterial('Fumo pixel',scene);
 m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.transparencyMode=2;m.disableLighting=true;m.emissiveColor=B.Color3.White();m.backFaceCulling=false;
 let next=0,cursor=0;
 const puffs=Array.from({length:10},(_,i)=>{
  const o=B.MeshBuilder.CreatePlane('Sbuffo '+i,{size:.66,sideOrientation:B.Mesh.DOUBLESIDE},scene);
  o.parent=root;o.billboardMode=B.Mesh.BILLBOARDMODE_ALL;o.material=m;o.isPickable=false;o.setEnabled(false);
  return {o,age:99,life:1.55};
 });
 return dt=>{
  const damage=own.getDamage(),car=own.mesh;next-=dt;
  if(damage<.12){for(const p of puffs){p.o.setEnabled(false);p.age=99}next=0;return}
  if(damage>=.46&&next<=0){
   const p=puffs[cursor++%puffs.length],yx=Math.sin(car.rotation.y),yz=Math.cos(car.rotation.y);
   p.o.position.set(car.position.x+yx*1.1+(r()-.5)*.24,.65,car.position.z+yz*1.1+(r()-.5)*.24);
   p.age=0;p.life=1.1+damage*.58;p.dx=(r()-.5)*.20-yx*.26;p.dz=(r()-.5)*.20-yz*.26;
   p.o.setEnabled(true);next=.44-damage*.26;
  }
  for(const p of puffs){
   p.age+=dt;
   if(p.age>=p.life){if(p.o.isEnabled())p.o.setEnabled(false);continue}
   const part=p.age/p.life,scale=.51+part*1.72;
   p.o.position.x+=p.dx*dt;p.o.position.z+=p.dz*dt;p.o.position.y+=(.38+damage*.27)*dt;
   p.o.scaling.set(scale,scale,scale);p.o.visibility=(1-part)**1.37*Math.min(1,.31+damage*.63);
  }
 };
}
