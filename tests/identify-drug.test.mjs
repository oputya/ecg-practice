import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Element} from './dom-harness.mjs';
import {validateTest} from '../dist/subject-test-data.js';
import {createSession,chooseAnswer,submitAnswer,evaluateAnswer,sessionSummary} from '../dist/subject-test-engine.js';
import {createSubjectTestPlayer} from '../dist/subject-test-player.js';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';
const real=validateTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-13-graphic.json',import.meta.url),'utf8')).identifyBank);
const q={id:'text1',type:'text',multiple:false,text:'Описание вещества',options:[],correct:['Неостигмина метилсульфат'],answers:['Неостигмина метилсульфат','неостигмин','прозерин'],explanation:'Четвертичный ингибитор АХЭ.'};
test('118 drug descriptions restore all sixty original IDs and retain all fifty document items',()=>{
 assert.ok(!subjectTestCatalog.some(x=>x.id===real.id));assert.equal(real.questions.length,118);
 for(const lesson of [10,11,12])assert.ok(real.questions.some(x=>x.source.lesson===lesson));
 assert.equal(real.questions.filter(x=>/^identify-\d+$/.test(x.id)).length,60);
 assert.deepEqual(real.questions.filter(x=>/^identify-doc-/.test(x.id)).map(x=>x.source.questionNumber),Array.from({length:50},(_,i)=>i+1));
 for(const x of real.questions){assert.equal(x.type,'text');assert.equal(x.options.length,0);assert.ok(x.answers.length);assert.doesNotMatch(x.text,/Занятие \d|Холинергия|Адренергия|сгенерир|ИИ/);assert.equal(evaluateAnswer(x,[x.correct[0]]).correct,true);assert.ok(x.source.file);}
 const muscle=real.questions.filter(x=>/30–40 минут/.test(x.text));assert.ok(muscle.some(x=>x.correct[0]==='Рокурония бромид'));assert.ok(muscle.some(x=>x.correct[0]==='Цисатракурия безилат'));
 assert.match(real.questions.find(x=>x.correct[0]==='Сальбутамол').text,/максимум.*40–60 минут/);
});
test('text checking accepts explicit synonyms and formatting but rejects prefixes, extra drug names and blanks',()=>{
 for(const value of ['  ПРОЗЕРИН  ','неостигмин','неостигмина   метилсульфат'])assert.equal(evaluateAnswer(q,[value]).correct,true);
 for(const value of ['','   ','про','прозерин и атропин','атропин'])assert.equal(evaluateAnswer(q,[value]).correct,false);
 const x={...q,correct:['Левоментол'],answers:['Левоментол','L-ментол']};assert.equal(evaluateAnswer(x,['l–ментол']).correct,true);
 const s=createSession([q],1,true);chooseAnswer(s,'прозерин');assert.equal(submitAnswer(s).correct,true);assert.equal(chooseAnswer(s,'атропин'),false);
 const d=createSession([q],1,false);chooseAnswer(d,'атропин');submitAnswer(d);chooseAnswer(d,'прозерин');assert.equal(d.answers[0],null);submitAnswer(d);assert.equal(sessionSummary(d).correct,1);
});
test('text validator rejects missing aliases, duplicate IDs and inconsistent canonical answers',()=>{
 const wrap=question=>({schemaVersion:1,id:'textbank',subject:'pharmacology',title:'Тест',questions:[question]});
 assert.throws(()=>validateTest(wrap({...q,answers:[]})));
 assert.throws(()=>validateTest(wrap({...q,answers:['атропин']})));
 assert.throws(()=>validateTest({...wrap(q),questions:[q,q]}));
 assert.throws(()=>validateTest(wrap({...q,options:[{id:'a',label:'подсказка'}]})));
});
function withPlayer(immediate,fn){
 const globals=['document','window','matchMedia','requestAnimationFrame','cancelAnimationFrame'];const old=Object.fromEntries(globals.map(k=>[k,globalThis[k]]));const scroll=Element.prototype.scrollIntoView;
 try{
  globalThis.document=new Element('document');document.body=new Element('body');document.append(document.body);document.createElement=tag=>new Element(tag);
  globalThis.window={addEventListener(){},removeEventListener(){}};globalThis.matchMedia=()=>({matches:true});globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};Element.prototype.scrollIntoView=()=>{};
  const player=createSubjectTestPlayer({schemaVersion:1,id:'textbank',subject:'pharmacology',title:'Определи препарат',questions:[q,{...q,id:'text2'}]},'ФАРМАКОЛОГИЯ');player.open();
  const dialog=document.body.querySelector('.st-test-overlay'),find=s=>dialog.querySelector(s);
  const mode=find('#st-feedback-mode-textbank');mode.checked=immediate;mode.fire('change');find('.st-test-next').fire('click');fn(find);player.dispose();
 }finally{for(const key of globals)globalThis[key]=old[key];Element.prototype.scrollIntoView=scroll;}
}
test('typed drafts survive navigation, immediate feedback locks input, and the result displays entered text',()=>withPlayer(true,find=>{
 let input=find('.st-drug-input');assert.equal(input.getAttribute('autocomplete'),'off');assert.equal(find('.st-test-answers'),null);assert.equal(find('.st-answer-feedback'),null);
 input.value='прозерин';input.fire('input');const nav=find('.st-desktop-question-dots');nav.querySelectorAll('button')[1].fire('click');nav.querySelectorAll('button')[0].fire('click');assert.equal(find('.st-drug-input').value,'прозерин');
 find('.st-test-next').fire('click');assert.match(find('.st-answer-feedback').textContent,/Верно.*Правильный ответ: Неостигмина метилсульфат/);assert.notEqual(find('.st-drug-input').getAttribute('disabled'),null);
 find('.st-test-next').fire('click');input=find('.st-drug-input');input.value='атропин';input.fire('input');find('.st-test-next').fire('click');find('.st-test-next').fire('click');assert.match(find('.st-test-result').textContent,/1 \/ 2/);assert.match(find('.st-test-review').textContent,/Ваш ответ: прозерин/);assert.match(find('.st-test-review').textContent,/Ваш ответ: атропин/);
}));
test('deferred feedback hides keys, preserves escaped text and evaluates only on completion',()=>withPlayer(false,find=>{
 let input=find('.st-drug-input');input.value='<img src=x onerror=alert(1)>';input.fire('input');assert.equal(find('.st-answer-feedback'),null);find('.st-test-next').fire('click');assert.equal(find('.st-answer-feedback'),null);
 input=find('.st-drug-input');input.value='прозерин';input.fire('input');find('.st-test-next').fire('click');assert.match(find('.st-test-result').textContent,/1 \/ 2/);assert.equal(find('.st-test-review').querySelector('img'),null);assert.match(find('.st-test-review').textContent,/<img src=x/);
}));
