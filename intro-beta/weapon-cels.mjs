import {paintGear} from './alien-equipment.mjs?v=r45';
const gearKeys=['pod','bone','brace','shard','rod'];
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
// Frame-by-frame sockets measured on the unarmed 4x4 atlas. Coordinates use
// a 132px reference cell (bottom/foot at 123). Entries are [x,y,angle].
const onBody={
 raptor:{
  rear:[[54,44,-.16],[53,44,-.16],[57,46,-.20],[55,45,-.04],
        [53,49,-.13],[63,48,-.38],[62,47,-.15],[53,49,-.08],
        [52,46,-.06],[60,60,-.04],[62,46,-.38],[55,46,-.08],
        [53,46,-.09],[68,47,-.38],[65,75,-.42],[69,103,0]],
  near:[[69,52,-.16],[68,50,-.13],[73,53,-.17],[68,52,-.07],
        [70,56,-.11],[76,54,-.34],[77,53,-.15],[71,57,-.09],
        [69,56,-.09],[77,61,-.03],[80,56,-.29],[71,56,-.07],
        [68,56,-.07],[84,59,-.34],[78,80,-.42],[78,106,0]]},
 shark:{
  near:[[36,67,.05],[43,67,0],[39,67,0],[41,66,.08],
        [36,72,-.10],[33,59,-.10],[24,54,-.02],[38,64,.10],
        [35,74,.06],[29,84,.34],[31,75,-.28],[38,72,.19],
        [35,73,.06],[34,71,-.25],[25,88,.43],[32,111,.18]]},
 squid:{
  rear:[[56,45,.85],[59,42,.95],[54,41,.93],[60,42,.79],
        [51,45,.80],[66,51,.93],[27,66,.22],[58,49,1.10],
        [53,43,.86],[50,66,1.0],[39,73,.45],[49,63,.62],
        [52,48,.81],[48,56,.56],[46,62,.70],[41,110,.20]],
  near:[[89,75,-.54],[86,74,-.70],[88,73,-.60],[96,74,-.55],
        [86,76,-.55],[88,78,-.59],[93,82,-.51],[89,76,-.61],
        [81,80,-.50],[100,68,-.46],[91,89,-.75],[93,66,-.42],
        [88,75,-.49],[94,64,-.42],[95,81,-.44],[91,111,-.22]]}
};
const owner={raptor:'pod',shark:'bone',squid:'brace'};
export function arcFrame(t,active,end){
 const contact=.06;
 return t<active*.48?0:t<active?1:t<Math.min(end,active+contact)?2:3;
}
export function equipmentFrames(){
 const atlas=new Image();atlas.src=new URL('./evy-weapon-objects.webp?v=r44',import.meta.url);
 function item(g,id,x,y,scale=1,face=1,theta=0){
  const k=gearKeys.indexOf(id);
  if(k<0)return;
  if(!atlas.complete||!atlas.naturalWidth){paintGear(g,id,x,y,scale*.73,face,theta);return;}
  g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale*face,scale);g.rotate(theta);
  g.drawImage(atlas,96*k,0,96,96,-42,-48,96,96);g.restore();
 }
 function alien(g,actor,row,col,x,y,size,depth){
  if(!actor.armed||!owner[actor.id])return;
  const s=onBody[actor.id][depth]?.[row*4+col];if(!s)return;
  const sign=actor.face>0?1:-1,mirror=sign>0?132-s[0]:s[0],k=size/132;
  const posX=x+(mirror-66)*k,posY=y+(s[1]-123)*k;
  const d=actor.id==='raptor'?.49:actor.id==='shark'?.47:.36;
  g.save();if(depth==='rear')g.globalAlpha*=.78;
  item(g,owner[actor.id],posX,posY,d*k,sign,s[2]);g.restore();
 }
 return {item,alien};
}
export function holdSpriteFrame(state,t){
 const m=state.attack;
 if(m?.key==='gear')return [1,arcFrame(m.t,m.active,m.end)];
 if(state.moving)return [0,Math.floor(t*13)%4];
 return [0,0];
}
const heroSocket={
 // Positions are set against the complete authored poses (132px reference cell).
 light:[[80,74,.48],[81,72,.47],[82,72,.48],[79,76,.47],[82,53,.02],[86,47,-.15],[94,45,0],[86,47,-.08]],
 heavy:[[76,73,.58],[75,72,.63],[74,70,.51],[76,74,.58],[60,54,.05],[60,51,.01],[56,49,-.05],[60,52,.02]],
 blunt:[[80,68,.76],[81,69,.79],[84,69,.77],[83,66,.66],[76,74,.63],[52,39,-1.23],[106,82,.89],[87,73,.27]],
 blade:[[80,66,.38],[79,66,.30],[82,67,.34],[80,66,.40],[75,74,.42],[69,53,-.57],[104,39,-.27],[85,65,.53]]
};
export function evySocket(pose,row,col){
 return heroSocket[pose]?.[row*4+col]??[79,76,.2];
}
export function shotFrom(hero,pose){
 const [x,y,a]=evySocket(pose,1,2),size=91;
 const tip=(pose==='heavy'?29:13),face=hero.face??1;
 return {x:hero.x+face*((x-66)*size/132+tip*Math.cos(a)),y:hero.y,dy:(y-123)*size/132+tip*Math.sin(a)};
}
export function alienMuzzle(e){
 const s=onBody[e.id]?.near?.[(1+(e.variant??0))*4+2];
 if(!s)return {x:e.x,y:e.y,dy:-26};
 const k=(e.id==='raptor'?95:82)/132,sign=e.face>0?1:-1;
 const nozzle=e.id==='raptor'?17:13;
 return {x:e.x+sign*((66-s[0])*k+Math.cos(s[2])*nozzle),y:e.y,dy:(s[1]-123)*k+Math.sin(s[2])*nozzle};
}
