/** TwinVerse: whole silhouettes from above, eight headings and eight
 * independent step poses per heading. All outlines are traced once from the
 * completed pose, never between shoulder, sleeve, forearm, or trouser parts. */
const size=72, frames=8, middle=size/2, TAU=2*Math.PI;
const canvas=(w=size,h=size)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const shape=(g,p,c)=>{
 g.beginPath();g.moveTo(...p[0]);
 for(const q of p.slice(1))q.length===2?g.lineTo(...q):g.quadraticCurveTo(...q);
 g.closePath();g.fillStyle=c;g.fill();
};
const oval=(g,c,x,y,rx,ry)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill();};
const line=(g,c,p,w)=>{g.beginPath();g.moveTo(...p[0]);for(const q of p.slice(1))g.lineTo(...q);g.strokeStyle=c;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.stroke();};
const suits={
 ignazio:{suit:'#8c7d68',blue:'#455052',shoe:'#3b3539',sole:'#e3cda9',skin:'#bd8162',light:'#e5ad86',ink:'#17161d',hair:'#33262a',curl:'#614645'},
 evy:{suit:'#56655a',blue:'#3c444b',shoe:'#45464d',sole:'#8d9190',skin:'#a96474',light:'#e0a1a1',ink:'#12131e',hair:'#552b65',curl:'#bb64b0'}
};
function leg(g,s,sign,hip,kick,kneeLift){
 const baseX=36+sign*5.2, footX=36+sign*(6.8+1.6*Math.abs(kick)), py=50-13.2*kick+kneeLift;
 const ky=(hip+py)*.5,kx=(footX+baseX)*.5+sign*1.1;
 shape(g,[[baseX-3.7,hip-4],[baseX+3.7,hip-4],[kx+3.6,ky],[footX+3.4,py+1],[footX-3.25,py+1],[kx-3.6,ky],[baseX-3.7,hip-4]],s.blue);
 line(g,s===suits.evy?'#778480':'#718185',[[baseX-1,hip+1],[kx-1,ky],[footX-1,py]],1.25);
 shape(g,[[footX-3.8,py+3],[footX-4.2,py-2],[footX-3,py-6,footX-1,py-7.5],[footX+3,py-7.2],[footX+4.4,py-5,footX+4.1,py+3]],s.sole);
 shape(g,[[footX-3.2,py+1],[footX-3.3,py-3],[footX-2,py-5.8,footX,py-6],[footX+2.7,py-5.7],[footX+3.2,py-3,footX+3.2,py+1]],s.shoe);
 line(g,s.sole,[[footX-1.6,py-3.5],[footX+1.7,py-3.4]],1.1);
 if(s===suits.evy)line(g,'#ae849d',[[footX-2.7,py+.5],[footX+2.5,py+.5]],.9);
}
function jacket(g,kind,s,sign,shoulderY,rotation,armKick){
 const shoulderX=36+sign*(kind==='evy'?12:10), bx=36+sign*(15.6+Math.max(0,armKick)*2.1),
       ex=36+sign*(16.7+Math.max(0,armKick)*1.6), by=41+armKick*4.2,ey=48+armKick*8.6;
 const torso=[[25,shoulderY+2],[36,shoulderY-3],[47,shoulderY+2],[51,36],[44,46],[28,46],[21,36]];
 if(sign===-1)shape(g,torso,s.suit);
 const upper=[[shoulderX-sign*3,shoulderY+1],[shoulderX+sign*4,shoulderY+1],[bx+sign*3.1,by-1],[bx+sign*2,by+3],[bx-sign*3,by+2],[bx-sign*3,by-2],[shoulderX-sign*3,shoulderY+1]];
 const fore=[[bx-sign*2.7,by-1],[bx+sign*3,by-1],[ex+sign*2.5,ey-1],[ex+sign*2.8,ey+4,ex,ey+5],[ex-sign*3.2,ey+4,ex-sign*3,ey+1]];
 shape(g,fore,s.skin);shape(g,upper,s.suit);
 return {torso,upper,bx,ex,by,ey};
}
function hair(g,kind,s,y,step){
 if(kind==='ignazio'){
  oval(g,s.skin,36,y+3,8.5,9);
  oval(g,s.skin,28,y+3,2,2.4);oval(g,s.skin,44,y+3,2,2.4);
  // Only short temple pieces; the camera never sees the full face.
  line(g,'#252029',[[28.5,y-1],[28.1,y-5],[31,y-6]],1.8);
  line(g,'#252029',[[43.5,y-1],[43.9,y-5],[41,y-6]],1.8);
  for(const [x,dy,rx,ry] of [[36,-1,8.7,7.8],[29,0,3.8,5],[42,0,3.8,5],[32,-6,3.5,3],[39,-5,4,4],[32,4,4.4,3.3],[40,4,4,3]])oval(g,s.hair,x,y+dy,rx,ry);
  for(const [x,dy,rx] of [[31,-3,2],[36,-5,2.2],[40,-1,1.8],[34,2,2],[40,3,1.7]])oval(g,s.curl,x,y+dy,rx,1.2);
 } else {
  for(const [i,x] of [27,30,34,38,42,45].entries()){
   const d=(i%2?1:-1)*step,tip= y+11+(i%3)*3;
   line(g,i%2?'#7c3d88':'#5d315f',[[x,y],[x+(x-36)*.30,y+7],[x+(x-36)*.50+d,tip]],4.7);
   line(g,i%2?'#c378ac':'#a65caa',[[x-.5,y+2],[x+(x-36)*.34,y+8],[x+(x-36)*.47+d,tip-1]],1.1);
  }
  oval(g,'#bb768d',36,y,8.8,9.1);oval(g,s.hair,36,y+2,9.2,7.5);
  shape(g,[[28.2,y-2],[29,y-8],[42,y-8],[44,y-6,43.6,y-2],[40,y-1],[31,y-1]],'#262139');
  line(g,'#b1e3e3',[[30,y-5],[35,y-6.2],[42,y-5]],2.25);line(g,'#f5c5ee',[[30.5,y-5.3],[34,y-6.1]],.9);
  for(const [x,dy] of [[31,2],[35,3.4],[39,3],[42,1.4],[33,7],[38,6]])oval(g,s.curl,x,y+dy,1.4,1);
 }
}
export function paintLeadPose(g,kind,frame){
 const s=suits[kind], a=frame<0?0:TAU*(frame+.32)/frames, stride=frame<0?0:Math.sin(a), bob=frame<0?0:Math.cos(a*2)*.75;
 const c=canvas(),p=c.getContext('2d');const hip=43+.45*bob, sy=27+bob;
 for(const sign of stride>0?[-1,1]:[1,-1])leg(p,s,sign,hip,sign*stride,-2.0*Math.max(0,sign*stride));
 // Overlay the shirt on all pants attachment points, then shade the completed
 // torso and both sleeves in a single clip. Texture traverses the shoulders.
 const parts=[jacket(p,kind,s,-1,sy,bob,stride),jacket(p,kind,s,1,sy,bob,-stride)];
 p.save();p.beginPath();
 for(const raw of [parts[0].torso,...parts.map(z=>z.upper)]){
  const area=raw.reduce((a,[x,y],i)=>{const [u,v]=raw[(i+1)%raw.length];return a+x*v-y*u;},0), contour=area<0?[...raw].reverse():raw;
  p.moveTo(...contour[0]);for(const q of contour.slice(1))p.lineTo(...q);p.closePath();
 }
 p.clip('nonzero');
 if(kind==='ignazio'){
  fill(p,'#958369',11,18,50,45);
  for(let x=14;x<62;x+=5){fill(p,'#463c39',x,18,1.9,45);fill(p,'#d7c09a',x+2.1,18,.75,45);}
  for(let y=21;y<61;y+=5){fill(p,'#322b32a5',11,y,50,1.5);fill(p,'#e0cba491',11,y+2,50,.8);}
 }else{
  fill(p,'#676e5f',10,18,52,48);
  for(const sign of [-1,1]){
   const x=36+sign*11;shape(p,[[x-3,sy],[x+5,sy+3],[x+5,sy+10],[x-3,sy+12]],'#838b82');
   line(p,'#a5a294',[[x-3,sy+2],[x+4,sy+5]],1.2);
  }
  shape(p,[[29,31],[43,31],[46,38],[42,45],[29,45],[27,38]],'#343b41');
  line(p,'#778581',[[29,34],[34,37],[39,37],[43,35]],1.35);
  line(p,'#a66a9b',[[29,43],[39,44],[44,41]],1);
 }
 p.restore();
 for(const {bx,ex,by,ey} of parts){
  line(p,kind==='evy'?'#9ca5a6':'#bfa17e',[[bx-1,by],[bx+1.4,by]],1.15);
  line(p,s.light,[[ex-.65,ey],[ex-.65,ey+2.6]],1.1);
 }
 if(kind==='ignazio')shape(p,[[31,26+bob],[42,26+bob],[41,34],[36,40],[31,34]],'#353033');
 else line(p,'#9b9e8d',[[31,27+bob],[41,27+bob]],1.6);
 hair(p,kind,s,25+bob,stride);
 // Composite the outer stroke from a single mask, never drawing internal
 // black edges between layers. The small negative spaces at either side of
 // the hips keep the swinging hands separate at game scale.
 const outline=canvas(),o=outline.getContext('2d');
 for(const [x,y] of [[-1.15,0],[1.15,0],[0,-1.15],[0,1.15],[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]])o.drawImage(c,x,y);
 o.globalCompositeOperation='source-in';fill(o,s.ink,0,0,size,size);
 g.drawImage(outline,0,0);g.drawImage(c,0,0);
}
export function makeLeadOverheadAtlas(kind){
 const cells=Array.from({length:frames+1},(_,i)=>{const a=canvas();paintLeadPose(a.getContext('2d'),kind,i-1);return a});
 const a=canvas(size*(frames+1),size*8),g=a.getContext('2d');g.imageSmoothingEnabled=false;
 for(let dir=0;dir<8;dir++)for(let f=0;f<cells.length;f++){
  g.save();g.translate(f*size+middle,dir*size+middle);g.rotate(dir*Math.PI*.25);
  g.drawImage(cells[f],-middle,-middle);g.restore();
 }
 return a;
}
