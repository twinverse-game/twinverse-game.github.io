export const BUNKER=Object.freeze({
 door:{x:38,y:157,reach:24,ring:17},desk:{x:162,y:122,reach:29,ring:18},
 fragment:{x:193,y:126,reach:30,ring:20,label:'Frammento'},knob:{x:250,y:116,reach:30,ring:20,label:'Pomello'}
});
export const crew=Object.freeze([
 {id:0,x:119,y:76,pose:'lean',face:1},
 {id:1,x:207,y:76,pose:'lean',face:-1},
 {id:2,x:54,y:117,pose:'sit',face:1},
 {id:3,x:54,y:194,pose:'sit',face:1}
]);
export const dealLines=Object.freeze([
 ['evy','«Ecco la gemma. Avevamo detto cento ping.»'],
 ['chank','«Cinquanta. Io lo volevo più grosso.»'],
 ['evy','«Cinquanta? Allora me lo riprendo.»']
]);
const dist=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*1.12);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
export function makeBunker(stage){
 return {loot:{fragment:false,knob:false},collect:null,dealBeat:0,t:0,bolts:[],tells:crew.map(()=>0),
  next:crew.map((_,i)=>.33+i*.19),direction:6,stolen:null,lastHit:null,burst:0,shotsFired:0,finish:stage==='safe'};
}
export function bunkerTarget(s){
 const p=s.p,q=s.bunker;
 if(p.ko)return null;
 if(s.stage==='office'&&dist(p,BUNKER.desk)<=BUNKER.desk.reach)return {kind:'deal',at:BUNKER.desk,label:'Mostra'};
 if(s.stage==='escape'&&!q.collect){
  if(!q.loot.fragment&&dist(p,BUNKER.fragment)<=BUNKER.fragment.reach)return {kind:'fragment',at:BUNKER.fragment,label:'Raccogli'};
  if(q.loot.fragment&&!q.loot.knob&&dist(p,BUNKER.knob)<=BUNKER.knob.reach)return {kind:'knob',at:BUNKER.knob,label:'Apri la vetrina'};
  if(dist(p,BUNKER.door)<=BUNKER.door.reach&&q.loot.fragment&&q.loot.knob)return {kind:'door',at:BUNKER.door,label:'Sfonda'};
 }
 return null;
}
export function moveBunker(s,a,dt){
 const p=s.p,n=Math.max(1,Math.hypot(a.x,a.y));
 p.moving=Math.hypot(a.x,a.y)>.15;
 if(p.ko||s.bunker.collect||!p.moving){p.moving=false;return;}
 const speed=s.stage==='escape'?104:91;
 const x=clamp(p.x+a.x*speed*dt/n,30,290),y=clamp(p.y-a.y*speed*dt/n,83,205);
 const solid=(X,Y)=>(X>118&&X<202&&Y>83&&Y<106)
  ||(Math.abs(X-54)<9&&(Math.abs(Y-117)<8||Math.abs(Y-194)<8));
 if(!solid(x,p.y))p.x=x;
 if(!solid(p.x,y))p.y=y;
 if(Math.abs(a.x)>.15)p.face=Math.sign(a.x);
 s.bunker.direction=(Math.round(Math.atan2(-a.y,a.x)/(Math.PI/4))+8)%8;
}
export function escapeFire(s,dt,{cue,hit}){
 const q=s.bunker,p=s.p;
 q.t+=dt;
 for(const [i,n] of crew.entries()){
  q.lock??=[];
  if(q.t>=q.next[i]-.38&&!q.lock[i]){
   const face=Math.sign(p.x-n.x)||n.face,x=n.x+face*16,y=n.y-(i>1?31:37);
   q.lock[i]={x,y,a:Math.atan2(p.y-19-y,p.x-x)+(i%2?.04:-.04)};
  }
  if(q.t>=q.next[i]-.38)q.tells[i]=Math.max(0,q.next[i]-q.t);
  if(q.t<q.next[i])continue;
  const {x,y,a}=q.lock[i]??{x:n.x+n.face*16,y:n.y-35,a:0};
  q.bolts.push({x,y,vx:Math.cos(a)*(152+i*7),vy:Math.sin(a)*(152+i*7),age:0});
  q.next[i]+=2.55+i*.19;q.tells[i]=0;q.shotsFired++;q.lock[i]=null;
  cue('guard-shot');
 }
 for(const b of q.bolts){
  const ox=b.x,oy=b.y;b.age+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
  const vx=b.x-ox,vy=b.y-oy,k=clamp(((p.x-ox)*vx+(p.y-19-oy)*vy)/(vx*vx+vy*vy||1),0,1);
  if(!p.ko&&Math.hypot(ox+vx*k-p.x,oy+vy*k-(p.y-19))<9&&hit(14)){b.spent=true;q.lastHit={x:p.x,y:p.y,t:q.t};}
 }
 q.bolts=q.bolts.filter(b=>!b.spent&&b.age<2.6&&b.x>-14&&b.x<334&&b.y>33&&b.y<237);
}
