// Visual feedback only. Demo 6's original joystick receives exactly the same event stream.
const selector='[data-testid="virtual-joystick"]';
let active=null;
const opts={capture:true,passive:true};
function paint(e){
 if(!active||active.id!==e.pointerId)return;
 const {pad,x,y}=active,dx=e.clientX-x,dy=e.clientY-y,scale=3/Math.max(38,Math.hypot(dx,dy));
 pad.style.setProperty('--tv6-cross-x',dx*scale+'px');
 pad.style.setProperty('--tv6-cross-y',dy*scale+'px');
 pad.toggleAttribute('data-tv6-pressed',true);
}
function clear(e){
 if(!active||(e&&'pointerId' in e&&active.id!==e.pointerId))return;
 active.pad.style.removeProperty('--tv6-cross-x');
 active.pad.style.removeProperty('--tv6-cross-y');
 active.pad.removeAttribute('data-tv6-pressed');
 active=null;
}
document.addEventListener('pointerdown',e=>{
 const pad=e.target instanceof Element?e.target.closest(selector):null;
 if(!pad||active)return;
 const r=pad.getBoundingClientRect();
 active={pad,id:e.pointerId,x:r.left+r.width/2,y:r.top+r.height/2};
 paint(e);
},opts);
document.addEventListener('pointermove',paint,opts);
for(const event of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(event,clear,opts);
window.addEventListener('blur',clear,opts);
