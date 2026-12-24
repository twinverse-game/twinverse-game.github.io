const TAU=Math.PI*2;
const routeInfo=new WeakMap();
// Worker plans are plain data. Current vehicles and walls are still checked
// by the follower's live collision predicate every time the ambulance moves.
export function exportRouteMotion(path){
 const q=routeInfo.get(path);
 return q?.motion?{motion:q.motion,start:q.start,yaw:q.yaw,turnRadius:q.turnRadius}:null;
}
export function attachRouteMotion(path,plan){
 if(!path||!Array.isArray(plan?.motion))return null;
 routeInfo.set(path,plan);return path;
}
const XZ=(x,z)=>({x,z});
const finite=Number.isFinite;
const hypot=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const wrap=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const valid=p=>p&&finite(p.x)&&finite(p.z);
const moveAllowed=value=>value===true||value?.blocked===false;
const DIR=[[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]];
const obstacleValue=(obstacle)=>{
 const p=obstacle?.bounds??obstacle;
 return [p?.minX,p?.maxX,p?.minZ,p?.maxZ].every(finite)&&p.minX<=p.maxX&&p.minZ<=p.maxZ?p:null;
};
const finish=steps=>{for(;;){const state=steps.next();if(state.done)return state.value;}};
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
function overlapsPose(x,z,s,c,w,l,o){
 const bx=(o.minX+o.maxX)*.5,bz=(o.minZ+o.maxZ)*.5,bw=(o.maxX-o.minX)*.5,bl=(o.maxZ-o.minZ)*.5;
 const dx=bx-x,dz=bz-z,as=Math.abs(s),ac=Math.abs(c);
 return Math.abs(dx)<=bw+w*ac+l*as&&Math.abs(dz)<=bl+w*as+l*ac&&
  Math.abs(dx*c-dz*s)<=w+bw*ac+bl*as&&Math.abs(dx*s+dz*c)<=l+bw*as+bl*ac;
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
 cell=clamp(finite(cell)?cell:.5,.25,15);radius=Math.max(0,finite(radius)?radius:1.05);
 const nx=1+Math.floor((bounds.maxX-bounds.minX)/cell),nz=1+Math.floor((bounds.maxZ-bounds.minZ)/cell);
 if(nx<2||nz<2||nx*nz>160000)throw RangeError('Grid dimensions outside routing limits');
 const base=[...solids,...props,...obstacles].map(obstacleValue).filter(Boolean);
 // The original compact district could scan every rectangle per A* edge.
 // On the OSM city that is millions of unnecessary rectangle tests. Bucket
 // static geometry once for identical exact intersections on local candidates.
 const bucketSize=8,buckets=new Map();
 const cellKey=(x,z)=>x+','+z;
 for(const o of base)for(let z=Math.floor(o.minZ/bucketSize);z<=Math.floor(o.maxZ/bucketSize);z++)for(let x=Math.floor(o.minX/bucketSize);x<=Math.floor(o.maxX/bucketSize);x++){
  const key=cellKey(x,z),bin=buckets.get(key);if(bin)bin.push(o);else buckets.set(key,[o]);
 }
 function nearby(x1,z1,x2,z2){
  const seen=new Set();for(let z=Math.floor(z1/bucketSize);z<=Math.floor(z2/bucketSize);z++)for(let x=Math.floor(x1/bucketSize);x<=Math.floor(x2/bucketSize);x++)for(const o of buckets.get(cellKey(x,z))??[])seen.add(o);return seen;
 }
 const basePoint=(p,r)=>nearby(p.x-r,p.z-r,p.x+r,p.z+r);
 const baseSegment=(a,b,r)=>nearby(Math.min(a.x,b.x)-r,Math.min(a.z,b.z)-r,Math.max(a.x,b.x)+r,Math.max(a.z,b.z)+r);
 const any=(list,test)=>{for(const o of list)if(test(o))return true;return false;};
 const baseCache=new Int8Array(nx*nz);
 const openAt=(p,r)=>p.x>=bounds.minX+r&&p.x<=bounds.maxX-r&&p.z>=bounds.minZ+r&&p.z<=bounds.maxZ-r;
 const additional=options=>(options?.obstacles??[]).map(obstacleValue).filter(Boolean);
 const blocked=(p,list,r)=>any(list,o=>p.x>=o.minX-r&&p.x<=o.maxX+r&&p.z>=o.minZ-r&&p.z<=o.maxZ+r);
 const clearWith=(p,more,r)=>valid(p)&&openAt(p,r)&&!blocked(p,basePoint(p,r),r)&&!blocked(p,more,r);
 const segmentWith=(a,b,more,r)=>openAt(a,r)&&openAt(b,r)&&!any(baseSegment(a,b,r),o=>segmentBox(a,b,o,r))&&!more.some(o=>segmentBox(a,b,o,r));
 function* attachMotion(path,start,goal,more,r,opts){
  const halfWidth=opts.halfWidth??.905,halfLength=opts.halfLength??2.015,turnRadius=opts.turnRadius??1.55;
  const hasYaw=finite(start.yaw)&&finite(goal.yaw);
  const can=(x,z,yaw)=>{
   if(!clearWith({x,z},more,r))return false;
   if(!finite(yaw))return true;
   const s=Math.sin(yaw),c=Math.cos(yaw),rx=halfWidth*Math.abs(c)+halfLength*Math.abs(s),rz=halfWidth*Math.abs(s)+halfLength*Math.abs(c);
   if(x-rx<bounds.minX||x+rx>bounds.maxX||z-rz<bounds.minZ||z+rz>bounds.maxZ)return false;
   return !any(nearby(x-rx,z-rz,x+rx,z+rz),o=>overlapsPose(x,z,s,c,halfWidth,halfLength,o))&&!more.some(o=>overlapsPose(x,z,s,c,halfWidth,halfLength,o));
  };
  if(!hasYaw){routeInfo.set(path,{can});return true;}
  const planCan=(x,z,yaw)=>can(x,z,yaw)&&(!opts.canPose||moveAllowed(opts.canPose(x,z,yaw)));
  if(!planCan(goal.x,goal.z,goal.yaw))return false;
  const motion=yield* buildManeuvers(start,path,goal.yaw,planCan,turnRadius);
  if(!motion)return false;
  routeInfo.set(path,{can,motion,start:{...start},yaw:goal.yaw,turnRadius});
  return true;
 }
 const world=i=>XZ(bounds.minX+i%nx*cell,bounds.minZ+Math.floor(i/nx)*cell);
 const gridId=(x,z)=>z*nx+x;
 const gix=(x)=>clamp(Math.round((x-bounds.minX)/cell),0,nx-1);
 const giz=(z)=>clamp(Math.round((z-bounds.minZ)/cell),0,nz-1);
 const cost=(a,b)=>{
  const raw=roadBias?.((a.x+b.x)*.5,(a.z+b.z)*.5);
  return hypot(a,b)*(1+(finite(raw)?clamp(raw,0,20):0));
 };
 function* search(start,goal,more,r){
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
    staticOK=openAt(p,r)&&!blocked(p,basePoint(p,r),r);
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
   yield;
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
    if((k&15)===0)yield;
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
 function* pathSteps(start,goal,opts={}){
  if(!valid(start)||!valid(goal))return null;
  const more=additional(opts),r=opts.radius??radius;
  const path=yield* search(start,goal,more,r);
  if(path&&(yield* attachMotion(path,start,goal,more,r,opts)))return path;
  // In a narrow pickup lane the safe entrance may leave no forward exit.
  // Back out on the already validated arrival trajectory for at most 30 m,
  // then compute a new forward route. Every reversed pose remains collision checked.
  const arrival=opts.egress;
  if(!Array.isArray(arrival?.motion)||!arrival.motion.length||!arrival.start)return null;
  const outgoing=[arrival.start,...arrival.motion],end=outgoing.at(-1);
  if(hypot(start,end)>.12||Math.abs(wrap(start.yaw-end.yaw))>.07)return null;
  const prefix=[],thresholds=[4,8,14,20,30];let length=0,next=0;
  for(let i=outgoing.length-1;i>0&&next<thresholds.length;i--){
   yield;const a=outgoing[i],b=outgoing[i-1];length+=hypot(a,b);
   if(length>31||!segmentWith(a,b,more,r)||opts.canPose&&!moveAllowed(opts.canPose(b.x,b.z,b.yaw)))break;
   prefix.push({x:b.x,z:b.z,yaw:b.yaw,direction:-(a.direction??1)});
   if(length<thresholds[next])continue;next++;
   const suffix=yield* search(b,goal,more,r);
   if(!suffix||!(yield* attachMotion(suffix,b,goal,more,r,opts)))continue;
   const plan=routeInfo.get(suffix);if(!plan?.motion)continue;
   const joined=[XZ(start.x,start.z),XZ(b.x,b.z),...suffix.slice(1)];
   routeInfo.set(joined,{...plan,start:{...start},motion:prefix.concat(plan.motion)});return joined;
  }
  return null;
 }
 function* pickupSteps(start,patient,opts={}){
  if(!valid(start)||!valid(patient))return null;
  const r=opts.radius??radius,more=additional(opts),halfLength=opts.halfLength??1.65;
  const candidates=[],initial=finite(start.yaw)?start.yaw:0;
  for(const fromPatient of opts.distances??[2.45,3.0,3.55,4.2,5.2,6.0]){
   if(fromPatient<=halfLength+.26)continue;
   for(let i=0;i<16;i++){
    yield;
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
   const path=yield* search(start,c.p,avoidPatient,r);
   if(path&&(yield* attachMotion(path,start,c.p,avoidPatient,r,opts)))return {...c.p,path,rear:c.rear};
  }
  return null;
 }
 return {pathSteps,pickupSteps,findPath:(...a)=>finish(pathSteps(...a)),findPickup:(...a)=>finish(pickupSteps(...a)),isClear,isSegmentClear};
}

function calcPose(a,d,k){
 const yaw=wrap(a.yaw+k*d);
 return k===0?{x:a.x+Math.sin(yaw)*d,z:a.z+Math.cos(yaw)*d,yaw}:
  {x:a.x+(Math.cos(a.yaw)-Math.cos(yaw))/k,z:a.z+(Math.sin(yaw)-Math.sin(a.yaw))/k,yaw};
}

function traversable(a,b,can){
 if(!can(b.x,b.z,b.yaw))return false;
 const dy=wrap(b.yaw-a.yaw);
 for(const t of [.1,.2,.3,.4,.5,.6,.7,.8,.9])
  if(!can(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,wrap(a.yaw+dy*t)))return false;
 return true;
}
function* cubicConnector(a,b,can,limit,radius,reverseLimit){
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
 if(d<.05)return null;
 const abx=Math.sin(a.yaw),abz=Math.cos(a.yaw),bbx=Math.sin(b.yaw),bbz=Math.cos(b.yaw);
 let best=null,bestCost=Infinity;
 for(const direction of reverseLimit>0?[1,-1]:[1]){
  if((abx*dx+abz*dz)*direction<-.64*d&&(bbx*dx+bbz*dz)*direction<-.64*d)continue;
  for(const scale of [.34,.52,.76,1.08]){
   const h=Math.max(radius*.5,d*scale)*direction;
   const bx=a.x+abx*h,bz=a.z+abz*h,cx=b.x-bbx*h,cz=b.z-bbz*h;
   const curve=[],pieces=Math.ceil((d+Math.abs(h)*2)/.21);
   let last=a,run=0,ok=true;
   for(let i=1;i<=pieces;i++){
    if((i&7)===1)yield;
    const t=i/pieces,u=1-t;
    const px=u*u*u*a.x+3*u*u*t*bx+3*u*t*t*cx+t*t*t*b.x;
    const pz=u*u*u*a.z+3*u*u*t*bz+3*u*t*t*cz+t*t*t*b.z;
    const vx=(bx-a.x)*u*u+2*(cx-bx)*u*t+(b.x-cx)*t*t;
    const vz=(bz-a.z)*u*u+2*(cz-bz)*u*t+(b.z-cz)*t*t;
    if(vx*vx+vz*vz<1e-8){ok=false;break}
    const yaw=i===pieces?b.yaw:wrap(Math.atan2(vx*direction,vz*direction));
    const step=hypot(last,{x:px,z:pz});
    if(Math.abs(wrap(yaw-last.yaw))>limit*step+.006||!traversable(last,{x:px,z:pz,yaw},can)){ok=false;break}
    run+=step;if(direction<0&&run>reverseLimit+1e-8){ok=false;break;}last={x:px,z:pz,yaw,direction};curve.push(last);
   }
   const cost=run*(direction<0?3.5:1);
   if(ok&&cost<bestCost){best=curve;bestCost=cost;}
  }
 }
 return best;
}
function* buildManeuvers(start,guide,goalYaw,can,radius){
 const last=guide.at(-1);
 const goal={...last,yaw:finite(goalYaw)?goalYaw:Math.atan2(last.x-(guide.at(-2)??start).x,last.z-(guide.at(-2)??start).z)};
 if(hypot(start,goal)<=1e-6&&Math.abs(wrap(start.yaw-goal.yaw))<.035)return [];
 const move=.75,curv=1/radius;
 const roads=[];
 for(let i=1;i<guide.length;i++){
  const a=guide[i-1],b=guide[i],len=hypot(a,b);
  if(len>1e-8)roads.push({a,b,len,remain:0});
 }
 for(let i=roads.length-2;i>=0;i--)roads[i].remain=roads[i+1].remain+roads[i+1].len;
 const heuristic=(p)=>{
  const raw=hypot(p,goal);
  if(!roads.length)return raw;
  let best=Infinity,rest=raw;
  for(const r of roads){
   const t=clamp(((p.x-r.a.x)*(r.b.x-r.a.x)+(p.z-r.a.z)*(r.b.z-r.a.z))/(r.len*r.len),0,1);
   const from=Math.hypot(p.x-r.a.x-t*(r.b.x-r.a.x),p.z-r.a.z-t*(r.b.z-r.a.z));
   if(from<best){best=from;rest=r.remain+r.len*(1-t);}
  }
  return Math.max(raw,(best*.93+rest)*.95)+.34*Math.abs(wrap(goal.yaw-p.yaw));
 };
 // First pass absolutely prefers forward turns; reverse is a bounded low-speed fallback.
 function* search(reverseMax){
 const heap=new Heap(),seen=new Map();
 const key=(p,gear)=>[Math.round(p.x/.48),Math.round(p.z/.48),Math.round(p.yaw*22/Math.PI),gear,p.backRun??0].join(',');
 const initial={...start,yaw:start.yaw??0,g:0,f:1.55*heuristic(start),last:null,gear:0,backRun:0,backTotal:0};
 heap.push(initial);seen.set(key(initial,initial.gear),0);
 for(let iterations=0;heap.size&&iterations<(reverseMax?20000:5500);iterations++){
  yield;
  const p=heap.pop();
  if(p.g!==seen.get(key(p,p.gear)))continue;
  if(hypot(p,goal)<7.8){
   const join=yield* cubicConnector(p,goal,can,curv*1.1,radius,Math.max(0,Math.min(reverseMax-p.backRun*move,reverseMax*2.6-p.backTotal*move)));
   if(join){
    const chain=[];
    for(let n=p;n.last;n=n.last)chain.push(n);
    const out=[];
    for(const n of chain.reverse())for(let j=1;j<=4;j++)out.push({...calcPose(n.last,n.gear*move*j/4,n.k),direction:n.gear});
    return out.concat(join);
   }
  }
  for(const gear of reverseMax?[1,-1]:[1])for(const k of [0,curv,-curv]){
   const backRun=gear<0?p.backRun+1:0,backTotal=p.backTotal+(gear<0?1:0);
   if(backRun*move>reverseMax+1e-8||backTotal*move>reverseMax*2.6+1e-8)continue;
   let ok=true;let p2,prior=p;
   for(let j=1;j<=4;j++){
    p2=calcPose(p,gear*move*j/4,k);
    if(!traversable(prior,p2,can)){ok=false;break;}
    prior=p2;
   }
   if(!ok)continue;
   const g=p.g+move*(gear===1?1:3.5)+(p.gear&&p.gear!==gear?1.2:0)+(k?.025:0);
   p2.backRun=backRun;p2.backTotal=backTotal;
   const id=key(p2,gear);
   if(g>=(seen.get(id)??Infinity)-1e-8)continue;
   seen.set(id,g);
   heap.push({...p2,g,f:g+heuristic(p2)*1.48,last:p,gear,k});
  }
 }
 return null;
 };
 return (yield* search(0))??(yield* search(2.25))??(yield* search(3.75));
}

/** Kinematic forward/reverse arcs: orientation changes travel with the chassis. */
export function createRouteFollower(start,{speed=5.1,reverseSpeed=3.0,radius=1.55}={}){
 if(!valid(start))throw TypeError('A continuous starting position is required');
 speed=Math.max(.2,finite(speed)?speed:5.1);
 reverseSpeed=Math.max(.2,finite(reverseSpeed)?reverseSpeed:3);
 radius=Math.max(.8,finite(radius)?radius:1.55);
 let motion=[],index=0,progress=0,from=null,collision=null;
 const follower={
  x:start.x,z:start.z,yaw:finite(start.yaw)?wrap(start.yaw):0,speed,done:true,failed:false,blocked:false,gear:0,
  setPath(points,goalHeading=null){
   index=0;progress=0;this.gear=0;this.failed=false;this.blocked=false;
   from={x:this.x,z:this.z,yaw:this.yaw};
   if(!Array.isArray(points)||!points.length||!points.every(valid)){motion=[];this.done=true;return this;}
   const plan=routeInfo.get(points);
   collision=plan?.can;
   motion=plan?.motion&&plan.turnRadius===radius&&hypot(from,plan.start)<1e-5&&
     Math.abs(wrap(from.yaw-plan.start.yaw))<1e-5&&Math.abs(wrap(goalHeading-plan.yaw))<1e-5?
     plan.motion:finish(buildManeuvers(from,points,goalHeading,collision??(()=>true),radius));
   this.failed=!motion;
   this.done=!!motion&&!motion.length;
   return this;
  },
  step(dt,canAdvance){
   this.blocked=false;
   const safe=(x,z,yaw)=>(!collision||collision(x,z,yaw))&&(!canAdvance||moveAllowed(canAdvance(x,z,yaw)));
   let remaining=clamp(finite(dt)?dt:0,0,.18);
   while(remaining>1e-7&&!this.done&&motion){
    const next=motion[index];
    if(!next){if(!safe(this.x,this.z,this.yaw)){this.blocked=true;this.gear=0;break;}this.done=true;this.gear=0;break;}
    const len=hypot(from,next);
    if(len<1e-8){from=next;index++;progress=0;continue;}
    const pace=next.direction<0?Math.min(speed,reverseSpeed):speed;
    const travel=Math.min(len-progress,pace*remaining);
    const t=(progress+travel)/len;
    const x=from.x+(next.x-from.x)*t,z=from.z+(next.z-from.z)*t,yaw=wrap(from.yaw+wrap(next.yaw-from.yaw)*t);
    if(!safe(x,z,yaw)){this.blocked=true;this.gear=0;return this;}
    this.x=x;this.z=z;this.yaw=yaw;this.gear=next.direction;
    progress+=travel;remaining-=travel/pace;
    if(progress>=len-1e-8){from=next;index++;progress=0;}
   }
   return this;
  }
 };
 return follower;
}
