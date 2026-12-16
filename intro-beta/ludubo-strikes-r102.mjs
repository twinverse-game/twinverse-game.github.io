/** Five hand-posed overhead cels for each strike, from the approved zenith art.
 * Facing and foot anchors match Lùdubo's movement sprite. */
const tile=72;
const sheets={};
if(typeof Image==='function')for(const kind of ['ignazio','evy']){
 const image=new Image();
 image.src=new URL(`./ludubo-strikes-${kind}-r102.webp`,import.meta.url).href;
 sheets[kind]=image;
}
const durations={punch:[.17,.30,.50,.72],kick:[.20,.34,.53,.76]};
export function luduboStrikeFrame(move,progress){
 const cuts=durations[move];
 if(!cuts||!Number.isFinite(progress))return -1;
 const i=cuts.findIndex(x=>progress<x);
 return i<0?4:i;
}
export function paintLuduboStrike(g,{kind,x,y,dx=0,dy=-1,move,progress}){
 const frame=luduboStrikeFrame(move,progress),image=sheets[kind];
 if(frame<0||!image?.complete||image.naturalWidth!==tile*5)return false;
 const a=kind==='evy'?50:44,centerY=kind==='evy'?-7:-6;
 const angle=Math.round(Math.atan2(dx,-dy)/(Math.PI/4))*Math.PI/4;
 g.save();g.fillStyle='#151225a8';g.beginPath();g.ellipse(x,y+2,kind==='evy'?12:10,3,0,0,Math.PI*2);g.fill();
 g.translate(x,y+centerY);g.rotate(angle);g.imageSmoothingEnabled=false;
 g.drawImage(image,frame*tile,move==='kick'?tile:0,tile,tile,-a/2,-a/2,a,a);
 g.restore();return true;
}
