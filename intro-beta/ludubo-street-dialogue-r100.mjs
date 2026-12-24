/** Optional, proximity-based street dialogue. Glyphs are authored symbols,
 * not Unicode taken from a real language. No mission/progression state. */
const portraits={
 pilot:{name:'Corriere',portrait:'./ritratto-ludubo-corriere-r100.webp'},
 visitor:{name:'Passante',portrait:'./ritratto-ludubo-passante-r100.webp'},
 drone:{name:'Drone di servizio',portrait:'./ritratto-ludubo-drone-r100.webp'}
};
const barks={
 0:{text:'Ehi, straniero! Vieni qua.'},
 1:{glyphs:[0,1,2,3,1,4]},
 2:{glyphs:[3,5,0,2,4,3,6]},
 3:{text:'Se cerchi l’Esperto, guarda le vetrine. È l’unica luce calda del viale.'},
 4:{glyphs:[6,5,2,5,1]},
 6:{text:'Ti serve un passaggio? Oggi il monopattino non decide più da solo.'},
 9:{glyphs:[5,4,3,2,0,6]},
 13:{glyphs:[4,0,3,6,2]}
};
export function createStreetBarks(){
 const heard=new Set();let active=null,freeAt=0;
 return {
  tick(t,x,y,passers,eligible){
   if(!eligible){active=null;return null;}
   if(active&&t>=active.until)active=null;
   if(active||t<freeAt)return active;
   let selected=null,dmin=31;
   for(const q of passers){
    const d=Math.hypot(x-q.x,y-q.y);
    if((barks[q.id]||(q.id%5===0))&&!heard.has(q.id)&&d<dmin){
     dmin=d;selected=q;
    }
   }
   if(!selected)return null;
   const line=barks[selected.id]??(selected.kind==='pilot'?{text:'Il porto è sempre più affollato.'}:selected.kind==='drone'?{glyphs:[3,0,4,2,6]}:{glyphs:[2,4,1,6,3]}),len=line.glyphs?3.2:Math.min(5.2,2.1+line.text.length*.045);
   heard.add(selected.id);freeAt=t+len+1.05;
   active={key:selected.id,actor:{id:'ludubo-'+selected.kind,...portraits[selected.kind]},...line,until:t+len};
   return active;
  }
 };
}
const glyphAtlas=[
 ['M2 3h7v10H4m1-8 7 3m-9 5 7-5',[[3,8],[12,3]]],
 ['M2 2v12m0-7h10M7 3v9h5m-6 2 6-4',[[12,3],[11,14]]],
 ['M2 4h10M3 9l8-5v10M3 12h5m-2-5v7',[[2,2],[13,9]]],
 ['M6 2 2 6h10L8 9v5H3m8-3 2 3m-2-5v-2',[[2,9],[12,2]]],
 ['M2 8h11M4 3l3 5-4 5m7-10 2 3-2 2v6',[[2,4],[12,12]]],
 ['M3 3h8v4H3v7h7M7 2v12m3-4h3',[[1,8],[13,13]]],
 ['M2 3v9h9V5H7m-2 0 6 7m-4-7V2m1 12h5',[[3,14],[12,2]]]
];
export function showStreetGlyphs(container,sequence){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 const w=sequence.length*17+2;
 svg.setAttribute('viewBox','0 0 '+w+' 17');svg.setAttribute('width',String(w));svg.setAttribute('height','17');
 svg.setAttribute('role','img');svg.setAttribute('aria-label','Battuta in lingua di Lùdubo, non tradotta');
 svg.style.cssText='max-width:100%;height:auto;vertical-align:middle;color:#bcecff';
 for(const [i,index] of sequence.entries()){
  const [ink,dots]=glyphAtlas[index];
  const g=document.createElementNS(ns,'g');g.setAttribute('transform','translate('+(i*17+1)+' 0)');
  const p=document.createElementNS(ns,'path');p.setAttribute('d',ink);p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.2');p.setAttribute('stroke-linejoin','miter');g.append(p);
  for(const [x,y] of dots){const c=document.createElementNS(ns,'circle');c.setAttribute('cx',String(x));c.setAttribute('cy',String(y));c.setAttribute('r','.9');c.setAttribute('fill','currentColor');g.append(c);}
  svg.append(g);
 }
 container.replaceChildren(svg);
}
