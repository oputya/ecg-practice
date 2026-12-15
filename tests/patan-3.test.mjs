import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {validateTest} from '../dist/subject-test-data.js';
import {evaluateAnswer,createSession,chooseAnswer,submitAnswer} from '../dist/subject-test-engine.js';
import {subjectTestCatalog,subjectTestGroups} from '../dist/subject-test-catalog.js';
import {subjectsPage} from '../dist/subjects.js';
const readBank=async id=>validateTest(JSON.parse(await readFile(new URL(`../dist/data/subject-tests/${id}.json`,import.meta.url),'utf8')));
const micro=await readBank('micro-3'),macro=await readBank('macro-3');
test('colloquium 3 exposes both image tests and preserves the three-topic source scope',()=>{
 assert.ok(subjectTestGroups.some(g=>g.id==='colloquium-3'&&g.subject==='pathological-anatomy'));
 assert.equal(micro.questions.length,37);assert.equal(macro.questions.length,54);
 for(const bank of [micro,macro]){const entry=subjectTestCatalog.find(t=>t.id===bank.id);assert.equal(entry.group,'colloquium-3');assert.deepEqual([...new Set(bank.questions.map(q=>q.source.lesson))].sort(),[12,13,14]);}
 const html=subjectsPage('pathological-anatomy');assert.match(html,/Коллоквиум 3/);assert.match(html,/МИКРО-3/);assert.match(html,/МАКРО-3/);
});
test('every micro comes solely from the methodbook and preserves the requested diagnoses and excludes the removed specimens',()=>{
 assert.equal(micro.source.studentMicroImagesUsed,false);
 assert.deepEqual(micro.source.files,['Морфологическая_диагностика_патологических_процессов_Ч1_2.pdf']);
 const diagnoses=micro.questions.map(q=>q.options.find(o=>q.correct.includes(o.id)).label);
 assert.equal(new Set(diagnoses).size,22);
 assert.equal(diagnoses.filter(label=>label==="Лимфома Ходжкина").length,3);
 assert.equal(diagnoses.filter(label=>label==="Фиброаденома молочной железы").length,2);
 for(const label of diagnoses.filter(label=>label!=="Лимфома Ходжкина"))assert.doesNotMatch(label,/лимфом|невус|карцинома.*молочной железы|предстательн/i);
 for(const q of micro.questions){assert.equal(q.source.file,micro.source.files[0]);assert.equal(q.source.kind,'micro');assert.ok(q.source.page>=98&&q.source.page<=141);assert.doesNotMatch(q.text,/Лейомиома|Лимфома|карцинома|саркома|кишки|печени|железы/);}
 assert.deepEqual(new Set(macro.questions.map(q=>q.source.file)),new Set(['PATAN-MAKRO-3-ITOG_1.pdf','Осень_2023_итог3.pdf']));
 assert.equal(macro.questions.filter(q=>q.source.file==='Осень_2023_итог3.pdf').length,5);
 assert.ok(!macro.questions.some(q=>q.source.file==='PATAN-MAKRO-3-ITOG_1.pdf'&&q.source.page===4&&q.source.figure===6));
});
test('all source photographs load, each question has one key, and distractors mix 2–3 anatomical locations',async()=>{
 const imagePaths=new Set();
 for(const bank of [micro,macro])for(const q of bank.questions){
  assert.equal(q.type,'image');assert.equal(q.multiple,false);assert.equal(q.options.length,4);assert.equal(q.correct.length,1);assert.equal(new Set(q.options.map(o=>o.label)).size,4);
  assert.ok(q.image.startsWith('./assets/subject-tests/patan-3/'));assert.ok(!imagePaths.has(q.image));imagePaths.add(q.image);await access(new URL('../dist/'+q.image,import.meta.url));
  const locations=new Set(Object.values(q.optionOrgans));assert.ok(locations.size>=2&&locations.size<=3);
  assert.deepEqual(Object.keys(q.optionOrgans).sort(),q.options.map(o=>o.id).sort());
  assert.equal(evaluateAnswer(q,q.correct).correct,true);for(const o of q.options.filter(o=>!q.correct.includes(o.id)))assert.equal(evaluateAnswer(q,[o.id]).correct,false);
 }
 assert.equal(imagePaths.size,91);
 const s=createSession(macro.questions,54,true);assert.equal(new Set(s.deck.map(q=>q.id)).size,54);chooseAnswer(s,s.deck[0].correct[0]);assert.equal(submitAnswer(s).correct,true);
});
