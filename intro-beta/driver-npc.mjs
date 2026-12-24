import {drawNpcBody} from './npc-overhead-r95.mjs?v=r95';
import {drawResidentAtlasCell,residentAtlasReady} from './npc-overhead-r130.mjs';
/** Original low-resolution overhead civilian art for weekday traffic. */
const P=[
 {cloth:'#52635c',light:'#7c8c79',fold:'#374646',pants:'#5c5a51',pantsHi:'#848071',cap:'#46494d',capHi:'#666872',skin:'#bd997d'},
 {cloth:'#665562',light:'#907780',fold:'#483c4a',pants:'#424c57',pantsHi:'#62717a',cap:'#56483f',capHi:'#826957',skin:'#b78469'},
 {cloth:'#68634f',light:'#998969',fold:'#464536',pants:'#454951',pantsHi:'#676e79',cap:'#3d4b52',capHi:'#5e7176',skin:'#8e6559'},
 {cloth:'#5d667a',light:'#8291a3',fold:'#434556',pants:'#5d5851',pantsHi:'#857968',cap:'#453f3b',capHi:'#66564b',skin:'#cfab89'},
];
const SIZE=72;
function drawPose(g,p,frame,dir,id){
 g.save();g.translate(36,44);g.scale(1.65,1.58);
 drawNpcBody(g,p,dir*Math.PI/4,(frame-.32)*Math.PI*2/8,frame!==0,'civilian',id);
 g.restore();
}
const palette=(v)=>{
 if(typeof v==='number'&&Number.isFinite(v))return (Math.trunc(v)%P.length+P.length)%P.length;
 let h=0;for(const c of String(v??''))h=(Math.imul(h,31)+c.charCodeAt(0))|0;
 return (h%P.length+P.length)%P.length;
};
export function createDriverNpc(B,scene){
 const tex=new B.DynamicTexture('Conducente · pixel art',{width:SIZE,height:SIZE},scene,false,B.Texture.NEAREST_SAMPLINGMODE);tex.hasAlpha=true;
 const m=new B.StandardMaterial('Conducente · pixel art',scene);
 m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=B.Color3.White();m.disableLighting=true;m.backFaceCulling=false;m.specularColor=B.Color3.Black();m.alphaCutOff=.42;m.transparencyMode=1;
 const mesh=B.MeshBuilder.CreatePlane('Conducente dall’alto',{size:2.46},scene);
 mesh.rotation.x=Math.PI/2;mesh.material=m;mesh.isPickable=false;
 let last=null,travel=0,dir=0,key='';
 function setEnabled(on){mesh.setEnabled(!!on);if(!on){last=null;travel=0;}}
 function update(pos,heading,moving,variant=0,pose='idle'){
  if(last){const delta=Math.hypot(pos.x-last.x,pos.z-last.z);if(moving&&delta<.9)travel+=delta;}
  last={x:pos.x,z:pos.z};
  if(heading&&Math.hypot(heading.x,heading.z)>1e-4)dir=(Math.round(Math.atan2(heading.x,heading.z)*4/Math.PI)+8)%8;
  const frame=moving?1+Math.floor(travel*8/1.82)%8:0,index=palette(variant);
  const ready=residentAtlasReady('fonteviva');
  const next=dir+'|'+frame+'|'+index+'|'+ready;
  if(next!==key){const g=tex.getContext();g.clearRect(0,0,SIZE,SIZE);g.imageSmoothingEnabled=false;if(!drawResidentAtlasCell(g,'fonteviva',index,dir,frame))drawPose(g,P[index],frame,dir,index);tex.update(true);key=next;}
  const stretch=pose==='strike'?1.13:pose==='windup'?.91:1;
  mesh.scaling.set(1/stretch,stretch,1);
  mesh.position.set(pos.x,pos.y??.24,pos.z);mesh.metadata={heading:dir,frame,variant:index,pose,art:ready?'residents-r130':'resident-loading-fallback'};
 }
 update({x:0,z:0},{x:0,z:1},false);setEnabled(false);
 return {mesh,update,setEnabled};
}
