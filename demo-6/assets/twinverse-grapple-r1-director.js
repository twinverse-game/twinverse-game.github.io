const spec=Object.freeze({
 trip:{reach:1.04,wind:.24,latch:.15,air:[.16,.13],height:[.13,.073],travel:[.56,.19],down:.26,recover:.17,cooldown:1.75},
 throw:{reach:1.03,wind:.32,latch:.24,air:[.40,.23,.14,.10],height:[1.16,.41,.17,.073],travel:[2.15,.88,.36,.15],down:.40,recover:.22,cooldown:3.60}
});
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const phase=(name,duration)=>({name,duration});
const sign=n=>n<0?-1:1;
const facing=a=>a.facing==='left'?-1:1;
const valid=a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.y??0)&&Number.isFinite(a.z??0);
const place=(actor,x,y,flip)=>({x,y,z:actor.z??0,facing:flip===1?'right':'left'});
const blocked=a=>a.dodgeTimer>0||a.immune===true||a.anim==='Down';
function canReach(a,b,m){return valid(a)&&valid(b)&&(a.y??0)<.13&&(b.y??0)<.25&&Math.abs((a.z??0)-(b.z??0))<.25&&Math.abs(a.x-b.x)<=m.reach}
export function createGrappleDirector({minX=-4.5,maxX=4.5}={}){
 if(!Number.isFinite(minX)||!Number.isFinite(maxX)||minX>=maxX)throw TypeError('Invalid duel bounds');
 let active=null,cooldown={trip:0,throw:0},time=0;
 function cancel(){if(!active)return{locked:false,events:[]};const kind=active.kind;active=null;return{locked:false,events:[{type:'escape',kind,reason:'scene'}]}}
 function request(kind,a,b,{rearWindow=false}={}){
  const m=spec[kind];if(!m||active||cooldown[kind]>time||!canReach(a,b,m)||blocked(a))return false;
  const dir=kind==='trip'&&rearWindow?facing(b):sign(b.x-a.x);
  if(kind==='trip'&&!rearWindow&&Math.abs(b.x-a.x)>.12&&facing(b)!==dir)return false;
  const rearX=clamp(b.x-dir*.47,minX,maxX);
  const rebounds=kind==='throw'&&(dir>0?maxX-b.x:b.x-minX)<3.45?3:m.air.length;
  active={kind,m,dir,a:{...a},b:{...b},rearX,i:0,t:0,travel:0,escape:false,pending:[{type:'anticipate',kind}],
   order:[phase('windup',m.wind),phase('latched',m.latch),...m.air.slice(0,rebounds).map((d,i)=>phase('flight'+i,d)),phase('down',m.down),phase('recover',m.recover)]};
  cooldown[kind]=time+m.cooldown;return true;
 }
 function tick(dt,{attacker,victim,escape=false,enabled=true}={}){
  if(!enabled)return cancel();
  let remaining=clamp(Number.isFinite(dt)?dt:0,0,.25);time+=remaining;
  if(!active)return{locked:false,events:[]};
  const s=active,{m,kind,dir}=s,events=s.pending.splice(0);
  if((attacker!==undefined&&!valid(attacker))||(victim!==undefined&&!valid(victim)))return cancel();
  if(s.i===0&&escape)s.escape=true;
  while(remaining>1e-10&&active){
   const current=s.order[s.i], used=Math.min(remaining,current.duration-s.t);s.t+=used;remaining-=used;
   if(s.t<current.duration-1e-10)break;
   if(current.name==='windup'){
    if(s.escape||(victim&&(blocked(victim)||!canReach(attacker,victim,m)))){
      events.push({type:'escape',kind,reason:s.escape?'input':'range-or-dodge'});s.order.splice(s.i+1,Infinity,phase('miss',.19));
    }else events.push({type:'catch',kind});
   }else if(current.name==='latched'){
    s.launchX=kind==='throw'?s.a.x+dir*.23:s.rearX+dir*.47;events.push({type:'release',kind});
   }else if(current.name.startsWith('flight')){
    const j=+current.name.slice(6);s.travel+=m.travel[j];
    // Trip: first floor contact then one rebound, with a quiet final landing.
    // Throw: each arc ends with a visible successive contact.
    events.push({type:'impact',kind,index:j+1,x:clamp((s.launchX??s.b.x)+dir*s.travel,minX,maxX),strength:kind==='trip'?[.68,.22][j]:[1,.62,.34,.19][j]});
   }
   s.t=0;s.i+=1;if(s.i===s.order.length){active=null;events.push({type:'complete',kind});}
  }
  const p=s.order[s.i]??{name:'recover',duration:1};const u=active?clamp(s.t/p.duration,0,1):1;
  let ax=kind==='trip'?(p.name==='windup'?s.a.x+(s.rearX-s.a.x)*u:s.rearX):s.a.x,bx=(s.launchX??s.b.x)+dir*s.travel,by=0,attFacing=dir,victimFacing=facing(s.b),slip=0;
  if(p.name==='latched'){
   bx=s.b.x+((kind==='throw'?s.a.x+dir*.23:s.rearX+dir*.47)-s.b.x)*u;
   if(kind==='throw')by=1.04*Math.sin(Math.PI*.5*u);
  }
  if(p.name.startsWith('flight')){
   const j=+p.name.slice(6);bx=(s.launchX??s.b.x)+dir*(s.travel+m.travel[j]*u);
   by=4*m.height[j]*u*(1-u)+(kind==='throw'&&j===0?1.04*(1-u):0);
   if(kind==='trip'&&j>0)slip=1;
  }
  const skipVictim=p.name==='windup'||p.name==='miss'||events.some(e=>e.type==='escape');
  return{locked:!!active,kind,phase:p.name,progress:u,slip,events,attacker:place(s.a,clamp(ax,minX,maxX),0,attFacing),victim:skipVictim?null:place(s.b,clamp(bx,minX,maxX),Math.max(0,by),victimFacing)};
 }
 return{request,tick,cancel,get active(){return active?.kind??null;},cooldown(kind){return Math.max(0,(cooldown[kind]??0)-time)}};
}
