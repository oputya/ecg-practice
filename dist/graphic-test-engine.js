import {sampleQuestions} from './subject-test-engine.js';

export const normalizeDrug=value=>String(value??'').normalize('NFKC').trim().toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[.,;:()]/g,'').replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ');
const nonempty=value=>typeof value==='string'&&value.trim().length>0;
export function validateGraphicTest(bank){
 const fail=()=>{throw new Error('Некорректный файл графических задач');};
 if(!bank||bank.schemaVersion!==1||bank.kind!=='graphic'||bank.subject!=='pharmacology'||!nonempty(bank.id)||!nonempty(bank.title)||!Array.isArray(bank.tasks)||!bank.tasks.length)fail();
 const ids=new Set();
 for(const task of bank.tasks){
  if(!/^[a-z0-9-]+$/.test(task.id)||ids.has(task.id)||!nonempty(task.title)||!nonempty(task.prompt)||!nonempty(task.imageAlt)||!Number.isInteger(task.sourcePage)||!Number.isInteger(task.number)||![10,11,12].includes(task.lesson)||!/^\.\/assets\/subject-tests\/[a-z0-9/-]+\.webp$/.test(task.image)||!Array.isArray(task.fields)||!task.fields.length)fail();
  ids.add(task.id);const fields=new Set();
  for(const field of task.fields){
   if(!/^[a-z0-9-]+$/.test(field.id)||fields.has(field.id)||!nonempty(field.label)||!nonempty(field.explanation))fail();fields.add(field.id);
   if(field.type==='text'){if(!Array.isArray(field.accepted)||!field.accepted.length||!field.accepted.every(nonempty)||!nonempty(field.answer))fail();}
   else if(['single','multiple'].includes(field.type)){
    if(!Array.isArray(field.options)||field.options.length<2||!field.options.every(nonempty)||new Set(field.options).size!==field.options.length||!Array.isArray(field.correct)||!field.correct.length||new Set(field.correct).size!==field.correct.length||field.correct.some(i=>!Number.isInteger(i)||i<0||i>=field.options.length)||(field.type==='single'&&field.correct.length!==1))fail();
   }else fail();
  }
 }
 return bank;
}
export function createGraphicSession(bank,{count=bank.tasks.length,ids=null,immediate=true}={},random=Math.random){
 let deck;
 if(ids!==null){
  if(!Array.isArray(ids)||!ids.length||ids.some(id=>!bank.tasks.some(t=>t.id===id)))throw new RangeError('Выберите задачи');
  const chosen=new Set(ids);deck=bank.tasks.filter(t=>chosen.has(t.id));
 }else deck=sampleQuestions(bank.tasks,count,random);
 return {deck,index:0,immediate,finished:false,answers:deck.map(task=>Object.fromEntries(task.fields.map(f=>[f.id,f.type==='text'?'':[]]))),checked:deck.map(()=>false)};
}
export function fieldAnswered(field,value){return field.type==='text'?Boolean(String(value??'').trim()):Array.isArray(value)&&value.length>0;}
export function fieldCorrect(field,value){
 if(field.type==='text')return field.accepted.some(answer=>normalizeDrug(answer)===normalizeDrug(value));
 if(!Array.isArray(value))return false;
 const actual=[...new Set(value)].sort((a,b)=>a-b),expected=[...field.correct].sort((a,b)=>a-b);
 return actual.length===expected.length&&actual.every((v,i)=>v===expected[i]);
}
export function taskResult(session,index){
 const task=session.deck[index],answers=session.answers[index];
 return {total:task.fields.length,filled:task.fields.filter(f=>fieldAnswered(f,answers[f.id])).length,correct:task.fields.filter(f=>fieldCorrect(f,answers[f.id])).length};
}
export function graphicSummary(session){
 const results=session.deck.map((_,i)=>taskResult(session,i));
 return {total:results.length,answered:results.filter(r=>r.filled===r.total).length,correct:results.filter(r=>r.correct===r.total).length,fields:results.reduce((n,r)=>n+r.total,0),correctFields:results.reduce((n,r)=>n+r.correct,0)};
}
