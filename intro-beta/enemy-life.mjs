const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const finite=Number.isFinite;
const overlaps=(a,b)=>a.x<b.x+b.w+4&&a.x+a.w+4>b.x&&a.y<b.y+b.h+3&&a.y+a.h+3>b.y;
export function layoutEnemyBars(targets,view){
 const w=Math.min(68,Math.max(46,Math.round(view.width*.19))),h=20;
 const top=Math.max(2,Math.min(view.top??48,view.height-h-4));
 const bottom=Math.max(top,view.height-h-5),right=Math.max(3,view.width-w-3);
 const valid=targets.filter(t=>t.hp>0&&t.max>0&&finite(t.x)&&finite(t.y)&&t.x>=-13&&t.x<=view.width+13&&t.y>=-20&&t.y<=view.height+13);
 const out=[];
 for(const a of valid){
  const idealX=clamp(a.x-w/2,3,right),idealY=clamp(a.y-h-6,top,bottom);
  const gap=w+5,step=h+4;
  const candidates=[[0,0],[0,-step],[-gap,0],[gap,0],[0,-step*2],[-gap,-step],[gap,-step],[0,step],[0,-step*3],
   [-gap*2,0],[gap*2,0],[-gap,step],[gap,step],[0,step*2]];
  // A second pass starts from the clamped anchor so a tight edge can't consume the only free column.
  for(const rows of [-1,0,1,2,-2])for(const cols of [-2,-1,1,2])candidates.push([cols*gap,rows*step]);
  const options=candidates.map(([dx,dy],i)=>{const x=clamp(idealX+dx,3,right),y=clamp(idealY+dy,top,bottom);return {x,y,w,h,rank:i};});
  const rect=options.find(q=>out.every(b=>!overlaps(q,b)))??options.reduce((best,q)=>{
   const hits=v=>out.filter(b=>overlaps(v,b)).length;
   return hits(q)<hits(best)?q:best;
  });
  out.push({...a,...rect,anchorX:clamp(a.x,2,view.width-2),anchorY:clamp(a.y,2,view.height-2)});
 }
 return out;
}
export function attachEnemyLife(host){
 const layer=document.createElement('div');layer.id='enemy-life';layer.hidden=true;host.append(layer);
 const markers=new Map();
 function hide(){if(!layer.hidden)layer.hidden=true;}
 function render(targets,view){
  if(!targets?.length||!view.width||!view.height){hide();return;}
  const poses=layoutEnemyBars(targets,view);
  if(!poses.length){hide();return;}
  if(layer.hidden)layer.hidden=false;
  for(const entry of markers.values())entry.active=false;
  for(const p of poses){
   let e=markers.get(p.id);
   if(!e){
    const wrapper=document.createElement('div'),line=document.createElement('i'),label=document.createElement('span'),track=document.createElement('div'),fill=document.createElement('i');
    wrapper.className='enemy-life-mark';wrapper.dataset.enemy=p.id;line.className='enemy-life-link';line.setAttribute('aria-hidden','true');
    wrapper.append(label,track);track.className='enemy-life-track';track.append(fill);
    track.setAttribute('role','progressbar');track.setAttribute('aria-label','Vita: '+p.name);track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(p.max));
    label.textContent=p.name;layer.append(line,wrapper);
    e={wrapper,line,track,fill,active:true,hp:null};markers.set(p.id,e);
   }
   e.active=true;e.wrapper.hidden=false;
   e.wrapper.style.width=p.w+'px';e.wrapper.style.transform='translate('+Math.round(p.x)+'px,'+Math.round(p.y)+'px)';
   if(e.hp!==p.hp){e.hp=p.hp;e.track.setAttribute('aria-valuenow',String(p.hp));e.fill.style.width=clamp(100*p.hp/p.max,0,100)+'%';}
   const x=clamp(p.anchorX,p.x+4,p.x+p.w-4),y=p.anchorY<p.y?p.y:p.y+p.h-1,dx=p.anchorX-x,dy=p.anchorY-y,d=Math.hypot(dx,dy);
   e.line.hidden=d<3;
   e.line.style.width=d+'px';e.line.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(dy,dx)+'rad)';
  }
  for(const e of markers.values())if(!e.active){e.wrapper.hidden=true;e.line.hidden=true;}
 }
 return {hide,render};
}
