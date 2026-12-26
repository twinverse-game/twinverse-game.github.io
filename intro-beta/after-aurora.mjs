import {AURORA,AFTER_SPAWN,OFFICE,streetGuide} from './fonte-viva-story-r132.mjs?v=r138';
// Story aftermath dressing on the real road/sidewalks, with no replaced street.
export const workDoor=OFFICE;
export const afterAuroraSpawn=AFTER_SPAWN;
export const streetDamage=Object.freeze([
 {id:'macerie-aurora',kind:'object',x:-139.0,z:-169.35,w:1.55,d:.90},
 {id:'faglia-incrocio',kind:'object',x:-150.0,z:-174.65,w:2.1,d:1.05},
 {id:'macerie-marciapiede',kind:'object',x:-161.5,z:-174.3,w:1.25,d:.75},
 {id:'ringhiera-ufficio',kind:'object',x:-132.7,z:-164.50,w:1.15,d:.65}
].map(x=>Object.freeze({...x,minX:x.x-x.w/2,maxX:x.x+x.w/2,minZ:x.z-x.d/2,maxZ:x.z+x.d/2})));
export const aftermathPaths=Object.freeze([]);
export const aftermathAggression=.80;
export function getAftermathRoles(n=aftermathPaths.length,rng=Math.random){
 const yes=Math.round(n*aftermathAggression),roles=Array.from({length:n},(_,i)=>i<yes?'counter':'flee');
 for(let i=roles.length-1;i>0;i--){const j=Math.min(i,Math.floor(rng()*(i+1)));[roles[i],roles[j]]=[roles[j],roles[i]];}
 return roles;
}
export function approachGuide(p){return streetGuide(p,workDoor,'office');}

export function createAfterAurora(B,scene,town,{minimal=false}={}){
 const root=new B.TransformNode('Dopo l’Aurora · strada e ingresso ufficio',scene);root.parent=town.root;
 const M=B.MeshBuilder, C=x=>B.Color3.FromHexString(x);
 const mat=(name,color,light=null)=>{const a=new B.StandardMaterial(name,scene);a.diffuseColor=C(color);if(light)a.emissiveColor=C(light);a.specularColor=B.Color3.Black();a.backFaceCulling=false;return a;};
 const rock=mat('Aurora · cemento freddo','#747175'),chip=mat('Aurora · mattone','#77534e'),cut=mat('Aurora · fondo della faglia','#211e24','#19161a'),lip=mat('Aurora · bordo slabbrato','#504b51'),iron=mat('Aurora · ferro torto','#3e4544'),wood=mat('Aurora · frammenti di assi','#94795e'),red=mat('Aurora · nastro sporco','#994e58','#3c1822');
 const batches=new Map(),foreground=new B.TransformNode('Via Nikola Tesla · facciata davanti alla camera',scene);foreground.parent=root;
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
 scar([[-145.2,-173.0],[-143.1,-172.65],[-141.6,-173.05],[-139.8,-172.35],[-138.5,-172.4],[-136.2,-171.3],[-134.25,-171.15]]);
 scar([[-151.3,-174.45],[-150.5,-174.7],[-149.7,-174.1],[-148.1,-173.6],[-147.4,-173.0]]);
 const soot=mat('Aurora · ombra dei detriti','#252527');
 for(const [x,z] of [[-139.5,-171.0],[-152.0,-175.2],[-134.5,-166.2],[-130.3,-165.0]]){
  box('Cenere radente',soot,x,.057,z,1.7,.012,.51,rng()*Math.PI);
  for(let k=0;k<8;k++)box('Scheggia d’intonaco',k%2?rock:chip,x+(rng()-.5)*2.5,.12,z+(rng()-.5)*1.5,.06+rng()*.14,.06,.10+rng()*.18,rng()*Math.PI,.4);
 }
 // The office door/sign belongs to the existing OSM building facade.
 const light=new B.PointLight('Riflesso di un lampione guasto',new B.Vector3(AURORA.x-3.9,3.9,AURORA.z-1.55),scene);light.diffuse=C('#eeb8ae');light.range=10;light.intensity=.22;light.setEnabled(false);
 for(const [m,list] of batches){if(list.length<2)continue;const q=B.Mesh.MergeMeshes(list,true,true);if(q){q.parent=root;q.material=m;q.isPickable=false;}}
 let clock=0;
 function set(on){root.setEnabled(on);light.setEnabled(on);clock=0;}
 function update(dt){clock+=dt;if(!minimal)light.intensity=.18+.055*Math.sin(clock*1.3)+(.025*Math.sin(clock*6.2));}
 set(false);
 return {root,set,update,setForegroundHidden:hidden=>foreground.setEnabled(!hidden)};
}
