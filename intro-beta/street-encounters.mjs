// Intro rule: only direct player actions can start an encounter.
export const counterattackChance=.30;
export const reactionRoll=(rng=Math.random)=>rng()<counterattackChance?'counter':'flee';
export function streetAction(hasInteraction,weapon){
 return hasInteraction?'action':weapon?.ready?'shot':'punch';
}
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const direction=(a,b)=>{const d=gap(a,b)||1;return {x:(b.x-a.x)/d,z:(b.z-a.z)/d};};
function clearLine(a,b,canStand){
 const steps=Math.max(2,Math.ceil(gap(a,b)/.32));
 for(let k=1;k<steps;k++){
  const t=k/steps;
  if(!canStand({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}))return false;
 }
 return true;
}
export function createStreetEncounters({walkable,rng=Math.random,onHit=()=>{}}){
 const moods=new Map();
 let last=null;
 function find(list,from,heading,kind){
  const reach=kind==='voice'?2.9:kind==='shot'?.56:1.60,cone=kind==='voice'?-.08:.36;
  return list.filter(p=>{
   if(p.state!=='walk'||(p.stun??0)>0)return false;
   const d=gap(from,p.pos);
   if(d>reach||(!d&&kind==='shot')||(kind!=='shot'&&moods.has(p)&&kind==='voice'))return false;
   const w=direction(from,p.pos);
   return (kind==='shot'||d<.48||w.x*heading.x+w.z*heading.z>=cone)&&clearLine(from,p.pos,walkable);
  }).sort((a,b)=>gap(a.pos,from)-gap(b.pos,from))[0];
 }
 function trigger(p,from,kind,forced){
  if(!p||p.state!=='walk')return null;
  let m=moods.get(p);
  if(!m){
   const response=forced??reactionRoll(rng);
   m={response,phase:response==='flee'?'flee':'approach',timer:response==='flee'?3.25:4.10,elapsed:0,away:direction(from,p.pos),stagger:0};
   moods.set(p,m);
  }
  if(kind==='shot'||kind==='punch')m.stagger=.22;
  last={kind,response:m.response,id:p.id,variant:p.variant};
  return last;
 }
 function move(p,h,s,dt){
  if(Math.abs(h.x)+Math.abs(h.z)<.01)return false;
  const basis=[[h.x,h.z],[h.x*.86+h.z*.50,h.z*.86-h.x*.50],[h.x*.86-h.z*.50,h.z*.86+h.x*.50]];
  for(const [x,z] of basis){
   const next={x:p.pos.x+x*s*dt,z:p.pos.z+z*s*dt};
   if(walkable(next)){p.pos=next;p.heading={x,z};return true;}
  }
  return false;
 }
 function step(p,dt,player){
  const m=moods.get(p);
  if(!m)return null;
  if(p.state!=='walk'||!player){moods.delete(p);return null;}
  m.elapsed+=dt;m.timer-=dt;
  const d=gap(p.pos,player);
  if(m.timer<=0||d>8.3){moods.delete(p);return null;}
  if(m.stagger>0){m.stagger-=dt;return {moving:false,pose:'recoil'};}
  if(m.phase==='flee'){
   let h=d<4.2?direction(player,p.pos):m.away;
   if(d<.05)h={x:1,z:0};
   const moving=move(p,h,3.8,dt);if(moving)m.away=p.heading;
   return {moving,pose:'flee'};
  }
  const h=direction(p.pos,player);
  if(m.phase==='approach'){
   if(d<=1.26&&clearLine(p.pos,player,walkable)){
    p.heading=h;m.phase='windup';m.elapsed=0;m.timer=Math.max(m.timer,.80);
    return {moving:false,pose:'windup'};
   }
   return {moving:move(p,h,2.95,dt),pose:'chase'};
  }
  if(m.elapsed<.43){p.heading=h;return {moving:false,pose:'windup'};}
  const hit=d<=1.25&&clearLine(p.pos,player,walkable);
  if(hit)onHit(p);
  last={kind:hit?'retaliation':'dodge',response:'counter',id:p.id,variant:p.variant};
  moods.delete(p);
  return {moving:false,pose:'strike'};
 }
 return {find,trigger,step,reaches:(p,player)=>clearLine(p,player,walkable),reset(){moods.clear();last=null;},remove(p){moods.delete(p);},
  mood(p){return moods.get(p)?.phase??null;},state(){return last;}};
}
