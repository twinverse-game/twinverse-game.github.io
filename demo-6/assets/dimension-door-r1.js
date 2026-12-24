import {mirrorProfile,paintMirrorTexture} from './dimensional-mirror-seam.mjs';
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>v*v*(3-2*v);
const cutW=1.48,cutH=2.64,centerY=1.38;
const paints=new WeakMap();
export function buildDoor(stage,{Mesh:B,Texture:T,Material:Mat,Color:C,Node,Light,Vec,FILTER,positions:p}){
 const sc=stage.scene;
 const root=new Node('DimensionRectangularCut',sc);
 root.position.set(p.riftX+.32,0,p.riftZ);root.rotation.y=.24;
 const hinge=new Node('DimensionHinge',sc);hinge.parent=root;hinge.position.z=cutW*.5;
 const tex=new T('DimensionLeafTexture',{width:224,height:400},sc,false);tex.updateSamplingMode(FILTER);
 const leafMat=new Mat('DimensionLeafMaterial',sc);leafMat.emissiveTexture=tex;leafMat.diffuseColor=C.Black();leafMat.disableLighting=true;leafMat.backFaceCulling=false;
 // A two-sided plane: zero thickness, no trim, frame mesh, or hinges visible.
 const leaf=B.CreatePlane('DimensionFlatLeaf',{width:cutW,height:cutH},sc);
 leaf.parent=hinge;leaf.position.set(-.018,centerY,-cutW/2);leaf.rotation.y=Math.PI/2;leaf.material=leafMat;leaf.isPickable=false;
 // The transparent seam sits in the original doorway plane, not on the swinging leaf.
 const pad=.15,sw=cutW+2*pad,sh=cutH+2*pad;
 const seamTex=new T('DimensionCanonicalSeam',{width:256,height:424},sc,false);seamTex.hasAlpha=true;seamTex.updateSamplingMode(FILTER);
 const seamMat=new Mat('DimensionCanonicalSeamMaterial',sc);seamMat.diffuseTexture=seamTex;seamMat.emissiveTexture=seamTex;seamMat.useAlphaFromDiffuseTexture=true;seamMat.diffuseColor=C.Black();seamMat.disableLighting=true;seamMat.backFaceCulling=false;
 const seam=B.CreatePlane('DimensionCanonicalSeamPlane',{width:sw,height:sh},sc);seam.parent=root;seam.position.set(-.04,centerY,0);seam.rotation.y=Math.PI/2;seam.material=seamMat;seam.isPickable=false;
 seam.setEnabled(false);
 const anchor=new Node('DimensionPomelloAnchor',sc);anchor.parent=hinge;
 anchor.position.set(-.022,1.32,-cutW+.19);
 const light=new Light('DimensionGreyBounce',new Vec(p.riftX-.35,1.55,p.riftZ),sc);
 light.diffuse=new C(.66,.66,.70);light.intensity=0;light.range=3.0;
 stage.riftGroup=root;stage.woodenDoorLeafNode=hinge;stage.woodenDoorKnobAnchor=anchor;stage.riftLight=light;
 // Fine incision follows the free edge and then the two horizontal seams.
 const w=224,h=400,b=document.createElement('canvas');b.width=w;b.height=h;
 const ctx=b.getContext('2d');
 const grad=ctx.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#241f2b');grad.addColorStop(.52,'#312a38');grad.addColorStop(1,'#181721');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
 // A little dashed tonal texture, not a wood door or a painted casing.
 for(let i=0;i<230;i++){
  const x=(i*173+23)%w,y=(i*79+41)%h;
  ctx.fillStyle=i%3?'rgba(130,113,143,.09)':'rgba(5,6,12,.14)';
  ctx.fillRect(x,y,2+i%13,1+i%3);
 }
 stage.dimensionDoor={leaf,tex,b,w,h,last:-1,seam,seamTex,padX:256*pad/sw,padY:424*pad/sh,seamLast:"",progress:null};paintLeaf(stage.dimensionDoor,0);
}
function paintLeaf(r,band){
 if(r.last===band)return;r.last=band;
 const g=r.tex.getContext(),{w,h}=r;
 g.drawImage(r.b,0,0);
 // Texture is mirrored by the default plane orientation, free edge at x=0.
 const v=band/16,root=196;
 g.strokeStyle='rgba(12,10,19,.78)';g.lineWidth=1.5;
 g.beginPath();g.moveTo(1,1);g.lineTo(1,h-1);g.stroke();
 if(v>0){
  const reachY=Math.min(1,v*2.15),reachX=clamp((v-.38)/.62),cool=(.42+v*.39).toFixed(2);
  g.strokeStyle='rgba(181,170,191,'+cool+')';g.lineWidth=2;
  g.beginPath();g.moveTo(1,root*(1-reachY));g.lineTo(1,root+(h-root)*reachY);
  if(reachX>0){g.moveTo(1,1);g.lineTo(w*reachX-1,1);g.moveTo(1,h-1);g.lineTo(w*reachX-1,h-1);}g.stroke();
 }
 r.tex.update(true);
}
export function paintRoom(stage,filter){
 const r=stage.riftSpriteRig;
 if(!r||paints.has(r))return;
 paints.set(r,true);
 const tex=r.texture,{width:w,height:h}=tex.getSize(),g=tex.getContext();
 g.save();g.clearRect(0,0,w,h);g.scale(w/136,h/192);g.imageSmoothingEnabled=false;
 // Original grey room, fitted to the rectangular cut instead of clipped to an oval.
 g.fillStyle='#71717a';g.fillRect(0,0,136,192);
 g.fillStyle='#a1a1aa';g.fillRect(0,0,136,24);
 g.fillStyle='#e4e4e7';g.fillRect(38,8,56,6);
 for(let y=0;y<4;y++)for(let x=0;x<6;x++){
  g.fillStyle=(x+y)%2===0?'#63636e':'#46464f';g.fillRect(x*24,140+y*14,24,14);
 }
 g.fillStyle='#3f3f46';g.fillRect(16,34,42,54);
 g.fillStyle='#d4d4d8';g.fillRect(20,38,34,46);
 g.fillStyle='#71717a';for(let y=42;y<82;y+=7)g.fillRect(20,y,34,3);
 g.fillStyle='#3f3f46';g.fillRect(62,112,62,34);
 g.fillStyle='#a1a1aa';g.fillRect(58,106,68,7);
 g.fillStyle='#d4d4d8';g.fillRect(74,80,34,26);
 g.fillStyle='#27272a';g.fillRect(78,84,26,18);
 g.fillStyle='#a1a1aa';g.fillRect(81,88,16,3);g.fillRect(81,93,20,3);
 g.restore();tex.update(true);tex.updateSamplingMode(filter);
}
export function animateDoor(stage,s,d){
 const e=stage.dimensionDoor,amount=clamp(d);
 stage.riftGroup.setEnabled(s.levelId!==2);
 if(s.returnDoorReveal!==undefined){
  // The R127 native room renderer overlays the already-approved projected seam itself.
  e.seam.setEnabled(false);e.progress=null;
  const incision=(amount<.91)?Math.round(clamp(amount/.19)*16):16;
  paintLeaf(e,incision);
  stage.woodenDoorLeafNode.rotation.y=ease(clamp((amount-.12)/.88))*Math.PI*.49;
  stage.riftSpriteRig.plane.setEnabled(amount>.127);
  stage.riftLight.setEnabled(amount>.127);stage.riftLight.intensity=.32*amount;
 }else{
  const target=s.woodenDoorTargetOpen===undefined?+(amount>.5):+!!s.woodenDoorTargetOpen;
  if(e.progress===null)e.progress=amount;
  const dt=Math.max(0,Math.min(.08,(stage.scene.getEngine?.().getDeltaTime?.()??16.67)/1000));
  e.progress=clamp(e.progress+Math.sign(target-e.progress)*Math.min(Math.abs(target-e.progress),dt/1.65));
  const {cut,reveal,open}=mirrorProfile(e.progress);
  const key=Math.round(cut*160)+':'+Math.round(open*80);
  if(e.seamLast!==key){e.seamLast=key;paintMirrorTexture(e.seamTex,e.padX,e.padY,cut,open);}
  e.seam.setEnabled(cut>0);paintLeaf(e,0);e.leaf.setEnabled(reveal>0);e.leaf.visibility=reveal;
  stage.woodenDoorLeafNode.rotation.y=open*Math.PI*.49;
  stage.riftSpriteRig.plane.setEnabled(open>.05);
  stage.riftLight.setEnabled(open>.05);stage.riftLight.intensity=.32*open;
 }
 if(!s.knobDropped){
  stage.woodenDoorLeafNode.computeWorldMatrix(true);
  stage.woodenDoorKnobAnchor.computeWorldMatrix(true);
 }
}
export function patchDimension(s,replaceOnce){
 const intro='buildArrivalRiftAndKnob(){',end='buildSlidingDoor(){';
 const begin=s.indexOf(intro), stop=s.indexOf(end,begin), preserved=s.indexOf('this.knobNode=new xl(',begin);
 if(!(begin>=0&&begin<preserved&&preserved<stop))throw Error('Dimension portal builder mismatch');
 s=s.slice(0,begin)+intro+'window.__twinVerseDimension.buildDoor(this,{Mesh:W_,Texture:q0,Material:U0,Color:F,Node:xl,Light:PT,Vec:M,FILTER:K.NEAREST_SAMPLINGMODE,positions:I$});'+s.slice(preserved);
 const originalDraw='renderStarTrekGreyRoomDoorway(e){',next='applyArchitectureAtlasToRoom(e){';
 const a=s.indexOf(originalDraw),b=s.indexOf(next,a);
 if(!(a>=0&&b>a))throw Error('Grey room drawing mismatch');
 s=s.slice(0,a)+originalDraw+'window.__twinVerseDimension.paintRoom(this,K.NEAREST_SAMPLINGMODE)}'+s.slice(b);
 s=replaceOnce(s,'this.riftSpriteRig.plane.position.set(-.01,1.38,0)','this.riftSpriteRig.plane.position.set(.007,1.38,0)');
 const start='this.riftGroup.setEnabled(!0),this.woodenDoorLeafNode.position.z=d*1.48;',finish='this.fonembaloFadeAlpha=e.fonembaloHidden';
 const from=s.indexOf(start),to=s.indexOf(finish,from);
 if(!(from>=0&&to>from))throw Error('Dimension portal render mismatch');
 s=s.slice(0,from)+'window.__twinVerseDimension.animateDoor(this,e,d);if(e.knobDropped)this.knobNode.position.set(I$.knobX,e.knobY,I$.knobZ),this.knobNode.rotation.set(0,0,e.knobY<=I$.knobFloorY+.03?.45:.14);else{let p=this.woodenDoorKnobAnchor.getAbsolutePosition();this.knobNode.position.copyFrom(p),this.knobNode.rotation.set(0,this.riftGroup.rotation.y+this.woodenDoorLeafNode.rotation.y,0)}this.knobHaloMesh.setEnabled(!1);'+s.slice(to);
 s=s.replaceAll('Porta Scorrevole in Legno APERTA: il pomello magico ha riacceso il wormhole verso la stanza grigia di Ignazio!','Portale dimensionale aperto: il pomello ha inciso il varco verso la stanza grigia di Ignazio.')
    .replaceAll('Porta Scorrevole in Legno CHIUSA: l’anta solida in legno sigilla il wormhole (il pomello resta integrato).','Portale dimensionale chiuso: il pomello resta sospeso, solidale all’anta.')
    .replaceAll('Porta Scorrevole in Legno & Pomello','Portale Dimensionale & Pomello')
    .replaceAll('La porta scorrevole in legno scivola sul binario guidata dal pomello magico, aprendo un wormhole diretto dalla stanza grigia di Ignazio alla Tana di Evy.','Il pomello incide tre lati nella dimensione: l’anta si apre a battente dalla stanza grigia di Ignazio alla tana di Evy.');
 const copy=[
  [
    "Porta in Legno Aperta su Binario · Wormhole Attivo",
    "Portale aperto · Camera di Ignazio"
  ],
  [
    "Porta in Legno Chiusa · Pomello Integrato (Premi [A] per aprire)",
    "Portale chiuso · Premi [A] per aprire"
  ],
  [
    "Porta in Legno Chiusa · Pomello Staccato a Terra",
    "Portale chiuso · Pomello a terra"
  ],
  [
    "Porta in Legno in Scorrimento · Vortice in Transizione",
    "Anta del portale in movimento"
  ],
  [
    "Chiudi Porta Scorrevole (Spegni Wormhole) [A]",
    "Chiudi il portale [A]"
  ],
  [
    "Apri Porta Scorrevole (Attiva Wormhole) [A]",
    "Apri il portale [A]"
  ],
  [
    "Premi [A] per azionare la porta scorrevole o muoviti per allontanarti.",
    "Premi [A] per azionare il portale o muoviti per allontanarti."
  ],
  [
    "Premi [A] per far scorrere la porta in legno (apri/chiudi wormhole) o muoviti per uscire.",
    "Premi [A] per aprire o chiudere il portale, oppure muoviti per allontanarti."
  ],
  [
    "Esplora la tana, apri o chiudi la porta scorrevole wormhole con [A], osserva l’oblò oppure entra nel cerchio centrale.",
    "Esplora la tana, aziona il portale dimensionale con [A], osserva l’oblò o entra nel cerchio centrale."
  ],
  [
    "Esplora la Tana di Evy, apri/chiudi la porta scorrevole in legno o entra nel cerchio centrale per iniziare il dialogo.",
    "Esplora la tana, apri o chiudi il portale o entra nel cerchio centrale per iniziare il dialogo."
  ],
  [
    "Il pomello d’ottone è integrato nella porta scorrevole in legno: ogni volta che scorre sul binario, apre un wormhole diretto tra il mondo grigio di Ignazio e la tana di Evy.",
    "Il pomello d’ottone incide un rettangolo nella dimensione. L’anta si solleva a battente, rivelando la camera grigia di Ignazio."
  ],
  [
    "La porta scorrevole in legno apre un wormhole diretto tra la stanza grigia di Ignazio e il mondo di Evy.",
    "L’anta senza spessore apre un varco tra la stanza grigia di Ignazio e la tana di Evy."
  ],
  [
    "La magia è racchiusa nel pomello d’ottone integrato nella porta scorrevole in legno: finché resta agganciato, ogni apertura genera il tunnel wormhole tra i due mondi.",
    "La magia è racchiusa nel pomello d’ottone: sospeso sull’anta, incide il varco tra i due mondi."
  ],
  [
    "Una solida porta scorrevole in legno massello montata su binario: il legno non sparisce mai, scorre lateralmente mentre il pomello magico integrato apre un wormhole diretto tra il mondo di Evy e la stanza grigia di Ignazio.",
    "Un rettangolo piano, senza telaio né spessore: tre lati incisi, il quarto fa da cerniera. Il pomello segue l’anta; dietro si vede la camera grigia."
  ],
  [
    "Vincoli canonici: Porta scorrevole in legno sempre solida (mai trasparente/sparita) con pomello magico integrato che apre il wormhole; Regola Cosmologica attiva (mai \"voi umani\").",
    "Vincoli canonici: varco dimensionale rettangolare e senza telaio; anta piana a battente con pomello sospeso; Regola Cosmologica attiva (mai \"voi umani\")."
  ],
  [
    "Dialogo canonico tra Evy e Ignazio. Al Beat 11 la porta scorrevole in legno si richiude sul wormhole e il pomello d’ottone si stacca rimbalzando a terra.",
    "Dialogo canonico tra Evy e Ignazio. Al Beat 11 il varco si richiude e il pomello d’ottone si stacca rimbalzando a terra."
  ],
  [
    "Premi [A / Spazio] per avanzare il confronto e osservare la chiusura della porta in legno e la caduta del pomello.",
    "Premi [A / Spazio] per avanzare il confronto e osservare la chiusura del portale e la caduta del pomello."
  ],
  [
    "Anta in legno che chiude il wormhole mentre il pomello rimbalza",
    "L’anta dimensionale si chiude mentre il pomello rimbalza"
  ],
  [
    "Vortice wormhole aperto con anta in legno scorrevole sul binario",
    "Varco rettangolare aperto sulla camera di Ignazio"
  ],
  [
    "Anta solida in legno su binario metallico con pomello magico integrato che apre il wormhole bidirezionale.",
    "Anta piatta a battente con pomello sospeso, senza stipiti."
  ],
  [
    "Anta in legno chiusa con pomello d’ottone integrato",
    "Anta chiusa con pomello d’ottone sospeso"
  ],
  [
    "Porta scorrevole in legno con pomello integrato",
    "Anta dimensionale con pomello sospeso"
  ],
  [
    "Stanza completa con wormhole attivo sulla porta in legno destra",
    "Stanza completa con il varco dimensionale aperto a destra"
  ],
  [
    "Stanza completa · Porta scorrevole in legno chiusa",
    "Stanza completa · Varco dimensionale chiuso"
  ],
  [
    "Luce wormhole attiva sulla porta scorrevole aperta",
    "Riflesso grigio sul varco aperto"
  ],
  [
    "Primo Piano · Porta Scorrevole Wormhole",
    "Primo Piano · Portale Dimensionale"
  ],
  [
    "Porta Scorrevole in Legno (Wormhole)",
    "Portale Dimensionale"
  ],
  [
    "Porta Scorrevole in Legno + Pomello Wormhole",
    "Portale Dimensionale + Pomello"
  ],
  [
    "Porta in Legno + Pomello in Caduta",
    "Portale Dimensionale + Pomello in Caduta"
  ],
  [
    "Porta Scorrevole Wormhole & Ignazio",
    "Portale Dimensionale & Ignazio"
  ],
  [
    "Anta in Legno + Pomello + Vortice",
    "Anta Piana + Pomello + Camera Grigia"
  ],
  [
    "Schermate GTA, Porta in Legno Wormhole & Set Livello 1–2",
    "Schermate GTA, Portale Dimensionale e ambienti Livello 1–2"
  ],
  [
    "Interno sci-fi 2.5D con porta scorrevole in legno-wormhole, oblò solare e arena duello Z=0",
    "Interno sci-fi 2.5D con portale dimensionale, oblò e arena del duello"
  ],
  [
    "Slide di caricamento stile GTA, porta scorrevole in legno solido con pomello integrato + wormhole, passerella neon Settore 04 e Torre dell’Esperto.",
    "Schermate di caricamento, portale dimensionale, tunnel del Settore 04 e laboratorio dell’Esperto."
  ],
  [
    "«Esperto, ho portato un visitatore caduto da una porta scorrevole impossibile. E provoca interferenze che non ho mai visto.»",
    "«Esperto, ho portato un visitatore caduto da un portale impossibile. E provoca interferenze che non ho mai visto.»"
  ]
];
 for(const [old,label] of copy)s=s.split(old).join(label);
 return s;
}
