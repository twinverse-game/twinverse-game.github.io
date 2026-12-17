import {EVY_THRESHOLD} from './lair-threshold-r117.js';
// Cutaway space-station interior. Keep the approved gameplay lane and Level 2 trigger coordinates.
export function buildCorridor(stage,{Mesh:B,Material:Mat,Color:C,Node,Texture}){
 const scene=stage.scene, root=new Node('StationTunnelSector04',scene);
 stage.stationTunnelRoot=root;root.setEnabled(false);
 const col=(hex)=>C.FromHexString(hex);
 const mat=(name,color)=>{const a=new Mat('Station_'+name,scene);a.disableLighting=true;a.diffuseColor=C.Black();a.emissiveColor=col(color);return a;};
 const h=mat('Hull','#302a42'), inset=mat('Panel','#39334c'), recess=mat('Recess','#1b182c'), rim=mat('Edge','#686582');
 const deck=mat('Deck','#303044'), deckSide=mat('DeckSide','#262333'), seam=mat('Seam','#131c28'), grate=mat('Grate','#454259');
 const cyan=mat('RunningLight','#6de7e8'), cyanSub=mat('GuideLight','#2d8e98'), amber=mat('Warning','#edb768');
 const mauve=mat('MauvePractical','#a5649e'), mauveBounce=mat('MauveBounce','#3d3049');
 const dark=mat('Deep','#0f1723'), bolt=mat('Fastener','#8196a8');
 const box=(name,x,y,z,w,high,depth,material,parent=root)=>{
  const m=B.CreateBox('Station_'+name,{width:w,height:high,depth},scene);
  m.parent=parent;m.material=material;m.position.set(x,y,z);m.isPickable=false;
  return m;
 };
 const bar=(name,x1,y1,z1,x2,y2,z2,w,material)=>{
  const m=box(name,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,w,Math.hypot(y2-y1,z2-z1),w,material);
  m.rotation.x=Math.atan2(z2-z1,y2-y1);return m;
 };
 const sign=(label,sub,x,y,z,width=2.3,color='#8ef4ec')=>{
  const t=new Texture('StationSign_'+label,{width:384,height:126},scene,false),ctx=t.getContext();
  ctx.fillStyle='#111d2a';ctx.fillRect(0,0,384,126);
  ctx.strokeStyle='#4b677a';ctx.lineWidth=5;ctx.strokeRect(4,4,376,118);
  ctx.fillStyle=color;ctx.fillRect(13,13,3,100);ctx.textAlign='left';ctx.font='bold 34px monospace';ctx.fillText(label,26,51);
  ctx.fillStyle='#b9ccdb';ctx.font='20px monospace';ctx.fillText(sub,27,91);t.update();
  const a=new Mat('StationSignMat_'+label,scene);a.disableLighting=true;a.diffuseColor=C.Black();a.emissiveTexture=t;a.backFaceCulling=false;
  const m=B.CreatePlane('StationSign_'+label,{width,height:width*126/384},scene);m.material=a;m.parent=root;m.position.set(x,y,z);m.isPickable=false;
 };
 // Two meter modules, aligned to the original room at x=-7. Leave the near side
 // cut away, like a classic arcade stage, while the rear shell and canopy read as interior.
 box('FloorBed',-16.5,-.17,0,19.5,.30,4.52,deckSide);
 box('RearWall',-16.5,2.0,2.29,19.5,4.1,.18,h);
 box('Shoulder',-16.5,3.83,1.96,19.5,.61,.65,h);
 box('Ceiling',-16.5,4.08,1.19,19.5,.19,2.33,recess);
 box('RearServiceRaceway',-16.5,3.54,2.09,19.3,.22,.33,recess);
 box('RunningLight',-16.5,3.48,1.9,19.2,.045,.06,cyanSub);
 box('Kicker',-16.5,.24,2.13,19.2,.29,.26,recess);
 box('NearFacing',-16.5,-.06,-2.16,19.25,.25,.25,recess);
 box('SafetyStrip',-16.5,.013,-1.85,19.3,.022,.04,cyanSub);
 box('SafetyStripRear',-16.5,.014,1.83,19.3,.022,.04,cyanSub);
 for(let i=0;i<9;i++){
  const x=-8.05-i*2.13;
  box('DeckModule'+i,x,-.036,0,2.106,.058,3.9,i%2?deck:grate);
  box('DeckCentre'+i,x,-.003,0,2.104,.017,1.15,deck);
  box('MaintenanceTray'+i,x,.0,1.37,1.83,.012,.39,seam);
  for(let j=0;j<4;j++)box('DeckGrate'+i+'_'+j,x-.66+j*.44,.013,1.37,.17,.011,.30,grate);
  const c=x-.97;
  box('BulkheadUpright'+i,c,1.57,2.05,.14,3.09,.29,rim);
  bar('BulkheadChamfer'+i,c,3.02,2.05,c,4.02,1.14,.16,rim);
  box('CeilingRib'+i,c,4.014,.52,.16,.135,1.35,rim);
  box('BulkheadFoot'+i,c,.29,1.96,.28,.47,.45,grate);
  box('BulkheadStatus'+i,c,2.24,1.892,.08,.28,.016,i===4||i===5?amber:cyan);
  box('WallLower'+i,x,1.00,2.165,1.82,1.19,.12,inset);
  box('WallUpper'+i,x,2.55,2.171,1.82,1.51,.112,i%3===0?recess:inset);
  box('PanelInset'+i,x,2.72,2.105,1.61,.80,.024,recess);
  if(i%2===0)for(let j=0;j<4;j++)box('WallVent'+i+'_'+j,x,2.40+j*.145,2.082,1.38,.043,.017,grate);
  box('PanelHandle'+i,x-.66,.85,2.09,.07,.29,.03,rim);
  box('ServicePin'+i,x+.75,1.4,2.09,.045,.05,.024,bolt);
  if(i%3===0)box('CanopyLamp'+i,x,3.91,.80,1.48,.06,.22,cyan);
  if(i===1||i===6){
   box('MauveWash'+i,x,1.16,2.095,1.36,.74,.018,mauveBounce);
   box('MauveLamp'+i,x,1.57,2.078,1.18,.065,.028,mauve);
  }
 }
 // Blind side of Evy's vestibule. Put the matching wall on the right of
 // the bedroom sightline, leaving the central leftward walk unobstructed.
 EVY_THRESHOLD.surfaces.forEach(([id,c,u0,u1,y0,y1],i)=>{
  const za=1.04+(u0+2.15)*.29,zb=1.04+(u1+2.15)*.29;
  box('EvyThreshold_'+id,-8.84+i*.0022,(y0+y1)/2,(za+zb)/2,.092,y1-y0,zb-za,mat('EvyThreshold_'+id,c));
 });
 // Closed pressure bulkhead at the far end, lit expert station and dressing.
 box('FarEndBulkhead',-25.96,2.06,0,.24,4.12,4.61,dark);
 box('FarEndCenter',-25.80,1.62,0,.21,3.22,2.72,h);
 box('FarEndRift',-25.68,1.64,0,.035,3.03,.038,amber);
 for(const z of [-1.4,1.4])box('FarEndTrim',-25.68,1.65,z,.06,3.28,.13,rim);
 box('FarEndHeader',-25.68,3.29,0,.07,.18,2.91,rim);
 box('ExpertRecess',-23.70,1.34,2.009,2.32,2.665,.18,dark);
 box('ExpertDoor',-23.70,1.37,1.905,1.85,2.32,.08,h);
 box('ExpertPortalEdge',-24.65,1.40,1.845,.085,2.43,.04,amber);
 box('ExpertPortalEdge',-22.76,1.40,1.845,.085,2.43,.04,amber);
 box('ExpertPortalBar',-23.70,2.62,1.845,1.94,.08,.04,amber);
 // The dormant second portal remains as a service-room door, for the existing dialogue.
 box('ServicePortalFrame',-12.72,1.19,1.987,1.19,2.37,.16,dark);
 box('ServicePortalWood',-12.72,1.16,1.888,1.00,2.14,.034,mat('OldWood','#624739'));
 for(let i=0;i<4;i++)box('WoodGrain'+i,-13.106+i*.249,1.16,1.860,.017,2.11,.013,mat('WoodGroove'+i,'#443128'));
 box('OrbitalThreshold',-7.02,-.029,0,.29,.17,3.62,rim);
 sign('SETTORE 04','< CORRIDOIO INTERNO',-8.8,2.72,2.003,2.17);
 sign('SERVIZI 04-B','CONDOTTO • PARATIA',-12.75,2.85,2.001,2.28);
 sign('CONTROLLO XORG','ZONA SORVEGLIATA',-16.65,2.8,2.001,2.35,'#ffd382');
 sign('LAB. ESPERTO','OSSERVATORIO INTERNO',-23.73,3.06,2.0,2.28,'#ffd382');
 const ast=new Node('StationAstrolabe',scene);ast.parent=root;ast.position.set(-20.78,1.57,1.33);
 const cyanRing=B.CreateTorus('StationAstrolabeRing',{diameter:1.04,thickness:.039,tessellation:22},scene);
 cyanRing.parent=ast;cyanRing.material=cyan;cyanRing.rotation.x=1.25;
 const amberRing=B.CreateTorus('StationAstrolabeRingInner',{diameter:.71,thickness:.034,tessellation:16},scene);
 amberRing.parent=ast;amberRing.material=amber;amberRing.rotation.z=1.05;
 const core=B.CreateSphere('StationAstrolabeCore',{diameter:.19,segments:12},scene);
 const beacon=mat('Beacon','#42cdfa');core.parent=ast;core.material=beacon;
 stage.villageBeaconMat=beacon;stage.villageAstrolabeNode=ast;
 box('AstrolabePlinth',-20.78,.53,1.32,.54,1.04,.56,h);
 const scan=new Node('StationInternalScanner',scene);scan.parent=root;
 stage.xorgScannerNode=scan;
 stage.xorgScannerBeamMat=mat('ScannerCone','#eeb152');stage.xorgScannerBeamMat.alpha=.20;stage.xorgScannerBeamMat.backFaceCulling=false;
 stage.xorgScannerDiscMat=mat('ScanDisc','#eeb152');stage.xorgScannerDiscMat.alpha=.24;
 const beam=B.CreateCylinder('StationScanCone',{height:3.85,diameterTop:.18,diameterBottom:2.26,tessellation:18},scene);
 beam.parent=scan;beam.material=stage.xorgScannerBeamMat;beam.position.y=1.93;
 const disc=B.CreateDisc('StationScanTarget',{radius:1.13,tessellation:24},scene);
 disc.parent=scan;disc.material=stage.xorgScannerDiscMat;disc.rotation.x=Math.PI/2;disc.position.y=.024;
 box('ScannerCarriage',0,3.83,0,.47,.19,.29,rim,scan);
 box('ScannerEmitter',0,3.71,0,.18,.07,.15,amber,scan);
 box('ScannerRail',-16.2,3.98,0,5.75,.15,.18,recess);
 return root;
}

