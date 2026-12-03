const TAU=Math.PI*2;
const XZ=(x,z)=>({x,z});
const finite=Number.isFinite;
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const valid=p=>p&&finite(p.x)&&finite(p.z);
const DIR=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]];
const obstacleValue=(obstacle)=>{
 const p=obstacle?.bounds??obstacle;
 return [p?.minX,p?.maxX,p?.minZ,p?.maxZ].every(finite)&&p.minX<=p.maxX&&p.minZ<=p.maxZ?p:null;
};
class Heap{
 a=[];
 get size(){return this.a.length;}
 push(node){
  const a=this.a;let i=a.length;a.push(node);
  while(i>0){const p=(i-1)>>1;if(!(a[p].f>node.f))break;a[i]=a[p];i=p;}
  a[i]=node;
 }
 pop(){
  const a=this.a,root=a[0],tail=a.pop();
  if(!a.length)return root;
  let i=0;
  while(i*2+1<a.length){
   let c=i*2+1;if(c+1<a.length&&a[c+1].f<a[c].f)c++;
   if(a[c].f>=tail.f)break;a[i]=a[c];i=c;
  }
  a[i]=tail;return root;
 }
}
function segmentBox(a,b,o,clearance){
 let lo=0,hi=1;
 for(const [key,min,max] of [['x',o.minX-clearance,o.maxX+clearance],['z',o.minZ-clearance,o.maxZ+clearance]]){
  const dx=b[key]-a[key];
  if(Math.abs(dx)<1e-10){if(a[key]<min||a[key]>max)return false;continue}
  let l=(min-a[key])/dx,h=(max-a[key])/dx;if(l>h)[l,h]=[h,l];
  lo=Math.max(lo,l);hi=Math.min(hi,h);if(lo>hi)return false;
 }
 return true;
}

/**
 * Deterministic local arcade routing. Accepts the town's rectangular solids/props
 * and optional other vehicle boxes. A roadBias(x,z) is an optional nonnegative
 * off-road penalty, not a blocking predicate. Failed routes return null, never teleport.
 */
