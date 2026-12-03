/** Compact 1990s/2000s Italian district, +Z north; all dimensions in world metres. */
export function createNeighborhood(B,scene){
 const root=new B.TransformNode('Quartiere Aurora',scene),solids=[],decor=[],parked=[];
 const bounds={minX:-32,maxX:32,minZ:-29,maxZ:29};
 const spawn={x:-13,z:-5.4},destination={x:13,z:5.5,label:'Caffè Aurora',park:{x:12,z:2.84}};
 const staticBatches=new Map(), TAU=Math.PI*2;
 let seq=0,seed=7871;
 const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const C=n=>B.Color3.FromHexString(n);
 const material=(name,base,emission,texture)=>{
  const m=new B.StandardMaterial(name,scene);m.diffuseColor=C(base);
  m.specularColor=B.Color3.Black();if(emission)m.emissiveColor=C(emission);
  if(texture){m.diffuseTexture=texture;m.emissiveTexture=texture;m.emissiveColor=new B.Color3(.16,.16,.16);}
  return m;
 };
 const batch=(mesh,m)=>{
  mesh.material=m;mesh.isPickable=false;
  if(!staticBatches.has(m))staticBatches.set(m,[]);
  staticBatches.get(m).push(mesh);return mesh;
 };
 const box=(name,x,y,z,w,h,d,m,parent)=>{
  const o=B.MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);
  o.position.set(x,y,z);
  if(parent){o.parent=parent;o.material=m;o.isPickable=false;return o}
  return batch(o,m);
 };
 const bx=(x,y,z,w,h,d,m)=>box('District part '+seq++,x,y,z,w,h,d,m);
 const flat=(x,z,w,d,m,y=.018)=>bx(x,y,z,w,.012,d,m);
 function texture(name,w,h,paint){
  const t=new B.DynamicTexture(name,{width:w,height:h},scene,true,B.Texture.TRILINEAR_SAMPLINGMODE);
  const c=t.getContext();paint(c,w,h);t.update();
  t.anisotropicFilteringLevel=4;return t;
 }
 const fillNoise=(ctx,w,h,count,alpha)=>{for(let i=0;i<count;i++){
  const x=rng()*w,y=rng()*h,s=1+rng()*2.5;
  ctx.fillStyle=rng()>.45?'#d8caba':'#211f25';ctx.globalAlpha=rng()*alpha;
  ctx.fillRect(x,y,s,s);
 }ctx.globalAlpha=1};
 const stipple=(name,base,count,alpha)=>texture(name,128,128,(c,w,h)=>{
  c.fillStyle=base;c.fillRect(0,0,w,h);fillNoise(c,w,h,count,alpha);
  c.fillStyle='rgba(20,21,24,.065)';for(let i=0;i<5;i++)c.fillRect(0,i*25+rng()*8,128,1);
 });
 const ground=material('Asfalto 1998','#ffffff','#34373b',stipple('Asfalto granulare','#515252',480,.22));
 ground.diffuseTexture.uScale=19;ground.diffuseTexture.vScale=17;
 const edge=material('Cordoli in pietra','#777575','#3b3a38');
 const sidewalk=material('Pavé grigio','#ffffff',null,texture('Pavimentazione',128,128,(c,w,h)=>{
  c.fillStyle='#77726b';c.fillRect(0,0,w,h);
  for(let y=0;y<8;y++)for(let x=-1;x<5;x++){
   const k=108+(rng()*14|0);
   c.fillStyle='rgb('+k+','+(k-4)+','+(k-10)+')';
   c.fillRect(x*32+(y%2?16:0)+1,y*16+1,31,15);
  }
  fillNoise(c,w,h,340,.2);
 }));
 sidewalk.diffuseTexture.uScale=6;sidewalk.diffuseTexture.vScale=7;
 const paint=material('Segnaletica gessosa','#c9c4b8','#635f56');
 const amber=material('Righe ocra','#b6a377','#685d40');
 const dark=material('Catrame e ghisa','#393939','#1a1b1f');
 const drain=material('Chiusini di ghisa','#3d3c3b','#19191a');
 const grass=material('Aiuole smorte','#747569','#33382d');
 bx(0,-.18,0,64,.28,58,ground);
 // Road marks are intentionally interrupted through the intersections.
 function lanes(along,x,breaks){
  for(const [a,b] of breaks)for(let p=a+1.15;p<b-1;p+=3){
   if(along==='X')flat(p,x,1.22,.065,paint);
   else flat(x,p,.065,1.22,paint);
  }
 }
 const hSegments=[[-32,-29],[-21.45,-4.25],[4.25,21.45],[28.55,32]];
 const vSegments=[[-29,-24.55],[-17.45,-4.25],[4.25,17.45],[24.55,29]];
 for(const z of [-21,0,21])lanes('X',z,hSegments);
 for(const x of [-25,0,25])lanes('Z',x,vSegments);
 for(const cx of [0,-25,25])for(const cz of [0,-21,21]){
  const main=cx===0&&cz===0;
  // Crossing across east/west road, and at north arm for the main junction.
  for(let i=0;i<(main?9:7);i++){
   const x=cx+(main?4.7:4.1),z=cz+(i-(main?4:3))*.67;
   flat(x,z,.67,.40,paint,.028);
   if(main)flat(cx+(i-4)*.68,cz+4.8,.40,.65,paint,.028);
  }
 }
 const blocks=[];
 for(const a of [-1,1])for(const b of [-1,1]){
  const x0=a<0?-21.45:4.25,x1=a<0?-4.25:21.45,z0=b<0?-17.45:4.25,z1=b<0?-4.25:17.45;
  blocks.push({x0,x1,z0,z1,a,b});
  bx((x0+x1)/2,.01,(z0+z1)/2,x1-x0,.11,z1-z0,edge);
  bx((x0+x1)/2,.064,(z0+z1)/2,x1-x0-.18,.065,z1-z0-.18,sidewalk);
 }
 // Faded street furniture and marks, kept away from the driving lane.
 for(const [x,z] of [[-17,-.8],[5.3,-13.6],[15.1,.8],[-1.2,12.4],[-25.7,-9.6],[25.8,10.2],[-7,21.6],[9,-22.3]]){
  const lid=B.MeshBuilder.CreateCylinder('Tombino',{height:.014,diameter:.48,tessellation:12},scene);
  lid.position.set(x,.019,z);batch(lid,drain);
  for(let j=-1;j<2;j++)flat(x+j*.09,z,.03,.24,dark,.031);
 }
 function bay(x,z,yaw,marks=paint){
  const vert=Math.abs(Math.sin(yaw))<.5;
  const w=vert?2.16:4.55,d=vert?4.55:2.16;
  for(const k of [-1,1]){
   flat(x+k*w*.5,z,.071,d,marks,.032);
   flat(x,z+k*d*.5,w,.071,marks,.032);
  }
 }
 for(const x of [-17,-12,-7,7,12,17])bay(x,-2.84,Math.PI/2);
 for(const x of [-17,-12,7,12,17])bay(x,2.84,Math.PI/2,x===12?amber:paint);
 for(const z of [-13,-8,8,13])for(const x of [-2.84,2.84])bay(x,z,0);
 for(let i=0;i<4;i++)flat(-13+.42*i,-4.04,.24,.065,amber,.032);
 const facadePalette=[
  {wall:'#877e72',band:'#655f58',trim:'#918778',shut:'#545c54',glass:'#354748'},
  {wall:'#7e7d79',band:'#5e5e5b',trim:'#9a9a91',shut:'#5e6663',glass:'#39454b'},
  {wall:'#988879',band:'#716257',trim:'#aa9983',shut:'#6d6660',glass:'#4a4442'},
  {wall:'#78717a',band:'#625d65',trim:'#9a8d93',shut:'#535a66',glass:'#3d454c'}
 ];
 const masonry=facadePalette.map(p=>material('Intonaco '+p.wall,'#ffffff',null,texture('Facciata con persiane '+p.wall,512,256,(c,w,h)=>{
  c.fillStyle=p.wall;c.fillRect(0,0,w,h);
  for(let f=0;f<3;f++){
   const y=f*83;
   c.fillStyle=p.band;c.fillRect(0,y+77,w,5);c.fillStyle=p.trim;c.fillRect(0,y+75,w,2);
   for(let j=0;j<6;j++){
    const x=22+84*j, wy=y+14,ww=31,wh=47;
    c.fillStyle=p.band;c.fillRect(x-4,wy-4,ww+8,wh+7);c.fillStyle=p.trim;c.fillRect(x-2,wy-2,ww+4,wh+3);
    const lit=f===1&&j===3;
    c.fillStyle=lit?'#a4936e':p.glass;c.fillRect(x,wy,ww,wh);
    c.fillStyle='rgba(206,220,217,.21)';c.fillRect(x+4,wy+5,9,wh-11);
    c.fillStyle=p.band;c.fillRect(x+14,wy,3,wh);c.fillRect(x,wy+21,ww,2);
    c.fillStyle=p.shut;c.fillRect(x-13,wy+3,10,wh-6);c.fillRect(x+34,wy+3,10,wh-6);
    c.fillStyle='rgba(24,22,22,.29)';
    for(let i=0;i<9;i++){
     c.fillRect(x-12,wy+4+i*4,8,1);c.fillRect(x+35,wy+4+i*4,8,1);
    }
    c.fillStyle=p.trim;c.fillRect(x-6,wy+wh,ww+12,3);
   }
  }
  fillNoise(c,w,h,2400,.18);
 })));
 for(const m of masonry)m.backFaceCulling=false;
 const wallShell=facadePalette.map((p,i)=>material('Basamento '+i,p.wall,p.band));
 const roofTiles=[
  material('Coppi bruni','#ffffff',null,texture('Tetto in tegole brune',256,256,(c,w,h)=>{
   c.fillStyle='#554948';c.fillRect(0,0,w,h);
   for(let y=0;y<28;y++)for(let x=0;x<16;x++){
    const k=69+(rng()*15|0);c.fillStyle='rgb('+(k+15)+','+(k+3)+','+k+')';c.fillRect(x*16+1+(y%2?2:0),y*9+1,14,7);
   }
   fillNoise(c,w,h,600,.18);
  })),
  material('Tetto in catrame','#ffffff',null,stipple('Catrame ghiaia','#676569',330,.25))
 ];
 const coping=material('Parapetti e gronde','#6b6460','#363334');
 const aperture=material('Cornici portoni','#464642','#252522');
 const pane=(name,w,h,x,y,z,yaw,m)=>{
  const o=B.MeshBuilder.CreatePlane(name,{width:w,height:h,sideOrientation:B.Mesh.DOUBLESIDE},scene);
  o.position.set(x,y,z);o.rotation.y=yaw;return batch(o,m);
 };
 function building(name,x,z,w,d,h,style,hip=false){
  const roof=roofTiles[+!hip];
  solids.push({minX:x-w*.5,maxX:x+w*.5,minZ:z-d*.5,maxZ:z+d*.5,label:name});
  bx(x,h*.5+.11,z,w,h,d,wallShell[style]);
  const m=masonry[style],wy=h*.5+.11;
  for(const side of [-1,1]){
   pane(name+' — fronte',w,h,x,wy,z+side*(d*.5+.012),side>0?Math.PI:0,m);
   pane(name+' — fianco',d,h,x+side*(w*.5+.012),wy,z,side>0?-Math.PI/2:Math.PI/2,m);
  }
  if(hip){
   // Gabled tile roof with a genuine ridge, shallow cornice and two sloped panels.
   const rise=.86,slope=Math.atan2(rise,d*.5),len=Math.hypot(d*.5,rise)+.24;
   bx(x,h+.16,z,w+.27,.14,d+.28,coping);
   for(const side of [-1,1]){
    const panel=bx(x,h+.60,z+side*d*.247,w+.39,.12,len,roof);
    panel.rotation.x=side*slope;
   }
   bx(x,h+1.04,z,w+.39,.105,.15,coping);
   for(const side of [-1,1]){
    const end=new B.Mesh(name+' — timpano',scene),px=x+side*w*.5;
    end.setVerticesData('position',[px,h+.15,z-d*.5,px,h+.97,z,px,h+.15,z+d*.5]);
    end.setVerticesData('normal',[side,0,0,side,0,0,side,0,0]);
    end.setVerticesData('uv',[0,0,.5,1,1,0]);end.setIndices(side<0?[0,1,2]:[0,2,1]);
    batch(end,wallShell[style]);
   }
   bx(x+w*.23,h+1.14,z+d*.13,.47,.77,.42,wallShell[style]);bx(x+w*.23,h+1.57,z+d*.13,.57,.13,.54,coping);
  }else{
   bx(x,h+.14,z,w+.25,.1,d+.25,roof);
   for(const side of [-1,1]){
    bx(x,h+.31,z+side*d*.5,w+.23,.25,.13,coping);
    bx(x+side*w*.5,h+.31,z,.13,.25,d+.22,coping);
   }
   bx(x-w*.21,h+.37,z-d*.24,1.1,.45,.75,wallShell[style]);bx(x-w*.21,h+.61,z-d*.24,1.19,.11,.84,coping);
   bx(x+w*.26,h+.32,z+d*.06,.51,.28,1.09,coping);
   for(let i=0;i<3;i++)bx(x+w*.26,h+.47,z+d*.06+(i-1)*.25,.4,.06,.12,dark);
  }
  for(const side of [-1,1]){
   const dz=z+side*(d*.5+.04);
   bx(x,.90,dz,1.02,1.58,.079,aperture);
   bx(x,.17,dz,.97,.18,.18,coping);
  }
 }
 building('Via Volta 8',-16.5,-8.7,7,6,6.45,0,true);
 building('Via Volta 4',-8.0,-11.2,5.1,10.1,7.7,1);
 building('Officina Volta',-16.3,-14.5,6.6,3.8,4.35,3);
 building('Via Moro 12',8.55,-8.8,5.9,6.9,7.25,2,true);
 building('Via Moro 16',16.65,-9.6,6.0,7.8,8.35,1);
 building('Via Moro 18',14.9,-15.0,9.3,2.9,4.3,0);
 building('Via Piave 23',-17.35,9.7,6.1,8.5,8.50,3);
 building('Via Piave 19',-9.15,8.6,5.5,6.5,6.8,2,true);
 building('Via Piave 21',-11.0,15.1,9.8,3.0,4.35,1);
 building('Caffè Aurora',13,9.1,8.55,5.92,5.6,0,true);
 building('Piazza Aurora 5',7.0,12.5,3.8,7.3,7.6,1);
 building('Piazza Aurora 10',18.0,14.7,4.8,4,6.55,2,true);
 const cafeGlass=material('Vetrine Aurora','#43494b','#505045'),awning=material('Tendone color vino','#745550','#422e2d');
 for(const side of [-1,1]){
  bx(13+side*2.28,1.02,6.088,2.09,1.55,.12,aperture);
  bx(13+side*2.28,1.06,5.998,1.85,1.29,.08,cafeGlass);
  bx(13+side*2.28,1.06,5.943,.065,1.26,.04,coping);
  bx(13+side*2.28,.81,5.943,1.83,.045,.04,coping);
 }
 const fabric=bx(13,1.99,5.87,7.18,.16,.47,awning);fabric.rotation.x=-.22;
 const signT=texture('CAFFÈ AURORA insegna',512,96,(ctx,w,h)=>{
  ctx.fillStyle='#302a28';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#b88a58';ctx.lineWidth=7;ctx.strokeRect(7,7,w-14,h-14);
  ctx.fillStyle='#dfbf81';ctx.font='bold 59px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('CAFFÈ AURORA',w/2,h/2+2);
 });
 const cafeSign=material('Ottone Aurora','#ffffff',null,signT);cafeSign.backFaceCulling=false;
 bx(13,2.36,6.065,5.75,.67,.12,aperture);
 pane('CAFFÈ AURORA',5.49,.62,13,2.36,5.992,0,cafeSign);
 const lampBase=material('Pali verniciati','#5e6263','#292d30'),lampShade=material('Vetro di lampione','#bdb398','#81755c');
 function lamppost(x,z){
  bx(x,.15,z,.26,.23,.26,drain);bx(x,1.11,z,.075,1.94,.075,lampBase);
  bx(x+.13,2.08,z,.35,.075,.08,lampBase);bx(x+.34,2.04,z,.34,.105,.17,lampBase);
  bx(x+.34,1.978,z,.27,.03,.125,lampShade);
 }
 for(const [x,z] of [[-19,-5],[-5.5,-5],[-6.0,5.25],[-19.45,5.28],[5.35,5.05],[19.95,5.03],[5.54,-5.27],[19.93,-5.36],[-5.48,16.3],[6.26,16.43],[-5.3,-16.1],[20.6,16.4]])lamppost(x,z);
 for(const [x,z] of [[-11.65,-15.12],[19.85,-14.55],[-19.93,15.18],[10.75,14.57]]){
  bx(x,.135,z,1.35,.17,1.2,edge);bx(x,.231,z,1.20,.06,1.05,grass);
  bx(x,.59,z,.12,.65,.14,coping);
  const canopy=B.MeshBuilder.CreateSphere('Alberello potato',{diameter:.73,segments:4},scene);canopy.position.set(x,1.01,z);canopy.scaling.y=1.36;batch(canopy,grass);
 }
 // Cars use independent transform roots so driving and curb interactions never fight the static batches.
 const rubber=material('Pneumatici','#242728','#121317'),glass=material('Vetri auto','#526069','#2f3c45');
 const bumper=material('Paraurti','#6e6e66','#33373c'),head=material('Fari alogeni','#d1c7a6','#a0977f'),tail=material('Luci posteriori','#9f4943','#642a29');
 const stripe=material('Ambulanza banda rossa','#ad3635','#73362b');
 const plate=material('Targa riflettente','#b6b5a7','#59585d'),blueLight=material('Lampeggianti spenti','#365a80','#263858');
 function carModel(name,color,x,z,yaw,kind='hatch'){
  const group=new B.TransformNode(name,scene), batches=new Map();
  const paintMaterial=material('Vernice '+name,color,C(color).scale(.37).toHexString());
  const d=kind==='van'?4.03:kind==='sedan'?3.76:3.37,w=kind==='van'?1.81:1.55;
  const parts=(suffix,lx,y,lz,a,b,c,m)=>{
   const part=box(name+' '+suffix,lx,y,lz,a,b,c,m,group);
   if(!batches.has(m))batches.set(m,[]);batches.get(m).push(part);
   return part;
  };
  parts('scocca',0,.42,0,w,.44,d,paintMaterial);
  parts('cofano',0,.665,d*.305,w*.92,.17,d*.32,paintMaterial);
  const upper=kind==='van'?.67:.35,cabinLen=kind==='van'?2.9:d*.46,cabinPos=kind==='van'?-.27:-.24;
  parts('vetratura',0,.65+upper*.5,cabinPos,w*.82,upper,cabinLen,glass);
  parts('tetto',0,.66+upper,cabinPos,w*.88,.12,cabinLen*.88,paintMaterial);
  if(kind==='van'){
   parts('vano ambulanza',0,1.0,-.60,w*.94,.70,2.42,paintMaterial);
   for(const k of [-1,1])parts('fascia rossa',k*w*.47,1.00,-.66,.08,.28,2.37,stripe);
   parts('fascia posteriore',0,1.0,-1.824,w*.93,.24,.055,stripe);
   parts('accento del vano',0,1.345,-.65,w*.91,.06,2.38,stripe);
   parts('pannello avorio',0,1.38,-.50,w*.73,.035,1.94,paintMaterial);
   parts('croce orizzontale',0,1.410,-.49,.64,.025,.18,stripe);
   parts('croce verticale',0,1.411,-.49,.18,.025,.64,stripe);
   parts('barra blu',0,1.48,.78,w*.73,.13,.19,blueLight);
  }else{
   parts('portellone',0,.63,-d*.365,w*.91,.15,d*.23,paintMaterial);
   for(const k of [-1,1])parts('montante',k*w*.416,.82,cabinPos,.061,.34,.11,paintMaterial);
  }
  for(const s of [-1,1]){
   parts('paraurti',0,.29,s*d*.512,w*.95,.14,.09,bumper);
   parts('targa',0,.35,s*d*.543,.37,.10,.018,plate);
   for(const k of [-1,1]){
    parts(s>0?'fanale anteriore':'fanale posteriore',k*w*.313,.51,s*d*.506,w*.235,.143,.075,s>0?head:tail);
    parts('gomma',k*w*.475,.235,s*d*.313,.25,.47,.52,rubber);
    parts('copricerchio',k*w*.605,.239,s*d*.313,.034,.26,.32,bumper);
   }
  }
  // These are still independent from other cars, but each surface uses one draw call.
  for(const [m,list] of batches){
   const merged=list.length>1?B.Mesh.MergeMeshes(list,true,true,undefined,false,false):list[0];
   if(merged){merged.material=m;merged.parent=group;merged.isPickable=false}
  }
  group.parent=root;group.position.set(x,.043,z);group.rotation.y=yaw;
  return {mesh:group,x,z,yaw,bounds:{minX:x-(Math.abs(Math.sin(yaw))>.5?d:w)*.5,maxX:x+(Math.abs(Math.sin(yaw))>.5?d:w)*.5,minZ:z-(Math.abs(Math.sin(yaw))>.5?w:d)*.5,maxZ:z+(Math.abs(Math.sin(yaw))>.5?w:d)*.5}};
 }
 const ownCar=carModel('Utilitaria di Ignazio','#6d7980',-12,-2.84,Math.PI/2);
 for(const [name,color,x,z,yaw,kind,inspect] of [
  ['Berlina del vicino','#675650',-17,2.84,-Math.PI/2,'sedan','Berlina del vicino. Sul lunotto, il tagliando del parcheggio è ancora scritto a mano.'],
  ['Utilitaria del bar','#7b7960',17,2.84,-Math.PI/2,'hatch','Una piccola utilitaria dalle plastiche sbiadite. Dal retrovisore pende una tessera del bar.'],
  ['Ambulanza','#d3c8ad',2.84,13,0,'van','Un’ambulanza, a sirena spenta. Quel rosso ti riporta a una mattina della tua infanzia.']
 ])parked.push({...carModel(name,color,x,z,yaw,kind),name,inspect});
 // Merge scenery by material, not the movable/interactable cars.
 for(const [m,list] of staticBatches){
  let merged=list.length>1?B.Mesh.MergeMeshes(list,true,true,undefined,false,false):list[0];
  if(!merged)continue;merged.name=m.name;merged.material=m;merged.parent=root;merged.isPickable=false;decor.push(merged);
 }
 // Slow street traffic circulates on the perimeter, leaving the early route teachable.
 const rings=[
  [[-26.1,-21.9],[-26.1,21.9],[26.1,21.9],[26.1,-21.9]],
  [[24.0,-20.3],[24.0,20.3],[-24.0,20.3],[-24.0,-20.3]],
 ];
 const traffic=[
  {...carModel('Berlina in transito','#5d6760',-26.1,-8.7,0,'sedan'),ring:0,leg:0,progress:13.2,pace:4.15},
  {...carModel('Utilitaria in transito','#7d6563',24.0,6.7,0),ring:1,leg:0,progress:27.0,pace:3.3}
 ];
 function update(dt,player){
  for(const car of traffic){
   const route=rings[car.ring],a=route[car.leg],j=(car.leg+1)%route.length,b=route[j];
   const vx=b[0]-a[0],vz=b[1]-a[1],L=Math.hypot(vx,vz);
   const nearby=player&&Math.hypot(player.x-car.x,player.z-car.z)<3.15;
   car.progress+=Math.max(0,dt)*(nearby?0:car.pace);
   if(car.progress>=L){car.leg=j;car.progress-=L;}
   const q=route[car.leg],r=route[(car.leg+1)%route.length],d=Math.hypot(r[0]-q[0],r[1]-q[1]);
   car.x=q[0]+(r[0]-q[0])*car.progress/d;car.z=q[1]+(r[1]-q[1])*car.progress/d;
   car.yaw=Math.atan2(r[0]-q[0],r[1]-q[1]);car.mesh.position.x=car.x;car.mesh.position.z=car.z;
   const turn=Math.atan2(Math.sin(car.yaw-car.mesh.rotation.y),Math.cos(car.yaw-car.mesh.rotation.y));
   car.mesh.rotation.y+=turn*Math.min(1,dt*9);
  }
 }
 return {root,spawn,ownCar,parked,solids,bounds,destination,decor,traffic,trafficNow:()=>traffic,update};
}
