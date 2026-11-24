import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {graphicPlan,validateGraphicTest,createGraphicSession,fieldCorrect,graphicSummary} from '../dist/graphic-test-engine.js';
import {createGraphicTestPlayer} from '../dist/graphic-test-player.js';
import {Element} from './dom-harness.mjs';
const load=async id=>JSON.parse(await readFile(new URL(`../dist/data/subject-tests/${id}.json`,import.meta.url),'utf8'));
const bank=await load('pharm-14-practice');
test('lesson 14 has exactly 25 identify and 25 four-row matching cards, covering every listed medicine',()=>{
 validateGraphicTest(bank);assert.equal(bank.identifyBank.questions.length,25);assert.equal(bank.matchingTasks.length,25);assert.equal(bank.tasks.length,0);
 assert.deepEqual(graphicPlan(bank),[{block:'identify',count:5},{block:'matching',count:3}]);
 const covered=new Set(bank.matchingTasks.flatMap(t=>t.fields.map(f=>f.drug)));assert.equal(covered.size,59);assert.deepEqual([...covered].sort(),bank.source.coverage.medicines.slice().sort());
 assert.equal(new Set(bank.identifyBank.questions.map(q=>q.text)).size,25);
 for(const q of bank.identifyBank.questions){assert.ok(q.text.length>180);assert.equal(q.text.toLowerCase().includes(q.correct[0].toLowerCase()),false,q.id);assert.ok(q.answers.includes(q.correct[0]));}
 for(const drug of ['Калия перманганат','Этанол','Нитрофурал','Флуконазол','Вориконазол','Каспофунгин','Метронидазол','Мебендазол','Празиквантел'])assert.ok(bank.identifyBank.questions.some(q=>q.drug===drug),drug);
 for(const t of bank.matchingTasks){assert.equal(t.fields.length,4);const options=t.fields[0].options;assert.equal(options.length,5);assert.equal(new Set(t.fields.map(f=>f.drug)).size,4);assert.equal(new Set(t.optionCategories).size,5);assert.equal(new Set(t.fields.map(f=>f.correct[0])).size,4);
  for(const f of t.fields){assert.deepEqual(f.options,options);assert.deepEqual(t.optionCategories.flatMap((category,i)=>category===f.category?[i]:[]),f.correct);}
 }
 assert.equal(bank.matchingTasks.filter(t=>t.direction==='group-to-drug').length,13);
});
test('two-block sampling preserves aliases and shared shuffled keys; previous final stays 5+2+3',async()=>{
 const original=JSON.stringify(bank),session=createGraphicSession(bank);assert.equal(session.deck.length,8);assert.deepEqual(session.deck.map(t=>t.block),['identify','identify','identify','identify','identify','matching','matching','matching']);
 for(const [i,t] of session.deck.entries()){for(const f of t.fields){const value=f.type==='text'?'  '+f.accepted.at(-1).toUpperCase()+'  ':f.correct;assert.equal(fieldCorrect(f,value),true);session.answers[i][f.id]=value;assert.equal(fieldCorrect(f,f.type==='text'?'не тот препарат':[]),false);}if(t.block==='matching')for(const f of t.fields)assert.deepEqual(f.options,t.fields[0].options);}
 assert.equal(graphicSummary(session).correct,8);assert.equal(graphicSummary(session).correctFields,17);assert.equal(JSON.stringify(bank),original);
 for(const block of ['identify','matching']){assert.equal(createGraphicSession(bank,{block,count:25}).deck.length,25);assert.throws(()=>createGraphicSession(bank,{block,count:26}));}
 assert.throws(()=>createGraphicSession(bank,{block:'graphic'}));assert.equal(createGraphicSession(await load('pharm-13-graphic')).deck.length,10);
 for(const plan of [[],[{block:'unknown',count:1}],[{block:'identify',count:26}],[{block:'identify',count:1},{block:'identify',count:2}]])assert.throws(()=>validateGraphicTest({...bank,plan}));
});
test('new setup shows only two blocks and eight tasks; separate practice exposes all 25',()=>{
 globalThis.document=new Element('document');const body=new Element('body');document.body=body;document.append(body);document.createElement=tag=>new Element(tag);document.activeElement=new Element('button');
 const player=createGraphicTestPlayer(bank,'Фармакология');player.open();
 assert.equal(body.querySelector('.sg-setup-title').textContent,bank.title);assert.match(body.querySelector('.st-setup-intro').textContent,/8 заданий/);assert.equal(body.querySelectorAll('[data-plan-block]').length,2);assert.equal(body.querySelector('.sg-specific-section').hidden,true);assert.equal(body.querySelectorAll('[data-block-mode]').length,3);
 body.querySelector('.st-test-next').onclick();assert.equal(body.querySelectorAll('.sg-desktop-dots [data-goto]').length,8);player.dispose();
});
