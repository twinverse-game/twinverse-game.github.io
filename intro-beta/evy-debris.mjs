const rand=i=>{const x=Math.sin(i*12.9898+37.12)*43758.5453;return x-Math.floor(x);};
export function arenaDebris(){return {clock:0,next:2.1,id:0,rocks:[]};}
export function stepArenaDebris(q,dt,player,enemies,{hit,hurt,sound}){
 q.clock+=dt;
 if(q.clock>=q.next){
  const i=++q.id;
  // Alternate a threat near Evy with one near an active rival, never tracking after the warning starts.
  const alive=enemies.filter(e=>e.hp>0);
  const target=i%2&&alive.length?alive[i%alive.length]:player;
  const x=Math.max(26,Math.min(295,target.x+(rand(i+25)-.5)*15));
  const y=Math.max(7,Math.min(45,target.y+(rand(i+40)-.5)*9));
  q.rocks.push({x,y,from:rand(i+91)>.5?1:-1,t:0,land:.96,r:13+i%3});
  q.next+=Math.max(1.37,2.1-q.clock*.022);
 }
 for(const r of q.rocks){
  r.t+=dt;
  if(r.t<r.land||r.hit)continue;
  r.hit=true;
  const near=who=>Math.hypot(who.x-r.x,(who.y-r.y)*1.44)<=r.r;
  sound();
  if(near(player))hit(13,{x:r.x});
  for(const e of enemies)if(e.hp>0&&near(e))hurt(e,11);
 }
 q.rocks=q.rocks.filter(r=>r.t<r.land+.40);
}
