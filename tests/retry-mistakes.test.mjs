import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createSession,evaluateAnswer,retrySubjectMistakes,sessionSummary} from '../dist/subject-test-engine.js';
import {createGraphicSession,retryGraphicMistakes,graphicSummary} from '../dist/graphic-test-engine.js';
import {createSubjectTestPlayer} from '../dist/subject-test-player.js';
import {createGraphicTestPlayer} from '../dist/graphic-test-player.js';
import {Element} from './dom-harness.mjs';
Element.prototype.scrollIntoView=()=>{};
const questions=[{id:'one',type:'single',multiple:false,text:'One',options:[{id:'a',label:'Yes'},{id:'b',label:'No'}],correct:['a']},{id:'many',type:'multiple',multiple:true,text:'Many',options:[{id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'}],correct:['a','b']},{id:'text',type:'text',multiple:false,text:'Drug',options:[],correct:['Этанол'],answers:['Этанол','Спирт этиловый']}];
test('ordinary retry includes wrong, partial and blank answers, resets state and can shrink repeatedly to zero',t=>{
 t.mock.method(Math,'random',()=>.99);
 for(const immediate of [false,true]){
  const session=createSession(questions,3,immediate,()=>.99);session.drafts=[['a'],['a'],[]];session.answers=session.deck.map((q,i)=>session.drafts[i].length?evaluateAnswer(q,session.drafts[i]):null);session.finished=true;session.index=2;
  const snapshot=JSON.stringify(session),retry=retrySubjectMistakes(session);assert.deepEqual(retry.deck.map(q=>q.id),['many','text']);assert.equal(retry.immediate,immediate);assert.equal(retry.index,0);assert.equal(retry.finished,false);assert.deepEqual(retry.drafts,[[],[]]);assert.deepEqual(retry.answers,[null,null]);assert.equal(JSON.stringify(session),snapshot);
  retry.drafts=[['a','b'],['wrong']];retry.answers=retry.deck.map((q,i)=>evaluateAnswer(q,retry.drafts[i]));const again=retrySubjectMistakes(retry);assert.deepEqual(again.deck.map(q=>q.id),['text']);again.drafts=[[' СПИРТ ЭТИЛОВЫЙ ']];assert.equal(retrySubjectMistakes(again),null);
 }
});
const bank=JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-14-practice.json',import.meta.url),'utf8'));
test('mixed retry keeps entire failed matching cards and text tasks, excludes correct tasks and resets checked feedback',()=>{
 const session=createGraphicSession(bank);for(const [i,t] of session.deck.entries())for(const f of t.fields)session.answers[i][f.id]=f.type==='text'?f.accepted[0]:f.correct.slice();
 session.answers[1].drug='wrong';session.answers[2].drug='';const field=session.deck[6].fields[0];session.answers[6][field.id]=[];session.checked.fill(true);session.finished=true;session.index=7;
 const snapshot=JSON.stringify(session),retry=retryGraphicMistakes(session);assert.deepEqual(retry.deck.map(t=>t.id),[session.deck[1].id,session.deck[2].id,session.deck[6].id]);assert.deepEqual(retry.deck.map(t=>t.block),['identify','identify','matching']);assert.equal(retry.deck[2].fields.length,4);assert.equal(retry.finished,false);assert.equal(retry.index,0);assert.deepEqual(retry.checked,[false,false,false]);assert.equal(graphicSummary(retry).answered,0);assert.equal(JSON.stringify(session),snapshot);
 for(const [i,t] of retry.deck.entries())for(const f of t.fields)retry.answers[i][f.id]=f.type==='text'?f.accepted[0]:f.correct.slice();assert.equal(retryGraphicMistakes(retry),null);assert.equal(graphicSummary(retry).correct,3);
});
function mount(kind){
 globalThis.document=new Element('document');document.body=new Element('body');document.append(document.body);document.activeElement=new Element('button');document.createElement=t=>new Element(t);globalThis.matchMedia=()=>({matches:true});globalThis.window={addEventListener(){},removeEventListener(){}};globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
 const player=kind==='ordinary'?createSubjectTestPlayer({schemaVersion:1,id:'retry-fixture',subject:'pharmacology',title:'Fixture',questions},'Фармакология'):createGraphicTestPlayer(bank,'Фармакология');player.open();return {player,find:s=>document.body.querySelector(s)};
}
test('ordinary result button starts only missed questions with fresh input and updated navigation',t=>{
 t.mock.method(Math,'random',()=>.99);
 const {player,find}=mount('ordinary');find('.st-test-next').fire('click');const next=find('.st-test-next');for(let i=0;i<3;i++){const text=find('.st-drug-input');if(text){text.value='wrong';text.fire('input');}else{const inputs=find('.st-test-answers').querySelectorAll('input'),input=inputs.at(-1);input.checked=true;input.fire('change');}next.fire('click');next.fire('click');}assert.match(find('.st-result-score').textContent,/0 \/ 3/);find('#st-retry-mistakes-retry-fixture').fire('click');assert.equal(find('.st-result-score'),null);assert.equal(find('.st-desktop-question-dots').querySelectorAll('button').length,3);assert.match(find('#st-question-number-retry-fixture').textContent,/Вопрос 1 из 3/);player.dispose();
});
test('mixed result button starts all missed tasks with fresh input and retains the standard bank settings',()=>{
 const {player,find}=mount('mixed');find('.st-test-next').fire('click');for(let i=0;i<8;i++)find('.st-test-next').fire('click');assert.match(find('.sg-retry-mistakes').textContent,/8/);find('.sg-retry-mistakes').fire('click');assert.equal(find('.st-result-score'),null);assert.equal(find('.sg-drug-input').value,'');assert.equal(find('.sg-desktop-dots').querySelectorAll('[data-goto]').length,8);player.dispose();
});
