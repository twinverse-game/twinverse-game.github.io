export const AURORA_FAMILIES=Object.freeze(['suit','dress','student','pigtails','casual','tracksuit']);
export const AURORA_GRID=Object.freeze({w:192,h:240,columns:16,rows:6,footX:96,footY:222});
const {w,h,columns,rows,footX,footY}=AURORA_GRID;
export const auroraAtlasVersion='r26';
const poseSheets=Object.freeze({walk:'walk',guard:'guard',windup:'guard',ready:'guard',attack:'strike',punch:'strike',kick:'strike',shove:'strike',down:'down',fall:'down',ground:'down',ko:'down',recover:'recover',recoil:'recoil',hit:'recoil',startle:'recoil',surprise:'recoil',stagger:'recoil',sit:'sit',seated:'sit','sip-seated':'sit',work:'work',serve:'work',talk:'talk',jump:'jump'});
export function validateAuroraAtlas(image){
 return !!image&&(image.naturalWidth??image.width)===w*columns&&(image.naturalHeight??image.height)===h*rows;
}
export function spriteCell(archetype,heading,{view='indoor',pose='idle',frame=0}={}){
 const row=AURORA_FAMILIES.indexOf(archetype);
 if(row<0)throw new RangeError('Unknown Aurora character: '+archetype);
 const direction=((Math.round(heading)%8)+8)%8;
 const overhead=view==='overhead',col=(overhead?8:0)+direction;
 return {x:w*col,y:h*row,w,h,footX,footY:overhead?h*.5:footY,row,col,state:poseSheets[pose]??(frame?'walk':'idle'),frame};
}
// Cached per-coat palette adjustment; preserve dark outlines, flesh, and detail.
const sheets=new WeakMap();
export function atlasCellCanvas(image,cell,variant){
 let memo=sheets.get(image);
 if(!memo){memo=new Map();sheets.set(image,memo);}
 const key=[cell.row,cell.col,variant].join(':');
 if(!memo.has(key)){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  const c=canvas.getContext('2d',{willReadFrequently:variant!==0});
  c.drawImage(image,cell.x,cell.y,w,h,0,0,w,h);
  if(variant){
   const b=c.getImageData(0,0,w,h),a=b.data;
   const shift=variant===1?[5,9,14]:variant===2?[15,5,-4]:variant===3?[-5,12,4]:[7,-5,9];
   // Cloth/accessories primarily lie below collar. Skin is not recolored even
   // on walking and attack cels where hands overlap the torso.
   for(let y=42;y<213;y++)for(let x=0;x<w;x++){
    const i=4*(y*w+x);if(a[i+3]<128)continue;
    const r=a[i],g=a[i+1],b=a[i+2],hi=Math.max(r,g,b);
    if(hi<34||hi>234||(r>g+18&&g>b+7&&r>92))continue;
    const strength=y<80?.67:1;
    for(let k=0;k<3;k++)a[i+k]+=Math.round(shift[k]*strength);
   }
   c.putImageData(b,0,0);
  }
  memo.set(key,canvas);
 }
 return memo.get(key);
}
export const AURORA_POSE_COLUMNS=8;
export function validateAuroraPoses(image){
 return !!image&&(image.naturalWidth??image.width)===w*AURORA_POSE_COLUMNS&&(image.naturalHeight??image.height)===h*rows;
}
function drawDepthStride(ctx,source,width,height,frame){
 // The front/rear view stays on its own art. Move the two actual boots
 // and trouser legs on alternating support/lift phases, not the whole sprite.
 const splitY=136,sx=width/w,sy=height/h;
 const phase=(frame-1)/8*Math.PI*2;
 const foot=Math.sin(phase),lift=Math.abs(foot),bob=lift*1.6*sy;
 const x=-width*.5,y=-footY*sy;
 ctx.drawImage(source,0,0,w,splitY+3,x,y-bob,width,(splitY+3)*sy);
 const z=[-foot,foot];
 for(const i of [+(foot>0),+(foot<=0)]){
  const shift=z[i],liftPx=Math.max(0,shift)*11;
  const swing=shift*3.1*(i?1:-1);
  ctx.drawImage(source,i*footX,splitY,footX,h-splitY,x+i*footX*sx+swing*sx,y+splitY*sy-bob,footX*sx,(h-splitY-liftPx)*sy+bob);
 }
}
export function drawAuroraSprite(ctx,bundle,archetype,dir,pose,frame,variant,{view='indoor',width=w,height=h,progress=0}={}){
 const cell=spriteCell(archetype,dir,{view,pose,frame});
 const side=(dir%8+8)%8,sweep=side>4?-1:1;
 const walk=cell.state==='walk'&&frame>0;
 const depthStride=walk&&[0,1,4,7].includes(side)&&view==='indoor';
 const sheet=bundle.walk;
 const useDepth=depthStride&&sheet&&(sheet.naturalWidth??sheet.width)===w*6&&(sheet.naturalHeight??sheet.height)===h*rows;
 // Render from distance, not time. Twelve ticks let the two contacts hold
 // briefly before the passing frame; the same cadence applies in every view.
 const cycle=[0,0,1,1,1,2,2,2,1,1,1,0];
 const stride=cycle[((frame+11)%12+12)%12];
 const authored={
  sit:side<=1||side===7?1:0,
  walk:depthStride?null:2+stride,
  down:pose==='fall'&&progress<.21?null:pose==='fall'&&progress<.82?5:6,
  recover:progress<.79?7:null
 }[cell.state];
 const usePose=view==='indoor'&&authored!=null&&validateAuroraPoses(bundle.poses);
 const moveCol=pose==='fall'&&progress<.21?3:{strike:pose==='kick'?2:1,recoil:3}[cell.state];
 const moves=bundle.moves;
 const useMove=!usePose&&view==='indoor'&&[2,3,5,6].includes(side)&&moveCol!=null&&moves
   &&(moves.naturalWidth??moves.width)===w*4&&(moves.naturalHeight??moves.height)===h*rows;
 const actual=useDepth?sheet:usePose?bundle.poses:useMove?moves:bundle[cell.state]??bundle.idle;
 if(!useDepth&&!usePose&&!useMove&&!validateAuroraAtlas(actual))return false;
 const depthCol=(side===4?0:3)+stride;
 const rect=useDepth?{...cell,col:depthCol,x:depthCol*w}:usePose?{...cell,col:authored,x:authored*w}:useMove?{...cell,col:moveCol,x:moveCol*w}:cell;
 const source=atlasCellCanvas(actual,rect,variant);
 ctx.imageSmoothingEnabled=false;
 const hasCel=actual!==bundle.idle;
 ctx.save();
 const k=height/h;
 ctx.translate(width*.5,height*(cell.footY/h));
 if(depthStride&&!useDepth){drawDepthStride(ctx,source,width,height,frame);ctx.restore();return true;}
 if(!hasCel&&view==='indoor'){
  const stride=frame?Math.sin(frame*Math.PI/4):0;
  if(cell.state==='walk'){ctx.translate(stride*1.6*k,-Math.abs(stride)*2.8*k);ctx.rotate(stride*.035*sweep);}
  else if(cell.state==='jump'){ctx.rotate(-.08*sweep);}
  else if(cell.state==='guard'){ctx.translate(0,3*k);ctx.rotate(-.08*sweep);}
  else if(cell.state==='strike'){ctx.translate(10*k*sweep,0);ctx.rotate(.16*sweep);}
  else if(cell.state==='recoil'){ctx.rotate(-.19*sweep);}
  else if(cell.state==='down'||cell.state==='recover'){if(pose!=='recover'||progress<.79){ctx.translate(-28*k*sweep,0);ctx.rotate((cell.state==='down'?1.36:.7)*sweep);}}
  else if(cell.state==='sit')ctx.scale(1,.70);
  else if(cell.state==='talk'||cell.state==='work')ctx.rotate((frame%2?1:-1)*.025);
 }
 if((useMove||usePose)&&sweep<0)ctx.scale(-1,1);
 if(usePose&&cell.state==='sit')ctx.translate(22*width/w,0);
 if((usePose||useDepth)&&walk)ctx.translate(0,-Math.abs(Math.sin(frame*Math.PI/6))*1.3*k);
 ctx.drawImage(source,-width*.5,-cell.footY*k,width,height);
 ctx.restore();return true;
}
