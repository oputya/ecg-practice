import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateGraphicTest,createGraphicSession,fieldCorrect,graphicSummary,retryGraphicMistakes} from '../dist/graphic-test-engine.js';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';
const bank=validateGraphicTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-15-practice.json',import.meta.url),'utf8')));
test('antibiotic practice has 25 unique descriptions and 25 four-row matching tasks with full 65-medicine coverage',()=>{
 assert.equal(bank.id,'pharm-15-practice');assert.equal(bank.identifyBank.questions.length,25);assert.equal(bank.matchingTasks.length,25);assert.deepEqual(bank.plan,[{block:'identify',count:5},{block:'matching',count:3}]);assert.equal(bank.tasks.length,0);
 const covered=new Set(bank.matchingTasks.flatMap(t=>t.fields.map(f=>f.drug)));assert.equal(covered.size,65);assert.deepEqual([...covered].sort(),bank.source.coverage.medicines.slice().sort());assert.equal(new Set(bank.identifyBank.questions.map(q=>q.text)).size,25);
 for(const q of bank.identifyBank.questions){assert.ok(q.text.length>=200);assert.equal(q.text.toLowerCase().includes(q.correct[0].toLowerCase()),false,q.id);assert.ok(q.answers.includes(q.correct[0]));assert.ok(q.explanation.length>60);assert.ok(q.sourcePages.every(n=>n>=490&&n<=511));}
 for(const drug of ['Бензатина бензилпенициллин','Амоксициллин + клавулановая кислота','Цефтриаксон','Цефтазидим','Меропенем','Рифампицин','Доксициклин','Азитромицин','Кларитромицин'])assert.ok(bank.identifyBank.questions.some(q=>q.drug===drug),drug);
 for(const t of bank.matchingTasks){assert.equal(t.fields.length,4);assert.equal(new Set(t.fields.map(f=>f.drug)).size,4);assert.equal(t.fields[0].options.length,5);assert.equal(new Set(t.optionCategories).size,5);assert.equal(new Set(t.fields.map(f=>f.correct[0])).size,4);
  for(const f of t.fields){assert.deepEqual(f.options,t.fields[0].options);assert.deepEqual(f.correct,t.optionCategories.flatMap((c,i)=>c===f.category?[i]:[]));}
  for(const [broad,narrow] of [['glyco','lipoglyco'],['tetra','glycyl']])assert.equal(t.optionCategories.includes(broad)&&t.optionCategories.includes(narrow),false,t.id+' overlapping classifications');
 }
 assert.equal(bank.matchingTasks.filter(t=>t.direction==='group-to-drug').length,13);assert.equal(bank.matchingTasks.filter(t=>t.direction==='drug-to-group').length,12);
 assert.doesNotMatch(JSON.stringify(bank.source.coverage.medicines),/Линезолид|Флуконазол|Цисплатин|Метотрексат|Нитрофурантоин/);
});
test('fresh 5+3 attempts and full-block practice preserve aliases, shared option order and exact keys',()=>{
 const snapshot=JSON.stringify(bank);for(const random of [()=>.13,()=>.79]){
  const session=createGraphicSession(bank,{},random);assert.equal(session.deck.length,8);assert.deepEqual(session.deck.map(t=>t.block),['identify','identify','identify','identify','identify','matching','matching','matching']);
  for(const [i,t] of session.deck.entries())for(const f of t.fields){const value=f.type==='text'?' '+f.accepted.at(-1).toUpperCase()+' ':f.correct;assert.ok(fieldCorrect(f,value));session.answers[i][f.id]=value;if(t.block==='matching')assert.deepEqual(f.options,t.fields[0].options);}
  assert.equal(graphicSummary(session).correct,8);assert.equal(retryGraphicMistakes(session),null);session.answers[0].drug='wrong';const retry=retryGraphicMistakes(session);assert.equal(retry.deck.length,1);assert.equal(retry.answers[0].drug,'');
 }
 assert.equal(JSON.stringify(bank),snapshot);for(const block of ['identify','matching'])assert.equal(createGraphicSession(bank,{block,count:25}).deck.length,25);
 const entry=subjectTestCatalog.find(t=>t.id===bank.id);assert.equal(entry.group,'lesson-15');assert.equal(entry.kind,'graphic');assert.equal(entry.title,bank.title);
});
