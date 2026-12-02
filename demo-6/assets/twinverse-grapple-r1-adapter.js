import {createGrappleDirector} from './twinverse-grapple-r1-director.js';
export function makeGrappleAdapter(){
 const directors=new WeakMap();let queued=false, gHeld=false;
 const pressed=keys=>keys.has('KeyG')||keys.has('g')||keys.has('G');
 function clear(d){if(d.ignazio)d.ignazio.arcadeGrapple=null;if(d.evy)d.evy.arcadeGrapple=null;}
 function install(d){const s={controller:createGrappleDirector({minX:-4.65,maxX:4.65}),elapsed:0,throwDelay:3.6,lastAiAttack:0,ignored:0};directors.set(d,s);return s}
 function assign(to,p,z){if(p){to.x=p.x;to.y=p.y;to.z=z;to.facing=p.facing;to.vy=0;}}
 const frame=(phase,p)=>phase==='windup'?0:phase==='latched'?(p<.65?1:2):phase==='miss'?0:3;
 return {
  queueInput(){queued=true},
  consumeInput(keys){const g=pressed(keys),v=queued||(g&&!gHeld);queued=false;gHeld=g;return v},
  reset(d){directors.delete(d);clear(d)},
  step(d,dt,input,z,rules={}){
   const s=directors.get(d)??install(d),c=s.controller;
   const I=d.ignazio,E=d.evy;
   s.elapsed+=dt;
   if(!c.active){
    const playerRequest=!!input.arcadeGrapple;
    if(playerRequest && I.attackTimer<=0 && (I.dodgeTimer??0)<=0){
     if(c.request('trip',I,E,{rearWindow:true})){I.attackTimer=0;I.attackHasHit=false;I.isDashing=false;E.telegraphTimer=0;E.activeStrikeTimer=0;}
    }
    if(!c.active && s.elapsed>s.throwDelay && E.telegraphTimer>0 && (I.dodgeTimer??0)<=0 && !I.isParrying && !input.action2Held && I.attackTimer<=0 && Math.abs(I.x-E.x)<1.01 && c.request('throw',E,I)){
      s.throwDelay=s.elapsed+7.5;E.telegraphTimer=0;E.activeStrikeTimer=0;E.attackCooldown=.65;
    }
   }
   const kind=c.active;
   const out=c.tick(dt,{attacker:kind==='throw'?E:I,victim:kind==='throw'?I:E,escape:kind==='throw'&&(input.action2JustPressed||input.moveY>.55)});
   clear(d);
   if(!out.kind)return false;
   const attacker=out.kind==='trip'?I:E,victim=out.kind==='trip'?E:I;
   assign(attacker,out.attacker,z);assign(victim,out.victim,z);
   const p=out.phase,u=out.progress;
   attacker.arcadeGrapple={mode:out.kind==='trip'?'ign-grab':'evy-grab',frame:frame(p,u),facing:attacker.facing,depth:-.018};
   if(out.victim)victim.arcadeGrapple={mode:out.kind==='trip'?'evy-receive':'ign-receive',frame:p==='latched'?(out.kind==='throw'?0:1):p.startsWith('flight')?(u<.72?(out.slip?2:1):2):3,facing:attacker.facing,depth:.016};
   for(const event of out.events){
    if(event.type==='anticipate')d.audio.playSwing?.(out.kind==='trip');
    if(event.type==='release')d.audio.playSwing?.(out.kind==='trip');
    if(event.type==='impact'){
      const quietTrip=event.kind==='trip'&&event.index===2;
      if(event.index===1){
        if(event.kind==='trip'&&rules.trip){
          const hit=rules.trip(d.ignazioHitsOnEvy,d.evyHp);
          d.ignazioHitsOnEvy=hit.nextHitsOnEvy;d.evyHp=hit.nextEvyHp;
          if(hit.triggerGreyFlash){d.beat=16;d.triggerGreyInterference?.()}
        }else if(event.kind==='throw'&&rules.throw){
          const hit=rules.throw(d.ignazioHp,22,false,false);d.ignazioHp=hit.nextIgnazioHp;s.knockout=hit.knockedDown;
        }
        victim.hitFlash=.75;
      }
      if(!quietTrip){d.audio.playHit?.(event.kind==='throw');d.screenShakeTrauma=Math.max(d.screenShakeTrauma??0,.38*event.strength);}
      d.triggerDustPuff?.(event.x,z,attacker.facing==='left'?-1:1);
    }
    if(event.type==='complete'||event.type==='escape'){
      I.attackTimer=0;I.isParrying=false;I.isDashing=false;E.telegraphTimer=0;E.activeStrikeTimer=0;E.attackCooldown=Math.max(.65,E.attackCooldown||0);
      if(event.type==='complete'&&out.victim&&Math.abs(I.x-E.x)<.48){
        const dither=I.x<=E.x?-1:1;
        I.x=Math.max(-4.65,Math.min(4.65,I.x+dither*.25));E.x=Math.max(-4.65,Math.min(4.65,E.x-dither*.25));
      }
    }
   }
   d.physicsArena.syncPositions(I.x,I.y,z,E.x,E.y,z,d.knobDropped,d.knobY);
   if(s.knockout&&out.events.some(event=>event.type==='complete')){
     s.knockout=false;d.beat=17;d.activeBark=null;d.hitstopTimer=.08;d.resetToPhase(5);return true;
   }
   return out.locked||out.events.some(e=>e.type==='complete');
  }
 };
}
