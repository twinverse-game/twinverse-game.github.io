const button=document.getElementById('index-install'),guide=document.getElementById('index-install-guide');
const already=document.getElementById('install-already'),steps=document.getElementById('install-platforms');
const display=window.matchMedia('(display-mode: standalone)');
let nativePrompt=null,installed=false;
function status(){
 const isStandalone=installed||display.matches||navigator.standalone===true;
 already.hidden=!isStandalone;steps.hidden=isStandalone;
}
function toggle(force){
 const show=force??guide.hidden;guide.hidden=!show;button.setAttribute('aria-expanded',String(show));
 if(show){status();guide.focus({preventScroll:true});guide.scrollIntoView({block:'nearest'});}
}
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();nativePrompt=event;});
window.addEventListener('appinstalled',()=>{installed=true;nativePrompt=null;status();});
display.addEventListener?.('change',status);
button.addEventListener('click',async()=>{
 if(!nativePrompt||installed){toggle();return;}
 const event=nativePrompt;nativePrompt=null;
 try{
  // Call prompt in the same click before the browser's user activation expires.
  await event.prompt();
  const choice=await event.userChoice;
  if(choice?.outcome==='accepted')return;
 }catch{}
 toggle(true);
});
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
if(!ios&&/Android/i.test(navigator.userAgent))steps.prepend(document.getElementById('install-android'));
status();
