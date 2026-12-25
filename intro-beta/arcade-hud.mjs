import {atlasCellCanvas,spriteCell} from './aurora-sprite.mjs?v=r26';

import {IGNAZIO_MAX_HP,healthPercent} from './character-vitals.mjs';
export function createRunVitals(){
 const maxHealth=IGNAZIO_MAX_HP;
 let hp=maxHealth,lives=3,invulnerableUntil=0;
 return {
  get state(){return {health:healthPercent(hp,maxHealth),hp,maxHealth,lives,invulnerableUntil}},
  reset(){hp=maxHealth;lives=3;invulnerableUntil=0},
  restore(percent,n){hp=Math.max(0,Math.min(maxHealth,percent*maxHealth/100));lives=n;invulnerableUntil=0},
  retry(now){hp=maxHealth;lives=3;invulnerableUntil=now+3},
  refill(){if(!lives)return false;hp=maxHealth;return true},
  hit(points,now){
   if(!lives||now<invulnerableUntil||!Number.isFinite(points)||points<=0)return null;
   hp=Math.max(0,hp-Math.max(1,Math.round(points)));
   if(hp){invulnerableUntil=now+.65;return 'hit'}
   lives--;
   if(!lives)return 'gameover';
   hp=maxHealth;invulnerableUntil=now+3;return 'life';
  }
 };
}
export function createArcadeHud(root){
 const get=id=>document.getElementById(id);
 const main=get('player-hud'),fill=get('health-fill'),health=get('health-meter'),digits=get('health-value'),lives=get('life-gems');
 const caption=get('caption'),speech=get('caption-face'),speechName=get('caption-name'),words=get('caption-words'),arrow=get('arcade-go');
 let refillTimer;
 let lifeCache=3,healthCache=100,dirCache='';
 const cache=new Map();
 function portrait(speaker,atlas){
  if(!speaker?.archetype||!atlas?.idle)return '';
  const key=speaker.archetype+':'+(speaker.variant??0);
  if(!cache.has(key)){
   const tile=atlasCellCanvas(atlas.idle,spriteCell(speaker.archetype,3),speaker.variant??0);
   const p=document.createElement('canvas');p.width=p.height=64;
   const c=p.getContext('2d');c.imageSmoothingEnabled=false;
   c.drawImage(tile,49,35,94,94,0,0,64,64);cache.set(key,p.toDataURL());
  }
  return cache.get(key);
 }
 return {
  show(on){main.hidden=!on},
  player(person){
   const isEvy=person?.id==='evy',name=isEvy?'Evy':'Ignazio';main.setAttribute('aria-label','Stato di '+name);
   health.setAttribute('aria-label','Salute di '+name);
   main.querySelector('.player-name strong').textContent=name.toUpperCase();
   main.querySelector('.arcade-face').className='arcade-face '+(isEvy?'evy-face':'ignazio-face');
  },
  refill(){clearTimeout(refillTimer);main.classList.remove("breakfast-refill");void main.offsetWidth;main.classList.add("breakfast-refill");refillTimer=setTimeout(()=>main.classList.remove("breakfast-refill"),850)},
  paint({health:hp,lives:n}){
   hp=Math.round(hp);
   if(healthCache!==hp){healthCache=hp;fill.style.width=hp+'%';digits.textContent=hp;health.setAttribute('aria-valuenow',String(hp));main.dataset.low=String(hp<=30);}
   if(lifeCache!==n){
    lives.setAttribute('aria-label',n+' vite su 3');
    [...lives.children].forEach((gem,i)=>{
     gem.dataset.full=String(i<n);
     if(i>=n&&i<lifeCache){gem.classList.remove('lost');void gem.offsetWidth;gem.classList.add('lost');}
     else if(i<n)gem.classList.remove('lost');
    });
    lifeCache=n;
   }
  },
  say(text,speaker,atlas){
   const face=speaker?.portrait||portrait(speaker,atlas),ignazio=speaker?.id==='ignazio';
   const evy=speaker?.id==='evy',phone=speaker?.symbol==='phone',hasFace=Boolean(ignazio||evy||face||phone);
   caption.classList.toggle('spoken',hasFace);speech.hidden=!hasFace;speechName.hidden=!hasFace;
   speechName.textContent=hasFace?(speaker.name??'Ignazio'):'';
   speech.className='arcade-face'+(ignazio?' ignazio-face':evy?' evy-face':phone?' phone-face':'');
   speech.style.backgroundImage=face?'url("'+face+'")':'';
   if(ignazio||evy){speech.classList.remove('talking');void speech.offsetWidth;speech.classList.add('talking')}
   words.textContent=text;caption.hidden=false;
  },
  turn(kind){
   const paths={straight:'M12 23V9H6L15 0l9 9h-6v14z',right:'M5 23V10a7 7 0 0 1 7-7h6V0l12 9-12 8v-6h-6v12z',left:'M25 23V10a7 7 0 0 0-7-7h-6V0L0 9l12 8v-6h6v12z',uturn:'M5 23V9a9 9 0 0 1 18 0v5h6l-9 10-9-10h6V9a3 3 0 0 0-6 0v14z'};
   const key='turn-'+kind;if(dirCache!==key){dirCache=key;arrow.dataset.dir=key;arrow.dataset.navigation='true';arrow.style.setProperty('--go-angle','0deg');arrow.querySelector('path').setAttribute('d',paths[kind]??paths.straight);}
   arrow.hidden=false;
  },
  go(dx,dy){
   if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)<.015){arrow.hidden=true;return}
   const direction=((Math.round(Math.atan2(dy,dx)*4/Math.PI)%8)+8)%8,key=String(direction);
   if(dirCache!==key){
    dirCache=key;arrow.dataset.dir=key;delete arrow.dataset.navigation;arrow.querySelector('path').setAttribute('d','M1 7h15V1h5v4h4v4h4v6h-4v4h-4v4h-5v-6H1z');
    arrow.style.setProperty('--go-angle',direction*45+'deg');
   }
   arrow.hidden=false;
  },
  hideGo(){arrow.hidden=true}
 };
}
