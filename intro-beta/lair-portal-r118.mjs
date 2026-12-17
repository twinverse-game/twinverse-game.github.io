import {paintLairSeat, loadLairSeat} from './return-lair-r114.mjs?v=r118';
const atlas=new Image();
atlas.src=new URL('./lair-pull-cels-r118.webp',import.meta.url);
let prepared;
export const preloadReturnArt=()=>prepared??=Promise.all([atlas.decode(),loadLairSeat()]);
const stamps=new WeakMap(),seatCanvas=document.createElement('canvas');
seatCanvas.width=300;seatCanvas.height=373;
const cg=seatCanvas.getContext('2d');
const clamp=t=>Math.max(0,Math.min(1,t));
export function returnCel(stage,id,n,tex){
 const cue=n.returnCel;if(!cue)return false;
 const evy=id==='Evy',seated=cue.mode!=='pull',frame=seated?(cue.playing?Math.floor(cue.age*7.4)%8:0):cue.frame;
 if(evy)stage.__evyArcadeScale=seated?300/215:400/215;
 else stage.__ignArcadeScale=400/215;
 const key=[id,cue.mode,frame,cue.crop??0].join(':');
 if(stamps.get(tex)===key)return true;
 const {width:w,height:h}=tex.getSize(),g=tex.getContext();
 g.save();g.clearRect(0,0,w,h);g.imageSmoothingEnabled=false;
 if(seated){
  cg.clearRect(0,0,300,373);
  paintLairSeat(cg,{x:209,y:363,mode:cue.mode},373,cue.age,()=>{},cue.playing);
  g.drawImage(seatCanvas,0,0,w,h);
 }else{
  // The door plane clips the leading side of the silhouette as it crosses.
  const exposed=Math.max(0,Math.floor(w*(1-clamp(cue.crop??0))));
  g.beginPath();g.rect(0,0,exposed,h);g.clip();
  const sy=evy?373:350,dy=400-sy;
  g.drawImage(atlas,frame*400,evy*400+dy,400,sy,0,0,w,h);
 }
 g.restore();tex.update(true);stamps.set(tex,key);
 // Let the standard atlas take back the texture cleanly if the pose changes.
 if(!evy)stage.__ignArcadeKey=null;
 return true;
}
export function attachReturnDoor(dimension){
 return {...dimension,animateDoor(stage,s,d){
  dimension.animateDoor(stage,s,d);
  if(s.returnDoorReveal===undefined)return;
  stage.knobNode?.setEnabled(s.returnKnobVisible!==false);
  const leaf=stage.dimensionDoor?.leaf;
  if(leaf){leaf.setEnabled(s.returnDoorReveal>0);leaf.visibility=s.returnDoorReveal;}
 }};
}
export function drawIncision(g,stage,B,sx,sy,t,w,h,opening=0,pulling=0){
 if(t<=0&&!pulling)return;
 const root=stage.riftGroup;
 const v=(z,y)=>{const a=stage.projectWorldToScreen(new B.Vector3(root.position.x+Math.sin(root.rotation.y)*z,y,root.position.z+Math.cos(root.rotation.y)*z));return [a.x*sx,a.y*sy]};
 const path=[v(.74,2.7),v(-.74,2.7),v(-.74,.07),v(.74,.07)];
 const traces=[];
 for(let i=0;i<3;i++){const a=path[i],b=path[i+1];traces.push({a,b,len:Math.hypot(b[0]-a[0],b[1]-a[1])});}
 let remaining=clamp(t)*traces.reduce((n,a)=>n+a.len,0),tip=path[0];
 g.save();g.lineJoin=g.lineCap='round';g.beginPath();g.moveTo(...tip);
 for(const {a,b,len} of traces){if(remaining<=0)break;const u=clamp(remaining/Math.max(.1,len));tip=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];g.lineTo(...tip);remaining-=len;}
 const f=1-.92*opening;
 for(const [color,width] of [['#6b44d452',11],['#7768fb92',6],['#f076ebd5',2.8],['#fff4ff',1]]){
  g.globalAlpha=f;g.strokeStyle=color;g.lineWidth=Math.max(.65,w/700*width);g.stroke();
 }
 if(t<1||opening<.4){
  const k=w/550;g.translate(...tip);g.scale(k,k);g.globalAlpha=f;
  for(let i=0;i<14;i++){const a=i*2.39+t*33,r=(i%7)*2+t% .07*70;g.fillStyle=i%2?'#e79bf9':'#99b6f9';g.fillRect(Math.cos(a)*r,Math.sin(a)*r,1.9,1.9)}
  g.fillStyle='#ffedfd';g.fillRect(-2,-2,4,4);
 }
 g.restore();
 if(pulling>0){
  const c=v(-.05,1.3);
  g.save();g.lineCap='round';
  for(let i=0;i<22;i++){
   const k=(i*.163+pulling*.82)%1,a=2.399*i,rx=w*(.09+.35*k),ry=h*(.05+.19*k),x=Math.cos(a)*rx,y=Math.sin(a)*ry;
   g.globalAlpha=Math.sin(k*Math.PI)*.52;g.strokeStyle=i%3?'#ae9aff':'#f6a0db';g.lineWidth=Math.max(1,w/690*1.6);g.beginPath();g.moveTo(c[0]+x,c[1]+y);g.lineTo(c[0]+x*.85,c[1]+y*.85);g.stroke();
  }
  g.restore();
 }
}
export function paintFallbackPull(g,x,y,h,evy,t,crop){
 if(!atlas.complete||!atlas.naturalWidth)return false;
 const frame=Math.min(5,Math.floor(t/1.53*6)),sh=evy?373:350,w=h*400/sh;
 g.save();g.beginPath();g.rect(x-w/2,y-h,w*(1-clamp(crop)),h);g.clip();
 g.drawImage(atlas,frame*400,evy*400+400-sh,400,sh,x-w/2,y-h,w,h);g.restore();return true;
}
