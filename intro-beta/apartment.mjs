const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const fill=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const shape=(g,p,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...p[0]);for(const pt of p.slice(1))g.lineTo(...pt);g.closePath();g.fill()};
const stripe=(g,p,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...p[0]);for(const pt of p.slice(1))g.lineTo(...pt);g.stroke()};
const luma=v=>'rgb('+v+','+v+','+v+')';
function grit(g,w,h,seed,n,alpha=.25){
 const r=rng(seed);
 for(let i=0;i<n;i++){const x=Math.floor(r()*w),y=Math.floor(r()*h),v=r()>.5?0:255;fill(g,x,y,1+Math.floor(r()*5),1+Math.floor(r()*2),'rgba('+v+','+v+','+v+','+alpha+')')}
}
function floorPaint(g,w,h){
 // Slate, ash and warm cement share one muted family; draw the stone at source resolution.
 const r=rng(9817),tiles=['#73716b','#68716f','#80786f','#666a68','#77746d','#6d726e'];
 const tile=w/8,grout=Math.round(tile*.038);
 fill(g,0,0,w,h,'#353435');
 for(let y=0;y<h;y+=tile)for(let x=0;x<w;x+=tile){
  const inset=grout+1,tileSpan=tile-inset-1,shade=tiles[(Math.floor(r()*6)+Math.floor((x+y)/tile)%2)%6];
  fill(g,x+1,y+1,tile-2,tile-2,'#4d4a47');
  fill(g,x+inset,y+inset,tileSpan,tileSpan,shade);
  const a=g.createLinearGradient(x,y,x+tile,y+tile);
  a.addColorStop(0,'#e1d6c521');a.addColorStop(.51,'#ffffff00');a.addColorStop(1,'#231e2635');
  g.fillStyle=a;g.fillRect(x+inset,y+inset,tileSpan,tileSpan);
  fill(g,x+inset,y+inset,tileSpan,1.5,'#c7bbb367');
  fill(g,x+inset,y+inset+1,1.4,tileSpan-2,'#a8b0ad4a');
  fill(g,x+inset,y+tile-3,tileSpan,1.5,'#2d2e2e8a');
  for(let i=0;i<520;i++){
   const ox=inset+3+r()*(tileSpan-7),oy=inset+3+r()*(tileSpan-7);
   fill(g,x+ox,y+oy,.6+r()*3,.45+r()*1.7,r()>.52?'#c3c0ac27':'#27302f31');
  }
  for(let i=0;i<8;i++){
   const ox=inset+6+r()*(tileSpan-33),oy=inset+8+r()*(tileSpan-16);
   stripe(g,[[x+ox,y+oy],[x+ox+4,y+oy-2],[x+ox+10,y+oy-2+r()*3],[x+ox+17,y+oy-4]],r()>.55?'#bcc0b329':'#28343431',.65);
  }
  if(r()>.66)stripe(g,[[x+tile*.17,y+tile*.73],[x+tile*.32,y+tile*.58],[x+tile*.53,y+tile*.60],[x+tile*.77,y+tile*.44]],'#43424077',.95);
 }
}
function wallPaint(g,w,h){
 fill(g,0,0,w,h,'#ddd8cb');
 const r=rng(17),s=w/256;
 for(let i=0;i<35;i++){
  const x=r()*w,y=r()*h,rx=(4+r()*30)*s,ry=(12+r()*51)*s;
  g.fillStyle='rgba(99,90,81,'+(.010+r()*.027)+')';g.beginPath();g.ellipse(x,y,rx,ry,r()*.5,0,Math.PI*2);g.fill();
 }
 const d=g.createLinearGradient(0,0,0,h);
 d.addColorStop(0,'rgba(255,251,237,.18)');d.addColorStop(.63,'rgba(106,99,88,0)');d.addColorStop(1,'rgba(90,83,75,.22)');g.fillStyle=d;g.fillRect(0,0,w,h);
 // Fine pinholes and plaster fibers instead of large square blocks in the white wall.
 grit(g,w,h,193,11200,.053);
 for(let i=0;i<700;i++){const x=r()*w,y=r()*h;fill(g,x,y,1+r()*5,.5+r()*.6,r()>.6?'#a0947d35':'#eee8df72');}
}
function blanketPaint(g,w,h){
 fill(g,0,0,w,h,'#727b7a');
 shape(g,[[0,0],[w,0],[w,h],[0,h]],'#828988');
 shape(g,[[0,0],[w,0],[w,32],[114,29],[90,37],[69,32],[48,41],[27,38],[0,49]],'#9a9e94');
 const dark=[[0,79],[25,71],[44,65],[67,74],[92,61],[123,68],[w,56]];
 stripe(g,dark,'#535b5c',8);stripe(g,dark.map(([x,y])=>[x,y-4]),'#a5a99f',3);
 stripe(g,[[13,9],[26,38],[22,62],[27,74],[17,105],[33,h]],'#646f70',4);
 stripe(g,[[101,0],[95,28],[105,51],[97,81],[111,h]],'#677477',6);
 stripe(g,[[107,0],[101,28],[110,51],[105,82],[118,h]],'#adb1aa',2);
 stripe(g,[[40,10],[45,19],[68,24],[78,36],[72,63],[81,104]],'#b8bcb1',2);
 stripe(g,[[40,94],[57,112],[54,h]],'#526164',3);
 grit(g,w,h,209,1110,.10);
}
function deskPaint(g,w,h){
 fill(g,0,0,w,h,'#786d64');const r=rng(202);
 for(let i=0;i<40;i++){const x=Math.floor(r()*w),y=Math.floor(r()*h);stripe(g,[[x,y],[x+18,y+Math.sin(y)*2],[x+45+r()*30,y-1]],r()>.5?'#86796e':'#6b6059');}
 for(const [x,y,a] of [[22,30,.14],[w-18,45,.11]]){g.strokeStyle='rgba(30,30,30,'+a+')';g.lineWidth=2;g.beginPath();g.arc(x,y,8,0,Math.PI*1.6);g.stroke();}
 grit(g,w,h,39,560,.11);
}
function windowPaint(g,w,h){
 const d=g.createLinearGradient(0,0,0,h); d.addColorStop(0,'#a5a5a5');d.addColorStop(.68,'#818181');d.addColorStop(1,'#515151');g.fillStyle=d;g.fillRect(0,0,w,h);
 shape(g,[[0,59],[29,43],[46,60],[64,39],[90,48],[109,36],[130,51],[151,40],[w,52],[w,h],[0,h]],'#727272');
 shape(g,[[0,71],[31,71],[31,64],[48,64],[48,76],[75,76],[75,62],[104,62],[104,54],[121,54],[121,72],[147,72],[147,63],[w,64],[w,h],[0,h]],'#5f5f5f');
 for(const [x,y] of [[11,77],[19,77],[36,70],[85,70],[94,70],[110,62],[116,73],[152,70],[163,70],[145,80]])fill(g,x,y,4,8,'#898989');
 stripe(g,[[0,92],[34,86],[72,91],[119,87],[w,88]],'#505050',2);
 grit(g,w,h,864,260,.07);
}
const materials=(B,scene)=>{
 const out={};
 const solid=(id,hex,shine=.09)=>{
  const m=new B.StandardMaterial('App_'+id,scene),c=B.Color3.FromHexString(hex);
  m.diffuseColor=c;m.emissiveColor=c.scale(shine);m.specularColor=B.Color3.Black();return out[id]=m;
 };
 const texture=(id,w,h,p,options={})=>{
  const factor=options.res??1,W=w*factor,H=h*factor,filtered=options.surface===true;
  // Filter mipmaps selectively for oblique broad surfaces, not sprite-like alpha props or lettering.
  const sampling=filtered?B.Texture.TRILINEAR_SAMPLINGMODE:B.Texture.NEAREST_SAMPLINGMODE;
  const c=new B.DynamicTexture('App_'+id+'Texture',{width:W,height:H},scene,filtered,sampling),g=c.getContext();
  g.imageSmoothingEnabled=false;
  if(options.native)p(g,W,H);
  else{g.save();g.scale(factor,factor);p(g,w,h);g.restore();}
  if(options.finish)options.finish(g,W,H);
  c.update(true);c.updateSamplingMode(sampling);c.hasAlpha=!!options.alpha;
  if(filtered)c.anisotropicFilteringLevel=4;
  const m=solid(id,options.tint??'#ffffff',.0);
  m.diffuseTexture=c;m.emissiveTexture=options.bright?c:null;m.emissiveColor=new B.Color3(options.bright??0,options.bright??0,options.bright??0);
  m.backFaceCulling=options.back??true;
  if(options.alpha){m.useAlphaFromDiffuseTexture=true;m.transparencyMode=1;m.alphaCutOff=.42;}
  return m;
 };
 return {solid,texture};
};
// Chair topples backward before Ignazio crosses the old seat footprint.
export function chairFallPose(t){
 const clamp01=v=>Math.max(0,Math.min(1,v));
 const u=clamp01((t-5.67)/.55),fall=u*u*(3-2*u);
 const settle=t<6.22?0:Math.sin(clamp01((t-6.22)/.20)*Math.PI)*.035;
 return {x:.02-.42*fall,z:1.67+.12*fall,y:0,tilt:1.43*fall-settle};
}
export function createApartment(B,scene){
 const root=new B.TransformNode('IgnazioApartment',scene);
 const {solid,texture}=materials(B,scene), {MeshBuilder:MB}=B;
 const solids=[];
 const trap=(x,z,w,d)=>solids.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
 // Restrained charcoal edge on the main silhouettes only; preserve the flat arcade silhouette.
 const lined=new Set(['App_BedBase','App_Headboard','App_Nightstand','App_DeskBody','App_ChairSeat','App_ChairBack','App_TVStand','App_CRTBody','App_PhoneStand','App_EntryShoeBench','App_KitchenSideboard','App_Fridge','App_FridgeDoor','App_ExitDoorBody','App_OlivettiShell','App_OlivettiTop','App_LampShade']);
 const edgeInk=B.Color3.FromHexString('#2c292b');
 const assign=(m,mat,x,y,z,parent=root)=>{m.position.set(x,y,z);m.material=mat;m.parent=parent;m.isPickable=false;
  if(lined.has(m.name)){m.renderOutline=true;m.outlineWidth=m.name.includes('Olivetti')?.005:.012;m.outlineColor=edgeInk;}
  return m;
 };
 const box=(n,x,y,z,w,h,d,m,parent=root)=>assign(MB.CreateBox('App_'+n,{width:w,height:h,depth:d},scene),m,x,y,z,parent);
 const plane=(n,x,y,z,w,h,m,parent=root)=>assign(MB.CreatePlane('App_'+n,{width:w,height:h},scene),m,x,y,z,parent);
 const ground=(n,x,y,z,w,h,m,parent=root)=>assign(MB.CreateGround('App_'+n,{width:w,height:h},scene),m,x,y,z,parent);
 const cyl=(n,x,y,z,dTop,dBottom,h,m,parent=root,detail=12)=>assign(MB.CreateCylinder('App_'+n,{diameterTop:dTop,diameterBottom:dBottom,height:h,tessellation:detail},scene),m,x,y,z,parent);
 const node=(n,x,y,z,parent=root)=>{const a=new B.TransformNode('App_'+n,scene);a.position.set(x,y,z);a.parent=parent;return a;};
 const coal=solid('Coal','#333336'), iron=solid('Iron','#4f5053'), slate=solid('Slate','#6c7270'), thread=solid('Textile','#87958f'), linen=solid('Linen','#c7c1af'), pale=solid('Pale','#bcb7a5');
 const wood=solid('DarkWood','#69594e'), woodLip=solid('EdgeWood','#88796b'), base=solid('Baseboard','#585452');
 const walls=texture('Plaster',256,160,wallPaint,{bright:.14,res:4,native:true,surface:true});
 const floor=texture('Terrazzo',256,192,floorPaint,{bright:.16,res:4,native:true,surface:true});
 const tabletop=texture('DeskTop',160,78,deskPaint,{bright:.13,res:3,surface:true,finish:(g,w,h)=>{
  const r=rng(341);
  for(let i=0;i<1100;i++){const x=r()*w,y=r()*h;fill(g,x,y,.7+r()*16,.42+r()*.75,r()>.47?'#c4ab8830':'#2f29273b');}
  const a=g.createLinearGradient(0,0,w,h);a.addColorStop(0,'#bc9d8036');a.addColorStop(.65,'#ffffff00');a.addColorStop(1,'#3f333739');
  g.fillStyle=a;g.fillRect(0,0,w,h);
 }});
 const sheetMat=texture('BlanketTop',144,128,blanketPaint,{bright:.10,res:3,surface:true,finish:(g,w,h)=>{
  for(let x=0;x<w;x+=4)fill(g,x,0,.7,h,(x%8===0?'#d8dfce21':'#252e3a18'));
  for(let y=0;y<h;y+=3)fill(g,0,y,w,.62,(y%6===0?'#d8dfce1a':'#303c4426'));
  stripe(g,[[4,4],[w-5,4],[w-5,h-5],[3,h-5],[4,4]],'#434c4c56',1.8);
 }});
 ground('Terrazzo',0,.003,.16,9.7,7.15,floor);
 box('RoomSlab',0,-.071,.16,9.73,.14,7.18,coal);
 // The near facade is cut away, as in an arcade stage.
 box('NorthWest',-1.04,1.52,3.68,7.38,3.04,.18,walls);
 box('NorthEast',4.535,1.52,3.68,.46,3.04,.18,walls);
 box('DoorLintel',3.48,2.77,3.68,1.66,.53,.18,walls);
 box('WestWall',-4.81,1.52,.23,.17,3.04,6.93,walls);
 // Leave a low sidewall to communicate the volume; it doesn't obscure the camera or door.
 box('EastLowWall',4.81,.38,.23,.17,.76,6.93,walls);
 box('EastRearWall',4.81,1.9,3.24,.17,2.28,.94,walls);
 box('BackSkirting',-1.04,.082,3.57,7.38,.16,.08,base);
 box('LeftSkirting',-4.70,.082,.22,.07,.16,6.9,base);
 box('RightSkirting',4.70,.082,.22,.07,.16,6.9,base);
 const ceilingMat=solid('Ceiling','#e3dfd3',.13);
 const white=ground('WhiteCeiling',0,3.047,.17,9.67,7.08,ceilingMat);
 white.rotation.x=Math.PI;white.material.backFaceCulling=false;white.setEnabled(false);
 const crown=box('CeilingEdge',-1.04,2.98,3.54,7.38,.07,.095,pale);
 const popup=(id,x,y,z,w,h,m)=>plane(id,x,y,z,w,h,m);
 // A fixed drab dawn on the screen-width world, with cracked plastic shutters.
 box('WindowFrame',-3.13,1.94,3.545,2.22,1.74,.19,iron);
 const twilight=texture('DawnWindow',176,104,windowPaint,{bright:.64,res:3});
 popup('WindowOutside',-3.13,1.95,3.437,2.01,1.53,twilight);
 box('WindowSill',-3.13,1.15,3.40,2.24,.10,.39,slate);
 box('WindowDivider',-3.13,1.95,3.416,.052,1.60,.07,iron);
 box('WindowRail',-3.13,2.59,3.407,2.09,.043,.082,iron);
 const curtain=texture('Curtain',44,116,(g,w,h)=>{
  fill(g,0,0,w,h,'#777777');for(let x=0;x<w;x+=6){fill(g,x,0,3,h,'#5e5e5e');fill(g,x+3,0,2,h,'#838383')}
  stripe(g,[[1,h-5],[15,h-8],[28,h-6],[w-1,h-9]],'#535353',2);
 },{res:3,bright:.10});
 popup('CurtainL',-4.145,1.91,3.353,.36,1.51,curtain);
 popup('CurtainR',-2.117,1.91,3.353,.36,1.51,curtain);
 // Bed, wrinkled sheets, modest metal nightstand and a spent alarm clock.
 const bedX=-3.37,bedZ=1.81;
 box('BedBase',bedX,.225,bedZ,1.53,.29,2.50,iron);
 box('BedFrameLip',bedX,.37,bedZ,1.58,.075,2.54,slate);
 box('Mattress',bedX,.455,bedZ,1.51,.17,2.43,thread);
 box('Headboard',bedX,.60,3.04,1.57,.96,.095,wood);
 box('HeadboardCap',bedX,1.105,3.04,1.60,.048,.12,woodLip);
 box('PillowBase',bedX,.565,2.61,1.20,.18,.52,linen);
 const pillow=texture('Pillow',80,48,(g,w,h)=>{
  fill(g,0,0,w,h,'#a6a6a6');shape(g,[[2,6],[12,3],[67,3],[76,8],[77,38],[68,44],[11,44],[3,40]],'#b9b9b9');
  shape(g,[[5,15],[15,10],[61,12],[71,18],[63,34],[32,37],[10,36]],'#cbcbcb');stripe(g,[[3,38],[19,41],[58,39],[72,40]],'#8b8b8b',3);
 },{res:3,bright:.17});
 ground('PillowCreases',bedX,.658,2.61,1.22,.53,pillow);
 ground('UnmadeWool',bedX,.545,1.49,1.51,1.77,sheetMat);
 const clothSide=texture('DanglingSheet',126,42,(g,w,h)=>{
  shape(g,[[3,0],[w-1,0],[w-3,26],[103,22],[92,33],[78,29],[65,38],[51,30],[36,35],[25,29],[15,30],[3,20]],'#737373');
  stripe(g,[[6,0],[14,11],[32,8],[36,26],[50,16],[57,24],[80,14],[97,21],[114,12]],'#9a9a9a',3);
  stripe(g,[[31,4],[32,9],[35,27],[45,28]],'#515151',3);
 },{res:3,alpha:true,bright:.16});
 popup('WoolHangsAtFoot',bedX,.379,.598,1.50,.33,clothSide);
 box('BedLegA',-3.94,.09,.75,.10,.18,.11,coal);
 box('BedLegB',-2.80,.09,.75,.10,.18,.11,coal);
 trap(bedX,bedZ,1.56,2.53);
 box('Nightstand',-1.99,.33,2.90,.57,.65,.56,wood);
 box('NightstandTop',-1.99,.674,2.90,.60,.048,.58,slate);
 box('NightstandDrawer',-1.99,.515,2.608,.49,.21,.019,iron);
 box('NightstandDrawerPull',-1.99,.516,2.585,.13,.035,.034,pale);
 const alarm=texture('AlarmClock',66,29,(g,w,h)=>{
  fill(g,0,0,w,h,'#252525');fill(g,3,3,w-6,h-6,'#393939');g.fillStyle='#b9b9b9';g.font='bold 17px monospace';g.textAlign='center';g.fillText('06:42',w/2,20);
 },{res:3,bright:.42});
 box('AlarmHousing',-1.98,.754,2.82,.31,.12,.19,coal);
 popup('AlarmTime',-1.98,.755,2.719,.25,.095,alarm);
 const bottles=solid('BottleGrayGlass','#8e8e8e',.16);
 cyl('EmptyGlass',-2.20,.755,2.93,.105,.08,.134,bottles);
 trap(-1.99,2.90,.62,.60);
 // Desk is a used, unlit grey object; the lamp is the only warm source.
 const tx=.48,tz=.88;
 box('DeskBody',tx,.697,tz,1.66,.14,.80,wood);
 ground('DeskScars',tx,.768,tz,1.66,.80,tabletop);
 for(const x of [-.25,1.22])for(const z of [.58,1.17])box('DeskLeg',x,.33,z,.09,.66,.09,wood);
 box('DeskDrawer',.97,.584,.61,.49,.20,.28,iron);
 box('DeskDrawerHandle',.97,.612,.449,.16,.035,.035,pale);
 trap(tx,tz,1.68,.82);
 // A modest chair tucked to the far side, leaving the interaction side open.
 const cx=.02,cz=1.47,chair=node('ChairFallPivot',cx,0,1.67);
 box('ChairSeat',0,.425,cz-1.67,.47,.08,.48,wood,chair);
 for(const x of [-.16,.19])for(const z of [1.31,1.65])box('ChairLeg',x-cx,.196,z-1.67,.055,.4,.055,iron,chair);
 box('ChairBack',0,.757,1.705-1.67,.46,.43,.045,wood,chair);
 trap(cx,cz,.48,.50);
 function setChairFall(t=0){
  const p=chairFallPose(t);
  chair.position.set(p.x,p.y,p.z);chair.rotation.x=p.tilt;
 }

 // Typewriter Olivetti Lettera 22: shell, black keys, folded page. No emissive properties.
 const writer=node('OlivettiLettera22',.24,.782,.92);writer.rotation.y=Math.PI-.12;
 const shell=solid('OlivettiShell','#a9aca1',.025), keys=solid('Keys','#292929',.02);
 box('OlivettiShell',0,.052,0,.49,.103,.38,shell,writer);
 box('OlivettiTop',0,.112,.077,.48,.072,.195,shell,writer);
 box('OlivettiKeyWell',0,.109,-.081,.408,.013,.142,iron,writer);
 const keyboard=texture('TypewriterKeys',106,38,(g,w,h)=>{
  fill(g,0,0,w,h,'#424242');
  for(let row=0;row<3;row++)for(let col=0;col<(row===2?9:10);col++){
   const x=4+col*10+(row===2?5:0),y=3+row*9;
   fill(g,x,y,6,6,'#272727');fill(g,x+1,y+1,4,4,'#343434');fill(g,x+2,y+1,2,2,'#a9a9a9');
  }
  fill(g,22,32,60,4,'#292929');fill(g,22,32,60,1,'#787878');
 },{res:3,bright:.09});
 ground('OlivettiKeyboard',0,.118,-.081,.401,.143,keyboard,writer);
 const barrel=cyl('OlivettiCarriage',0,.173,.12,.055,.055,.56,keys,writer);
 barrel.rotation.z=Math.PI/2;
 const crank=cyl('CarriageLever',-.278,.184,.128,.021,.021,.145,pale,writer,8);
 crank.rotation.z=-.66;
 box('PaperGuide',0,.152,.135,.32,.022,.044,slate,writer);
 const label=texture('Lettera22Badge',80,14,(g,w,h)=>{
  fill(g,0,0,w,h,'#a3a3a3');g.fillStyle='#373737';g.font='bold 10px sans-serif';g.textAlign='center';g.fillText('olivetti  Lettera 22',w/2,10);
 },{res:4,bright:.13});
 popup('OlivettiLettering',0,.061,-.193,.27,.030,label,writer);
 const pageTexture=texture('InMachineLetter',96,112,(g,w,h)=>{
  fill(g,0,0,w,h,'#d4d4d4');fill(g,0,0,3,h,'#a7a7a7');fill(g,3,2,w-5,h-3,'#dcdcdc');
  grit(g,w,h,962,93,.055);
 },{res:5,bright:.16,back:false});
 const page=plane('SheetInTypewriter',0,.265,.133,.28,.31,pageTexture,writer);
 page.rotation.x=-.19;
 // Small everyday objects on the desk. A weak, single warm cone on the work surface.
 const lamp=node('LampLeftOn',.99,.788,1.13);
 const lampShade=solid('LampShade','#83786d',.15), warmShade=solid('LampInner','#bba887',.67);
 cyl('LampFoot',0,.027,0,.22,.25,.05,iron,lamp);
 cyl('LampStem',.011,.252,.012,.033,.037,.47,iron,lamp);
 cyl('LampShade',.01,.475,.034,.105,.285,.20,lampShade,lamp);
 cyl('LampShadeLip',.01,.375,.034,.244,.261,.027,warmShade,lamp);
 const light=new B.PointLight('UnaLampadaAccesa',new B.Vector3(1.0,1.18,1.162),scene);
 light.parent=root;light.diffuse=B.Color3.FromHexString('#f0d7b3');light.specular=B.Color3.Black(); light.intensity=.48;light.range=2.2;
 const warmBounce=texture('LampBounce',96,96,(g,w,h)=>{
  const a=g.createRadialGradient(w/2,h/2,2,w/2,h/2,w/2);
  a.addColorStop(0,'rgba(151,115,70,.42)');a.addColorStop(.70,'rgba(121,94,58,.17)');a.addColorStop(1,'rgba(92,72,49,0)');
  g.fillStyle=a;g.fillRect(0,0,w,h);
 },{alpha:true,bright:.28});
 // Not tiled and not bright enough to look magical; real light still does the work.
 warmBounce.transparencyMode=2;warmBounce.alpha=.31;warmBounce.disableDepthWrite=true;
 ground('DeskLightPool',.91,.774,.91,.76,.58,warmBounce);
 const cup=cyl('DarkCoffeeCup',-.115,.826,.85,.138,.117,.102,iron);
 cyl('CoffeeCupRim',-.115,.888,.85,.14,.133,.014,pale);
 cyl('CoffeeInCup',-.115,.889,.85,.113,.113,.009,coal);
 const cupHandle=MB.CreateTorus('App_CupHandle',{diameter:.083,thickness:.015,tessellation:10},scene);
 assign(cupHandle,iron,-.043,.837,.854);cupHandle.rotation.x=Math.PI/2;
 box('OverdueEnvelope',1.08,.777,.61,.23,.009,.13,linen).rotation.y=.24;
 box('CigarettePack',-.21,.789,1.102,.138,.03,.095,thread).rotation.y=-.34;
 // CRT, narrow dresser and radiator; period cues in the clutter rather than modern electronics.
 trap(-3.80,-1.92,1.53,.76);
 box('TVStand',-3.80,.30,-1.92,1.53,.58,.75,wood);
 box('TVStandTop',-3.80,.607,-1.92,1.58,.065,.79,slate);
 box('TVStandSlidingDoor',-3.80,.30,-2.31,1.37,.35,.035,iron);
 box('VHSStack',-4.27,.684,-1.90,.36,.078,.47,coal);
 const tv=node('CRTRoot',-3.73,.639,-1.95);tv.rotation.y=.27;
 box('CRTBody',0,.31,0,.76,.57,.55,iron,tv);
 box('CRTBezel',0,.31,-.282,.71,.51,.053,coal,tv);
 const tvGlass=texture('OffCRT',112,80,(g,w,h)=>{
  const a=g.createRadialGradient(57,46,2,57,46,65);a.addColorStop(0,'#494949');a.addColorStop(1,'#292929');g.fillStyle=a;g.fillRect(0,0,w,h);
  stripe(g,[[8,17],[35,8],[89,10]],'#535353',4);stripe(g,[[18,61],[58,65],[94,61]],'#242424',2);
  grit(g,w,h,230,200,.035);
 },{res:2,bright:.12});
 popup('CRTScreen',-.045,.32,-.314,.50,.36,tvGlass,tv);
 for(const y of [.22,.31,.40])cyl('CRTButton',.284,y,-.319,.043,.043,.025,pale,tv,8).rotation.x=Math.PI/2;
 const radiator=box('Radiator',-.95,.59,3.436,1.20,.68,.19,slate);
 for(let i=0;i<8;i++)box('RadiatorRib',-1.44+i*.14,.595,3.312,.07,.61,.065,thread);
 cyl('RadiatorPipe',-.28,.35,3.405,.047,.047,.6,slate);
 // Hall necessities: coat, shoes, rotary-era telephone and calendar.
 const coat=texture('HallCoat',98,128,(g,w,h)=>{
  g.clearRect(0,0,w,h);shape(g,[[36,6],[51,5],[64,13],[77,18],[91,89],[74,94],[66,51],[65,112],[33,115],[28,59],[21,92],[8,87],[20,20]],'#4e4e4e');
  shape(g,[[40,12],[56,11],[70,20],[80,69],[72,70],[65,39],[64,100],[39,109],[31,49],[22,74],[16,74],[25,23]],'#646464');
  stripe(g,[[51,12],[47,34],[54,59],[53,106]],'#343434',3);stripe(g,[[28,44],[35,71],[40,99]],'#909090',2);
 },{res:3,alpha:true,bright:.17});
 popup('HallCoat',1.66,1.80,3.50,.54,1.31,coat);
 box('CoatRack',1.65,2.44,3.48,.88,.065,.052,iron);
 const entryBench=box('EntryShoeBench',1.68,.29,3.24,.78,.28,.38,wood);
 trap(1.68,3.24,.8,.40);
 const shoe=(x,z,rot)=>{const p=node('OldShoe',x,.02,z);p.rotation.y=rot;
 box('ShoeSole',0,.026,0,.115,.039,.261,coal,p);box('ShoeUpper',0,.079,.049,.107,.068,.142,iron,p);box('ShoeToe',0,.059,-.060,.111,.056,.132,slate,p);};
 shoe(1.46,2.88,-.36);shoe(1.72,2.82,.80);
 box('PhoneStand',-1.21,.26,-2.60,.67,.49,.54,wood);
 box('PhoneBase',-1.21,.565,-2.60,.38,.098,.26,coal);
 box('PhoneHandset',-1.22,.639,-2.60,.38,.06,.085,iron).rotation.y=.16;
 cyl('PhoneDial',-1.20,.621,-2.682,.13,.13,.018,slate);
 trap(-1.21,-2.6,.68,.55);
 const calendar=texture('Calendar',90,109,(g,w,h)=>{
  fill(g,0,0,w,h,'#c7c7c7');fill(g,4,3,w-8,20,'#828282');g.fillStyle='#2e2e2e';g.font='bold 9px monospace';g.textAlign='center';g.fillText('NOVEMBRE',w/2,16);
  g.font='7px monospace';
  for(let i=0;i<30;i++){const x=9+i%7*12,y=35+Math.floor(i/7)*13;g.fillText(String(i+1),x,y);}
 },{res:3,bright:.30});
 popup('KitchenCalendar',.42,2.09,3.54,.35,.45,calendar);
 // Small kitchenette, one mug drying, dull tiles and a fridge with bits of paper.
 trap(2.35,2.36,.71,1.46);
 box('KitchenSideboard',2.35,.42,2.36,.71,.83,1.45,wood);
 box('KitchenWorktop',2.35,.864,2.36,.76,.065,1.51,slate);
 box('CabinetPull',1.984,.57,2.14,.026,.057,.16,pale);
 box('CabinetPull',1.984,.57,2.60,.026,.057,.16,pale);
 box('SinkBasin',2.35,.902,2.69,.50,.019,.36,iron);
 box('SinkWell',2.35,.915,2.69,.39,.010,.25,coal);
 const tap=cyl('TapStem',2.56,1.02,2.78,.041,.046,.202,pale);
 const faucet=cyl('TapSpout',2.50,1.102,2.78,.04,.04,.122,pale);
 faucet.rotation.z=Math.PI/2;
 cyl('Kettle',2.33,1.002,1.93,.19,.27,.185,bottles);
 const wetCup=cyl('WetCup',2.56,.955,2.17,.094,.091,.09,pale);
 trap(4.23,1.83,.77,1.16);
 box('Fridge',4.23,.89,1.83,.76,1.77,1.14,thread);
 box('FridgeDoor',3.837,1.075,1.83,.059,1.43,1.10,pale);
 box('FridgeDoorHandle',3.79,1.075,1.58,.048,.23,.049,iron);
 const magnet=box('FridgeNote',3.801,1.27,1.93,.013,.149,.12,linen);
 box('FridgeMagnet',3.787,1.339,1.94,.024,.022,.04,coal);
 box('FreezerHandle',3.78,1.63,2.05,.05,.043,.17,slate);
 // Two plain doors: bedroom is suggested offscreen, the hall exit is interactive.
 const opening={x:3.55,y:0,z:3.50};
 const doorHinge=node('HomeExitHinge',2.76,0,3.55);
 box('ExitJambLeft',2.704,1.28,3.587,.105,2.56,.20,woodLip);
 box('ExitJambRight',4.263,1.28,3.587,.105,2.56,.20,woodLip);
 box('ExitHeader',3.485,2.54,3.59,1.67,.10,.215,woodLip);
 box('ExitDoorBody',.718,1.259,0,1.438,2.50,.08,wood,doorHinge);
 for(const y of [.80,1.715]){
  box('ExitDoorPanel',.719,y,-.047,1.14,.73,.021,slate,doorHinge);
  box('ExitDoorPanelInset',.719,y,-.064,1.035,.618,.018,wood,doorHinge);
 }
 box('ExitKnobRose',1.239,1.219,-.079,.077,.124,.019,iron,doorHinge);
 cyl('ExitKnob',1.251,1.24,-.116,.070,.075,.074,pale,doorHinge).rotation.x=Math.PI/2;
 box('ExitStrike',4.25,1.23,3.495,.044,.126,.040,pale);
 ground('DoorMat',3.52,.019,3.075,1.33,.62,texture('DoorMatPile',130,55,(g,w,h)=>{
  fill(g,0,0,w,h,'#454545');g.strokeStyle='#686868';g.lineWidth=3;g.strokeRect(4,4,w-8,h-8);grit(g,w,h,52,730,.12);
 },{res:3,bright:.11}));
 // A drab landing is all that can be seen as the front door moves.
 const landing=node('ThresholdLanding',3.51,0,3.78);
 box('LandingWall',0,1.32,1.16,1.98,2.78,.10,walls,landing);
 box('LandingFloor',0,-.08,.51,1.96,.14,1.41,slate,landing);
 box('LandingSide',-.98,1.31,.53,.11,2.64,1.41,walls,landing);
 const openDoor=(open)=>{doorHinge.rotation.y=-clamp(typeof open==='number'?open:+!!open,0,1)*1.48;};
 const ceiling=(on)=>white.setEnabled(!!on);
 return {root,spawn:{x:-2.08,z:.88},letter:{x:.24,y:.79,z:.92,mesh:writer,sheet:page,pageTexture},door:opening,
  bounds:{minX:-4.62,maxX:4.62,minZ:-3.20,maxZ:3.54},solids,setDoor:openDoor,ceiling,setChairFall,chair,lights:[light],
  anchors:{eye:{x:-3.24,y:.92,z:2.55},overview:{x:.15,y:7.05,z:-8.15},target:{x:0,y:.85,z:.9},ceilingTarget:{x:-3.20,y:3.04,z:2.55}}};
}
