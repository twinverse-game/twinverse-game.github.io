// TwinVerse combat camera. Host owns orientation and smoothing; this profile
// translates only along the arena's X axis. Boss/duel cameras never use it.
export function arcadeScrollX(playerX, {minX,maxX}, aspect){
 const deadZone=Math.max(.65,Math.min(2.15,1.10*aspect));
 return Math.max(minX,Math.min(maxX,playerX-deadZone));
}
// Shared mapping for indoor/outdoor lane encounters, not for dialogue or bosses.
export const laneAction=Object.freeze({a:'punch',b:'kick',ab:'grapple'});
export const laneActionTiming=Object.freeze({
 toss:{active:.16,end:.38,row:0},punch:{active:.105,end:.30,row:0},kick:{active:.18,end:.46,row:2},grapple:{active:.20,end:.54,row:3}
});
