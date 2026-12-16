import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateTest} from '../dist/subject-test-data.js';
import {createSession,chooseAnswer,submitAnswer,evaluateAnswer,sessionSummary,retrySubjectMistakes} from '../dist/subject-test-engine.js';
import {subjectTestCatalog,subjectTestGroups} from '../dist/subject-test-catalog.js';
import {subjectsPage} from '../dist/subjects.js';
const load=async file=>validateTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/'+file,import.meta.url),'utf8')));
const topic=await load('pharm-16-topic.json'),identify=await load('pharm-16-identify.json');
test('AB2 topic preserves all six publisher sections and exactly 139 questions with source keys',()=>{
 assert.equal(topic.questions.length,139);assert.equal(topic.questions.filter(q=>q.multiple).length,114);assert.equal(topic.questions.filter(q=>!q.multiple).length,25);
 for(const [section,count] of [['8.3',31],['8.4',18],['8.5',5],['8.6',7],['8.7',32],['8.9',46]]){
  const rows=topic.questions.filter(q=>q.source.section===section);assert.deepEqual(rows.map(q=>q.source.number),Array.from({length:count},(_,i)=>i+1));
  for(const q of rows){assert.ok(q.source.page>=453&&q.source.page<=488);assert.ok(q.source.keyPage>=581&&q.source.keyPage<=587);assert.ok(q.options.length>=2&&q.options.length<=5);assert.doesNotMatch(JSON.stringify(q),/Автор электронной версии|=== PDF PAGE|Вопрос Правильные ответы/);}
 }
 assert.deepEqual([...new Set(topic.questions.map(q=>q.source.section))],['8.3','8.4','8.5','8.6','8.7','8.9']);assert.equal(topic.source.scopeReference.lesson,16);
});
test('25 text descriptions cover all six groups and every prescription medicine without name leakage',()=>{
 assert.equal(identify.questions.length,25);assert.equal(new Set(identify.questions.map(q=>q.text)).size,25);assert.deepEqual(new Set(identify.questions.map(q=>q.source.group)),new Set(['sulfonamides','fluoroquinolones','oxazolidinones','nitrofurans','antitubercular','antivirals']));
 for(const q of identify.questions){assert.equal(q.type,'text');assert.deepEqual(q.options,[]);assert.ok(q.text.length>=200);assert.ok(q.explanation.length>60);assert.equal(q.text.toLowerCase().includes(q.correct[0].toLowerCase()),false,q.id);assert.equal(q.multiple,false);for(const alias of q.answers)assert.ok(evaluateAnswer(q,['  '+alias.toUpperCase()+'  ']).correct);assert.equal(evaluateAnswer(q,['случайный ответ']).correct,false);}
 for(const name of ['Ципрофлоксацин','Левофлоксацин','Нифурател','Изониазид','Ацикловир','Ганцикловир','Осельтамивир','Рифампицин'])assert.ok(identify.questions.some(q=>q.correct[0]===name),name);
 const find=name=>identify.questions.find(q=>q.correct[0]===name);assert.match(find('Ципрофлоксацин').text,/CYP1A2/);assert.match(find('Тедизолид').text,/пролекарств/);assert.match(find('Левофлоксацин').text,/S-энантиомер/);assert.match(find('Римантадин').text,/α-метильным/);
});
test('entire 139-question topic and 25 text answers score correctly; mistakes can be retried',()=>{
 for(const bank of [topic,identify]){
  const s=createSession(bank.questions,bank.questions.length,true,()=>.43);for(let i=0;i<s.deck.length;i++){s.index=i;const q=s.deck[i];if(q.type==='text')chooseAnswer(s,q.answers.at(-1));else for(const key of q.correct)chooseAnswer(s,key);assert.ok(submitAnswer(s).correct);}
  assert.equal(sessionSummary(s).correct,bank.questions.length);assert.equal(retrySubjectMistakes(s),null);
  s.drafts[0]=s.deck[0].type==='text'?['wrong']:[];const retry=retrySubjectMistakes(s);assert.equal(retry.deck.length,1);assert.deepEqual(retry.drafts,[[]]);
 }
});
test('lesson 16 follows AB1 and has separate topic and identify buttons in pharmacology',()=>{
 const lessons=subjectTestGroups.filter(g=>g.subject==='pharmacology');const index=lessons.findIndex(g=>g.id==='lesson-16');assert.equal(lessons[index-1].id,'lesson-15');assert.equal(lessons[index].title,'Занятие 16. Антибиотики 2 часть');
 const entries=subjectTestCatalog.filter(t=>t.group==='lesson-16');assert.deepEqual(entries.map(t=>t.title),['ТЕСТ ПО ТЕМЕ','УГАДАЙКИ + СОПОСТАВЛЕНИЯ']);assert.equal(entries[0].kind,undefined);assert.equal(entries[1].kind,'graphic');const html=subjectsPage('pharmacology');for(const entry of entries)assert.ok(html.includes('data-test-id="'+entry.id+'"'));
});
