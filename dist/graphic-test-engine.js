import {sampleQuestions} from './subject-test-engine.js';
import {validateTest} from './subject-test-data.js';

export const normalizeDrug=value=>String(value??'').normalize('NFKC').trim().toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[.,;:()]/g,'').replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ');
export const graphicFinalPlan=Object.freeze([{block:'identify',count:5},{block:'graphic',count:2},{block:'matching',count:3}].map(Object.freeze));
export function graphicPlan(bank){
 const plan=bank.plan??graphicFinalPlan;
 if(!Array.isArray(plan)||!plan.length||plan.some(p=>!p||!['identify','graphic','matching'].includes(p.block)||!Number.isInteger(p.count)||p.count<1)||new Set(plan.map(p=>p.block)).size!==plan.length)throw new Error('Некорректный план теста');
 return plan;
}
const nonempty=value=>typeof value==='string'&&value.trim().length>0;
export function validateGraphicTest(bank){
 const fail=()=>{throw new Error('Некорректный файл графических задач');};
 if(!bank||bank.schemaVersion!==2||bank.kind!=='graphic'||bank.subject!=='pharmacology'||!nonempty(bank.id)||!nonempty(bank.title)||!Array.isArray(bank.tasks)||!Array.isArray(bank.matchingTasks))fail();
 validateTest(bank.identifyBank);
 const sizes={identify:bank.identifyBank.questions.length,graphic:bank.tasks.length,matching:bank.matchingTasks.length};
 for(const part of graphicPlan(bank))if(sizes[part.block]<part.count)fail();
 const ids=new Set();
 for(const task of [...bank.tasks,...bank.matchingTasks,...identifyTasks(bank)]){
  if(!/^[a-z0-9-]+$/.test(task.id)||ids.has(task.id)||!nonempty(task.title)||!nonempty(task.prompt)||!Array.isArray(task.fields)||!task.fields.length)fail();
  if(task.block==='graphic'&&(!nonempty(task.imageAlt)||!Number.isInteger(task.sourcePage)||!Number.isInteger(task.number)||![10,11,12,14,15,16].includes(task.lesson)||!/^\.\/assets\/subject-tests\/[a-z0-9/-]+\.webp$/.test(task.image)))fail();
  if(task.block==='matching'&&(task.fields.length!==4||task.fields.some(f=>f.type!=='select'||f.options.length<5)))fail();
  ids.add(task.id);const fields=new Set();
  for(const field of task.fields){
   if(!/^[a-z0-9-]+$/.test(field.id)||fields.has(field.id)||!nonempty(field.label)||!nonempty(field.explanation))fail();fields.add(field.id);
   if(field.type==='text'){if(!Array.isArray(field.accepted)||!field.accepted.length||!field.accepted.every(nonempty)||!nonempty(field.answer))fail();}
   else if(['single','multiple','select'].includes(field.type)){
    if(!Array.isArray(field.options)||field.options.length<2||!field.options.every(nonempty)||new Set(field.options).size!==field.options.length||!Array.isArray(field.correct)||!field.correct.length||new Set(field.correct).size!==field.correct.length||field.correct.some(i=>!Number.isInteger(i)||i<0||i>=field.options.length)||(field.type==='single'&&field.correct.length!==1))fail();
   }else fail();
  }
 }
 return bank;
}
export function identifyTasks(bank){return bank.identifyBank.questions.map(q=>({id:q.id,block:'identify',title:'Определите препарат',prompt:q.text,fields:[{id:'drug',type:'text',label:'Название препарата',accepted:q.answers,answer:q.correct[0],explanation:q.explanation}]}));}
export function createGraphicSession(bank,{ids=null,immediate=true,block='all',count,counts,markedIds}={},random=Math.random){
 if(!['all','graphic','matching','identify'].includes(block))throw new RangeError('Неизвестный блок теста');
 const pools={graphic:bank.tasks,matching:bank.matchingTasks,identify:identifyTasks(bank)};
 const configured=graphicPlan(bank);
 if(block!=='all'&&!configured.some(p=>p.block===block))throw new RangeError('Блок отсутствует в тесте');
 const plan=block==='all'
  ?configured.map(part=>({block:part.block,count:counts?.[part.block]??part.count}))
  :[{block,count:count??configured.find(p=>p.block===block).count}];
 if(!markedIds&&!plan.some(part=>part.count>0))throw new RangeError('Выберите хотя бы одно задание');
 const deck=structuredClone(markedIds
  ? configured.flatMap(({block:key})=>{
    const marked=pools[key].filter(task=>markedIds.has(task.id));
    return marked.length?sampleQuestions(marked,marked.length,random):[];
   })
  : plan.flatMap(({block:key,count:amount})=>{
  if(!Number.isInteger(amount)||amount<(block==='all'?0:1)||amount>pools[key].length)throw new RangeError('Недопустимое количество заданий');
  if(amount===0)return [];
  if(key==='graphic'&&ids!==null){
   if(!Array.isArray(ids)||new Set(ids).size!==amount||ids.length!==amount||ids.some(id=>!bank.tasks.some(t=>t.id===id)))throw new RangeError('Выберите ровно '+amount+' графических задач');
   const chosen=new Set(ids);return sampleQuestions(bank.tasks.filter(t=>chosen.has(t.id)),amount,random);
  }
  return sampleQuestions(pools[key],amount,random);
 }));
 if(!deck.length)throw new RangeError('Выберите хотя бы одно задание');
 // Shared pools keep one order within a task; every attempt has a fresh order.
 for(const task of deck){const pools=new Map();for(const f of task.fields){if(f.type==='text')continue;const key=JSON.stringify(f.options);if(!pools.has(key))pools.set(key,sampleQuestions(f.options.map((_,i)=>i),f.options.length,random));const order=pools.get(key),old=f.options;f.options=order.map(i=>old[i]);f.correct=order.flatMap((original,i)=>f.correct.includes(original)?[i]:[]);}}
 return {deck,index:0,immediate,finished:false,answers:deck.map(task=>Object.fromEntries(task.fields.map(f=>[f.id,f.type==='text'?'':[]]))),checked:deck.map(()=>false)};
}
export function fieldAnswered(field,value){return field.type==='text'?Boolean(String(value??'').trim()):Array.isArray(value)&&value.length>0;}
export function fieldCorrect(field,value){
 if(field.type==='text')return field.accepted.some(answer=>normalizeDrug(answer)===normalizeDrug(value));
 if(!Array.isArray(value))return false;
 if(field.type==='select')return value.length===1&&field.correct.includes(value[0]);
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

export function retryGraphicMistakes(session){
 const deck=structuredClone(session.deck.filter((task,i)=>taskResult(session,i).correct!==task.fields.length));
 if(!deck.length)return null;
 return {deck,index:0,immediate:session.immediate,finished:false,answers:deck.map(task=>Object.fromEntries(task.fields.map(f=>[f.id,f.type==='text'?'':[]]))),checked:deck.map(()=>false)};
}
