/* Space Harbor: aft camera. Both characters face forward, past the controls. */
const P=(g,pts,fill,edge,width=1)=>{g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}};
const L=(g,pts,color,w=1)=>{g.beginPath();g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.strokeStyle=color;g.lineWidth=w;g.stroke()};
const box=(g,color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
const pick=n=>Math.sin(n*127.1+57.81)*43758.5453%1*.5+.5;
const windowShape=[[43,79],[82,44],[277,44],[317,78],[304,164],[279,220],[81,220],[55,163]];
const mark=(g,text,x,y,color='#94cfda',size=5)=>{g.fillStyle=color;g.font='600 '+size+'px monospace';g.textAlign='left';g.textBaseline='top';g.fillText(text,x,y)};
function screen(g,t,x,y,w,h,mode){
 const ink=mode==='drive'?'#ffba98':'#86f2ef';
 const light=g.createLinearGradient(0,y,0,y+h);light.addColorStop(0,'#1c4961');light.addColorStop(1,'#0b243e');
 P(g,[[x+2,y],[x+w-3,y],[x+w,y+3],[x+w-1,y+h-3],[x+w-4,y+h],[x+2,y+h],[x,y+h-2],[x,y+3]],'#111a2a','#718eaa',1);
 box(g,light,x+3,y+3,w-6,h-6);
 for(let i=1;i<5;i++){
  L(g,[[x+4,y+h*i/5],[x+w-4,y+h*i/5]],'#6bd3ef25');
  L(g,[[x+w*i/5,y+4],[x+w*i/5,y+h-4]],'#6bd3ef25');
 }
 mark(g,({nav:'RO(X)',scan:'ECO',drive:'MOT',comm:'RX'})[mode],x+5,y+4,ink);
 if(mode==='drive'){
  for(let i=0;i<5;i++){const b=(.40+.40*Math.sin(t*(i%2?.5:.8)+i)**2)*(h-14);box(g,i%2?ink:'#67d4ef',x+6+i*(w-11)/5,y+h-5-b,2,b);}
 }else if(mode==='comm'){
  L(g,Array.from({length:11},(_,i)=>[x+4+i*(w-8)/10,y+h*.63+Math.sin(i*1.6+t*3)*Math.sin(i*.27)*h*.19]),ink,.85);
 }else{
  const c=[x+w*.58,y+h*.62],rad=Math.min(w,h)*.24;
  for(let j=1;j<=3;j++){g.beginPath();g.ellipse(...c,rad*j/3,rad*j/3,0,0,Math.PI*2);g.strokeStyle=j===3?'#7ce4ea':'#458399';g.lineWidth=.65;g.stroke();}
  const a=t*.95+(mode==='scan'?1:0);
  L(g,[c,[c[0]+Math.cos(a)*rad,c[1]+Math.sin(a)*rad]],ink,.9);
  box(g,'#d9fbff',c[0]-rad*.65,c[1]+rad*.31,1.3,1.3);
 }
}
function instrumentBank(g,t,x,y,w,h,seed){
 P(g,[[x,y],[x+w,y],[x+w-2,y+h],[x+2,y+h]],'#121b2c','#586a84',1);
 for(let i=0;i<6;i++){
  const a=x+4+i*(w-8)/6;
  box(g,'#364354',a,y+3,3,h-6);
  box(g,(i+seed)%3===0?'#ffbd91':'#78dce7',a+.55,y+4+((i+seed)%2)*2,1.9,1.65);
  if((Math.floor(t*4)+i+seed)%7===0)box(g,'#e7ffff',a+1,y+h-4,1.6,1);
 }
}
function bolt(g,x,y,w=1){
 box(g,'#0c111d',x-1.6*w,y-1.5*w,3.2*w,3*w);
 box(g,'#a5bac1',x-1.1*w,y-1.0*w,2.1*w,1.8*w);
 box(g,'#354658',x-.75*w,y-.3*w,1.6*w,.5*w);
}
function dial(g,x,y,r,n,t){
 g.beginPath();g.ellipse(x,y,r+2,r+1.5,0,0,Math.PI*2);g.fillStyle='#182434';g.fill();g.strokeStyle='#668ea0';g.lineWidth=.85;g.stroke();
 g.beginPath();g.ellipse(x,y,r-1,r-1.4,0,Math.PI*.78,Math.PI*2.2);g.strokeStyle=n?'#df9f87':'#64c7d7';g.stroke();
 for(let i=0;i<7;i++){
  const a=Math.PI*(.78+i*.23);
  L(g,[[x+Math.cos(a)*(r-3),y+Math.sin(a)*(r-3)],[x+Math.cos(a)*(r-1),y+Math.sin(a)*(r-1)]],'#b3c9cc',.55);
 }
 const a=4.5+Math.sin(t*.7+n)*.4;
 L(g,[[x,y],[x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2)]],'#ffdda6',.85);
 box(g,'#e7e8ba',x-.6,y-.6,1.2,1.2);
}
function toggle(g,x,y,l,on){
 P(g,[[x,y],[x+12,y],[x+11,y+10],[x+1,y+10]],'#131a28','#576879',.8);
 box(g,on?'#71ffee':'#bd6f77',x+2,y+2,3,1);
 L(g,[[x+6,y+7],[x+7,y+3]],'#bec0bf',2);
 mark(g,l,x+12,y+4,'#aec4c1',4);
}
function worn(g,x,y,w,h,key){
 for(let i=0;i<38;i++){
  const a=x+pick(i*13+key)*w,b=y+pick(i*19+key+18)*h;
  box(g,i%4===0?'#ead0a93b':'#080e1856',a,b,1+i%4,i%7===0?2:1);
 }
}
function crtModule(g,t){
 const shell=g.createLinearGradient(81,149,180,228);
 shell.addColorStop(0,'#526467');shell.addColorStop(.4,'#314450');shell.addColorStop(1,'#192631');
 P(g,[[76,172],[86,152],[157,146],[177,151],[185,165],[182,219],[167,228],[79,229],[70,218]],shell,'#101722',2);
 P(g,[[84,165],[96,152],[159,148],[174,155],[176,165],[168,213],[85,219],[76,212]],'#293843','#9a9d8a',1);
 P(g,[[92,168],[153,164],[167,170],[163,204],[147,209],[93,211],[83,204],[85,179]],'#0b1c21','#657e6c',1);
 const inner=[[94,171],[152,167],[163,172],[159,201],[146,206],[95,208],[87,202],[89,179]];
 g.save();P(g,inner,'#172d20');g.clip();
 for(let i=0;i<13;i++)L(g,[[87,173+i*3],[165,169+i*3]],'#355a41',.6);
 for(let i=0;i<7;i++)L(g,[[92+i*12,169],[90+i*12,209]],'#5ca76041',.7);
 const sweep=96+(t*.19%1)*55;box(g,'#b0e67140',sweep,171,3,36);
 L(g,[[92,198],[103,193],[111,194],[120,180],[126,188],[137,187],[145,176],[158,179]],'#d6e5a0',1.2);
 for(const [x,y] of [[103,193],[120,180],[145,176]])box(g,'#f3edc4',x-1,y-1,2,2);
 mark(g,'ROTTA  17:4',94,175,'#c6eb9d',5.5);mark(g,'VECTOR / R',125,199,'#9ccf85',4.5);
 g.restore();
 for(const [x,y] of [[89,158],[170,158],[78,215],[169,218]])bolt(g,x,y,.81);
 for(let i=0;i<4;i++){box(g,'#141e28',93+i*9,214,6,4);box(g,i===2?'#f9b37a':'#9db8a1',94+i*9,214,4,1);}
 worn(g,93,154,73,9,13);
}
function radioModule(g,t){
 P(g,[[197,197],[206,187],[276,181],[292,189],[300,219],[287,235],[195,238],[187,224]],'#293744','#87938d',1.4);
 P(g,[[205,196],[269,190],[281,195],[286,213],[275,222],[201,227],[194,214]],'#121e2c','#576b76');
 P(g,[[206,200],[249,196],[257,210],[210,216]],'#42362f','#8a7353');
 for(let i=0;i<8;i++){box(g,i<3+Math.floor(t*.3%4)?'#e0ab71':'#6f5136',210+i*5,207-i*.4,2,5);}
 mark(g,'RX  03',208,201,'#f5c27e');dial(g,274,204,8,1,t);
 instrumentBank(g,t,218,221,51,11,3);
 for(const [x,y] of [[203,193],[283,190],[292,221],[195,225]])bolt(g,x,y,.8);
 worn(g,229,187,49,6,8);
}
function thrust(g,x,y,side){
 g.save();g.translate(x,y);g.scale(side,1);
 P(g,[[0,0],[34,-8],[43,-2],[42,16],[7,25],[-3,18]],'#151d2b','#76828a',1.25);
 for(let k=0;k<8;k++)L(g,[[5+k*4,5-k*.4],[8+k*4,16-k*.55]],'#424952',.8);
 for(let k=0;k<2;k++){
  const a=k*12+12;
  L(g,[[a,14],[a-1,2],[a+3,-8]],'#06131b',4);
  L(g,[[a,13],[a-1,2],[a+3,-8]],'#9aa8a6',1.85);
  P(g,[[a-2,-10],[a+8,-12],[a+10,-9],[a+8,-5],[a-1,-5]],k?'#d3a36a':'#985d56','#342d31');
 }
 bolt(g,4,12,.73);bolt(g,38,7,.73);
 g.restore();
}
export function rearCockpit(g,t,returning,actor){
 const fade=g.createLinearGradient(0,0,0,420);fade.addColorStop(0,'#1c243d');fade.addColorStop(.64,'#111828');fade.addColorStop(1,'#080e20');
 box(g,fade,0,0,360,420);
 g.save();P(g,windowShape,'#05091d');g.clip();
 let glow=g.createRadialGradient(282,96,0,282,96,172);glow.addColorStop(0,'#386988');glow.addColorStop(.57,'#152944');glow.addColorStop(1,'#060a21');
 box(g,glow,0,0,360,250);
 for(let i=0;i<101;i++){
  const x=pick(i*5)*360,y=(pick(i*8+9)*248+t*(returning?8:3)*(1+pick(i*3)))%248;
  box(g,i%9===0?'#d9fbff':i%3?'#7189ab':'#b178aa',x,y,i%9===0?2:1,1);
 }
 P(g,[[25,34],[130,25],[44,89],[27,98]],'#bbf6ff13');
 P(g,[[276,29],[296,30],[252,72],[240,72]],'#dbfaff19');
 g.restore();
 P(g,[[0,0],[360,0],[344,29],[302,51],[277,42],[81,42],[54,50],[6,28]],'#232b40','#53667c',1.4);
 L(g,[[5,8],[54,28],[78,36],[282,36],[310,25],[353,7]],'#1c455d',5);
 L(g,[[5,9],[54,29],[78,36],[282,36],[310,25],[353,8]],'#78dff0',1.4);
 instrumentBank(g,t,92,12,43,15,4);
 instrumentBank(g,t,223,12,45,15,1);
 screen(g,t,148,7,63,23,'comm');
 for(const x of [70,138,214,278]){box(g,'#111a2b',x,13,6,9);box(g,'#698fa2',x+1,14,4,1);box(g,'#dbacbc',x+2,18,2,2);}
 P(g,windowShape,null,'#0a111d',13);P(g,windowShape,null,'#4e677c',5);
 L(g,[[21,66],[64,27],[295,27],[340,64]],'#b2bccb',1.3);
 for(const side of [-1,1]){
  const X=x=>180+(x-180)*side;
  const wall=[[7,52],[30,76],[44,170],[64,219],[77,244],[58,314],[21,389],[0,410],[0,57]].map(([x,y])=>[X(x),y]);
  P(g,wall,'#26293c','#503e5a',2);
  L(g,[[X(15),87],[X(29),173],[X(55),229],[X(52),257]],'#ac7395',2);
  L(g,[[X(7),112],[X(20),181],[X(39),217]],'#67727e',3);
  P(g,[[X(6),331],[X(37),278],[X(58),278],[X(37),337],[X(4),372]],'#1b3146','#50728b');
  for(let k=0;k<8;k++)L(g,[[X(8+k*2),347-k*6],[X(33+k*2),306-k*3]],'#35566c',1);
  // Two independent consoles mounted on the wings, not across the window.
  g.save();g.translate(side===1?14:306,100);g.transform(1,side*.12,-.14*side,1,0,0);
  screen(g,t,0,0,40,58,side===1?'nav':'scan');
  instrumentBank(g,t,1,61,38,12,side===1?2:5);
  g.restore();
  instrumentBank(g,t,X(23)-13,221,26,13,side===1?2:3);
  screen(g,t,X(22)-13,241,26,28,side===1?'drive':'comm');
  L(g,[[X(16),283],[X(33),267],[X(37),265]],'#6fb1cb',1);
  for(let i=0;i<5;i++)bolt(g,X(11+i*5),93+i*18,.75);
  const c=[[X(4),174],[X(28),177],[X(35),189],[X(45),211],[X(52),232]];
  L(g,c,'#111923',4.4);L(g,c,side===1?'#8b656d':'#5d7983',1.4);
  worn(g,side===1?10:330,172,17,40,side===1?41:8);
  for(let i=0;i<4;i++)L(g,[[X(9),301+i*7],[X(27),281+i*4]],'#47788c',.75);
  P(g,[[X(14),318],[X(36),281],[X(45),292],[X(29),323]],'#203849','#838697');
  L(g,[[X(18),314],[X(36),290]],'#60b9c9',1.8);
 }
 P(g,[[51,197],[100,184],[265,184],[307,192],[328,233],[296,266],[234,282],[125,282],[71,266],[33,233]],'#192b40','#7483a4',2);
 P(g,[[57,204],[105,194],[259,194],[303,200],[316,224],[285,245],[224,257],[137,257],[72,245],[45,225]],'#090f22','#5c6393');
 for(const [x,y,w] of [[74,207,50],[136,203,85],[236,207,51]]){
  P(g,[[x,y],[x+w,y],[x+w-6,y+26],[x+5,y+26]],'#10364b','#4c8eb5');
  for(let k=1;k<5;k++)L(g,[[x+5,y+4*k],[x+w-6,y+4*k]],'#28607b');
  const step=(w-14)/6,signal=Array.from({length:7},(_,i)=>[x+7+i*step,y+15+Math.sin(i*1.6+t*.9+x)*5]);
  L(g,signal,'#9ff6e5',1.4);
 }
 for(let i=0;i<19;i++){const x=85+i*10,y=245+Math.sin(i/18*Math.PI)*9;box(g,'#070d1d',x,y,7,5);box(g,i%4===0?'#fbafce':i%5===0?'#f8cb86':'#51afc6',x+1,y+1,4,2);}
 P(g,[[160,247],[199,247],[224,291],[214,319],[199,362],[164,362],[145,309]],'#2a344b','#637a8c');
 screen(g,t,163,258,35,28,'drive');
 instrumentBank(g,t,157,290,50,14,7);
 screen(g,t,168,311,28,27,'comm');
 L(g,[[165,345],[177,347],[199,346]],'#4f9ba9',1.1);
 for(const x of [210,149]){
  box(g,'#111a2b',x,253,5,21);for(let i=0;i<3;i++)box(g,i%2?'#f5ba88':'#7fcbd5',x+1,255+i*6,2,2);
 }
 for(const x of [70,119,242,291])dial(g,x,x<130?232:230,7,x%2,t);
 for(const [x,y,j] of [[54,209,0],[104,229,1],[252,228,2],[304,210,3]])toggle(g,x,y,['LU','TR','RX','MN'][j],j!==3);
 for(let row=0;row<3;row++)for(let j=0;j<7;j++){
  const x=126+j*4+row,y=234+row*3;box(g,'#36516b',x,y,3,2);box(g,j%4===0?'#d7c7a6':'#73b3c3',x+.6,y+.3,1.8,.65);
 }
 mark(g,'PRESSIONE',52,252,'#b3c6d1');mark(g,'NAV AUX',267,253,'#b3c6d1');
 for(const [x,y] of [[51,200],[309,199],[41,233],[320,229],[128,273],[231,274],[159,316],[204,317],[169,354],[196,352]])bolt(g,x,y,.85);
 for(const sign of [-1,1]){
  const X=x=>180+(x-180)*sign;
  L(g,[[X(123),272],[X(128),294],[X(145),303],[X(151),333],[X(161),350]],'#09121e',5);
  L(g,[[X(123),273],[X(129),294],[X(144),304],[X(150),333],[X(161),350]],sign===1?'#947289':'#4c8693',1.25);
 }
 P(g,[[18,383],[78,344],[281,344],[346,377],[360,420],[0,420]],'#151e2f','#52637d');
 L(g,[[25,393],[82,350],[278,350],[334,393]],'#41899f',1.3);
 for(let i=0;i<12;i++){
  box(g,'#263448',133+i*8,385,5,16);box(g,'#51677a',133+i*8,386,5,1);
 }
 crtModule(g,t);radioModule(g,t);
 thrust(g,113,247,1);
 P(g,[[184,235],[195,231],[211,239],[209,252],[191,261],[177,255]],'#273343','#788f97');
 box(g,'#915041',191,240,9,6);box(g,'#f3a268',192,240,7,2);
 mark(g,'MAN',187,248,'#edccad',4.5);
 for(let n=0;n<5;n++)bolt(g,229+n*11,243-n*1.35,.72);
 P(g,[[243,237],[280,229],[281,237],[243,245]],'#807263','#302f37',.8);
 mark(g,'EVY / 07',250,235,'#ece0ae',5.5);
 bolt(g,245,240,.55);bolt(g,277,233,.55);
 worn(g,56,255,42,12,4);worn(g,235,247,44,12,53);
 L(g,[[172,218],[180,224],[182,248],[190,269]],'#0d1724',4);
 L(g,[[172,218],[180,224],[182,248],[190,269]],'#b68e72',1.35);
 function seat(who,cx,y,flip){
  const evy=who==='evy',edge=evy?'#8f738a':'#7198ab';
  const dim=evy?'#352b43':'#26394e',mid=evy?'#61506b':'#3e5b72',light=evy?'#8f7289':'#688da0';
  g.save();g.translate(cx,y);g.scale(flip,1);
  P(g,[[-41,77],[-25,60],[28,55],[46,65],[43,82],[-39,82]],'#080f1c','#33485b',2);
  P(g,[[-19,55],[-11,45],[8,41],[15,64],[12,77],[-14,79]],'#192535',edge,1.3);
  P(g,[[-39,22],[-13,3],[16,-6],[43,6],[51,17],[43,38],[10,56],[-31,54]],dim,'#111a29',2.2);
  P(g,[[-35,22],[-7,6],[17,0],[42,10],[45,20],[13,38],[-29,44]],mid,light,1.3);
  L(g,[[-25,26],[-8,15],[17,7],[37,13]],light,1.1);
  P(g,[[-8,-53],[0,-64],[14,-66],[22,-59],[22,-42],[15,-37],[-2,-38]],mid,edge,1.25);
  P(g,[[17,-65],[23,-59],[25,-46],[20,-40],[17,-58]],dim,edge,1);
  L(g,[[17,-43],[14,-25],[9,-7]],'#1b2130',4);
  P(g,[[29,0],[47,-14],[55,-12],[56,-5],[39,7],[38,16],[29,17]],dim,edge,1.2);
  P(g,[[32,-1],[48,-14],[56,-12],[55,-7],[39,5]],mid,edge,1);
  g.restore();
  if(!evy){g.fillStyle='#080d17';g.beginPath();g.ellipse(cx-36,y+37,16,3,0,0,Math.PI*2);g.fill();}
  actor(who,cx+flip*(evy?10:5),y+23,evy?111:100);
  g.save();g.translate(cx,y);g.scale(flip,1);
  // Nearest side of the bucket seat overlaps the hip, never its torso or knee.
  P(g,[[-47,-19],[-37,-31],[-24,-29],[-15,-19],[-15,7],[-12,23],[2,37],[17,42],[10,60],[-12,64],[-36,51],[-49,29],[-53,9]],dim,'#0c1421',2.6);
  P(g,[[-45,-18],[-36,-28],[-25,-25],[-20,-15],[-21,7],[-18,25],[-6,40],[9,46],[5,54],[-11,57],[-32,44],[-45,24],[-48,8]],mid,edge,1.1);
  P(g,[[-42,-13],[-34,-20],[-27,-17],[-27,12],[-22,31],[-8,47],[-12,51],[-29,40],[-40,18]],dim);
  L(g,[[-44,-9],[-46,9],[-40,29],[-30,43],[-12,54]],light,1.1);
  for(let i=0;i<5;i++)L(g,[[-36+i*1.6,6+i*7],[-28+i*1.9,8+i*7]],'#9aa1ae',.62);
  P(g,[[-30,23],[-15,17],[15,6],[23,7],[24,12],[12,19],[-19,30],[-31,30]],'#151e2a',edge,1.15);
  P(g,[[-29,22],[-14,17],[15,4],[25,7],[24,11],[13,15],[-18,27],[-30,27]],mid,edge,1);
  box(g,'#6bcddd',10,10,5,1);
  for(const [x,y] of [[-36,-16],[-36,30],[-14,47],[43,18],[-26,65]])bolt(g,x,y,.75);
  g.restore();
 }
 seat('evy',85,313,1);seat('ignazio',275,314,-1);
}
