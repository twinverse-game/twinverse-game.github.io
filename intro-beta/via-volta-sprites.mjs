// Separate inked body and grip/weapon cels composited at matching anchors.
export const viaVoltaCels=Object.freeze({
 idle:[0,1],walk:[1,16],attackA:[17,16],attackB:[33,16],
 recoil:[49,5],stagger:[54,5],fall:[59,7],down:[66,1],recover:[67,9]
});
const w=144,h=120,cols=8,sideRows=10;
export const validateViaVoltaKit=a=>a?.naturalWidth===w*cols&&a?.naturalHeight===h*sideRows*2;
export const validateViaVoltaSprite=a=>a?.naturalWidth===w*cols&&a?.naturalHeight===h*sideRows*4;
const bounded=(p,n)=>Math.max(0,Math.min(n-1,Math.floor(p*n)));
export function viaVoltaCell(pose,progress,walkPhase,variant=0,face=1,armed=true){
 const attack=pose==='windup'||pose==='shove';
 const name=attack?(variant?'attackB':'attackA'):viaVoltaCels[pose]?pose:'idle';
 const [first,count]=viaVoltaCels[name];
 const i=attack?(pose==='windup'?0:8)+bounded(progress,8):name==='walk'?bounded(walkPhase,count):bounded(progress,count);
 const n=first+i;
 return {name,frame:i,sx:(n%cols)*w,sy:(Math.floor(n/cols)+(face<0?sideRows:0)+(armed?0:sideRows*2))*h};
}
export function createViaVoltaSprite(B,scene,image,id,kit){
 const width=1.905,height=id===0?1.77:1.59,foot=110;
 const mesh=B.MeshBuilder.CreatePlane('Via Nikola Tesla · tavola '+id,{width,height},scene);
 const tex=new B.DynamicTexture('Via Nikola Tesla · fotogramma '+id,{width:w,height:h},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const mat=new B.StandardMaterial('Via Nikola Tesla · pixel art '+id,scene);
 tex.hasAlpha=true;mat.diffuseTexture=tex;mat.useAlphaFromDiffuseTexture=true;mat.emissiveColor=B.Color3.White();mat.disableLighting=true;
 mat.specularColor=B.Color3.Black();mat.alphaCutOff=.29;mat.transparencyMode=3;mesh.material=mat;mesh.isPickable=false;
 let last=null,stride=0,key='',face=id===0?1:-1;
 function setEnabled(on){if(!on){last=null;stride=0;}mesh.setEnabled(on);}
 function update(pos,heading,moving,pose,progress,variant=0,armed=true){
  if(Math.abs(heading.x)>.16)face=heading.x>0?1:-1;
  if(last&&moving)stride=(stride+Math.min(.20,Math.hypot(pos.x-last.x,pos.z-last.z))/1.18)%1;
  last={x:pos.x,z:pos.z};
  const cell=viaVoltaCell(pose,progress,stride,variant,face,armed),k=cell.sx+':'+cell.sy;
  if(k!==key){
   const ctx=tex.getContext();ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
   ctx.drawImage(image,cell.sx,cell.sy,w,h,0,0,w,h);
   if(armed&&!['fall','down','recover'].includes(pose))ctx.drawImage(kit,cell.sx,cell.sy,w,h,0,0,w,h);
   tex.update(true);key=k;
  }
  const camera=scene.activeCamera?.position;
  mesh.position.set(pos.x,(pos.y??0)+height*(foot/h-.5),pos.z);
  if(camera)mesh.rotation.y=Math.atan2(camera.x-pos.x,camera.z-pos.z)+Math.PI;
  mesh.metadata={art:'via-volta-cels',pose,sequence:cell.name,frame:cell.frame,face,held:!armed||['fall','down','recover'].includes(pose)?null:id?'plank':'pipe'};
 }
 setEnabled(false);return {mesh,setEnabled,update};
}
