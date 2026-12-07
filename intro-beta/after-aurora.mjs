// Canon: there is an office after Aurora. This playable route ends at its door;
// the nature and cause of the damage are deliberately not explained.
export const workDoor=Object.freeze({x:7,z:8.25,label:'Ufficio',exit:Object.freeze({x:7,z:7.88}),park:Object.freeze({x:12,z:2.84})});
export const afterAuroraSpawn=Object.freeze({x:13,z:4.9});
export const streetDamage=Object.freeze([
 {id:'macerie-aurora',kind:'object',x:7.15,z:2.86,w:4.2,d:1.55},
 {id:'faglia-incrocio',kind:'object',x:-.4,z:1.8,w:3.85,d:2.75},
 {id:'macerie-marciapiede',kind:'object',x:-9.75,z:-3.86,w:2.3,d:1.10},
 {id:'ringhiera-ufficio',kind:'object',x:-19.62,z:-3.81,w:2.15,d:1.42}
].map(x=>Object.freeze({...x,minX:x.x-x.w/2,maxX:x.x+x.w/2,minZ:x.z-x.d/2,maxZ:x.z+x.d/2})));
export const aftermathPaths=Object.freeze([
 [[12.2,3.8],[16.9,3.8],.08,1.08],[[16.5,.9],[20.7,-.3],.19,1.18],
 [[9.5,-2.62],[6.02,-2.04],.08,1.17],[[4.8,4.52],[2.5,4.52],.22,1.12],
 [[2.3,-1.7],[-.80,-2.7],.52,1.16],[[-3.4,3.85],[-7.4,3.93],.41,1.22],
 [[-4.1,-.28],[-7.35,-1.22],.22,1.29],[[-9.5,1.0],[-13.5,1.1],.41,1.20],
 [[-12.5,-4.75],[-13.9,-4.78],.21,1.31],[[-17.9,-4.68],[-19.2,-4.70],.25,1.13]
]);
export const aftermathAggression=.80;
export function getAftermathRoles(n=aftermathPaths.length,rng=Math.random){
 const yes=Math.round(n*aftermathAggression),roles=Array.from({length:n},(_,i)=>i<yes?'counter':'flee');
 for(let i=roles.length-1;i>0;i--){const j=Math.min(i,Math.floor(rng()*(i+1)));[roles[i],roles[j]]=[roles[j],roles[i]];}
 return roles;
}
export function approachGuide(p){
 if(p.x>8.35&&p.z>5.72&&p.x<17.80)return {x:p.x,z:5.38};
 if(p.x>8.35&&p.z<5.13)return {x:p.x,z:5.38};
 if(p.x>8.35)return {x:7,z:5.38};
 return workDoor;
}

