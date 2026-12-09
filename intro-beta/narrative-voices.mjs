const profiles=Object.freeze({
 narrator:{rate:.93,pitch:1.04},ignazio:{rate:1.05,pitch:1.06},evy:{rate:1.03,pitch:.94},chank:{rate:.91,pitch:.80},turok:{rate:.94,pitch:.73,volume:.94},phone:{rate:1,pitch:1.10}
});
export function createNarrativeVoice({control,showControl=true,synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance}={}){
 let enabled=false;
 const supported=Boolean(synth&&Utterance),voices=()=>supported?synth.getVoices().filter(v=>v.localService&&/^it([-_]|$)/i.test(v.lang)):[];
 function paint(){
  if(!control)return;
  control.hidden=!supported||!showControl;control.setAttribute('aria-pressed',String(enabled));
  control.textContent=enabled?'Voci: sì':'Voci: no';
  control.title='Lettura facoltativa dei dialoghi e della narrazione';
 }
 function stop(){if(supported)synth.cancel();}
 function speak(speaker,line){
  if(!enabled||!supported||!line)return false;
  const [voice]=voices();if(!voice)return false;
  stop();
  const text=line.replace(/[«»]/g,'').replace(/Chank-Cki X/g,'Ciank Chi Ics');
  const q=new Utterance(text),p=profiles[speaker?.id]??profiles[speaker?.symbol]??{rate:1,pitch:.99};
  q.lang='it-IT';q.voice=voice;q.rate=p.rate;q.pitch=p.pitch;q.volume=p.volume??.81;synth.speak(q);return true;
 }
 function toggle(){if(!supported)return false;enabled=!enabled;if(!enabled)stop();paint();return enabled;}
 paint();
 return {speak,stop,toggle,get enabled(){return enabled;}};
}
