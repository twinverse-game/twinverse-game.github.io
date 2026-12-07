import {hitDamage} from './evy-balance.mjs?v=r45';
// Fictional arena kit. All timing values are arcade animation beats, not real equipment data.
export const alienGear=Object.freeze({
 pod:{label:'Modulo al plasma',type:'shot',pose:'heavy',uses:2,damage:hitDamage('evy','heavy'),reach:158,radius:14,velocity:191,active:.23,end:.62},
 bone:{label:'Blaster a lisca',type:'shot',pose:'light',uses:4,damage:hitDamage('evy','light'),reach:112,radius:10,velocity:214,active:.105,end:.30},
 rod:{label:'Mazza da manutenzione',type:'swing',pose:'blunt',uses:4,damage:hitDamage('evy','blunt'),reach:52,radius:20,active:.205,end:.48},
 shard:{label:'Lama di vetro cosmico',type:'swing',pose:'blade',uses:4,damage:hitDamage('evy','blade'),reach:57,radius:17,active:.135,end:.34}
});
export const gearByOwner=Object.freeze({raptor:'pod',shark:'bone'});
export const fragmentNear=(p,q)=>Math.abs(p.x-q.x)<=31&&Math.abs(p.y-q.y)<=23;
export function gearTarget(s){
 const p=s.p;
 if(s.stage==='boarding'){
  if(!s.fragmentTaken&&fragmentNear(p,s.fragment))return {type:'fragment',item:s.fragment};
  if(s.fragmentTaken&&fragmentNear(p,s.berth))return {type:'board',item:s.berth};
 }
 if(!['fight','boarding'].includes(s.stage)||p.held)return p.held&&s.stage==='fight'?{type:'use',item:p.held}:null;
 const item=s.loot.filter(q=>q.status==='ground'&&fragmentNear(p,q)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
 return item?{type:'pickup',item}:null;
}
export function disarm(s,e){
 if(!e.armed)return null;
 const id=gearByOwner[e.id],cfg=alienGear[id];
 if(!cfg)return null; // Pyoverskj's exoskeleton is permanent, not loot.
 e.armed=false;
 const q={id,owner:e.id,uses:cfg.uses,x:e.x,y:e.y,status:'ground',fall:.26};
 s.loot.push(q);return q;
}
export function paintGear(g,id,x,y,scale=1,face=1,rot=0){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(scale*face,scale);g.rotate(rot);
 const path=(fill,p,edge='#181725')=>{g.beginPath();for(const [i,[x,y]] of p.entries())i?g.lineTo(x,y):g.moveTo(x,y);g.closePath();g.fillStyle=fill;g.fill();g.strokeStyle=edge;g.lineWidth=1;g.stroke();};
 const dot=(c,x,y,w,z=1)=>{g.fillStyle=c;g.fillRect(x,y,w,z);};
 if(id==='pod'){
  path('#655066',[[-13,-3],[-9,-6],[8,-6],[14,-3],[15,3],[8,6],[-8,4],[-14,1]]);
  path('#929584',[[-10,-4],[-5,-6],[5,-5],[6,-2],[-7,-1]],'#4b4455');dot('#332a45',-8,3,4,3);
  path('#9a4f6b',[[7,-5],[13,-4],[15,-1],[14,3],[8,5],[6,2],[6,-2]]);
  dot('#fad19b',10,-2,4,2);dot('#fff4ca',12,-2,2);
 }else if(id==='bone'){
  path('#c9bd9b',[[-11,-2],[-7,-5],[-3,-4],[1,-1],[12,-2],[14,0],[12,2],[2,2],[0,6],[-3,5],[-1,1],[-8,2]]);
  dot('#f6e8bc',1,-2,12);for(let i=0;i<4;i++){dot('#a3a885',2+i*2,0,1,3-i%2);}
  dot('#793f64',-2,2,2,2);dot('#523c51',-8,-2,3,2);
 }else{
  path('#536b7d',[[-12,-3],[-6,-6],[-2,-5],[0,-3],[8,-6],[12,-2],[9,0],[10,4],[5,6],[1,4],[-4,5],[-11,1]]);
  path('#889ca0',[[-9,-2],[-5,-4],[0,-2],[6,-4],[9,-4],[7,0],[0,2],[-6,1]],'#435e71');
  dot('#bdf6ce',1,-2,5,2);dot('#9177ac',-6,1,4,2);dot('#ede1ae',8,-3,2);
 }
 g.restore();
}
