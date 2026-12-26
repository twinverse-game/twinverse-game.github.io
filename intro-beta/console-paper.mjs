const KEY='twinverse.intro.checkpoint.v1';
export const allowedSavePhases=['room','street','drive','cafe','office'];
const stories={'evy-demo6':'La tana di Evy','evy-demo6-duel':'Duello nella tana','evy-writing':'Lettera 22','evy-fight':'Piattaforma','evy-boarding':'Imbarco','evy-flight':'Volo di Evy','evy-launch':'Fuga dall’anello','evy-arrive':'Attracco tra gli asteroidi','evy-port':'Passerella del bunker','evy-office':'La bottega di Chank-Cki X','evy-deal':'La trattativa','evy-escape':'Fuga dal bunker','evy-warp':'Ritorno alla tana','evy-safe':'Tana di Evy',wake:'Il risveglio',room:'Casa di Ignazio',inspect:'La Lettera 22',street:'Il quartiere · a piedi',drive:'Il quartiere · alla guida',cafe:'Caffè Aurora',brawl:'Via della Costituzione · scontro',office:'L’ufficio',returning:'Rientro a casa',unrest:'Il boato',title:'Prologo',complete:'Fine del prologo',defeat:'Game over'};
export function mapping(phase,aLabel,driveMode='direction',armed=false){
 const row=(k,v)=>[k,v];
 if(phase==='evy-demo6-duel')return [row('Croce','Muoviti; in alto salti'),row('A','Pugno · E / Spazio'),row('B','Calcio · X'),row('A+B','Presa · G'),row('Indietro','Parata a tempo; due tocchi: saltello indietro')];
 if(phase==='evy-demo6')return [row('Croce','Muoviti · frecce o WASD'),row('A','Interagisci, avanza una battuta o colpisci · E / Spazio'),row('B','Tieni premuto per parare; tocca per schivare · X'),row('A+B','Presa nel duello · G'),row('Visuale','Trascina sulla scena · Q / C')];
 if(phase==='evy-fight')return [row('Croce','Muoviti e cambia corsia'),row('A','Pugno · E / Spazio'),row('B','Calcio · X'),row('A+B','Presa · E + X oppure G'),row('Indietro','Parata a tempo · due tocchi: salto all’indietro')];
 if(phase==='night-flight')return [row('Croce','Pilota · frecce o WASD'),row('A','Tieni premuto per sparare · E / Spazio'),row('B','Schiva · X')];
 if(phase==='night-ground')return [row('Croce','Muoviti · frecce o WASD'),row('A','Interagisci e continua · E / Spazio')];
 if(phase==='evy-flight')return [row('Croce','Pilota · frecce o WASD'),row('A','Tieni premuto per sparare · E / Spazio'),row('B','Risonanza: cancella i colpi in arrivo · X')];
 if(phase==='evy-boarding')return [row('Croce','Raggiungi la navicella'),row('A','Raccogli il frammento o sali a bordo · E / Spazio')];
 if(phase==='evy-retry'||phase==='evy-safe')return [row('A',aLabel+' · E / Spazio')];
 if(phase==='street')return [row('Croce','Muoviti · frecce o WASD'),row('A',aLabel==='Pugno'?'Pugno · E / Spazio':aLabel==='Spara'?'Sparo · E / Spazio':aLabel+' · E / Spazio'),row('B','Provoca a voce · X'),row('A+B','Sgambetto vicino a un passante · E + X oppure G')];
 if(phase==='drive'&&driveMode==='direction')return [row('Croce / frecce','Guida verso la direzione indicata. Più il dito è lontano dal centro, più acceleri; rilascia per fermarti.'),row('A / E','Scendi solo da fermo'),row('B / X',armed?'Spara':'Frena rapidamente')];
 if(phase==='drive')return [row('← / →','Sterza'),row('↓','Frena; da fermo rilascia e ripremi per la retro'),row('↑','Scendi da fermo · ↑ / E'),row('A','Accelera · Spazio'),row('B / X',armed?'Spara':'Frena rapidamente')];
 if(phase==='cafe'||phase==='brawl')return [row('Croce','Muoviti e cambia corsia'),row('A',aLabel==='Pugno'?'Pugno · E':aLabel+' · E'),row('B','Calcio · X'),row('A + B','Sgambetto · E + X oppure G')];
 if(phase==='room'||phase==='office')return [row('Croce','Muoviti · frecce o WASD'),row('A',(aLabel||'Interagisci')+' · E / Spazio'),row('B','Pausa · P / Esc')];
 if(phase==='inspect')return [row('A / B','Chiudi il dettaglio')];
 return [row('A',phase==='title'?'Inizia':phase==='complete'?'Rigioca':phase==='defeat'?'Riprova':'Comandi di gioco non attivi')];
}
export function normalizeSave(d){
 if(!d||d.v!==1||!allowedSavePhases.includes(d.phase)||!Number.isFinite(d.at))return null;
 const okPoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z);
 if(!okPoint(d.pos)||!okPoint(d.heading)||!Number.isInteger(d.health)||d.health<1||d.health>100||!Number.isInteger(d.lives)||d.lives<1||d.lives>3)return null;
 return {...d,log:Array.isArray(d.log)?d.log.slice(-20).filter(x=>typeof x?.name==='string'&&typeof x?.text==='string').map(x=>({name:x.name.slice(0,70),text:x.text.slice(0,400)})):[]};
}
export function createConsolePaper({getPhase,getALabel,snapshot,restore,onOpen,onClose,onIndex,getDriveMode=()=> 'direction',toggleDriveMode,vehicleArmed=()=>false,canWrite=()=>true}){
 const get=id=>document.getElementById(id);
 const dialog=get('console-paper'),main=get('paper-main'),controls=get('paper-controls'),saveView=get('paper-save'),logView=get('paper-log'),saveButton=get('paper-save-button'),loadButton=get('paper-load-button'),status=get('paper-status'),loadTitle=get('resume-saved');
 const recent=[];
 get('paper-drive-mode').addEventListener('click',()=>{toggleDriveMode?.();render();});
 let current=null,lastFocus=null;
 function read(){
  try{return normalizeSave(JSON.parse(localStorage.getItem(KEY)));}catch{return null;}
 }
 const name=(phase,after=false)=>phase?.startsWith('night-')?'Dopo la tana di Evy':after&&['street','drive'].includes(phase)?'Dopo l’Aurora · verso l’ufficio':stories[phase];
 function refresh(){
  const data=read();loadTitle.hidden=!data;loadButton.disabled=!data;
  get('paper-save-info').textContent=!canWrite()?'Modalità Dev: il salvataggio normale non verrà modificato.':data?'Salvataggio: '+name(data.nightStage?'night-ground':data.evyCheckpoint==='demo6'?'evy-demo6':data.phase,data.afterAurora)+' · '+new Intl.DateTimeFormat('it-IT',{dateStyle:'short',timeStyle:'short'}).format(data.at):'Nessun salvataggio su questo dispositivo.';
 }
 function append(name,text){
  if(!name||!text)return;
  if(recent.at(-1)?.name===name&&recent.at(-1)?.text===text)return;
  recent.push({name,text});if(recent.length>20)recent.shift();
 }
 function render(){
  const phase=getPhase(),canSave=allowedSavePhases.includes(phase)||phase==='brawl'||['evy-writing','evy-fight','evy-boarding','evy-flight','evy-safe','evy-demo6','evy-demo6-duel','night-flight','night-ground'].includes(phase);
  get('paper-context').textContent=name(phase,document.body.dataset.afterAurora==='true')??'TwinVerse';
  get('paper-title').textContent=current==='select'?'Comandi':'Foglio di Ignazio';
  main.hidden=current!=='start';controls.hidden=current!=='select';
  if(current==='start'){saveButton.disabled=!canSave||!canWrite();switchTab(false);}
  if(current==='select'){
   const rows=get('paper-map');rows.replaceChildren();
   const mode=get('paper-drive-mode');mode.hidden=phase!=='drive';mode.textContent='Guida: '+(getDriveMode()==='direction'?'Direzionale':'Classica');
   for(const [key,value] of mapping(phase,getALabel(),getDriveMode(),vehicleArmed())){
    const line=document.createElement('div'),label=document.createElement('dt'),meaning=document.createElement('dd');
    label.textContent=key;meaning.textContent=value;line.append(label,meaning);rows.append(line);
   }
  }
  status.textContent='';
 }
 function close(){
  if(!current)return;
  current=null;dialog.hidden=true;get('console-start').setAttribute('aria-expanded','false');get('console-select').setAttribute('aria-expanded','false');onClose();
  if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
 }
 function toggle(which){
  if(current===which){close();return;}
  if(!current){
   if(onOpen()===false)return;
   lastFocus=document.activeElement;
  }
  current=which;render();dialog.hidden=false;
  get('console-start').setAttribute('aria-expanded',String(which==='start'));
  get('console-select').setAttribute('aria-expanded',String(which==='select'));
  get('paper-close').focus({preventScroll:true});
 }
 function switchTab(log){
  saveView.hidden=log;logView.hidden=!log;
  get('paper-tab-save').setAttribute('aria-pressed',String(!log));get('paper-tab-log').setAttribute('aria-pressed',String(log));
  if(!log){refresh();return;}
  const rows=get('paper-lines');rows.replaceChildren();get('paper-empty').hidden=recent.length>0;
  for(const item of recent.slice().reverse()){
   const li=document.createElement('li'),speaker=document.createElement('strong');
   speaker.textContent=item.name;li.append(speaker,document.createTextNode(item.text));rows.append(li);
  }
 }
 function resume(){
  const data=read();if(!data)return;
  close();
  recent.splice(0,recent.length,...data.log);restore(data);
 }
 saveButton.addEventListener('click',()=>{
  try{
   const data=normalizeSave({v:1,at:Date.now(),...snapshot(),log:recent});
   if(!data||!canWrite())throw Error('invalid checkpoint');
   localStorage.setItem(KEY,JSON.stringify(data));refresh();
   status.textContent='Partita salvata su questo dispositivo.';
  }catch{status.textContent='Non è stato possibile salvare in questo browser.';}
 });
 loadButton.addEventListener('click',resume);loadTitle.addEventListener('click',resume);
 get('console-start').addEventListener('click',()=>toggle('start'));
 get('console-select').addEventListener('click',()=>toggle('select'));
 get('paper-index').addEventListener('click',()=>{close();onIndex?.();});
 get('paper-close').addEventListener('click',close);
 get('paper-tab-save').addEventListener('click',()=>switchTab(false));
 get('paper-tab-log').addEventListener('click',()=>switchTab(true));
 refresh();
 return {get opened(){return current!==null},toggle,close,append,read,ready:refresh,resetLog(){recent.length=0;}};
}