export function createAmbulanceRouter({bounds,solids=[],props=[],obstacles=[],cell=.5,radius=1.05,roadBias}={}){
 if(!bounds||![bounds.minX,bounds.maxX,bounds.minZ,bounds.maxZ].every(finite))throw TypeError('Finite town bounds required');
 cell=clamp(finite(cell)?cell:.5,.25,3);radius=Math.max(0,finite(radius)?radius:1.05);
 const nx=1+Math.floor((bounds.maxX-bounds.minX)/cell),nz=1+Math.floor((bounds.maxZ-bounds.minZ)/cell);
 if(nx<2||nz<2||nx*nz>160000)throw RangeError('Grid dimensions outside routing limits');
 const base=[...solids,...props,...obstacles].map(obstacleValue).filter(Boolean);
 const baseCache=new Int8Array(nx*nz);
 const openAt=(p,r)=>p.x>=bounds.minX+r&&p.x<=bounds.maxX-r&&p.z>=bounds.minZ+r&&p.z<=bounds.maxZ-r;
 const additional=options=>(options?.obstacles??[]).map(obstacleValue).filter(Boolean);
 const blocked=(p,list,r)=>list.some(o=>p.x>=o.minX-r&&p.x<=o.maxX+r&&p.z>=o.minZ-r&&p.z<=o.maxZ+r);
 const clearWith=(p,more,r)=>valid(p)&&openAt(p,r)&&!blocked(p,base,r)&&!blocked(p,more,r);
 const segmentWith=(a,b,more,r)=>openAt(a,r)&&openAt(b,r)&&!base.some(o=>segmentBox(a,b,o,r))&&!more.some(o=>segmentBox(a,b,o,r));
 const world=i=>XZ(bounds.minX+i%nx*cell,bounds.minZ+Math.floor(i/nx)*cell);
 const gridId=(x,z)=>z*nx+x;
 const gix=(x)=>clamp(Math.round((x-bounds.minX)/cell),0,nx-1);
 const giz=(z)=>clamp(Math.round((z-bounds.minZ)/cell),0,nz-1);
 const cost=(a,b)=>{
  const raw=roadBias?.((a.x+b.x)*.5,(a.z+b.z)*.5);
  return hypot(a,b)*(1+(finite(raw)?clamp(raw,0,20):0));
 };
 function search(start,goal,more,r){
  if(!clearWith(start,more,r)||!clearWith(goal,more,r))return null;
  if(hypot(start,goal)<1e-8)return [XZ(start.x,start.z)];
  if(!roadBias&&segmentWith(start,goal,more,r))return [XZ(start.x,start.z),XZ(goal.x,goal.z)];
  const occupied=new Int8Array(nx*nz);
  function walkable(i){
   if(occupied[i])return occupied[i]===1;
   const p=world(i);
   let staticOK;
   if(r===radius&&baseCache[i])staticOK=baseCache[i]===1;
   else{
    staticOK=openAt(p,r)&&!blocked(p,base,r);
    if(r===radius)baseCache[i]=staticOK?1:-1;
   }
   const ok=staticOK&&!blocked(p,more,r);occupied[i]=ok?1:-1;return ok;
  }
  const link=p=>{
   const x=gix(p.x),z=giz(p.z),possible=[];
   for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
    const a=x+dx,b=z+dz;if(a<0||b<0||a>=nx||b>=nz)continue;
    const i=gridId(a,b),q=world(i);
    if(walkable(i)&&segmentWith(p,q,more,r))possible.push([i,cost(p,q)]);
   }
   return possible;
  };
  const initial=link(start),sink=new Map(link(goal));if(!initial.length||!sink.size)return null;
  const g=new Float64Array(nx*nz).fill(Infinity),prev=new Int32Array(nx*nz).fill(-1),open=new Heap();
  for(const [i,d] of initial){g[i]=d;open.push({i,g:d,f:d+hypot(world(i),goal)});}
  let best=-1,bestCost=Infinity;
  while(open.size){
   const u=open.pop();
   if(u.g!==g[u.i])continue;
   if(u.f>=bestCost-1e-8)break;
   if(sink.has(u.i)){const d=u.g+sink.get(u.i);if(d<bestCost){best=u.i;bestCost=d;}}
   const ax=u.i%nx,az=Math.floor(u.i/nx),p=world(u.i);
   for(const [dx,dz] of DIR){
    const x=ax+dx,z=az+dz;if(x<0||z<0||x>=nx||z>=nz)continue;
    const i=gridId(x,z);if(!walkable(i))continue;
    // No cutting across the corner of touching buildings or other cars.
    if(dx&&dz&&(!walkable(gridId(x,az))||!walkable(gridId(ax,z))))continue;
    const q=world(i);if(!segmentWith(p,q,more,r))continue;
    const next=u.g+cost(p,q);if(next>=g[i]-1e-10)continue;
    g[i]=next;prev[i]=u.i;open.push({i,g:next,f:next+hypot(q,goal)});
   }
  }
  if(best<0)return null;
  const nodes=[XZ(goal.x,goal.z)];
  for(let i=best;i>=0;i=prev[i])nodes.push(world(i));
  nodes.push(XZ(start.x,start.z));nodes.reverse();
  const compact=[nodes[0]];
  for(let i=0;i<nodes.length-1;){
   let j=i+1;
   // Do not smooth away the road preference used by the search.
   for(let k=nodes.length-1;k>i+1;k--){
    if(roadBias&&Math.hypot(nodes[k].x-nodes[i].x,nodes[k].z-nodes[i].z)>2.05*cell)continue;
    if(segmentWith(nodes[i],nodes[k],more,r)){j=k;break;}
   }
   if(hypot(compact.at(-1),nodes[j])>1e-8)compact.push(nodes[j]);
   i=j;
  }
  return compact;
 }
 function isClear(point,opts={}){
  return clearWith(point,additional(opts),opts.radius??radius);
 }
 function isSegmentClear(a,b,opts={}){
  return valid(a)&&valid(b)&&segmentWith(a,b,additional(opts),opts.radius??radius);
 }
 function findPath(start,goal,opts={}){
  return valid(start)&&valid(goal)?search(start,goal,additional(opts),opts.radius??radius):null;
 }
 function findPickup(start,patient,opts={}){
  if(!valid(start)||!valid(patient))return null;
  const r=opts.radius??radius,more=additional(opts),halfLength=opts.halfLength??1.65;
  const candidates=[],initial=finite(start.yaw)?start.yaw:0;
  for(const fromPatient of opts.distances??[2.45,3.0,3.55,4.2,5.2,6.0]){
   if(fromPatient<=halfLength+.26)continue;
   for(let i=0;i<16;i++){
    const yaw=wrap(i*TAU/16),dx=Math.sin(yaw),dz=Math.cos(yaw);
    const p={x:patient.x+dx*fromPatient,z:patient.z+dz*fromPatient,yaw};
    const rear=XZ(p.x-dx*halfLength,p.z-dz*halfLength);
    const nose=XZ(p.x+dx*halfLength,p.z+dz*halfLength);
    const width=Math.min(r,opts.halfWidth??.91);
    if(!clearWith(p,more,r)||!segmentWith(rear,nose,more,width))continue;
    if(!segmentWith(rear,patient,more,.15))continue;
    const turn=Math.abs(wrap(yaw-initial));
    const road=roadBias?.(p.x,p.z)??0;
    candidates.push({p,rear,score:hypot(start,p)*.2+(fromPatient-2.45)*1.6+turn*.12+Math.max(0,road)*1.4});
   }
  }
  candidates.sort((a,b)=>a.score-b.score);
  const pr=opts.patientRadius??.26;
  const avoidPatient=pr>0?[...more,{minX:patient.x-pr,maxX:patient.x+pr,minZ:patient.z-pr,maxZ:patient.z+pr}]:more;
  for(const c of candidates.slice(0,opts.maxCandidates??20)){
   const path=search(start,c.p,avoidPatient,r);
   if(path)return {...c.p,path,rear:c.rear};
  }
  return null;
 }
 return {findPath,findPickup,isClear,isSegmentClear};
}

