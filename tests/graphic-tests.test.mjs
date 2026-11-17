import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {validateGraphicTest,createGraphicSession,fieldCorrect,taskResult,graphicSummary} from '../dist/graphic-test-engine.js';
import {createGraphicTestPlayer} from '../dist/graphic-test-player.js';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';
import {Element} from './dom-harness.mjs';
Object.defineProperty(Element.prototype,'type',{configurable:true,get(){return this.getAttribute('type')??'';},set(v){this.setAttribute('type',v);}});
Object.defineProperty(Element.prototype,'hidden',{configurable:true,get(){return this.getAttribute('hidden')!==null;},set(v){if(v)this.setAttribute('hidden','');else this.removeAttribute('hidden');}});
const raw=JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-13-graphic.json',import.meta.url),'utf8'));
const bank=validateGraphicTest(raw);
const exact=['l10-g03','l11-g14'];
function mount(){
 globalThis.document=new Element('document');document.body=new Element('body');document.append(document.body);document.activeElement=new Element('button');document.createElement=t=>new Element(t);
 const player=createGraphicTestPlayer(bank,'ФАРМАКОЛОГИЯ');player.open();
 return {player,dialog:document.body.children[0],find:s=>document.body.querySelector(s)};
}
function selectExact(ui,immediate=true){ui.find('.sg-specific').checked=true;ui.find('.sg-immediate').checked=immediate;for(const el of ui.dialog.querySelectorAll('[data-task]'))el.checked=exact.includes(el.dataset.task);ui.find('.sg-specific').fire('change');ui.find('.st-test-next').fire('click');}
test('38 graphics remain, logical assertion tasks removed, all graphical answers use dropdowns',async()=>{
 assert.equal(bank.tasks.length,38);assert.equal(bank.matchingTasks.length,50);assert.equal(bank.identifyBank.questions.length,118);
 for(const id of ['l10-g13','l11-g13','l12-g12'])assert.ok(!bank.tasks.some(t=>t.id===id));
 for(const task of bank.tasks){await access(new URL('../dist/'+task.image,import.meta.url));for(const f of task.fields){assert.equal(f.type,'select');assert.ok(f.options.length>=2);for(const c of f.correct)assert.ok(fieldCorrect(f,[c]));assert.ok(!fieldCorrect(f,[]));assert.ok(!fieldCorrect(f,[-1]));}}
 const atropine=bank.tasks.find(t=>t.id==='l11-g14');assert.equal(atropine.fields.length,6);assert.equal(atropine.fields[0].options.length,7);assert.ok(!subjectTestCatalog.some(t=>t.id==='pharm-13-identify'));
});
test('10 tasks follow the five-identify, two-graphic, three-matching final format and shuffled options preserve keys without mutating the bank',()=>{
 const original=JSON.stringify(bank);let seed=3;const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;const selections=new Set();
 for(let attempt=0;attempt<30;attempt++){
  const s=createGraphicSession(bank,{},random);assert.equal(s.deck.length,10);assert.equal(new Set(s.deck.map(t=>t.id)).size,10);assert.deepEqual(s.deck.map(t=>t.block),[...Array(5).fill('identify'),...Array(2).fill('graphic'),...Array(3).fill('matching')]);selections.add(s.deck.map(t=>t.id).join(','));
  for(const t of s.deck){const src=[...bank.tasks,...bank.matchingTasks].find(x=>x.id===t.id);if(!src)continue;for(const f of t.fields){const old=src.fields.find(x=>x.id===f.id);assert.deepEqual(f.correct.map(i=>f.options[i]).sort(),old.correct.map(i=>old.options[i]).sort());}}
 }assert.equal(selections.size,30);assert.equal(JSON.stringify(bank),original);
});
test('exact choice affects only graphics; invalid selections rejected',()=>{
 const s=createGraphicSession(bank,{ids:exact});assert.deepEqual(s.deck.filter(t=>t.block==='graphic').map(t=>t.id).sort(),[...exact].sort());assert.equal(s.deck.length,10);
 for(const ids of [[],exact.slice(1),[...exact,exact[0]],['missing',...exact.slice(1)]])assert.throws(()=>createGraphicSession(bank,{ids}));
});
test('matching contains four distinct answers and an extra option, including chemical structure',()=>{
 for(const t of bank.matchingTasks){assert.equal(t.fields.length,4);assert.equal(t.fields[0].options.length,5);assert.equal(new Set(t.fields.map(f=>f.options[f.correct[0]])).size,4);assert.equal(t.fields[0].options.filter((_,i)=>!t.fields.some(f=>f.correct.includes(i))).length,1);}
 assert.ok(bank.matchingTasks.some(t=>/химическ/.test(t.prompt)));assert.ok(bank.matchingTasks.some(t=>t.prompt.includes('препарат с фармакологической')));
});
test('all answers contribute to score and text aliases are preserved',()=>{
 const s=createGraphicSession(bank);s.deck.forEach((t,i)=>t.fields.forEach(f=>s.answers[i][f.id]=f.type==='text'?f.accepted[0]:[f.correct[0]]));assert.equal(graphicSummary(s).correct,10);
 s.answers[0][s.deck[0].fields[0].id]=[];assert.equal(graphicSummary(s).correct,9);assert.equal(graphicSummary(s).answered,9);assert.equal(taskResult(s,0).filled,s.deck[0].fields.length-1);
 const f={type:'text',accepted:['Прозерин','неостигмин']};assert.ok(fieldCorrect(f,'  ПРОЗЕРИН '));assert.ok(!fieldCorrect(f,'прозерин и атропин'));
});
test('validator rejects bad keys, duplicate IDs and unsafe images',()=>{
 for(const change of [b=>b.tasks[0].image='./assets/../private.webp',b=>b.matchingTasks.push(b.tasks[0]),b=>b.tasks[0].fields[0].correct=[999],b=>b.identifyBank.questions[0].answers=[]]){const b=structuredClone(raw);change(b);assert.throws(()=>validateGraphicTest(b));}
});
test('UI enforces exactly two selected graphics, custom lists dispatch changes and drafts survive navigation',()=>{
 const ui=mount();assert.match(ui.find('.st-setup-intro').textContent,/10 заданий/);assert.deepEqual(ui.dialog.querySelectorAll('[data-plan-block]').map(el=>el.querySelector('b').textContent),['5 заданий','2 задания','3 задания']);ui.find('.sg-specific').checked=true;ui.find('.sg-specific').fire('change');assert.equal(ui.find('.st-test-next').disabled,true);selectExact(ui);
 assert.equal(ui.dialog.querySelectorAll('[data-goto]').length,20);assert.ok(ui.find('.sg-drug-input'));assert.doesNotMatch(ui.find('.st-question-type').textContent,/Адренергия|Холинергия|Занятие/);
 const input=ui.find('.sg-drug-input');input.value='черновик';input.fire('input');assert.match(ui.find('.sg-filled').textContent,/Заполнено 1/);
 ui.dialog.querySelectorAll('[data-goto]').find(e=>e.dataset.goto==='7').fire('click');assert.equal(ui.dialog.querySelectorAll('select').length,4);
 ui.dialog.querySelectorAll('[data-goto]').find(e=>e.dataset.goto==='0').fire('click');assert.equal(ui.find('.sg-drug-input').value,'черновик');
 ui.dialog.querySelectorAll('[data-goto]').find(e=>e.dataset.goto==='7').fire('click');ui.find('.select-trigger').fire('click');assert.ok(ui.dialog.querySelectorAll('.select-option').length>=3);ui.player.dispose();
});
test('deferred answers are hidden, review readonly, results show all blocks and restart clears fields',()=>{
 const ui=mount();selectExact(ui,false);assert.equal(ui.find('.sg-check'),null);
 ui.dialog.querySelectorAll('[data-goto]').find(e=>e.dataset.goto==='0').fire('click');assert.ok(ui.find('.sg-drug-input'));assert.equal(ui.dialog.querySelectorAll('select').length,0);
 ui.find('.sg-drug-input').value='НЕВЕРНЫЙ';ui.find('.sg-drug-input').fire('input');assert.ok(ui.find('.sg-field-feedback').hidden);
 ui.dialog.querySelectorAll('[data-goto]').find(e=>e.dataset.goto==='9').fire('click');ui.find('.st-test-next').fire('click');assert.equal(ui.find('.st-result-score').textContent,'0 / 10');assert.equal(ui.find('.sg-block-results').children.length,3);assert.deepEqual(ui.find('.sg-block-results').children.map(el=>el.querySelector('strong').textContent),['0 / 5','0 / 2','0 / 3']);
 ui.find('[data-review]').fire('click');assert.ok(!ui.find('.sg-field-feedback').hidden);assert.ok(ui.dialog.querySelectorAll('[data-field]').every(e=>e.getAttribute('disabled')!==null));
 ui.find('.st-test-next').fire('click');ui.find('.sg-new').fire('click');ui.find('.st-test-next').fire('click');assert.ok(ui.find('.sg-field-feedback').hidden);assert.match(ui.find('.sg-filled').textContent,/Заполнено 0/);ui.player.dispose();
});

