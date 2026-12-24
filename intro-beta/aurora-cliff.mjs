// One reversible, localized reveal. The sequence controller owns the camera and cut.
export function createAuroraCliff(B,scene,town,{minimal=false}={}){
 const elapsedLimit=3.65, door=town.destination, root=new B.TransformNode('Aurora — esterno dopo colazione',scene);
 root.parent=town.root;root.position.set(door.x,0,door.z);root.rotation.y=Math.PI;root.setEnabled(false);
 const M=B.MeshBuilder, color=h=>B.Color3.FromHexString(h);
 const surface=(name,hex)=>{
  const m=new B.StandardMaterial(name,scene);m.diffuseColor=color(hex);m.specularColor=new B.Color3(0,0,0);return m;
 };
 const attach=(mesh,mat,x,y,z,parent=root)=>{
  mesh.parent=parent;mesh.material=mat;mesh.position.set(x,y,z);mesh.isPickable=false;return mesh;
 };
 const box=(n,w,h,d,m,x,y,z,parent=root)=>attach(M.CreateBox(n,{width:w,height:h,depth:d},scene),m,x,y,z,parent);
 const flat=(n,w,d,m,x,y,z,parent=root)=>attach(M.CreateGround(n,{width:w,height:d},scene),m,x,y,z,parent);
 const dark=surface('Pietra squarciata','#262329'),edge=surface('Orlo di asfalto sollevato','#70615a');
 const seam=surface('Venatura anomala','#73545e'), seamGlow=color('#45313b');
 const rubbleA=surface('Calcinacci · cemento','#a69582'),rubbleB=surface('Calcinacci · mattone','#6e5347');
 const metal=surface('Ferro verniciato','#615248'),wood=surface('Lavagna capovolta','#3d3633');
 const brokenSign=surface('Cornice della lavagna','#947757'),chalk=surface('Tracce di gesso','#a59980');
 const yAt=z=>z> -1.32?.114:.036; // café sidewalk rises at world z=4.25.
 function ribbon(n,points,widths,mat,height=0,shift=0){
  const vertices=[],indices=[],normals=[];
  for(let i=0;i<points.length;i++){
   const [x,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;
   const ox=-dz/l,oz=dx/l,r=widths[i]*.5,y=yAt(z)+height;
   vertices.push(x+ox*(shift-r),y,z+oz*(shift-r),x+ox*(shift+r),y,z+oz*(shift+r));
   normals.push(0,1,0,0,1,0);
   if(i){const j=i*2;indices.push(j-2,j,j-1,j-1,j,j+1);}
  }
  const mesh=new B.Mesh(n,scene),data=new B.VertexData();
  data.positions=vertices;data.indices=indices;data.normals=normals;data.applyToMesh(mesh);
  mesh.parent=root;mesh.material=mat;mesh.isPickable=false;return mesh;
 }
 dark.backFaceCulling=edge.backFaceCulling=seam.backFaceCulling=false;
 const main=[[-5.7,-4.88],[-4.5,-4.2],[-3.92,-4.48],[-2.8,-3.3],[-1.88,-3.63],[-1.1,-2.84],[-.35,-2.74],[.43,-2.05],[1.14,-2.37],[1.77,-1.47],[2.67,-1.41],[3.16,-.87],[4.32,-.24]];
 ribbon('Faglia · bordo sollevato',main,[.015,.10,.08,.23,.16,.33,.23,.27,.15,.23,.11,.08,.015],edge,.018,.10);
 ribbon('Faglia · rottura principale',main,[.015,.13,.09,.28,.16,.34,.25,.31,.16,.27,.15,.12,.02],dark,.027);
 ribbon('Faglia · venatura fredda',main.slice(3,10),[.012,.025,.05,.033,.044,.032,.01],seam,.038);
 ribbon('Faglia · diramazione sul bordo',[[-2.8,-3.3],[-2.57,-2.73],[-3.02,-2.21],[-2.83,-1.74],[-3.29,-1.2]],[.16,.11,.075,.05,.01],dark,.031);
 ribbon('Faglia · diramazione verso il manto',[[-.35,-2.74],[.1,-3.5],[1.03,-3.88],[1.25,-4.55],[2.0,-5.1]],[.14,.11,.08,.05,.01],dark,.032);
 ribbon('Faglia · tratto all’incrocio',[[4.21,-.19],[5.01,-.81],[5.15,-1.55],[6.06,-2.41],[6.83,-2.43],[7.43,-3.09]],[.027,.12,.18,.16,.087,.014],dark,.030);
 const fragments=[
  [-4.6,-4.47,.36,.15,.28],[-4.17,-4.04,.21,.10,.17],[-2.65,-3.51,.48,.21,.29],[-2.37,-3.12,.15,.09,.16],
  [-2.18,-3.92,.26,.12,.16],[-1.06,-2.61,.39,.18,.28],[-.43,-2.48,.21,.13,.34],[-.39,-3.08,.22,.11,.15],
  [.55,-2.24,.31,.16,.18],[1.6,-2.72,.33,.14,.23],[2.45,-1.7,.43,.20,.36],[2.91,-1.14,.22,.09,.17],
  [3.89,-.62,.39,.16,.28],[4.38,.05,.26,.14,.21],[4.02,-.08,.15,.07,.17],[5.47,-2,.29,.12,.32],
  [5.87,-2.18,.13,.07,.22],[-2.05,-.8,.29,.11,.15],[-1.74,-.99,.19,.09,.14],[2.48,-.64,.15,.06,.12]
 ];
 fragments.forEach(([x,z,w,h,d],i)=>{
  const f=box('Frammento d’asfalto '+i,w,h,d,i%3?rubbleA:rubbleB,x,yAt(z)+h*.39,z);
  f.rotation.set(.13+(i%3)*.10,(i*2.39)%(Math.PI*2),-.23+(i%5)*.11);
 });
 // Fallen café A-board, facing the overhead camera. No edits to town signage.
 const board=new B.TransformNode('Lavagna caduta',scene);board.parent=root;
 board.position.set(-2.87,.29,-.58);board.rotation.set(.14,-.61,-.18);
 box('Telaio inclinato',.77,.095,1.31,brokenSign,0,0,0,board);
 flat('Pannello della lavagna',.65,1.10,wood,0,.053,.015,board);
 for(const [x,z,w] of [[-.08,.34,.32],[.03,.22,.41],[-.105,.06,.23],[-.035,-.09,.31]])
  flat('Scritta spezzata',w,.028,chalk,x,.059,z,board);
 box('Piede della lavagna',.061,.08,.83,metal,-.24,-.02,-.80,board);
 const pole=new B.TransformNode('Segnale di strada piegato',scene);pole.parent=root;
 pole.position.set(3.92,.25,-.9);pole.rotation.set(.21,1.17,.10);
 box('Asta fuori asse',.09,.09,1.78,metal,0,0,-.44,pole);
 box('Targa obliqua',.62,.085,.45,brokenSign,.018,.043,.29,pole);
 flat('Faccia della targa',.51,.36,wood,.018,.087,.29,pole);
 flat('Segno sbiadito della targa',.26,.048,chalk,.018,.093,.29,pole);
 // A small light pool where the sequence takes place, without touching shared lights.
 const warm=new B.PointLight('Aurora — luce di polvere',new B.Vector3(door.x-.9,3.8,door.z+3.1),scene);
 warm.diffuse=color('#ffb976');warm.specular=color('#ad7361');warm.range=12.4;warm.intensity=0;warm.setEnabled(false);
 const glow=(name,rgb,stops)=>{
  const tex=new B.DynamicTexture(name,{width:96,height:96},scene,false),ctx=tex.getContext();
  const g=ctx.createRadialGradient(48,48,1,48,48,46);
  for(const [at,a] of stops)g.addColorStop(at,`rgba(${rgb},${a})`);
  ctx.fillStyle=g;ctx.fillRect(0,0,96,96);tex.hasAlpha=true;tex.update();
  const m=new B.StandardMaterial(name,scene);m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;
  m.disableLighting=true;m.emissiveColor=new B.Color3(...rgb.split(',').map(s=>Number(s)/255));m.alpha=0;m.disableDepthWrite=true;return m;
 };
 const specs=[[-3.3,-4.2,8.4,4.0,.37,.11],[-.12,-2.63,9.3,4.9,.45,.17],[3.48,-2.51,7.75,4.35,.28,.23],[.88,-1.26,6.3,3.25,.25,.29]];
 const haze=specs.map(([x,z,w,d,a,y],i)=>{
  const m=glow('Nebbia radente '+i,i%2?'180,145,112':'152,122,105',[[0,.69],[.40,.41],[.76,.12],[1,0]]);
  const mesh=flat('Banco di polvere '+i,w,d,m,x,y,z);mesh.alphaIndex=i;
  return {x,z,a,y,mesh,m};
 });
 const smooth=p=>{const t=Math.max(0,Math.min(1,p));return t*t*(3-2*t);};
 let t=0,active=false;
 function pose(){
  const enter=minimal?1:smooth(t/.95),drift=minimal?0:t;
  warm.intensity=(minimal?.31:.10+.63*smooth((t-.35)/2.52));
  for(let i=0;i<haze.length;i++){
   const {x,z,a,y,mesh,m}=haze[i],k=(i+1)/haze.length,evap=minimal?0:smooth((t-1.6)/2.05);
   m.alpha=enter*a*(1-evap*.42);
   mesh.position.set(x+drift*(.13+k*.065),y+drift*.044,z-drift*(.06+i*.016));
   mesh.scaling.set(1+.12*drift,1,1+.07*drift);
  }
  seam.emissiveColor.copyFrom(seamGlow).scaleInPlace(minimal?.78:.49+.50*smooth((t-.22)/1.20));
 }
 function reset(){
  t=0;active=false;root.setEnabled(false);warm.setEnabled(false);warm.intensity=0;
  haze.forEach(({m})=>{m.alpha=0;});
 }
 function start(){
  t=0;active=true;root.setEnabled(true);warm.setEnabled(true);pose();
 }
 function update(dt){
  if(!active)return;
  t=Math.min(elapsedLimit,t+Math.max(0,Number.isFinite(dt)?dt:0));pose();
 }
 reset();
 return {root,reset,start,update};
}
