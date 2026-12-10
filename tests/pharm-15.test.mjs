import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateTest} from '../dist/subject-test-data.js';
import {createSession,chooseAnswer,submitAnswer,sessionSummary,retrySubjectMistakes} from '../dist/subject-test-engine.js';
import {subjectTestCatalog,subjectTestGroups} from '../dist/subject-test-catalog.js';
import {subjectsPage} from '../dist/subjects.js';
const bank=validateTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-15-topic.json',import.meta.url),'utf8')));
test('lesson 15 preserves all 134 antibiotic questions in publisher order, excludes antitumor sections and retains key locations',()=>{
 assert.equal(bank.questions.length,134);assert.equal(bank.questions.filter(q=>q.multiple).length,101);assert.equal(bank.questions.filter(q=>!q.multiple).length,33);
 assert.deepEqual(bank.questions.map(q=>q.source.number),Array.from({length:134},(_,i)=>i+1));
 for(const q of bank.questions){assert.equal(q.id,'s8-2-q'+q.source.number);assert.equal(q.source.section,'8.2');assert.ok(q.source.page>=425&&q.source.page<=453);assert.ok(q.source.keyPage>=577&&q.source.keyPage<=581);assert.ok(q.options.length>=2&&q.options.length<=5);assert.doesNotMatch(JSON.stringify(q),/Автор электронной версии|8\.3\. СУЛЬФАНИЛАМИДЫ|Вопрос Правильные ответы|=== PDF PAGE/);}
 assert.deepEqual(bank.questions[0].correct,['o2','o4','o5']);assert.deepEqual(bank.questions.at(-1).correct,['o4','o5']);assert.equal(bank.source.scopeReference.lesson,15);
 const words=bank.questions.map(q=>q.text).join(' ');for(const word of [/пеницилл/i,/цефалоспор/i,/карбапенем/i,/гликопептид/i,/аминогликозид/i,/тетрациклин/i,/Макролид/i,/Хлорамфеникол/i,/Линкозамид/i])assert.match(words,word);
 assert.doesNotMatch(words,/Циклофосфамид|Цисплатин|Метотрексат|противоопухолев/i);
});
test('all publisher answers score correctly and leave no mistakes to retry',()=>{
 const session=createSession(bank.questions,134,true,()=>.27);assert.equal(new Set(session.deck.map(q=>q.id)).size,134);
 for(let i=0;i<134;i++){session.index=i;for(const key of session.deck[i].correct)chooseAnswer(session,key);assert.ok(submitAnswer(session).correct);}
 assert.equal(sessionSummary(session).correct,134);assert.equal(retrySubjectMistakes(session),null);
});
test('lesson 15 follows lesson 14 and publishes its own topic test',()=>{
 const lessons=subjectTestGroups.filter(g=>g.subject==='pharmacology');const index=lessons.findIndex(g=>g.id==='lesson-15');assert.equal(lessons[index-1].id,'lesson-14');assert.equal(lessons[index].title,'Занятие 15. Антибиотики 1 часть');
 const entry=subjectTestCatalog.find(t=>t.id===bank.id);assert.equal(entry.group,'lesson-15');assert.equal(entry.title,'ТЕСТ ПО ТЕМЕ');assert.match(entry.description,/134/);assert.match(subjectsPage('pharmacology'),/data-test-id="pharm-15-topic"/);
});