test('single-block practice samples only the requested block and scores the configured number of tasks',()=>{
 for(const block of ['graphic','matching','identify']){
  const session=createGraphicSession(bank,{block,immediate:false});
  const expected={identify:5,graphic:2,matching:3}[block];assert.equal(session.deck.length,expected);assert.ok(session.deck.every(task=>task.block===block));
  session.deck.forEach((task,i)=>task.fields.forEach(field=>session.answers[i][field.id]=field.type==='text'?field.accepted[0]:[field.correct[0]]));
  assert.equal(graphicSummary(session).correct,expected);
 }
 assert.throws(()=>createGraphicSession(bank,{block:'missing'}),RangeError);
 const selected=createGraphicSession(bank,{block:'graphic',ids:exact});assert.deepEqual(selected.deck.map(t=>t.id).sort(),[...exact].sort());
});
test('advanced practice updates question numbering, results and keeps graphics selection out of other blocks',()=>{
 for(const block of ['graphic','matching','identify']){
  const ui=mount();assert.equal(ui.find('.sg-advanced').getAttribute('open'),null);
  ui.find('.sg-specific').checked=true;ui.find('.sg-specific').fire('change');
  const modes=ui.dialog.querySelectorAll('[data-block-mode]');modes.forEach(el=>el.checked=el.value===block);modes.find(el=>el.value===block).fire('change');
  if(block==='graphic'){for(const el of ui.dialog.querySelectorAll('[data-task]'))el.checked=exact.includes(el.dataset.task);ui.find('.sg-specific').fire('change');}
  assert.equal(ui.find('.st-test-next').disabled,false);ui.find('.st-test-next').fire('click');
  assert.match(ui.find('.st-question-type').textContent,/Блок 1 \/ 1/);
  const expected={identify:5,graphic:2,matching:3}[block];assert.equal(ui.dialog.querySelectorAll('[data-goto]').length,expected*2);
  ui.dialog.querySelectorAll('[data-goto]').find(el=>el.dataset.goto===String(expected-1)).fire('click');ui.find('.st-test-next').fire('click');
  assert.equal(ui.find('.st-result-score').textContent,'0 / '+expected);assert.equal(ui.find('.sg-block-results').children.length,1);
  ui.find('.sg-new').fire('click');assert.equal(ui.dialog.querySelectorAll('[data-block-mode]').find(el=>el.checked).value,block);ui.player.dispose();
 }
});

