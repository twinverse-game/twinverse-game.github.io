const DIRECTIONS=['N','NE','E','SE','S','SW','W','NW'];
const ACTIONS=['evy-grab','ign-grab','evy-receive','ign-receive','evy-hit','evy-down','evy-music','evy-attack','evy-ready'];
const stamp=()=>performance.now();
const screenSide=(n)=>n.facing==='left'?6:2;
function direction(world,Vec,n,track){
 const prev=track.prev;track.prev={x:n.x,z:n.z};let idx=track.dir??screenSide(n);
 if(n.anim==='Walk'&&prev){
  const dis=Math.hypot(n.x-prev.x,n.z-prev.z);
  if(dis>.0002 && dis<1.6){
    const a=world.projectWorldToScreen(new Vec(n.x,0,n.z));
    const b=world.projectWorldToScreen(new Vec(prev.x,0,prev.z));
    const dx=a.x-b.x,dy=a.y-b.y;
    if(Math.hypot(dx,dy)>.01){
      const angle=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
      const gap=Math.abs(((angle-idx*45+540)%360)-180);
      if(gap>25)idx=Math.round(angle/45)%8;
    }
  }
 }
 track.dir=idx;
 return n.viewMode==='side'?screenSide(n):idx;
}
function changeTexture(tex,track,signature,img,sw,sh,col,row,flip,flash){
 if(track.key===signature&&track.tex===tex)return;
 const {width:w,height:h}=tex.getSize(),ctx=tex.getContext();
 ctx.save();ctx.clearRect(0,0,w,h);ctx.imageSmoothingEnabled=false;
 if(flip){ctx.translate(w,0);ctx.scale(-1,1);}
 ctx.drawImage(img,col*sw,row*sh,sw,sh,0,0,w,h);
 if(flash){ctx.globalCompositeOperation='source-atop';ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(0,0,w,h);}
 ctx.restore();tex.update(true);track.key=signature;track.tex=tex;
}
export async function makeEvyArcade(){
 const img=async name=>{const i=new Image();i.src=new URL('./evy-arcade-r1-'+name+'.webp',import.meta.url);await i.decode();return i};
 const [idle,walk,action]=await Promise.all(['idle','walk','actions'].map(img));
 if(idle.width!==1720||idle.height!==373||walk.width!==1290||walk.height!==2984||action.width!==1400||action.height!==3357)throw Error('Evy atlas does not match');
 const records=new WeakMap();
 function render(world,Vec,id,n,tex){
  const evy=id==='Evy';
  if(evy&&world.evyExternalSheet&&world.evyExternalSheet!==world.builtInEvy2236Sheet)return false;
  if(!evy&&!n.arcadeGrapple)return false;
  if(!evy&&world.ignazioExternalSheet&&world.ignazioExternalSheet!==world.builtInIgnazio2236Sheet)return false;
  if(!records.has(world))records.set(world,{Evy:{},Ignazio:{}});
  const track=records.get(world)[id], idx=direction(world,Vec,n,track);
  const pose=n.arcadeGrapple;
  let mode=pose?.mode??(n.anim==='Down'?'evy-down':n.anim==='Hit'?'evy-hit':n.isTelegraphing?'evy-ready':n.anim==='Attack'?'evy-attack':n.anim==='Walk'?'walk':!n.hasFonembaloSlung?'evy-music':'idle');
  if(mode==='idle'&&n.viewMode==='side') track.dir=idx;
  const now=stamp();
  if(track.mode!==mode){track.since=now;track.mode=mode;}
  const elapsed=now-track.since;
  const moves=mode==='walk', still=mode==='idle', actionRow=ACTIONS.indexOf(mode);
  if(!moves&&!still&&actionRow<0)return false;
  const row=still?0:moves?idx:actionRow;
  const col=still?idx:moves?Math.floor(Math.max(0,n.animTime)*1000/88)%6:pose?Math.max(0,Math.min(3,Number(pose.frame)||0)):mode==='evy-music'?Math.floor(elapsed/145)%4:Math.min(3,Math.floor(elapsed/(mode==='evy-attack'?58:74)));
  const flip=!moves&&!still&&(pose?.facing??n.facing)==='left';
  changeTexture(tex,track,[mode,row,col,flip,n.hitFlash>.02].join('|'),still?idle:moves?walk:action,moves||still?215:350,373,col,row,flip,n.hitFlash>.02);
  if(evy)world.__evyArcadeScale=moves||still?1:350/215;
  else world.__ignArcadeScale=350/215;
  window.__twinVerseEvyFrame=evy?{mode,direction:DIRECTIONS[idx],frame:col}:window.__twinVerseEvyFrame;
  return true;
 }
 return {render};
}
