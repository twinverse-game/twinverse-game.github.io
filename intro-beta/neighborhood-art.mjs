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
/** Side art stays in the car's local space, with separate physical glazing and roof. */
export function drawCarProfile(g,style,kind,stage=0){
 const p=CARS[style]??CARS.ignazio,v=kind==='van',long=kind==='sedan';
 g.clearRect(0,0,96,44);
 const a=v?5:long?16:12,b=v?62:58,r=v?5:9,y=v?5:9;
 const silhouette=[[2,24],[a,23],[a+5,r],[b,y],[b+13,22],[89,24],[94,27],[95,36],[91,39],[3,39],[1,35]];
 raster(g,'#1a1b1d',silhouette);
 raster(g,p.body,[[4,25],[a+1,24],[a+7,r+2],[b-1,y+2],[b+13,24],[89,26],[93,28],[93,35],[90,37],[5,37],[3,33]]);
 raster(g,p.mid,[[4,25],[a+1,24],[b+13,24],[88,26],[91,28],[5,28]]);
 raster(g,p.glass,v?[[40,10],[61,10],[72,23],[41,23]]:[[a+8,12],[b-2,12],[b+9,22],[a+4,22]]);
 raster(g,p.glint,v?[[42,12],[58,12],[62,15],[42,15]]:[[a+8,13],[b-3,13],[b,15],[a+7,15]]);
 if(!v){rect(g,p.shade,38,12,3,14);rect(g,p.shade,a+4,22,b-a+7,2);}
 else{rect(g,'#a35248',6,25,82,3);rect(g,'#a35248',19,14,9,3);rect(g,'#a35248',22,11,3,9);}
 rect(g,p.shade,39,26,1,9);rect(g,p.shade,61,24,1,12);
 rect(g,p.hi,27,29,55,1);rect(g,p.hi,44,26,6,1);
 rect(g,'#252426',4,35,88,3);rect(g,'#b27451',4,27,4,3);
 rect(g,'#d7cba7',88,27,5,3);rect(g,'#767a71',88,30,6,1);
 for(const x of [19,76]){
  raster(g,'#151616',[[x-9,38],[x-8,32],[x-5,28],[x+5,28],[x+8,32],[x+9,38],[x+6,42],[x-6,42]]);
  raster(g,'#48494b',[[x-5,35],[x-3,32],[x+3,32],[x+5,35],[x+5,38],[x+3,40],[x-3,40],[x-5,38]]);
  rect(g,'#898984',x-2,34,4,2);rect(g,'#303236',x-1,36,2,2);
 }
 if(style==='ignazio'){stripe(g,p.rust,8,31,[[0,0],[1,1],[2,1],[3,2],[4,2],[6,2]]);rect(g,'#73665b',63,32,5,1);}
 if(stage){
  raster(g,'#332c2c',[[80,28],[93,26],[95,33],[85,32],[82,31],[78,32]]);
  stripe(g,'#9b8c81',80,27,[[0,0],[2,0],[4,1],[6,2],[8,2]]);
 }
 if(stage>=2){stripe(g,'#b3b0a1',59,14,[[0,0],[-1,1],[-1,2],[-2,3],[-1,4],[0,5],[1,5]]);rect(g,'#373132',66,32,6,2);}
 if(stage>=3){raster(g,'#211d1e',[[75,24],[94,26],[95,34],[87,35],[83,31],[77,32]]);rect(g,'#59483d',83,28,8,2);}
}