test('single-block counts support one, several and every task while rejecting invalid limits',()=>{
 for(const [block,total]of [['graphic',bank.tasks.length],['matching',bank.matchingTasks.length],['identify',bank.identifyBank.questions.length]]){
  for(const count of [1,7,total]){const s=createGraphicSession(bank,{block,count});assert.equal(s.deck.length,count);assert.equal(new Set(s.deck.map(t=>t.id)).size,count);}
  for(const count of [0,-1,1.5,total+1,NaN])assert.throws(()=>createGraphicSession(bank,{block,count}),RangeError);
 }
 const s=createGraphicSession(bank,{block:'graphic',count:2,ids:exact.slice(0,2)});assert.deepEqual(s.deck.map(t=>t.id).sort(),exact.slice(0,2).sort());
});
test('UI count control validates the chosen bank and All starts the full separate block',()=>{
 const ui=mount(),radios=ui.dialog.querySelectorAll('[data-block-mode]');radios.forEach(el=>el.checked=el.value==='identify');radios.find(el=>el.value==='identify').fire('change');
 ui.find('.sg-block-count').value='0';ui.find('.sg-block-count').fire('input');assert.equal(ui.find('.st-test-next').disabled,true);
 ui.find('.sg-block-count').value='7';ui.find('.sg-block-count').fire('input');assert.equal(ui.find('.st-test-next').disabled,false);ui.find('.st-test-next').fire('click');assert.equal(ui.dialog.querySelectorAll('[data-goto]').length,14);
 ui.find('.st-test-back').fire('click');ui.find('.sg-count-all').fire('click');ui.find('.st-test-next').fire('click');assert.equal(ui.dialog.querySelectorAll('[data-goto]').length,bank.identifyBank.questions.length*2);ui.player.dispose();
});
