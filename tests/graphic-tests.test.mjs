import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {validateGraphicTest,createGraphicSession,fieldCorrect,fieldAnswered,taskResult,graphicSummary} from '../dist/graphic-test-engine.js';
import {createGraphicTestPlayer} from '../dist/graphic-test-player.js';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';
import {Element} from './dom-harness.mjs';
// Reflect native input/hidden properties absent from the lightweight offline fixture.
Object.defineProperty(Element.prototype,'type',{configurable:true,get(){return this.getAttribute('type')??'';}});
Object.defineProperty(Element.prototype,'hidden',{configurable:true,get(){return this.getAttribute('hidden')!==null;},set(value){if(value)this.setAttribute('hidden','');else this.removeAttribute('hidden');}});
const raw=JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-13-graphic.json',import.meta.url),'utf8'));
const bank=validateGraphicTest(raw);
function mount(){
 globalThis.document={body:new Element('body'),activeElement:new Element('button'),createElement:tag=>new Element(tag)};
 const player=createGraphicTestPlayer(bank,'ФАРМАКОЛОГИЯ');player.open();
 return {player,dialog:document.body.children[0],find:s=>document.body.querySelector(s)};
}
test('all 41 source tasks, 187 independently checked fields, original crops and lesson 13 catalog entry',async()=>{
 assert.equal(bank.tasks.length,41);assert.equal(bank.tasks.flatMap(t=>t.fields).length,187);
 for(const [lesson,total]of [[10,14],[11,14],[12,13]])assert.deepEqual(bank.tasks.filter(t=>t.lesson===lesson).map(t=>t.number),Array.from({length:total},(_,i)=>i+1));
 for(const task of bank.tasks){await access(new URL('../dist/'+task.image,import.meta.url));assert.ok(task.fields.length);for(const field of task.fields){const answer=field.type==='text'?field.accepted[0]:field.correct;assert.equal(fieldCorrect(field,answer),true);assert.equal(fieldAnswered(field,answer),true);assert.equal(fieldCorrect(field,field.type==='text'?'неверный препарат':[]),false);}}
 const entry=subjectTestCatalog.find(e=>e.id===bank.id);assert.equal(entry.kind,'graphic');assert.equal(entry.group,'lesson-13');
});
test('drug names accept case, whitespace, Latin and trade synonyms without accepting another agent',()=>{
 const task=bank.tasks.find(t=>t.id==='l10-g03');
 for(const name of ['МЕЗАТОН','  Phenylephrine  ','Адреналин','norepinephrine'])assert.equal(fieldCorrect(task.fields[0],name),true,name);
 for(const name of ['ЭФЕДРИН','Ephedrinum','эфедрина гидрохлорид'])assert.equal(fieldCorrect(task.fields[1],name),true);
 assert.equal(fieldCorrect(task.fields[1],'адреналин'),false);assert.equal(fieldCorrect(task.fields[0],'  '),false);
});
test('exact task selection ignores random count and preserves source order; random subset has unique tasks',()=>{
 const s=createGraphicSession(bank,{count:1,ids:['l12-g05','l10-g03','l12-g05']});
 assert.deepEqual(s.deck.map(t=>t.id),['l10-g03','l12-g05']);
 for(const count of [1,10,20,41]){const r=createGraphicSession(bank,{count},()=>0.3);assert.equal(r.deck.length,count);assert.equal(new Set(r.deck.map(t=>t.id)).size,count);}
 for(const count of [0,42,1.5])assert.throws(()=>createGraphicSession(bank,{count}));
 assert.throws(()=>createGraphicSession(bank,{ids:[]}));assert.throws(()=>createGraphicSession(bank,{ids:['missing']}));
});
test('every independent field contributes to summary; partial multi-selects and incomplete tasks fail',()=>{
 const s=createGraphicSession(bank,{ids:['l10-g02','l11-g10']});
 s.deck.forEach((task,i)=>task.fields.forEach(f=>s.answers[i][f.id]=f.type==='text'?f.accepted[0]:[...f.correct]));
 assert.equal(graphicSummary(s).correct,2);assert.equal(graphicSummary(s).correctFields,23);
 s.answers[0].f1=[0];assert.equal(taskResult(s,0).correct,19);assert.equal(graphicSummary(s).correct,1);
 s.answers[1].f1=[];assert.equal(graphicSummary(s).answered,1);
});
test('validator rejects duplicate IDs, missing keys, empty aliases and unsafe source image paths',()=>{
 for(const mutate of [b=>b.tasks.push(b.tasks[0]),b=>b.tasks[0].image='./assets/../private.webp',b=>b.tasks[0].fields[0].correct=[90],b=>b.tasks[2].fields[0].accepted=[]]){const b=structuredClone(raw);mutate(b);assert.throws(()=>validateGraphicTest(b));}
});
test('setup chooses exact tasks, preserves drafts across numbered jumps and shows feedback only when requested',()=>{
 const {player,find,dialog}=mount();
 assert.equal(find('.sg-count').value,'20');find('.sg-specific').checked=true;find('.sg-specific').fire('change');
 for(const input of dialog.querySelectorAll('[data-task]'))input.checked=['l10-g03','l11-g10'].includes(input.dataset.task);
 find('.sg-specific').fire('change');assert.equal(find('.sg-count').disabled,true);assert.equal(find('.st-test-next').disabled,false);find('.st-test-next').fire('click');
 assert.match(find('.st-question-type').textContent,/Адренергия · № 3/);
 let input=find('.sg-drug-input');input.value='Мезатон';input.fire('input');
 const fields=dialog.querySelectorAll('[data-field]');const b=fields.find(el=>el.dataset.field==='f2');b.value='Эфедрин';b.fire('input');
 const answer=fields.find(el=>el.dataset.field==='f3'&&el.dataset.option==='0');answer.checked=true;answer.fire('change');
 assert.equal(find('.sg-check').disabled,false);find('.sg-check').fire('click');assert.equal(find('.sg-field-feedback').hidden,false);
 const go=dialog.querySelectorAll('[data-goto]');go.find(el=>el.dataset.goto==='1').fire('click');assert.match(find('.st-question-type').textContent,/Холинергия 1 · № 10/);
 dialog.querySelectorAll('[data-goto]').find(el=>el.dataset.goto==='0').fire('click');assert.equal(find('.sg-drug-input').value,'Мезатон');assert.equal(find('.sg-field-feedback').hidden,false);
 find('.sg-drug-input').value='Пропранолол';find('.sg-drug-input').fire('input');assert.equal(find('.sg-field-feedback').hidden,true);
 player.dispose();assert.equal(document.body.children.length,0);
});
test('deferred feedback stays hidden until finish, review is readonly, and a restart clears the previous result',()=>{
 const {player,find,dialog}=mount();find('.sg-specific').checked=true;find('.sg-immediate').checked=false;
 for(const input of dialog.querySelectorAll('[data-task]'))input.checked=input.dataset.task==='l11-g10';find('.sg-specific').fire('change');find('.st-test-next').fire('click');
 assert.equal(find('.sg-check'),null);
 const keys={f1:'0',f2:'2',f3:'0'};
 for(const input of dialog.querySelectorAll('[data-field]'))if(input.dataset.option===keys[input.dataset.field]){input.checked=true;input.fire('change');}
 assert.equal(find('.sg-field-feedback').hidden,true);assert.doesNotMatch(find('.sg-session-progress').textContent,/Верно/);
 find('.st-test-next').fire('click');assert.match(find('.st-result-score').textContent,/1 \/ 1/);
 find('[data-review]').fire('click');assert.equal(find('.sg-field-feedback').hidden,false);assert.ok(dialog.querySelectorAll('[data-field]').every(el=>el.getAttribute('disabled')!==null));
 find('.st-test-next').fire('click');find('.sg-new').fire('click');find('.st-test-next').fire('click');assert.equal(find('.sg-field-feedback').hidden,true);assert.equal(find('.sg-filled').textContent,'Заполнено 0 / 3');player.dispose();
});
test('specific selection cannot start with no tasks and numeric count rejects decimals',()=>{
 const {player,find,dialog}=mount();find('.sg-count').value='1.5';find('.sg-count').fire('input');assert.equal(find('.st-test-next').disabled,true);
 find('.sg-specific').checked=true;for(const input of dialog.querySelectorAll('[data-task]'))input.checked=false;find('.sg-specific').fire('change');assert.equal(find('.st-test-next').disabled,true);assert.equal(find('.sg-setup-error').hidden,false);player.dispose();
});
