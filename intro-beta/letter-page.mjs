// The first page of the novel, dictated by Alessandro for the bridge scene.
export const NOVEL_TITLE='THE TWIN VERSE';
export const NOVEL_CHAPTER='CHAPTER ONE';
const paragraphs=[
 'Evy stringeva tra le grinfie la gemma trafugata mentre i tre cacciatori di taglie spaziali, Turok, Pyoverskj e Sharek, la osservavano dall’altra parte del pontile. Noti come il Trio della Morte, si apprestarono ad attaccarla.',
 'Con tono sarcastico, Evy gridò: «Ma fatemi il favore! Non siete in grado di sconfiggermi neanche in tre.»',
 'Turok, il capo del trio, fece un gran balzo in avanti e disse: «Ma senti che sbruffona. Adesso lo vedremo!»',
];
const last='Adesso lo vedremo!»';
export const NOVEL_OPENING=paragraphs.join('\n\n');
function wrap(g,text,width){
 const lines=[];let line='';
 for(const word of text.split(' ')){
  const next=line?line+' '+word:word;
  if(line&&g.measureText(next).width>width){lines.push(line);line=word;}else line=next;
 }
 return [...lines,line];
}
export function paintNovelPage(g,w,h,typed){
 const scale=w/480;
 g.save();g.scale(scale,scale);g.textBaseline='top';
 g.textAlign='center';g.fillStyle='#242022';g.font='bold 34px monospace';
 g.fillText(NOVEL_TITLE,240,20,438);
 g.fillStyle='#413930';g.font='bold 18px monospace';
 g.fillText(NOVEL_CHAPTER,240,62);
 g.fillRect(174,89,132,1.3);
 g.textAlign='left';g.fillStyle='#27211f';g.font='17.5px monospace';
 let y=101, count=0;
 const stableLength=NOVEL_OPENING.length-last.length;
 const visible=typed>=13?Infinity:stableLength+Math.floor(typed/13*last.length);
 for(const paragraph of paragraphs){
  for(const line of wrap(g,paragraph,433)){
   g.fillText(line.slice(0,Math.max(0,visible-count)),24,y);
   count+=line.length+1;y+=19;
  }
  count++;y+=9;
 }
 g.restore();
}
