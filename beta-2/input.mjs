const keyOf={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',KeyZ:'a',KeyE:'a',Space:'a',KeyX:'b',KeyK:'b',Enter:'a',KeyP:'start',Escape:'start',KeyG:'grab',AltLeft:'b',AltRight:'b',ControlLeft:'a',ControlRight:'a',ShiftRight:'select'};
export function createInput({pad,a,b,start,select,onStart,onSelect,canCombo=()=>true}){
 const k=new Set(), held=new Set(), edge=new Set(), controllers=new Map();
 let axis={x:0,y:0}, lastSector=null, delta=0, guard=0, arm=0, step=0, lastStroke=0;
 function expire(t=performance.now()){if((step&&t>=arm)||(!step&&guard&&t>=guard)||!canCombo()){step=0;arm=0;guard=0;}}
 function tickAngle(x,y){
  expire();
  if(!canCombo()||Math.hypot(x,y)<.36){lastSector=null;delta=0;return;}
  const t=performance.now(), n=(Math.round(Math.atan2(y,x)/(Math.PI/4))+8)%8;
  if(lastSector===null||t-lastStroke>780){lastSector=n;delta=0;lastStroke=t;return;}
  if(n===lastSector)return;
  const d=((n-lastSector+12)%8)-4;
  if(Math.abs(d)>2){delta=0;} else if(Math.abs(delta)>1&&Math.sign(d)!==Math.sign(delta)){delta=0;}else delta+=d;
  lastSector=n;lastStroke=t;
  if(Math.abs(delta)>=8){guard=t+2300;step=0;delta=0;edge.add('guardComplete');}
 }
 function paintCross(x,y){pad.style.setProperty('--tilt-x',x+'px');pad.style.setProperty('--tilt-y',y+'px');pad.dataset.active=(x>.16?' right':x<-.16?' left':'')+(y>.16?' bottom':y<-.16?' top':'');}
 function keyDirection(){const x=(k.has('right')?1:0)-(k.has('left')?1:0),y=(k.has('down')?1:0)-(k.has('up')?1:0);tickAngle(x,y);paintCross(x,y);}
 const down=n=>k.has(n)||held.has(n);
 function press(n){
  const t=performance.now(); expire(t); if(n==='start'){onStart();return} if(n==='select'){onSelect();return}
  if(n==='grab'){edge.add('grab');guard=arm=step=0;return;}
  if(n==='a'&&t<guard&&!down('b')){step=1;arm=t+2000;return;}
  if(n==='b'&&t<arm&&step===2&&!down('a')){step=0;guard=0;arm=0;edge.add('twp');return;}
  if(n==='a'||n==='b'){if(down(n==='a'?'b':'a')){edge.delete('a');edge.delete('b');edge.add('grab');guard=arm=step=0;}else if(!edge.has('grab'))edge.add(n);}
 }
 function release(n){expire();if(n==='a'&&step===1){step=2;}}
 const clear=()=>{k.clear();held.clear();controllers.clear();edge.clear();axis={x:0,y:0};paintCross(0,0);delta=0;lastSector=null;guard=arm=step=0;for(const x of [a,b])x.dataset.held='false'};
 for(const event of ['touchstart','touchmove','touchend','dblclick'])pad.addEventListener(event,e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 function padMove(e){
  const r=pad.getBoundingClientRect();const rx=(e.clientX-r.left-r.width/2)/(r.width*.42),ry=(e.clientY-r.top-r.height/2)/(r.height*.42),mag=Math.hypot(rx,ry);
  if(mag<.19){axis={x:0,y:0};paintCross(0,0);return;}
  axis={x:rx/Math.max(1,mag),y:ry/Math.max(1,mag)};tickAngle(axis.x,axis.y);paintCross(axis.x,axis.y);
 }
 pad.addEventListener('pointerdown',e=>{e.preventDefault();if(controllers.has(pad))return;controllers.set(pad,e.pointerId);pad.setPointerCapture(e.pointerId);padMove(e)});
 pad.addEventListener('pointermove',e=>{if(controllers.get(pad)===e.pointerId)padMove(e)});
 for(const evt of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(evt,e=>{if(controllers.get(pad)!==e.pointerId)return;controllers.delete(pad);axis={x:0,y:0};paintCross(0,0);lastSector=null;delta=0});
 for(const [el,n] of [[a,'a'],[b,'b']]){el.addEventListener('pointerdown',e=>{e.preventDefault();if(controllers.has(el))return;controllers.set(el,e.pointerId);el.setPointerCapture(e.pointerId);held.add(n);el.dataset.held='true';press(n)});for(const evt of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(evt,e=>{if(controllers.get(el)!==e.pointerId)return;controllers.delete(el);held.delete(n);el.dataset.held='false';if(evt==='pointerup')release(n);else guard=arm=step=0});el.addEventListener('click',e=>{if(e.detail===0){press(n);release(n)}})}
 start.addEventListener('click',onStart);select.addEventListener('click',onSelect);
 addEventListener('keydown',e=>{const n=keyOf[e.code];if(!n||((e.metaKey||e.ctrlKey||e.altKey)&&!['ControlLeft','ControlRight','AltLeft','AltRight'].includes(e.code)&&!k.has(n))||e.target?.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space'))return;e.preventDefault();if(e.repeat)return;k.add(n);if(['left','right','up','down'].includes(n))keyDirection();else press(n)});
 addEventListener('keyup',e=>{const n=keyOf[e.code];if(!n)return;k.delete(n);if(['left','right','up','down'].includes(n))keyDirection();else release(n)});
 addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 return {clear,diagnostic:()=>({lastSector,delta,guard:Math.round(guard-performance.now()),arm:Math.round(arm-performance.now()),step,held:[...held],axis}),read(){
  expire();
  const x=axis.x||((k.has('right')?1:0)-(k.has('left')?1:0)),y=axis.y||((k.has('down')?1:0)-(k.has('up')?1:0));
  const result={x,y,left:x<-.21,right:x>.21,up:y<-.21,down:y>.21,a:down('a')&&step===0,b:down('b'),aPressed:edge.has('a')||edge.has('grab'),bPressed:edge.has('b')||edge.has('grab'),grabPressed:edge.has('grab'),twpPressed:edge.has('twp'),guardReady:performance.now()<guard||step>0,comboStage:step===2?'b':step===1?'release':performance.now()<guard?'a':null,guardComplete:edge.has('guardComplete')};
  edge.clear();return result;
 }};
}