/** Follow a route continuously, including short bounded steering animations at turns. */
export function createRouteFollower(start,{speed=5.1,turnRate=5.8,reached=.0001}={}){
 if(!valid(start))throw TypeError('A continuous starting position is required');
 let path=[],index=0,goalYaw=null;
 const follower={
  x:start.x,z:start.z,yaw:finite(start.yaw)?wrap(start.yaw):0,speed,done:true,
  setPath(points,goalHeading=null){
   if(!Array.isArray(points)||!points.length||!points.every(valid)){path=[];this.done=true;return this;}
   path=points.map(p=>XZ(p.x,p.z));index=0;goalYaw=finite(goalHeading)?wrap(goalHeading):null;this.done=false;
   return this;
  },
  step(dt,canAdvance){
   let remaining=clamp(finite(dt)?dt:0,0,.18);
   while(remaining>1e-5&&!this.done){
    const next=path[index],distance=next?hypot(this,next):0;
    if(next&&distance<=reached){index++;continue;}
    const aim=next?Math.atan2(next.x-this.x,next.z-this.z):goalYaw;
    const angle=aim===null?0:wrap(aim-this.yaw);
    if(Math.abs(angle)>.035){
     const t=Math.min(remaining,Math.abs(angle)/turnRate);
     const desired=wrap(this.yaw+Math.sign(angle)*turnRate*t);
     if(canAdvance&&!canAdvance(this.x,this.z,desired))return this;
     this.yaw=desired;remaining-=t;
     continue;
    }
    if(!next){this.done=true;break;}
    const travel=Math.min(distance,speed*remaining);
    const x=this.x+(next.x-this.x)*travel/distance,z=this.z+(next.z-this.z)*travel/distance;
    if(canAdvance&&!canAdvance(x,z,this.yaw))return this;
    this.x=x;this.z=z;remaining-=travel/speed;
   }
   return this;
  }
 };
 return follower;
}
