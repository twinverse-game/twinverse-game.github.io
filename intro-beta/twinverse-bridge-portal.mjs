import {mirrorProfile,paintMirrorTexture} from '../demo-6/assets/dimensional-mirror-seam.mjs';
export const doorAnchor=Object.freeze({x:1.04,z:2.55});
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
export function makeBridgePortal(B,scene,parent){
 const root=new B.TransformNode('Soglia di Evy · raccordo Demo 6',scene);root.position.set(doorAnchor.x,0,doorAnchor.z);root.parent=parent;root.rotation.y=-.12;
 const mesh=B.MeshBuilder.CreatePlane('Soglia · sezione senza stipite',{width:1.38,height:2.54},scene);mesh.parent=root;mesh.position.y=1.285;
 const tex=new B.DynamicTexture('Tana vista dal varco',{width:224,height:384},scene,false,B.Texture.TRILINEAR_SAMPLINGMODE);
 const mat=new B.StandardMaterial('Superficie del varco',scene);
 mat.diffuseColor=B.Color3.Black();mat.emissiveColor=B.Color3.Black();mat.emissiveTexture=tex;mat.disableLighting=true;mat.backFaceCulling=false;mat.alpha=0;mesh.material=mat;
 const pad=.15,sw=1.38+2*pad,sh=2.54+2*pad;
 const seam=B.MeshBuilder.CreatePlane('Soglia · incisione canonica',{width:sw,height:sh},scene);seam.parent=root;seam.position.set(0,1.285,-.029);
 const seamTex=new B.DynamicTexture('Incisione R127',{width:256,height:424},scene,false,B.Texture.TRILINEAR_SAMPLINGMODE);seamTex.hasAlpha=true;
 const seamMat=new B.StandardMaterial('Incisione R127',scene);seamMat.diffuseTexture=seamTex;seamMat.emissiveTexture=seamTex;seamMat.useAlphaFromDiffuseTexture=true;seamMat.diffuseColor=B.Color3.Black();seamMat.disableLighting=true;seamMat.backFaceCulling=false;seam.material=seamMat;seam.isPickable=false;
 const leaf=B.MeshBuilder.CreatePlane('Anta senza infisso',{width:1.37,height:2.53},scene);
 leaf.parent=root;leaf.position.set(.695,1.284,-.014);
 leaf.bakeTransformIntoVertices(B.Matrix.Translation(-.685,0,0));
 const leafMat=new B.StandardMaterial('Anta opaca',scene);leafMat.emissiveColor=new B.Color3(.16,.109,.185);leafMat.diffuseColor=B.Color3.Black();leafMat.disableLighting=true;leafMat.backFaceCulling=false;leaf.material=leafMat;
 const knob=B.MeshBuilder.CreatePlane('Pomello sospeso',{width:.26,height:.26},scene);knob.parent=root;knob.position.set(-.47,1.19,-.06);
 const knobTex=new B.Texture(new URL('./pomello-demo6.webp',import.meta.url).href,scene);knobTex.hasAlpha=true;
 const knobMat=new B.StandardMaterial('Pomello della Demo 6',scene);knobMat.diffuseTexture=knobTex;knobMat.emissiveTexture=knobTex;knobMat.diffuseColor=B.Color3.Black();knobMat.emissiveColor=B.Color3.Black();knobMat.disableLighting=true;knobMat.useAlphaFromDiffuseTexture=true;knobMat.backFaceCulling=false;knob.material=knobMat;
 const source=new Image();source.src=new URL('./evy-lair-demo6-near.webp',import.meta.url);
 const g=tex.getContext(),w=224,h=384;
 let cached=-1,seamKey='';root.setEnabled(false);
 function update(t,reverse=false){
  if(t<2.84){root.setEnabled(false);return;}
  root.setEnabled(true);
  const {cut,reveal:a,open}=mirrorProfile(reverse?1-clamp((t-2.84)/2.45):clamp((t-2.84)/2.45));
  mat.alpha=a;leafMat.alpha=a;leaf.setEnabled(a>0);mesh.setEnabled(a>0);
  leaf.rotation.y=open*1.23;
  knob.setEnabled(a>0);knob.position.y=1.19+Math.sin(t*23)*.008*(1-open);
  const angle=leaf.rotation.y,dx=-1.165,dz=-.05;knob.position.x=.695+dx*Math.cos(angle)+dz*Math.sin(angle);knob.position.z=-.014-dx*Math.sin(angle)+dz*Math.cos(angle);knob.rotation.y=angle;
  const key=Math.round(cut*160)+':'+Math.round(open*80);
  if(seamKey!==key){seamKey=key;paintMirrorTexture(seamTex,256*pad/sw,424*pad/sh,cut,open,true);}
  seam.setEnabled(cut>0);
  if(cached!==Math.floor(t*13)){
   cached=Math.floor(t*13);
   g.fillStyle='#241b35';g.fillRect(0,0,w,h);
   if(source.complete&&source.naturalWidth)g.drawImage(source,21,0,394,555,0,0,w,h);
   const v=g.createLinearGradient(0,0,w,h);v.addColorStop(0,'#8edbff44');v.addColorStop(.60,'#2c124c0b');v.addColorStop(1,'#37153741');
   g.fillStyle=v;g.fillRect(0,0,w,h);

   tex.update(true);
  }
 }
 return {update,hide(){root.setEnabled(false)},anchor:doorAnchor};
}
