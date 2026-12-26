const KEY='twinverse.intro.indice.v1';
export const GROUPS=[
 ['Introduzione',[
  ['wake','Il risveglio'],['room','La casa di Ignazio'],['street','Il quartiere'],['drive','Verso il lavoro'],
  ['cafe','Caffè Aurora'],['unrest','Il boato'],['aftermath','Dopo il boato'],['office','L’ufficio'],
  ['return','Verso casa'],['brawl','I teppisti di Via della Costituzione'],['home','Di nuovo a casa'],['writing','La Lettera 22'],
  ['reveal','Prima scena di Evy'],['fight','Il Trio della Morte'],['boarding','L’imbarco'],['launch','Il decollo'],
  ['flight','La fuga nello spazio'],['arrive','Il pianetino tra gli asteroidi'],['port','La passerella del porto'],
  ['bunker','Arrivo da Chank-Cki X'],['deal','La trattativa'],['escape','La fuga dal bunker'],['warp','Il ritorno'],
  ['lair','Il fonembalo'],['reprise','La porta tra i mondi']
 ]],
 ['Capitolo 1 · Due mondi, una sola anomalia',[
  ['demo6-1','La tana di Evy'],['demo6-2','Esplorazione della tana'],['demo6-3','Ignazio ed Evy'],
  ['demo6-4','Il duello nella tana'],['demo6-5','Spazioporto'],['night-ai','Lo Stretto di AY'],
  ['night-ludubo','Lùdubo'],['night-expert','L’Esperto'],['night-home','Ritorno allo Spazioporto'],['night-portal','Funziona troppo!']
 ]]
];
const valid=new Set(GROUPS.flatMap(([,rows])=>rows.map(([id])=>id)));
export function storyEntry(phase,{home=false,aftermath=false,returning=0,stage=null,demo=null,reveal=false}={}){
 if(phase==='evy'){
  if(Number.isInteger(demo)&&demo>=1&&demo<=5)return 'demo6-'+demo;
  if(stage==='writing'&&reveal)return 'reveal';
  if(stage==='office')return 'bunker';
  if(stage==='demo6'||stage==='safe'||!valid.has(stage))return null;
  return stage;
 }
 if(phase==='room')return home?'home':'room';
 if(phase==='street')return returning?'return':aftermath?'aftermath':'street';
 if(phase==='drive')return aftermath?'aftermath':'drive';
 return valid.has(phase)?phase:null;
}
export function createStoryIndex({document,storage,onSelect,onBack,getCurrent=()=>null}){
 const get=id=>document.getElementById(id);
 const root=get('start'),scroll=get('index-contents'),entries=get('index-entries'),devBtn=get('index-dev'),back=get('index-back'),status=get('index-mode'),empty=get('index-empty');
 const start=get('startButton');
 let dev=false,inGame=false,ready=false,focus=null;
 let reached=new Set();
 try{const saved=JSON.parse(storage.getItem(KEY));if(Array.isArray(saved))reached=new Set(saved.filter(id=>valid.has(id)));}catch{}
 function unlock(id){
  if(!valid.has(id)||reached.has(id))return false;
  reached.add(id);try{storage.setItem(KEY,JSON.stringify([...reached]));}catch{}
  return true;
 }
 function render(){
  const nodes=[],current=inGame?getCurrent():null;
  for(const [chapter,rows] of GROUPS){
   const section=document.createElement('section'),h=document.createElement('h3'),list=document.createElement('ol');
   h.textContent=chapter;section.append(h,list);
   rows.forEach(([id,label],i)=>{
    if(!dev&&!reached.has(id))return;
    const li=document.createElement('li'),button=document.createElement('button'),number=document.createElement('small');
    button.type='button';button.className='index-entry';button.dataset.entry=id;button.disabled=!ready;if(id===current)button.setAttribute('aria-current','location');
    number.textContent=String(i+1).padStart(2,'0');number.setAttribute('aria-hidden','true');
    const words=document.createElement('span');words.textContent=label;button.append(number,words);
    button.addEventListener('click',()=>onSelect(id,dev));
    li.append(button);list.append(li);
   });
   if(list.childElementCount)nodes.push(section);
  }
  entries.replaceChildren(...nodes);empty.hidden=dev||nodes.length>0;
  status.textContent=dev?'DEV · Tutti i paragrafi giocabili':'';
  status.hidden=!dev;root.dataset.dev=String(dev);
  start.hidden=dev;back.hidden=!inGame;devBtn.textContent=dev?'← Torna all’Indice':'Dev';
 }
 function show(game=false){
  if(game)focus=document.activeElement;
  inGame=game;dev=false;root.hidden=false;root.setAttribute('aria-modal',String(game));
  render();scroll.scrollTop=0;if(game)get('index-title').focus({preventScroll:true});
 }
 function hide(){root.hidden=true;dev=false;inGame=false;}
 function close(){
  if(!inGame||root.hidden)return false;
  hide();onBack();if(focus?.isConnected)focus.focus({preventScroll:true});return true;
 }
 devBtn.addEventListener('click',()=>{
  if(!ready)return;
  dev=!dev;render();scroll.scrollTop=0;get('index-title').focus({preventScroll:true});
 });
 back.addEventListener('click',close);
 show();
 return {show,hide,close,unlock,render,get inGame(){return inGame&&!root.hidden},get visible(){return !root.hidden},ready(){ready=true;devBtn.disabled=false;render();}};
}
