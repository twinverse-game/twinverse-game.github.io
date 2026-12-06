/** Caffè Aurora, a horizontal arcade interior and non-injurious crowd encounter. */
import {createAuroraCast} from './aurora-cast.mjs?v=r25';
const bounds=Object.freeze({minX:-6.30,maxX:24.50,minZ:-4.98,maxZ:6.45});
const spawn=Object.freeze({x:-2.45,z:-3.85});
const register=Object.freeze({x:20.80,z:-1.55});
const exit=Object.freeze({x:-2.50,z:-4.65});
export const auroraCamera=Object.freeze({eye:Object.freeze({x:-.30,y:3.58,z:-10.90}),target:Object.freeze({x:-.30,y:1.24,z:-2.45}),fov:.9});
export const auroraScroll=Object.freeze({minX:-.30,maxX:20.25,lead:1.55,backLead:.55});
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const distance=(a,b)=>a&&b?Math.hypot(a.x-b.x,a.z-b.z):Infinity;
const toward=(a,b)=>{const d=distance(a,b)||1;return {x:(b.x-a.x)/d,z:(b.z-a.z)/d}};
const asSeed=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const AXIS=Object.freeze({x:0,z:1});
// Sparser entry, then a shoulder-to-shoulder surge across the last five lanes.
const ROWS=[
 {x: 4.10,z:-1.62},{x: 6.35,z:.16},{x:8.55,z:-.81},{x:10.10,z:1.04},
 {x:13.05,z:-.93},{x:14.05,z:.96},{x:14.78,z:-1.72},
 {x:15.38,z:-.25},{x:15.86,z:1.31},{x:16.10,z:-2.18},{x:16.58,z:.55},
 {x:17.16,z:1.57},{x:17.83,z:-1.34},{x:18.02,z:.05},{x:18.31,z:.91},
 {x:18.53,z:-2.23},{x:18.70,z:-.94},{x:18.99,z:1.50},{x:19.11,z:.10},
 {x:19.22,z:-2.84},{x:19.43,z:-1.57},{x:19.95,z:-.50},{x:19.99,z:-2.30},{x:20.32,z:.43}
];
const SURGE_X=14.85;
const MOVES=Object.freeze({
 punch:{reach:1.48,lane:.80,side:.46,max:2,power:1.21,cool:.24},
 kick:{reach:2.20,lane:1.12,side:.64,max:3,power:1.90,cool:.43},
 grapple:{reach:1.33,lane:.78,side:.36,max:1,power:2.53,cool:.63}
});
const TABLE_CROWD=[
 {id:'amico',x:-2.40,z:-.46,side:-1},{id:'pensionato',x:-.64,z:-.28,side:1},
 {id:'insegnante',x:-3.94,z:2.75,side:-1},{id:'muratore',x:-2.18,z:2.92,side:1}
];
const WIDTH=.34;
const ASIDES=Object.freeze({
 giornale:'«Sul giornale danno pioggia fino a domenica.»',
 pendolare:'«Se perdo anche questo treno, faccio prima a piedi.»',
 operaio:'«Un caffè doppio, e poi vado in officina.»',
 signora:'«Io ero qui prima che spostassero quel paletto.»',
 sportivo:'«Ho lasciato la bici fuori. Spero che non piova.»',
 studentessa:'«Oggi mi chiede proprio il capitolo che ho saltato.»',
 artigiana:'«C’era meno confusione quando aprivano alle sei.»',
 impiegato:'«Dieci minuti di fila per un caffè da bere in due.»',
 turista:'«Aspetta, com’era? Un caffè macchiato.»',
 corriere:'«Mi restano sette consegne. Prima, però, colazione.»',
 amico:'«Buona questa brioche. Prendine una anche tu.»',
 pensionato:'«Che tipo strano, quello che è appena entrato…»',
 insegnante:'«Ho corretto tutti i compiti tranne l’ultimo.»',
 muratore:'«Le piastrelle nuove le hanno posate storte.»',
 barista:'«La prossima comanda, per favore.»',
 cameriera:'«Due tazzine pulite per il bancone.»'
});

