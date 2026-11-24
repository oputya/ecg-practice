import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateTest} from '../dist/subject-test-data.js';
import {createSession,chooseAnswer,submitAnswer,sessionSummary} from '../dist/subject-test-engine.js';
import {subjectTestCatalog,subjectTestGroups} from '../dist/subject-test-catalog.js';
import {subjectsPage} from '../dist/subjects.js';
const bank=validateTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-14-topic.json',import.meta.url),'utf8')));
test('lesson fourteen contains all 108 publisher questions from exactly its four sections',()=>{
 assert.equal(bank.questions.length,108);assert.equal(bank.id,'pharm-14-topic');assert.equal(bank.subject,'pharmacology');
 for(const [section,count]of [['8.1',37],['8.8',35],['8.10',16],['8.11',20]]){
  const rows=bank.questions.filter(q=>q.source.section===section);assert.deepEqual(rows.map(q=>q.source.number),Array.from({length:count},(_,i)=>i+1));
  assert.equal(rows.length,count);for(const q of rows){assert.ok(Number.isInteger(q.source.page));assert.ok(Number.isInteger(q.source.keyPage));assert.ok(q.options.length>=2&&q.options.length<=5);}
 }
 assert.deepEqual([...new Set(bank.questions.map(q=>q.source.section))],['8.1','8.8','8.10','8.11']);
 assert.equal(bank.questions.filter(q=>q.multiple).length,93);assert.equal(bank.questions.filter(q=>!q.multiple).length,15);
 assert.equal(bank.source.scopeReference.lesson,14);assert.deepEqual(bank.source.scopeReference.pdfPages,[83,91]);
});
test('chapter edge keys and options continued on the following PDF page are retained',()=>{
 const find=id=>bank.questions.find(q=>q.id===id);
 for(const [id,keys]of [['s8-1-q1',['o2','o4']],['s8-1-q37',['o1','o2']],['s8-8-q1',['o1','o3','o4']],['s8-8-q35',['o2','o4','o5']],['s8-10-q1',['o1','o3','o4']],['s8-10-q16',['o2','o3','o5']],['s8-11-q1',['o2','o3','o5']],['s8-11-q20',['o1','o4']]])assert.deepEqual(find(id).correct,keys,id);
 assert.equal(find('s8-1-q1').options.length,5);assert.match(find('s8-1-q34').options.at(-1).label,/инфекциях глаз/);
 assert.match(find('s8-8-q35').options.at(-1).label,/циклопирокс/);
 for(const q of bank.questions)assert.doesNotMatch(q.text+' '+q.options.map(o=>o.label).join(' '),/Автор электронной версии|Раздел IX|8\.9\. ПРОТИВОВИРУСНЫЕ|8\.2\. АНТИБИОТИКИ|цитоплазматиче-ской/);
});
test('single and multiple publisher keys score correctly across a complete random session',()=>{
 const session=createSession(bank.questions,108,true,()=>.37);assert.equal(new Set(session.deck.map(q=>q.id)).size,108);
 for(let i=0;i<session.deck.length;i++){session.index=i;for(const key of session.deck[i].correct)chooseAnswer(session,key);assert.ok(submitAnswer(session).correct);}
 assert.equal(sessionSummary(session).correct,108);
});
test('new lesson has its own catalog group and its test is present on the pharmacology page',()=>{
 const group=subjectTestGroups.find(g=>g.id==='lesson-14');assert.ok(group);assert.match(group.title,/Занятие 14\./);assert.match(group.title,/инсектицидные/);
 const entry=subjectTestCatalog.find(t=>t.id===bank.id);assert.equal(entry.group,'lesson-14');assert.equal(entry.title,'ТЕСТ ПО ТЕМЕ');assert.match(entry.description,/108/);
 const html=subjectsPage('pharmacology');assert.match(html,/group-lesson-14/);assert.match(html,/data-test-id="pharm-14-topic"/);
});
