const roles={Ignazio:'ignazio',Evy:'evy'};
const asset=new URL('./dialogue-faces-r1.webp',import.meta.url).href;
export function installDialoguePortraits(){
 if(document.getElementById('tv-dialogue-faces'))return;
 const style=document.createElement('style');style.id='tv-dialogue-faces';
 style.textContent=`
 .tv-dialogue-face{display:block;width:40px;height:40px;flex:none;overflow:hidden;border:1px solid #a48a53;border-radius:.45rem;background-color:#211b2c;background-image:url("${asset}");background-size:400% 200%;background-repeat:no-repeat;background-position:0 0;image-rendering:pixelated;box-shadow:0 0 0 2px #121525}
 .tv-dialogue-face[data-character=evy]{border-color:#b973b5;background-position-y:100%}
 .tv-dialogue-face[data-speech=on]{animation:tv-mouth var(--tv-mouth-duration,1.4s) steps(1,end) 1}
 [data-testid="duel-bark-banner"]>.tv-dialogue-face{width:36px;height:36px}
 @keyframes tv-mouth{
 0%,10%,28%,52%,80%,100%{background-position-x:0}
 4%,20%,32%,44%,57%,69%,84%,94%{background-position-x:33.333333%}
 15%,37%,63%,89%{background-position-x:66.666667%}
 24%,48%,74%,97%{background-position-x:100%}
 }
 @media(prefers-reduced-motion:reduce){.tv-dialogue-face[data-speech=on]{animation:none}}
 `;
 document.head.append(style);
}
export function dialoguePortrait(jsx,line,oldEvy,oldIgnazio){
 const who=line?.speaker;
 if(!roles[who])return who==='Evy'?oldEvy('w-10 h-10'):oldIgnazio('w-10 h-10');
 const duration=Math.max(.95,Math.min(3.2,(line.text?.length??24)*.030));
 const key=String(line.beat??'')+'|'+who+'|'+line.text;
 return jsx('span',{key,className:'tv-dialogue-face','aria-hidden':true,'data-testid':'dialogue-portrait','data-character':roles[who],'data-speech':'on',style:{'--tv-mouth-duration':duration+'s'}});
}
export function patchDialogue(s,replaceOnce){
 s=replaceOnce(s,'Be.activeDialogue.speaker===`Evy`?X$(`w-10 h-10`):uet(`w-10 h-10`)','window.__twinVerseDialogue.dialoguePortrait($,Be.activeDialogue,X$,uet)');
 s=replaceOnce(s,'Be.activeDialogue.speaker===`Evy`?`EVY`:`IGNAZIO`),$(`p`,{"data-testid":`dialogue-text`','Be.activeDialogue.speaker.toUpperCase()),$(`p`,{"data-testid":`dialogue-text`');
 // The duel bark is a string in a separate non-interactive banner, not activeDialogue.
 s=replaceOnce(s,'X$(`w-9 h-9`),$(`div`,{className:`text-left flex-1 min-w-0`}', 'window.__twinVerseDialogue.dialoguePortrait($,{beat:14,speaker:`Evy`,text:Be.activeBark},X$,uet),$(`div`,{className:`text-left flex-1 min-w-0`}');
 return s;
}
