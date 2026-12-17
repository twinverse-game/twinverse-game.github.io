/** Ruby dart, garnet crescent and bronze patrol droid from Lùdubo. */
const G='#f5c781',L='#fff2b0',B='#955339',K='#24131e',R='#912044',H='#e63d6d',D='#571832';
function poly(g,p,fill,edge='',w=.85){g.beginPath();for(let i=0;i<p.length;i+=2){if(i)g.lineTo(p[i],p[i+1]);else g.moveTo(p[i],p[i+1]);}g.closePath();g.fillStyle=fill;g.fill();if(edge){g.lineWidth=w;g.strokeStyle=edge;g.stroke();}}
function line(g,p,c,w=.8){g.beginPath();for(let i=0;i<p.length;i+=2){if(i)g.lineTo(p[i],p[i+1]);else g.moveTo(p[i],p[i+1]);}g.lineWidth=w;g.strokeStyle=c;g.stroke();}
function oval(g,x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,Math.PI*2);g.fill();}
function ruby(g,x,y,w,h,lit){oval(g,x,y,w+1,h+.9,B);oval(g,x,y,w+.5,h+.5,G);poly(g,[x,y-h,x+w,y-.6,x,y+h,x-w,y-.6],D);poly(g,[x,y-h,x+w,y-.6,x,y+1,x-w+1,y-.6],lit?'#ff648a':H);line(g,[x-1,y-h+1,x-1.6,y-1,x-.5,y+.2],lit?'#fff5d5':'#ffd89a',.6);}
function dart(g,t,lit){
 for(const a of [-1,1]){g.save();g.scale(a,1);poly(g,[3,-10,8,-9,16,-2,14,3,7,5,4,9],D,K,1.3);poly(g,[4,-8,8,-7,15,-2,13,1,7,4,5,7],R,G);poly(g,[6,-7,8,-6,12,-2,8,-2,5,2],H);line(g,[14,-2,9,-3,7,-4,5,-4],L,.6);poly(g,[8,-11,11,-10,12,-7,11,-4,8,-5,7,-8],B,G);poly(g,[8,-10,10,-10,11,-15-(lit?1:0),8,-13],lit?'#ffd1f2':'#cf619f');line(g,[11,-1,10,1,8,2],B,.7);g.restore();}
 poly(g,[0,-12,4,-10,6,-3,4,6,0,15,-4,6,-6,-3,-4,-10],R,K,1.4);poly(g,[0,-11,4,-8,3,4,0,13,-3,4,-4,-8],D,G,.8);line(g,[-2,-9,-3,-6,-2,3,0,12],L,.65);ruby(g,0,-1,2.4,4.4,lit);
}
function crescent(g,t,lit){
 for(const a of [-1,1]){g.save();g.scale(a,1);poly(g,[2,-10,10,-10,17,-6,18,5,14,8,10,2,7,3,4,8],R,K,1.5);poly(g,[3,-8,9,-8,15,-4,17,5,14,7,10,1,6,2,4,6],D,G);poly(g,[8,-7,12,-6,15,-3,13,-1,10,-4,7,-4],H);line(g,[5,-7,10,-7,15,-4,17,4],L,.75);oval(g,11,-1,3,2,G);oval(g,11,-1,1.8,1.15,lit?'#fff1c8':'#da6297');poly(g,[4,-11,7,-11,8,-15-(lit?2:0),5,-14],lit?'#f9b9f4':'#c96c9b');line(g,[14,3,13,4,14,6],B,.8);g.restore();}
 poly(g,[0,-12,5,-8,5,3,2,10,0,12,-2,10,-5,3,-5,-8],R,G,1.05);ruby(g,0,0,2.9,3.8,lit);
}
function sentry(g,t,lit){
 for(const a of [-1,1]){g.save();g.scale(a,1);const bob=Math.cos(t*7+a)*1.25;poly(g,[4,-8,10,-8,13,-4,11,2,8,3,7,-1,5,1],B,K,1.3);poly(g,[7,-7,10,-7,12,-4,10,0,8,0,7,-2],G);poly(g,[9,bob,13,bob+2,13,bob+6,10,bob+8,8,bob+5],D,G);line(g,[12,bob+2,12,bob+5,10,bob+6],L,.7);poly(g,[2,6,6,5,8,10,5,13,3,10],B,G,.7);line(g,[5,7,6,9,5,11],L,.65);oval(g,5,13,1.65,lit?2.5:1.75,lit?'#ffc9ef':'#884e90');g.restore();}
 poly(g,[-4,-13,4,-13,7,-9,7,-5,5,-3,5,5,3,10,-3,10,-5,5,-5,-3,-7,-5,-7,-9],D,K,1.2);poly(g,[-4,-12,4,-12,6,-9,6,-6,3,-4,-3,-4,-6,-6,-6,-9],G);poly(g,[-4,-9,4,-9,4,-6,-4,-6],K);line(g,[-2.5,-8,2.5,-8],lit?'#fff7dd':'#fa718c',1.25);ruby(g,0,2.2,2.55,3.1,lit);
}
const variants=[dart,crescent,sentry];
export function paintExpertEscort(g,o){
 const t=Number(o.t)||0,i=o.robot||o.type==='robot'?2:Number.isInteger(o.skin)?((o.skin%3)+3)%3:(((o.p|0)%3)+3)%3;
 const lit=((Math.floor(t*12)+i)%4)<2;
 g.save();g.translate(o.x,o.y);g.rotate(Math.sin(t*2)*(i===2?.055:.13));
 if(o.hit>0){g.shadowColor='#ffe6aa';g.shadowBlur=4;}
 variants[i](g,t,lit);g.restore();
}
