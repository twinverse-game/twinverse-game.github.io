import './console-r16.js';

const selector='[data-testid="virtual-joystick"]';
const chassis='[data-testid="console-chassis"]';
const padFor=e=>e.target instanceof Element?e.target.closest(selector):null;
const prevent=e=>{if(e.cancelable)e.preventDefault();};
const capture={capture:true,passive:false};
const nativeTouchEvents='ontouchstart' in window;
const pointerId=0x5a6;
let active=null;

function dispatch(type,pad,finger){
 const down=type==='pointerdown'||type==='pointermove';
 const event=new PointerEvent(type,{
  bubbles:true,cancelable:true,composed:true,pointerType:'touch',pointerId,
  isPrimary:true,clientX:finger.clientX,clientY:finger.clientY,button:type==='pointermove'?-1:0,buttons:down?1:0
 });
 if(type!=='pointerdown'){pad.dispatchEvent(event);return;}
 // The game's joystick captures hardware pointers in its down handler.
 // A forwarded touch is already routed explicitly, even outside the pad.
 const original=Object.getOwnPropertyDescriptor(pad,'setPointerCapture');
 const capturePointer=pad.setPointerCapture;
 Object.defineProperty(pad,'setPointerCapture',{configurable:true,value(id){
  if(id!==pointerId)capturePointer.call(this,id);
 }});
 try{pad.dispatchEvent(event);}
 finally{if(original)Object.defineProperty(pad,'setPointerCapture',original);else delete pad.setPointerCapture;}
}
function match(touches){return active&&Array.from(touches).find(f=>f.identifier===active.finger.identifier);}
function finish(type,finger){
 if(!active)return;
 const {pad,finger:last}=active;
 active=null;dispatch(type,pad,finger??last);
}
if(nativeTouchEvents){
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel']){
  // Suppress only the duplicate hardware touch stream on the joystick itself.
  // Mouse, pen, A/B and all other controls keep their normal events.
  document.addEventListener(type,e=>{
   if(e.isTrusted&&e.pointerType==='touch'&&padFor(e))e.stopImmediatePropagation();
  },true);
 }
 document.addEventListener('touchstart',e=>{
  const pad=padFor(e);
  if(!pad)return;
  prevent(e);
  const finger=e.changedTouches[0];
  if(!finger||active)return;
  active={pad,finger};
  dispatch('pointerdown',pad,finger);
 },capture);
 document.addEventListener('touchmove',e=>{
  if(padFor(e))prevent(e);
  const finger=match(e.changedTouches);
  if(!finger)return;
  prevent(e);active.finger=finger;
  dispatch('pointermove',active.pad,finger);
 },capture);
 for(const type of ['touchend','touchcancel'])document.addEventListener(type,e=>{
  if(padFor(e))prevent(e);
  const finger=match(e.changedTouches);
  if(finger)finish(type==='touchcancel'?'pointercancel':'pointerup',finger);
 },capture);
 window.addEventListener('blur',()=>finish('pointercancel'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish('pointercancel');});
}
document.addEventListener('dblclick',e=>{if(padFor(e))prevent(e);},capture);
for(const type of ['gesturestart','gesturechange'])document.addEventListener(type,e=>{
 if(e.target instanceof Element&&e.target.closest(chassis))prevent(e);
},capture);
