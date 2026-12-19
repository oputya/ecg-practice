import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {validateGraphicTest} from '../dist/graphic-test-engine.js';
import {validateTest,escapeHTML} from '../dist/subject-test-data.js';
import {subjectTestCatalog,subjectTestGroups} from '../dist/subject-test-catalog.js';
import {subjectsPage} from '../dist/subjects.js';
import {createSession,chooseAnswer,submitAnswer,evaluateAnswer,validateCount,retrySubjectMistakes} from '../dist/subject-test-engine.js';
import {createSubjectTestPlayer} from '../dist/subject-test-player.js';
import {Element} from './dom-harness.mjs';
const question={id:'q1',type:'multiple',multiple:true,text:'Fixture',options:[{id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'}],correct:['a','b']};
test('answer order is shuffled for new attempts and retries without changing correct IDs',()=>{
 const original=JSON.stringify(question);
 const session=createSession([question],1,true,()=>0);
 assert.deepEqual(session.deck[0].options.map(o=>o.id),['b','c','a']);
 chooseAnswer(session,'c');assert.equal(submitAnswer(session).correct,false);
 const retry=retrySubjectMistakes(session,()=>0);
 assert.deepEqual(retry.deck[0].options.map(o=>o.id),['c','a','b']);
 chooseAnswer(retry,'a');chooseAnswer(retry,'b');assert.equal(submitAnswer(retry).correct,true);
 assert.equal(JSON.stringify(question),original);
});
const bank=()=>({schemaVersion:1,id:'fixture',subject:'pharmacology',title:'Fixture',questions:[structuredClone(question)]});
test('published catalog separates pathology, lesson banks and the full adrenergic section',async()=>{
 const expected={'micro-1':40,'macro-1':32,'macro-2':28,'macro-3':54,'micro-3':37,'micro-2':41,'pharm-7-topic':73,'pharm-7-drugs':25,'pharm-8-topic':119,'pharm-8-drugs':50,'pharm-9-topic':75,'pharm-9-drugs':50,'pharm-adrenergic-topic':100,'pharm-10-drugs':30,'pharm-11-topic':77,'pharm-11-drugs':35,'pharm-12-topic':59,'pharm-13-topic':236,'pharm-13-graphic':38,'pharm-13-drug-choice':101,'pharm-14-topic':108,'pharm-14-practice':0,'pharm-15-topic':134,'pharm-15-practice':0,'pharm-16-topic':139,'pharm-16-practice':0,'pharm-17-topic':381,'pharm-17-graphic':37};
 assert.deepEqual(subjectTestCatalog.map(t=>t.id).sort(),Object.keys(expected).sort());
 const groups=new Set(subjectTestGroups.map(g=>g.id));assert.equal(groups.size,subjectTestGroups.length);
 for(const entry of subjectTestCatalog){
  assert.ok(groups.has(entry.group));const raw=JSON.parse(await readFile(new URL('../dist/'+entry.file,import.meta.url),'utf8'));const bank=entry.kind==='graphic'?validateGraphicTest(raw):validateTest(raw);if(entry.kind==='graphic'){assert.equal(bank.tasks.length,expected[entry.id]);continue;}
  assert.equal(bank.id,entry.id);assert.equal(bank.subject,entry.subject);assert.equal(bank.questions.length,expected[entry.id]);
  for(const q of bank.questions){assert.doesNotMatch(JSON.stringify(q.options),/ВЕРНО/);if(q.image)await access(new URL('../dist/'+q.image,import.meta.url));}
 }
 const html=subjectsPage('pathological-anatomy');assert.match(html,/Коллоквиум 1/);assert.match(html,/Коллоквиум 2/);assert.match(html,/МАКРО-2/);assert.match(html,/МИКРО-2/);assert.equal((html.match(/data-test-id=/g)??[]).length,28);assert.doesNotMatch(html,/Пробный|демонстрац|Здесь скоро появится МИКРО-2|МАКРО И МИКРО/);
 const real=validateTest(JSON.parse(await readFile(new URL('../dist/data/subject-tests/micro-1.json',import.meta.url),'utf8')));assert.equal(real.questions.length,40);
 for(let i=0;i<40;i++){const q=real.questions[i];assert.equal(q.id,`q${String(i+1).padStart(3,'0')}`);assert.equal(q.type,'image');assert.equal(q.options.length,4);assert.equal(q.correct.length,1);assert.equal(q.image,`./assets/subject-tests/micro-1/Q${String(i+1).padStart(3,'0')}.jpg`);assert.doesNotMatch(JSON.stringify(q.options),/ВЕРНО/);await access(new URL('../dist/'+q.image,import.meta.url));}
});

test('author drug banks cover the supplied medicines and enforce 3/1, 4/2, 5/2-or-3 answer rules',async()=>{
 const focus={7:['Изотретиноин','Колекальциферол','Кальцитриол','Тиамин','Пиридоксин','Никотиновая кислота','Аскорбиновая кислота'],8:['Калия йодид','Левотироксин натрия','Тиамазол','Инсулин растворимый','Глюкоза','Гликлазид','Метформин','Ситаглиптин','Эмпаглифлозин']};
 focus[9]=['Гидрокортизон','Бетаметазон','Преднизолон','Беклометазон','Дексаметазон','Мометазон','Дезогестрел','Нандролон'];
 for(const lesson of [7,8,9]){
  const bank=JSON.parse(await readFile(new URL(`../dist/data/subject-tests/pharm-${lesson}-drugs.json`,import.meta.url),'utf8'));
  assert.equal(new Set(bank.questions.map(q=>q.text)).size,bank.questions.length);const covered=new Set(),modes=new Set();
  for(const q of bank.questions){
   assert.ok(({3:[1],4:[2],5:[2,3]})[q.options.length]?.includes(q.correct.length),q.id);
   assert.equal(q.multiple,q.correct.length>1);assert.ok(q.explanation.length>35);assert.ok(q.drugs.length>0);
   for(const drug of q.drugs){assert.ok(focus[lesson].includes(drug));covered.add(drug);}modes.add(q.correct.length);
  }
  assert.deepEqual([...covered].sort(),focus[lesson].sort());assert.ok(modes.has(1)&&modes.has(2)&&modes.has(3));
 }
});

test('second colloquium separates every imported macro and micro specimen',async()=>{
 const macro=JSON.parse(await readFile(new URL('../dist/data/subject-tests/macro-2.json',import.meta.url),'utf8'));
 const micro=JSON.parse(await readFile(new URL('../dist/data/subject-tests/micro-2.json',import.meta.url),'utf8'));
 assert.equal(macro.questions.length,28);assert.equal(micro.questions.length,41);
 assert.ok(macro.questions.every(q=>q.source.kind==='macro'));assert.ok(micro.questions.every(q=>q.source.kind==='micro'));
 assert.ok([...macro.questions,...micro.questions].every(q=>q.type==='image'&&q.options.length===4&&q.correct.length===1));
 assert.ok(macro.questions.some(q=>q.source.pages?.join(',')==='14,15'));
 assert.equal(macro.questions.filter(q=>q.source.pages?.includes(43)).length,0);
});

test('pharmacology lesson sections keep teacher numbering and expose separate topic and medicine banks',()=>{
 const lessons=subjectTestGroups.filter(g=>g.subject==='pharmacology'&&g.id.startsWith('lesson-'));
 assert.deepEqual(lessons.map(g=>g.id),['lesson-7','lesson-8','lesson-9','lesson-10','lesson-11','lesson-12','lesson-13','lesson-14','lesson-15','lesson-16','lesson-17']);
 const html=subjectsPage('pharmacology');assert.match(html,/Занятие 7\. Витамины и остеопороз/);assert.match(html,/Занятие 8\. Гормоны 1/);
 assert.match(html,/Занятие 9\. Гормоны\. Часть 2/);
 assert.match(html,/Занятие 10\. Адренергия/);
 assert.equal((html.match(/class="subject-test-group subject-lesson"/g)??[]).length,11);
 for(const lesson of [7,8,9])assert.deepEqual(subjectTestCatalog.filter(t=>t.group==='lesson-'+lesson).map(t=>t.id),[`pharm-${lesson}-topic`,`pharm-${lesson}-drugs`]);
});

test('lesson 10 authored medicines retain the established format and prescription coverage',async()=>{
 const entry=subjectTestCatalog.find(t=>t.id==='pharm-10-drugs');assert.equal(entry.group,'lesson-10');assert.equal(entry.title,'ПРЕПАРАТЫ');
 assert.deepEqual(subjectTestCatalog.filter(t=>t.group==='lesson-10').map(t=>t.id),['pharm-adrenergic-topic','pharm-10-drugs']);
 const bank=validateTest(JSON.parse(await readFile(new URL('../dist/'+entry.file,import.meta.url),'utf8')));
 const prescription=['Эпинефрин','Фенилэфрин','Фенотерол','Салметерол + флутиказон','Тамсулозин','Метопролол','Небиволол'];
 assert.equal(bank.questions.length,30);assert.equal(new Set(bank.questions.map(q=>q.text)).size,30);
 const covered=new Set(),patterns=new Set();
 for(const q of bank.questions){
  assert.equal(q.origin,'authored');assert.ok(({3:[1],4:[2],5:[2,3]})[q.options.length]?.includes(q.correct.length),q.id);
  assert.equal(q.multiple,q.correct.length>1);assert.ok(q.explanation.length>100);assert.ok(q.drugs.length>0);
  for(const drug of q.drugs){assert.ok(bank.source.focusDrugs.includes(drug));covered.add(drug);}patterns.add(`${q.options.length}/${q.correct.length}`);
  const session=createSession([q],1,true);for(const id of q.correct)chooseAnswer(session,id);assert.equal(submitAnswer(session).correct,true);
 }
 assert.deepEqual([...patterns].sort(),['3/1','4/2','5/2','5/3']);
 assert.deepEqual([...covered].sort(),[...bank.source.focusDrugs].sort());assert.ok(covered.size>20);
 for(const drug of prescription)assert.ok(covered.has(drug));
 const topic=JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-adrenergic-topic.json',import.meta.url),'utf8'));
 const sourceTexts=new Set(topic.questions.map(q=>q.text));assert.ok(bank.questions.every(q=>!sourceTexts.has(q.text)));
});

test('adrenergic bank preserves all 100 source numbers and supports publisher multiple-answer keys',async()=>{
 const entry=subjectTestCatalog.find(t=>t.id==='pharm-adrenergic-topic');assert.equal(entry.group,'lesson-10');
 const bank=validateTest(JSON.parse(await readFile(new URL('../dist/'+entry.file,import.meta.url),'utf8')));
 assert.deepEqual(bank.questions.map(q=>q.source.number),Array.from({length:100},(_,i)=>i+1));
 assert.deepEqual(bank.source.questionPages,[52,73]);assert.deepEqual(bank.source.keyPages,[520,522]);assert.equal(bank.source.keyHeadingPage,519);
 assert.equal(bank.questions.filter(q=>q.multiple).length,91);assert.equal(bank.questions.filter(q=>!q.multiple).length,9);
 for(const q of bank.questions){assert.equal(q.source.section,'3.1');assert.equal(q.multiple,q.correct.length>1);assert.ok(q.source.page>=52&&q.source.page<=73);assert.ok(q.source.keyPage>=520&&q.source.keyPage<=522);}
 assert.deepEqual(bank.questions[0].correct,['o1','o3']);assert.deepEqual(bank.questions[99].correct,['o1','o3']);
 const s=createSession(bank.questions,100,true);assert.equal(new Set(s.deck.map(q=>q.id)).size,100);const q=s.deck[0];for(const id of q.correct)chooseAnswer(s,id);assert.equal(submitAnswer(s).correct,true);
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

test('question navigation lives beside the question and preserves checked answers across numbered jumps',()=>{
 const oldDocument=globalThis.document,oldMedia=globalThis.matchMedia,oldScroll=Element.prototype.scrollIntoView,oldWindow=globalThis.window,oldFrame=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame;
 try{
  globalThis.document=new Element('document');document.body=new Element('body');document.append(document.body);document.createElement=tag=>new Element(tag);
  globalThis.matchMedia=()=>({matches:true});Element.prototype.scrollIntoView=()=>{};
  globalThis.window={addEventListener(){},removeEventListener(){}};globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
  const data=bank();data.questions=Array.from({length:20},(_,i)=>({...structuredClone(question),id:'q'+i}));
  const player=createSubjectTestPlayer(data,'ФАРМАКОЛОГИЯ');player.open();
  const dialog=document.body.querySelector('.st-test-overlay'),nav=dialog.querySelector('.st-desktop-question-dots');
  assert.ok(dialog.querySelector('.st-test-layout').contains(nav));assert.equal(dialog.querySelector('.st-test-footer').querySelector('.st-desktop-question-dots'),null);
  assert.match(dialog.querySelector('.st-footer-summary').textContent,/20 из 20/);
  dialog.querySelector('.st-test-next').fire('click');
  assert.equal(nav.querySelectorAll('button').length,20);assert.equal(dialog.querySelector('.st-mobile-question-dots').querySelectorAll('button').length,20);
  const inputs=dialog.querySelector('.st-test-answers').querySelectorAll('input');
  for(const input of inputs.filter(i=>question.correct.includes(i.value))){input.checked=true;input.fire('change');}
  dialog.querySelector('.st-test-next').fire('click');assert.ok(nav.querySelectorAll('button')[0].classList.contains('st-passed'));
  nav.querySelectorAll('button')[7].fire('click');assert.equal(dialog.querySelector('#st-question-number-fixture').textContent,'Вопрос 8 из 20');
  assert.equal(nav.querySelectorAll('button')[7].getAttribute('aria-current'),'step');
  nav.querySelectorAll('button')[0].fire('click');
  assert.equal(dialog.querySelector('.st-test-answers').querySelectorAll('input').filter(i=>i.checked).length,2);
  assert.ok(nav.querySelectorAll('button')[0].classList.contains('st-passed'));player.dispose();
 }finally{globalThis.document=oldDocument;globalThis.matchMedia=oldMedia;Element.prototype.scrollIntoView=oldScroll;globalThis.window=oldWindow;globalThis.requestAnimationFrame=oldFrame;globalThis.cancelAnimationFrame=oldCancel;}
});

test('desktop question pages show 50 numbers and advance to the correct page at question 101',()=>{
 const oldDocument=globalThis.document,oldMedia=globalThis.matchMedia,oldScroll=Element.prototype.scrollIntoView,oldWindow=globalThis.window,oldFrame=globalThis.requestAnimationFrame,oldCancel=globalThis.cancelAnimationFrame;
 try{
  globalThis.document=new Element('document');document.body=new Element('body');document.append(document.body);document.createElement=tag=>new Element(tag);
  globalThis.matchMedia=()=>({matches:false});Element.prototype.scrollIntoView=()=>{};
  globalThis.window={addEventListener(){},removeEventListener(){}};globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
  const data=bank();data.questions=Array.from({length:119},(_,i)=>({...structuredClone(question),id:'q'+i}));
  const player=createSubjectTestPlayer(data,'ФАРМАКОЛОГИЯ');player.open();const dialog=document.body.querySelector('.st-test-overlay');
  const count=dialog.querySelector('#st-question-limit-fixture');count.value='119';count.fire('input');dialog.querySelector('.st-test-next').fire('click');
  const grid=dialog.querySelector('.st-desktop-question-dots'),pager=dialog.querySelector('.st-question-pages'),label=dialog.querySelector('.st-page-count');
  assert.equal(pager.hidden,false);assert.equal(grid.querySelectorAll('button').length,50);assert.equal(label.textContent,'1 / 3');
  assert.equal(dialog.querySelector('.st-mobile-question-dots').querySelectorAll('button').length,119);
  dialog.querySelector('.st-page-next').fire('click');assert.equal(grid.querySelectorAll('button')[0].textContent,'51');assert.equal(grid.querySelectorAll('button')[49].textContent,'100');
  assert.equal(dialog.querySelector('#st-question-number-fixture').textContent,'Вопрос 1 из 119');
  grid.querySelectorAll('button')[49].fire('click');assert.equal(dialog.querySelector('#st-question-number-fixture').textContent,'Вопрос 100 из 119');
  for(const input of dialog.querySelector('.st-test-answers').querySelectorAll('input').filter(i=>question.correct.includes(i.value))){input.checked=true;input.fire('change');}
  dialog.querySelector('.st-test-next').fire('click');dialog.querySelector('.st-test-next').fire('click');
  assert.equal(dialog.querySelector('#st-question-number-fixture').textContent,'Вопрос 101 из 119');assert.equal(label.textContent,'3 / 3');
  assert.equal(grid.querySelectorAll('button').length,19);assert.equal(grid.querySelectorAll('button')[0].textContent,'101');assert.equal(grid.querySelectorAll('button')[0].getAttribute('aria-current'),'step');
  dialog.querySelector('.st-page-prev').fire('click');assert.equal(grid.querySelectorAll('button')[49].textContent,'100');assert.ok(grid.querySelectorAll('button')[49].classList.contains('st-passed'));
  player.dispose();
 }finally{globalThis.document=oldDocument;globalThis.matchMedia=oldMedia;Element.prototype.scrollIntoView=oldScroll;globalThis.window=oldWindow;globalThis.requestAnimationFrame=oldFrame;globalThis.cancelAnimationFrame=oldCancel;}
});

test('lesson 11 imports the 77 first-part cholinergic questions and preserves source keys',async()=>{
 const entry=subjectTestCatalog.find(t=>t.id==='pharm-11-topic');assert.equal(entry.group,'lesson-11');
 const data=validateTest(JSON.parse(await readFile(new URL('../dist/'+entry.file,import.meta.url),'utf8')));
 assert.equal(data.questions.length,77);assert.deepEqual(data.questions.map(q=>q.source.number),Array.from({length:77},(_,i)=>i+1));
 assert.equal(data.questions.reduce((n,q)=>n+q.options.length,0),339);assert.equal(data.questions.filter(q=>q.multiple).length,65);
 assert.deepEqual(data.source.questionPages,[73,88]);assert.deepEqual(data.source.keyPages,[522,525]);
 assert.deepEqual(data.questions[0].correct,['o1','o4','o5']);assert.deepEqual(data.questions[76].correct,['o2']);
 assert.match(subjectsPage('pharmacology'),/Занятие 11\. Холинергия 1/);
 for(const q of data.questions){assert.equal(q.source.section,'3.2');assert.ok(q.source.page>=73&&q.source.page<=88);assert.ok(q.source.keyPage>=522&&q.source.keyPage<=525);}
 const session=createSession(data.questions,77,true);assert.equal(session.deck.length,77);
});

test('lesson 11 medicine bank adapts 35 distinct HTML questions into the established answer modes',async()=>{
 const entry=subjectTestCatalog.find(t=>t.id==='pharm-11-drugs');assert.equal(entry.group,'lesson-11');assert.equal(entry.title,'ПРЕПАРАТЫ');
 const b=validateTest(JSON.parse(await readFile(new URL('../dist/'+entry.file,import.meta.url),'utf8')));
 assert.equal(b.questions.length,35);assert.equal(b.source.sourceQuestionCount,69);
 assert.equal(new Set(b.questions.map(q=>q.source.number)).size,35);assert.equal(new Set(b.questions.map(q=>q.text)).size,35);
 const modes=new Set();for(const q of b.questions){
  assert.ok(({3:[1],4:[2],5:[2,3]})[q.options.length]?.includes(q.correct.length),q.id);
  assert.equal(q.multiple,q.correct.length>1);assert.ok(q.explanation.length>35);assert.ok(q.drugs.length);assert.equal(q.origin,'adapted');
  assert.ok(q.source.originalQuestion);assert.ok(q.source.originalAnswer);modes.add(q.correct.length);
  const session=createSession([q],1,true);for(const id of q.correct)chooseAnswer(session,id);assert.equal(submitAnswer(session).correct,true);
 }
 assert.deepEqual([...modes].sort(),[1,2,3]);
 assert.deepEqual(subjectTestCatalog.filter(t=>t.group==='lesson-11').map(t=>t.id),['pharm-11-topic','pharm-11-drugs']);
});

test('lesson 12 includes the remaining cholinergic questions and all afferent-innervation sections',async()=>{
 const entry=subjectTestCatalog.find(t=>t.id==='pharm-12-topic');assert.equal(entry.group,'lesson-12');
 const b=validateTest(JSON.parse(await readFile(new URL('../dist/'+entry.file,import.meta.url),'utf8')));
 assert.equal(b.questions.length,59);
 assert.deepEqual(b.questions.filter(q=>q.source.section==='3.2').map(q=>q.source.number),Array.from({length:17},(_,i)=>78+i));
 assert.deepEqual(b.questions.filter(q=>q.source.section==='2.2').map(q=>q.source.number),Array.from({length:17},(_,i)=>i+1));
 assert.deepEqual(b.questions[0].correct,['o2','o3','o5']);assert.deepEqual(b.questions[16].correct,['o1','o3','o4']);
 assert.deepEqual(b.questions[17].correct,['o1','o4','o5']);assert.deepEqual(b.questions[25].correct,['o1','o3','o4']);
 assert.deepEqual(b.questions.filter(q=>q.source.section==='2.1').map(q=>q.source.number),Array.from({length:25},(_,i)=>i+1));
 for(const q of b.questions)assert.equal(q.source.keyPage,q.source.section==='3.2'?525:q.source.section==='2.1'&&q.source.number<=16?518:519);
});

test('lesson 13 combines all three publisher banks unchanged, with unique IDs and no medicine-bank questions',async()=>{
 const entry=subjectTestCatalog.find(t=>t.id==='pharm-13-topic');assert.equal(entry.group,'lesson-13');assert.equal(entry.title,'ОБЩИЙ ТЕСТ');
 const b=validateTest(JSON.parse(await readFile(new URL('../dist/'+entry.file,import.meta.url),'utf8')));
 const originals=[];for(const id of ['pharm-adrenergic-topic','pharm-11-topic','pharm-12-topic']){
  const other=JSON.parse(await readFile(new URL('../dist/data/subject-tests/'+id+'.json',import.meta.url),'utf8'));originals.push(...other.questions);
 }
 assert.equal(b.questions.length,236);assert.equal(new Set(b.questions.map(q=>q.id)).size,236);assert.deepEqual(b.questions,originals);
 assert.deepEqual(b.source.banks.map(x=>x.count),[100,77,59]);
 const session=createSession(b.questions,236,true);assert.equal(session.deck.length,236);assert.equal(new Set(session.deck.map(q=>q.id)).size,236);
 const q=session.deck[0];for(const id of q.correct)chooseAnswer(session,id);assert.equal(submitAnswer(session).correct,true);
 const html=subjectsPage('pharmacology');assert.match(html,/Занятие 12\. Холинергия 2/);assert.match(html,/Занятие 13\. Итоговое по синаптотропным/);
});
