// Fixed-seed, tapered arcs: a leader, lateral forks, and a delayed return stroke.
const unit=x=>Math.max(0,Math.min(1,x));
const hash=i=>{const x=Math.sin(81.79+i*127.1)*43621.72;return x-Math.floor(x);};
export function dimensionalBolt(g,{from,to,t=0,seed=1,reach=1,alpha=1,color='#b584ff',core='#fff1fa',width=2,reduced=false,forks=5}){
 if(reach<=0||alpha<=0)return;
 const [x,y]=from,dx=to[0]-x,dy=to[1]-y,len=Math.hypot(dx,dy);
 if(len<.1)return;
 const nx=-dy/len,ny=dx/len;
 const points=Array.from({length:15},(_,j)=>{
  const u=j/14,wig=(hash(seed+j*17)-.5)*(j%2?.28:.12)+(!reduced?Math.sin(t*18+j*2.7)*.014:0);
  const a=len*wig*Math.sin(Math.PI*u);
  return [x+dx*u+nx*a,y+dy*u+ny*a];
 });
 function trace(arr,k){
  const n=unit(k)*(arr.length-1),last=Math.floor(n);g.beginPath();g.moveTo(...arr[0]);
  for(let i=1;i<=last;i++)g.lineTo(...arr[i]);
  if(last<arr.length-1){const a=arr[last],b=arr[last+1],u=n-last;g.lineTo(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u);}
 }
 const original=g.globalAlpha;
 const stroke=(arr,k,amp,w)=>{
  if(k<=0||amp<=0)return;
  trace(arr,k);g.globalAlpha=original*alpha*amp*(reduced?.14:.24);g.strokeStyle=color;g.lineWidth=w*4.3;g.stroke();
  g.globalAlpha=original*alpha*amp*.74;g.lineWidth=w*1.65;g.stroke();
  g.globalAlpha=original*alpha*amp*.96;g.strokeStyle=core;g.lineWidth=Math.max(.45,w*.6);g.stroke();
 };
 g.save();g.lineJoin='miter';g.lineCap='butt';
 stroke(points,reach,1,width);
 for(let j=0;j<forks;j++){
  const index=Math.min(12,2+Math.floor(j*10/forks)),p=points[index],side=j%2?1:-1;
  const length=len*(.085+hash(seed+j+39)*.18),k=unit((reach-index/14)*5);
  const branch=Array.from({length:6},(_,i)=>{
   const u=i/5,v=length*u,a=v*side*(.83+(hash(seed+j*23+i+71)-.5)*.51);
   return [p[0]+dx/len*v*.54+nx*a,p[1]+dy/len*v*.54+ny*a];
  });
  stroke(branch,k,.50,width*(.49-j*.025));
  if(j%2===0&&k>.56){const p1=branch[3],p2=branch[4];stroke([p1,[p2[0]-dx*.023+nx*side*length*.28,p2[1]-dy*.023+ny*side*length*.28]],(k-.56)*2.3,.46,width*.32);}
 }
 g.restore();
}
