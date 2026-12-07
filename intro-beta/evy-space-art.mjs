const TAU=Math.PI*2;
const seed=i=>{const x=Math.sin(73.931*i+2.17)*13982.496;return x-Math.floor(x);};
const unit=x=>Math.max(0,Math.min(1,x));
export function spaceArt(ctx,{poly,oval,rect,label,reduced=false}){
 const g=ctx;
 function trace(rx,ry,a,b){
  const n=Math.max(2,Math.ceil((b-a)*23));
  return Array.from({length:n+1},(_,i)=>{const u=a+(b-a)*i/n;return [rx*Math.cos(u),ry*Math.sin(u)];});
 }
 function segment(a,b,base,dy=0){
  const pair=[...trace(108,43,a,b),...trace(83,27,a+.013,b-.014).reverse()];
  poly(base,pair.map(([x,y])=>[x,y+dy]),'#161431',1.25);
 }
 function flash(x,y,u,size,tint='amber'){
  if(u>=1||u<0)return;
  const age=Math.max(.015,u),R=size*(.35+age*.88),f=1-age;
  const pal=tint==='rift'?['#ffe9fa','#ffa3ec','#df4eb1','#8b51d8','#472751']:tint==='pale'?['#fff9dd','#fee793','#fa9f64','#b56997','#422b60']:['#fff7c0','#ffcf69','#fc804d','#ed4582','#63338e'];
  g.save();g.globalAlpha*=Math.min(1,f*1.72)*(reduced?.72:1);
  const halo=g.createRadialGradient(x,y,.5,x,y,R*1.5);halo.addColorStop(0,pal[1]+'85');halo.addColorStop(.38,pal[2]+'39');halo.addColorStop(1,pal[3]+'00');
  rect(halo,x-R*1.5,y-R*1.5,R*3,R*3);
  const shell=(cx,cy,r,points,phase,deep,c)=>{
   const q=Array.from({length:points},(_,i)=>{const a=i*TAU/points+phase,k=r*(.60+seed(i*13+size+deep)*.41);return [cx+Math.cos(a)*k,cy+Math.sin(a)*k*(.68+seed(i+63)*.38)];});
   poly(c,q);
  };
  for(let i=0;i<9;i++){
   const k=seed(18+i*47+size),a=2.399*i+size,fly=R*(.19+k*.67)*age;
   const X=x+Math.cos(a)*fly,Y=y+Math.sin(a)*fly*.79,br=R*(.15+k*.37)*(1-age*.79);
   shell(X,Y,br,12,i+.65*age,i,pal[age>.55?4:3]);
   if(age<.75)shell(X-1,Y-1,br*(.78-age*.36),9,i+.29,4+i,pal[i%3===0?1:2]);
  }
  if(age<.57){shell(x,y,R*(.66-age*.52),15,.41,9,pal[1]);shell(x,y,R*(.44-age*.47),10,.26,6,pal[0]);}
  for(let i=0;i<17;i++){
   const a=i*2.399+size,v=.70+seed(i*9+size)*.79,d=R*v*age;
   const X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d,tr=(4+seed(i+31)*R*.31)*f;
   const co=i%5===0?'#84f6ff':i%4===0?'#f978f8':i%3===0?'#ff8b67':'#ffdf84';
   poly(null,[[X-Math.cos(a)*tr,Y-Math.sin(a)*tr],[X,Y]],co,i%5===0?2:1);
   if(i%3===0)rect(pal[0],X,Y,1.3,1.3);
  }
  g.restore();
 }
 function shard(x,y,size,a,c='#796487'){
  g.save();g.translate(x,y);g.rotate(a);
  poly(c,[[-1,-3],[size*.64,-size*.42],[size,1],[size*.17,size*.50],[-size*.66,size*.20]],'#191528',1);
  poly(null,[[-size*.48,0],[size*.17,-size*.21],[size*.62,-size*.33]],'#dda187');
  g.restore();
 }
 function ringWreck(x,y,k,t,violent=true){
  g.save();g.translate(x,y);g.scale(k,k);g.rotate(-.16);
  const runs=[[-3.13,-2.36],[-2.28,-1.62],[-1.54,-1.12],[-.65,-.13],[-.02,.37],[.82,1.56],[1.61,2.42],[2.53,3.04]];
  for(let j=0;j<runs.length;j++){
   const [a,b]=runs[j];segment(a,b,'#27213d',9);segment(a,b,j%2?'#694868':'#494562',3);segment(a,b,'#53425e');
   poly(null,trace(104,40,a+.02,b-.03),j%2?'#98637e':'#8b7c98',1.4);
   poly(null,trace(88,31,a+.02,b-.03),'#bc7f95',1);
   for(let h=a+.05;h<b-.04;h+=.073){
    const c=Math.cos(h),d=Math.sin(h);
    poly(null,[[90*c,32*d],[103*c,39*d]],'#25233d');
    if(Math.round(h*100)%3!==0)rect(j%3?'#75cace':'#ffb777',97*c,36*d+1,2.1,1.2);
   }
  }
  for(const a of [-2.4,-1.1,-.66,.35,.82,2.51]){
   const c=Math.cos(a),d=Math.sin(a);
   poly('#25192d',[[83*c,26*d],[99*c+1,35*d],[92*c+5,37*d+5],[110*c,45*d],[90*c-4,38*d+7]],'#d27775');
   for(let i=0;i<3;i++)rect(i?'#ac4767':'#ffc17b',c*(92+i*3),d*(30+i*3)+i,3,1);
  }
  // Broken docking trusses jut into the empty centre; the far ring remains visible through the gaps.
  poly('#35314e',[[-86,-13],[-71,-18],[-28,-7],[-33,0],[-66,-5]],'#946c8e');
  poly(null,[[-80,-14],[-68,-9],[-58,-12],[-47,-5],[-40,-7]],'#bd7b8f',1.5);
  poly('#45314e',[[62,20],[81,13],[96,15],[96,23],[66,29],[46,27]],'#ad7991');
  for(let i=0;i<5;i++)rect('#efa886',61+i*5,25-i,3,1);
  if(violent){
   const rupture=[[-79,-23],[70,-26],[87,20],[-40,35],[60,37],[-95,4]];
   for(let j=0;j<rupture.length;j++){
    const [u,v]=rupture[j],p=(t*(.50+seed(j)*.34)+j*.237)%1;
    flash(u,v,p,9+seed(j+72)*13);
    for(let i=0;i<6;i++){
     const a=seed(j*11+i+90)*TAU,q=(p+i*.039)%1,r=q*(18+seed(j*13+i+3)*47);
     g.save();g.globalAlpha*=1-q*.76;
     shard(u+Math.cos(a)*r,v+Math.sin(a)*r,2+seed(j*19+i)*4,a+q*4,i%2?'#d07a77':'#65567b');g.restore();
    }
   }
  }
  g.restore();
 }
 function player(g,t,bank,power,scar,muzzle){
  g.save();g.rotate(bank*.16);
  const steel=g.createLinearGradient(-18,-12,16,14);steel.addColorStop(0,'#f8e9df');steel.addColorStop(.30,'#a9c5cf');steel.addColorStop(.68,'#7292ac');steel.addColorStop(1,'#594e77');
  for(const side of [-1,1]){
   const x=side*7,q=12+Math.sin(t*35+side)*2;
   poly('#9c48cf',[[x-3,14],[x+3,14],[x+2,29+q],[x,25+q],[x-3,28+q]]);
   poly('#57d7ee',[[x-2,15],[x+2,15],[x,23+q]]);
   poly('#fff4cb',[[x-1,15],[x+1,15],[x,24]]);
  }
  poly('#161b34',[[0,-23],[6,-17],[9,-7],[17,-3],[20,5],[19,15],[13,19],[6,14],[-6,14],[-13,19],[-19,15],[-20,5],[-17,-3],[-9,-7],[-6,-17]],'#070b17',2);
  for(const side of [-1,1]){
   const q=scar>0&&(scar%2?-1:1)===side;
   const pts=q?[[side*6,-4],[side*14,-2],[side*15,2],[side*11,5],[side*14,8],[side*8,13]]:[[side*6,-4],[side*16,-2],[side*19,5],[side*18,14],[side*13,17],[side*6,10]];
   poly(steel,pts,'#4c6381');
   poly(null,[[side*8,-2],[side*14,1],[side*(q?12:17),8]],q?'#ffbf74':'#e9acc4',1.5);
   poly('#a24899',[[side*10,8],[side*16,10],[side*(q?13:15),13],[side*9,11]]);
   if(power>1)rect('#96ffeb',side*(q?11:15)-1,4,2,2);
  }
  poly(steel,[[0,-21],[6,-15],[8,-3],[6,11],[0,16],[-6,11],[-8,-3],[-6,-15]],'#d1c5d1');
  poly('#132a48',[[0,-17],[4,-12],[4,-4],[0,-1],[-4,-4],[-4,-12]],'#79dcdc');
  poly(null,[[-2,-13],[0,-15],[2,-10],[2,-7]],'#d1ffff');
  poly('#704e80',[[-5,4],[0,7],[5,4],[4,10],[0,13],[-4,10]]);
  if(muzzle>0){g.globalAlpha*=unit(muzzle*14);for(const d of power>1?[-10,0,10]:[0])flash(d,-22,1-unit(muzzle*12),6);}
  g.restore();
 }
 function flagship(e,blink,warning){
  const chroma=e.hp<e.max*.45?'#f2667d':'#62e3d3';
  const armored=g.createLinearGradient(-51,-45,45,38);armored.addColorStop(0,'#8e779f');armored.addColorStop(.28,'#665985');armored.addColorStop(.70,'#382e56');armored.addColorStop(1,'#795175');
  poly('#19182e',[[0,-49],[11,-42],[18,-25],[43,-34],[54,-23],[56,-5],[50,19],[41,33],[31,45],[20,39],[13,23],[0,40],[-13,23],[-20,39],[-31,45],[-41,33],[-50,19],[-56,-5],[-54,-23],[-43,-34],[-18,-25],[-11,-42]],'#9e759e',2);
  for(const d of [-1,1]){
   poly(blink??armored,[[d*20,-23],[d*43,-30],[d*52,-21],[d*50,4],[d*44,18],[d*31,40],[d*23,32],[d*17,4]],'#b49ba6');
   poly('#271e43',[[d*31,-21],[d*43,-24],[d*47,-15],[d*43,9],[d*35,24],[d*28,26],[d*26,13]],'#9b6890');
   for(let i=0;i<6;i++){
    const y=-18+i*6,x=d*(43-i*.87);
    poly(null,[[x,y],[x-d*11,y+4]],i%2?'#a56b8b':'#624870',2);
    rect(i===1||i===4?chroma:'#a685a7',x-d*4-1,y+1,2,1.4);
   }
   for(const a of [26,39]){
    const x=d*a,y=a===26?31:20;
    oval('#21192e',x,y,4.7,7);oval(warning?'#fca56b':'#883b72',x,y+1,2.8,4.3);
    if(warning)rect('#fff4cd',x-1,y,2,4);
   }
   poly(null,[[d*17,-15],[d*15,16],[d*22,29]],'#c08baa',1);
   // Mechanical ink details readable at the flagship's screen size.
   poly('#4f4f75',[[d*23,-17],[d*35,-20],[d*34,-12],[d*24,-8]],'#2a2542');
   poly('#743652',[[d*45,-20],[d*50,-17],[d*50,-10],[d*45,-12]],'#e5849b');
   for(let j=0;j<5;j++){
    const X=d*(27+j*.65),Y=-13+j*4;
    poly(null,[[X,Y],[X+d*6,Y+1]],j%2?'#b18ba7':'#392f4b',1.2);
    rect(j%2?'#79c1c6':'#bb9fa6',d*(47-j*.82),-5+j*3,1.3,1.1);
   }
   for(let j=0;j<8;j++){
    const X=d*(21+seed(j+20)*27),Y=-20+seed(j+88)*38;
    rect(j%3?'#d098b287':'#e2cbbaad',X,Y,1.2,1.0);
   }
  }
  poly(blink??'#514063',[[0,-45],[11,-34],[16,-6],[13,13],[0,34],[-13,13],[-16,-6],[-11,-34]],'#d59bb5',1.5);
  poly('#191a39',[[0,-37],[7,-29],[6,-16],[0,-11],[-6,-16],[-7,-29]],'#9b9ac3');
  poly(null,[[-3,-29],[0,-33],[3,-29]],chroma,2);
  oval('#261a39',0,8,10,14);oval(warning?'#ff996a':chroma,0,8,6,8);oval('#fffad0',0,7,2.4,4);
  for(const d of [-1,1])for(let i=0;i<3;i++)rect(chroma,d*(7+i)-1,19+i*2,2,1.4);
  if(e.hp<e.max*.45)for(let i=0;i<3;i++)flash(-25+i*24,9+i*5,(e.age*.62+i*.32)%1,7);
 }
 function projectile(b,allied=false){
  const speed=Math.hypot(b.vx,b.vy??-279);
  g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.vy??-279,b.vx)+Math.PI/2);
  if(b.kind==='missile'){
   const k=4+Math.sin(b.age*63)*2;
   poly('#93395a',[[-3,3],[0,17+k],[3,3]]);poly('#ffac58',[[-2,5],[0,12+k],[2,5]]);
   poly('#d4788c',[[0,-7],[3,-3],[3,3],[5,7],[1,6],[-1,6],[-5,7],[-3,3],[-3,-3]],'#431b37');
   poly('#ffe5a0',[[0,-6],[2,-1],[0,0],[-2,-1]]);rect('#fff3bc',-1,2,2,2);
  }else if(allied){
   const c=b.color==='cyan'?'#6bf9ed':'#ff73c0', R=b.tier>3?3:2;
   poly(b.color==='cyan'?'#2586ac99':'#9e459499',[[0,-6],[R+2,-1],[R+1,11],[0,19],[-R-1,11],[-R-2,-1]]);
   poly(c,[[0,-5],[R,0],[R-1,9],[0,13],[-R+1,9],[-R,0]]);rect('#fff7d8',-.6,-2,1.2,9);
  }else{
   const r=b.r;
   poly('#9d3e5888',[[0,-r],[r+2,0],[r*.6,5],[0,Math.min(15,3+speed*.08)],[-r*.6,5],[-r-2,0]]);
   oval('#793052',0,0,r+1,r+1);oval(b.kind==='orb'?'#fe817f':'#ffc171',0,0,r,r);oval('#fff6c1',0,-1,r*.48,r*.57);
  }
  g.restore();
 }
 function cliff(x,y,k=1){
  g.save();g.translate(x,y);g.scale(k,k);
  poly('#4b374f',[[-106,-22],[-86,-43],[-63,-46],[-38,-70],[-4,-61],[17,-71],[40,-54],[67,-49],[91,-29],[109,2],[96,25],[57,39],[-72,39],[-110,13]],'#272437',2);
  poly('#755365',[[-105,-25],[-70,-40],[-61,-48],[-35,-66],[-4,-58],[14,-66],[36,-52],[59,-46],[27,-43],[-2,-50],[-42,-45],[-77,-20]],'#ae7985',1);
  poly('#352a47',[[-70,18],[-58,-12],[-42,-26],[-16,-37],[24,-39],[44,-27],[64,-14],[76,18],[49,32],[-56,30]],'#ac738c',2);
  poly('#16192d',[[-60,18],[-52,-3],[-37,-20],[-11,-29],[22,-33],[42,-20],[60,-7],[66,22],[41,33],[-42,30]],'#5c4667',2);
  poly('#25253e',[[-56,18],[-27,4],[32,3],[61,22],[42,34],[-43,34]],'#514460');
  poly(null,[[-94,-17],[-79,-8],[-82,10],[-71,24]],'#976b78',1);
  poly(null,[[45,-46],[58,-38],[74,-38],[91,-24]],'#b0808d',1);
  for(let i=0;i<40;i++){const X=seed(i+321)*195-97,Y=seed(i+30)*83-52;if(Math.abs(X)>67||Y<-41)rect(i%3?'#5e485c':'#ac808a',X,Y,1.2+seed(i)*3,1);}
  g.restore();
 }
 function outpost(t,progress,berth,ship,{takeoff=false}={}){
  const x=172,y=144,rx=111,ry=84;
  const planet=g.createRadialGradient(x-37,y-44,3,x,y,rx);planet.addColorStop(0,'#dfa598');planet.addColorStop(.39,'#9b6680');planet.addColorStop(.73,'#5e4169');planet.addColorStop(1,'#2f2540');
  oval('#936eac36',x,y,rx+4,ry+4);oval(planet,x,y,rx,ry);
  g.save();g.beginPath();g.ellipse(x,y,rx-.6,ry-.6,0,0,TAU);g.clip();
  const craters=[[-59,20,37,20],[-50,-42,33,16],[57,-31,47,18],[71,20,30,17],[2,56,40,17]];
  for(const [a,b,u,v] of craters){
   oval('#b281907d',x+a,y+b+1,u+4,v+3);oval('#624463',x+a,y+b,u,v);
   oval('#47334f',x+a-1,y+b+2,u-5,v-3);oval('#745069',x+a+3,y+b+6,u-8,v*.42);
   poly(null,[[x+a-u+3,y+b],[x+a-u*.7,y+b+v*.74],[x+a,y+b+v],[x+a+u*.64,y+b+v*.72]],'#d69c9e8e',1.2);
  }
  for(let i=0;i<89;i++){const X=x+seed(i+180)*216-108,Y=y+seed(i+59)*165-82;rect(i%5?'#744f725c':'#b77f9066',X,Y,1+seed(i+52)*3,1);}
  g.restore();
  cliff(168,147,.82);
  poly('#37364e',[[111,166],[133,153],[190,153],[211,162],[181,180],[116,181]],'#92768a');
  for(let i=0;i<8;i++)rect(i%2?'#11bab9':'#bb80d1',116+i*10,175,4,1);
  poly('#8c728d',[[175,140],[181,133],[202,133],[208,140],[208,160],[175,160]],'#c08ea4');
  rect('#233247',179,141,25,18);rect('#79e4d7',181,143,21,1.5);label('BUNKER',191,129,6,'#ffd9a8','center');
  berth(142,170,.82,progress>=.985&&!takeoff);
  if(progress<.985&&!takeoff)ship(34+125*progress,219-69*progress,.54+.155*progress,t,0);
  for(let i=0;i<17;i++){
   const X=(seed(i+432)*347+t*(1+i%3)*1.25)%365-24,Y=21+seed(i+564)*208;
   if(((X-x)/rx)**2+((Y-y)/ry)**2>1.17)shard(X,Y,3+seed(i+92)*11,seed(i+52)*TAU+t*.04);
  }
 }
 return {flash,shard,ringWreck,player,flagship,projectile,outpost,cliff};
}
