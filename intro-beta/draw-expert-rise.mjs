const poses=[
{head:46,lean:7,shoulder:68,waist:113,knee:141,ankle:170,hand:132,span:36},
{head:43,lean:14,shoulder:66,waist:108,knee:142,ankle:170,hand:137,span:38},
{head:34,lean:18,shoulder:57,waist:101,knee:141,ankle:170,hand:128,span:36},
{head:24,lean:15,shoulder:48,waist:97,knee:139,ankle:174,hand:117,span:31},
{head:15,lean:11,shoulder:41,waist:91,knee:140,ankle:174,hand:86,span:38},
{head:13,lean:10,shoulder:39,waist:89,knee:141,ankle:174,hand:74,span:40}
];
const ink='#4c2b25', gold='#b4844e', bright='#e3bd83', sand='#c4a780', highlight='#e6cfaa', mauve='#aa5268', rose='#c67584';
function line(g,what,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.stroke(new Path2D(what));}
function area(g,what,c,w=1.1){const p=new Path2D(what);g.fillStyle=c;g.fill(p);g.strokeStyle=ink;g.lineWidth=w;g.stroke(p);}
function paint(g,o){
 const x=58+o.lean,s=o.shoulder,b=o.waist,h=o.head,k=o.knee,a=o.ankle,m=o.hand,v=o.span;
 const q=58+o.lean*.32;
 g.save();g.lineJoin='round';g.lineCap='round';
 for(const side of [-1,1]){
  const hip=q+side*17, knee=q+side*(31-(v<33?7:0)), foot=q+side*21;
  area(g,`M ${foot-9} ${a-7} Q ${foot+4} ${a-13} ${foot+8} ${a-3} L ${foot+14} ${a+2} Q ${foot+18} ${a+7} ${foot+10} ${a+7} Q ${foot+6} ${a+10} ${foot+2} ${a+7} Q ${foot-4} ${a+10} ${foot-8} ${a+7} Q ${foot-15} ${a+7} ${foot-13} ${a+1} Z`,mauve);
  area(g,`M ${hip-14} ${b-3} Q ${knee+side*13} ${k-15} ${knee+side*14} ${k} Q ${foot+side*11} ${a-9} ${foot+side*7} ${a-6} L ${foot-side*9} ${a-6} Q ${hip-side*13} ${k+7} ${hip-14} ${b-3} Z`,sand);
  line(g,`M ${hip} ${b+6} Q ${knee+side*8} ${k-12} ${knee} ${k+1} Q ${foot+side*7} ${a-17} ${foot+side*4} ${a-9}`,highlight,2);
  line(g,`M ${foot-9} ${a+4} q 3 -3 4 2 M ${foot-1} ${a+6} q 2 -4 5 -1 M ${foot+8} ${a+5} q 1 -3 4 -1`,ink,.85);
 }
 area(g,`M ${x-25} ${s} Q ${x-12} ${s-12} ${x+17} ${s-11} Q ${x+34} ${s-2} ${x+29} ${s+15} Q ${x+19} ${b-12} ${q+18} ${b+4} L ${q+25} ${k+11} L ${q+9} ${k+20} L ${q-1} ${b+20} L ${q-17} ${k+7} L ${q-28} ${k-7} Q ${q-19} ${b-2} ${x-28} ${s+13} Z`,sand);
 for(const side of [-1,1]){
  const shoulder=x+side*25, e=x+side*(v-2), wx=x+side*(v+1);
  area(g,`M ${shoulder-8} ${s} Q ${e+side*10} ${s+10} ${e+side*10} ${(m+s)/2+7} Q ${wx+side*7} ${m+7} ${wx-side*10} ${m+10} Q ${e-side*2} ${m-8} ${shoulder-side*9} ${s+16} Z`,sand);
  line(g,`M ${shoulder} ${s+4} Q ${e+side*7} ${m-14} ${wx+side*5} ${m-1} Q ${wx} ${m+5} ${wx-side*9} ${m+6}`,bright,2.1);
  area(g,`M ${wx-7} ${m-1} Q ${wx} ${m-5} ${wx+5} ${m} L ${wx+9} ${m+9} Q ${wx+9} ${m+13} ${wx+6} ${m+12} L ${wx+2} ${m+7} L ${wx+4} ${m+14} Q ${wx+3} ${m+17} ${wx} ${m+14} L ${wx-6} ${m+10} Q ${wx-10} ${m+6} ${wx-7} ${m-1} Z`,rose);
  line(g,`M ${wx-5} ${m+4} l 5 7 m -1 -9 l 5 7`,mauve,1);
 }
 area(g,`M ${q-23} ${b-3} Q ${q} ${b+4} ${q+22} ${b-3} L ${q+21} ${b+3} Q ${q} ${b+10} ${q-22} ${b+3} Z`,'#684636');
 area(g,`M ${q-7} ${b+2} L ${q+7} ${b+2} L ${q+8} ${k+20} Q ${q+2} ${k+24} ${q-8} ${k+19} Z`,gold);
 line(g,`M ${q-3} ${b+8} L ${q-3} ${k+18} M ${q+4} ${b+8} L ${q+4} ${k+18}`,bright,1.3);
 area(g,`M ${q-5} ${b-3} h 11 v 8 h -11 Z`,bright);
 area(g,`M ${q-2} ${b-1} h 5 v 4 h -5 Z`,'#684636',.7);
 area(g,`M ${x-29} ${s+3} Q ${x-27} ${s-9} ${x-15} ${s-14} Q ${x} ${s-20} ${x+20} ${s-13} Q ${x+33} ${s-7} ${x+32} ${s+4} Q ${x+15} ${s+17} ${x-2} ${s+38} Q ${x-14} ${s+20} ${x-29} ${s+3} Z`,gold);
 for(let i=0;i<5;i++)line(g,`M ${x-27+i*3} ${s-i*2} Q ${x-13} ${s+1+i*3} ${x-3} ${s+31-i*4} Q ${x+11} ${s+9-i*.5} ${x+29-i*2} ${s+2-i*2}`,i%2?bright:'#88613c',1);
 area(g,`M ${x-9} ${h+20} Q ${x-12} ${h+17} ${x-11} ${h+11} L ${x-18} ${h+5} L ${x-10} ${h+6} Q ${x-8} ${h-4} ${x+1} ${h-4} Q ${x+10} ${h-3} ${x+10} ${h+6} L ${x+17} ${h+2} L ${x+12} ${h+11} L ${x+17} ${h+15} L ${x+12} ${h+16} Q ${x+13} ${h+22} ${x+7} ${h+24} L ${x+1} ${s+9} L ${x-8} ${s-3} Z`,rose);
 area(g,`M ${x-1} ${h+16} Q ${x+5} ${h+14} ${x+12} ${h+16} L ${x+12} ${h+22} L ${x+7} ${h+27} L ${x+1} ${h+24} Z`,'#8e4d3c',.85);
 line(g,`M ${x-8} ${h+6} Q ${x-4} ${h+4} ${x} ${h+7} M ${x+4} ${h+7} L ${x+10} ${h+8} M ${x-4} ${h+14} Q ${x-6} ${h+17} ${x-3} ${h+20}`,ink,1.1);
 line(g,`M ${x+4} ${h+9} l 3 .3`,'#ffd9a3',1.25);
 area(g,`M ${x+1} ${s+8} q 7 -5 10 1 q 3 6 -3 10 q -8 2 -9 -5 q -.3 -3 2 -6Z`,bright);
 area(g,`M ${x+4} ${s+9} q 5 -2 6 3 q 1 4 -4 5 q -4 -1 -4 -4 q .2 -3 2 -4Z`,'#9b251e',.85);
 line(g,`M ${x+5} ${s+10} l 2 -.5`,'#ffb188',1.1);
 g.restore();
}
/** Draw only during the rise; retain original authored cels on its two endpoints. */
export function drawExpertRise(g,x,y,progress){
 const u=Math.max(0,Math.min(.99999,Number.isFinite(progress)?progress:0));
 const frame=Math.floor(poses.length*u), o=poses[frame];
 g.save();g.translate(x-35,y-114);g.scale(.56,.64);paint(g,o);g.restore();
}