export function createAfterAurora(B,scene,town,{minimal=false}={}){
 const root=new B.TransformNode('Dopo l’Aurora · strada e ingresso ufficio',scene);root.parent=town.root;
 const M=B.MeshBuilder, C=x=>B.Color3.FromHexString(x);
 const mat=(name,color,light=null)=>{const a=new B.StandardMaterial(name,scene);a.diffuseColor=C(color);if(light)a.emissiveColor=C(light);a.specularColor=B.Color3.Black();a.backFaceCulling=false;return a;};
 const rock=mat('Aurora · cemento freddo','#747175'),chip=mat('Aurora · mattone','#77534e'),cut=mat('Aurora · fondo della faglia','#211e24','#19161a'),lip=mat('Aurora · bordo slabbrato','#504b51'),iron=mat('Aurora · ferro torto','#3e4544'),wood=mat('Aurora · frammenti di assi','#94795e'),red=mat('Aurora · nastro sporco','#994e58','#3c1822');
 const batches=new Map(),foreground=new B.TransformNode('Via Volta · facciata davanti alla camera',scene);foreground.parent=root;
 let cutawayPart=false;
 function box(label,m,x,y,z,w,h,d,yaw=0,tilt=0){
  const q=M.CreateBox(label,{width:w,height:h,depth:d},scene);q.material=m;q.position.set(x,y,z);q.rotation.set(tilt,yaw,tilt*.5);
  q.parent=cutawayPart?foreground:root;q.isPickable=false;
  if(cutawayPart)return q;
  if(!batches.has(m))batches.set(m,[]);batches.get(m).push(q);return q;
 }
 let seed=414;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 for(const [i,p] of streetDamage.entries()){
  box('Sottosuolo visibile '+i,cut,p.x,.051,p.z,p.w*.92,.038,p.d*.72,-.06);
  for(let j=0;j<20;j++){
   const x=(rng()-.5)*p.w*.86,z=(rng()-.5)*p.d*.81,h=.11+rng()*.39;
   box('Blocco di selciato',j%3?rock:chip,p.x+x,.08+h*.43,p.z+z,.20+rng()*.40,h,.16+rng()*.33,rng()*Math.PI,(rng()-.5)*.8);
  }
  for(const s of [-1,1]){
   const u=p.x+s*p.w*.43;
   box('Cavalletto inclinato',iron,u,.30,p.z-.07,.095,.60,.12,s*.30,s*.11);
   box('Traversa',wood,u,.46,p.z+.05,.72,.10,.11,s*.15,s*.16);
  }
  box('Nastro caduto',red,p.x,.17,p.minZ+.075,p.w*.69,.065,.09,.16,.11);
 }
 function scar(points){
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],w=.07+(i%3)*.035;
   const d=Math.hypot(u-x,v-z),yaw=Math.atan2(u-x,v-z);
   box('Bordo irregolare',lip,(x+u)/2+.05,.035,(z+v)/2,w+.09,.017,d+.045,yaw);
   box('Asfalto spaccato',cut,(x+u)/2,.048,(z+v)/2,w,.017,d+.055,yaw);
  }
 }
 scar([[11.2,1.8],[10.45,1.18],[9.33,1.65],[8.6,1.13],[7.1,1.8],[6.0,1.36],[5.16,1.62],[4.0,.90],[3.3,1.05],[2.3,1.70],[-.5,1.2]]);
 scar([[-1.42,-.34],[-2.25,-.53],[-3.0,-1.10],[-3.72,-.95],[-5.0,-1.78],[-6.2,-1.42],[-7.15,-2.27],[-7.95,-2.08],[-8.75,-3.0],[-10.6,-3.7],[-11.3,-3.08],[-12.42,-3.5]]);
 scar([[-2.1,2.4],[-3,2.7],[-3.5,3.45],[-4.5,3.31],[-5.1,4.30]]);
 const soot=mat('Aurora · ombra dei detriti','#252527');
 for(const [x,z] of [[5.3,.5],[-5.6,-2.7],[-14,2.55],[10.5,4.58]]){
  box('Cenere radente',soot,x,.057,z,1.7,.012,.51,rng()*Math.PI);
  for(let k=0;k<8;k++)box('Scheggia d’intonaco',k%2?rock:chip,x+(rng()-.5)*2.5,.12,z+(rng()-.5)*1.5,.06+rng()*.14,.06,.10+rng()*.18,rng()*Math.PI,.4);
 }
 // Facade plaque and an actual door on the existing Piazza 5 building.
 const glass=mat('Ufficio · vetro grigio','#354046','#253035'),frame=mat('Ufficio · alluminio','#92928a'),shade=mat('Ufficio · porta scura','#191f24');
 cutawayPart=true;
 box('Soglia di Piazza 5',rock,workDoor.x,.15,8.57,2.35,.17,.80);
 box('Porta ufficio',shade,workDoor.x,1.22,8.66,1.52,2.16,.124);
 for(const d of [-.69,0,.69])box('Divisione alluminio',frame,workDoor.x+d,1.32,8.58,.06,2.15,.048);
 for(const d of [-.36,.36])box('Vetro ingresso',glass,workDoor.x+d,1.51,8.56,.58,1.49,.045);
 box('Maniglia ufficio',frame,workDoor.x+.13,1.06,8.49,.13,.048,.12);
 cutawayPart=false;
 const sign=new B.DynamicTexture('UFFICIO / Piazza 5',{width:256,height:84},scene,false),ctx=sign.getContext();
 ctx.fillStyle='#25262a';ctx.fillRect(0,0,256,84);ctx.strokeStyle='#ccc3a7';ctx.strokeRect(4,4,248,76);
 ctx.font='bold 34px monospace';ctx.fillStyle='#eee4c6';ctx.textAlign='center';ctx.fillText('UFFICIO',128,39);
 ctx.font='18px monospace';ctx.fillText('PIAZZA 5',128,63);sign.update();
 const plaque=mat('Ufficio · targa fotografica','#ffffff','#aab0a6');plaque.diffuseTexture=sign;
 const board=M.CreateGround('Targa ufficio leggibile dall’alto',{width:2.36,height:.79},scene);board.parent=root;board.position.set(workDoor.x,.128,7.38);board.material=plaque;board.isPickable=false;
 const light=new B.PointLight('Riflesso di un lampione guasto',new B.Vector3(-3.9,3.9,-1.55),scene);light.diffuse=C('#eeb8ae');light.range=10;light.intensity=.22;light.setEnabled(false);
 for(const [m,list] of batches){if(list.length<2)continue;const q=B.Mesh.MergeMeshes(list,true,true);if(q){q.parent=root;q.material=m;q.isPickable=false;}}
 let clock=0;
 function set(on){root.setEnabled(on);light.setEnabled(on);clock=0;}
 function update(dt){clock+=dt;if(!minimal)light.intensity=.18+.055*Math.sin(clock*1.3)+(.025*Math.sin(clock*6.2));}
 set(false);
 return {root,set,update,setForegroundHidden:hidden=>foreground.setEnabled(!hidden)};
}
