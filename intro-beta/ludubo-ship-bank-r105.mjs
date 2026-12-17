// Seven dedicated ink-and-painted bank cels registered to the flight sprite.
// Texture is the approved original overhead craft. The swept sculling edge,
// side panels and lighting are drawn anew for every tilt, not just rotated.
const TILE=192, COUNT=7;
let bank=null,source=null;
const hull=[[0,-.469],[.075,-.438],[.129,-.33],[.147,-.151],[.453,-.02],
 [.451,.103],[.38,.133],[.173,.157],[.162,.395],[.103,.475],[-.103,.475],
 [-.162,.395],[-.173,.157],[-.38,.133],[-.451,.103],[-.453,-.02],[-.147,-.151],[-.13,-.33],[-.075,-.438]];
const sideColors=['#241d31','#423e58','#4a425b','#353847','#514459','#413741','#33324a','#211d31','#574855','#282334','#242333','#242333','#373443','#292b40','#292b40','#292a39','#2a293b','#232239','#211d2b'];
function shape(g,ps,color,outline,width=1){
 g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();
 g.fillStyle=color;g.fill();if(outline){g.strokeStyle=outline;g.lineWidth=width;g.stroke();}
}
function atlas(ship){
 const out=document.createElement('canvas');out.width=TILE*COUNT;out.height=TILE;
 const g=out.getContext('2d');g.imageSmoothingEnabled=true;
 for(let f=0;f<COUNT;f++){
  const bank=f/(COUNT-1),wide=1-.23*bank,z=bank*11,side=bank*18;
  g.save();g.translate(f*TILE+TILE*.5,TILE*.5);
  const point=([x,y])=>[x*TILE*wide,y*TILE-18*bank*x+bank*5*x*Math.abs(y)];
  if(f>0){
   const ps=hull.map(point);
   for(let n=0;n<9;n++){
    const [x,y]=ps[n],[u,v]=ps[n+1],height=(n<2?.45:n<5?.80:1)*z;
    const floor=[x+side*(n<2?.57:1),y+height],low=[u+side*(n<2?.57:1),v+height];
    shape(g,[[x,y],[u,v],low,floor],sideColors[n],'#181525',1.8);
    if(n===4||n===6||n===8){
     const at=n===8?.28:.49;
     const a=[x+(u-x)*at+side*.52,y+(v-y)*at+height*.52];
     shape(g,[[a[0]-3,a[1]+1],[a[0],a[1]-2],[a[0]+5,a[1]],[a[0]+1,a[1]+2]],n===8?'#58d8dc':'#ae718a');
    }
   }
  }
  g.transform(wide,-.098*bank,.025*bank,1,-1.5*bank,0);
  g.drawImage(ship,192,0,192,192,-96,-96,192,192);
  g.restore();
 }
 return out;
}
export function paintLuduboShipBank(g,ship,tilt){
 if(!ship?.naturalWidth||ship.naturalWidth<576||typeof document==='undefined'||tilt<.06)return false;
 if(ship!==source){source=ship;bank=atlas(ship);}
 // Interpolate opacity across authored cels, keeping the same centre and fins.
 const n=Math.max(0,Math.min(COUNT-1,tilt*(COUNT-1))),lo=Math.floor(n),hi=Math.min(COUNT-1,lo+1),f=n-lo;
 const a=g.globalAlpha;
 if(f<.998){g.globalAlpha=a;g.drawImage(bank,lo*TILE,0,TILE,TILE,-25,-25,50,50);}
 if(f>.002){g.globalAlpha=a*f;g.drawImage(bank,hi*TILE,0,TILE,TILE,-25,-25,50,50);}
 g.globalAlpha=a;return true;
}