function overlap(x,z,b,r=.14){
 return x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r;
}
export function createAurora(B,scene,{createPatron,atlas}={}){
 const root=new B.TransformNode('Aurora · Interno',scene);root.position.y=0;root.setEnabled(false);
 const solids=[],groups=new Map(),rand=asSeed(88525);
 const C=n=>B.Color3.FromHexString(n);
 function mat(name,color,glow,texture){
  const m=new B.StandardMaterial(name,scene);m.diffuseColor=C(color);
  m.specularColor=B.Color3.Black();m.emissiveColor=C(glow??'#111112');
  if(texture){m.diffuseTexture=texture;m.emissiveTexture=texture;}
  return m;
 }
 function tex(name,w,h,paint,repeat=false){
  const t=new B.DynamicTexture(name,{width:w,height:h},scene,true,B.Texture.NEAREST_NEAREST_MIPNEAREST);
  const c=t.getContext();c.imageSmoothingEnabled=false;paint(c,w,h);t.update();
  if(repeat)t.wrapU=t.wrapV=B.Texture.WRAP_ADDRESSMODE;
  return t;
 }
 function randomPixels(c,w,h,num,alpha){
  for(let i=0;i<num;i++){c.globalAlpha=rand()*alpha;c.fillStyle=rand()<.52?'#191817':'#f1e7d4';
   c.fillRect(rand()*w|0,rand()*h|0,1+(rand()*4|0),1+(rand()*2|0));}
  c.globalAlpha=1;
 }
 function slate(name,base,depth){
  return tex(name,128,128,(c,w,h)=>{
   c.fillStyle=base;c.fillRect(0,0,w,h);
   for(let y=0;y<4;y++)for(let x=0;x<4;x++){
    const xx=x*32,yy=y*32,k=(x+y)%2;
    c.fillStyle=k?'#85827a':'#777871';c.fillRect(xx+1,yy+1,30,30);
    c.fillStyle='rgba(195,184,158,.24)';c.fillRect(xx+1,yy+1,30,1);
    c.fillStyle='rgba(28,27,24,.34)';c.fillRect(xx+1,yy+30,30,1);
   }
   randomPixels(c,w,h,depth,.43);
  },true);
 }
 function add(o,m,parent=null){
  o.material=m;o.isPickable=false;
  if(parent){o.parent=parent;return o}
  if(!groups.has(m))groups.set(m,[]);groups.get(m).push(o);return o;
 }
 let uid=0;
 function box(x,y,z,w,h,d,m,name='Aurora',parent=null){
  const o=B.MeshBuilder.CreateBox(name+' '+uid++,{width:w,height:h,depth:d},scene);o.position.set(x,y,z);return add(o,m,parent);
 }
 function cylinder(x,y,z,diameter,height,m,name='Aurora',parent=null,edges=15){
  const o=B.MeshBuilder.CreateCylinder(name+' '+uid++,{diameter,height,tessellation:edges},scene);o.position.set(x,y,z);return add(o,m,parent);
 }
 const flat=(x,z,w,d,m,y=.022)=>box(x,y,z,w,.012,d,m);
 function collision(x,z,w,d,label){
  solids.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,label});
 }
 const floor=mat('Aurora · cementine grigie','#ffffff','#242327',slate('Aurora · pavimento', '#424244',700));
 floor.diffuseTexture.uScale=5;floor.diffuseTexture.vScale=5;
 floor.diffuseTexture.uScale=10;
 flat(9.10,.76,30.96,11.50,floor,0);
 const border=mat('Aurora · legno scuro','#474746','#1b1918');
 const upper=mat('Aurora · opalina invecchiata','#818277','#2b2924',tex('Aurora · smalto umido',128,128,(c,w,h)=>{
  c.fillStyle='#aba9a0';c.fillRect(0,0,w,h);randomPixels(c,w,h,1700,.29);
  for(let i=0;i<8;i++){c.fillStyle='rgba(53,53,52,.16)';c.fillRect(9+i*16,19,1,93);}
 }));
 const trim=mat('Aurora · modanatura','#79766b','#302b26');
 const window=mat('Aurora · vetrata opaca','#535e61','#344247');
 const metal=mat('Aurora · metallo','#8b8b83','#2d2c2a');
 const black=mat('Aurora · bachelite','#303033','#171719');
 const ivory=mat('Aurora · ceramica','#cfc8ad','#484236');
 const shade=mat('Aurora · ombra','#232326',null);shade.alpha=.43;
 const leather=mat('Aurora · vinile','#7b6359','#2c2320');
 const cane=mat('Aurora · rovere usato','#8c7964','#393127',tex('Aurora · impiallacciatura',128,128,(c,w,h)=>{
  c.fillStyle='#a18e76';c.fillRect(0,0,w,h);
  for(let i=0;i<190;i++){const y=rand()*h|0;c.fillStyle=i%3?'#8f7c67':'#b4a08a';c.globalAlpha=.22+rand()*.28;c.fillRect(0,y,(.4+rand()*.6)*w,1);}
  c.globalAlpha=1;randomPixels(c,w,h,280,.29);
 }));
 const amber=mat('Aurora · ottone opaco','#aa9368','#50452e');
 const softGold=mat('Aurora · segno gesso','#d9be80','#675237');
 const coffee=mat('Aurora · caffè','#534037','#251b13');
 const pastry=mat('Aurora · cornetto','#aa8659','#4f3624');
 const glass=mat('Aurora · schermo vetrina','#a0aca8','#394344');glass.alpha=.34;
 box(9.10,1.43,6.52,31.0,2.85,.17,upper,'Parete retro scenografica');
 box(9.10,2.88,6.52,31.0,.12,.19,border,'Cornicione retro');
 for(const [k,x] of [[-1,-6.38],[1,24.49]]){
  box(x,.50,.76,.15,1.0,11.53,upper,'Parete laterale bassa');
  box(x,1.03,.76,.17,.052,11.53,border,'Profilo parete');
  flat(x-k*.21,.76,.16,11.50,trim);
 }
 // Low near wall with an obvious left-hand doorway; nothing above the opening can
 // occlude the first walkable shot.
 for(const [x,w] of [[-5.01,2.69],[11.53,25.92]]){
  box(x,.17,-4.91,w,.34,.16,upper,'Muretto facciata cutaway');
  box(x,.345,-4.91,w,.05,.18,trim);
 }
 for(const x of [-3.58,-1.42]){
  box(x,.28,-4.91,.115,.56,.14,border,'Stipite ingresso ribassato');
  box(x,.563,-4.91,.22,.07,.22,trim);
 }
 flat(exit.x,-4.74,2.14,.28,border,.026);flat(exit.x,-4.54,1.47,.085,amber,.031);
 for(let i=0;i<12;i++)flat(exit.x-.715+i*.13,-4.74,.042,.20,trim,.036);
 // Service island on the right, across Z. Its front faces LEFT, not the camera.
 const counterX=22.05,counterZ=.38,w=1.46,d=6.22;
 flat(counterX-.12,counterZ,w+.30,d+.22,shade,.027);
 box(counterX,.51,counterZ,w,1.02,d,cane,'Bancone laterale a destra');
 box(counterX,1.04,counterZ,w+.16,.13,d+.16,trim,'Top bancone');
 box(counterX-w*.507,.83,counterZ,.04,.105,d-.12,border,'Fascia bancone rivolta a sinistra');
 for(let i=0;i<10;i++)box(counterX-w*.51,.48,counterZ-2.8+i*.617,.027,.75,.029,trim);
 collision(counterX,counterZ,w,d,'Bancone');
 // Close off the small staff-only area past the counter, without placing props along the rear wall.
 collision(23.48,.76,2.23,11.55,'Zona personale dietro al bancone');
 box(22.27,1.24,2.40,.64,.33,1.53,metal,'Macchina espresso');
 box(22.20,1.446,2.40,.57,.12,1.15,black,'Gruppo macchina');
 box(22.18,1.514,2.44,.15,.043,1.08,trim,'Vassoio macchina');
 for(const k of [-1,1]){box(21.86,1.29,2.40+k*.31,.16,.12,.16,black,'Braccetto');cylinder(22.30,1.562,2.40+k*.30,.23,.09,ivory,'Tazzina macchina');}
 box(22.31,1.19,3.33,.28,.22,.29,black,'Macina');
 cylinder(22.31,1.44,3.33,.27,.25,coffee,'Tramoggia');
 box(21.88,1.18,register.z,.55,.19,.76,black,'Cassetto cassa');
 box(21.98,1.31,register.z,.40,.12,.63,metal,'Cassa');
 box(22.08,1.392,register.z,.15,.047,.55,window,'Display cassa');
 box(21.72,1.371,register.z-.17,.057,.056,.14,ivory,'Scontrino');
 for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)box(21.78+j*.041,1.382,register.z+i*.118,.042,.026,.084,black,'Tasto cassa');
 box(22.01,1.13,.53,.76,.094,1.70,black,'Vetrina base');
 box(22.01,1.43,.53,.74,.49,1.69,glass,'Vetrina vetro');
 for(const k of [-1,1]){box(22.01,1.39,.53+k*.845,.75,.5,.04,metal);box(22.01+k*.355,1.68,.53,.045,.03,1.76,metal);}
 function cornetto(x,y,z,m=pastry,parent=null){
  cylinder(x,y,z,.189,.054,m,'Cornetto centro',parent,8);
  const a=box(x-.078,y,z+.04,.10,.045,.066,m,'Cornetto punta',parent),b=box(x+.079,y,z+.04,.10,.045,.066,m,'Cornetto punta',parent);
  a.rotation.y=-.44;b.rotation.y=.44;
 }
 for(let i=0;i<4;i++){cornetto(21.86,1.215,-.04+i*.37);cornetto(22.17,1.215,-.04+i*.37);}
 function cup(x,y,z,parent=null){
  cylinder(x,y-.009,z,.252,.035,ivory,'Piattino',parent);
  cylinder(x,y+.051,z,.133,.122,ivory,'Tazzina',parent);
  cylinder(x,y+.114,z,.102,.017,coffee,'Caffè',parent);
  box(x+.079,y+.046,z,.055,.05,.039,ivory,'Manico',parent);
 }
 const trayModel=new B.TransformNode('Servizio di Ignazio',scene);trayModel.parent=root;
 trayModel.position.set(21.91,1.13,-2.36);trayModel.rotation.y=Math.PI/2;
 box(0,.028,0,1,.045,.42,metal,'Vassoio ordinazione',trayModel);
 cup(-.25,.08,0,trayModel);cylinder(.19,.092,0,.29,.027,ivory,'Piatto',trayModel);cornetto(.19,.124,.01,pastry,trayModel);
 trayModel.setEnabled(false);
 for(let i=0;i<5;i++)cylinder(22.31,1.162,.24+i*.16,.16,.115,i%2?ivory:metal,'Bicchiere');
 const menuTex=tex('Aurora · lavagna',512,128,(c,w,h)=>{
  c.fillStyle='#333432';c.fillRect(0,0,w,h);c.lineWidth=5;c.strokeStyle='#7d796c';c.strokeRect(4,4,w-8,h-8);
  c.fillStyle='#dbcda6';c.textAlign='center';c.font='bold 34px Georgia';c.fillText('CAFFÈ AURORA',w/2,43);
  c.font='18px monospace';c.fillText('ESPRESSO  /  CORNETTI  /  COLAZIONE',w/2,80);
  c.fillStyle='#a9a290';c.fillRect(74,94,w-148,2);
 });
 const menuMat=mat('Aurora · insegna','#ffffff','#3f3b31',menuTex);menuMat.backFaceCulling=false;
 // Caffè lettering is flush wall dressing; checkout signage lives at the side counter.
 const banner=B.MeshBuilder.CreatePlane('Insegna Aurora dipinta sulla parete',{width:4.96,height:1.24,sideOrientation:B.Mesh.DOUBLESIDE},scene);banner.position.set(11.62,2.03,6.405);add(banner,menuMat);
 const signTex=tex('Aurora · Cassa a destra',256,96,(c,w,h)=>{
  c.fillStyle='#322720';c.fillRect(0,0,w,h);c.lineWidth=7;c.strokeStyle='#c9a768';c.strokeRect(4,4,w-8,h-8);
  c.fillStyle='#fae1ab';c.textAlign='center';c.font='bold 42px monospace';c.fillText('CASSA',w/2,63);
 });
 const signMat=mat('Aurora · cartello cassa','#ffffff','#5b462a',signTex);signMat.backFaceCulling=false;
 const checkoutSign=B.MeshBuilder.CreatePlane('Cassa all’estrema destra',{width:1.64,height:.58,sideOrientation:B.Mesh.DOUBLESIDE},scene);
 checkoutSign.position.set(21.54,2.30,-1.43);add(checkoutSign,signMat);
 box(22.15,1.66,-1.48,.055,.99,.055,metal,'Piantana cartello cassa');
 // Tables at the edges retain an open center lane and a separate way back to the door.
 function table(x,z,large=false,seated=null){
  const side=large?1.39:1.17;
  flat(x+.08,z-.09,side+.35,side+.31,shade,.03);
  box(x,.34,z,.15,.68,.15,border,'Gamba tavolo');
  box(x,.714,z,side,.109,side,cane,'Tavolino');
  collision(x,z,side,side,'Tavolo');
  if(seated){
   for(const p of seated){
    box(p.x,.277,p.z,.42,.103,.44,leather,'Sedia occupata');
    box(p.x+p.side*.22,.54,p.z,.065,.49,.48,border,'Schienale');
    collision(p.x,p.z,.34,.36,'Sedia occupata');
   }
  }else for(const k of [-1,1]){
   box(x,.277,z+k*(side*.5+.37),.44,.103,.42,leather,'Sedia');
   box(x,.54,z+k*(side*.5+.56),.48,.49,.065,border,'Schienale');
  }
  cup(x-.23,.8,z+.11);cylinder(x+.16,.805,z-.14,.33,.035,ivory,'Piatto tavolo');cornetto(x+.16,.843,z-.14);
 }
 table(-1.52,-.37,false,TABLE_CROWD.slice(0,2));table(-3.06,2.84,false,TABLE_CROWD.slice(2));
 table(4.79,-3.25,true);table(4.87,-.54);
 for(const row of [{x:2.32,z:2.72},{x:8.40,z:2.73},{x:12.68,z:2.86}]){
  flat(row.x,row.z,.35,.37,shade,.032);cylinder(row.x,.40,row.z,.073,.79,metal,'Paletto coda');
  cylinder(row.x,.023,row.z,.33,.045,black,'Base paletto');
  cylinder(row.x,.807,row.z,.128,.10,amber,'Testa paletto');
  collision(row.x,row.z,.24,.24,'Paletto');
 }
 for(let x=2;x<=13.8;x+=.60)flat(x,2.87,.34,.055,amber,.027);
 for(let x=.60;x<=20.0;x+=.51)flat(x,-2.62,.29,.043,trim,.027);
 for(const x of [3.1,7.7,17.4]){box(x,1.75,6.399,2.3,1.4,.064,window,'Vetro opaco Aurora a filo parete');box(x,1.75,6.364,.06,1.4,.019,border,'Montante');}
 for(const x of [4.1,9.3,14.4,18.75]){const a=box(x,.031,-1.89,.36,.017,.065,softGold,'Freccia pavimento destra');a.rotation.y=.54;const b=box(x,.032,-2.08,.36,.017,.065,softGold,'Freccia pavimento destra');b.rotation.y=-.54;}
 const ring=(x,z)=>{
  const o=B.MeshBuilder.CreateTorus('Segno interazione Aurora',{diameter:1.06,thickness:.039,tessellation:30},scene);
  o.position.set(x,.04,z);o.material=softGold;o.parent=root;o.isPickable=false;return o;
 };
 const registerRing=ring(register.x,register.z),exitRing=ring(exit.x,exit.z);exitRing.setEnabled(false);
 const gapMotionMat=mat('Aurora · movimento comico','#baaa82','#624d32');
 const accents=Array.from({length:5},(_,i)=>{
  const q=box(0,.41,0,.36,.025,.048,gapMotionMat,'Tratto passo comico',root);
  q.setEnabled(false);return q;
 });
 for(const [m,list] of groups){
  if(!list.length)continue;
  const merged=list.length>1?B.Mesh.MergeMeshes(list,true,true,undefined,false,false):list[0];
  if(merged){merged.material=m;merged.parent=root;merged.isPickable=false;}
 }

 const cast=createAuroraCast(B,scene,atlas);
 const keys=cast.roster?.map((row,i)=>typeof row==='string'?row:row.id??i)??[];
 function handle(i,variation=0){
  const id=typeof i==='string'?i:keys[i]??i;
  const h=(createPatron??cast.make)(id,variation);
  if(h?.mesh)h.mesh.parent=root;
  return h;
 }
 const queues=['giornale','pendolare','operaio','signora','sportivo','studentessa','artigiana','impiegato','turista','corriere'];
 const crowd=ROWS.map((p,i)=>({i,id:queues[i%queues.length],art:handle(queues[i%queues.length],Math.floor(i/queues.length)),spawn:p,pos:{...p},heading:AXIS,
   hold:0,turn:0,phase:'queue',sway:(i*.812+1)%1,move:false,nudge:null,wait:2.4+i*1.35,rejoin:0}));
 const tables=TABLE_CROWD.map(p=>({id:p.id,art:handle(p.id),x:p.x,z:p.z,side:p.side}));
 const staff=[{id:'barista',art:handle('barista'),x:22.98,z:-1.55},{id:'cameriera',art:handle('cameriera'),x:23.15,z:2.27}];
 let clock=0,phase='queue',asked=false,collectAt=Infinity,finishAt=Infinity,burst=null,served=0,notice=null,asideAt=2.2,madeRoom=false,attackAt=0;
 const spoken=new Set(),actors=new Map();
 let players=[],rivalAt=0,rivals=null,rivalHits=0,retaliationStarts=0,fleeAt=Infinity;
 const pressure=x=>clamp((x-5)/(register.x-5),0,1);
 function crowdRivalry(focus,activeEnd){
  if(!activeEnd){rivals=null;return;}
  if(rivals){
   const {a,b,at}=rivals;
   if(!active(a)||!rivals.hit&&!active(b)){rivals=null;return;}
   if(clock>=at+.26&&!rivals.hit){
    rivals.hit=true;
    if(distance(a.pos,b.pos)<1.70&&startle(b,a.pos,.93)){
      b.hitMove='punch';rivalHits++;
      burst={x:b.pos.x,z:b.pos.z,start:clock};
    }
   }
   if(clock>at+.51)rivals=null;
   return;
  }
  if(clock<rivalAt)return;
  rivalAt=clock+1.18;
  const pool=crowd.filter(n=>n.anchorX>15.1&&active(n)&&n.intent==='ambient'&&distance(n.pos,focus)<5.2);
  if(!pool.length)return;
  const start=Math.floor(clock*1.6)%pool.length;
  for(let i=0;i<pool.length;i++){
   const a=pool[(start+i)%pool.length],b=pool.find(k=>k!==a&&distance(a.pos,k.pos)<1.5);
   if(b){rivals={a,b,at:clock,hit:false};break;}
  }
 }
 const staticClear=(x,z,r=.15)=>x>bounds.minX+r&&x<bounds.maxX-r&&z>bounds.minZ+r&&z<bounds.maxZ-r&&!solids.some(b=>overlap(x,z,b,r));
 const actorFor=id=>{if(!actors.has(id))actors.set(id,{readyAt:0,lastAt:-99,combo:0,immuneUntil:0});return actors.get(id);};
 const normalize=h=>{const d=Math.hypot(h?.x||0,h?.z||0);return d>.001?{x:h.x/d,z:h.z/d}:{x:1,z:0};};
 const actorList=p=>(Array.isArray(p)?p:[p]).filter(q=>q&&Number.isFinite(q.x)&&Number.isFinite(q.z));
 const closest=(n,arr=players)=>arr.reduce((a,b)=>distance(a,n.pos)<=distance(b,n.pos)?a:b,null);
 const active=n=>n.phase==='queue'&&!n.knock&&n.rejoin<=0;
 const hittable=n=>active(n);
 function move(n,q,dt,speed,player,{contact=false}={}){
  const v=toward(n.pos,q),d=distance(n.pos,q);
  if(d<.045)return false;
  const amount=Math.min(speed*dt,d),before=n.pos;
  const axes=[[before.x+v.x*amount,before.z+v.z*amount],[before.x+v.x*amount,before.z],[before.x,before.z+v.z*amount]];
  for(const [x,z] of axes){
   if(Math.hypot(x-before.x,z-before.z)<.0001||!staticClear(x,z,.13)&&!(contact&&n.seated&&x>bounds.minX+.13&&x<bounds.maxX-.13&&z>bounds.minZ+.13&&z<bounds.maxZ-.13&&!solids.some(b=>overlap(x,z,b,.13)&&!(b.label==='Sedia occupata'&&overlap(n.x,n.z,b,.03)))))continue;
   if(!contact&&[player,...players].some(p=>distance({x,z},p)<.49&&distance({x,z},p)<distance(before,p)))continue;
   if(!contact&&crowd.some(o=>o!==n&&o.phase!=='gone'&&!o.knock&&distance({x,z},o.pos)<WIDTH*.93&&distance({x,z},o.pos)<distance(before,o.pos)))continue;
   n.pos={x,z};n.heading=v;return true;
  }
  return false;
 }
 function startle(n,player,power){
  const v=toward(player,n.pos);
  const lateral=n.pos.z>.06?1:-1,dir=Math.abs(v.x)>.25?Math.sign(v.x):1;
  const options=[];
  for(const lane of [lateral,-lateral])for(const xoff of [.38,.74,0,-.42]){
   const x=clamp(n.pos.x+dir*xoff*power,bounds.minX+.45,bounds.maxX-.45);
   const z=clamp(n.pos.z+(lane*.88+v.z*.24)*power,-4.32,4.27);
   if(staticClear(x,z,.20)&&distance({x,z},n.pos)>.38)options.push({x,z});
  }
  n.nudge=options.find(q=>crowd.every(o=>o===n||o.phase==='gone'||distance(q,o.pos)>.57))??options[0];
  if(!n.nudge)return false;
  n.turn=.28+power*.11;n.hold=.66+power*.23;n.rejoin=power>1.3?5.0:3.0;
  n.intent='recover';n.until=clock+n.hold;
  n.heading=toward(n.pos,player);
  return true;
 }
 function knockDown(n,p,move,power,actorId){
  // If there's no safe knockback at the edge, the fall still takes place in situ.
  startle(n,p,power);
  n.knock={at:clock,move,actorId,from:{...n.pos}};
  n.hitMove=move;n.intent='recover';n.rejoin=0;
  n.heading=toward(n.pos,p);
  n.retaliate=null;
 }
 function escaped(n){n.phase='gone';n.art?.setEnabled(false);served++;}
 function runToExit(n,dt,target){
  if(clock<n.fleeAt)return {moving:false,pose:'windup'};
  // Run along the clear foreground lane, never through the left table or counter.
  const path=n.escape??[];
  const q=path[n.exitLeg];
  if(!q){escaped(n);return null;}
  let moving=move(n,q,dt,4.35+(n.i%4)*.26,target,{contact:true});
  if(distance(n.pos,q)<.23){n.exitLeg++;n.stuck=0;}
  else if(moving)n.stuck=0;
  else if((n.stuck+=dt)>.5){n.exitLeg++;n.stuck=0;}
  if(n.exitLeg>=path.length&&distance(n.pos,exit)<.48){escaped(n);return null;}
  // Very rare final tie against a static collision: keep the exit as the destination.
  if(n.exitLeg>=path.length)n.exitLeg=path.length-1;
  return {moving,pose:'leave'};
 }
 function evacuate(){
  fleeAt=clock;rivals=null;
  for(const n of [...crowd,...tables]){
   if(n.phase==='gone')continue;
   n.phase='flee';n.fleeAt=clock+(n.i%6)*.09;n.intent='ambient';n.knock=null;
   n.nudge=null;n.rejoin=n.turn=n.hold=0;n.retaliate=null;n.exitLeg=0;n.stuck=0;
   // At the left table, circle its outside edge before heading to the door.
   n.escape=n.seated&&n.z>1
     ?[{x:n.x,z:1.48},{x:-3.22,z:1.48},{x:-3.22,z:-3.86},{x:-2.50,z:-4.48}]
     :[{x:n.pos.x,z:-3.86},{x:-2.50,z:-3.86},{x:-2.50,z:-4.48}];
  }
 }
 function reset(){
  clock=0;phase='queue';asked=false;collectAt=Infinity;finishAt=Infinity;burst=null;served=0;notice=null;asideAt=2.2;madeRoom=false;attackAt=0;spoken.clear();actors.clear();players=[];rivalAt=0;rivals=null;rivalHits=0;retaliationStarts=0;fleeAt=Infinity;
  for(const n of crowd){
   n.pos={...n.spawn};n.heading=AXIS;n.hold=n.turn=0;n.phase='queue';n.nudge=null;n.wait=6+n.i*1.72;n.rejoin=0;
   n.intent='ambient';n.hitMove=null;n.knock=null;n.retaliate=null;n.until=0;n.nextAttack=1.6+n.i*.23;n.anchorX=n.spawn.x;n.exitLeg=0;
   n.art?.setEnabled(true);n.art?.update(n.pos,n.heading,false,n.i%3===0?'talk':'idle');
  }
  for(const [i,n] of tables.entries()){n.phase='seated';n.seated=true;n.i=i+crowd.length;n.pos={x:n.x,z:n.z};n.heading={x:-n.side,z:-.17};n.art?.setEnabled(true);n.art?.update({x:n.x,z:n.z},{x:-n.side,z:-.17},false,'sit');}
  for(const n of staff){n.art?.setEnabled(true);n.art?.update(n,{x:0,z:-1},false,'work');}
  trayModel.setEnabled(false);registerRing.setEnabled(true);exitRing.setEnabled(false);
  for(const accent of accents)accent.setEnabled(false);
 }
 function canStand(x,z){
  return staticClear(x,z)&&(phase!=='queue'||!crowd.some(n=>n.phase==='queue'&&!n.knock&&n.rejoin<=0&&distance(n.pos,{x,z})<WIDTH));
 }
 const atRegister=p=>p&&p.x>=register.x-1.10&&p.x<=register.x+.55&&Math.abs(p.z-register.z)<1.14;
 const atExit=p=>p&&distance(p,exit)<.96;
 const nearFight=p=>crowd.some(n=>hittable(n)&&distance(n.pos,p)<2.22);
 function context(p){
  if(phase==='done')return {kind:'finish',label:'Fine',hint:''};
  if(phase==='eating')return {kind:'eat',label:'Colazione',hint:'Ignazio si prende un momento per il suo caffè.'};
  if(phase==='served')return atExit(p)?{kind:'exit',label:'Esci',hint:'A / E · Esci dal Caffè Aurora'}:{kind:'walk',label:'Uscita ←',hint:'Torna a sinistra, alla porta d’ingresso.'};
  if(phase==='ordered'){
   if(!atRegister(p))return {kind:'return',label:'Cassa →',hint:'Torna alla cassa per ritirare la colazione.'};
   return clock>=collectAt?{kind:'collect',label:'Ritira',hint:'A / E · Ritira il caffè e il cornetto'}:{kind:'wait',label:'Attendi',hint:'Il barista sta preparando la colazione.'};
  }
  if(atRegister(p))return {kind:'order',label:'Ordina',hint:'A / E · Ordina al bancone'};
  if(nearFight(p))return {kind:'fight',label:'Cassa →',hint:p.x>SURGE_X?'Calca alla cassa · B per aprire un varco':'A · Pugno | B · Calcio | A+B · Presa'};
  return {kind:'approach',label:'Cassa →',hint:'Raggiungi la cassa a destra.'};
 }
 function act(p){
  const where=context(p).kind;
  if(where==='exit'){phase='done';return {kind:'exit',caption:'«Finalmente. Adesso sì che può cominciare la giornata.»',finish:true};}
  if(where==='order'){
   phase='ordered';collectAt=clock+.78;
   return {kind:'order',caption:'Ignazio: «Un caffè e un cornetto, per favore.»'};
  }
  if(where==='collect'){
   phase='eating';finishAt=clock+1.50;trayModel.setEnabled(false);evacuate();
   return {kind:'collect',caption:'Il barista gli passa il vassoio. Alle sue spalle, le sedie strisciano.'};
  }
  if(where==='wait')return {kind:'wait',caption:'Un attimo, il caffè sta salendo.'};
  return null;
 }
 function attack(p,{move='kick',heading,actorId=p?.actorId??'p1'}={}){
  const cfg=MOVES[move],who=actorFor(actorId);
  const result={move,actorId,hitCount:0,combo:who.combo};
  if(!p||!cfg||phase!=='queue')return {...result,kind:'inactive'};
  if(who.readyAt>clock)return {...result,kind:'cooldown'};
  const h=normalize(heading??p.heading),side=Math.abs(h.x)>.50;
  who.readyAt=clock+cfg.cool;asideAt=Math.max(asideAt,clock+2.7);
  const hits=crowd.filter(n=>hittable(n)&&distance(n.pos,p)<=cfg.reach)
   .filter(n=>{
    const dx=n.pos.x-p.x,dz=n.pos.z-p.z,forward=dx*h.x+dz*h.z,across=dx*h.z-dz*h.x;
    return forward>=-.18&&Math.abs(across)<(side?cfg.lane:cfg.side+.23);
   }).sort((a,b)=>distance(a.pos,p)-distance(b.pos,p)).slice(0,cfg.max);
  if(!hits.length){who.combo=0;return {...result,combo:0,kind:'whiff',caption:nearFight(p)?'Allineati con chi hai davanti.':'Avvicinati alla fila.'};}
  let count=0;for(const n of hits){knockDown(n,p,move,cfg.power,actorId);count++;}
  if(!count){who.combo=0;return {...result,combo:0,kind:'whiff',caption:'Spostati un poco per farti spazio.'};}
  who.combo=clock-who.lastAt<1.38?who.combo+1:1;who.lastAt=clock;madeRoom=true;
  const n=hits[0];burst={x:n.pos.x,z:n.pos.z,start:clock};
  return {...result,kind:'gap',combo:who.combo,hitCount:count,caption:move==='grapple'?'Un goffo sgambetto, e la fila si apre.':count>1?'La calca fa un passo di lato.':'Ignazio si fa un varco.'};
 }
 const kungFu=p=>attack(p,{move:'kick',heading:p?.heading});

 const tells=crowd.map(n=>{
  const q=ring(n.spawn.x,n.spawn.z);q.material=gapMotionMat;q.setEnabled(false);return q;
 });
 function update(dt,p){
  dt=clamp(Number(dt)||0,0,.10);clock+=dt;
  players=actorList(p);const actPos=players[0]??spawn;
  let cue=null;
  if(phase==='ordered'&&clock>=collectAt){
   if(!trayModel.isEnabled(true))trayModel.setEnabled(true);
   if(notice!=='tray'){notice='tray';cue={kind:'tray',caption:'«Ecco qui!» Il vassoio è pronto.'};}
  }
  if(phase==='eating'&&clock>=finishAt){phase='served';exitRing.setEnabled(true);cue={kind:'served',caption:'Colazione fatta. Torna alla porta a sinistra.'};}
  registerRing.setEnabled(phase==='queue'||phase==='ordered');
  registerRing.scaling.set(.94+Math.sin(clock*4)*.06,1,.94+Math.sin(clock*4)*.06);
  exitRing.scaling.set(.98+Math.sin(clock*4)*.10,1,.98+Math.sin(clock*4)*.10);
  const intensity=pressure(actPos.x),packed=phase==='queue'&&actPos.x>SURGE_X;
  const attackSlots=intensity<.24?1:intensity<.52?2:intensity<.77?3:4;
  crowdRivalry(actPos,packed);
  let committed=crowd.filter(n=>n.intent==='tell'&&n.phase==='queue'&&n.rejoin<=0).length;
  for(const n of crowd){
   const tell=tells[n.i];tell.setEnabled(false);
   if(n.phase==='gone')continue;
   n.hold=Math.max(0,n.hold-dt);n.turn=Math.max(0,n.turn-dt);n.rejoin=Math.max(0,n.rejoin-dt);
   const target=(n.retaliate&&players.find(q=>(q.actorId??'p1')===n.retaliate.actorId))||closest(n),d=distance(n.pos,target);
   let moving=false,jumpY=0,poseProgress=0,pose=n.turn>0?'startle':(Math.sin(clock*2.9+n.i*1.17)>.68?'talk':'idle');
   if(n.phase==='flee'){
    const fleeing=runToExit(n,dt,target);
    if(!fleeing)continue;
    ({moving,pose}=fleeing);
   }else if(n.knock){
    const age=clock-n.knock.at,drop=n.knock.move==='grapple'?.29:.34;
    if(age<drop){
     pose='fall';poseProgress=clamp(age/drop,0,1);
     if(n.nudge)move(n,n.nudge,dt,4.8,target);
    }else if(age<drop+.44){pose='down';poseProgress=(age-drop)/.44;}
    else if(age<drop+.89){pose='recover';poseProgress=(age-drop-.44)/.45;}
    else{
     const actorId=n.knock.actorId;n.knock=null;n.nudge=null;n.intent='ambient';
     if(phase==='queue'&&((n.i%5)/5)<.44+intensity*.36){
      n.retaliate={actorId,until:clock+2.9};n.nextAttack=clock+.12;
     }
    }
   }else if(n.rejoin>0&&n.nudge){
    moving=move(n,n.nudge,dt,n.hold>0?3.7:.68,target);
    if(n.turn>0&&n.hitMove)pose=n.hitMove==='grapple'?'down':'recoil';
    else if(n.hitMove&&n.hold>0)pose='recover';
   }else if(rivals?.a===n||rivals?.b===n){
    const partner=rivals.a===n?rivals.b:rivals.a,age=clock-rivals.at;
    n.heading=toward(n.pos,partner.pos);
    if(rivals.a===n){pose=age<.26?'windup':'shove';jumpY=.13*Math.sin(Math.PI*Math.min(1,age/.46));}
    else pose='windup';
   }else if(n.phase==='walkout'){
    const path=[{x:n.spawn.x+1.12,z:3.85},{x:n.spawn.x+1.12,z:-3.86},{x:-1.45,z:-4.38},{x:-2.47,z:-4.47}];
    const q=path[n.exitLeg];moving=move(n,q,dt,1.27,target);
    if(distance(n.pos,q)<.30||clock>n.until){
     if(++n.exitLeg>=path.length){n.phase='gone';n.art?.setEnabled(false);served++;continue;}
     n.until=clock+(n.exitLeg===2?11:3.7);
    }
    pose='leave';
   }else if(phase!=='queue'){
    n.intent='ambient';
   }else{
    n.nudge=null;
    if(n.intent==='recover'&&clock>=n.until)n.intent='ambient';
    if(n.retaliate&&clock>=n.retaliate.until)n.retaliate=null;
    if(n.intent==='tell'){
     let locked=players.find(q=>(q.actorId??'p1')===n.targetActor);
     if(!locked||clock>=n.until){
      committed--;pose='shove';n.intent='recover';n.until=clock+.65;n.nextAttack=clock+(2.85-1.42*intensity)+n.i%3*.26;
      const front=locked&&((locked.x-n.pos.x)*n.heading.x+(locked.z-n.pos.z)*n.heading.z)>.02;
      if(front&&distance(locked,n.pos)<1.07&&Math.abs(locked.z-n.pos.z)<.67){
       const hitActor=actorFor(n.targetActor);
       if(clock>=hitActor.immuneUntil){
        hitActor.immuneUntil=clock+.92;
        cue??={kind:'player-hit',actorId:n.targetActor,impact:toward(n.pos,locked),caption:'Uno spintone! Spostati di corsia o prendilo d’anticipo.'};
       }
      }
     }else{
      pose='windup';tell.setEnabled(true);tell.position.set(n.pos.x,.04,n.pos.z);
      const pulse=.59+(.44-n.until+clock)*.52+Math.sin(clock*18)*.09;
      tell.scaling.set(pulse,1,pulse);
     }
    }else if(n.intent!=='recover'&&target&&(n.retaliate?d<7.2:(d<2.6+1.9*intensity&&target.x>1.3&&Math.abs(n.anchorX-target.x)<2.9+1.5*intensity&&target.x<register.x+.25))){
     const dir=n.i%2?1:-1;
     const jumping=packed&&n.i%5===1&&(clock+n.i*.41)%3.8<.38&&d>.82;
     if(jumping){jumpY=.29*Math.sin(Math.PI*((clock+n.i*.41)%3.8)/.38);pose='jump';}
     const goal={x:target.x+(n.pos.x<target.x?-.70:.70),z:target.z+dir*(n.retaliate?.20:n.i%3===0?.45:.24)};
     if(clock>=n.nextAttack&&clock>=attackAt&&committed<attackSlots&&d<1.10&&Math.abs(n.pos.z-target.z)<.59){
      n.intent='tell';n.until=clock+(.46-.09*intensity);n.targetActor=target.actorId??'p1';n.heading=toward(n.pos,target);
      if(n.retaliate){retaliationStarts++;n.retaliate=null;}
      committed++;attackAt=clock+(.44-.30*intensity);pose='windup';
     }else if(d>.64){
      moving=move(n,goal,dt,n.retaliate?2.54:1.08+.43*intensity,target);
     }
    }else if(n.intent!=='recover'){
     const sway=.10*Math.sin(clock*1.5+n.i*.62);
     const goal={x:n.spawn.x+sway,z:n.spawn.z+.07*Math.cos(clock*1.7+n.i)};
     moving=move(n,goal,dt,.78,target);
    }
   }
   if(!moving&&n.turn>0&&target)n.heading=toward(n.pos,target);
   n.art?.update(jumpY?{...n.pos,y:jumpY}:n.pos,n.heading,moving,pose,poseProgress);
  }
  for(const [i,n] of staff.entries()){
   const q={x:n.x+Math.sin(clock*(i===0?1.1:1.6))*(i===0?.12:.29),z:n.z};
   n.art?.update(q,{x:-1,z:Math.sin(clock*2+i)*.25},i===1,'work');
  }
  for(const [i,n] of tables.entries()){
   if(n.phase==='gone')continue;
   if(n.phase==='flee'){
    const fleeing=runToExit(n,dt,actPos);
    if(fleeing)n.art?.update(n.pos,n.heading,fleeing.moving,fleeing.pose);
   }else n.art?.update({x:n.x,z:n.z},{x:-n.side,z:-.17},false,Math.sin(clock*.84+i*2.9)>.64?'sip-seated':'sit');
  }
  for(const [i,o] of accents.entries()){
   const age=burst?clock-burst.start:1;
   o.setEnabled(age<.32);if(age>=.32)continue;
   const a=i/accents.length*Math.PI*2+.3,r=.28+age*2.3;
   o.position.set(burst.x+Math.cos(a)*r,.81,burst.z+Math.sin(a)*r);o.rotation.y=-a+.7;
   o.scaling.x=1-age*1.93;
  }
  if(cue){asideAt=Math.max(asideAt,clock+2.3);return cue;}
  if(!asked&&phase==='queue'&&players[0]?.x>1.4){asked=true;asideAt=Math.max(asideAt,clock+2.7);return {kind:'ask',caption:'Ignazio: «Scusate… vorrei solo un caffè.» Alcuni si voltano; gli altri tengono il posto.'};}
  if(players.length&&clock>=asideAt&&(phase==='queue'||phase==='served')&&!atRegister(actPos)&&!atExit(actPos)){
   const choices=[...crowd.filter(n=>n.phase!=='gone'&&n.turn<=0).map(n=>({id:n.id,pos:n.pos})),
     ...tables.map(n=>({id:n.id,pos:n})),...staff.map(n=>({id:n.id,pos:n}))];
   const q=choices.filter(n=>!spoken.has(n.id)&&ASIDES[n.id]&&distance(actPos,n.pos)<2.06)
    .sort((a,b)=>distance(a.pos,actPos)-distance(b.pos,actPos))[0];
   if(q){spoken.add(q.id);asideAt=clock+4.4;return {kind:'aside',speaker:q.id,caption:ASIDES[q.id]};}
  }
  return null;
 }
 function state(){return {phase,asked,served,madeRoom,seated:tables.length,staff:staff.length,rivalHits,retaliationStarts,fleeing:Number.isFinite(fleeAt),escaped:served,attackSlots:pressure(players[0]?.x??0)<.24?1:pressure(players[0]?.x??0)<.52?2:pressure(players[0]?.x??0)<.77?3:4,art:crowd[0]?.art?.mesh?.metadata?.art??'unknown',cooldown:Math.max(0,(actors.get('p1')?.readyAt??0)-clock),tray:phase==='ordered'&&clock>=collectAt,queue:crowd.filter(n=>n.phase!=='gone').map(n=>({x:n.pos.x,z:n.pos.z,pose:n.knock?(clock-n.knock.at<(n.knock.move==='grapple'?.29:.34)?'fall':clock-n.knock.at<(n.knock.move==='grapple'?.73:.78)?'down':'recover'):n.intent==='tell'?'tell':n.retaliate?'retaliate':n.turn?'startle':n.phase}))};}
 reset();
 return {root,spawn,bounds,solids,register,exit,update,canStand,context,act,attack,kungFu,reset,state};
}

