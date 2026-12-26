import {createAuroraCast} from './aurora-cast.mjs?v=r28';
const PLAYER_SEAT=Object.freeze({x:-.97,z:.56,y:.38,face:{x:0,z:1}});
const TARGETS=Object.freeze({
 inbox:{label:'Leggi',tag:'Posta',x:PLAYER_SEAT.x,z:PLAYER_SEAT.z,y:1.04,look:{x:-.97,y:1.14,z:1.63}},
 exit:{label:'Esci',tag:'Uscita',x:-3.65,z:-2.48,y:.29}
});
const titles={inbox:'Leggi la posta',reading:'Al computer',exit:'Esci dall’ufficio',done:'Verso casa'};
const STRIKE_DELAY=1.45;
export function createOfficeProgress(){
 let step='inbox',strikeAt=Infinity,flashAt=null,panicAt=null;
 function reset(saved,now=0){
  // A save resumes at the nearest playable checkpoint, never in the middle of the flash.
  step=['exit','done'].includes(saved?.step)?'exit':'inbox';
  strikeAt=Infinity;flashAt=null;panicAt=step==='exit'?now-4.1:null;
 }
 function state(now=0){return {step,objective:titles[step],target:TARGETS[step]??null,
   struck:flashAt!==null||step==='exit'||step==='done',
   flash:flashAt==null?null:Math.max(0,now-flashAt),panic:panicAt==null?null:Math.max(0,now-panicAt)};}
 function interact(action,now=0){
  if(action!==step)return null;
  switch(step){
   case 'inbox':step='reading';strikeAt=now+STRIKE_DELAY;return 'open-inbox';
   case 'exit':step='done';return 'leave';
   default:return null;
  }
 }
 function close(detail,accepted,now=0){
  if(!accepted||detail!=='inbox'||step!=='reading'||flashAt===null)return false;
  step='exit';panicAt=now;return true;
 }
 function tick(now){
  if(step==='reading'&&flashAt===null&&now>=strikeAt){flashAt=now;return 'strike';}
  return null;
 }
 return {state,interact,close,tick,reset};
}

