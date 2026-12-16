// Alternate full-body cels matching the original seated and standing artwork.
// The static endpoints remain the approved figures in night-ground-figures.
const poseSheet=new Image();
poseSheet.src=new URL('./expert-motion-r101.webp',import.meta.url).href;
const cell=[192,304];
const ascent=[[60,87,-2],[62,102,-1],[67,110,0]];
const descent=[[66,108,0],[63,97,0],[60,88,0]];
export const EXPERT_RISE_SECONDS=1.05, EXPERT_SIT_SECONDS=1.05;

export function expertPoseAt(riseAge,sitAge){
 if(sitAge!=null){
  if(sitAge>=EXPERT_SIT_SECONDS)return {frame:null,x:180,standing:false};
  const u=Math.max(0,sitAge)/EXPERT_SIT_SECONDS;
  const i=u<.34?0:u<.68?1:2;
  return {frame:3+i,x:193-13*u,standing:true};
 }
 if(riseAge==null||riseAge<=0)return {frame:null,x:180,standing:false};
 if(riseAge>=EXPERT_RISE_SECONDS)return {frame:null,x:193,standing:true};
 const u=riseAge/EXPERT_RISE_SECONDS;
 const i=u<.34?0:u<.68?1:2;
 return {frame:i,x:180+13*u,standing:u>.5};
}

export function paintExpertMotion(g,pose,y){
 if(pose.frame===null||!poseSheet.complete||!poseSheet.naturalWidth)return false;
 const [w,h,dx]=(pose.frame<3?ascent:descent)[pose.frame%3];
 // Baseline matches the feet in both source poses, and the bench occludes
 // the foreground in the very same layer as in the original frames.
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(poseSheet,cell[0]*pose.frame+6,8,180,292,pose.x-w/2+dx,y-3-h,w,h);
 g.restore();return true;
}
