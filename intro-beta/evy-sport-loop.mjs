// Deliberately independent display feed: a silent five-shot in-universe broadcast.
const fract=n=>n-Math.floor(n);
const cycle=(n,k)=>((n%k)+k)%k;
export function sportLoop(g,t,{rect,poly,oval},x=7,y=7,w=94,h=33){
 const clock=cycle(t,6.65);
 let chapter=[0,1.42,2.77,3.98,5.21,6.65].findIndex((end,i,a)=>i&&clock>=a[i-1]&&clock<end)-1;
 if(chapter<0)chapter=0;
 const start=[0,1.42,2.77,3.98,5.21][chapter],q=clock-start;
 const rink=['#302f54','#232d48','#302349','#1d3747','#37294d'][chapter];
 rect('#151323',x-6,y-4,w+12,h+9);rect('#806580',x-4,y-3,w+8,h+7);
 rect('#423950',x-3,y-2,w+6,h+5);rect('#090e1f',x-1,y-1,w+2,h+2);
 rect('#61c0b9',x-2,y+h+2,6,1);rect('#bd8d90',x+w-7,y+h+2,3,1);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);
 const line=(c,P,l=1)=>poly(null,P,c,l);
 rect('#15162d',0,0,w,h);
 for(let i=0;i<22;i++){
  const bx=(i*17+chapter*9)%w, by=2+(i*7)%7;
  rect(i%3?'#5e4d7b':'#9d6898',bx,by,1,1);
 }
 const court=chapter===2?9:chapter===4?15:11;
 poly(rink,[[0,court],[w,court],[w,h],[0,h]]);
 line('#76619a',[[0,court],[w,court]]);
 for(let i=0;i<4;i++){const by=court+Math.floor((i/3)**1.5*(h-court));line('#504a70',[[0,by],[w,by]]);}
 for(let i=-1;i<6;i++){
  const cx=cycle(i*22-q*(chapter===4?26:10),w+20)-10;
  line('#935c895e',[[w/2+(cx-w/2)*.58,court],[cx,h]]);
 }
 function athlete(X,Y,k,id,phase,front=false){
  const tone=id?'#d588ac':'#82cecb',steel=id?'#8f5b88':'#476a98',core=id?'#f8bc73':'#c6f2de',d=Math.sin(phase),p=Math.cos(phase);
  g.save();g.translate(X,Y);g.scale(k,k);
  oval('#131528af',0,1,6,1.55);
  const F=front?[-d*3,d*3]:[-4*d,4*d];
  line('#23213b',[[-1,-6],[-3+F[0]*.5,-3],[-1+F[0],Math.max(-2,-Math.abs(p)*1.5)]],2.7);
  line(steel,[[2,-6],[2+F[1]*.45,-2],[2+F[1],0]],3.1);
  line(tone,[[2+F[1]*.45,-2],[2+F[1],0]],1);
  rect('#cbc7d7',2+F[1]-.5,0,2,1);
  poly('#172030',[[-5,-12],[-2,-16],[3,-16],[5,-12],[4,-6],[-4,-6]],'#29273b',1.45);
  poly(steel,[[-5,-12],[-1,-15],[3,-14],[5,-11],[3,-7],[-2,-7]],tone,.65);
  oval('#272740',-4,-12,2.3,1.65);oval(steel,4,-12,2.3,1.65);
  line(tone,[[4,-12],[6+d*2,-9],[5+d*3,-8]],1.5);
  poly('#38364c',[[-2,-16],[-1,-20],[2,-20],[4,-17],[3,-15],[0,-15]],'#131624');
  rect(core,0,-18,3,.8);rect(tone,-2,-11,2,2);
  g.restore();
 }
 function boulder(X,Y,r){
  const light=chapter%2?'#ffdab2':'#c6ffdc',body=chapter%2?'#e98fb3':'#61d6c6';
  oval('#2b3b6188',X,Y+8,r*1.65,2.2);
  oval(body+'44',X,Y,r*1.65,r*1.35);
  poly(body,[[X-r,Y-1],[X-r*.52,Y-r],[X+r*.47,Y-r],[X+r,Y-r*.2],[X+r*.65,Y+r],[X-r*.45,Y+r*.94]],light,.9);
  line(light,[[X-r*.6,Y+1],[X-r*.15,Y-r*.3],[X+r*.27,Y],[X+r*.53,Y-r*.35]],.85);
  for(let i=0;i<5;i++){
   const k=fract(q*1.9+i*.22), a=i*2.35;
   rect(body,X+Math.cos(a)*(r+k*8),Y+Math.sin(a)*(r+k*5),1,1);
  }
  line(body+'86',[[X-r*2-4,Y+r*.45],[X-r*.86,Y+r*.28]],1);
 }
 // Wide chase, tracking flank, high diagonal, close-up ball, and sprint finish.
 if(chapter===0){
  athlete(13+q*19,28,.77,0,q*20);athlete(25+q*21,24,.75,1,q*20+2);
  boulder(48+q*19,17+Math.sin(q*7)*1.6,4.2);
 }else if(chapter===1){
  athlete(22+q*8,32,1.28,1,q*23);athlete(42+q*8,27,1.03,0,q*23+1);
  boulder(69+q*7,16+Math.sin(q*9)*2,6);
 }else if(chapter===2){
  line('#b684ad',[[10,h],[45,10],[68,10],[90,h]],.8);
  athlete(17+q*26,30-q*6,.75,0,q*20);athlete(30+q*26,29-q*7,.70,1,q*22+1);
  boulder(46+q*24,21-q*7+Math.sin(q*9),4.6);
 }else if(chapter===3){
  athlete(16+q*9,31,.96,0,q*23,true);athlete(28+q*11,34,1.05,1,q*24,true);
  boulder(54+q*18,16+Math.sin(q*10)*1.7,8.2);
 }else{
  athlete(25+q*15,31,.92,1,q*23);athlete(36+q*18,27,.88,0,q*23+1);
  boulder(56+q*18,17+Math.sin(q*9)*1.4,5.4);
  line('#f8abbe',[[w-8,19],[w-10,23],[w-8,29]],1.7);
 }
 for(let i=0;i<10;i++){
  const sx=cycle(i*19-q*32,w),sy=(i*11)%h;
  line(i%3?'#c5b8e22c':'#d7c6de65',[[sx-4,sy],[sx,sy]],.7);
 }
 for(let by=2;by<h;by+=3)rect('#13162838',0,by,w,1);
 g.restore();
}
