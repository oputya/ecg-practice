import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateGraphicTest,identifyTasks,fieldCorrect,createGraphicSession} from '../dist/graphic-test-engine.js';
import {evaluateAnswer} from '../dist/subject-test-engine.js';
const bank=validateGraphicTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-13-graphic.json',import.meta.url),'utf8')));
const questions=bank.identifyBank.questions;
const item=n=>questions.find(q=>q.id===`identify-doc-${String(n).padStart(3,'0')}`);
test('exactly 75 percent of the old sixty questions are removed and all fifty new source positions survive',()=>{
 const old=questions.filter(q=>/^identify-\d+$/.test(q.id)),fresh=questions.filter(q=>q.id.startsWith('identify-doc-'));
 assert.equal(old.length,15);assert.equal(60-old.length,45);assert.equal(fresh.length,50);assert.equal(questions.length,65);
 assert.equal(new Set(questions.map(q=>q.id)).size,65);
 assert.deepEqual(fresh.map(q=>q.source.questionNumber),Array.from({length:50},(_,i)=>i+1));
 assert.ok(old.some(q=>q.correct[0]==='Сальбутамол'));assert.ok(old.some(q=>q.correct[0]==='Рокурония бромид'));
 assert.equal(fresh.filter(q=>q.correct[0]==='Пропранолол').length,2);assert.equal(fresh.filter(q=>q.correct[0]==='Платифиллин').length,3);
 for(const q of fresh){assert.equal(q.source.file,'1itog_ugadai_774_ki 2.docx');assert.ok(q.source.originalText);assert.ok(q.source.originalKey);assert.ok(q.explanation);}
});
test('explicit alternate drug names work in both text engines without accepting unrelated agents',()=>{
 for(const [number,names] of [[12,['Алфузозин','Тамсулозин']],[39,['Атракурия безилат','Цисатракурия безилат']],[46,['Лидокаин','Тримекаин']],[49,['Левоментол','Валидол']]]){
  const q=item(number),field=identifyTasks(bank).find(t=>t.id===q.id).fields[0];
  for(const name of names){assert.ok(evaluateAnswer(q,[name]).correct,`${number}: ${name}`);assert.ok(fieldCorrect(field,name));}
  assert.ok(!evaluateAnswer(q,['Эпинефрин']).correct);assert.ok(!fieldCorrect(field,'неизвестный препарат'));
 }
});
test('pilocarpine activation and homatropine salt corrections are explicit and do not alter the archived source',()=>{
 const p=item(19);assert.match(p.text,/Активирует М-холинорецепторы/);assert.match(p.source.originalText,/Блокирует циторецепторы/);
 const h=item(36);assert.equal(h.correct[0],'Гоматропина гидробромид');assert.ok(evaluateAnswer(h,['гоматропин']).correct);assert.ok(!evaluateAnswer(h,['гоматропина метилбромид']).correct);assert.equal(h.source.originalKey,'гоматропина метилбромид');assert.ok(h.source.correction.source.startsWith('https://dailymed.nlm.nih.gov/'));
});
test('updated descriptions support full practice and five-item identify block in the ten-task final',()=>{
 const all=createGraphicSession(bank,{block:'identify',count:65});assert.equal(all.deck.length,65);assert.equal(new Set(all.deck.map(t=>t.id)).size,65);
 const combined=createGraphicSession(bank);assert.equal(combined.deck.filter(t=>t.block==='identify').length,5);assert.equal(combined.deck.length,10);
});
