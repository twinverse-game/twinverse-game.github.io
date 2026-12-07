// Fixed-orbit cel sheet: five independently drawn angles, mirrored only for the
// opposite side. There is no scale-by-angle, projected skeleton or mesh roll.
const file=new URL('./ignazio-seated-orbit.webp?v=r48',import.meta.url);
const atlas=typeof Image==='undefined'?null:new Image();if(atlas)atlas.src=file;
const columns=[4,3,2,1,0,1,2,3], flip=[false,false,false,false,false,true,true,true];
export function letterCel(frame,dir){
 const t=frame/18;
 return {row:t<.77?0:1,col:columns[dir&7],mirror:flip[dir&7],writing:t>=1.55};
}
export function drawLetterCel(g,heads,{frame,dir,w,h}){
 const c=letterCel(frame,dir),t=frame/18,feet=h*.976;
 if(t<.25||!atlas?.complete||!atlas.naturalWidth){
  g.imageSmoothingEnabled=false;g.drawImage(heads,(dir&7)*215,0,215,350,0,0,w,h);return;
 }
 const celW=256,celH=320,scale=.99, sx=w/1.04*(1.62/h)*scale, sy=scale;
 const outW=celW*sx,outH=celH*sy;
 // Texture coordinates of the footprint/buttocks don't depend on the viewing direction.
 g.save();g.translate(w*.5,feet-310*sy);if(c.mirror)g.scale(-1,1);
 g.imageSmoothingEnabled=false;
 const draw=()=>g.drawImage(atlas,c.col*celW,c.row*celH,celW,celH,-outW*.5,0,outW,outH);
 draw();
 if(c.writing&&(dir&7)!==0){
  // The key taps are deliberately sub-pixel in world scale. Only the knuckles/cuff
  // are redrawn in this band; the torso, face, knees and footprint never wobble.
  const band=c.col===0?[73,183]:c.col===1?[109,169]:c.col===2?[124,170]:[113,170];
  const side=c.col===0?(frame%4<2?-1:1):1,shift=(frame%4<2?1.9:.2);
  g.save();g.beginPath();g.rect(side*13-17,band[1]-11,34,13);g.clip();g.translate(0,shift);draw();g.restore();
 }
 g.restore();
}
