export function patchSeated(s,replaceOnce){
 const slot='hasFonembaloSlung:e.fonembaloHidden,viewMode:v?`side`:`front34`';
 s=replaceOnce(s,slot,'hasFonembaloSlung:e.fonembaloHidden,seatedMusic:window.__twinVerseSeated.active(this,e),viewMode:v?`side`:`front34`');
 s=replaceOnce(s,'this.evyShadow.setEnabled(w)','this.evyShadow.setEnabled(w&&!b.seatedMusic)');
 s=replaceOnce(s,'this.evyPlane.position.set(e.evy.x,e.evy.y,e.evy.z+(e.evy.arcadeGrapple?.depth??0))','this.evyPlane.position.set(b.seatedMusic?window.__twinVerseSeated.seat.x:e.evy.x,b.seatedMusic?window.__twinVerseSeated.seat.y-.65:e.evy.y,b.seatedMusic?window.__twinVerseSeated.seat.z-.21:e.evy.z+(e.evy.arcadeGrapple?.depth??0))');
 s=replaceOnce(s,'let E=Math.atan2(this.camera.position.x-e.evy.x,this.camera.position.z-e.evy.z)','let E=Math.atan2(this.camera.position.x-this.evyPlane.position.x,this.camera.position.z-this.evyPlane.position.z)');
 // The seated graphic stands in front of the mattress lip, not diagonally through it.
 s=replaceOnce(s,'this.evyPlane.rotation.y=E+Math.PI','this.evyPlane.rotation.y=b.seatedMusic?Math.max(-.1,Math.min(.1,Math.atan2(Math.sin(E+Math.PI),Math.cos(E+Math.PI)))):E+Math.PI');
 // Avoid the separate standing-mode prop in front of the instrument drawn in her hands.
 s=replaceOnce(s,'this.fonembaloNode.setEnabled(!p&&(!e.fonembaloHidden||this.fonembaloFadeAlpha>.05))','this.fonembaloNode.setEnabled(!window.__twinVerseSeated.active(this,e)&&!p&&(!e.fonembaloHidden||this.fonembaloFadeAlpha>.05))');
 return s;
}
export function seatedConfig(seat){
 const standing=new URL(location.href).searchParams.get('evy-in-piedi')==='1';
 return {seat,active(stage,s){return !standing&&stage.__seatedAssetReady&&s.levelId===1&&(s.beat??1)<=3&&!s.fonembaloHidden&&(!stage.evyExternalSheet||stage.evyExternalSheet===stage.builtInEvy2236Sheet);}};
}
