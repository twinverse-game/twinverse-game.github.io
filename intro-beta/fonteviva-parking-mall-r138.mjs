// La Fonte: observed double parking rows, traced as vector centre lines
// from regional 2024 orthophoto consultation. No aerial imagery is used in game.
const rows=[
 [[95,196],[451,146]],[[95,260],[465,203]],[[100,324],[466,265]],[[106,386],[480,330]],[[115,452],[487,395]],
 [[795,99],[1045,56]],[[800,158],[1055,115]],[[806,214],[1062,174]],[[815,280],[1075,238]],[[826,339],[1085,299]],
 [[510,259],[749,221]],[[525,320],[765,282]],[[536,384],[775,345]]
].map(a=>a.map(([u,v])=>[-660+u/4,927.5-v/4]));
export const MALL_STALLS=[];
for(const [row,[a,b]] of rows.entries()){
 const l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,nx=-uz,nz=ux;
 for(const side of [-1,1])for(let t=3.0;t<l-3;t+=2.50){
  const x=a[0]+ux*t+nx*side*2.85,z=a[1]+uz*t+nz*side*2.85;
  MALL_STALLS.push([x,z,nx*side,nz*side,'la-fonte-r138-'+row+'-'+side+'-'+Math.round(t*10),'w53455691','La Fonte',2.30,1.20,'perpendicular']);
 }
}
