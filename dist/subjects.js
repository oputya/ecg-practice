import {icon} from './icons.js';
import {subjectTestCatalog,subjectTestGroups,pharmacologyTopics} from './subject-test-catalog.js';
import {escapeHTML,validateTest} from './subject-test-data.js';
import {createSubjectTestPlayer} from './subject-test-player.js';
import {validateGraphicTest} from './graphic-test-engine.js';
import {createGraphicTestPlayer} from './graphic-test-player.js';
import {mountHistology} from './histology.js';
const names={14:'Антисептики, противогрибковые и противопаразитарные средства',15:'Антибиотики · Часть 1',16:'Антибиотики · Часть 2',8:'Гормоны · Часть 1',9:'Гормоны · Часть 2',11:'Холинергия · Часть 1',12:'Холинергия · Часть 2'};
const labels={'ТЕСТ ПО ТЕМЕ':'Тест по теме','ПРЕПАРАТЫ':'Препараты','УГАДАЙКИ + СОПОСТАВЛЕНИЯ':'Угадайки и пары','ОБЩИЙ ТЕСТ':'Общий тест','ГРАФИЧЕСКИЕ ЗАДАЧИ':'Графические задачи','ВЫБОР ПРЕПАРАТА':'Выбор препарата'};
function testButton(test,label,context){
 const mark=test.kind==='graphic'?'question':test.title==='ПРЕПАРАТЫ'?'pill':'test-check';
 return `<button type="button" data-test-id="${test.id}" title="${escapeHTML(test.description||test.title)}" aria-label="${escapeHTML(label+' · '+context)}">${icon(mark)}<span>${escapeHTML(label)}</span></button>`;
}
function lessonRow(lesson,final){
 const tests=subjectTestCatalog.filter(t=>t.group===lesson.id);
 const buttons=tests.map(t=>testButton(t,labels[t.title]||t.title,'Занятие '+lesson.number)).join('');
 return `<section class="subject-test-group subject-lesson"><div class="lesson-line${final?' exam':''}">
  <div class="lesson-name"><span>${lesson.number}</span><h3 id="group-${lesson.id}" title="${escapeHTML(lesson.title)}">${escapeHTML(names[lesson.number]||lesson.name)}</h3></div>
  <div class="choices">${buttons}</div>
 </div></section>`;
}
function specimenIcon(micro){
 const shape=micro
  ? '<path d="M4 21h16M8 21v-3m-4-3h10m-3 3h2a6 6 0 0 0 2-11M9 3l4 2-4 8-4-2zM11 4l1-2m-5 10-1 2"/><circle cx="14" cy="8" r="1.5"/>'
  : '<rect x="5" y="3" width="14" height="4" rx="1"/><path d="M6 7v12q0 2 2 2h8q2 0 2-2V7M6 11h12"/><path d="M10 15q1-3 4-1t-1 4q-4 0-3-3Z"/>';
 return `<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shape}</svg>`;
}
function pathologyRows(group){
 const final=group.id==='path-final';
 const tests=subjectTestCatalog.filter(t=>t.group===group.id);
 tests.sort((a,b)=>Number(a.id.startsWith('macro-'))-Number(b.id.startsWith('macro-')));
 return tests.map(t=>{
  const title=final?'40-балльник':t.id.startsWith('micro-')?'Микропрепараты':'Макропрепараты';
  const detail=final?'V семестр · '+t.description:t.description.replace(title+' · ','');
  return `<section class="lesson-line${final?' exam':''}">
   <div class="lesson-name"><span>${final?icon('clipboard'):specimenIcon(t.id.startsWith('micro-'))}</span><div><h3 title="${escapeHTML(t.title)}">${title}</h3><small>${escapeHTML(detail)}</small></div></div>
   <div class="choices">${testButton(t,final?'Открыть тест':t.title,group.title)}</div>
  </section>`;
 }).join('');
}
function pharmacologyPanels(groups){
 const lessons=new Map(groups.map(g=>[g.number,g]));
 const topics=pharmacologyTopics.map(topic=>{
  const numbers=topic.final?[...topic.lessons,topic.final]:topic.lessons;
  const body=numbers.map(n=>{
   const lesson=lessons.get(n);
   lessons.delete(n);
   return lessonRow(lesson,n===topic.final);
  }).join('');
  return {id:topic.id,label:topic.title,last:numbers.at(-1),body};
 });
 for(const lesson of lessons.values())topics.push({id:lesson.id,label:lesson.name,last:lesson.number,body:lessonRow(lesson,false)});
 return topics.sort((a,b)=>b.last-a.last);
}
function testList(subject){
 if(subject==='histology')return '<div data-histology-panel></div>';
 const groups=subjectTestGroups.filter(group=>group.subject===subject);
 const topics=subject==='pharmacology'?pharmacologyPanels(groups):
  groups.map(group=>({id:group.id,label:group.label||group.title,body:pathologyRows(group)}));
 return `<div class="topic-picker" role="group" aria-label="Темы тестов">${topics.map((topic,i)=>
  `<button type="button" id="topic-${topic.id}" aria-pressed="${i===0}" aria-controls="panel-${topic.id}">${escapeHTML(topic.label)}</button>`).join('')}</div>
  ${topics.map((topic,i)=>`<section class="topic-panel" aria-labelledby="topic-${topic.id}" id="panel-${topic.id}" ${i?'hidden':''}>${topic.body}</section>`).join('')}`;
}
export const subjects=[['pharmacology','ФАРМАКОЛОГИЯ'],['pathological-anatomy','ПАТОЛОГИЧЕСКАЯ АНАТОМИЯ'],['histology','ГИСТОЛОГИЯ']];
export function subjectsPage(selected=''){
 return `<section class="subjects-page"><div class="page-heading"><h1>ДРУГИЕ ПРЕДМЕТЫ</h1><p class="subjects-note">Учитывая недавнюю ситуацию с рунетом (удары по датацентрам яндекса), принял решение публиковать тесты здесь. #1408лучшая группа на потоке.</p></div><div class="subject-cards">${subjects.map(([id,title])=>`<article class="subject-card quick ${selected===id?'is-open':''}" data-subject-card="${id}"><button type="button" class="subject-banner" id="subject-${id}" aria-expanded="${selected===id}" aria-controls="subject-content-${id}"><span class="subject-title">${title}</span><span class="subject-art subject-art-${id}" aria-hidden="true"><img src="./assets/subject-${id}.webp" alt="" loading="eager" decoding="async"/></span><span class="subject-indicator" aria-hidden="true">${icon('plus')}</span></button><section id="subject-content-${id}" class="subject-content" data-subject="${id}" aria-labelledby="subject-${id}" ${selected===id?'':'hidden'}>${testList(id)}</section></article>`).join('')}</div></section>`;
}
export function mountSubjects(host){
 const cards=[...host.querySelectorAll('.subject-card')],animations=new Map(),players=new Map(),abort=new AbortController();let disposed=false;
 const histologyCard=host.querySelector('[data-subject-card="histology"]');
 const histology=histologyCard&&mountHistology(histologyCard.querySelector('[data-histology-panel]'));
 if(histologyCard?.classList.contains('is-open'))histology.open();
 cards.forEach(card=>{
  if(card===histologyCard)return;
  const buttons=card.querySelectorAll('.topic-picker button');
  buttons.forEach(button=>button.onclick=()=>{
   if(button.getAttribute('aria-pressed')==='true')return;
   animations.get(card)?.cancel();
   animations.delete(card);
   buttons.forEach(item=>{
    item.setAttribute('aria-pressed',String(item===button));
    card.querySelector('#'+item.getAttribute('aria-controls')).hidden=item!==button;
   });
  });
 });
 host.querySelectorAll('[data-test-id]').forEach(button=>button.onclick=async()=>{
  const entry=subjectTestCatalog.find(test=>test.id===button.dataset.testId);if(!entry)return;
  button.disabled=true;let status=button.parentElement.querySelector('.subject-test-status');
  if(!status){status=document.createElement('p');status.className='subject-test-status';status.setAttribute('role','status');button.parentElement.append(status);}status.textContent='Загрузка теста…';
  try{
   if(!players.has(entry.id)){
    const response=await fetch(entry.file,{signal:abort.signal,cache:'no-cache'});if(!response.ok)throw new Error('Файл недоступен');
    const raw=await response.json(),graphic=entry.kind==='graphic';
    const test=graphic?validateGraphicTest(raw):validateTest(raw);if(test.id!==entry.id||test.subject!==entry.subject)throw new Error('Тест не соответствует каталогу');
    if(disposed)return;
    const subjectTitle=subjects.find(([id])=>id===entry.subject)[1];
    players.set(entry.id,graphic
      ? createGraphicTestPlayer(test,subjectTitle,{configurableAttempt:entry.configurableAttempt})
      : createSubjectTestPlayer(test,subjectTitle));
   }
   if(disposed)return;status.textContent='';players.get(entry.id).open();
  }catch(error){if(!disposed&&error.name!=='AbortError')status.textContent='Не удалось загрузить тест. Попробуйте позже.';}
  finally{button.disabled=false;}
 });
 function setOpen(card,open){
  const body=card.querySelector('.subject-content'),button=card.querySelector('.subject-banner');
  const before=card.getBoundingClientRect().height;animations.get(card)?.cancel();animations.delete(card);
  card.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open));body.hidden=!open;body.inert=!open;
  if(open&&card===histologyCard)histology.open();
  if(typeof card.animate!=='function'||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const after=card.getBoundingClientRect().height;
  if(!open)body.hidden=false;
  const animation=card.animate([{height:before+'px'},{height:after+'px'}],{duration:750,easing:'cubic-bezier(.22,1,.36,1)'});
  animations.set(card,animation);
  animation.finished.then(()=>{if(animations.get(card)!==animation)return;body.hidden=!open;animations.delete(card);},()=>{});
 }
 cards.forEach(card=>card.querySelector('.subject-banner').onclick=()=>{
  const opening=card.querySelector('.subject-banner').getAttribute('aria-expanded')!=='true';
  cards.forEach(other=>{const open=other===card&&opening;if(other.querySelector('.subject-banner').getAttribute('aria-expanded')!==String(open))setOpen(other,open);});
  window.history?.replaceState(null,'','#/subjects'+(opening?'?subject='+card.dataset.subjectCard:''));
 });
 return ()=>{disposed=true;abort.abort();histology?.dispose();host.querySelectorAll('.topic-picker button').forEach(button=>button.onclick=null);players.forEach(player=>player.dispose());host.querySelectorAll('[data-test-id]').forEach(button=>button.onclick=null);animations.forEach(animation=>animation.cancel());animations.clear();cards.forEach(card=>card.querySelector('.subject-banner').onclick=null);};
}
