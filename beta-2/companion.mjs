/** Companion moves in world space with her own position, intent, cadence and route.
 * No per-frame positional correction to the player. A short catch-up route is only
 * chosen if separated or when the player enters a different part of a room. */
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
export const roomBlocked=(x,y)=>(y<329&&x<370)||(y<318&&x>680)||(x>457&&x<555&&y>274&&y<343)||(x>575&&x<618&&y<314)||(x>674&&x<746&&y<327)||(x>337&&x<409&&y>394&&y<448);
export const createCompanion=(x,y)=>({x,y,face:1,walk:0,vx:0,vy:0,wait:.35,clock:0,target:null,route:[],replan:0});
function navPath(from,to,bounds,blocked){
 const [xmin,xmax,ymin,ymax]=bounds,step=12, cols=Math.ceil((xmax-xmin)/step)+1,rows=Math.ceil((ymax-ymin)/step)+1;
 const pos=i=>[xmin+(i%cols)*step, ymin+Math.floor(i/cols)*step].map((v,n)=>clamp(v,n?ymin:xmin,n?ymax:xmax));
 const cell=(x,y)=>clamp(Math.round((x-xmin)/step),0,cols-1)+cols*clamp(Math.round((y-ymin)/step),0,rows-1);
 const allowed=i=>!blocked(...pos(i));
 const nearest=(x,y)=>{const start=cell(x,y);if(allowed(start))return start;let best=-1,d=Infinity;for(let i=0;i<cols*rows;i++)if(allowed(i)){let p=pos(i),m=Math.hypot(p[0]-x,p[1]-y);if(m<d){best=i;d=m}}return best};
 const a=nearest(from.x,from.y),b=nearest(to.x,to.y);if(a<0||b<0)return [];
 const parents=new Int32Array(cols*rows);parents.fill(-2);parents[a]=-1;let q=[a],h=0;
 while(h<q.length&&parents[b]===-2){const n=q[h++];for(const d of [1,-1,cols,-cols]){const k=n+d;if(k<0||k>=parents.length||parents[k]!==-2||(Math.abs(d)===1&&Math.floor(k/cols)!==Math.floor(n/cols))||!allowed(k))continue;parents[k]=n;q.push(k);}}
 if(parents[b]===-2)return [];
 const out=[];for(let n=b;n!==a&&n>=0;n=parents[n])out.push(pos(n));return out.reverse().map(([x,y])=>({x,y}));
}
export function stepCompanion(c,hero,dt,{bounds=[40,915,396,509],blocked=null,frozen=false,room=false}={}){
 if(!c||!hero)return;
 dt=clamp(dt,0,.065);c.clock+=dt;c.replan=Math.max(0,c.replan-dt);
 const [xmin,xmax,ymin,ymax]=bounds;
 if(frozen){c.walk=0;c.vx=c.vy=0;return;}
 const gap=Math.hypot(c.x-hero.x,(c.y-hero.y)*1.3);
 const standing=c.target&&Math.hypot(c.target.x-c.x,c.target.y-c.y)<11;
 if(c.wait>0)c.wait-=dt;
 // She holds her own spot while close to Ignazio, turns towards him,
 // and only follows once needed. Avoid stepping onto him.
 if((!c.target||standing||c.replan<=0&&gap>165)&&c.wait<=0&&(gap>102||gap<30||standing)){
  if(gap>102||gap<30){
   const side=c.x<hero.x?-1:1;
   let options=[{x:hero.x+side*64,y:hero.y+25},{x:hero.x-side*70,y:hero.y+23},{x:hero.x+side*58,y:hero.y-26},{x:hero.x,y:hero.y+53}].map(p=>({x:clamp(p.x,xmin+5,xmax-5),y:clamp(p.y,ymin+5,ymax-5)})).filter(p=>!blocked?.(p.x,p.y)&&Math.hypot(p.x-hero.x,(p.y-hero.y)*1.3)>35);
   options.sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y));
   c.target=options[0]??null;c.route=c.target&&blocked?navPath(c,c.target,bounds,blocked):[];c.replan=.7;
  }else{c.target=null;c.route=[];c.wait=.7;}
 }
 if(!c.target||standing){c.vx=c.vy=0;c.walk=0;c.face=hero.x<c.x?-1:1;return;}
 let p=c.route[0]??c.target,dx=p.x-c.x,dy=p.y-c.y,d=Math.hypot(dx,dy);
 if(d<5&&c.route.length){c.route.shift();p=c.route[0]??c.target;dx=p.x-c.x;dy=p.y-c.y;d=Math.hypot(dx,dy);}
 if(d<3){c.walk=0;c.target=null;c.wait=.4;return;}
 const sp=gap>190?172:room?95:125,dxm=dx/d*Math.min(sp*dt,d),dym=dy/d*Math.min(sp*dt,d);
 const nx=clamp(c.x+dxm,xmin,xmax),ny=clamp(c.y+dym,ymin,ymax);
 if(blocked?.(nx,ny)){c.target=null;c.route=[];c.wait=.25;c.walk=0;return;}
 c.x=nx;c.y=ny;c.vx=dxm/Math.max(.001,dt);c.vy=dym/Math.max(.001,dt);if(Math.abs(dxm)>.18)c.face=dxm>0?1:-1;c.walk+=dt;
}
