import {attachFonteviva,fonteParking,fonteTrafficLoops,fonteAmbulanceBase} from './fonteviva-r130.mjs';
import {createRoundedRoute} from './driving.mjs?v=r15';
import {attachCarArt,smokeForCar} from './neighborhood-art.mjs?v=r35';
/** Compact 1990s/2000s Italian district, +Z north; all dimensions in world metres. */
export function createNeighborhood(B,scene){
 const root=new B.TransformNode('Quartiere',scene),solids=[],props=[],decor=[],parked=[];
 const bounds={minX:-32,maxX:32,minZ:-29,maxZ:29};
 const spawn={x:-13,z:-5.4},destination={x:13,z:5.5,label:'Caffè Aurora',park:{x:12,z:2.84}};
 const hospital={x:11,z:25.85,label:'Pronto Soccorso',approach:{x:11,z:24.06,yaw:-Math.PI/2}};
 const foreground=new B.TransformNode("Via Volta · arredi di primo piano",scene);foreground.parent=root;
 const staticBatches=new Map(), TAU=Math.PI*2;
 let seq=0,seed=7871,town;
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
  const t=new B.DynamicTexture(name,{width:w,height:h},scene,true,B.Texture.NEAREST_NEAREST_MIPNEAREST);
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
 const ground=material('Asfalto 1998','#ffffff',null,texture('Asfalto riparato — 32 bit',256,256,(c,w,h)=>{
  c.fillStyle='#414245';c.fillRect(0,0,w,h);
  c.fillStyle='#3c3d41';c.fillRect(0,0,45,256);c.fillRect(153,81,103,54);
  c.fillStyle='#47484a';c.fillRect(46,0,47,105);c.fillRect(0,170,139,49);
  for(let i=0;i<32;i++){
   const x=rng()*w|0,y=rng()*h|0,d=12+rng()*44|0;
   c.fillStyle=i%3===0?'#393a3d':i%3===1?'#454647':'#3e3d40';
   c.fillRect(x,y,d,5+rng()*18|0);
  }
  for(const [x,y,z] of [[15,170,42],[157,86,22],[96,26,32],[114,224,29],[231,68,16]]){
   c.fillStyle='#303236';c.fillRect(x,y,1,z);c.fillRect(x,y+z,z*.36,1);c.fillRect(x+z*.36,y+z,1,6);
   c.fillStyle='#515155';c.fillRect(x+1,y+1,1,z-3);
  }
  fillNoise(c,w,h,1760,.26);
 }));
 ground.diffuseTexture.wrapU=ground.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;
 ground.diffuseTexture.uScale=9;ground.diffuseTexture.vScale=9;
 const edge=material('Cordoli in pietra','#777575','#3b3a38');
 const sidewalk=material('Pavé grigio','#ffffff',null,texture('Pavimentazione',128,128,(c,w,h)=>{
  c.fillStyle='#353330';c.fillRect(0,0,w,h);
  for(let y=0;y<8;y++)for(let x=-1;x<5;x++){
   const k=91+(rng()*19|0);
   c.fillStyle='rgb('+k+','+(k-4)+','+(k-10)+')';
   const xx=x*32+(y%2?16:0),yy=y*16;
   c.fillRect(xx+1,yy+1,30,13);c.fillStyle='rgba(195,184,158,.20)';c.fillRect(xx+1,yy+1,30,1);
  }
  fillNoise(c,w,h,340,.2);
 }));
 sidewalk.diffuseTexture.wrapU=sidewalk.diffuseTexture.wrapV=B.Texture.WRAP_ADDRESSMODE;
 sidewalk.diffuseTexture.uScale=6;sidewalk.diffuseTexture.vScale=5;
 const paint=material('Segnaletica gessosa','#a5a299','#353431');
 const amber=material('Righe ocra','#b6a377','#685d40');
 const dark=material('Catrame e ghisa','#393939','#1a1b1f');
 const drain=material('Chiusini di ghisa','#3d3c3b','#19191a');
 const grass=material('Aiuole smorte','#555b48','#272b22');
 const worldGround=B.MeshBuilder.CreateGround('Asfalto terreno',{width:64,height:58},scene);batch(worldGround,ground);
 const patchDark=material('Rappezzi di bitume','#333437','#222327');
 const patchLight=material('Vecchi rappezzi grigi','#414245','#24262a');
 for(const [x,z,w,d] of [[-13,1.15,6.8,.72],[-12,-1.62,5.4,.42],[10,1.12,3,.58],[7,-2.61,4.7,.3],[-1.3,-9,1.05,5.35],[.19,8.7,.25,10],[-25.74,7.3,1.04,5.1],[12,21.64,5.8,1.57],[21,-21.65,4.7,1.6],[25,-9,2.1,7],[1.77,14.4,1.1,4.1]]){
  flat(x,z,w,d,patchDark,.009);flat(x+.05,z+.03,w*.89,d*.54,patchLight,.011);
 }
 const shade=material('Ombra proiettata','#1c1b18',null);shade.alpha=.30;
 const stain=material('Piccole perdite','#282a27','#1f201f');
 for(const [x,z] of [[-12.5,-2.73],[8,2.74],[4.9,-4.47],[-23.4,5.2],[15.4,18.1],[-1.0,12.2]]){
  flat(x,z,.49,.24,stain,.014);flat(x+.2,z-.11,.14,.12,stain,.014);
 }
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
  {wall:'#a99b89',band:'#625951',trim:'#bcb099',shut:'#505d54',glass:'#354748'},
  {wall:'#92938a',band:'#575c54',trim:'#a8a99d',shut:'#59655b',glass:'#39454b'},
  {wall:'#a88d78',band:'#6b584e',trim:'#b6a086',shut:'#76665b',glass:'#4a4442'},
  {wall:'#8e8288',band:'#57555d',trim:'#a79a9e',shut:'#525f69',glass:'#3d454c'}
 ];
 const facadeCache=new Map();
 function facade(style,width,height){
  const floors=Math.max(1,Math.floor(height/2.65)),bays=Math.max(1,Math.round(width/2.65)),p=facadePalette[style],key=style+'-'+floors+'-'+bays;
  if(facadeCache.has(key))return facadeCache.get(key);
  const m=material('Intonaco '+key,'#ffffff',null,texture('Facciata proporzionata '+key,Math.min(1024,bays*96),floors*104,(c,w,h)=>{
   c.fillStyle=p.wall;c.fillRect(0,0,w,h);const fw=w/bays,fh=h/floors;
   for(let f=0;f<floors;f++){
    const y=f*fh;c.fillStyle=p.band;c.fillRect(0,y+fh-6,w,4);c.fillStyle=p.trim;c.fillRect(0,y+fh-8,w,2);
    for(let j=0;j<bays;j++){const ww=fw*.36,wh=fh*.45,x=(j+.5)*fw-ww/2,wy=y+fh*.21;
     c.fillStyle=p.band;c.fillRect(x-4,wy-4,ww+8,wh+7);c.fillStyle=p.trim;c.fillRect(x-2,wy-2,ww+4,wh+3);
     c.fillStyle=(f+j)%9===4?'#a4936e':p.glass;c.fillRect(x,wy,ww,wh);c.fillStyle='rgba(206,220,217,.21)';c.fillRect(x+fw*.045,wy+5,fw*.1,wh-11);
     c.fillStyle=p.band;c.fillRect(x+ww*.46,wy,3,wh);c.fillRect(x,wy+wh*.46,ww,2);
     c.fillStyle=p.shut;c.fillRect(x-fw*.13,wy+3,fw*.10,wh-6);c.fillRect(x+ww+fw*.03,wy+3,fw*.10,wh-6);
     c.fillStyle=p.trim;c.fillRect(x-6,wy+wh,ww+12,3);
    }
   }
   fillNoise(c,w,h,Math.round(w*h*.008),.18);
  }));m.backFaceCulling=false;facadeCache.set(key,m);return m;
 }
 const wallShell=facadePalette.map((p,i)=>material('Basamento '+i,p.wall,p.band));
 const roofTiles=[
  material('Coppi bruni','#ffffff',null,texture('Tetto in tegole brune',256,256,(c,w,h)=>{
   c.fillStyle='#423b3a';c.fillRect(0,0,w,h);
   for(let y=0;y<28;y++)for(let x=0;x<16;x++){
    const k=49+(rng()*23|0);c.fillStyle='rgb('+(k+15)+','+(k+3)+','+k+')';c.fillRect(x*16+1+(y%2?2:0),y*9+1,14,7);
   }
   fillNoise(c,w,h,600,.18);
  })),
  material('Tetto in catrame','#ffffff',null,stipple('Catrame ghiaia','#4b4a4b',740,.31))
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
  flat(x+.67,z+.46,w+1.24,d+.95,shade,.103);
  bx(x,h*.5+.11,z,w,h,d,wallShell[style]);
  const wy=h*.5+.11;
  for(const side of [-1,1]){
   pane(name+' — fronte',w,h,x,wy,z+side*(d*.5+.012),side>0?Math.PI:0,facade(style,w,h));
   pane(name+' — fianco',d,h,x+side*(w*.5+.012),wy,z,side>0?-Math.PI/2:Math.PI/2,facade(style,d,h));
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
   bx(x,1.1,dz,1.02,1.98,.079,aperture);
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
 building('Piazza 5',7.0,12.5,3.8,7.3,7.6,1);
 building('Piazza 10',18.0,14.7,4.8,4,6.55,2,true);
 const cafeGlass=material('Vetrine Caffè Aurora','#43494b','#505045'),awning=material('Tendone color vino','#745550','#422e2d');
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
 const cafeSign=material('Ottone Caffè Aurora','#ffffff',null,signT);cafeSign.backFaceCulling=false;
 bx(13,2.36,6.065,5.75,.67,.12,aperture);
 pane('CAFFÈ AURORA',5.49,.62,13,2.36,5.992,0,cafeSign);
 const sillStone=material('Soglia di pietra del caffè','#877564','#443c36'),
       doormat=material('Zerbino amaranto polveroso','#735752','#392e2a');
 flat(13,5.55,1.43,.88,dark,.124);
 flat(13,5.55,1.32,.78,sillStone,.132);
 flat(13,5.51,1.08,.56,doormat,.140);
 for(let i=0;i<5;i++)flat(12.56+i*.22,5.51,.032,.48,aperture,.147);
 // North-end entrance. Vehicle bay remains on the existing connected street network.
 const hospitalWhite=material('Cemento del pronto soccorso','#7a7b72','#494b45');
 const hospitalStripe=material('Accenti pronto soccorso','#a45842','#683a32');
 const hospitalGlass=material('Vetro ingresso soccorso','#3e555a','#303a37');
 const hospitalLamp=material('Insegna d’emergenza illuminata','#b6aa80','#827556');
 building('Pronto Soccorso',11,28.45,12.5,4.7,6.1,1);
 bx(11,.031,27.56,13.55,.069,5.47,edge);
 bx(11,.086,27.58,13.35,.052,5.38,sidewalk);
 building('Ospedale — Pronto Soccorso',11,28.46,12.9,4.7,4.62,1);
 for(const side of [-1,1]){
  bx(11+side*2.35,.98,26.036,1.22,1.82,.16,hospitalWhite);
  bx(11+side*2.35,.98,25.94,.97,1.58,.034,hospitalGlass);
  bx(11+side*3.86,.97,26.074,2.52,1.62,.12,hospitalWhite);
  bx(11+side*3.86,.98,25.998,2.24,1.38,.034,hospitalGlass);
  bx(11+side*3.86,.98,25.973,.038,1.38,.02,hospitalWhite);
  bx(11+side*2.98,1.95,25.3,.14,.12,.19,hospitalLamp);
 }
 bx(11,.94,26.054,2.63,1.8,.115,hospitalWhite);
 bx(11,.92,25.975,2.31,1.55,.04,hospitalGlass);
 bx(11,.92,25.947,.064,1.55,.025,hospitalWhite);
 bx(11,2.10,25.73,6.17,.145,1.04,hospitalWhite);
 bx(11,2.11,25.20,6.26,.14,.09,hospitalStripe);
 bx(11,2.4,26.039,6.23,.54,.11,hospitalWhite);
 const clinicSign=texture('Pronto soccorso — insegna',512,72,(c,w,h)=>{
  c.fillStyle='#414341';c.fillRect(0,0,w,h);c.fillStyle='#cfb895';c.fillRect(0,0,w,2);c.fillRect(0,h-2,w,2);
  c.fillStyle='#ad6651';c.fillRect(18,30,36,12);c.fillRect(30,18,12,36);
  c.fillStyle='#e2d6b3';c.font='bold 43px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('PRONTO SOCCORSO',278,38);
 });
 const clinicMat=material('Scritta pronto soccorso','#ffffff',null,clinicSign);clinicMat.backFaceCulling=false;
 pane('PRONTO SOCCORSO',6.03,.49,11,2.41,25.968,0,clinicMat);
 for(const o of [-1,1]){
  flat(11+o*3.43,24.06,.08,2.12,amber,.032);
  flat(11,24.06+o*1.06,6.94,.08,amber,.032);
 }
 flat(11,24.06,.24,.68,hospitalStripe,.034);flat(11,24.06,.69,.22,hospitalStripe,.034);
 const lampBase=material('Pali verniciati','#5e6263','#292d30'),lampShade=material('Vetro di lampione','#f0eadc','#fff7eb');
 const lampGlow=material('Luce bianca dei lampioni','#faf7e9','#fff9ec');lampGlow.alpha=.045;lampGlow.backFaceCulling=false;lampGlow.transparencyMode=2;
 const lampPool=material('Luce bianca sul selciato','#f8f6e8','#ecebdc');lampPool.alpha=.115;lampPool.transparencyMode=2;
 const baseBox=bx;
 function lamppost(x,z){
  const brawlForeground=z< -4.90&&z> -6.1&&x> -21&&x< -6;
  const bx=(...q)=>brawlForeground?box('Lampione di primo piano',...q,foreground):baseBox(...q);
  props.push({minX:x-.16,maxX:x+.16,minZ:z-.16,maxZ:z+.16,kind:'lamp',brawlForeground,label:'Lampione'});
  bx(x,.15,z,.26,.23,.26,drain);bx(x,1.11,z,.075,1.94,.075,lampBase);
  bx(x+.13,2.08,z,.35,.075,.08,lampBase);bx(x+.34,2.04,z,.34,.105,.17,lampBase);
  bx(x+.34,1.978,z,.27,.03,.125,lampShade);
  const cone=B.MeshBuilder.CreateCylinder('Luce conica',{diameterTop:.05,diameterBottom:4.2,height:1.94,tessellation:16,cap:B.Mesh.NO_CAP},scene);
  cone.position.set(x+.34,1.0,z);cone.material=lampGlow;cone.isPickable=false;
  const pool=B.MeshBuilder.CreateDisc('Pozza di luce',{radius:2.08,tessellation:20},scene);pool.rotation.x=Math.PI/2;pool.position.set(x+.34,.06,z);pool.material=lampPool;pool.isPickable=false;
  const parent=brawlForeground?foreground:root;cone.parent=parent;pool.parent=parent;
 }
 for(const [x,z] of [[-19,-5],[-5.5,-5],[-6.0,5.25],[-19.45,5.28],[5.35,5.05],[19.95,5.03],[5.54,-5.27],[19.93,-5.36],[-5.48,16.3],[6.26,16.43],[-5.3,-16.1],[20.6,16.4]])lamppost(x,z);
 for(const [x,z] of [[-11.65,-15.12],[19.85,-14.55],[-19.93,15.18],[10.75,14.57]]){
  props.push({minX:x-.67,maxX:x+.67,minZ:z-.6,maxZ:z+.6,kind:'planter',label:'Fioriera'});
  bx(x,.135,z,1.35,.17,1.2,edge);bx(x,.231,z,1.20,.06,1.05,grass);
  bx(x,.59,z,.12,.65,.14,coping);
  const canopy=B.MeshBuilder.CreateSphere('Alberello potato',{diameter:.73,segments:4},scene);canopy.position.set(x,1.01,z);canopy.scaling.y=1.36;batch(canopy,grass);
 }
 const bins=material('Bidoni del quartiere','#404849','#242828'),binLid=material('Coperchi anneriti','#5c5a51','#242929');
 for(const [x,z] of [[-10.63,-5.24],[5.35,-8.6],[20.7,-10.0],[-20.86,8.43],[-4.8,13.4],[19.9,5.6]]){
  const brawlForeground=z< -4.90&&z> -6.1&&x> -21&&x< -6;
  const bx=(...q)=>brawlForeground?box('Cassonetto di primo piano',...q,foreground):baseBox(...q);
  props.push({minX:x-.35,maxX:x+.35,minZ:z-.34,maxZ:z+.34,kind:'bin',brawlForeground,label:'Cassonetto'});
  bx(x,.44,z,.65,.66,.63,bins);bx(x,.82,z,.71,.12,.68,binLid);
  for(const i of [-1,1])bx(x+i*.23,.49,z-.322,.065,.42,.055,binLid);
 }
 // Cars use independent transform roots so driving and curb interactions never fight the static batches.
 const rubber=material('Pneumatici','#242728','#121317');
 function carModel(name,color,x,z,yaw,kind='hatch',paintStyle){
  const group=new B.TransformNode(name,scene), batches=new Map();
  const own=name==='Utilitaria di Ignazio';
  const paintMaterial=material('Vernice '+name,color,C(color).scale(.23).toHexString());
  const d=kind==='van'?4.03:kind==='sedan'?3.76:3.37,w=kind==='van'?1.81:1.55;
  const parts=(suffix,lx,y,lz,a,b,c,m)=>{
   const part=box(name+' '+suffix,lx,y,lz,a,b,c,m,group);
   if(!batches.has(m))batches.set(m,[]);batches.get(m).push(part);
   return part;
  };
  parts('scocca',0,.41,0,w*.81,.38,d*.83,paintMaterial);
  parts('cofano',0,.615,d*.259,w*.76,.14,d*.31,paintMaterial);
  // The unmistakable overhead silhouette is a raster sprite, not a row of 3D boxes.
  // A low hull keeps its physical volume legible from a tilted camera.
  if(kind==='van')parts('vano basso',0,.69,-.46,w*.82,.48,2.31,paintMaterial);
  else parts('portellone basso',0,.63,-d*.316,w*.74,.15,d*.21,paintMaterial);
  for(const s of [-1,1])for(const k of [-1,1])parts('gomma',k*w*.394,.20,s*d*.285,.21,.38,.43,rubber);
  // These are still independent from other cars, but each surface uses one draw call.
  for(const [m,list] of batches){
   const merged=list.length>1?B.Mesh.MergeMeshes(list,true,true,undefined,false,false):list[0];
   if(merged){merged.material=m;merged.parent=group;merged.isPickable=false}
  }
  group.parent=root;group.position.set(x,.043,z);group.rotation.y=yaw;
  return {mesh:group,x,z,yaw,...attachCarArt(B,scene,group,kind,own,w,d,paintStyle),bounds:{minX:x-(Math.abs(Math.sin(yaw))>.5?d:w)*.5,maxX:x+(Math.abs(Math.sin(yaw))>.5?d:w)*.5,minZ:z-(Math.abs(Math.sin(yaw))>.5?w:d)*.5,maxZ:z+(Math.abs(Math.sin(yaw))>.5?w:d)*.5}};
 }
 const ownCar=carModel('Utilitaria di Ignazio','#33383d',-12,-2.84,Math.PI/2),rescueBase=fonteAmbulanceBase();
 for(const [name,color,x,z,yaw,kind,inspect] of [
  ['Berlina del vicino','#675650',-17,2.84,-Math.PI/2,'sedan','Berlina del vicino. Sul lunotto, il tagliando del parcheggio è ancora scritto a mano.'],
  ['Utilitaria del bar','#7b7960',17,2.84,-Math.PI/2,'hatch','Una piccola utilitaria dalle plastiche sbiadite. Dal retrovisore pende una tessera del bar.'],
  ['Ambulanza','#d3c8ad',rescueBase.x,rescueBase.z,rescueBase.yaw,'van','Un’ambulanza, a sirena spenta. Quel rosso ti riporta a una mattina della tua infanzia.']
 ])parked.push({...carModel(name,color,x,z,yaw,kind),name,inspect});
 for(const [i,p] of fonteParking(13).entries()){
  const name=['Berlina del paese','Utilitaria del paese','Familiare parcheggiata','Compatta del quartiere'][i%4]+' '+(i+1),colors=['#626b60','#77766a','#71645d','#585f69'];
  parked.push({...carModel(name,colors[i%4],p.p[0],p.p[1],p.yaw,i%2?'hatch':'sedan'),name,inspect:'Una vettura parcheggiata a Fonteviva.'});
 }
 const ambulance=parked.find(car=>car.name==='Ambulanza');
 // Merge scenery by material, not the movable/interactable cars.
 for(const [m,list] of staticBatches){
  let merged=list.length>1?B.Mesh.MergeMeshes(list,true,true,undefined,false,false):list[0];
  if(!merged)continue;merged.name=m.name;merged.material=m;merged.parent=root;merged.isPickable=false;decor.push(merged);
 }
 // Slow street traffic circulates on the perimeter, leaving the early route teachable.
 const rings=[
  [[-26.1,-21.9],[-26.1,21.9],[26.1,21.9],[26.1,-21.9]],
  [[23.88,-19.68],[23.88,19.68],[-23.88,19.68],[-23.88,-19.68]],
 ];
 // Concentric corners leave continuous clearance for opposing rotating hulls.
 const radii=[4.77,2.55];
 const routes=rings.map((ring,i)=>createRoundedRoute(ring,radii[i]));
 const traffic=[
  ['Berlina verde in transito','#5d6760','sedan','teal',0,0,13.2,4.0],
  ['Utilitaria bordeaux in transito','#7d6563','hatch','wine',1,0,27,3.55],
  ['Familiare ecrù in transito','#807863','sedan','ivory',0,1,23.5,4.15],
  ['Compatta blu in transito','#4b5565','hatch','blue',1,1,35.6,3.7],
  ['Berlina grigio-blu in transito','#535d6a','sedan','blue',0,3,20.2,4.05]
 ].map(([name,color,kind,skin,ring,leg,progress,pace])=>{
  const route=routes[ring],routeAt=route.starts[leg]+progress-radii[ring],q=route.point(routeAt);
  return {...carModel(name,color,q.x,q.z,q.yaw,kind,skin),name,kind,ring,routeAt,pace,flow:pace,claimed:false,locked:false};
 });
 for(const [i,loop] of fonteTrafficLoops.slice(0,4).entries()){
  try {const ring=routes.length,route=createRoundedRoute(loop,1.8);if(route.length<10)continue;routes.push(route);const routeAt=route.length*(.11+i*.09),q=route.point(routeAt),name='Auto di Fonteviva '+(i+1),pace=3.55+i*.1;
   traffic.push({...carModel(name,['#5d6760','#756867','#727160','#535d6a'][i],q.x,q.z,q.yaw,i%2?'hatch':'sedan'),name,kind:i%2?'hatch':'sedan',ring,routeAt,pace,flow:pace,claimed:false,locked:false});}catch{}
 }
 const damageFX=[ownCar,...parked,...traffic].map(car=>smokeForCar(B,scene,root,car));
 function update(dt,player,physics){
  dt=Math.min(.12,Math.max(0,Number(dt)||0));
  town?.streamFonteviva(player);
  for(const puff of damageFX)puff(dt);
  ambulance.emergencyFrame?.(dt);
  const ahead=traffic.map(car=>car.routeAt);
  for(const [index,car] of traffic.entries()){
   if(car.claimed||car.locked||car.getDamage()>=.99){car.flow=0;continue}
   const route=routes[car.ring],gap=player?Math.hypot(player.x-car.x,player.z-car.z):Infinity;
   if(player&&gap>110){car.flow=0;continue;}
   const tight=traffic.some((other,i)=>{
    if(i===index||car.ring!==other.ring||other.claimed)return false;
    const distance=(ahead[i]-ahead[index]+route.length)%route.length;
    return distance>.001&&distance<5.4&&Math.hypot(other.x-car.x,other.z-car.z)<5.5;
   });
   // Brake early but creep until the car is actually within interaction reach.
   const target=tight||gap<2.17?0:gap<3.8?Math.min(car.pace,.91):car.pace;
   car.flow=car.flow>target?Math.max(target,car.flow-dt*12):Math.min(target,car.flow+dt*2.7);
   // Test each short pose including its continuously rotating hull. If rejected,
   // keep both the model and path cursor at the last valid pose.
   let t=dt;
   while(t>1e-8&&car.flow>1e-5){
    const sub=Math.min(t,1/120);t-=sub;
    const next=(car.routeAt+sub*car.flow)%route.length,q=route.point(next);
    const hit=physics?.canMove?.(car,q);
    if(hit&&hit!==true){
     const speed=car.flow;car.flow=0;physics?.onContact?.(car,hit,speed,q.yaw);
     break;
    }
    car.routeAt=next;car.x=q.x;car.z=q.z;car.yaw=q.yaw;
   }
   car.mesh.position.x=car.x;car.mesh.position.z=car.z;car.mesh.rotation.y=car.yaw;
  }
 }
 town=attachFonteviva(B,scene,{root,setForegroundHidden:hidden=>foreground.setEnabled(!hidden),spawn,ownCar,parked,solids,props,bounds,destination,hospital,ambulance,decor,traffic,trafficNow:()=>traffic,update});return town;
}
