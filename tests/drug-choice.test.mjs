import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateTest} from '../dist/subject-test-data.js';
import {createSession,chooseAnswer,submitAnswer} from '../dist/subject-test-engine.js';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';

const bank=validateTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-13-drug-choice.json',import.meta.url),'utf8')));
const answer=q=>q.options.find(o=>q.correct.includes(o.id)).label;
const original=(lesson,number)=>bank.questions.filter(q=>q.origin==='methodical'&&q.source.lesson===lesson&&q.source.number===number);
test('drug-choice bank contains every original task in all three lessons, 46 extras and the added age variant',()=>{
 assert.equal(bank.questions.length,101);assert.equal(bank.source.originalQuestions,54);assert.equal(bank.source.authoredQuestions,46);assert.equal(bank.source.originalVariants,55);
 assert.equal(bank.source.status,'confirmed');assert.deepEqual(bank.source.pending,[]);
 for(const lesson of [10,11,12]){
  const set=new Set(bank.questions.filter(q=>q.origin==='methodical'&&q.source.lesson===lesson).map(q=>q.source.number));
  assert.deepEqual([...set].sort((a,b)=>a-b),Array.from({length:18},(_,i)=>i+1));
 }
 assert.equal(bank.questions.filter(q=>q.origin==='methodical').length,55);
 assert.equal(bank.questions.filter(q=>q.origin==='authored').length,46);
 assert.equal(new Set(bank.questions.filter(q=>q.origin==='authored').map(q=>q.text)).size,46);
 const entry=subjectTestCatalog.find(e=>e.id===bank.id);assert.equal(entry.group,'lesson-13');assert.equal(entry.title,'ВЫБОР ПРЕПАРАТА');
});
test('all choices are prescription drug names and every task has four options mixing all three topics',()=>{
 const allowed=new Set(bank.source.prescriptionDrugs),covered=new Set(),positions=new Set();assert.equal(allowed.size,20);
 for(const q of bank.questions){
  assert.doesNotMatch(q.text,/Адренергия|Холинергия|Занятие\s*\d|·\s*№/i);
  assert.equal(q.type,'single');assert.equal(q.multiple,false);assert.equal(q.options.length,4);assert.equal(q.correct.length,1);assert.ok(q.explanation.length>40);assert.ok(!q.needsConfirmation);
  assert.deepEqual([...new Set(q.options.map(o=>bank.source.prescriptionDrugTopics[o.label]))].sort(),[10,11,12]);
  for(const option of q.options)assert.ok(allowed.has(option.label),option.label);
  assert.equal(q.drugs.length,1);assert.equal(answer(q),q.drugs[0]);covered.add(answer(q));positions.add(q.options.findIndex(o=>o.id===q.correct[0]));
  const session=createSession([q],1,true);chooseAnswer(session,q.correct[0]);assert.equal(submitAnswer(session).correct,true);
  const wrong=createSession([q],1,true);chooseAnswer(wrong,q.options.find(o=>!q.correct.includes(o.id)).id);assert.equal(submitAnswer(wrong).correct,false);
 }
 assert.deepEqual([...covered].sort(),[...allowed].sort());assert.deepEqual([...positions].sort(),[0,1,2,3]);
});
test('all corrected original keys and the two bladder-age variants are preserved',()=>{
 const expect=(lesson,n,drug)=>assert.equal(answer(original(lesson,n)[0]),drug,`${lesson}/${n}`);
 expect(10,3,'Фенилэфрин');expect(10,14,'Небиволол');for(const n of [12,13,15,16,17])expect(10,n,'Метопролол');
 expect(11,3,'Ипидакрин');for(const n of [4,5,6,18])expect(11,n,'Неостигмина метилсульфат');expect(11,7,'Тропикамид');
 const variants=original(11,15);assert.equal(variants.length,2);
 assert.equal(answer(variants.find(q=>q.id.endsWith('child'))),'Оксибутинин');assert.equal(answer(variants.find(q=>q.id.endsWith('adult'))),'Солифенацин');
 assert.ok(variants.every(q=>/гиперактивност/.test(q.text)));
 for(const q of variants){assert.ok(q.options.some(o=>o.label==='Оксибутинин'));assert.ok(q.options.some(o=>o.label==='Солифенацин'));}
 for(const n of [13,14])expect(12,n,'Лидокаин');for(const n of [15,16])expect(12,n,'Ропивакаин');
 for(const n of [5,6])assert.match(original(11,n)[0].text,/атонии/);
});
test('confirmed overlaps are explained rather than presented as clinically impossible alternatives',()=>{
 const excluded=new Map([['l10-q03','Эпинефрин'],['l10-q14','Метопролол'],['l11-q07','Атропин'],['l12-q13','Ропивакаин'],['l12-q14','Ропивакаин'],['l12-q16','Лидокаин']]);
 for(const [id,other]of excluded){const q=bank.questions.find(q=>q.id===id);assert.ok(q);assert.ok(!q.options.some(o=>o.label===other));}
 assert.match(original(11,18)[0].explanation,/периферический/);assert.match(original(11,18)[0].explanation,/центральный делирий/);
 for(const n of [13,14,16])assert.match(original(12,n)[0].explanation,/также указан/);
 for(const n of [17,18])assert.match(original(12,n)[0].explanation,/не является универсальным/);
});
