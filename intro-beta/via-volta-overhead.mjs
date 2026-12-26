import {drawNpcBody} from './npc-overhead-r95.mjs?v=r95';
const wardrobe=[
 {ink:'#1a202b',cloth:'#e1e3e1',light:'#fdfff6',fold:'#a1aebf',pants:'#273f65',pantsHi:'#c2c5bd',cap:'#b78a43',capHi:'#e5b65c',skin:'#e3ac85'},
 {ink:'#261c23',cloth:'#e1a921',light:'#ffd356',fold:'#9b641c',pants:'#292931',pantsHi:'#d29b4d',cap:'#bc7d59',capHi:'#f5b88a',skin:'#d89567'},
];
export function drawVoltaWalk(c,id,dir,frame,held){
 c.save();c.translate(32,40);c.scale(1.34,1.44);
 drawNpcBody(c,wardrobe[id],dir*Math.PI/4,(frame-1)*Math.PI/4,frame!==0,id?'ginetto':'giulio',id,held);
 c.restore();
}
const size=64;
export const validateVoltaOverhead=a=>a?.naturalWidth===size*10&&a?.naturalHeight===size*16;
export function createVoltaOverhead(B,scene,image,id,prone=false,gear=null){
 const mesh=B.MeshBuilder.CreatePlane(prone?'Via Nikola Tesla · a terra':'Via Nikola Tesla · otto direzioni',{size:prone?1.90:1.55},scene);
 mesh.rotation.x=Math.PI/2;mesh.isPickable=false;
 const tex=new B.DynamicTexture('Via Nikola Tesla · dall’alto',{width:size,height:size},scene,false,B.Texture.NEAREST_SAMPLINGMODE);
 const mat=new B.StandardMaterial('Via Nikola Tesla · dall’alto',scene);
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
    if(prone)c.drawImage(image,frame*size,(id*8+direction)*size,size,size,0,0,size,size);
    else drawVoltaWalk(c,id,direction,frame,!!gear);
    if(gear&&!prone){
     // The existing idle prop tile has the canonical grip; rotate it with the planted left hand.
     c.save();c.translate(32,40);c.scale(1.34,1.44);c.rotate(direction*Math.PI/4);c.scale(1/1.34,1/1.44);
     c.drawImage(gear,0,id*8*size,size,size,-32-(id?3:1),-35,size,size);c.restore();
    }
    tex.update(true);k=key;
   }
   mesh.position.set(pos.x,pos.y??.16,pos.z);
   mesh.metadata={art:'via-volta-vista-alto',direction,frame,prone};
  }};
}
