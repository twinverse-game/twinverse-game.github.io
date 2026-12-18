// The closing title card is a DOM animation. Once started it doesn't need
// WebGL, canvas blits, or any more frames from the simulation.
export const ENDING_START=1.98, ENDING_END=7.95;
export function chapterFinale(scene){
 const overlay=scene.querySelector('#chapter-ending');
 const plate=overlay.querySelector('.ending-door');
 let active=false;
 return {
  start(bounds){
   if(active)return;
   active=true;
   if(bounds && [bounds.x,bounds.y,bounds.w,bounds.h].every(Number.isFinite)
      && bounds.w>.019&&bounds.w<.24&&bounds.h>.09&&bounds.h<.52
      && bounds.x>.12&&bounds.x+bounds.w<.96&&bounds.y>.08&&bounds.y+bounds.h<.91){
    for(const [key,value] of Object.entries(bounds))plate.style.setProperty('--door-'+key,value*100+'%');
   }
   overlay.hidden=false;
   scene.setAttribute('data-chapter-finale','');
  },
  reset(){
   active=false;overlay.hidden=true;plate.removeAttribute('style');
   scene.removeAttribute('data-chapter-finale');
  }
 };
}
