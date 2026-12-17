export const MUSIC_END=4.60, PULL_END=3.12;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
export function portalBeat(mode,age){
 const active=mode==='music'||mode==='pull';
 const t=mode==='pull'?MUSIC_END+age:active?age:0;
 const cut=clamp((t-1.22)/1.96);
 const reveal=ease((t-3.04)/.32);
 const open=ease((t-3.19)/1.09);
 return {active,cut,reveal,open,cross:mode==='pull'?ease((age-1.16)/.65):0};
}
