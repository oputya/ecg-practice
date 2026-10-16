import {pickRecord} from './domain.js';

const label=record=>record.diagnosis.replace(/ · PTB-XL$/,'').trim();
const families=record=>record.quizFamilies??(record.quizFamily?[record.quizFamily]:[]);
export function pathologyPool(records){
 return records.filter(record=>record.topic!=='normal'&&!record.combined&&(record.digital||record.generated)&&record.diagnosis);
}
export function randomPathology(records,exclude){return pickRecord(pathologyPool(records),null,exclude);}
export function pathologyQuestion(record,records){
 const own=new Set(families(record));
 const candidates=pathologyPool(records).filter(other=>label(other)!==label(record)&&!families(other).some(family=>own.has(family)));
 const alternatives=[...new Map(candidates.map(other=>[label(other),other])).values()];
 for(let i=alternatives.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[alternatives[i],alternatives[j]]=[alternatives[j],alternatives[i]];}
 const options=[{id:'diagnosis',label:label(record),correct:true,explanation:record.explanation},...alternatives.slice(0,3).map((other,i)=>({id:'alternative-'+i,label:label(other),correct:false,explanation:record.explanation}))];
 for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
 return {id:'pathology-'+record.id,recordId:record.id,prompt:'Какая патология представлена на этой ЭКГ?',context:'Случайная ЭКГ · определите патологию',pages:record.pages,options};
}
