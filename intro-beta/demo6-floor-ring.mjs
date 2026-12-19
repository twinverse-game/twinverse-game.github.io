// Canonical floor marker from the native Demo 6 emissive torus.
// Fixed cameras supply screen-space axes; a 3D floor camera can project each sample.
export function paintDemo6FloorRing(g,{x,y,rx,ry,t,active=false,reduced=false,opacity=1,project}) {
 const pulse=reduced?1:1+Math.sin(t*7)*.08;
 g.save();
 const alpha=g.globalAlpha*opacity;
 g.globalAlpha=alpha*(active?.90:.68);
 g.beginPath();
 if(project){
  for(let i=0;i<32;i++){
   const k=i*Math.PI/16,[u,v]=project(Math.cos(k)*pulse,Math.sin(k)*pulse);
   if(i===0)g.moveTo(u,v);else g.lineTo(u,v);
  }
  g.closePath();
 }else g.ellipse(x,y,rx*pulse,ry*pulse,0,0,2*Math.PI);
 g.lineWidth=Math.max(1.25,Math.min(3.2,rx*.091));g.strokeStyle='#fad114';g.stroke();
 if(active){
  const front=project?Math.max(project(0,-pulse)[1],project(0,pulse)[1]):y+ry*pulse;
  g.globalAlpha=alpha;paintDemo6RingGlyph(g,x,front+4);
 }
 g.restore();
}
export function paintDemo6RingGlyph(g,x,y){
 g.save();g.font='bold 10px ui-monospace,monospace';
 g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 g.lineWidth=2.2;g.strokeStyle='#221b2e';g.strokeText('A',x,y+.5);
 g.fillStyle='#fff2ba';g.fillText('A',x,y+.5);g.restore();
}
