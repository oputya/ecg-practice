// Optional educational grouping of the existing approved LV overlay. The
// source network has no histologically identified fascicles; these labels
// describe proxy territories, never a new measured anatomical reconstruction.
export const FASCICULAR_PATHS=Object.freeze(['left-trunk','left-anterior','left-posterior','left-anterolateral','left-inferoposterior','left-interconnections']);
export const isFascicularBlock=bundle=>bundle==='lafb'||bundle==='lpfb';
export function fascicularSourceOrigins(network){
 const point=name=>{const p=network?.parts?.find(part=>part.name===name)?.points?.at(-1);if(!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite))throw new Error('Нет зарегистрированной учебной ветви ЛЖ: '+name);return p.slice();};
 return {anterior:point('LV Purkinje branch 4'),posterior:point('LV Purkinje branch 1'),kind:'existing LV distal-route endpoints used as illustrative territories, not identified fascicles'};
}
export function fascicularDrawParts(network){
 const count=network?.indices?.length??network?.count;if(!Array.isArray(network?.parts)||!Number.isInteger(count))throw new Error('Нет частей зарегистрированной проводящей сети');
 const result=network.parts.map(part=>{
  let path=null;if(part.path==='left')path='left-trunk';
  if(part.path==='purkinje-left'){const match=/^LV Purkinje branch ([0-4])$/.exec(part.name);if(match)path=Number(match[1])<2?'left-inferoposterior':'left-anterolateral';}
  if(part.path==='myocardium-left')path='left-interconnections';
  return {start:part.part?.start,count:part.part?.count,path,travel:part.travel?.length===2?part.travel:[0,1]};
 }).sort((a,b)=>a.start-b.start);
 let cursor=0;for(const part of result){if(!Number.isInteger(part.start)||!Number.isInteger(part.count)||part.start!==cursor||part.count<0)throw new Error('Части проводящей сети не образуют полную раздельную разметку');cursor+=part.count;}
 if(cursor!==count)throw new Error('Неполная разметка проводящей сети');return result;
}
export function fascicularDrawRanges(network){
 const result=[];for(const part of fascicularDrawParts(network)){
  const travel=part.path?part.travel:[0,1],last=result.at(-1);
  if(last&&last.path===part.path&&last.travel.every((v,k)=>v===travel[k]))last.count+=part.count;
  else result.push({...part,travel});
 }
 return result;
}
