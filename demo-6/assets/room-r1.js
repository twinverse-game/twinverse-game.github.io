export const bedroomSeat=Object.freeze({x:-3.38,y:.67,z:1.69,forwardX:0,forwardZ:-1});
const line=(g,pts,color,w=1)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.stroke()};
const poly=(g,pts,color)=>{g.fillStyle=color;g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.closePath();g.fill()};
const fill=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
function pixels(g,w,h,seed,density,ink){
 for(let i=0;i<density;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%w;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const y=seed%h;fill(g,x,y,1+(i%3===0),1,ink[i%ink.length]);}
}
function quilt(g,w,h){
 fill(g,0,0,w,h,'#64617e');
 fill(g,1,1,w-2,h-2,'#777394');
 line(g,[[1,8],[6,3],[w-7,3],[w-3,7]],'#a29fbb',2);
 line(g,[[4,h-6],[16,h-9],[50,h-5],[89,h-7],[w-5,h-5]],'#5a546f',2);
 // Pillow and pillowcase ruckles at the head, not under Evy's seat.
 poly(g,[[5,15],[11,8],[40,9],[45,14],[43,51],[37,58],[11,57],[6,51]],'#4e4a66');
 poly(g,[[8,15],[13,10],[39,11],[43,16],[40,48],[36,54],[11,53],[8,48]],'#c0b7bc');
 poly(g,[[9,20],[13,15],[27,14],[34,20],[32,47],[25,49],[11,44]],'#d6ccd1');
 line(g,[[40,14],[37,22],[38,38],[34,48],[36,53]],'#938b9e',2);
 line(g,[[11,46],[18,46],[21,49],[28,49]],'#a49aaf');
 // The cover has been kicked toward the foot, exposing the seat and sheet.
 poly(g,[[55,4],[72,7],[79,4],[109,5],[139,2],[156,7],[158,79],[148,86],[134,83],[121,87],[106,80],[103,73],[110,62],[100,52],[108,47],[95,39],[102,28],[78,31],[81,22],[64,20]],'#4c3b60');
 poly(g,[[58,5],[73,8],[81,6],[110,7],[141,4],[156,8],[157,72],[148,81],[133,77],[124,82],[109,76],[108,72],[115,60],[104,52],[112,46],[99,39],[108,25],[80,28],[85,20],[66,18]],'#907895');
 poly(g,[[64,6],[87,9],[101,7],[115,10],[152,7],[149,17],[128,23],[104,20],[89,24],[80,26],[88,18],[72,16]],'#ba9ead');
 poly(g,[[105,24],[121,18],[149,13],[156,14],[152,39],[144,44],[139,37],[128,44],[120,56],[106,51],[114,45],[100,39]],'#a589a6');
 poly(g,[[140,80],[149,75],[157,61],[155,41],[144,53],[141,65],[128,70],[117,63],[109,76]],'#735d85');
 line(g,[[107,71],[115,62],[109,54],[118,45],[110,40],[121,32],[130,32]],'#5d4c73',2);
 line(g,[[117,69],[124,58],[124,49],[137,44],[139,38],[146,35],[150,29]],'#c2a6b8',2);
 line(g,[[137,78],[143,68],[144,56],[152,51],[155,43]],'#554566',2);
 line(g,[[49,8],[46,27],[52,37],[52,43],[45,55],[47,73]],'#9c96b1');
 line(g,[[62,37],[58,49],[64,54],[67,66],[64,78]],'#625b7a');
 line(g,[[63,40],[62,50],[68,58],[72,66]],'#9b93ab');
 line(g,[[86,35],[84,43],[90,57],[85,68],[91,78]],'#9188a6');
 pixels(g,w,h,16241,1200,['#33294014','#ece5e616','#6e59732c']);
}
function rug(g,w,h){
 fill(g,0,0,w,h,'#302037');fill(g,8,7,w-16,h-14,'#5d3449');fill(g,11,10,w-22,h-20,'#493044');
 for(let i=2;i<h;i+=2){fill(g,1,i,6+(i%3),1,'#986678');fill(g,w-7-(i%3),i,6+(i%3),1,'#986678')}
 g.strokeStyle='#bc8b81';g.lineWidth=2;g.strokeRect(10,9,w-20,h-18);
 g.strokeStyle='#48626b';g.lineWidth=2;g.strokeRect(16,14,w-32,h-28);
 for(let i=20;i<w-19;i+=12){poly(g,[[i,15],[i+3,19],[i+6,15]],'#977775');poly(g,[[i,h-15],[i+3,h-19],[i+6,h-15]],'#977775')}
 const cx=w/2,cy=h/2;
 const motif=(x,y,k)=>{
  const off=(a,b)=>[x+a*k,y+b*k];
  const pts=([[0,-22],[34,0],[0,22],[-34,0],[0,-22]]).map(p=>off(...p));
  poly(g,pts,'#323442');line(g,pts,'#aa7269',2*k);
  line(g,[[0,-16],[11,-8],[9,0],[17,0],[9,0],[11,8],[0,16],[-11,8],[-9,0],[-17,0],[-9,0],[-11,-8],[0,-16]].map(p=>off(...p)),'#6d9c99',1.65*k);
  poly(g,[[0,-7],[6,0],[0,7],[-6,0]].map(p=>off(...p)),'#d7a47f');
  for(const a of [-1,1]) for(const b of [-1,1])line(g,[[a*17,b*4],[a*24,b*4],[a*29,0]].map(p=>off(...p)),'#806b8e',k);
 };
 motif(cx,cy,1.10);motif(cx-58,cy,.65);motif(cx+58,cy,.65);
 pixels(g,w,h,74372,5000,['#e7bbab18','#12091a28','#3a2a3d23']);
}
function wardrobe(g,w,h){
 fill(g,0,0,w,h,'#191a2d');fill(g,1,1,2,h-2,'#262741');
 fill(g,11,17,137,8,'#565368');fill(g,13,16,134,2,'#a4a0aa');
 // Hangers and layered jumpsuit / pajama silhouettes.
 const hang=(x,y,base,shade,trim,kind)=>{
  line(g,[[x,y],[x,y+5],[x-11,y+10],[x+10,y+10],[x,y+5]],'#9b8a8b');
  if(kind===0){
   poly(g,[[x-9,y+8],[x-17,y+14],[x-23,y+45],[x-16,y+48],[x-10,y+27],[x-9,y+92],[x-2,y+97],[x+1,y+59],[x+6,y+95],[x+12,y+95],[x+9,y+31],[x+16,y+50],[x+23,y+47],[x+16,y+15],[x+9,y+8]],shade);
   poly(g,[[x-9,y+10],[x-16,y+15],[x-19,y+40],[x-15,y+42],[x-8,y+24],[x-5,y+62],[x-6,y+92],[x-3,y+94],[x+2,y+53],[x+8,y+91],[x+10,y+91],[x+7,y+24],[x+16,y+45],[x+19,y+43],[x+14,y+16],[x+8,y+11]],base);
   line(g,[[x+2,y+12],[x+2,y+26],[x-1,y+36],[x+1,y+55]],trim,2);
   line(g,[[x-16,y+24],[x-10,y+25]],trim,3);line(g,[[x+11,y+25],[x+17,y+25]],trim,3);
   fill(g,x-8,y+28,7,8,shade);fill(g,x+3,y+38,5,8,shade);
  }else{
   poly(g,[[x-11,y+10],[x-25,y+21],[x-21,y+34],[x-13,y+29],[x-15,y+57],[x+15,y+61],[x+14,y+28],[x+22,y+35],[x+26,y+20],[x+12,y+9],[x+4,y+12]],shade);
   poly(g,[[x-10,y+12],[x-23,y+22],[x-19,y+31],[x-11,y+26],[x-13,y+53],[x+12,y+57],[x+11,y+26],[x+21,y+31],[x+24,y+22],[x+11,y+11],[x+3,y+15]],base);
   line(g,[[x-1,y+12],[x+1,y+22],[x+1,y+57]],trim);
   for(let j=25;j<53;j+=7)for(let k=-8;k<12;k+=7)fill(g,x+k+(j%2),y+j,2,2,trim);
  }
 };
 hang(31,20,'#7f816d','#373b41','#bcaf7c',0);
 hang(61,20,'#35596f','#192a45','#65a5b1',0);
 hang(94,23,'#75618d','#3f345a','#b997b7',1);
 hang(128,21,'#8e566d','#492d4a','#d7a58b',0);
 fill(g,10,129,140,6,'#4e4b66');fill(g,10,129,140,2,'#6c647a');
 const pile=(x,y,a,b)=>{poly(g,[[x,y+14],[x+9,y+2],[x+19,y+4],[x+24,y],[x+35,y+9],[x+46,y+8],[x+48,y+19],[x-1,y+22]],a);line(g,[[x+2,y+15],[x+14,y+8],[x+23,y+10],[x+29,y+7],[x+42,y+13]],b,2);line(g,[[x+4,y+18],[x+24,y+16],[x+45,y+17]],'#362e42');};
 pile(16,144,'#65546c','#8d7e96');pile(58,150,'#827283','#c1aab5');pile(102,143,'#45666f','#79a4a0');
 pile(55,166,'#4b536b','#72758a');pile(98,170,'#8f5d6e','#ab848f');
}
function fabric(g,w,h,kind){
 const cloth=kind===0?['#554259','#80627e','#b898a7']:['#2c3d53','#435875','#7190a0'];
 const cols=kind<2?cloth:kind===2?['#251e30','#78625d','#b89c82']:['#1b2439','#526372','#a6b5ba'];
 let outline=kind<2?[[4,20],[16,8],[28,11],[38,4],[48,11],[52,19],[69,22],[74,42],[45,41],[42,37],[29,41],[21,31],[9,34]]:[[6,35],[20,22],[28,10],[48,11],[53,25],[65,31],[69,39],[58,43],[20,43],[7,40]];
 poly(g,outline,cols[0]);poly(g,outline.map(([x,y])=>[6+x*.84,4+y*.8]),cols[1]);
 line(g,[[14,32],[30,27],[38,19],[48,23],[58,32]],cols[2],2);
 line(g,[[13,38],[36,39],[56,38]],cols[0],3);
 if(kind>=2)for(let i=33;i<49;i+=5)line(g,[[i,18],[i+3,24]],cols[2],2);
 else line(g,[[22,12],[25,22],[18,26],[26,33],[36,33]],cols[0],2);
}
export function buildBedroom(stage,{Mesh:B,Texture:T,Material:Mat,Color:C,Node,FILTER}){
 const sc=stage.scene, root=new Node('LivedInBedroom',sc);stage.livedInBedroom=root;
 const solid=(id,hex)=>{const a=new Mat('LivedIn_'+id,sc);a.diffuseColor=C.FromHexString(hex).scale(.45);a.emissiveColor=C.FromHexString(hex).scale(.65);a.specularColor=C.Black();return a;};
 const tex=(id,w,h,paint,alpha=false)=>{
   const a=new Mat('LivedIn_'+id,sc),t=new T('LivedIn_'+id+'Tex',{width:w,height:h},sc,false,FILTER);
   t.hasAlpha=alpha;t.updateSamplingMode(FILTER);paint(t.getContext(),w,h);t.update(true);
   a.diffuseColor=C.Black();a.emissiveTexture=t;a.disableLighting=true;a.backFaceCulling=false;
   if(alpha){a.diffuseTexture=t;a.useAlphaFromDiffuseTexture=true;a.transparencyMode=1;a.alphaCutOff=.5;}
   return a;
 };
 const shape=(m,mat,x,y,z)=>{m.position.set(x,y,z);m.material=mat;m.parent=root;m.isPickable=false;return m;};
 const box=(id,x,y,z,width,height,depth,mat)=>shape(B.CreateBox('LivedIn_'+id,{width,height,depth},sc),mat,x,y,z);
 const floor=(id,x,y,z,width,height,mat,rot=0)=>{const m=shape(B.CreateGround('LivedIn_'+id,{width,height},sc),mat,x,y,z);m.rotation.y=rot;return m;};
 const flat=(id,x,y,z,width,height,mat)=>shape(B.CreatePlane('LivedIn_'+id,{width,height},sc),mat,x,y,z);
 const casing=solid('Hull','#393448'),bevel=solid('Edge','#807389'),dark=solid('Deep','#292639'),mid=solid('Mattress','#605a79');
 const bedX=-3.55,bedZ=2.46;
 box('BedShadow',bedX,.013,bedZ,3.10,.020,1.93,dark);
 box('BedFrame',bedX,.25,bedZ,2.95,.36,1.81,casing);
 box('BedRails',bedX,.425,bedZ,2.99,.052,1.83,bevel);
 box('BedMattress',bedX,.55,bedZ,2.89,.23,1.81,mid);
 box('BedHead',bedX-1.42,.63,bedZ,.13,.94,1.86,casing);
 box('BedHeadCap',bedX-1.42,1.11,bedZ,.15,.062,1.87,bevel);
 for(const side of [-1,1])for(const end of [-1,1])box('BedFoot',bedX+end*1.29,.125,bedZ+side*.77,.18,.25,.16,dark);
 floor('UnmadeSheets',bedX,.67,bedZ,2.88,1.81,tex('UnmadeSheets',160,88,quilt));
 const drape=tex('DrapedCloth',80,48,(g,w,h)=>{
   poly(g,[[1,0],[77,0],[77,22],[71,27],[61,22],[54,37],[46,35],[42,43],[33,39],[26,33],[18,39],[12,24],[4,21]],'#4f3d63');
   poly(g,[[3,0],[76,0],[73,19],[69,23],[61,19],[54,32],[47,30],[42,38],[34,34],[26,28],[20,33],[13,20],[6,19]],'#8f7591');
   poly(g,[[11,1],[28,0],[36,12],[38,25],[28,22],[23,11],[21,21]],'#b296ad');
   line(g,[[56,1],[60,8],[54,19],[54,27]],'#c0a3b6',2);
   line(g,[[66,0],[63,11],[65,18],[70,20]],'#5d4b75',3);
 },true);
 flat('MussedDuvetEdge',-2.66,.47,1.54,1.09,.43,drape);
 floor('WovenAlienRug',-3.41,.016,.61,2.95,1.51,tex('WovenAlienRug',182,94,rug),-.055);
 const arx=-5.79,arz=2.87;
 box('WardrobeBack',arx,1.2,arz+.42,1.42,2.35,.10,dark);
 box('WardrobeCap',arx,2.37,arz,1.48,.13,.95,casing);
 box('WardrobeToe',arx,.18,arz,1.46,.20,.91,casing);
 for(const sign of [-1,1]){box('WardrobeSide',arx+sign*.71,1.29,arz,.10,2.21,.95,casing);box('WardrobeLip',arx+sign*.71,1.28,arz-.48,.105,2.14,.045,bevel);}
 box('WardrobeShelf',arx,.62,arz+.11,1.34,.048,.64,bevel);
 flat('TechnicalSuitsAndPajamas',arx,1.29,arz+.18,1.32,2.12,tex('WardrobeClothes',160,192,wardrobe));
 box('WardrobeUpperTrim',arx,2.33,arz-.485,1.5,.075,.04,bevel);
 const tossed=tex('WardrobeLooseCloth',80,48,(g,w,h)=>fabric(g,w,h,0),true);
 floor('WardrobeLooseCloth',arx-.29,.65,arz+.032,.48,.41,tossed,.16);
 for(const [x,z,width,height,rot,kind] of [[-5.73,1.52,.62,.45,-.5,0],[-4.92,1.42,.51,.37,.31,1],[-5.46,1.11,.34,.22,.52,2],[-4.97,.94,.33,.23,-.83,3]])
   floor(kind===2?'MismatchedHouseShoe':kind===3?'MismatchedTechnicalBoot':'CrushedGarment'+kind,x,.029,z,width,height,tex('Dropped'+kind,80,48,(g,w,h)=>fabric(g,w,h,kind),true),rot);
}
export function patchBedroom(s,once){
 const builder='buildBedAndSaxFonembalo(){', instrument='this.fonembaloNode=new xl(';
 const begin=s.indexOf(builder),end=s.indexOf(instrument,begin);
 if(begin<0||end<0||end-begin>5000)throw Error('Bedroom builder mismatch');
 s=s.slice(0,begin)+builder+'window.__twinVerseBedroom(this,{Mesh:W_,Texture:q0,Material:U0,Color:F,Node:xl,FILTER:K.NEAREST_SAMPLINGMODE});'+s.slice(end);
 const motion='let m=e.fonembaloHidden?I$.fonembaloX:I$.bedX-.35;if(this.bedSheetMesh.position.x+=(m-this.bedSheetMesh.position.x)*Math.min(1,t*10),';
 s=once(s,motion,'if(');
 s=s.split('this.bunkBedSpriteRig.plane.setEnabled(!0)').join('this.bunkBedSpriteRig.plane.setEnabled(!1)');
 s=s.split('this.pedestalConsoleSpriteRig.plane.setEnabled(!0)').join('this.pedestalConsoleSpriteRig.plane.setEnabled(!1)');
 s=once(s,'r(`BunkBedFloorShadow`,-3.55,2.42,1.52,.78),','');
 s=once(s,'r(`PedestalConsoleFloorShadow`,-5.48,2.55,.68,.44),','');
 return s;
}