export function createOffice(B,scene,atlas){
 const root=new B.TransformNode('Via Nikola Tesla 8 · ufficio',scene);root.setEnabled(false);
 const M=B.MeshBuilder,C=v=>B.Color3.FromHexString(v), batches=new Map(),solids=[],displays=[];
 const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 const f=(c,x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 const fixed=(mesh,mat,x,y,z,merge=true)=>{mesh.parent=root;mesh.material=mat;mesh.position.set(x,y,z);mesh.isPickable=false;
  if(merge){if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(mesh);}return mesh;};
 function material(name,hex,paint,w=256,h=256,{screen=false}={}){
  const m=new B.StandardMaterial('Ufficio · '+name,scene);m.diffuseColor=C(hex);m.emissiveColor=C(hex).scale(.15);m.specularColor=B.Color3.Black();m.backFaceCulling=false;
  if(paint){
   const t=new B.DynamicTexture('Ufficio · '+name,{width:w,height:h},scene,!screen,screen?B.Texture.NEAREST_SAMPLINGMODE:B.Texture.TRILINEAR_SAMPLINGMODE);
   paint(t.getContext(),w,h);t.update();m.diffuseTexture=t;if(screen){m.emissiveTexture=t;m.emissiveColor=C('#abb3a0');}
  }return m;
 }
 const box=(n,x,y,z,w,h,d,m,merge=true)=>fixed(M.CreateBox(n,{width:w,height:h,depth:d},scene),m,x,y,z,merge);
 const plane=(n,x,y,z,w,h,m)=>fixed(M.CreatePlane(n,{width:w,height:h},scene),m,x,y,z,false);
 const obstacle=(x,z,w,d)=>solids.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
 function grain(ctx,w,h,seed,n){const r=rng(seed);for(let i=0;i<n;i++)f(ctx,r()*w,r()*h,1+r()*4,1+r()*2,r()>.52?'#1a23231d':'#fff4d82a');}
 const terrazzo=material('pavimento alla veneziana','#ffffff',(c,w,h)=>{
  const r=rng(391);f(c,0,0,w,h,'#817d72');for(let i=0;i<10000;i++){const x=r()*w,y=r()*h,s=1+r()*3;f(c,x,y,s,s*(.42+r()*.84),['#9b9481','#b7ad9a','#615f58','#857d74','#676b62'][i%5]);}
  for(let i=0;i<9;i++){f(c,0,i*h/8,w,1.3,'#635e57');f(c,i*w/8,0,1.3,h,'#6c685b');}grain(c,w,h,91,1200);
 },512,512);
 const plaster=material('intonaco avorio','#ffffff',(c,w,h)=>{f(c,0,0,w,h,'#c7c1ad');const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#e1ddc76f');g.addColorStop(1,'#6863583a');c.fillStyle=g;c.fillRect(0,0,w,h);grain(c,w,h,878,3300);},512,256);
 const wood=material('laminato e impiallacciatura','#ffffff',(c,w,h)=>{
  const r=rng(184);f(c,0,0,w,h,'#897a63');for(let i=0;i<310;i++){const y=r()*h;f(c,r()*w,y,8+r()*118,1+r(),i%3?'#3d362322':'#e3ce9c31');}
  grain(c,w,h,696,440);
 });
 const stem=material('metallo grigio-verde','#555f57'),stone=material('zoccolo grigio','#696e65'),caseM=material('plastica ingiallita','#b6ac8b'),paper=material('carta crema','#e7ddc4'),dark=material('carboncino','#2d3634'),keys=material('tasti bianco panna','#d9cdb1'),chair=material('sedile salvia','#58675b'),dustBlue=material('schedari blu polvere','#596971'),wine=material('dorso bordeaux','#775553'),rust=material('copertina ocra','#988056'),wired=material('guaina telefono','#2e3534'),soft=material('neon latteo','#e6dec1');
 const ground=fixed(M.CreateGround('Ufficio · piastrelle',{width:12.4,height:7.8},scene),terrazzo,0,0,.53,false);
 box('Parete di fondo',0,1.66,4.35,12.4,3.32,.19,plaster);
 box('Parete sinistra',-6.1,1.56,1.7,.17,3.12,5.3,plaster);
 box('Parete destra',6.1,1.56,1.68,.17,3.12,5.27,plaster);
 box('Zoccolo di fondo',0,.17,4.21,12.1,.29,.12,stone);
 for(const x of [-6.0,6.0])box('Zoccolo laterale',x,.15,.61,.09,.26,7.03,stem);
 for(const x of [-3.34,.0,3.3]){
  const m=material('vetro e veneziane '+x,'#ffffff',(c,w,h)=>{
   f(c,0,0,w,h,'#959e95');f(c,0,h*.53,w,h*.47,'#777c74');const r=rng(712+x*90);
   for(let j=0;j<20;j++){const v=r()*w,k=9+r()*47;f(c,v,h*.76-k,8+r()*25,k,'#66747085');}
   for(let y=5;y<h;y+=8){f(c,0,y,w,4,'#aea893');f(c,0,y+3,w,2,'#777870');}
   for(const a of [5,w*.5,w-7])f(c,a,0,3,h,'#383d3a');grain(c,w,h,88,1000);
  },256,124);
  box('Serramento',x,2.13,4.17,2.53,1.30,.16,dark);
  plane('Veneziana filtro luce',x,2.13,4.055,2.39,1.17,m);
  box('Davanzale in graniglia',x,1.476,4.025,2.62,.08,.23,paper);
 }
 function desk(x,z,w,d){
  box('Ripiano a bordo spesso',x,.79,z,w,.113,d,wood);
  box('Fascia sotto al piano',x,.703,z-d/2+.065,w,.14,.12,stone);
  for(const a of [-1,1])for(const b of [-1,1])box('Gamba tubolare',x+a*(w/2-.14),.36,z+b*(d/2-.14),.085,.72,.10,stem);
  obstacle(x,z,w,d);
 }
 function seat(x,z,back=1){
  const y=.38;
  box('Seduta imbottita',x,y,z,.48,.13,.43,chair);
  box('Schienale imbottito',x,.70,z+.205*back,.46,.39,.09,chair);
  box('Perno',x,.20,z,.085,.29,.09,stem);
  box('Base della sedia',x,.056,z,.48,.07,.07,dark);
  box('Base della sedia',x,.057,z,.07,.07,.42,dark);
 }
 function monitor(x,z,mode){
  box('Piede del monitor CRT',x,.866,z,.55,.08,.37,caseM);
  box('Guscio CRT',x,1.175,z+.024,.73,.60,.49,caseM);
  box('Cornice del tubo catodico',x,1.184,z-.238,.66,.48,.071,dark);
  const m=material('display '+mode,'#ffffff',(c,w,h)=>{
   f(c,0,0,w,h,'#212d2b');f(c,4,4,w-8,h-8,'#3b5347');
   if(mode==='mail'){
    f(c,7,9,w-14,13,'#6c8067');c.fillStyle='#cee0b6';c.font='9px monospace';c.fillText('POSTA INTERNA',12,18);
    for(let i=0;i<6;i++)f(c,13,29+i*7,62-i%3*12,2,'#a8b99a');
   }else if(mode==='register'){
    c.fillStyle='#a6c596';c.font='9px monospace';c.fillText('PRESENZE',13,19);c.fillText('0 8 : 5 7',16,35);f(c,13,50,53,8,'#85a77d');
   }else for(let i=0;i<7;i++)f(c,13,17+i*7,53-i%3*10,1,'#869b86');
   for(let y=3;y<h;y+=2)f(c,2,y,w-4,1,'#0e201e22');
  },124,83,{screen:true});
  plane('Schermo '+mode,x,1.184,z-.281,.565,.405,m);displays.push(m);
  box('Tastiera',x,.866,z-.51,.57,.046,.20,caseM);
  for(let j=0;j<3;j++)for(let k=0;k<11;k++)box('Tasto',x-.247+k*.049,.893,z-.574+j*.049,.037,.014,.033,k%5===3?paper:keys);
  box('Mouse a filo',x+.409,.87,z-.52,.11,.058,.17,caseM);
 }
 desk(.95,1.55,5.25,1.40);seat(PLAYER_SEAT.x,PLAYER_SEAT.z,-1);monitor(-.97,1.72,'mail');monitor(.94,1.72,'register');
 box('Centralino grigio',3.04,.890,1.57,.48,.115,.39,caseM);
 box('Cornetta con impugnatura',2.93,1.00,1.60,.135,.10,.465,dark);
 for(const z of [1.435,1.765])box('Testa della cornetta',2.93,1.017,z,.19,.09,.115,dark);
 for(let i=0;i<8;i++)box('Spirale del cavo',2.77-i*.03,.861,1.38-Math.sin(i*.65)*.036,.05,.024,.036,wired);
 for(let a=0;a<3;a++)for(let b=0;b<3;b++)box('Tastierino centralino',3.06+a*.059,.951,1.47+b*.077,.046,.014,.045,keys);
 const led=material('spia del telefono','#7d302e');const bulb=box('Telefono · spia',3.205,.958,1.73,.060,.019,.052,led,false);
 for(const [x,z] of [[-1.6,1.26],[1.61,1.12],[3.58,1.66],[-4.8,2.98],[4.83,2.67]]){
  for(let i=0;i<4;i++){const q=box('Documenti in pila',x+i*.025,.856+i*.016,z+(i%2)*.03,.29,.012,.22,i%3?paper:rust);q.rotation.y=i*.09;}
 }
 for(const [x,z] of [[-4.47,2.80],[4.74,2.73]]){
  desk(x,z,1.67,.88);monitor(x+(x<0?.25:-.23),z+.075,'idle');seat(x+(x<0?-.43:.43),z+.68,-1);
 }
 // The pinboard, cart and plant distinguish the workplace from the room and café.
 const cork=material('bacheca di sughero','#ffffff',(c,w,h)=>{
  const random=rng(553);f(c,0,0,w,h,'#8e795d');grain(c,w,h,555,2400);
  for(const [x,y,a,b] of [[11,10,30,44],[48,17,28,40],[83,12,22,51],[22,61,50,24],[78,70,29,25]]){
   f(c,x+2,y+2,a,b,'#302d2462');f(c,x,y,a,b,'#dcd0af');f(c,x+a*.42,y+2,3,3,'#856254');
   for(let j=7;j<b-4;j+=4)f(c,x+4,y+j,a-7-random()*9,1,'#a3947b');
  }
 },117,110);
 box('Cornice della bacheca',-1.67,1.97,4.14,.59,.78,.09,wood);
 plane('Avvisi appuntati',-1.67,1.97,4.08,.54,.73,cork);
 const clockFace=material('quadrante dell’orologio','#ffffff',(c,w,h)=>{
  f(c,0,0,w,h,'#ddd8be');const cx=w/2,cy=h/2;c.strokeStyle='#5e5247';c.lineWidth=3;c.beginPath();c.arc(cx,cy,w*.42,0,Math.PI*2);c.stroke();
  for(let i=0;i<12;i++){const a=i*Math.PI/6;f(c,cx+Math.sin(a)*w*.34-1,cy+Math.cos(a)*h*.34-1,2,2,'#645b4c');}
  c.strokeStyle='#3f3c35';c.beginPath();c.moveTo(cx+1,cy-11);c.lineTo(cx,cy);c.lineTo(cx-13,cy+5);c.stroke();
 },64,64);
 plane('Orologio del turno',1.64,2.52,4.21,.41,.41,clockFace);
 box('Carrello della carta',-5.27,.41,.28,.66,.79,.53,stem);
 box('Ripiano carrello',-5.27,.84,.28,.74,.07,.61,wood);obstacle(-5.27,.28,.74,.61);
 for(let i=0;i<5;i++)box('Risme nel carrello',-5.23+Math.sin(i)*.08,.898+i*.035,.28,.39,.025,.27,paper);
 const leaf=material('pianta resistente','#586953');
 box('Vaso all’ingresso',5.31,.16,-1.69,.49,.30,.48,rust);
 obstacle(5.31,-1.69,.48,.48);
 for(let i=0;i<6;i++){const q=box('Foglie di sansevieria',5.31+Math.sin(i*2.7)*.14,.47+i*.034,-1.69+Math.cos(i*2.7)*.12,.10,.46+i*.033,.036,leaf);q.rotation.set(Math.cos(i)*.32,i*.4,Math.sin(i)*.28);}
 for(const [xi,z,paint] of [[-5.0,3.94,dustBlue],[5.01,3.95,chair]]){
  box('Archivio in lamiera',xi,.77,z,.93,1.53,.58,paint);obstacle(xi,z,.93,.58);
  for(let i=0;i<4;i++){const y=.28+i*.32;box('Fronte cassetto',xi,y,z-.298,.81,.274,.07,paint);box('Maniglia ricurva',xi,y-.046,z-.349,.25,.034,.057,caseM);box('Cartellino',xi,y+.048,z-.342,.19,.071,.02,paper);}
 }
 // Freestanding archive shelves. The open lower door and loose sheets remain real geometry from side angles.
 const backing=material('fondo archivio','#625747');
 function bookcase(x,z,ajar=false){
  const w=1.48,d=.41, front=z-d/2;
  for(const a of [-1,1])box('Fianco scaffale classico',x+a*w/2,1.17,z,.075,2.24,d,wood);
  box('Schiena scaffale',x,1.17,z+d/2,w,2.24,.055,backing);
  for(const y of [.12,.66,1.16,1.66,2.27])box('Ripiano per faldoni',x,y,z,w,.066,d,wood);
  const binders=[dustBlue,wine,stone,rust,stem];
  for(let row=ajar?1:0;row<4;row++)for(let col=0;col<6;col++){
   if((row*7+col*5+(ajar?2:0))%11===0)continue;
   const bx=x-.59+col*.232,by=[.12,.66,1.16,1.66][row],h=.31+(row*23+col*17)%9*.012;
   box('Dorso faldone',bx,by+.036+h/2,z-.025,.177,h,.297,binders[(row+col*2)%binders.length]);
   box('Etichetta faldone',bx,by+.084+h*.66,z-.179,.12,.064,.012,paper);
   box('Foro faldone',bx,by+.111,z-.18,.031,.033,.014,dark);
  }
  if(ajar){
   box('Anta chiusa archivio',x-.35,.391,front-.023,.67,.462,.056,wood);
   box('Impugnatura anta chiusa',x-.073,.405,front-.059,.044,.108,.028,stem);
   const hinge=new B.TransformNode('Cerniera anta socchiusa',scene);hinge.parent=root;hinge.position.set(x+.71,.39,front);hinge.rotation.y=-.68;
   const door=box('Anta archivio socchiusa',0,0,0,.68,.464,.056,wood,false);
   door.parent=hinge;door.position.set(-.34,0,0);
   const grab=box('Impugnatura anta socchiusa',0,0,0,.041,.108,.025,stem,false);
   grab.parent=hinge;grab.position.set(-.585,.02,-.038);
   for(let i=0;i<7;i++){
    const q=box('Fogli che sporgono dall’archivio',x+.31+Math.sin(i*1.6)*.071,.188+i*.022,z-.183-(i%3)*.035,.345,.013,.37,paper);
    q.rotation.y=Math.sin(i*2.7)*.30;q.rotation.x=(i%3)*-.039;
   }
  }
  obstacle(x,z,w+.075,d);
 }
 bookcase(-2.01,3.98);bookcase(2.05,3.98,true);
 // Exit is a cutaway jamb, never a wall between sprite and the indoor camera.
 for(const x of [-4.25,-3.04])box('Stipite uscita',x,.36,-2.62,.105,.73,.16,stem);
 box('Soglia d’ingresso',-3.65,.022,-2.69,1.29,.033,.24,caseM);
 const label=material('cartello uscita','#ffffff',(c,w,h)=>{f(c,0,0,w,h,'#395547');f(c,3,3,w-6,h-6,'#526759');c.fillStyle='#f2e7ca';c.textAlign='center';c.font='bold 27px monospace';c.fillText('USCITA',w/2,h*.74);},126,43,{screen:true});
 const exitPlaque=plane('Cartello Uscita a pavimento',-3.65,.047,-2.22,1.06,.36,label);exitPlaque.rotation.x=Math.PI/2;
 for(const x of [-2.7,2.5]){
  const q=box('Lampada fluorescente',x,3.22,3.10,1.65,.055,.14,soft,false);q.material.emissiveColor=C('#756d5c');
 }
 for(const [m,list] of batches){if(list.length<2)continue;const q=B.Mesh.MergeMeshes(list,true,true);if(q){q.parent=root;q.material=m;q.isPickable=false;}}
 const cast=createAuroraCast(B,scene,atlas);
 const people=[
  {actor:cast.make('pendolare',3),seat:{x:-4.90,z:3.48},path:[[-5.65,3.54],[-5.67,1.34],[-4.67,.91],[-4.65,-.48],[-3.73,-2.61],[-3.69,-3.22]],lag:.32},
  {actor:cast.make('impiegato',4),seat:{x:5.17,z:3.41},path:[[5.70,3.49],[5.70,.31],[4.29,-.74],[-3.58,-2.57],[-3.60,-3.22]],lag:.46},
  {actor:cast.make('artigiana',1),route:[[-3.63,3.28],[-2.81,3.32],[-2.57,2.60],[-3.08,1.76],[-3.63,2.26],[-3.63,3.28]],offset:.33,pace:.82,gate:[-3.18,.49],lag:.19},
  {actor:cast.make('giornale',1),route:[[-3.12,.42],[-2.24,.39],[-2.45,-1.34],[-3.32,-1.20],[-3.12,.42]],offset:1.55,pace:.50,gate:[-3.33,-1.58],lag:.10},
  {actor:cast.make('pendolare',1),route:[[3.03,-1.4],[2.46,.36],[3.57,.48],[4.27,-1.25],[3.03,-1.4]],offset:2.48,pace:1.04,gate:[3.10,-1.92],lag:.26},
  {actor:cast.make('impiegato',0),route:[[4.26,.71],[5.37,.98],[5.45,1.86],[4.62,1.91],[4.26,.71]],offset:3.15,pace:.95,gate:[4.55,-.37],lag:.61},
  {actor:cast.make('artigiana',3),route:[[-.97,-1.92],[.27,-1.79],[.82,-.79],[-.44,-.58],[-.97,-1.92]],offset:1.75,pace:.72,gate:[-.79,-1.98],lag:.52},
  {actor:cast.make('giornale',3),route:[[.48,2.63],[2.45,2.62],[3.57,3.37],[1.45,3.44],[.48,2.63]],offset:2.15,pace:1.03,gate:[3.83,2.49],lag:.55,back:true}
 ];
 for(const p of people){
  if(p.route)p.length=p.route.slice(1).reduce((sum,q,i)=>sum+Math.hypot(q[0]-p.route[i][0],q[1]-p.route[i][1]),0);
  if(p.gate)p.path=[p.gate,...(p.back?[[4.08,1.93],[4.16,.41],[3.78,-1.28]]:[]),[-3.60,-2.58],[-3.60,-3.27]];
 }
 people.forEach(a=>a.actor.mesh.parent=root);
 const violet=new B.PointLight('Bagliore dal vetro',new B.Vector3(.0,2.80,3.66),scene);
 violet.diffuse=C('#b58aff');violet.specular=C('#9b6fc5');violet.range=8.5;violet.intensity=0;violet.setEnabled(false);
 function follow(path,s){
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[a,b]=path[i],d=Math.hypot(a-x,b-z)||1;
   if(s<=d)return {point:{x:x+(a-x)*s/d,z:z+(b-z)*s/d},heading:{x:(a-x)/d,z:(b-z)/d}};
   s-=d;
  }
  return null;
 }
 function employees(t,panic){
  for(const [i,p] of people.entries()){
   const age=panic==null?-1:panic-p.lag,clock=panic==null?t:Math.max(0,t-panic);
   const shift=p.route?follow(p.route,(clock*p.pace+p.offset)%p.length):null;
   const origin=p.seat??shift.point,heading=shift?.heading??{x:0,z:-1};
   if(age<=0){
    p.actor.setEnabled(true);
    if(p.seat)p.actor.update({...origin,seatSide:-1},heading,false,panic==null&&(t+i)%7<1.12?'sip-seated':'sit');
    else p.actor.update(origin,heading,panic==null,panic==null?'walk':'startle');
   }else{
    const f=follow([[origin.x,origin.z],...p.path],age*(3.92+(i%4)*.26));
    p.actor.setEnabled(!!f);if(f)p.actor.update(f.point,f.heading,true,'walk');
   }
  }
 }
 function updateVisual({panic,flash,struck},t,{minimal=false}={}){
  const spark=flash!=null&&flash<.55&&!minimal;
  violet.setEnabled(spark);violet.intensity=spark?Math.max(0,.66-flash*1.1):0;
  const glow=!struck?'#abb3a0':flash!=null&&flash<.64&&!minimal?'#c198dc':'#6d7172';
  for(const m of displays)m.emissiveColor.copyFrom(C(glow));
  bulb.material.emissiveColor.copyFrom(C('#431a19'));
  employees(t,panic);
 }
 function hide(){root.setEnabled(false);violet.setEnabled(false);}
 return {root,hide,solids,playerSeat:PLAYER_SEAT,staffState:()=>people.map(p=>({active:p.actor.mesh.isEnabled(),pose:p.actor.mesh.metadata?.pose??null,x:p.actor.mesh.position.x,z:p.actor.mesh.position.z})),bounds:{minX:-5.86,maxX:5.86,minZ:-2.91,maxZ:4.03},spawn:{x:-3.62,z:-2.14},updateVisual,targets:TARGETS};
}
