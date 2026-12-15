/** Raw story endurance; HUD and legacy checkpoints stay on a 0–100 scale. */
export const IGNAZIO_MAX_HP=200;
export const EVY_MAX_HP=300;
export const healthPercent=(hp,max)=>Math.max(0,Math.min(100,hp*100/max));
