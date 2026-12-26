import {paintIndoorMargin} from './indoor-backdrop-r138.mjs?v=r138';
import {paintMirrorSeam} from '../demo-6/assets/dimensional-mirror-seam.mjs';
import {CLOSE_START,ENDING_START,ENDING_END,finaleOpen} from './chapter-ending-r127.mjs';
import {paintFallbackPull} from './lair-portal-r118.mjs';
import {portalBeat,MUSIC_END} from './return-portal-timing-r118.mjs';
import {LAIR_SCALE,LAIR_ENTRY_SECONDS,EVY_BED_SECONDS,evyLairPose,ignazioLairEntry,lairDoorOpening,paintLairSeat,paintLairAirlock} from './return-lair-r114.mjs?v=r118';
import {createLuduboStreetAction} from './ludubo-street-action-r102.mjs';
import {paintDemo6FloorRing} from './demo6-floor-ring.mjs?v=r125';
import {createStreetBarks} from './ludubo-street-dialogue-r100.mjs';
import {expertPoseAt,paintExpertMotion,EXPERT_RISE_SECONDS,EXPERT_SIT_SECONDS} from './expert-motion-r101.mjs';
import {paintExpertHologram} from './expert-hologram-r100.mjs';
import {allowed,places,paintLudubo,cityPassersAt,safeCompanionPoint,camera as luduboCamera} from './ludubo-city-r94.mjs?v=r130';
import {BOARD,boardTiming,paintBoardShip,paintHatchOccluder} from './night-hatch.mjs?v=r80';
import {boardingActors,drawEmbarkActor} from './night-board.mjs?v=r82';
import {rearCockpit} from './night-cockpit-r82.mjs?v=r86';
import {DEMO6_ACTOR_SCALE as rig} from './demo6-actor-scale.mjs';
import {createStationHall} from './station-hall.mjs?v=r125';
/* Night chapters after the Demo 6 duel: same screen, authored 2D game scenes. */
const W=360,H=420;
const DOCK_RING={x:112,y:340,rx:38,ry:12};
const canBoard=x=>Math.abs(x-42-DOCK_RING.x)<=DOCK_RING.rx-4;
const COUNTER_RING=Object.freeze({x:152,y:305,rx:38,ry:19});
const inCounterRing=(x,y)=>Math.hypot((x-COUNTER_RING.x)/COUNTER_RING.rx,(y-COUNTER_RING.y)/COUNTER_RING.ry)<=1;
// Match the floorboards, not the tall screen-space interaction bounds.
const COUNTER_FLOOR_RING={x:COUNTER_RING.x,y:COUNTER_RING.y,rx:38,ry:12};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const rand=n=>((Math.sin(n*719.833+53.01)*42329.77)%1+1)%1;
const load=path=>{if(typeof Image==='undefined')return null;const i=new Image();i.src=new URL(path,import.meta.url);return i;};
const ready=i=>i?.complete&&i.naturalWidth>0;
const art=load('./night-ground-art.webp?v=r77');
const ship=load('./evy-ship-art.webp'), shipLanding=load('./evy-attracco-r102.webp');
const turnSheet=load('./evy-launch-turn-r88.webp');
const seatedEvy=load('./night-board-evy-r80.webp'),seatedIgnazio=load('./ignazio-seated-orbit.webp');
const lair=load('./evy-lair-demo6-wide.webp');
const knob=load('./pomello-demo6.webp');
const extras=load('./night-ground-figures.webp?v=r77');
const hallResidents=load('./hall-residents-r81.webp');
const sheets=Object.fromEntries(['ignazio','evy'].map(who=>[who,['idle','walk'].map(mode=>load('../demo-6/assets/'+who+'-arcade-r1-'+mode+'.webp'))]));
const zones={hall:[1,1,883,440],hangar:[888,1,884,440],city:[1,446,883,440],shop:[888,446,884,440]};
const lines=[
 ['Evy','Fai parlare me, perché con te potrebbe finire male.'],
 ['Ignazio','Se mi cerchi, sarò sempre dietro di te.'],
 ['Esperto','Sima Evy. Quale stella la porta da me?'],
 ['Evy','Simo Esperto, quest’essere è piombato in casa mia. Non so cosa sia né da dove arrivi. Può darci qualche lume?'],
 ['Esperto','Questo non l’avevo ancora visto. Se non negli ologrammi antichi.'],
 ['Ignazio','Ho viaggiato nel tempo?'],
 ['Esperto','Non nel tempo.'],
 ['Esperto','Eoni or sono questi specchi si aprirono. Dall’altra parte vennero figure come voi.'],
 ['Ignazio','Io mi chiamo Ignazio.'],
 ['Esperto','Questi erano il male. Le religioni si unirono per scacciarli. E lo specchio fu chiuso.'],
 ['Ignazio','Ci sono caduto per caso, lo giuro. Farei di tutto per tornare a casa, Sua Eccellenza, Sua Eminenza, Sua Grandiosità…'],
 ['Evy','Ehi, fermati. Così lo offendi.'],
 ['Esperto','Questi esseri non hanno garbo, ma sembrano inoffensivi. Mi permetta, Sima, di tenerlo qui finché avrò compreso la sua natura.'],
 ['Evy','Abbiamo attraversato lo Stretto di AY. Come lo faccio tornare a casa?'],
 ['Esperto','Artefatti, Sima, artefatti. Se lo lasciasse qui, potrei dirle altro.'],
 ['Evy','La ringrazio, Simo. Ma lui viene con me.'],
 ['Esperto','Mi auguro che la prossima volta porti qualcosa da tenere.']
];
const notes=[0,1.08,1.08,1.01,.92,1.44,1.37,1.01,1.08,.66];
const POMELLO=Object.freeze({x:241,y:290,reach:26});
const canCollectPomello=p=>Math.hypot(p.x-POMELLO.x,p.y-POMELLO.y)<POMELLO.reach;
const homeLines=[
 ['Evy','Quindi come facciamo a farti tornare da dove sei arrivato?'],
 ['Ignazio','Non so più se sono nel futuro, nel libro, in uno specchio o dentro una porta.'],
 ['Evy','La porta. Il Pomello.'],
];
const afterKnob=[
 ['Ignazio','Che cosa stavi facendo quando sono arrivato?'],
 ['Evy','Non dovrei. Le religioni lo vietano. Stavo suonando il Fonembalo.'],
 ['Ignazio','Fon-fon cosa?'],
 ['Evy','Fonembalo. Porta rispetto per questa bellezza.'],
 ['Ignazio','È uno strumento musicale?'],
 ['Evy','Non so cosa sia, ma credo di sì.'],
 ['Ignazio','Fai qualsiasi cosa stessi facendo con quel fonocoso.'],
 ['Evy','Va bene. Ma non prometto che mi venga uguale.']
];
function rect(g,col,x,y,w,h){g.fillStyle=col;g.fillRect(x,y,w,h);}
function poly(g,col,pts,border=null,w=1){
 g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.closePath();if(col){g.fillStyle=col;g.fill()}if(border){g.strokeStyle=border;g.lineWidth=w;g.stroke()}
}
function ellipse(g,col,x,y,rx,ry,border=null,w=1){g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);if(col){g.fillStyle=col;g.fill();}if(border){g.strokeStyle=border;g.lineWidth=w;g.stroke();}}
function line(g,col,pts,w=1){g.beginPath();g.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)g.lineTo(...pts[i]);g.strokeStyle=col;g.lineWidth=w;g.stroke();}
function txt(g,str,x,y,p=10,col='#f6e5f1',align='left'){g.textAlign=align;g.textBaseline='alphabetic';g.font='bold '+p+'px ui-monospace,monospace';g.fillStyle=col;g.fillText(str,x,y);}
function wrap(g,s,x,y,width,size,col='#f5e8f4'){
 let row='';for(const word of s.trim().split(/\s+/)){const n=(row?row+' ':'')+word;if(g.measureText(n).width>width&&row){txt(g,row,x,y,size,col);row=word;y+=size+4;}else row=n;}
 if(row)txt(g,row,x,y,size,col);return y;
}
function caption(g,speaker,s,next='A  CONTINUA'){
 rect(g,'#0b0b17ed',10,340,340,69);rect(g,'#2e3d5b',10,340,340,1);rect(g,speaker==='Evy'?'#f275d9':'#92d6ef',10,340,3,69);
 txt(g,speaker.toUpperCase(),20,354,9,speaker==='Evy'?'#ffa5ef':'#a8e2ff');if(next)txt(g,next,342,402,8,'#d0b5ca','right');
 g.font='bold 11px ui-monospace,monospace';wrap(g,s,20,370,318,11);
}
function heading(g,name,sub){
 rect(g,'#0c1020ed',10,13,205,36);rect(g,'#7ac7ee',10,13,3,36);
 txt(g,name,20,28,11);txt(g,sub,20,42,8,'#adbbd3');
}

