import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateGraphicTest,createGraphicSession,fieldCorrect} from '../dist/graphic-test-engine.js';
const bank=validateGraphicTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-13-graphic.json',import.meta.url),'utf8')));
const taxonomy={
 'Адреномиметик — катехоламин':['Эпинефрин','Норэпинефрин','Добутамин','Допамин'],
 'Адреномиметик некатехоламинового строения':['Эфедрин','Фенилэфрин','Сальбутамол','Фенотерол'],
 'Ингибитор АХЭ — третичный амин':['Физостигмин','Галантамин','Ипидакрин'],
 'Ингибитор АХЭ — четвертичный амин':['Неостигмина метилсульфат','Пиридостигмина бромид'],
 'М-холиноблокатор — третичный амин':['Атропин','Скополамин','Оксибутинин','Пирензепин'],
 'М-холиноблокатор — четвертичный амин':['Метоциния йодид','Ипратропия бромид','Тиотропия бромид','Троспия хлорид'],
 'Антидеполяризующий миорелаксант — аммониевый стероид':['Пипекурония бромид','Рокурония бромид'],
 'Антидеполяризующий миорелаксант бензилизохинолинового ряда':['Атракурия безилат','Цисатракурия безилат'],
 'Местный анестетик группы сложных эфиров':['Прокаин','Тетракаин','Бензокаин'],
 'Местный анестетик группы замещённых амидов кислот':['Лидокаин','Ропивакаин','Бупивакаин','Артикаин']
};
test('chemical tasks use exactly five approved classification axes; every displayed row has one valid option',()=>{
 const tasks=bank.matchingTasks.filter(t=>t.source.classification==='chemical');assert.equal(tasks.length,12);
 const seen=new Set();
 for(const task of tasks){
  const reverse=task.prompt.startsWith('Сопоставьте препарат');
  for(const f of task.fields){
   const classification=reverse?f.options[f.correct[0]]:f.label;assert.ok(taxonomy[classification],classification);seen.add(classification);
   const possible=f.options.flatMap((option,i)=>(reverse?taxonomy[option]?.includes(f.label):taxonomy[f.label]?.includes(option))?[i]:[]);
   assert.deepEqual(possible,f.correct,`${task.id}: ${f.label}`);
  }
 }assert.deepEqual([...seen].sort(),Object.keys(taxonomy).sort());
 assert.doesNotMatch(JSON.stringify(bank.matchingTasks),/дихолинов|гелиотридан|скопина|троповой кислоты|бензиловой кислоты|циклодекстрин|производное хинолина|производное бензодиазепина/i);
});
test('astringents and irritants are mixed with other pharmacological groups in both directions',()=>{
 const rows=bank.matchingTasks.filter(t=>t.source.classification==='pharmacological');assert.equal(rows.length,38);
 for(const drug of ['Дуба кора','Цинка сульфат','Висмута субгаллат','Аммиак','Левоментол','Капсаицин']){
  const forward=rows.find(t=>t.fields.some(f=>f.options[f.correct[0]]===drug));
  const reverse=rows.find(t=>t.fields.some(f=>f.label===drug));
  assert.ok(forward,drug);assert.ok(reverse,drug);
  assert.equal(new Set(forward.fields.map(f=>f.label)).size,4);assert.ok(forward.fields.some(f=>/адрено|холин|миорелаксант/i.test(f.label)));
 }
});
test('nearby distractors cover duration, receptor selectivity and the two types of neuromuscular block',()=>{
 const pools=bank.matchingTasks.map(t=>t.fields[0].options);
 for(const pair of [['Ипратропия бромид','Тиотропия бромид'],['Сальбутамол','Салметерол'],['Пропранолол','Бисопролол'],['Суксаметония йодид','Рокурония бромид']])assert.ok(pools.some(p=>pair.every(d=>p.includes(d))),pair.join('/'));
 for(const t of bank.matchingTasks){assert.equal(t.fields.length,4);assert.equal(t.fields[0].options.length,5);assert.equal(t.fields[0].options.filter((_,i)=>!t.fields.some(f=>f.correct.includes(i))).length,1);assert.ok(t.source.pdfPages.length);}
 const session=createGraphicSession(bank);for(const task of session.deck.filter(t=>t.block==='matching'))for(const f of task.fields)assert.ok(fieldCorrect(f,[f.correct[0]]));
});
