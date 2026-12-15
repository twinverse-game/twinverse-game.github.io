import {EVY_MAX_HP} from './character-vitals.mjs';
// Canonical strength sets outgoing damage. Resistance sets max arena life;
// it is not also a damage multiplier.
export const arenaStats=Object.freeze({
 evy:Object.freeze({strength:100,resistance:EVY_MAX_HP}),
 raptor:Object.freeze({strength:70,resistance:72,weapon:'heavy'}),
 squid:Object.freeze({strength:60,resistance:68,weapon:'blunt'}),
 shark:Object.freeze({strength:50,resistance:68,weapon:'light'}),
});
export const arcadeDamage=Object.freeze({
 jab:12,straight:15,finisher:20,kick:21,grapple:23,
 blunt:26,blade:31,light:36,heavy:48
});
export function hitDamage(actor,move){
 const stats=arenaStats[actor],base=arcadeDamage[move];
 if(!stats||!Number.isFinite(base))throw RangeError('Unknown arena hit: '+actor+' / '+move);
 return Math.max(1,Math.round(base*stats.strength/100));
}
