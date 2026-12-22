/* A responsive camera/compositor: all positions remain in the original 960×540
   logical world. Only the presentation changes, never collision or controls. */
const W=960,H=540;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const fixed=new Set(['reveal','ending']);
const inside=new Set(['room','rewrite']);
const tracked=new Set(['road','approach','threshold','aurora','space','guardiano']);
export function cameraFrame({phase,stage={},width,height,battle=null,last=null,dt=1/60}){
 const w=Math.max(1,width),h=Math.max(1,height),aspect=w/h,fit=Math.min(w/W,h/H);
 const sub=stage.sub??'';
 if(phase==='pascalz'&&battle){const scale=Math.min(w/W,h/375),sw=W,sh=Math.min(H,h/scale);return{x:0,y:Math.max(0,H-sh),sw,sh,scale,dx:(w-W*scale)/2,dy:(h-sh*scale)/2,kind:'duel'};}
 if(fixed.has(phase)||sub==='reading')
  return{x:0,y:0,sw:W,sh:H,scale:fit,dx:(w-W*fit)/2,dy:(h-H*fit)/2,kind:'fixed'};
 const portrait=aspect<1.38;
 let scale, targetX=480,targetY=270,kind='framed';
 if(phase==='threshold'&&['elevator','hush','white'].includes(sub)){scale=portrait?Math.min(w/420,h/540):Math.max(fit,Math.min(w/700,h/375));targetX=((stage.x??495)+(stage.companion?.x??435))/2;targetY=340;kind='void-close';}
 else if(battle){
  // Fixed camera magnification per orientation, independent of player distance.
  // Reserve the header lane for legible HUD. Do not cut inside the fighters.
  scale=portrait?Math.min(w/530,h/390):Math.min(w/960,h/280);
  targetX=battle.p.x-battle.camera+(battle.p.dir??1)*48;
  targetY=350;kind='arena';
 }else if(inside.has(phase)){
  scale=portrait?Math.min(w/410,h/540):Math.max(fit,Math.min(w/720,h/320));
  const x=stage.x??365, ally=stage.ally?.x??stage.companion?.x??(x-60);
  const target=sub==='portal'||sub==='rift'?643:stage.met?.has('desk')?642:445;
  // Follow the actors as Demo 6 does, while framing the active nearby interaction.
  targetX=x*.74+clamp(ally,x-125,x+125)*.12+clamp(target,x-170,x+170)*.14;
  targetY=clamp((stage.y??343)-55,230,365);kind='room';
 }else if(tracked.has(phase)){
  scale=portrait?Math.min(w/490,h/435):Math.max(fit,Math.min(w/820,h/340));
  targetX=(stage.x??480)+(stage.face??1)*85;
  if(phase==='space')targetX=(stage.x??390)-clamp((stage.x??390)-390,0,1945)+70;
  targetY=350;
 }else return{x:0,y:0,sw:W,sh:H,scale:fit,dx:(w-W*fit)/2,dy:(h-H*fit)/2,kind:'fixed'};
 const sw=Math.min(W,w/scale),sh=Math.min(H,h/scale);
 let cx=clamp(targetX,sw/2,W-sw/2),cy=clamp(targetY,sh/2,H-sh/2);
 if(last?.kind===kind&&Math.abs(last.sw-sw)<2&&Math.abs(last.sh-sh)<2){
  const q=1-Math.exp(-Math.max(.001,dt)*12);
  cx=clamp(last.x+last.sw/2+(cx-last.x-last.sw/2)*q,sw/2,W-sw/2);
  cy=clamp(last.y+last.sh/2+(cy-last.y-last.sh/2)*q,sh/2,H-sh/2);
 }
 return{x:cx-sw/2,y:cy-sh/2,sw,sh,scale,dx:(w-sw*scale)/2,dy:(h-sh*scale)/2,kind};
}
function label(g,text,x,y,size,color='#eadfce',align='left'){
 g.font='700 '+size+'px system-ui,sans-serif';g.textAlign=align;g.fillStyle=color;g.fillText(text,x,y);
}
function meter(g,x,y,w,h,frac,color){
 g.fillStyle='#141520df';g.fillRect(x,y,w,h);g.strokeStyle='#888aac';g.strokeRect(x+.5,y+.5,w-1,h-1);
 g.fillStyle=color;g.fillRect(x+2,y+2,Math.max(0,(w-4)*clamp(frac??0,0,1)),Math.max(0,h-4));
}
function hud(g,w,h,b){
 const f=clamp(Math.min(w/420,h/420),.75,1.7),size=11*f, bw=Math.min(132*f,w*.39), boss=b.enemies.find(e=>e.hp>0&&e.type==='boss');
 const twp=['guardiano','assault','pascalz'].includes(b.phase)&&document.querySelector('#twp-status')?.hidden!==false;
 g.fillStyle='#171825d9';g.fillRect(0,0,w,Math.min(h,((twp||b.p.arm)?72:39)*f));
 label(g,b.p.id==='evy'?'EVY':'IGNAZIO',9*f,16*f,size,'#fad114');
 meter(g,9*f,21*f,bw,9*f,b.hp/(b.p.id==='evy'?300:200),'#e56b79');
 if(boss){
  label(g,boss.name?.toUpperCase()??'BOSS',w-9*f,16*f,size,'#e7ddff','right');
  meter(g,w-bw-9*f,21*f,bw,9*f,boss.hp/boss.maxHP,'#8c77e9');
 }
 if(twp){const active=b.cast>0||!!b.portal;label(g,active?(b.cast>0?'TWP · EVY':'TWP · VARCO'):b.charge>=99.9?'TWP · PRONTA':'TWP',9*f,45*f,size,'#dbc2ef');meter(g,9*f,49*f,bw,7*f,active?(b.cast>0?b.cast/5.4:b.portal.t/4.9):b.charge/100,'#b587ec');}
 if(b.p.arm)label(g,(b.p.arm.type??'').toUpperCase()+' ×'+b.p.arm.ammo,9*f,(twp?69:45)*f,size,'#fff2c1');
}
export function createCameraPresenter(view,logical){
 const g=view.getContext('2d',{alpha:false});
 let last=null,key='';
 function sync(){const dpr=Math.min(2,window.devicePixelRatio||1);const w=Math.max(1,Math.round(view.clientWidth*dpr)),h=Math.max(1,Math.round(view.clientHeight*dpr));if(view.width!==w||view.height!==h){view.width=w;view.height=h;last=null;}return{w,h};}
 return {present({phase='room',stage={},combat=null,scene=null,dt=1/60,loading=0}={}){
  const {w,h}=sync();
  g.setTransform(1,0,0,1,0,0);
  const battle=combat?.snapshot();
  view.parentElement.dataset.cameraKind=battle?'combat':scene?'city':phase==='room'||phase==='rewrite'?'room':'scene';
  if(scene){
   scene.draw(g,w,h);
   if(loading>0){g.fillStyle='rgba(0,0,0,'+clamp(loading/.25,0,1)+')';g.fillRect(0,0,w,h);}
   last=null;key=phase;return;
  }
  if(key!==phase){last=null;key=phase;}
  const f=cameraFrame({phase,stage,width:w,height:h,battle,last,dt});last=f;
  // The actual scene is never stretched. If a deliberately fixed composition
  // has spare glass, use a subtle color field rather than a giant black border.
  const pad=g.createLinearGradient(0,0,0,h);pad.addColorStop(0,'#1c1c24');pad.addColorStop(.52,'#08080c');pad.addColorStop(1,'#111119');g.fillStyle=pad;g.fillRect(0,0,w,h);
  if(f.kind==='void-close'){g.fillStyle=stage.sub==='white'?(stage.delay>1?'#fff':'#dddce3'):'#000';g.fillRect(0,0,w,h);}
  if(f.kind==='fixed'&&fixed.has(phase)){g.fillStyle='#000';g.fillRect(0,0,w,h);}
  g.imageSmoothingEnabled=true;
  if(f.kind==='arena'||f.kind==='duel'){
   // Embedded original HUD is in y<120; never crop it into the world.
   // Preserve the original pixels below that band and redraw an independent HUD.
   const sy=Math.max(121,f.y), cut=Math.max(0,sy-f.y), height=Math.max(1,f.sh-cut);
   g.drawImage(logical,f.x,sy,f.sw,height,f.dx,f.dy+cut*f.scale,f.sw*f.scale,height*f.scale);
   hud(g,w,h,battle);
   // Provide an edge cue when the combat camera is narrower than the stage.
   if(battle.go){label(g,phase==='aurora'?'‹ GO!':'GO! ›',phase==='aurora'?12:w-12,h*.76,Math.max(16,w*.038),'#fad114',phase==='aurora'?'left':'right');}
   if(battle.defeated){g.fillStyle='#080914ba';g.fillRect(0,0,w,h);label(g,'EVY E IGNAZIO',w/2,h/2-9,Math.max(16,w*.042),'#fff1dc','center');label(g,'A · Riprova lo scontro',w/2,h/2+22,Math.max(13,w*.034),'#fad114','center');}
  }else g.drawImage(logical,f.x,f.y,f.sw,f.sh,f.dx,f.dy,f.sw*f.scale,f.sh*f.scale);
  if(f.kind==='room'||f.kind==='framed'){
   const hero=phase==='space'?(stage.x??390)-clamp((stage.x??390)-390,0,1945):(stage.x??480);
   const target=inside.has(phase)?stage.met?.has('desk')?642:445:phase==='space'?null:phase==='aurora'&&stage.sub==='bar-exit'?122:phase==='aurora'?786:phase==='threshold'||phase==='approach'?850:phase==='road'?840:phase==='guardiano'?826:null;
   if(target!==null&&Math.abs(target-hero)>55&&(target<f.x+12||target>f.x+f.sw-12)){
    const right=target>hero;label(g,right?'GO ›':'‹ GO',right?w-10:10,h*.58,Math.max(14,w*.034),'#fad114',right?'right':'left');
   }
  }
  return f;
 }};
}
