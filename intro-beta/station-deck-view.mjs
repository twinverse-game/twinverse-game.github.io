// Look inward from the outer approach deck. The rail is foreground; the
// visible hull is the near arc, projected from the camera standing beside it.
export const ringProjection=Object.freeze({radius:440,eyeRadius:544,focal:153,horizon:236});
export function projectRim(a,r=ringProjection.radius,y=143){
 const {eyeRadius,focal,horizon}=ringProjection;
 const z=eyeRadius-r*Math.cos(a);
 return [155+focal*r*Math.sin(a)/z,horizon-focal*y/z];
}
const runs=[[-1.16,-.50],[-.478,-.20],[-.145,.122],[.151,.337],[.42,.70],[.723,1.14]];
const breaches=[[-.247,0],[-.171,1],[.058,2],[.134,3],[.223,4],[.376,5]];
const fl=x=>{const y=Math.sin(x*63.173+2.8)*19781.53;return y-Math.floor(y)};
const trace=(a,b,r,y)=>{
 const len=Math.max(2,Math.ceil((b-a)*23));
 return Array.from({length:len+1},(_,i)=>projectRim(a+(b-a)*i/len,r,y));
};
export function drawDeckRim(g,{poly,rect,flash,shard,reduced},time){
 // Thin atmosphere-free silhouette behind the lit girder. Never draw the
 // far semicircle: it sits behind this near hull from this deck's sight line.
 for(const [j,[a,b]] of runs.entries()){
  const roof=trace(a,b,440,148),inside=trace(a,b,407,148),skirt=trace(a,b,440,130);
  poly('#31344e',[...roof,...inside.slice().reverse()],'#202137',1.25);
  poly(j%2?'#52425e':'#42516c',[...roof,...skirt.slice().reverse()],'#202137',1.25);
  poly(null,trace(a,b,440,145),j%2?'#ac719d':'#7da1b3',1.35);
  poly(null,trace(a,b,440,133),'#635475',1.2);
  for(let u=a+.027;u<b-.016;u+=.037){
   const x=projectRim(u,440,143),y=projectRim(u,440,134),v=projectRim(u,414,148);
   poly(null,[v,x,y],'#202335',1);
   const p=projectRim(u+.007,440,138);
   rect(Math.sin(u*287)>.6?'#f68f79':j%3?'#8ed0e2':'#cf84c7',p[0],p[1],1.9,1);
  }
  for(const [k,theta] of [a,b].entries()){
   const p=projectRim(theta,440,139);
   poly('#27243a',[p,[p[0]+(k?1:-1)*10,p[1]-3],[p[0]+(k?1:-1)*5,p[1]+4],[p[0],p[1]+3]],'#94647b');
  }
 }
 for(const [theta,i] of breaches){
  const [x,y]=projectRim(theta,436,144);
  const cycle=1.64+fl(i)*.78,age=((time+i*.42+.11)%cycle)/(i%2?1.13:1.05);
  const size=15+11*fl(i+17);
  flash(x,y,age,size,i%3===0?'rift':i%3===1?'amber':'pale');
  if(age<1)for(let k=0;k<(reduced?2:5);k++){
   const a=fl(k+i*5+19)*Math.PI*2,r=age*(11+fl(k+i*7)*27);
   g.save();g.globalAlpha=(1-age)*.8;
   shard(x+Math.cos(a)*r,y+Math.sin(a)*r,1.6+fl(k+i*11)*2.8,a+age*2,k%2?'#e59c75':'#7c729a');
   g.restore();
  }
 }
}
