// Abstract arcade FX and hit tests in TwinVerse world coordinates.
export function createStreetShots(B,scene,root,findContact){
 const m=new B.StandardMaterial('Impulso arcade',scene);
 m.diffuseColor=B.Color3.FromHexString('#f6b865');
 m.emissiveColor=B.Color3.FromHexString('#ffd799');
 m.disableLighting=true;
 const pool=Array.from({length:6},(_,i)=>{
  const mesh=B.MeshBuilder.CreateBox('Impulso arcade '+i,{width:.13,height:.06,depth:.70},scene);
  mesh.parent=root;mesh.material=m;mesh.isPickable=false;mesh.setEnabled(false);
  return {mesh,age:0,flash:0};
 });
 let cooldown=0,serial=0,lastHit=null;
 function reset(){cooldown=0;serial=0;lastHit=null;for(const p of pool){p.age=p.flash=0;p.mesh.setEnabled(false);}}
 function fire(pos,depth,source='vehicle'){
  if(cooldown>0)return false;
  const p=pool.find(q=>q.age<=0&&q.flash<=0)??pool[0];
  const {yaw}=pos,dx=Math.sin(yaw),dz=Math.cos(yaw);
  Object.assign(p,{x:pos.x+dx*depth,z:pos.z+dz*depth,dx,dz,source,age:.53,flash:0});
  p.mesh.position.set(p.x,.60,p.z);p.mesh.rotation.y=yaw;p.mesh.scaling.set(1,1,1);p.mesh.setEnabled(true);
  cooldown=.22;serial++;return true;
 }
 function update(dt){
  cooldown=Math.max(0,cooldown-dt);
  for(const p of pool){
   if(p.flash>0){
    p.flash-=dt;
    if(p.flash<=0)p.mesh.setEnabled(false);
    else p.mesh.scaling.set(2.2,1.3,.28);
    continue;
   }
   if(p.age<=0)continue;
   p.age-=dt;
   if(p.age<=0){p.mesh.setEnabled(false);continue;}
   const range=22*dt,n=Math.max(1,Math.ceil(range/.18));
   for(let i=0;i<n;i++){
    p.x+=p.dx*range/n;p.z+=p.dz*range/n;
    const touch=findContact(p.x,p.z,p.source,{x:p.dx,z:p.dz});
    if(touch){p.age=0;p.flash=.095;lastHit=touch;break;}
   }
   p.mesh.position.set(p.x,.60,p.z);
  }
 }
 return {fire,update,reset,state:()=>({serial,lastHit})};
}
