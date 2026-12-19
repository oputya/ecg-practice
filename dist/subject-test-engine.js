export const normalizeDrugAnswer=value=>String(value??'').normalize('NFKC').toLocaleLowerCase('ru').replace(/ё/g,'е').replace(/[‐‑‒–—−-]/g,' ').replace(/\s+/g,' ').trim();
export const validateCount=(value,total)=>Number.isInteger(Number(value))&&Number(value)>=1&&Number(value)<=total;
export function sampleQuestions(bank,count,random=Math.random){if(!validateCount(count,bank.length))throw new RangeError('Invalid question count');const pool=[...bank];for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}return pool.slice(0,Number(count));}
export function evaluateAnswer(question,selected){if(question.type==='text'){const value=String(selected[0]??'');return {correct:normalizeDrugAnswer(value).length>0&&question.answers.some(a=>normalizeDrugAnswer(a)===normalizeDrugAnswer(value)),selected:[value],expected:[question.correct[0]]};}const actual=[...new Set(selected)].sort(),expected=[...new Set(question.correct)].sort();return {correct:actual.length===expected.length&&actual.every((value,i)=>value===expected[i]),selected:actual,expected};}
export function createSession(bank,count,immediate=false,random=Math.random){
 const deck=sampleQuestions(bank,count,random).map(question=>question.type==='text'?question:{
  ...question,options:sampleQuestions(question.options,question.options.length,random)
 });
 return {deck,index:0,immediate,drafts:deck.map(()=>[]),answers:deck.map(()=>null),finished:false};
}
export function chooseAnswer(session,option,checked=true){const index=session.index,question=session.deck[index];if(session.finished||(session.immediate&&session.answers[index]))return false;if(question.type==='text'){session.drafts[index]=String(option).trim()?[String(option)]:[];if(!session.immediate)session.answers[index]=null;return true;}if(!question.options.some(o=>o.id===option))return false;session.drafts[index]=question.multiple?(checked?[...new Set([...session.drafts[index],option])]:session.drafts[index].filter(id=>id!==option)):(checked?[option]:[]);if(!session.immediate)session.answers[index]=null;return true;}
export function submitAnswer(session){const index=session.index;if(!session.drafts[index].length)return null;return session.answers[index]=evaluateAnswer(session.deck[index],session.drafts[index]);}
export function sessionSummary(session){return {total:session.deck.length,answered:session.answers.filter(Boolean).length,correct:session.answers.filter(a=>a?.correct).length,unanswered:session.answers.filter(a=>!a).length};}

export function retrySubjectMistakes(session,random=Math.random){
 const deck=session.deck.filter((q,i)=>!evaluateAnswer(q,session.drafts[i]).correct);
 if(!deck.length)return null;
 return createSession(structuredClone(deck),deck.length,session.immediate,random);
}
