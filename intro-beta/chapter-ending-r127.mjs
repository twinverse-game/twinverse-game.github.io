import {paintMirrorSeam} from '../demo-6/assets/dimensional-mirror-seam.mjs';
// The sole retained artwork is the actual in-game opening path. The door
// shuts inside the scene and the browser erases the projected trace.
const clamp=t=>Math.max(0,Math.min(1,t));
export const CLOSE_START=1.89, CLOSE_END=2.92, ENDING_START=2.29, ENDING_END=8.05;
export function finaleOpen(open,t){
 const u=clamp((t-CLOSE_START)/(CLOSE_END-CLOSE_START));
 return open*(1-u*u*(3-2*u));
}
export function chapterFinale(scene){
 const overlay=scene.querySelector('#chapter-ending'),svg=overlay.querySelector('svg');
 const path=svg.querySelector('.ending-core'),logo=overlay.querySelector('#chapter-wordmark');
 const black=overlay.querySelector('.ending-black');
 let active=false,retained=null,frame=0,last=null,elapsed=0;
 const valid=points=>Array.isArray(points)&&points.length===4
   &&points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<8))
   &&points.slice(1).some(([x,y],i)=>Math.hypot(x-points[i][0],y-points[i][1])>.001);
 function paint(t){
  const w=scene.clientWidth,h=scene.clientHeight;
  black.style.opacity=String(clamp(t/.87));
  const title=clamp((t-4.61)/.64);
  logo.style.opacity=String(title);logo.style.visibility=title>0?'visible':'hidden';
  const alpha=clamp((t-.53)/.33)*clamp((4.08-t)/.60);
  if(!w||!h||!retained||alpha<=0){path.removeAttribute('d');return;}
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  const pts=retained.map(([x,y])=>[x*w,y*h]);
  const lengths=pts.slice(1).map(([x,y],i)=>Math.hypot(x-pts[i][0],y-pts[i][1]));
  let left=lengths.reduce((sum,n)=>sum+n,0)*(1-clamp((t-1.76)/2.30));
  if(left<=0){path.removeAttribute('d');return;}
  let d='M'+pts[0].join(' ');
  for(const [i,n] of lengths.entries()){
   if(left<=0)break;
   const [x,y]=pts[i],[ex,ey]=pts[i+1],u=n>0?clamp(left/n):1;
   d+='L'+(x+u*(ex-x))+' '+(y+u*(ey-y));left-=n;
  }
  path.setAttribute('d',d);path.setAttribute('opacity',String(alpha));
 }
 function tick(ts){
  if(!active)return;
  elapsed+=last===null?0:Math.min(.10,Math.max(0,(ts-last)/1000));
  last=ts;
  paint(elapsed);
  frame=elapsed<5.27?requestAnimationFrame(tick):0;
 }
 return {
  start(points){
   // The renderer can supply the actual seam a frame late. Do not lose it
   // just because the black overlay has already been mounted.
   if(valid(points))retained=points;
   if(active)return;
   active=true;elapsed=0;last=null;
   paint(0);overlay.hidden=false;scene.setAttribute('data-chapter-finale','');
   frame=requestAnimationFrame(tick);
  },
  reset(){
   if(frame)cancelAnimationFrame(frame);
   active=false;retained=null;frame=0;overlay.hidden=true;
   path.removeAttribute('d');path.removeAttribute('opacity');
   scene.removeAttribute('data-chapter-finale');
  }
 };
}

function riftProjection(stage,B,sx,sy){
 const root=stage.riftGroup;
 const v=(z,y)=>{const a=stage.projectWorldToScreen(new B.Vector3(root.position.x+Math.sin(root.rotation.y)*z,y,root.position.z+Math.cos(root.rotation.y)*z));return [a.x*sx,a.y*sy]};
 return v;
}
const incisionPoints=v=>[v(.74,2.7),v(-.74,2.7),v(-.74,.07),v(.74,.07)];
export function projectIncision(stage,B,sx,sy){return incisionPoints(riftProjection(stage,B,sx,sy));}
export function drawIncision(g,stage,B,sx,sy,t,w,h,opening=0,pulling=0){
 if(t<=0&&!pulling)return;
 const v=riftProjection(stage,B,sx,sy),path=incisionPoints(v);
 paintMirrorSeam(g,path,t,w,opening);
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