const copy=new Map([
 ['BLOCCO PARATIA ATTIVO: La porta scorrevole blindata è chiusa dall’interno (LED Rosso). Serve il codice biometrico di Evy per uscire nel Villaggio.','BLOCCO PARATIA ATTIVO: La paratia blindata è chiusa (LED rosso). Serve il codice biometrico di Evy per accedere al corridoio.'],
 ['Paratia Scorrevole verso il Villaggio','Paratia Scorrevole · Corridoio Interno'],
 ['05. La Tregua & Soglia del Villaggio','05. La Tregua & Soglia della Stazione'],
 ['Avanza il dialogo finale con [A]: la paratia si aprirà verso il Livello 2 (Il Villaggio).','Avanza il dialogo finale con [A]: la paratia si aprirà sul corridoio della stazione.'],
 ['Livello 02 · Il Villaggio di Frontiera','Livello 02 · Corridoi del Settore 04'],
 ['Livello 2 — Il Villaggio & La Torre dell’Esperto','Livello 2 — Corridoi & Laboratorio dell’Esperto'],
 ['Livello 2 Prototipo: Il Villaggio & La Torre (5 Momenti)','Livello 2 · Stazione Orbitale (5 momenti)'],
 ['La porta scorrevole si è chiusa alle spalle di Evy e Ignazio. Fuori nel villaggio svetta già la Torre dell’Esperto sotto il pattugliamento degli Xorg.','La paratia si è chiusa alle spalle di Evy e Ignazio. Il tunnel li conduce nei corridoi del Settore 04, verso il laboratorio dell’Esperto.'],
 ['Il Villaggio di Frontiera e la Torre dell’Esperto','I Corridoi del Settore 04 e il Laboratorio dell’Esperto'],
 ['Entra nel Livello 2 — Il Villaggio (Prototipo)','Entra nel Livello 2 — Corridoi della Stazione'],
 ['02. Il Mercato di Frontiera','02. Il Passaggio di Servizio'],
 ['Vicolo del Mercato Neon','Passaggio di Servizio'],
 ['Insegne olografiche, casse di rifornimento e una seconda porta scorrevole in legno dormiente.','Pannelli di manutenzione e una seconda porta in legno dormiente.'],
 ['Passerelle al neon sotto i due pianeti ad anelli','Corridoio di accesso del Settore 04'],
 ['Affaccio sopraelevato sulla metropoli aliena e sui due pianeti ad anelli.','Tunnel che collega la tana di Evy ai corridoi pressurizzati della stazione.'],
 ['sul ballatoio del Settore 04','nel tunnel del Settore 04'],
 ['«Benvenuto nel Settore 04. Se resti fermo a fissare i pianeti ci notano subito.»','«Benvenuto nel Settore 04. Resta vicino a me: più avanti gli Xorg controllano il corridoio.»'],
 ['«A casa mia fuori dalla porta c’era il pianerottolo... qui ci sono due lune e navette al neon.»','«A casa mia, fuori dalla porta c’era il pianerottolo. Qui il pianerottolo è in orbita.»'],
 ['«Attraversa il mercato senza toccare nulla. Quella porta in legno laggiù è spenta, ma il tuo pomello l’ha fatta vibrare.»','«Attraversa il corridoio senza toccare nulla. Quella porta in legno laggiù è spenta, ma il tuo pomello l’ha fatta vibrare.»'],
 ['Avanza a sinistra lungo la passerella del Settore 04 con Evy al tuo fianco (o premi [A] per il dialogo).','Avanza a sinistra nel tunnel del Settore 04 con Evy (o premi [A] per il dialogo).'],
 ['Esplora il vicolo del mercato al neon e prosegui verso il ponte sorvegliato.','Esplora il passaggio di servizio e prosegui verso il corridoio sorvegliato.'],
 ['Una navetta Xorg sorvola la passerella con un fascio scanner: bisogna attraversare il tratto evitando l’allerta.','Un rilevatore Xorg scorre su un binario a soffitto. Attraversa il tratto senza entrare nel cono di scansione.'],
 ['Allerta scanner Xorg attiva sul ponte','Allerta scanner Xorg attiva nel corridoio'],
 ['Tracciamento tattico dello scanner della navetta Xorg','Tracciamento del rilevatore Xorg su rotaia'],
 ['Allerta Scanner Xorg! Spostati fuori dal cono luminoso mentre la pattuglia passa.','Allerta scanner Xorg! Spostati fuori dal cono luminoso.'],
 ['Ai piedi della Torre dell’Esperto l’astrolabio rotante amplifica la Risonanza Grigia tra Ignazio ed Evy.','Nel laboratorio dell’Esperto l’astrolabio rotante amplifica la Risonanza Grigia tra Ignazio ed Evy.'],
 ['Avvicinati all’ingresso illuminato della Torre dell’Esperto (sinistra).','Avvicinati all’ingresso illuminato del laboratorio (a sinistra).'],
 ['Premi [A] per completare il dialogo alla Torre dell’Esperto.','Premi [A] per completare il dialogo al laboratorio dell’Esperto.'],
 ['Prototipo Livello 2 completato! I 3 Agenti sono pronti per l’espansione verso la Torre dell’Esperto.','Livello 2 completato. Avete raggiunto il laboratorio dell’Esperto.'],
 ['Attraverso il vetro corazzato dell’oblò spaziale ammiri la gigante arancione, la nebulosa viola e sotto di te i tetti del Villaggio alieno.','Attraverso il vetro corazzato vedi la supergigante rossa e qualche detrito che deriva accanto alla stazione.'],
 ['Usciti dalla Tana di Evy, i due si affacciano sulle passerelle al neon della metropoli aliena sotto i due pianeti ad anelli.','Usciti dalla tana di Evy, i due imboccano il tunnel che collega i corridoi pressurizzati del Settore 04.'],
 ['Tra insegne olografiche e bancarelle aliene, una seconda porta scorrevole in legno reagisce debolmente alla presenza del pomello di Ignazio.','Tra i pannelli di servizio, una seconda porta scorrevole in legno reagisce debolmente alla presenza del pomello di Ignazio.'],
 ['Supera il cono scanner della pattuglia Xorg senza farti agganciare e raggiungi la piazza della Torre.','Supera il cono scanner Xorg senza farti agganciare e raggiungi il laboratorio.'],
 ['Oltre la paratia scorrevole si apre il borgo alieno: evita lo scanner della pattuglia Xorg per raggiungere la Torre dell’Esperto.','Oltre la paratia si apre il corridoio interno. Evita lo scanner Xorg per raggiungere il laboratorio dell’Esperto.'],
 ['Attraversa il borgo alieno, evita le pattuglie Xorg e scopri perché l’Interferenza Grigia lega Ignazio a Evy.','Attraversa i corridoi della stazione, evita lo scanner Xorg e scopri perché l’Interferenza Grigia lega Ignazio a Evy.'],
 ['Cono di ricerca mobile del ricognitore Xorg sopra la passerella.','Cono di ricerca del rilevatore Xorg nel corridoio.'],
 ['Passerella neon di frontiera, mercato alieno, pattuglia Xorg e osservatorio dell’Esperto','Tunnel e corridoi orbitali, scanner Xorg e laboratorio dell’Esperto'],
 ['Carrellata · Vicolo del Mercato','Carrellata · Corridoio di Servizio'],
 ['Ignazio & Evy nel Borgo','Ignazio & Evy nel Corridoio'],
 ['Insegne neon, passerella e scorcio sui pianeti ad anelli','Paratie, illuminazione di emergenza e canaline di servizio'],
 ['Totale Panoramico · Ballatoio Settore 04','Ingresso · Tunnel Settore 04'],
 ['Metropoli Aliena & Pianeti ad Anelli','Corridoio Interno della Stazione'],
 ['Campo largo sulla vista cittadina con Evy e Ignazio sul ponte','Campo largo sulla paratia e il primo tratto del tunnel'],
 ['Fascio Scanner Xorg & Passerella','Scanner Xorg & Corridoio'],
 ['Controplongée · La Torre dell’Esperto','Carrellata · Laboratorio dell’Esperto'],
 ['Guglia & Astrolabio Rotante','Paratia del Laboratorio & Astrolabio'],
 ['Inquadratura dal basso per esaltare l’altezza della Torre','Campo medio sulla porta del laboratorio e l’astrolabio'],
 ['Taglio Laterale · Uscita Villaggio','Taglio Laterale · Ingresso alla Stazione'],
 ['Costruzione Architettura Stanza & Villaggio Esterno...','Costruzione della tana di Evy e dei corridoi della stazione...'],
 ['01. Il Ballatoio sul Settore 04','01. Il Tunnel del Settore 04'],
 ['Ballatoio Panoramico Settore 04','Ingresso Interno Settore 04'],
 ['Inquadratura diagonale sulla paratia scorrevole e passerella esterna','Inquadratura diagonale sulla paratia scorrevole e il tunnel interno'],
 ['Passerella neon Settore 04','Corridoi del Settore 04'],
 ['passerella neon Settore 04','corridoi interni del Settore 04'],
 ['collezionabili narrativi del borgo','collezionabili narrativi della stazione'],
 ['«Occhio allo scanner Xorg sulla passerella! Aspetta che il fascio passi e scatta verso la torre.»','«Occhio allo scanner Xorg! Aspetta che il fascio passi, poi scatta verso il laboratorio.»'],
 ['L’astrolabio della torre reagisce','L’astrolabio del laboratorio reagisce'],
 ['alla Torre dell’Esperto','al laboratorio dell’Esperto'],
 ['Interno Torre dell’Esperto','Interno del Laboratorio dell’Esperto'],
 ['Interno della Torre','interno del laboratorio'],
]);
export function patchCorridor(s,replaceOnce){
 const intro='buildExteriorVillageWorld(){', out='buildArcadeCombatVFX(){', npc='let Ee=new q0(`ExpertNpcTex`';
 const start=s.indexOf(intro), end=s.indexOf(out,start), expert=s.indexOf(npc,start);
 if(!(start>=0&&start<expert&&expert<end))throw Error('Station tunnel patch: original scenery anchors not found');
 s=s.slice(0,start)+intro+'let e=window.__twinVerseCorridor(this,{Mesh:W_,Material:U0,Color:F,Node:xl,Texture:q0});'+s.slice(expert);
 // Adjust Level 2 cameras only. Preserve room shots and all game movement/trigger paths.
 s=replaceOnce(s,'let l=performance.now()*.001;this.bioBubbles.forEach','this.stationTunnelRoot?.setEnabled(e.levelId===2||((e.beat??0)>=23&&(e.beat??0)<=25));let l=performance.now()*.001;this.bioBubbles.forEach');
 const cams=[
 ['posX:t+2.8,posY:3.15,posZ:-7.8,targetX:t-1.2,targetY:1.45,targetZ:n+.6,fovRadians:.82','posX:t+2.4,posY:2.75,posZ:-7.1,targetX:t-.8,targetY:1.65,targetZ:n+.35,fovRadians:.81'],
 ['posX:t+4.4,posY:3.65,posZ:-8.6,targetX:t-4.5,targetY:2.05,targetZ:1.4,fovRadians:.88','posX:t+2.6,posY:2.94,posZ:-7.3,targetX:t-.8,targetY:1.59,targetZ:.7,fovRadians:.85'],
 ['posX:t+4.8,posY:2.15,posZ:-7.6,targetX:-23.5,targetY:3.25,targetZ:1.8,fovRadians:.84','posX:t+2.0,posY:2.8,posZ:-7.2,targetX:t-1.1,targetY:1.72,targetZ:.65,fovRadians:.83'],
 ];
 for(const [a,b] of cams)s=replaceOnce(s,a,b);
 for(const [from,to] of copy)s=s.split(from).join(to);
 // Story/diagnostic labels still refer to the same checkpoints under new scenery.
 s=s.replaceAll('Torre dell’Esperto','Laboratorio dell’Esperto').replaceAll('Vista Ballatoio','Ingresso Tunnel').replaceAll('Controplongée Torre','Campo Medio Laboratorio');
 s=s.replaceAll('Tregua & Soglia del Villaggio','Tregua & Soglia della Stazione').replaceAll('Il Villaggio','La Stazione').replaceAll('Passerella neon Settore 04','Corridoi del Settore 04');
 return s;
}
