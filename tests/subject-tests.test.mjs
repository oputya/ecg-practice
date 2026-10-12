import test from 'node:test';
import assert from 'node:assert/strict';
import {validateTest,escapeHTML} from '../dist/subject-test-data.js';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';
import {subjectsPage} from '../dist/subjects.js';
import {createSession,chooseAnswer,submitAnswer,evaluateAnswer,validateCount} from '../dist/subject-test-engine.js';
const question={id:'q1',type:'multiple',multiple:true,text:'Fixture',options:[{id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'}],correct:['a','b']};
const bank=()=>({schemaVersion:1,id:'fixture',subject:'pharmacology',title:'Fixture',questions:[structuredClone(question)]});
test('published catalog has no trial tests',()=>{assert.deepEqual(subjectTestCatalog,[]);assert.match(subjectsPage(),/Тесты пока не загружены/);assert.doesNotMatch(subjectsPage(),/Пробный|демонстрац|data-test-id/);});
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
