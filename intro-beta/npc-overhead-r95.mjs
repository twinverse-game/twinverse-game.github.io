const shape=(g,p,c)=>{g.beginPath();g.moveTo(...p[0]);for(const a of p.slice(1))g.lineTo(...a);g.closePath();g.fillStyle=c;g.fill()};
const disc=(g,x,y,a,b,c)=>{g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=c;g.fill()};
const coats={
 pilot:{ink:'#211c33',cloth:'#ad6c54',light:'#e39466',fold:'#77454a',pants:'#503f56',cap:'#f4bd87',capHi:'#ffe0aa',skin:'#e3ae83',eye:'#a0f4dc'},
 visitor:{ink:'#272036',cloth:'#50698a',light:'#85a2c6',fold:'#394b72',pants:'#343450',cap:'#af8abd',capHi:'#d7addb',skin:'#af8abd',eye:'#f1b3ec'},
};
export function drawNpcBody(g,p,theta,phase,moving,kind='civilian',id=0,held=false){
 const s=moving?Math.sin(phase):0,c=moving?Math.cos(phase):0;
 const j=kind==='pilot'?.65:kind==='visitor'?-.6:kind==='ginetto'?2.1:0;
 const a=held?1.55:-s*2.35,b=s*2.35,l=4+s*3.1,r=4-s*3.1;
 const left=-4.15-.42*Math.abs(s),right=4.15+.42*Math.abs(s);
 const headY=-12.85-.40*Math.abs(c), headX=.25*s;
 g.save();g.rotate(theta);
 // One continuous external ink contour: shoulders, wrists, hips, legs and head.
 const body=[[-4.5,-12.1],[-6.6-j,-11.2],[-8.3-j,-9.6],[-9.6-j,-6+a*.65],[-9.8-j,-3+a],[-8.7-j,-1.4+a],[-7.05,-1.65+a],[-6.35,-4.05+a],[-6,-.9],[left-2.25,l-1.6],[left-2.15,l+.47],[left+1.65,l+.6],[left+2.25,l-1.5],[-1.2,-.55],[1.2,-.55],[right-2.25,r-1.5],[right-1.65,r+.6],[right+2.15,r+.47],[right+2.25,r-1.6],[6,-.9],[6.35,-4.05+b],[7.05,-1.65+b],[8.7+j,-1.4+b],[9.8+j,-3+b],[9.6+j,-6+b*.65],[8.3+j,-9.6],[6.6+j,-11.2],[4.5,-12.1],[4.8,headY-1.8],[3.3,headY-4.45],[0,headY-5.3],[-3.4,headY-4.4],[-4.8,headY-1.8]];
 shape(g,body,p.ink??'#202023');
 for(const [side,v,end,foot] of [[-1,a,l,left],[1,b,r,right]]){
  const half=(pts)=>pts.map(([x,y])=>[x*side,y]);
  shape(g,half([[1,-3],[5.3,-4],[5.1,-.6],[Math.abs(foot)+1.4,end-.8],[Math.abs(foot)-1.4,end-.7],[1.5,-.4]]),p.pants);
  shape(g,half([[Math.abs(foot)-1.5,end-.95],[Math.abs(foot)+1.45,end-.95],[Math.abs(foot)+1.53,end-.04],[Math.abs(foot)-1.3,end+.03]]),p.pantsHi??p.light);
  shape(g,half([[4.4,-10.65],[7.35+j,-9.5],[8.6+j,-6+v*.65],[8.65+j,-3.95+v],[7.08,-3.85+v],[6.16,-6+v*.5],[5.1,-4]]),side<0?p.light:p.fold);
  shape(g,half([[7.1,-3.75+v],[8.85+j,-3.85+v],[8.98+j,-2.62+v],[8.53+j,-2.18+v],[7.4,-2.25+v]]),p.skin);
 }
 shape(g,[[-6.55,-10.75],[-3.65,-11.85],[3.72,-11.85],[6.5,-10.7],[7.05,-8.25],[5.72,-4.12],[5.1,-2.72],[2.5,-2.3],[-4.8,-2.65],[-5.65,-3.8],[-7.1,-8.05]],p.cloth);
 shape(g,[[-6.2,-9.72],[-3.55,-10.27],[-2.2,-8.4],[-3.8,-5.75],[-5.55,-5.2]],p.light);
 shape(g,[[3,-9.94],[6.1,-9.28],[5.25,-5.08],[2.2,-3.17],[-1.1,-3.11],[.9,-4.24]],p.fold);
 shape(g,[[-.55,-8.3],[.08,-8.27],[.42,-3.49],[-.37,-3.52]],p.fold);
 if(kind==='giulio'){
  for(const z of [-1,1])shape(g,[[z*3.1,-10.05],[z*6.28,-9.69],[z*7.35,-8.63],[z*3.9,-8.68]],'#355a9e');
  shape(g,[[-7.55,-6.1+a*.48],[-8.75,-6.55+a*.55],[-8.6,-5.22+a*.74],[-7.45,-4.98+a*.67]],'#2755a8');
 }
 if(kind==='ginetto'){
  g.font='bold 5px sans-serif';g.textAlign='center';g.fillStyle='#153979';g.fillText('05',0,-4.55);
  shape(g,[[-8.1,-6.35+a*.55],[-10.15,-7.3+a*.6],[-10.15,-6.15+a*.65],[-7.8,-5.13+a*.7]],'#284a93');
  shape(g,[[3.66,-3.45],[4.15,-3.08],[4.59,-1.47],[4.04,-.9],[3.73,-1.25],[4.04,-1.62]],'#bac0c7');
 }
 if(kind==='pilot')shape(g,[[-5.9,-8.4],[-3.3,-8.3],[-3.1,-7.42],[-5.75,-7.5]],p.eye);
 disc(g,headX,headY,4.12,4.18,p.cap);
 shape(g,[[headX-3.68,headY-1.5],[headX-2.5,headY-3.22],[headX+.8,headY-3.75],[headX+3.1,headY-2.45],[headX+1.7,headY-1.07],[headX-1.5,headY-.62]],p.capHi);
 if(kind==='visitor'){
  for(const sign of [-1,1])shape(g,[[sign*2.6,-14.5],[sign*4.4,-19],[sign*6.2,-19.8],[sign*6.35,-18.48],[sign*4.8,-17.5],[sign*3.7,-14.1]],p.cap);
 }
 if(kind==='civilian'&&(id===0||id===2))shape(g,[[-3.2,headY-2.7],[-2.5,headY-4.44],[2.25,headY-4.44],[3.5,headY-2.6],[1.6,headY-1.83],[-1.8,headY-1.83]],p.capHi);
 if(p.eye)shape(g,[[-2.6,headY+1.4],[2.5,headY+1.4],[2.25,headY+2.28],[-2.3,headY+2.28]],p.eye);
 g.restore();
}
export function drawLuduboNpc(g,kind,x,y,t,f,moving,dx=0,dy=-1){
 g.save();g.translate(x,y);
 disc(g,0,2,10,3,'#151225a8');
 if(kind==='drone'){
  const bob=Math.sin(t*3)*2;
  g.translate(0,bob);g.rotate(Math.sin(t*2.1)*.08);
  disc(g,0,-10,11,7,'#75fbff24');
  shape(g,[[-11,-8],[-9,-10],[-5,-16],[5,-16],[9,-10],[11,-8],[9,-5],[4,-4],[-5,-4],[-9,-5]],'#273054');
  shape(g,[[-8,-8],[-4,-14],[4,-14],[8,-8],[5,-6],[-5,-6]],'#456883');
  shape(g,[[-5,-11],[5,-11],[4,-9],[-4,-9]],'#b2ffef');
  if(Math.sin(t*4)>0)disc(g,0,-10,1.3,1.3,'#fff0ad');
 }else{
  const face=Math.atan2(dx||(!dy?f:0),-dy);
  g.translate(0,-1);
  // Rotation is about the trunk, never around a sliding foot.
  g.translate(0,-8);g.scale(1.02,.92);
  g.translate(0,8);drawNpcBody(g,coats[kind]??coats.visitor,face,t*15,moving,kind);
 }
 g.restore();
}
