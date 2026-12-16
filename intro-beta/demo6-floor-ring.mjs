// Canvas projection of the native Demo 6 emissive torus: identical yellow,
 // alpha and 8% pulse, with the minor axis set by the current camera.
export function paintDemo6FloorRing(g,{x,y,rx,ry,t,active=false}){
 const pulse=1+Math.sin(t*7)*.08;
 g.save();g.globalAlpha*=active?.90:.68;
 g.beginPath();g.ellipse(x,y,rx*pulse,ry*pulse,0,0,2*Math.PI);
 g.lineWidth=Math.max(1.4,rx*.091);g.strokeStyle='#fad114';g.stroke();
 g.restore();
}
