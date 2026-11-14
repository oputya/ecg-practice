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
const exact=['l10-g03','l10-g10','l11-g14','l12-g02','l12-g13'];
function mount(){
 globalThis.document=new Element('document');document.body=new Element('body');document.append(document.body);document.activeElement=new Element('button');document.createElement=t=>new Element(t);
 const player=createGraphicTestPlayer(bank,'ФАРМАКОЛОГИЯ');player.open();
 return {player,dialog:document.body.children[0],find:s=>document.body.querySelector(s)};
}
function selectExact(ui,immediate=true){ui.find('.sg-specific').checked=true;ui.find('.sg-immediate').checked=immediate;for(const el of ui.dialog.querySelectorAll('[data-task]'))el.checked=exact.includes(el.dataset.task);ui.find('.sg-specific').fire('change');ui.find('.st-test-next').fire('click');}
test('38 graphics remain, logical assertion tasks removed, all graphical answers use dropdowns',async()=>{
 assert.equal(bank.tasks.length,38);assert.equal(bank.matchingTasks.length,50);assert.equal(bank.identifyBank.questions.length,60);
 for(const id of ['l10-g13','l11-g13','l12-g12'])assert.ok(!bank.tasks.some(t=>t.id===id));
 for(const task of bank.tasks){await access(new URL('../dist/'+task.image,import.meta.url));for(const f of task.fields){assert.equal(f.type,'select');assert.ok(f.options.length>=2);for(const c of f.correct)assert.ok(fieldCorrect(f,[c]));assert.ok(!fieldCorrect(f,[]));assert.ok(!fieldCorrect(f,[-1]));}}
 const atropine=bank.tasks.find(t=>t.id==='l11-g14');assert.equal(atropine.fields.length,6);assert.equal(atropine.fields[0].options.length,7);assert.ok(!subjectTestCatalog.some(t=>t.id==='pharm-13-identify'));
});
test('15 tasks have three ordered blocks of five and shuffled options preserve keys without mutating the bank',()=>{
 const original=JSON.stringify(bank);let seed=3;const random=()=>((seed=seed*16807%2147483647)-1)/2147483646;const selections=new Set();
 for(let attempt=0;attempt<30;attempt++){
  const s=createGraphicSession(bank,{},random);assert.equal(s.deck.length,15);assert.equal(new Set(s.deck.map(t=>t.id)).size,15);assert.deepEqual(s.deck.map(t=>t.block),[...Array(5).fill('graphic'),...Array(5).fill('matching'),...Array(5).fill('identify')]);selections.add(s.deck.map(t=>t.id).join(','));
  for(const t of s.deck){const src=[...bank.tasks,...bank.matchingTasks].find(x=>x.id===t.id);if(!src)continue;for(const f of t.fields){const old=src.fields.find(x=>x.id===f.id);assert.deepEqual(f.correct.map(i=>f.options[i]).sort(),old.correct.map(i=>old.options[i]).sort());}}
 }assert.equal(selections.size,30);assert.equal(JSON.stringify(bank),original);
});
test('exact choice affects only graphics; invalid selections rejected',()=>{
 const s=createGraphicSession(bank,{ids:exact});assert.deepEqual(s.deck.slice(0,5).map(t=>t.id).sort(),[...exact].sort());assert.equal(s.deck.length,15);
 for(const ids of [[],exact.slice(1),[...exact,exact[0]],['missing',...exact.slice(1)]])assert.throws(()=>createGraphicSession(bank,{ids}));
});
test('matching contains four distinct answers and an extra option, including chemical structure',()=>{
 for(const t of bank.matchingTasks){assert.equal(t.fields.length,4);assert.equal(t.fields[0].options.length,5);assert.equal(new Set(t.fields.map(f=>f.options[f.correct[0]])).size,4);assert.equal(t.fields[0].options.filter((_,i)=>!t.fields.some(f=>f.correct.includes(i))).length,1);}
 assert.ok(bank.matchingTasks.some(t=>t.prompt.includes('химической')));assert.ok(bank.matchingTasks.some(t=>t.prompt.includes('препарат с фармакологической')));
});
test('all answers contribute to score and text aliases are preserved',()=>{
 const s=createGraphicSession(bank);s.deck.forEach((t,i)=>t.fields.forEach(f=>s.answers[i][f.id]=f.type==='text'?f.accepted[0]:[f.correct[0]]));assert.equal(graphicSummary(s).correct,15);
 s.answers[0][s.deck[0].fields[0].id]=[];assert.equal(graphicSummary(s).correct,14);assert.equal(graphicSummary(s).answered,14);assert.equal(taskResult(s,0).filled,s.deck[0].fields.length-1);
 const f={type:'text',accepted:['Прозерин','неостигмин']};assert.ok(fieldCorrect(f,'  ПРОЗЕРИН '));assert.ok(!fieldCorrect(f,'прозерин и атропин'));
});
test('validator rejects bad keys, duplicate IDs and unsafe images',()=>{
 for(const change of [b=>b.tasks[0].image='./assets/../private.webp',b=>b.matchingTasks.push(b.tasks[0]),b=>b.tasks[0].fields[0].correct=[999],b=>b.identifyBank.questions[0].answers=[]]){const b=structuredClone(raw);change(b);assert.throws(()=>validateGraphicTest(b));}
});
test('UI enforces exactly five selected graphics, custom lists dispatch changes and drafts survive navigation',()=>{
 const ui=mount();ui.find('.sg-specific').checked=true;ui.find('.sg-specific').fire('change');assert.equal(ui.find('.st-test-next').disabled,true);selectExact(ui);
 assert.equal(ui.dialog.querySelectorAll('[data-goto]').length,30);assert.ok(ui.find('.select-trigger'));assert.doesNotMatch(ui.find('.st-question-type').textContent,/Адренергия|Холинергия|Занятие/);
 const input=ui.find('[data-field]');input.value='0';input.fire('change');assert.match(ui.find('.sg-filled').textContent,/Заполнено 1/);
 ui.dialog.querySelectorAll('[data-goto]').find(e=>e.dataset.goto==='5').fire('click');assert.equal(ui.dialog.querySelectorAll('select').length,4);
 ui.dialog.querySelectorAll('[data-goto]').find(e=>e.dataset.goto==='0').fire('click');assert.equal(ui.find('[data-field]').value,'0');
 ui.find('.select-trigger').fire('click');assert.ok(ui.dialog.querySelectorAll('.select-option').length>=3);ui.player.dispose();
});
test('deferred answers are hidden, review readonly, results show all blocks and restart clears fields',()=>{
 const ui=mount();selectExact(ui,false);assert.equal(ui.find('.sg-check'),null);
 ui.dialog.querySelectorAll('[data-goto]').find(e=>e.dataset.goto==='10').fire('click');assert.ok(ui.find('.sg-drug-input'));assert.equal(ui.dialog.querySelectorAll('select').length,0);
 ui.find('.sg-drug-input').value='НЕВЕРНЫЙ';ui.find('.sg-drug-input').fire('input');assert.ok(ui.find('.sg-field-feedback').hidden);
 ui.dialog.querySelectorAll('[data-goto]').find(e=>e.dataset.goto==='14').fire('click');ui.find('.st-test-next').fire('click');assert.equal(ui.find('.st-result-score').textContent,'0 / 15');assert.equal(ui.find('.sg-block-results').children.length,3);
 ui.find('[data-review]').fire('click');assert.ok(!ui.find('.sg-field-feedback').hidden);assert.ok(ui.dialog.querySelectorAll('[data-field]').every(e=>e.getAttribute('disabled')!==null));
 ui.find('.st-test-next').fire('click');ui.find('.sg-new').fire('click');ui.find('.st-test-next').fire('click');assert.ok(ui.find('.sg-field-feedback').hidden);assert.match(ui.find('.sg-filled').textContent,/Заполнено 0/);ui.player.dispose();
});
