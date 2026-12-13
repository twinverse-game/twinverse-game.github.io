const size=64;
export const validateVoltaOverhead=a=>a?.naturalWidth===size*10&&a?.naturalHeight===size*16;
export function createVoltaOverhead(B,scene,image,id,prone=false,gear=null){
 const mesh=B.MeshBuilder.CreatePlane(prone?'Via Volta · a terra':'Via Volta · otto direzioni',{size:prone?1.90:1.55},scene);
 mesh.rotation.x=Math.PI/2;mesh.isPickable=false;
 const tex=new B.DynamicTexture('Via Volta · dall’alto',{width:size,height:size},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const mat=new B.StandardMaterial('Via Volta · dall’alto',scene);
 tex.hasAlpha=true;mat.diffuseTexture=tex;mat.useAlphaFromDiffuseTexture=true;mat.emissiveColor=B.Color3.White();mat.disableLighting=true;
 mat.specularColor=B.Color3.Black();mat.alphaCutOff=.42;mat.transparencyMode=1;mat.backFaceCulling=false;mesh.material=mat;
 let direction=id?6:2,stride=0,last=null,k='';
 mesh.setEnabled(false);
 return {mesh,setEnabled(on){if(!on){last=null;stride=0;}mesh.setEnabled(on);},
  update(pos,heading,moving){
   if(Math.hypot(heading.x,heading.z)>.1)direction=(Math.round(Math.atan2(heading.x,heading.z)/(Math.PI/4))+8)%8;
   if(last&&moving)stride=(stride+Math.min(.18,Math.hypot(pos.x-last.x,pos.z-last.z))/1.18)%1;
   last={x:pos.x,z:pos.z};
   const frame=prone?9:moving?1+Math.floor(stride*8):0,key=direction+':'+frame;
   if(k!==key){
    const c=tex.getContext();c.clearRect(0,0,size,size);c.imageSmoothingEnabled=false;
    c.drawImage(image,frame*size,(id*8+direction)*size,size,size,0,0,size,size);
    if(gear&&!prone)c.drawImage(gear,frame*size,(id*8+direction)*size,size,size,0,0,size,size);
    tex.update(true);k=key;
   }
   mesh.position.set(pos.x,pos.y??.16,pos.z);
   mesh.metadata={art:'via-volta-vista-alto',direction,frame,prone};
  }};
}