function addCarProfile(B,scene,parent,w,d,kind,style){
 const root=new B.TransformNode('Volumi della vettura '+parent.name,scene);root.parent=parent;
 const tx=new B.DynamicTexture('Fiancata pixel '+parent.name,{width:96,height:44},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const mat=pixelMat(B,scene,'Fiancata '+parent.name,tx);
 const palette=CARS[style]??CARS.ignazio,van=kind==='van',sedan=kind==='sedan',h=van?1.50:1.04;
 const c=(s)=>B.Color3.FromHexString(s);
 function surface(name,color){
  const m=new B.StandardMaterial(name+' '+parent.name,scene);
  m.diffuseColor=c(color);m.emissiveColor=c(color).scale(.64);m.specularColor=B.Color3.Black();m.backFaceCulling=false;return m;
 }
 const lacquer=surface('Lamiera laterale',palette.mid),glass=surface('Cristalli inclinati',palette.glass),trim=surface('Paraurti',palette.shade);
 const ww=w*.43, sideX=w*.465;
 function quad(name,points,m,uv=[0,0,1,0,1,1,0,1]){
  const o=new B.Mesh(name+' '+parent.name,scene);o.parent=root;o.material=m;o.isPickable=false;
  o.setVerticesData('position',points.flat());o.setVerticesData('uv',uv);o.setVerticesData('normal',Array.from({length:4},()=>[0,1,0]).flat());o.setIndices([0,1,2,0,2,3]);return o;
 }
 for(const s of [-1,1])quad('Fiancata disegnata',[[s*sideX,0,-d*.51],[s*sideX,0,d*.51],[s*sideX,h,d*.51],[s*sideX,h,-d*.51]],mat);
 const rear=-d*(van?.39:sedan?.27:.34),front=d*.103,top=h*.81,deck=h*.48;
 quad('Tetto in lamiera',[[-ww,top,rear],[ww,top,rear],[ww,top,front],[-ww,top,front]],lacquer);
 quad('Parabrezza',[[-ww,top,front],[ww,top,front],[ww,deck,d*.255],[-ww,deck,d*.255]],glass);
 quad('Lunotto',[[-ww,deck,-d*.44],[ww,deck,-d*.44],[ww,top,rear],[-ww,top,rear]],glass);
 quad('Cofano completo',[[-ww,deck,d*.247],[ww,deck,d*.247],[ww,deck,d*.445],[-ww,deck,d*.445]],lacquer);
 quad('Portellone completo',[[-ww,deck,-d*.45],[ww,deck,-d*.45],[ww,deck,-d*.40],[-ww,deck,-d*.40]],lacquer);
 for(const s of [-1,1]){
  const o=B.MeshBuilder.CreateBox('Paraurti fisico '+s+' '+parent.name,{width:w*.88,height:.12,depth:.11},scene);o.parent=root;o.position.set(0,.27,s*d*.459);o.material=trim;o.isPickable=false;
  const lamp=surface('Fanale '+s,s===1?'#cec29b':'#9e4947');
  for(const k of [-1,1]){
   const o=B.MeshBuilder.CreateBox('Fanale '+s+' '+k+' '+parent.name,{width:w*.19,height:.093,depth:.041},scene);o.parent=root;o.position.set(k*w*.286,.40,s*d*.469);o.material=lamp;o.isPickable=false;
  }
 }
 let last=-1;
 root.setEnabled(false);
 return {root,paint(stage){if(stage!==last){last=stage;drawCarProfile(tx.getContext(),style,kind,stage);tx.update(true);}}};
}

export function attachCarArt(B,scene,root,kind,own,w,d,paintStyle){
 const tex=new B.DynamicTexture('Sprite vettura '+root.name,{width:36,height:64},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const mat=pixelMat(B,scene,'Vernice pixel '+root.name,tex);
 const art=B.MeshBuilder.CreateGround('Sprite alto '+root.name,{width:w*1.21,height:d*1.16},scene);
 art.material=mat;art.parent=root;art.position.y=kind==='van'?1.43:.94;art.isPickable=false;
 const style=own?'ignazio':paintStyle??kind,palette=CARS[style]??CARS.ignazio;
 const profile=addCarProfile(B,scene,root,w,d,kind,style);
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
 let stage=-1,damage=0,opening=0,side=-1,lastPaint='',sideView=false;
 const paint=()=>{
  const openSide=opening>.14?side:0,rear=ambulance&&ambulance.getRearDoors()>.14,key=[stage,openSide,rear].join('|');
  if(lastPaint===key)return;
  lastPaint=key;drawCar(tex.getContext(),style,stage,openSide,kind,rear);tex.update(true);
 };
 const setDamage=value=>{
  damage=Math.max(0,Math.min(1,Number(value)||0));
  stage=damage>=.79?3:damage>=.49?2:damage>=.18?1:0;paint();if(sideView)profile.paint(stage);
 };
 const setDoor=(value,which=-1)=>{
  opening=Math.max(0,Math.min(1,Number(value)||0));side=which>0?1:-1;
  hinge.position.x=side*w*.343;hinge.rotation.y=-side*opening*1.22;door.scaling.x=-side;
  door.setEnabled(!sideView&&opening>.035);paint();
 };
 setDamage(0);
 const doorAccess=(which=-1)=>({x:(which>0?1:-1)*w*.88,z:d*.04});
 const rear=ambulance?{
  rearAccess:{x:0,z:-d*.79},
  rearPanels:ambulance.panels.map(o=>o.panel),emergencyLights:ambulance.lights,
  setRearDoors:value=>{ambulance.setRearDoors(value);paint()},getRearDoors:ambulance.getRearDoors,
  setEmergency:ambulance.setEmergency,getEmergency:ambulance.getEmergency,emergencyFrame:ambulance.emergencyFrame
 }:{};
 const setSideView=(value,hidden=false)=>{
  sideView=value;art.setEnabled(!value);door.setEnabled(!value&&opening>.035);
  profile.root.setEnabled(value&&!hidden);root.setEnabled(!hidden);
  if(value&&!hidden)profile.paint(stage);
 };
 return {art,door,setSideView,driverAccess:doorAccess(),doorAccess,setDamage,getDamage:()=>damage,setDoor,getDoor:()=>opening,getDoorSide:()=>side,...rear};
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
