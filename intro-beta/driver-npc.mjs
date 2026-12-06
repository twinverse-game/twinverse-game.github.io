/** Original low-resolution overhead civilian art for weekday traffic. */
const P=[
 {cloth:'#52635c',light:'#7c8c79',fold:'#374646',pants:'#5c5a51',pantsHi:'#848071',cap:'#46494d',capHi:'#666872',skin:'#bd997d'},
 {cloth:'#665562',light:'#907780',fold:'#483c4a',pants:'#424c57',pantsHi:'#62717a',cap:'#56483f',capHi:'#826957',skin:'#b78469'},
 {cloth:'#68634f',light:'#998969',fold:'#464536',pants:'#454951',pantsHi:'#676e79',cap:'#3d4b52',capHi:'#5e7176',skin:'#8e6559'},
 {cloth:'#5d667a',light:'#8291a3',fold:'#434556',pants:'#5d5851',pantsHi:'#857968',cap:'#453f3b',capHi:'#66564b',skin:'#cfab89'},
];
const SIZE=72;
const fill=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const poly=(g,pts,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.closePath();g.fill()};
function line(g,pts,c,w){
 g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.stroke();
}
function edged(g,pts,c,w=1.65){poly(g,pts,c);line(g,[...pts,pts[0]],'#202023',w);}
function leg(g,p,sign,step){
 const x=36+sign*5.7,y=42,bend=sign*(step<0?2.45:.95),foot=48+step*17,neck=y+(foot-y)*.57;
 const curve=[[x,y],[x+bend*.7,neck],[x+bend,foot]];
 line(g,curve,'#222225',8);line(g,curve,p.pants,6.2);
 line(g,[[x-1.6,y+.5],[x+bend*.7-1.45,neck],[x+bend-1.35,foot]],p.pantsHi,1.30);
 const at=x+bend;
 edged(g,[[at-3.1,foot+1],[at-3.45,foot-4.3],[at-1.95,foot-7.9],[at+2,foot-7.9],[at+3.45,foot-4.2],[at+3.1,foot+1]],'#44433e',1.45);
 line(g,[[at-2.1,foot-6.2],[at+2.10,foot-6.2]],'#a1957d',1.05);
 line(g,[[at-1,foot-3.8],[at+1.4,foot-4.1]],'#797268',.85);
}
function sleeve(g,p,x,sign,swing){
 const y=43+swing*5,px=x+sign*(2+Math.abs(swing)*1.25);
 const curve=[[x-sign*2,31],[x+sign*1.1,37+swing*2],[px,y]];
 line(g,curve,'#262528',7.4);line(g,curve,p.cloth,5.55);
 line(g,[[x-1,32],[x+.15,36+swing*2],[px-1.22,y-1.5]],p.light,.98);
 line(g,[[px-1.3,y-.3],[px+1.2,y-.5]],p.fold,2.2);
 edged(g,[[px-1.75,y+.85],[px-1.88,y+2.8],[px-.83,y+4.4],[px+1.27,y+4.05],[px+1.95,y+2.25],[px+1.55,y+.78]],p.skin,1.2);
}
function drawPose(g,p,frame,dir,id){
 const cycle=frame?Math.sin((frame-.32)*Math.PI*2/8):0;
 g.save();g.translate(SIZE/2,SIZE/2);g.rotate(dir*Math.PI/4);g.translate(-SIZE/2,-SIZE/2);
 if(cycle>=0){leg(g,p,1,-cycle);leg(g,p,-1,cycle);}else{leg(g,p,-1,cycle);leg(g,p,1,-cycle);}
 sleeve(g,p,22,-1,-cycle);sleeve(g,p,50,1,cycle);
 const jacket=[[20,34],[23,29],[30,25],[42,25],[49,29],[52,34],[49,40],[44,46],[28,46],[23,41]];
 edged(g,jacket,p.cloth,2.05);
 poly(g,[[22,33],[27,29],[31,29],[29,34],[26,36],[23,38]],p.light);
 poly(g,[[42,28],[47,30],[50,34],[47,39],[43,38],[42,34]],p.fold);
 line(g,[[29,26.8],[33,29],[36,31],[39.5,29.3],[43.7,27.75]],p.fold,3);
 line(g,[[35.8,31],[35.8,44.1]],p.fold,1.33);
 line(g,[[36.9,32],[36.9,43]],p.light,.78);
 line(g,[[27,39],[30,39],[30.5,42.5]],p.fold,1.45);
 line(g,[[45,40],[42.2,40],[41.9,42.5]],p.light,1.02);
 line(g,[[27,44],[31,45],[40,45],[46,44]],p.fold,1.52);
 fill(g,40.5,33.2,3.8,1.35,'#9b8d72');
 // Cap, knit hat or short hair distinguished by the palette's seam.
 g.translate(0,-Math.abs(cycle)*.38);
 poly(g,[[26.2,29],[25.7,31],[27.5,33],[29.1,31.2],[28,29]],p.skin);
 poly(g,[[45,29.2],[46.9,30.5],[46.1,32.7],[44.2,32.7],[44,30.3]],p.skin);
 const crown=[[27,25],[29,22],[33,20.2],[38,20],[42.8,22],[45,24.8],[45.1,30],[42.8,33.6],[39,35.6],[33,35.7],[29.3,33.9],[27,30.5]];
 edged(g,crown,p.cap,1.65);
 poly(g,[[27.75,26],[29.9,23],[33.5,21.5],[38,21],[42.1,22.9],[43.7,25.1],[41.5,27.7],[36,28.2],[30.2,27.4]],p.capHi);
 if(id===0||id===2){
  edged(g,[[30,23],[29.35,21.2],[32.5,18.3],[37.4,17.35],[41.3,19],[42,21.6],[38.8,23.2],[33.4,23.6]],p.capHi,1.04);
  line(g,[[33.1,22.2],[36.1,21.2],[38.4,22.1]],p.cap,.85);
 }else{
  for(const [a,b,n] of [[30,24,2.1],[33.1,22.5,1.8],[36.5,23,2.2],[39.9,24,2],[31,28.2,1.6],[38.7,30.1,2.5]])fill(g,a,b,n,1.2,p.cap);
 }
 line(g,[[32,33.2],[36.6,34.4],[41.2,33.1]],p.capHi,.85);
 g.restore();
}
const palette=(v)=>{
 if(typeof v==='number'&&Number.isFinite(v))return (Math.trunc(v)%P.length+P.length)%P.length;
 let h=0;for(const c of String(v??''))h=(Math.imul(h,31)+c.charCodeAt(0))|0;
 return (h%P.length+P.length)%P.length;
};
export function createDriverNpc(B,scene){
 const tex=new B.DynamicTexture('Conducente · pixel art',{width:SIZE,height:SIZE},scene,false,B.Texture.NEAREST_SAMPLINGMODE);tex.hasAlpha=true;
 const m=new B.StandardMaterial('Conducente · pixel art',scene);
 m.diffuseTexture=tex;m.useAlphaFromDiffuseTexture=true;m.emissiveColor=B.Color3.White();m.disableLighting=true;m.backFaceCulling=false;m.specularColor=B.Color3.Black();m.alphaCutOff=.42;m.transparencyMode=1;
 const mesh=B.MeshBuilder.CreatePlane('Conducente dall’alto',{size:2.46},scene);
 mesh.rotation.x=Math.PI/2;mesh.material=m;mesh.isPickable=false;
 let last=null,travel=0,dir=0,key='';
 function setEnabled(on){mesh.setEnabled(!!on);if(!on){last=null;travel=0;}}
 function update(pos,heading,moving,variant=0,pose='idle'){
  if(last){const delta=Math.hypot(pos.x-last.x,pos.z-last.z);if(moving&&delta<.9)travel+=delta;}
  last={x:pos.x,z:pos.z};
  if(heading&&Math.hypot(heading.x,heading.z)>1e-4)dir=(Math.round(Math.atan2(heading.x,heading.z)*4/Math.PI)+8)%8;
  const frame=moving?1+Math.floor(travel*8/1.82)%8:0,index=palette(variant);
  const next=dir+'|'+frame+'|'+index;
  if(next!==key){const g=tex.getContext();g.clearRect(0,0,SIZE,SIZE);g.imageSmoothingEnabled=false;drawPose(g,P[index],frame,dir,index);tex.update(true);key=next;}
  const stretch=pose==='strike'?1.13:pose==='windup'?.91:1;
  mesh.scaling.set(1/stretch,stretch,1);
  mesh.position.set(pos.x,pos.y??.24,pos.z);mesh.metadata={heading:dir,frame,variant:index,pose};
 }
 update({x:0,z:0},{x:0,z:1},false);setEnabled(false);
 return {mesh,update,setEnabled};
}
