const root=new URL('assets/',import.meta.url), assets=new Map;
export const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
export function asset(name){if(!assets.has(name)){const i=new Image;i.src=new URL(name,root);assets.set(name,i)}const i=assets.get(name);return i.complete&&i.naturalWidth?i:null}
export const rect=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
export function polygon(g,pts,c){g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);pts.slice(1).forEach(p=>g.lineTo(...p));g.closePath();g.fill()}
export function line(g,pts,c,width=1){g.strokeStyle=c;g.lineWidth=width;g.beginPath();g.moveTo(...pts[0]);pts.slice(1).forEach(p=>g.lineTo(...p));g.stroke()}
export function gradient(g,x,y,w,h,top,bottom){const c=g.createLinearGradient(x,y,x,y+h);c.addColorStop(0,top);c.addColorStop(1,bottom);rect(g,x,y,w,h,c)}
export function drawActor(g,id,x,y,o={}){
 let fr=clamp(o.frame|0,0,23), face=o.facing==='left'||o.facing===-1?-1:1, scale=Number.isFinite(o.scale)?o.scale:1,height=Number.isFinite(o.height)?o.height:126,color='#0b101880';
 if (!Number.isFinite(x)||!Number.isFinite(y))return;
 g.save();g.fillStyle=color;g.beginPath();g.ellipse(x,y-2,24*scale,5*scale,0,0,7);g.fill();g.translate(x,y);
 if(id==='ignazio'||id==='evy'){
  const e=id==='evy', base=id+'-arcade-r1-', sh=e?373:350, d=fr<2?'idle':fr<8?'walk':'action', side=face<0?6:2;
  const row=fr<2?0:fr<8?side:fr<11?(e?7:0):fr<15?(e?7:2):fr<17?(e?4:5):fr<21?(e?5:7):fr<23?(e?5:8):(e?8:4);
  const col=fr<2?side:fr<8?fr-2:fr<11?fr-8:fr<15?fr-11:fr<17?fr-15:fr<21?fr-17:fr<23?fr-21:1;
  let iw=d==='action'?350:215, img=asset(base+(e&&d==='action'?'actions':d)+'.webp');
  if(img){const k=height/sh*scale*(e?1.12:1);if(d==='action')g.scale(face,1);g.drawImage(img,col*iw,row*sh,iw,sh,-iw*k*.5,-sh*k,iw*k,sh*k);g.restore();return;}
  const standby=asset(base+'idle.webp');if(standby){const k=height/sh*scale*(e?1.12:1);g.drawImage(standby,side*215,0,215,sh,-107.5*k,-sh*k,215*k,sh*k);g.restore();return;}
  g.restore();return;
 }
 const ghost=id==='giulio'||id==='ginetto'||['turok','pyoverskj','sharek'].includes(id);
 if(ghost) {
  const d={giulio:'via-volta-r77-asse.webp',ginetto:'via-volta-r77-tubo.webp',turok:'evy-cels-raptor-unarmed.webp',pyoverskj:'evy-cels-squid-unarmed.webp',sharek:'evy-cels-shark-unarmed.webp'}[id], img=asset(d);
  if(img){
   let sx,sy,cw,ch,foot,mult;
   if(id==='giulio'||id==='ginetto'){
    const cel=fr<2?0:fr<8?1+(fr-2)*2:fr<11?17+(fr-8)*4:fr<15?33+(fr-11)*4:fr<17?49+(fr-15)*3:fr<21?59+(fr-17)*2:fr<23?67+(fr-21)*4:0;
    cw=144;ch=120;foot=110;mult=1;sx=(cel%8)*cw;sy=(Math.floor(cel/8)+20+(face<0?10:0))*ch;
   }else{
    cw=176;ch=176;foot=164;mult=id==='turok'?1.09:id==='sharek'?1.01:.95;
    const row=fr<2?3:fr<8?0:fr<11?1:fr<15?2:3,col=fr<2?0:fr<8?(fr-2)%4:fr<11?fr-8:fr<15?fr-11:fr<17?1:fr<21?Math.min(3,fr-17):0;
    sx=col*cw;sy=row*ch;g.scale(-face,1);
   }
   const k=height/ch*scale*mult;g.drawImage(img,sx,sy,cw,ch,-cw*k*.5,-foot*k,cw*k,ch*k);g.restore();return;
  }
 }
 const sheet=asset('sprites/'+id+'.webp');
 if(sheet) {const sw=sheet.width/6,sh=sheet.height/4,k=scale*height/(id.startsWith('penna-')?sh*(134/192):sh*.87);g.scale(face,1);g.drawImage(sheet,(fr%6)*sw,Math.floor(fr/6)*sh,sw,sh,-sw*.5*k,-sh*(166/192)*k,sw*k,sh*k);g.restore();return;}
 // Missing art is conspicuous in a developer preview; it is not accepted for release.
 const hue=id==='evy'?'#9d4342':id==='ignazio'?'#9c8d77':'#385889';g.scale(face*scale,scale);
 polygon(g,[[-11,-105],[9,-107],[16,-99],[14,-82],[-12,-82],[-17,-94]],'#b39075');
 polygon(g,[[-17,-82],[17,-82],[26,-55],[17,-51],[13,-34],[-12,-34],[-20,-53],[-30,-53]],hue);
 polygon(g,[[-13,-34],[12,-34],[19,-5],[29,-1],[12,0],[1,-28],[-7,-1],[-25,-1]],'#30353a');g.restore();
}
export function cover(g,img,w,h,cam=0){if(!img)return false;const k=Math.max(w/img.width,h/img.height),iw=img.width*k,ih=img.height*k;g.drawImage(img,clamp((w-iw)/2-cam*.055,w-iw,0),(h-ih)/2,iw,ih);return true;}
export function room(g,w,h,occluded=false){
 const base=asset('camera.webp');
 if(base&&cover(g,base,w,h))return;
 gradient(g,0,0,w,h,'#353131','#20212b');
 polygon(g,[[76,66],[872,58],[875,348],[69,345]],'#66625c');
 polygon(g,[[0,30],[76,66],[69,345],[0,502]],'#403e3b');
 polygon(g,[[872,58],[960,21],[960,505],[875,348]],'#4e4a46');
 polygon(g,[[69,345],[875,348],[960,540],[0,540]],'#4b4b49');
 for(let i=0;i<9;i++){line(g,[[92+i*95,347],[-80+i*143,540]],'#2a2c2d',2);line(g,[[0,349+i*i*3.1],[960,350+i*i*3.1]],'#242727',1)}
 rect(g,415,94,152,132,'#292820');gradient(g,424,102,134,115,occluded?'#0c0b16':'#9b9b93',occluded?'#211a2d':'#4c565a');rect(g,488,102,7,115,'#494741');line(g,[[420,156],[561,156]],'#5b5348',6);
 rect(g,815,113,83,225,'#332c29');rect(g,825,124,62,212,'#4e423a');rect(g,875,233,6,9,'#b19b7c');
 polygon(g,[[106,282],[268,276],[323,359],[126,366]],'#7d8584');polygon(g,[[126,366],[323,359],[324,398],[125,406]],'#494e51');polygon(g,[[117,284],[172,281],[201,305],[132,310]],'#a59f92');
 desk(g,582,334,1,true); gradient(g,0,0,w,115,'#100d2180','#100d2100');
}
function desk(g,x,y,s,writer=false){g.save();g.translate(x,y);g.scale(s,s);polygon(g,[[-91,0],[93,-4],[114,20],[-110,23]],'#73625a');rect(g,-110,23,224,10,'#3f3330');rect(g,-96,33,12,74,'#504039');rect(g,89,33,10,74,'#4c3a35');polygon(g,[[-17,-2],[21,-2],[28,14],[-25,15]],'#e4dbbf');if(writer){rect(g,-40,1,77,18,'#777e78');rect(g,-36,13,68,12,'#393c3b');for(let i=0;i<11;i++)rect(g,-31+i*5,16,3,3,'#e1ddc2')};g.restore()}
const phaseBG={road:'assalto',guardiano:'spiga',assault:'assalto',aurora:'aurora','false-climax':'quarta',pascalz:'quarta',space:'quarta',approach:'spiga'};
export function drawBackdrop(g,phase,w,h,camera=0){
 if(phase==='road')return highwayArt(g,w,h,camera);
 const f=phaseBG[phase]??phase;
 if(f==='camera')return room(g,w,h);
 const bg=asset(f+'.webp');
 if(bg&&phase==='assault'){
  const pad=96, drift=pad*(.5+.48*Math.sin(camera/478-.86));
  g.drawImage(bg,-drift,-18,w+pad,h+21);const shade=.09+.17*(.5+.5*Math.sin(camera/537));
  rect(g,0,0,w,h,'rgba(9,7,23,'+shade+')');return;
 }
 if(cover(g,bg,w,h,camera))return;
 const theme={quarta:['#11101d','#3c3a49','#626066'],spiga:['#1b2434','#43576e','#676876'],assalto:['#15192b','#292f44','#525252'],aurora:['#201b1a','#463a35','#6b6058']}[f]??['#10101a','#292d37','#4b4c58'];
 gradient(g,0,0,w,h,theme[0],theme[1]);polygon(g,[[0,360],[w,351],[w,h],[0,h]],theme[2]);
 if(f==='quarta'){
  for(let i=0;i<36;i++){const x=((353*i)%w),y=21+(91*i)%254;rect(g,x,y,i%4===0?2:1,1,'#c7bed880')}
  polygon(g,[[0,289],[113,259],[234,353],[359,330],[466,357],[711,250],[w,319],[w,396],[0,409]],'#252936');
  polygon(g,[[585,80],[657,90],[811,109],[745,152],[716,221],[676,171],[632,153]],'#42394a');
 }else{
  for(let i=0;i<10;i++){let x=i*112-camera*.12%112;rect(g,x,85+i%3*15,93,260,'#181c28');for(let j=0;j<4;j++)rect(g,x+21+j*13,112+j%2*4,4,50,f==='aurora'?'#76532f':'#515d7d')}
  if(f==='spiga')for(let i=0;i<11;i++){rect(g,180-i*13,246+i*8,600+i*26,6,'#a9a8b2');rect(g,180-i*13,251+i*8,600+i*26,5,'#4e5268')}
 }
 for(let i=0;i<22;i++)line(g,[[i*51,372],[i*72-240,h]],'#a7a5a516',1);
}
export function interactRing(g,x,y,t,active){g.save();g.strokeStyle=active?'#fad114':'#fad11484';g.lineWidth=active?3:2;g.beginPath();g.ellipse(x,y,18+4*Math.sin(t*5),7,0,0,7);g.stroke();if(active){g.fillStyle='#fad114';g.font='bold 17px Lekton';g.textAlign='center';g.fillText('A',x,y-15)}g.restore()}
export function drawFragment(g,i,x,y,a=1){
 g.save();g.translate(x,y);g.globalAlpha*=a;
 polygon(g,[[-125,3],[-87,-45],[98,-49],[138,0],[98,23],[-90,28]],'#4b4754');
 line(g,[[-126,4],[-87,-45],[98,-49],[138,0]],'#a49ab66c',1.8);
 const fragment=asset((['fragment-hangar.webp','fragment-camera.webp','fragment-esperto.webp','fragment-camera.webp','fragment-strada.webp'])[i]);
 if(fragment&&i!==4&&i!==3){const width=i===0?288:250;g.drawImage(fragment,-width/2,-width*.66,width,width*.66);if(i!==0){g.restore();return;}}
 if(i===0){const ship=asset('evy-ship-wreck.webp');if(ship)g.drawImage(ship,-128,-148,260,123);else{polygon(g,[[-119,-66],[-39,-117],[74,-104],[133,-77],[65,-62],[12,-44],[-89,-50]],'#4c525e');polygon(g,[[-39,-117],[30,-122],[74,-104],[13,-82],[-49,-89]],'#707582');line(g,[[85,-90],[67,-83],[80,-76],[63,-66]],'#171521',4);line(g,[[-104,-68],[-82,-57],[-56,-59]],'#ad695b',4)}}
 if(i===1)desk(g,0,-94,.85,false);
 if(i===2){desk(g,-55,-94,.65,false);rect(g,30,-123,72,109,'#5d3839');for(let j=0;j<4;j++){rect(g,27,-120+j*24,79,6,'#9b7156');for(let k=0;k<4;k++)rect(g,35+k*15,-131+j*24,7,11,k%2?'#736886':'#496f7d')}polygon(g,[[-53,-105],[-42,-114],[-32,-106],[-39,-93],[-48,-93]],'#8cecf1')}
 if(i===3){rect(g,-70,-170,126,150,'#534e56');rect(g,-57,-156,100,81,'#100f1a');for(let i=0;i<11;i++)rect(g,-51+(i*29)%87,-151+(i*11)%69,2,1,'#c8d2d87a');line(g,[[-8,-156],[-8,-75]],'#65596c',5);rect(g,-63,-76,113,7,'#8a7b86')}
 if(i===4){polygon(g,[[-97,-28],[-89,-126],[-58,-153],[52,-150],[84,-107],[96,-26]],'#443b4d');polygon(g,[[-53,-27],[-50,-122],[-38,-137],[39,-135],[55,-112],[53,-27]],'#171421');line(g,[[-51,-28],[-48,-121],[-34,-134],[38,-132],[52,-111],[51,-28]],'#926abe',3);}
 g.restore();
}
export function fullPaper(g,w,h){rect(g,0,0,w,h,'#151616');gradient(g,w*.21,0,w*.58,h,'#dad1b9','#b6ad98');for(let i=1;i<25;i++)line(g,[[w*.23,i*23],[w*.77,i*23]],'#948c751b');g.font='bold 18px Lekton';g.fillStyle='#322d28';g.fillText('LETTERA 22  /  QUARTIERE SAN BARTOLOMEO',w*.26,h*.16);}
let highway=null;
function highwayArt(g,w,h,pan=0){
 if(!highway){
  highway=document.createElement('canvas');highway.width=1152;highway.height=540;
  const c=highway.getContext('2d'), w=1152,h=540;
  gradient(c,0,0,w,h,'#353441','#6b6365');
  for(let n=0;n<31;n++){
   const x=n*41-40,ty=169+(n*51)%47;
   rect(c,x,ty,33+(n%3)*8,285-ty,n%3?'#3e414a':'#4c4650');
   for(let j=0;j<5;j++)for(let k=0;k<2;k++)if((j+k+n)%4===0)rect(c,x+3+k*12,ty+12+j*12,7,3,'#b1987942');
  }
  polygon(c,[[0,242],[138,223],[335,229],[528,216],[714,233],[976,211],[w,198],[w,365],[0,367]],'#44444a');
  polygon(c,[[0,292],[w,283],[w,540],[0,540]],'#44464e');
  gradient(c,0,316,w,224,'#88837b','#41434a');
  for(let n=0;n<11300;n++){let x=(n*587+n*n*13)%w,y=318+(n*453)%222;rect(c,x,y,1+(n%4),1,n%3?'#bdb4a71c':'#171a1d27')}
  for(let n=0;n<13;n++){
   const x=n*106-45;rect(c,x,267,6,63,'#181e24');line(c,[[x+2,246],[x+2,324]],'#737178',2);line(c,[[x,276],[x+104,274]],'#989190',4);
   polygon(c,[[x,313],[x+11,314],[x+24,350],[x+8,351]],'#24262b');
  }
  line(c,[[0,284],[w,278]],'#b2a898',3);line(c,[[0,346],[w,337]],'#a59a80',3);line(c,[[0,351],[w,344]],'#373b42',3);
  for(let n=0;n<10;n++){const x=n*128+7;polygon(c,[[x,429],[x+73,428],[x+77,432],[x+2,433]],'#dbceab8a');line(c,[[x+10,483],[x+59,478],[x+88,484]],'#23252a7a',2);}
  polygon(c,[[0,514],[w,506],[w,540],[0,540]],'#37343a');
  line(c,[[0,514],[w,507]],'#818081',2);
  for(let n=0;n<7;n++){const x=50+n*174;line(c,[[x,271],[x,139],[x+4,124],[x+31,118]],'#282831',3);line(c,[[x+23,118],[x+43,117]],'#d5bc8b',3);}
  rect(c,675,153,155,68,'#232c34');rect(c,680,159,145,55,'#354954');line(c,[[680,159],[825,159],[825,214],[680,214],[680,159]],'#a7a095',2);
  c.fillStyle='#e2d9c7';c.font='bold 14px Lekton';c.fillText('QUARTIERE',696,179);c.fillText('SAN BARTOLOMEO ›',696,199);
 }
 const x=clamp(pan*.42,0,192);g.drawImage(highway,x,0,960,540,0,0,w,h);
}
