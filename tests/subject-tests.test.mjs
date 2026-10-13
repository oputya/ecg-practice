import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {validateTest,escapeHTML} from '../dist/subject-test-data.js';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';
import {subjectsPage} from '../dist/subjects.js';
import {createSession,chooseAnswer,submitAnswer,evaluateAnswer,validateCount} from '../dist/subject-test-engine.js';
const question={id:'q1',type:'multiple',multiple:true,text:'Fixture',options:[{id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'}],correct:['a','b']};
const bank=()=>({schemaVersion:1,id:'fixture',subject:'pharmacology',title:'Fixture',questions:[structuredClone(question)]});
test('published catalog groups the real MICRO-1 bank and reserves colloquium 2',async()=>{
 assert.equal(subjectTestCatalog.length,1);const entry=subjectTestCatalog[0];assert.equal(entry.title,'МИКРО-1');assert.equal(entry.group,'colloquium-1');
 const html=subjectsPage('pathological-anatomy');assert.match(html,/Коллоквиум 1/);assert.match(html,/Коллоквиум 2/);assert.match(html,/Здесь скоро появится МИКРО-2/);assert.equal((html.match(/data-test-id=/g)??[]).length,1);assert.doesNotMatch(html,/Пробный|демонстрац|data-test-id="micro-2"/);
 const real=validateTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/micro-1.json',import.meta.url),'utf8')));assert.equal(real.questions.length,40);
 for(let i=0;i<40;i++){const q=real.questions[i];assert.equal(q.id,`q${String(i+1).padStart(3,'0')}`);assert.equal(q.type,'image');assert.equal(q.options.length,4);assert.equal(q.correct.length,1);assert.equal(q.image,`./assets/subject-tests/micro-1/Q${String(i+1).padStart(3,'0')}.jpg`);assert.doesNotMatch(JSON.stringify(q.options),/ВЕРНО/);await access(new URL('../dist/'+q.image,import.meta.url));}
});
test('real bank validation rejects broken keys, duplicates and image paths',()=>{
 assert.equal(validateTest(bank()).questions.length,1);
 for(const mutate of [b=>b.questions.push(b.questions[0]),b=>b.questions[0].correct=['missing'],b=>b.questions[0].multiple=false,b=>b.questions[0].options[0].image='javascript:alert(1)',b=>b.questions[0].type='image',b=>b.questions=[]]){const b=bank();mutate(b);assert.throws(()=>validateTest(b));}
 const b=bank();b.questions[0].type='pictures';b.questions[0].options.forEach(o=>Object.assign(o,{image:'./assets/subject-tests/fixture/p.png',alt:'Fixture'}));assert.doesNotThrow(()=>validateTest(b));assert.equal(escapeHTML('<img>"'), '&lt;img&gt;&quot;');
});
test('subset limits and exact multiple answers',()=>{
 const pool=Array.from({length:89},(_,i)=>({...question,id:'q'+i}));const s=createSession(pool,20,true);assert.equal(s.deck.length,20);assert.equal(new Set(s.deck.map(q=>q.id)).size,20);
 for(const count of [0,90,1.5,''])assert.equal(validateCount(count,89),false);
 assert.equal(evaluateAnswer(question,['a']).correct,false);assert.equal(evaluateAnswer(question,['b','a']).correct,true);assert.equal(evaluateAnswer(question,['a','b','c']).correct,false);
 chooseAnswer(s,'a');assert.equal(s.answers[0],null);submitAnswer(s);assert.equal(chooseAnswer(s,'b'),false);
 const deferred=createSession([question],1,false);chooseAnswer(deferred,'a');submitAnswer(deferred);assert.equal(chooseAnswer(deferred,'b'),true);assert.equal(deferred.answers[0],null);assert.equal(submitAnswer(deferred).correct,true);
});