function back(g,key,dx=0,dy=51,dw=360,dh=289,sx=0,sy=0,sw=null,sh=null){
 if(ready(art)){const [ax,ay,aw,ah]=zones[key];g.imageSmoothingEnabled=true;g.drawImage(art,ax+sx,ay+sy,sw??aw,sh??ah,dx,dy,dw,dh);}
 else{const c=key==='shop'?'#4f2825':key==='city'?'#321d51':'#2b3553';rect(g,c,dx,dy,dw,dh);for(let j=0;j<12;j++)rect(g,'#161a2b',dx+j*dw/12,dy,1,dh);}
}
function textureBase(g,col='#121322'){rect(g,col,0,0,W,H);}
function canonical(g,who,x,y,face,t,moving=true,h=71,dy=0,dirOverride=null,walkRate=9,widthOverride=null){
 if(who!=='ignazio'&&who!=='evy')return;
 const i=sheets[who][moving?1:0], cw=215,ch=who==='evy'?373:350;
 const dir=dirOverride??(Math.abs(dy)>.5?(dy<0?0:4):(face<0?6:2));
 const k=moving?Math.floor(t*walkRate)%6:dir, row=moving?dir:0, w=widthOverride??h*rig[who].width/rig[who].height;
 g.save();g.imageSmoothingEnabled=false;ellipse(g,'#08091499',x,y,13*h/71,4*h/71);
 if(ready(i))g.drawImage(i,k*cw,row*ch,cw,ch,x-w*.5,y-h,w,h);
 else {
  poly(g,'#131723',[[x-10,y],[x-8,y-35],[x-10,y-49],[x-5,y-61],[x+5,y-61],[x+10,y-49],[x+8,y-33],[x+11,y]],'#070a15',2);
  rect(g,who==='evy'?'#c560ce':'#a99ba0',x-7,y-46,14,19);rect(g,'#dfb0a0',x-4,y-56,8,7);rect(g,who==='evy'?'#a23e9d':'#291c27',x-6,y-62,12,7);
 }
 g.restore();
}
let figureAtlas=null;
function authoredNPC(g,x,y,t,kind,scale,height=null){
 const ids={ptero:2,cat:3,slime:4,expert:scale>.78?1:0};
 if(ids[kind]===undefined||!ready(extras))return false;
 if(!figureAtlas){
  const c=document.createElement('canvas');c.width=extras.naturalWidth;c.height=extras.naturalHeight;
  const r=c.getContext('2d',{willReadFrequently:true});
  r.drawImage(extras,0,0);const pixels=r.getImageData(0,0,c.width,c.height), pix=pixels.data;
  for(let k=0;k<pix.length;k+=4){
   const a=pix[k+3],max=Math.max(pix[k],pix[k+1],pix[k+2]),min=Math.min(pix[k],pix[k+1],pix[k+2]);
   pix[k+3]=min>207&&max-min<27&&a<240?0:Math.round(clamp((a-222)/20,0,1)*255);
  }
  r.putImageData(pixels,0,0);figureAtlas=c;
 }
 const hero=kind==='expert', id=ids[kind], hh=height??(hero?(scale>.78?118:104):kind==='ptero'?64:70),
       ww=hh*.60, cw=figureAtlas.width/5,ch=figureAtlas.height;
 const f=hero?0:Math.sin(t*(kind==='slime'?4.4:3.2))*.85;
 ellipse(g,'#110d1b88',x,y,hero?29:13,4);
 g.save();g.imageSmoothingEnabled=false;
 g.drawImage(figureAtlas,id*cw+2,1,cw-4,ch-2,x-ww/2-f,y-hh+f,ww+f*2,hh-f);
 if(kind==='ptero'){
  rect(g,'#262a3e',x+18,y-7,10,7);
  g.globalAlpha=.69+.12*Math.sin(t*8);poly(g,'#3d8fc5a0',[[x+21,y-7],[x+12,y-32],[x+37,y-32],[x+28,y-7]],'#95d5fa',1);
  txt(g,'TG',x+26,y-22,8,'#c9ffff','center');line(g,'#51dce4',[[x+20,y-18],[x+32,y-18]]);
 }
 if(kind==='cat'){g.globalAlpha=.55+.25*Math.sin(t*6);rect(g,'#d7fcf8',x+5,y-43,4,3);}
 g.restore();return true;
}
function paintHallResident(g,x,y,t,kind,h,talk){
 const row=kind==='ptero'?0:kind==='cat'?1:2;
 if(!ready(hallResidents)){npc(g,x,y,t,kind,1,h);return;}
 const phase=talk!==null?talk*1.63:t*(row===0?.52:row===1?.83:.76)+(row===2?.41:0);
 const frame=Math.floor(phase*12)%12, w=h*.60;
 ellipse(g,'#110d1b88',x,y,w*.31,Math.max(1.7,h*.049));
 g.save();g.imageSmoothingEnabled=false;
 const sx=(frame%6)*180,sy=(row*2+Math.floor(frame/6))*300;
 g.drawImage(hallResidents,sx,sy,180,300,x-w/2,y-h,w,h);
 if(kind==='ptero'){
  const size=Math.max(.56,h/64);
  g.translate(x,y);g.scale(size,size);
  rect(g,'#262a3e',18,-7,10,7);
  const flicker=(t%1.83<.09||t%1.83>.28&&t%1.83<.34)?.33:.96;
  const halo=g.createRadialGradient(25,-22,1,25,-20,28);
  halo.addColorStop(0,'#7bf9ff82');halo.addColorStop(1,'#67d1ff00');
  g.globalAlpha=flicker;ellipse(g,halo,25,-20,28,25);
  poly(g,'#329effac',[[21,-7],[10,-35],[39,-35],[28,-7]],'#acfaff',1.2);
  txt(g,'TG',26,-23,8,'#e1ffff','center');line(g,'#8ff5ff',[[19,-19],[33,-19]]);
  line(g,'#a8feff',[[15,-32+(t*11)%16],[36,-32+(t*11)%16]],.6);
 }
 g.restore();
}
function npc(g,x,y,t,kind,scale=1,height=null){
 if(authoredNPC(g,x,y,t,kind,scale,height))return;
 if(height!==null)scale=height/70;
 g.save();g.translate(x,y);g.scale(scale,scale);
 ellipse(g,'#12101db0',0,0,18,5);
 if(kind==='ptero'){
  poly(g,'#7f5c8c',[[-21,1],[-21,-22],[-9,-36],[11,-31],[20,-22],[19,-1]],'#171321',2);
  poly(g,'#b296af',[[-14,-26],[-17,-12],[-5,-16],[1,-25],[12,-17],[14,-25]],'#44314f');
  poly(g,'#8f7560',[[-8,-36],[-9,-57],[-20,-60],[-6,-69],[2,-63],[12,-51],[19,-47],[19,-42],[4,-46],[-2,-37]],'#211925',2);
  rect(g,'#f0d171',2,-55,5,3);rect(g,'#24171f',5,-55,2,3);
  poly(g,'#5aa9ad',[[-19,-17],[-6,-21],[13,-16],[21,-7],[17,1],[-24,0]],'#222a3c',2);
  rect(g,'#6fd1c5',-15,-12,20,2);rect(g,'#2b3247',22,-7,10,7);
  g.globalAlpha=.62+.16*Math.sin(t*8);poly(g,'#5bd3ee',[[26,-7],[19,-34],[44,-34],[32,-7]],'#adfbff',1);g.globalAlpha=1;
  txt(g,'TG',33,-23,8,'#c9ffff','center');line(g,'#51dce4',[[25,-19],[38,-19]]);
 }else if(kind==='cat'){
  poly(g,'#d6642f',[[-11,0],[-10,-19],[-13,-44],[-6,-52],[7,-52],[13,-45],[11,-24],[13,0],[4,0],[0,-18],[-2,0]],'#251820',2);
  poly(g,'#ef9a58',[[-8,-44],[-2,-47],[-3,-26],[-7,-21]],'#9d4c32');
  poly(g,'#5c4a52',[[-9,-51],[-11,-70],[-3,-66],[4,-66],[11,-72],[14,-58],[8,-49],[-4,-47]],'#201822',2);
  rect(g,'#ef4759',-5,-60,5,2);rect(g,'#fa5a68',3,-61,5,2);rect(g,'#dfae93',1,-54,6,2);
  poly(g,'#ac5264',[[11,-47],[16,-39],[22,-40],[24,-35],[17,-31],[10,-39]],'#261924');
  rect(g,'#c8dddf',15,-41,9,6);rect(g,'#80ffe0',19,-40,3,3);line(g,'#86432e',[[-2,-33],[5,-33],[8,-31]],2);
 }else if(kind==='slime'){
  poly(g,'#765750',[[-16,-2],[-19,-20],[-15,-44],[-9,-47],[9,-47],[16,-40],[19,-21],[17,0]],'#251923',2);
  poly(g,'#b0876b',[[-10,-45],[-11,-29],[-6,-19],[-11,-12],[13,-9],[10,-41]],'#604c45');
  ellipse(g,'#8fc98a',0,-50,12,12,'#2e583f',2);rect(g,'#467c66',-7,-54,14,4);rect(g,'#b0f5b2',-4,-54,2,2);rect(g,'#b0f5b2',4,-55,2,2);
  const u=6+5*Math.sin(t*2.5);line(g,'#3e5f46',[[-12,-34],[-u,-28],[-u*.35,-28]],6);line(g,'#6bad73',[[12,-37],[u,-30],[u*.35,-29]],6);
 }else if(kind==='expert'){
  const h=12+10*Math.sin(clamp(t,0,1)*Math.PI/2);g.translate(0,-h);
  poly(g,'#9b735b',[[-15,14],[-19,-11],[-25,-31],[-10,-35],[11,-34],[27,-28],[20,-10],[19,13],[6,13],[10,-8],[-3,-8],[-3,14]],'#2a2028',2);
  poly(g,'#d8b58f',[[-31,-51],[-20,-64],[-10,-65],[8,-64],[19,-60],[32,-52],[35,-35],[25,-25],[22,-7],[-24,-7],[-25,-27],[-35,-34]],'#37252c',2);
  poly(g,'#b58a74',[[-24,-61],[-8,-50],[14,-28],[20,-29],[12,-46],[-7,-64]],'#744e50',1);
  poly(g,'#b58a74',[[18,-59],[26,-55],[8,-37],[-4,-27],[-9,-30],[3,-48]],'#744e50');
  rect(g,'#765344',-22,-28,44,6);rect(g,'#e5b37b',-6,-28,10,6);rect(g,'#745158',1,-51,15,10);
  poly(g,'#ee518d',[[8,-51],[14,-47],[9,-42],[5,-47]],'#7c2d54');rect(g,'#ffd5c7',8,-49,3,2);
  poly(g,'#d57f9c',[[-10,-59],[-13,-74],[-10,-85],[-3,-90],[7,-90],[12,-83],[13,-71],[17,-75],[17,-68],[11,-62],[8,-54],[-6,-53]],'#693147',2);
  poly(g,'#eb99b1',[[-12,-76],[-20,-78],[-17,-70],[-9,-66],[-14,-70]],'#693147');
  rect(g,'#a33a64',-5,-79,15,2);rect(g,'#bbe9ff',-7,-76,5,2);rect(g,'#bbe9ff',4,-76,5,2);
  poly(g,'#6e423d',[[-4,-63],[0,-62],[3,-63],[7,-62],[4,-56],[1,-53],[-1,-56]],'#412734');
  poly(g,'#d580a0',[[-33,-37],[-31,-25],[-21,-20],[-13,-21],[-14,-26],[-25,-27],[-29,-37]],'#6d3850');
  poly(g,'#d481a1',[[33,-37],[32,-26],[20,-20],[11,-23],[14,-26],[24,-28],[29,-38]],'#6d3850');
  rect(g,'#efc1ba',-2,-66,5,2);
 }else{
  poly(g,'#8767b4',[[-8,0],[-10,-24],[-8,-36],[8,-37],[12,-25],[9,0]],'#1a1830');ellipse(g,'#dbc8e3',0,-39,8,9);
 }
 g.restore();
}
function vessel(g,x,y,size=180,frame=1,landing=false){
 g.save();g.imageSmoothingEnabled=true;
 if(landing&&ready(shipLanding))g.drawImage(shipLanding,x-size/2,y-size/2,size,size);
 else if(ready(ship))g.drawImage(ship,frame*192,0,192,192,x-size/2,y-size/2,size,size);
 else poly(g,'#896da6',[[x-size*.43,y+9],[x-size*.13,y-size*.21],[x,y-size*.26],[x+size*.13,y-size*.21],[x+size*.43,y+9],[x+size*.29,y+size*.12],[x-size*.29,y+size*.12]],'#482b67',3);
 g.restore();
}
function pureStars(g,x,y,w,h,t,speed=0){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();rect(g,'#080e2b',x,y,w,h);for(let k=0;k<58;k++){
  const a=x+rand(k+18)*w,b=y+((rand(k+190)*h+t*speed*(.4+rand(k))))%h;rect(g,k%9?'#656da4':'#d7e7ff',a,b,k%11?1:2,k%6?1:2+speed*.11);
 }g.restore();
}
function dock(g,t,returning=false,hideShip=false){
 textureBase(g);back(g,'hangar',0,37,360,284,75,2,775,430);
 // The runway is a near, deep platform: it fills both edges and continues off screen.
 poly(g,'#332d42',[[126,260],[282,257],[482,397],[481,425],[-123,425],[-120,378]],'#62435e',2);
 poly(g,'#4a405d',[[134,257],[279,257],[471,393],[-110,393]],'#a4858c',2);
 poly(g,'#272838',[[149,260],[270,260],[368,367],[-2,367]],'#b89d91',1.4);
 line(g,'#222333',[[132,259],[-75,393]],5);line(g,'#66496d',[[279,259],[469,390]],5);
 line(g,'#ffc56a',[[183,288],[185,299],[190,317]],2);
 for(let j=0;j<8;j++){const v=j/7;const dx=105+v*v*170, yy=272+v*v*113;rect(g,'#172033',180-dx,yy,18,7);rect(g,'#94edf0',180-dx+4,yy+2,10,2);rect(g,'#172033',177+dx,yy,17,7);rect(g,'#94edf0',181+dx,yy+2,10,2);}
 if(hideShip)return;
 ellipse(g,'#140f22a0',219,325,132,21);
 if(!returning){if(!paintBoardShip(g,-1))vessel(g,221,257,270,0);}
 else vessel(g,223,267+12*(1-ease(t*.63)),250,2);
}
function cockpit(g,t,returning=false){
 rearCockpit(g,t,returning,(who,x,y,h)=>{
  const evy=who==='evy',im=evy?seatedEvy:seatedIgnazio;
  if(ready(im)){
   g.save();g.imageSmoothingEnabled=false;
   g.shadowColor=evy?'#d887ac88':'#81cad199';g.shadowBlur=5;
   if(evy){
    const oblique=sheets.evy[0];
    if(ready(oblique)){
     // The original rear-oblique head and torso carry the viewing angle.
     // The cels meet behind the waist and the nearest armrest.
     g.save();g.beginPath();g.rect(x-53,y-54,109,55);g.clip();
     g.drawImage(im,386,132,123,122,x-53,y-118,109,108);
     g.restore();
     g.save();g.beginPath();g.rect(x-39,y-105,75,60);g.clip();
     g.drawImage(oblique,228,28,193,188,x-43,y-103,79,77);
     g.restore();
    }else g.drawImage(im,386,132,123,122,x-53,y-118,109,108);
   }else{
    g.translate(x,y+14);g.scale(-1,1);
    g.drawImage(im,768,320,256,320,-49,-113,99,111);
   }
   g.restore();
  }else canonical(g,who,x,y-42,evy?1:-1,0,false,h,0,evy?1:7,9,h*.76);
 });
}
const returnLines=[
 ['Evy','Ma da dove cazzo vieni? Non ho mai visto l’Esperto con uno sguardo così avido.'],
 ['Ignazio','Io non ero quello nell’ologramma, te lo assicuro. Il casino l’ha fatto qualcun altro.']
];
function shop(g,t,p,companion,lineNo,exit=false,event={}){
 textureBase(g,'#22131e');back(g,'shop',0,49,360,293,25,0,827,440);
 // Furniture and actor share coordinates: the shopkeeper stands behind the bench.
 rect(g,'#3e221e',163,180,40,38);rect(g,'#382526',165,177,37,26);rect(g,'#5a3033',169,177,25,23);
 const pose=expertPoseAt(event.riseAge,event.sitAge);
 if(!paintExpertMotion(g,pose,239))npc(g,pose.x,239,t,'expert',pose.standing?.86:.69);
 poly(g,'#5e3230',[[109,226],[249,226],[259,243],[100,243]],'#d39b69',1);
 rect(g,'#3a2021',100,243,159,28);rect(g,'#9a6049',103,247,151,3);rect(g,'#a97658',110,257,136,1);
 rect(g,'#615587',214,224,17,9);rect(g,'#b98c9e',216,226,13,2);rect(g,'#2e283a',155,222,9,9);rect(g,'#afd6da',158,220,2,6);
 for(let q=0;q<5;q++){rect(g,'#7e6357',153+q*7,235,2,1);}
 if(lineNo>=7&&lineNo<=9&&event.holoAge!==null)paintExpertHologram(g,{elapsed:event.holoAge,warm:lineNo===9,clock:t});
 if(event.marker)paintDemo6FloorRing(g,event.marker);
 const heroes=[
  {id:'evy',...companion},
  {id:'ignazio',...p}
 ].sort((a,b)=>a.y-b.y);
 for(const a of heroes)canonical(g,a.id,a.x,a.y,a.face,t+(a.id==='evy'?.28:0),a.moving,rig[a.id].height*49,a.dy??0,a.dir??null);
 heading(g,'LA BOTTEGA DELL’ESPERTO',exit?'L’uscita dà sulla via di Lùdubo':'Intarsi, orologi e pietre di altri mondi');
}
const fallbackPortal=[[247,112],[205,122],[205,260],[247,275]];
function portalRoom(g,t,p,stage,lineNo,homeEvy,localDoor){
 textureBase(g,'#151125');
 if(ready(lair)){g.imageSmoothingEnabled=true;g.drawImage(lair,0,100,450,420,0,30,360,336);}
 else back(g,'hall',0,30,360,336);
 paintLairAirlock(g,localDoor);
 const seatX=homeEvy.x,seatY=homeEvy.y;
 if(stage==='music'||stage==='pull'){
  for(let j=0;j<5;j++){
   const v=(t*.45+j*.214)%1,y=202-v*58+Math.sin(v*7+notes[(Math.floor(t*3)+j)%notes.length])*12,x=seatX+18+v*77;
   g.globalAlpha=.7*(1-v);txt(g,j%2?'♫':'♪',x,y,11,'#daaeff');g.globalAlpha=1;
  }
 }
 if(stage!=='pull'){
  g.save();
  if(homeEvy.x<25){g.beginPath();g.rect(4,0,356,H);g.clip();}
  if(homeEvy.mode==='walk')canonical(g,'evy',seatX,seatY,1,t,homeEvy.moving,rig.evy.height*LAIR_SCALE,0,homeEvy.dir,7);
  else paintLairSeat(g,homeEvy,rig.evy.height*LAIR_SCALE,t,()=>canonical(g,'evy',seatX,seatY,1,t,false,rig.evy.height*LAIR_SCALE,0,3),stage==='music');
  g.restore();
 }
 let knobX=242,knobY=stage==='music'||stage==='pull'?mix(288,199,ease(t*.68)):288;
 if(stage==='knob')paintDemo6FloorRing(g,{x:POMELLO.x,y:POMELLO.y+2,rx:17,ry:6,t,active:canCollectPomello(p)});
 if(['lair-entry','room','knob','music','pull'].includes(stage)){
  if(ready(knob))g.drawImage(knob,knobX-8,knobY-8,18,20);
  else ellipse(g,'#ebc180',knobX,knobY,5,5,'#fff1b7');
 }
 const {cut,open:rawOpen,reveal,cross}=portalBeat(stage,t),charge=reveal;
 const open=stage==='pull'?finaleOpen(rawOpen,t):rawOpen;
 if(charge){
  const polyPts=fallbackPortal;
  g.save();g.globalAlpha=charge;
  if(open<=.14)poly(g,'#312a38',polyPts);
  else{
   poly(g,'#9b98a4',polyPts);g.beginPath();polyPts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.clip();
   rect(g,'#77737f',205,118,45,144);rect(g,'#b1afb8',205,119,45,30);rect(g,'#534e59',205,226,45,52);
   rect(g,'#383740',217,171,15,57);rect(g,'#c9c6cd',219,172,11,45);
   rect(g,'#6c686e',227,216,22,9);
  }
  g.restore();
  if(open>.12)poly(g,'#312a38',[[247,112],[247+open*39,124],[247+open*39,264],[247,275]]);
 }
 if(cut>0&&(stage!=='pull'||t<CLOSE_START)){
  paintMirrorSeam(g,fallbackPortal,cut,360,open);
 }
 g.save();
 if(p.x<25){g.beginPath();g.rect(4,0,356,H);g.clip();}
 if(stage==='pull'){
  const f=ease((t-.11)/1.54);
  for(const [id,x,y,h,c] of [['evy',homeEvy.x,homeEvy.y,rig.evy.height*LAIR_SCALE,1],['ignazio',p.x,p.y,rig.ignazio.height*LAIR_SCALE,0]]){
   const xx=mix(x,233,f),yy=mix(y,c?242:213,f)-Math.sin(f*Math.PI)*22;
   if(cross>=1)continue;
   if(!paintFallbackPull(g,xx,yy,h,c,t,cross))canonical(g,id,xx,yy,-1,t,false,h);
  }
 }else canonical(g,'ignazio',p.x,p.y,p.face??1,t,(stage==='knob'||stage==='lair-entry')&&p.moving,rig.ignazio.height*LAIR_SCALE,p.dy??0,p.dir??2,7);
 g.restore();
 paintLairAirlock(g,localDoor,true);
 heading(g,'TANA DI EVY','Il Pomello e la porta');
}
const launchAperture=[[215,135],[241,107],[312,107],[334,135],[334,218],[218,218]];
const launchRim=[[203,129],[235,97],[316,97],[345,129],[345,232],[207,232]];
const launchCels=[.24,.39,.56,.73,.88,1.04,1.19,1.34,1.49];
export const LAUNCH_END=3.10;
export function launchPose(t){
 const flip=clamp((t-.27)/1.22,0,1),lift=ease((t-.025)/.50);
 const f=clamp((t-1.62)/1.30,0,1),q=f*f*(2-f);
 return {yaw:flip*Math.PI,frame:launchCels.findLastIndex(u=>t>=u),
  x:mix(221+8*lift-8*Math.sin(flip*Math.PI),275,q),
  y:mix(257-27*lift-7*Math.sin(flip*Math.PI),163,q),
  size:mix(270,36,q),q,lift,through:f>=.82,done:f>=1};
}
export const HOME_LANDING_END=4.78;
export function homeLandingPose(t){
 const inbound=ease(t/1.94), turn=clamp((t-1.94)/1.20,0,1), land=ease((t-3.18)/1.00);
 const x=t<1.94?mix(311,221,inbound):221-7*Math.sin(turn*Math.PI);
 const y=t<1.94?mix(145,223,inbound):mix(223-5*Math.sin(turn*Math.PI),256,land);
 return {x,y,size:mix(29,254,inbound),yaw:Math.PI*turn,frame:Math.min(8,Math.floor(turn*9)),
  land,through:t<.92,touchdown:t>=4.18,parked:t>=4.18};
}
function returnLanding(g,t,externalDialogue=false){
 dock(g,t,true,true);
 poly(g,'#24263c',launchRim,'#9d7196',2);
 g.save();poly(g,null,launchAperture);g.clip();pureStars(g,212,105,124,117,t,0);g.restore();
 line(g,'#92dbea',[[216,134],[241,109],[313,109],[333,133]],2.5);
 line(g,'#633f6a',[[215,220],[334,220]],4);
 for(const x of [225,241,309,326])rect(g,'#edc688',x,221,5,2);
 const p=homeLandingPose(t),{x,y,size,land,frame}=p;
 if(t>.78){
  const q=ease((t-.78)/1.1);g.save();g.globalAlpha=q;
  ellipse(g,'#17152b84',mix(276,x+4,q),mix(232,322,q),mix(9,115,q),mix(2,19,q));
  if(t>1.18&&t<4.22){
   const wind=ease((t-1.18)/.55)*(1-ease((t-3.92)/.3));
   for(let i=0;i<14;i++){
    const d=(t*1.52+i*.211)%1,k=i%2?-1:1,off=k*(18+99*d);
    g.globalAlpha=q*wind*(1-d)*.61;
    line(g,i%3?'#bdc9df':'#8ce9f7',[[x+off*.60,310+d*12],[x+off,315+d*17]],.7+(1-d)*1.25);
   }
  }
  g.restore();
 }
 g.save();
 if(p.through){
  // Keep the wings behind the jamb as the nose crosses the sill.
  g.beginPath();[[218,218],[218,135],[241,107],[312,107],[334,135],[334,218],[360,279],[360,420],[217,420]]
   .forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.clip();
 }
 if(frame>=5&&land<.99){
  const power=(1-land)*.66,d=size*(.17+.034*Math.sin(t*75));
  for(const off of [-1,1]){
   const jx=x+size*(-.10+off*.13),jy=y+size*(.15+off*.035);
   const plume=g.createLinearGradient(jx,jy,jx-d*.64,jy+d*.78);
   plume.addColorStop(0,'#e5ffff');plume.addColorStop(.28,'#79dff2d1');plume.addColorStop(1,'#398cf500');
   g.save();g.globalAlpha=power;poly(g,plume,[[jx-4*size/140,jy-4],[jx+6*size/140,jy+2],[jx-d*.67,jy+d*.78]]);g.restore();
  }
 }
 if(ready(turnSheet)){
  const c=turnSheet.naturalWidth/3,h=turnSheet.naturalHeight/3;
  g.imageSmoothingEnabled=false;
  g.drawImage(turnSheet,(frame%3)*c,Math.floor(frame/3)*h,c,h,x-size*.5,y-size*.5,size,size);
 }else vessel(g,x,y,size,frame===4?1:frame>=5?2:0);
 g.restore();
 if(p.touchdown){heading(g,'SPACE HARBOR','Rientro alla stazione');if(!externalDialogue)caption(g,'Evy','Siamo a casa.','');}
}
function launch(g,t){
 dock(g,t,false,true);
 poly(g,'#24263c',launchRim,'#9d7196',2);
 g.save();poly(g,null,launchAperture);g.clip();pureStars(g,212,105,124,117,t,0);g.restore();
 line(g,'#92dbea',[[216,134],[241,109],[313,109],[333,133]],2.5);
 line(g,'#633f6a',[[215,220],[334,220]],4);
 for(const x of [225,241,309,326])rect(g,'#edc688',x,221,5,2);
 const p=launchPose(t),{x,y,size,q,lift,frame}=p;
 if(p.done)return;
 ellipse(g,'#17152b72',mix(x+5,274,q),mix(326,215,q),mix(129-16*lift,7,q),mix(20-6*lift,2,q));
 if(t>.06&&q<.74){
  // Floor stays fixed as the airframe lifts. Dust runs out along the dock.
  for(let i=0;i<17;i++){
   const d=((t*1.7+i*.193)%1),rtl=i%2?-1:1,off=rtl*(22+88*d);
   g.globalAlpha=(1-d)*(.68-lift*.16)*(1-q);
   line(g,i%3?'#bdc9df':'#8ce9f7',[[x+off*.60,318+d*7],[x+off,321+d*16]],.65+1.6*(1-d));
  }
  g.globalAlpha=1;
 }
 g.save();
 if(p.through){poly(g,null,launchAperture);g.clip();}
 if(frame>=5){
  const n=frame>=7?1:.55,d=size*(.35+.048*Math.sin(t*82));
  for(const off of [-1,1]){
   const jx=x+size*(-.10+off*.13),jy=y+size*(.15+off*.035);
   const plume=g.createLinearGradient(jx,jy,jx-d*.64,jy+d*.78);
   plume.addColorStop(0,'#e5ffff');plume.addColorStop(.28,'#79dff2d1');plume.addColorStop(1,'#398cf500');
   g.save();g.globalAlpha=n;poly(g,plume,[[jx-4*size/140,jy-4],[jx+6*size/140,jy+2],[jx-d*.67,jy+d*.78]]);g.restore();
  }
 }
 if(frame<0||!ready(turnSheet)){
  // Legitimate source views are also available while the new atlas loads.
  if(frame<1)paintBoardShip(g,-1,x,y,size)||vessel(g,x,y,size,0);
  else vessel(g,x,y,size,frame===4?1:2);
 }else{
  const c=turnSheet.naturalWidth/3,h=turnSheet.naturalHeight/3;
  g.imageSmoothingEnabled=false;
  g.drawImage(turnSheet,(frame%3)*c,Math.floor(frame/3)*h,c,h,x-size*.5,y-size*.5,size,size);
 }
 g.restore();
}
export function createNightGround(kind,{onFinish=()=>{},onEvent=()=>{},onDialogue=()=>{},reduced=false,externalDialogue=false,roomLead=0,nativeLair=null}={}){
 if(!['outbound','ludubo','home','portal'].includes(kind))throw new Error('Unknown TwinVerse ground scene: '+kind);
 const hall=(kind==='outbound'||kind==='home')?createStationHall(kind==='home',{reduced,onDialogue}):null;
 let stage=kind==='outbound'||kind==='home'?kind==='outbound'?'hall-entry':'landing':kind==='ludubo'?'landing-city':'lair-entry', age=0,t=0,finished=false,progress=0,face=-1,moving=false,lineNo=0,readyDelay=0,backward=false,event=false,knobGot=false;
 const p={x:kind==='ludubo'?places.port.x:kind==='portal'?-44:101,y:kind==='ludubo'?places.port.y:kind==='portal'?253:296,moving:false};
 const cityFace={x:0,y:-1},cityEvy={...(kind==='ludubo'?safeCompanionPoint(p):{x:p.x+18,y:p.y+10}),dx:0,dy:-1,moving:false};
 const trail=[];
 const barks=kind==='ludubo'?createStreetBarks():null;let streetTalk=null;
 const makeStreet=()=>createLuduboStreetAction({allowed,onPlayerHit:points=>onEvent('street-player-hit',{points}),onEvent});
 let street=kind==='ludubo'?makeStreet():null;
 const shopEvy={x:83,y:311,face:1,moving:false,dy:0};
 let shopRiseAt=null,shopSitAt=null,shopHoloAt=null,shopExitFrom=null,shopFace=1;
 function guideShopEvy(dt,targetX,targetY){
  const u=targetX-shopEvy.x,v=targetY-shopEvy.y,d=Math.hypot(u,v),n=d>1.3?Math.min(d,77*dt):0;
  shopEvy.moving=n>.016;
  if(n>0){shopEvy.x+=u*n/d;shopEvy.y+=v*n/d;shopEvy.dy=v/d;if(Math.abs(u)>.4)shopEvy.face=u<0?-1:1;}
 }
 function shopEnter(){
  p.x=53;p.y=323;p.face=1;p.dy=0;p.dir=2;p.moving=false;
  shopFace=1;shopEvy.x=83;shopEvy.y=311;shopEvy.face=1;shopEvy.moving=false;shopEvy.dy=0;
  shopRiseAt=shopSitAt=shopHoloAt=shopExitFrom=null;
  set('approach');
 }
 let dockEvyX=80,dockEvyMoving=false,boardFrom=null,hatchCues=new Set();
 const set=s=>{stage=s;age=0;lineNo=0;readyDelay=.15;};
 const done=(payload)=>{if(finished)return;finished=true;onFinish(payload);};
 const signal=name=>{if(!event){event=true;onEvent(name);}};
 function tick(dt,input={}){
  if(finished||kind==='portal'&&nativeLair?.pending)return;dt=clamp(Number.isFinite(dt)?dt:0,0,.1);t+=dt;age+=dt;readyDelay=Math.max(0,readyDelay-dt);
  const dx=clamp(Number(input.x)||0,-1,1),dy=-clamp(Number(input.y)||0,-1,1);
  const act=!!input.aPressed&&!readyDelay;
  p.moving=moving=Math.abs(dx)+Math.abs(dy)>.15;
  if(Math.abs(dx)>.18)face=dx<0?-1:1;
  if(kind==='outbound'||kind==='home'){
   if(stage==='landing'){if(age>=4.18)signal('hatch-lock');if(age>HOME_LANDING_END)set('hall-entry');return;}
   if(stage.startsWith('hall')){
    hall.tick(dt,{x:dx,y:-dy,aPressed:act});
    stage=hall.state.stage;
    if(hall.state.finished){if(kind==='home')done({roomLead:hall.state.roomLead});else{p.x=65;set('hangar-entry');}}
    return;
   }
   if(stage==='hangar-entry'){if(age>1.41)set('hangar');return;}
   if(stage==='hangar'){
    const x0=p.x;p.x=clamp(p.x+dx*dt*103,48,183);p.moving=Math.abs(p.x-x0)>.02;
    const dest=p.x>89?91:80, ex0=dockEvyX;
    dockEvyX+=clamp(dest-dockEvyX,-48*dt,48*dt);
    dockEvyMoving=Math.abs(dockEvyX-ex0)>.05;
    if(act&&canBoard(p.x)){
     boardFrom={evy:dockEvyX,ignazio:p.x-42};
     hatchCues=new Set();
     set('board');
    }
   }else if(stage==='board'){
    for(const [key,at] of [['hatch-unlatch',.19],['hatch-open',.83],['hatch-lock',BOARD.closeEnd]]){
     if(age>=at&&!hatchCues.has(key)){hatchCues.add(key);onEvent(key);}
    }
    if(age>BOARD.end)set('cockpit');
   }
   else if(stage==='cockpit'){if(age>.33)signal('ignition');if(age>2.35)set('launch');}
   else if(stage==='launch'&&age>LAUNCH_END)done();
   return;
  }
  if(kind==='ludubo'){
   if(stage!=='town')streetTalk=barks.tick(t,p.x,p.y,[],false);
   if(stage==='landing-city'){if(age>3.05)set('town');return;}
   if(stage==='town'){
    const speed=street.move?48:86,f=1/Math.max(1,Math.hypot(dx,dy)), nx=p.x+dx*f*speed*dt,ny=p.y+dy*f*speed*dt;
     const px=p.x,py=p.y;
    const n=Math.max(1,Math.ceil(Math.hypot(nx-p.x,ny-p.y)/3));const sx=(nx-p.x)/n,sy=(ny-p.y)/n;for(let i=0;i<n;i++){if(allowed(p.x+sx,p.y))p.x+=sx;if(allowed(p.x,p.y+sy))p.y+=sy;}
     const vx=p.x-px,vy=p.y-py;
     p.moving=Math.hypot(vx,vy)>.02;
     if(p.moving){
      const norm=Math.hypot(vx,vy);cityFace.x=vx/norm;cityFace.y=vy/norm;
      const tail=trail.at(-1);if(!tail||Math.hypot(p.x-tail.x,p.y-tail.y)>=7)trail.push({x:p.x,y:p.y});
     }
     cityEvy.moving=false;
     let followStep=110*dt;
     while(trail.length>=4&&followStep>0){
      const target=trail[0],u=target.x-cityEvy.x,v=target.y-cityEvy.y,d=Math.hypot(u,v);
      if(d<.1){trail.shift();continue;}
      const used=Math.min(followStep,d,3),sx=u*used/d,sy=v*used/d,ox=cityEvy.x,oy=cityEvy.y;
      if(allowed(ox+sx,oy+sy)){cityEvy.x+=sx;cityEvy.y+=sy;}else{if(allowed(ox+sx,oy))cityEvy.x+=sx;if(allowed(cityEvy.x,oy+sy))cityEvy.y+=sy;}
      const adv=Math.hypot(cityEvy.x-ox,cityEvy.y-oy);if(adv<.02){if(Math.hypot(p.x-ox,p.y-oy)>220){Object.assign(cityEvy,safeCompanionPoint(p));trail.length=0;}break;}cityEvy.dx=(cityEvy.x-ox)/adv;cityEvy.dy=(cityEvy.y-oy)/adv;cityEvy.moving=true;
      followStep-=adv;if(Math.hypot(target.x-cityEvy.x,target.y-cityEvy.y)<.2)trail.shift();
     }
    const q=backward?places.port:places.shop, near=Math.hypot(p.x-q.x,p.y-q.y)<(backward?24:32);
    const story=backward&&lineNo<2;
    const strike=story||near&&act?null:input.a&&input.b&&(input.aPressed||input.bPressed)?'trip':input.bPressed?'kick':act?'punch':null;
    street.tick(dt,{t,player:p,companion:cityEvy,heading:cityFace,passers:cityPassersAt(t,p),attack:strike});
    streetTalk=barks.tick(t,p.x,p.y,street.passers.filter(q=>!q.reacted),!near&&!story&&!street.move);
    if(act&&near)streetTalk=null;
    if(story&&act){lineNo++;readyDelay=.21;}
    else if(act&&near){if(backward)set('departure');else shopEnter();}
   }else if(stage==='approach'){
    const f=1/Math.max(1,Math.hypot(dx,dy)),x=p.x,y=p.y;
    p.x=clamp(p.x+dx*f*105*dt,46,203);
    p.y=clamp(p.y+dy*f*48*dt,290,329);
    p.moving=Math.hypot(p.x-x,p.y-y)>.025;
    p.face=shopFace=Math.abs(p.x-x)>.03?(p.x<x?-1:1):shopFace;
    if(p.moving){p.dy=Math.abs(p.y-y)>.015?dy:0;p.dir=((Math.round(Math.atan2(p.x-x,y-p.y)*4/Math.PI)%8)+8)%8;}
    // Evy knows where to stop and takes her own steps; if Ignazio lingers at
    // the entrance she waits instead of copying his input or moving the floor.
    const dest=p.x<105?clamp(p.x+40,88,121):169;
    guideShopEvy(dt,dest,304);
    if(act&&inCounterRing(p.x,p.y)){p.moving=false;p.dir=0;shopEvy.moving=false;set('deal');}
   }else if(stage==='deal'){
    p.moving=false;
    guideShopEvy(dt,170,302);
    if(act){
     lineNo++;readyDelay=.18;
     if(lineNo===4){shopRiseAt=t;readyDelay=EXPERT_RISE_SECONDS;}
     if(lineNo===7){shopHoloAt=t;readyDelay=1.45;}
     if(lineNo===10){shopSitAt=t;readyDelay=EXPERT_SIT_SECONDS;}
     if(lineNo===8&&shopHoloAt!==null)readyDelay=Math.max(.18,3.8-(t-shopHoloAt));
     if(lineNo>=lines.length){
      shopExitFrom={ix:p.x,iy:p.y,ex:shopEvy.x,ey:shopEvy.y};
      set('exit');
     }
    }
   }else if(stage==='exit'){
    const ei=ease(age/1.26),ii=ease((age-.24)/1.44);
    const x=p.x,ex=shopEvy.x;
    p.x=mix(shopExitFrom.ix,36,ii);p.y=mix(shopExitFrom.iy,326,ii);p.face=-1;p.dy=0;p.dir=6;p.moving=Math.abs(x-p.x)>.015;
    shopEvy.x=mix(shopExitFrom.ex,28,ei);shopEvy.y=mix(shopExitFrom.ey,314,ei);shopEvy.face=-1;shopEvy.dy=0;shopEvy.moving=Math.abs(ex-shopEvy.x)>.015;
    if(age>1.7){p.x=places.shop.x;p.y=places.shop.y;Object.assign(cityEvy,safeCompanionPoint(p,-16,9));trail.length=0;backward=true;set('town');}
   }else if(stage==='departure'){
    if(age>.31)signal('ignition');if(age>3.20)done();
   }
   return;
  }
  if(stage==='lair-entry'){
   Object.assign(p,ignazioLairEntry(age,roomLead));
   if(age>=LAIR_ENTRY_SECONDS&&age+roomLead>=EVY_BED_SECONDS){p.moving=false;set('room');}
  }else if(stage==='room'){
   if(act){lineNo++;readyDelay=.18;if(lineNo>=homeLines.length)set('knob');}
  }else if(stage==='knob'){
   p.x=clamp(p.x+dx*88*dt,59,300);p.y=clamp(p.y+dy*51*dt,252,316);
   if(p.moving){p.dir=(Math.round(Math.atan2(dx,-dy)/(Math.PI/4))+8)%8;p.face=dx<0?-1:1;p.dy=dy;}
   if(act&&canCollectPomello(p)){knobGot=true;set('after-knob');}
  }else if(stage==='after-knob'){
   if(act){lineNo++;readyDelay=.18;if(lineNo>=afterKnob.length)set('music');}
  }else if(stage==='music'){
   const noteTimes=[.18,.51,.88,1.21,1.63,2.25,2.53,3.11,3.46,3.95];
   if(noteTimes[lineNo]!==undefined&&age>=noteTimes[lineNo]){onEvent('fonembalo-note-'+lineNo);lineNo++;}
   if(age>=MUSIC_END)set('pull');
  }else if(stage==='pull'){
   if(age>=ENDING_END)done();
  }
 }
 function lairDialogue(){
  if(kind!=='portal')return null;
  let cue=stage==='room'?homeLines[lineNo]:stage==='after-knob'?afterKnob[lineNo]:null;
  if(stage==='music')cue=['Evy',age<3.19?'… quasi. No, questa nota era un’altra.':'Il Pomello si muove. La porta è di nuovo qui.'];
  if(stage==='pull'&&age<CLOSE_START)cue=age<.82?['Ignazio','Funziona!']:['Evy','Funziona troppo!'];
  return cue?{speaker:cue[0],line:cue[1]}:null;
 }
 const shopDialogue=()=>kind!=='ludubo'?null:stage==='deal'&&lines[lineNo]?{speaker:lines[lineNo][0],line:lines[lineNo][1]}:stage==='town'&&backward&&lineNo<2?{speaker:returnLines[lineNo][0],line:returnLines[lineNo][1]}:stage==='departure'?{speaker:'Evy',line:'Chi se ne frega, cerchiamo di farti tornare a casa.'}:null;
 let wideLayer,doorSeam=null;
 function draw(g,width=W,height=H){
  if(kind==='portal'&&stage==='pull'&&age>=ENDING_START+.94){g.fillStyle='#000';g.fillRect(0,0,width,height);return;}
  if(kind==='portal'&&nativeLair&&['lair-entry','room','knob','after-knob','music','pull'].includes(stage)){
   const drawn=nativeLair.paint(g,width,height,{clock:t,p,evy:evyLairPose(stage==='lair-entry'?age+roomLead:EVY_BED_SECONDS),door:lairDoorOpening(t,roomLead),mode:stage,beatAge:age,knobGot,knobNear:canCollectPomello(p)});
   if(drawn&&stage==='pull')doorSeam=nativeLair.doorSeam;
   if(drawn||nativeLair.pending){
    g.save();g.scale(width/W,height/H);
    if(!drawn){textureBase(g);txt(g,'TANA DI EVY',180,206,14,'#dcceeb','center');}
    else if(!externalDialogue&&stage==='room')caption(g,...homeLines[lineNo]);
    else if(stage==='knob'&&!externalDialogue)caption(g,'Percorso','Raccogli il Pomello sul pavimento.','A   RACCOGLI');
    else if(!externalDialogue&&stage==='after-knob')caption(g,...afterKnob[lineNo]);
    else if(stage==='music'&&!externalDialogue)caption(g,'Evy',age<3.19?'… quasi. No, questa nota era un’altra.':'Il Pomello si muove. La porta è di nuovo qui.');
    g.restore();return;
   }
  }
  const framed=!(hall&&stage.startsWith('hall'))&&!(kind==='ludubo'&&['landing-city','town'].includes(stage));
  const shopMode=kind==='ludubo'&&stage!=='departure';
  const base=Math.min(width/W,height/H),over=(width-W*base)*.5;
  if(kind!=='portal'&&framed&&!shopMode&&over>W*base*.105&&typeof document!=='undefined'){
   // On very wide screens extend the near scenery rather than widening
   // faces, seats or the ship. The canonical centre is drawn unchanged.
   if(!wideLayer){const canvas=document.createElement('canvas');canvas.width=W*2;canvas.height=H*2;wideLayer=canvas.getContext('2d',{alpha:false});}
   wideLayer.setTransform(2,0,0,2,0,0);
   drawFrame(wideLayer,W,H);
   const img=wideLayer.canvas,ext=Math.max(16,Math.min(96,over/base*.52));
   g.save();g.imageSmoothingEnabled=true;
   const shade=(x,w,right)=>{
    g.save();g.translate(x+w,0);g.scale(-1,1);
    g.drawImage(img,right?img.width-ext:0,0,ext,img.height,0,0,w,height);g.restore();
   };
   shade(0,over+.5,false);shade(width-over-.5,over+.5,true);
   g.drawImage(img,0,0,img.width, img.height,over,0,width-2*over,height);
   g.restore();return;
  }
  drawFrame(g,width,height);
 }
 function drawFrame(g,width=W,height=H){
  if(hall&&stage.startsWith('hall')){
   g.save();
   hall.draw(g,width,height,(ctx,a,x,y,h,w)=>canonical(ctx,a.kind,x,y,1,a.walk,a.moving,h,0,a.face,1/.095,w),
    paintHallResident);
   g.restore();
   return;
  }
  if(kind==='ludubo'&&(stage==='landing-city'||stage==='town')){
   paintLudubo(g,width,height,{p,evy:cityEvy,t,heading:cityFace,landing:stage==='landing-city'?age:null,backward,line:lineNo,vessel,dialogues:returnLines,street:stage==='town'&&street.passers.length?street:null});return;
  }
  const scale=Math.min(width/W,height/H),side=(width-W*scale)*.5,top=(height-H*scale)*.5;
  g.save();rect(g,'#0a0b17',0,0,width,height);
  const isShop=kind==='ludubo'&&stage!=='departure';
  const marginKind=isShop?'expert':kind==='portal'?'lair':['hangar-entry','hangar','board'].includes(stage)?'hangar':stage==='departure'?'cockpit':null;
  if(marginKind)paintIndoorMargin(g,width,height,marginKind);
  if(side>.5&&isShop&&ready(art)){
   // Extend only the wood architecture at the sides; keep the authored
   // central staging and the intentional upper/lower narrative bands.
   const [ax,ay,aw,ah]=zones.shop,fy=top+49*scale,fh=293*scale;
   g.drawImage(art,ax,ay,25,ah,0,fy,side+1,fh);
   g.drawImage(art,ax+aw-32,ay,32,ah,width-side-1,fy,side+1,fh);
  }
  g.translate(isShop?side:0,top);g.scale(isShop?scale:width/W,scale);g.imageSmoothingEnabled=false;
  if(kind==='outbound'||kind==='home'){
   if(stage==='landing')returnLanding(g,age,externalDialogue);
   else if(stage==='hangar-entry'||stage==='hangar'||stage==='board'){
    dock(g,age,false,stage==='board');heading(g,'SPACE HARBOR','Piattaforma d’imbarco');
    if(stage==='hangar-entry'||stage==='hangar'){
     const visible=stage==='hangar-entry';
     const iz=visible?mix(-39,23,ease((age-.30)/.96)):p.x-42;
     const ev=visible?mix(-37,80,ease(age/1.03)):dockEvyX;
     const drawRig=(who,x,y,step,moves)=>canonical(g,who,x,y,visible?1:face,step,moves,rig[who].height*43,0,null,1/.095,rig[who].width*43);
     g.save();g.beginPath();g.rect(25,94,335,327);g.clip();
     drawRig('evy',ev,327,visible?age:t,visible?age<1.03:dockEvyMoving);
     drawRig('ignazio',iz,340,visible?Math.max(0,age-.30):t,visible?age>.30&&age<1.26:p.moving);
     g.restore();
     // Near wall / hatch casing visibly covers the crossing cels.
     poly(g,'#272139',[[0,101],[25,112],[25,357],[0,377]],'#745774',1.2);
     line(g,'#698fa6',[[23,119],[23,349]],2);
     if(!visible){
      paintDemo6FloorRing(g,{...DOCK_RING,t,active:canBoard(p.x)});
     }
    }
    else{
     ellipse(g,'#0d0e1fc0',214,328,124,20);
     if(!paintBoardShip(g,age))vessel(g,221,257,270,0);
     if(age<BOARD.closeEnd){
      // Pilot goes down first, in back; the passenger reaches the sill from
      // the apron. Redraw only the ship's own canopy above the characters.
      drawEmbarkActor(g,'evy',age,canonical,boardFrom?.evy);
      drawEmbarkActor(g,'ignazio',age,canonical,boardFrom?.ignazio);
      paintHatchOccluder(g,age);
     }
    }
   }else if(stage==='launch')launch(g,age);
   else cockpit(g,age);  
  }else if(kind==='ludubo'){
    if(stage==='departure'){cockpit(g,age,true);if(!externalDialogue)caption(g,'Evy','Chi se ne frega, cerchiamo di farti tornare a casa.','');}
   else {
    shop(g,t,p,shopEvy,stage==='deal'?lineNo:-1,stage==='exit',{riseAge:shopRiseAt===null?null:t-shopRiseAt,sitAge:shopSitAt===null?null:t-shopSitAt,holoAge:shopHoloAt===null?null:t-shopHoloAt,marker:stage==='approach'?{...COUNTER_FLOOR_RING,t,active:inCounterRing(p.x,p.y)}:null});
    if(stage==='approach'&&!externalDialogue){
     const near=inCounterRing(p.x,p.y);
     caption(g,'Percorso','Raggiungi Evy al banco.',near?'A   PARLA':'');
    }
    else if(stage==='deal'&&!externalDialogue){caption(g,...lines[lineNo]);}
   }
  }else{
   if(stage==='pull'){
    const m=g.getTransform();
    doorSeam=fallbackPortal.map(([x,y])=>[(m.a*x+m.c*y+m.e)/g.canvas.width,(m.b*x+m.d*y+m.f)/g.canvas.height]);
   }
   portalRoom(g,stage==='room'?t:age,p,stage,lineNo,evyLairPose(stage==='lair-entry'?age+roomLead:EVY_BED_SECONDS),lairDoorOpening(t,roomLead));
   if(!externalDialogue&&stage==='room')caption(g,...homeLines[lineNo]);
   else if(stage==='knob'&&!externalDialogue)caption(g,'Percorso','Raccogli il Pomello sul pavimento.','A   RACCOGLI');
   else if(!externalDialogue&&stage==='after-knob')caption(g,...afterKnob[lineNo]);
   else if(!externalDialogue&&stage==='music')caption(g,'Evy',age<3.19?'… quasi. No, questa nota era un’altra.':'Il Pomello si muove. La porta è di nuovo qui.');
   else if(stage==='pull'){
    if(!externalDialogue&&age<ENDING_START)caption(g,age<.82?'Ignazio':'Evy',age<1.9?'Funziona!':'Funziona troppo!','');
   }
  }
  g.restore();
 }
 return {tick,draw,get state(){return {kind,stage,name:kind==='outbound'?'Spazioporto':kind==='ludubo'?'Lùdubo':kind==='home'?'Ritorno allo Spazioporto':'Il Pomello',age,t,streetTalk:stage==='town'?streetTalk:null,shop:kind==='ludubo'&&['approach','deal','exit'].includes(stage)?{player:{x:p.x,y:p.y,moving:p.moving,dir:p.dir},evy:{...shopEvy},canTalk:inCounterRing(p.x,p.y),canAdvance:readyDelay<=0,riseAge:shopRiseAt===null?null:t-shopRiseAt,sitAge:shopSitAt===null?null:t-shopSitAt,holoAge:shopHoloAt===null?null:t-shopHoloAt}:null,x:stage.startsWith('hall')?hall.state.p.x:p.x,y:stage.startsWith('hall')?hall.state.p.z:p.y,progress,line:lineNo,backward,knobGot,knobGuide:stage==='knob'?{dx:POMELLO.x-p.x,dy:POMELLO.y-p.y,near:canCollectPomello(p)}:null,finished,room:kind==='portal'?{lead:roomLead,evy:evyLairPose(stage==='lair-entry'?age+roomLead:EVY_BED_SECONDS),ignazio:{...p},originalRoom:Boolean(nativeLair&&!nativeLair.pending),doorSeam,portalClose:stage==='pull'?1-finaleOpen(1,age):0,doorOpen:lairDoorOpening(t,roomLead),mirrorOpen:portalBeat(stage,age).open>.15,portal:portalBeat(stage,age)}:null,city:kind==='ludubo'&&stage==='town'?{evy:{...cityEvy},camera:luduboCamera(p,390,500),near:Math.hypot(p.x-(backward?places.port:places.shop).x,p.y-(backward?places.port:places.shop).y)<(backward?24:32),move:street.move,passers:street.passers,fx:street.fx}:null,canBoard:stage==='hangar'&&canBoard(p.x),landing:stage==='landing'?homeLandingPose(age):null,launch:stage==='launch'?launchPose(age):null,
 dialogue:lairDialogue()??shopDialogue()??(kind==='outbound'&&stage==='hangar'&&age<4.2?{speaker:'Evy',line:'Alla nave. Dobbiamo raggiungere l’Esperto.'}:kind==='outbound'&&stage==='cockpit'&&age>.55?{speaker:'Evy',line:'Partenza confermata.'}:null),
 boarding:stage==='board'?{hatch:boardTiming(age),actors:boardingActors(age)}:null,hall:hall&&stage.startsWith('hall')?hall.state:null};}};
}
