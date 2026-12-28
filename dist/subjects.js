import {icon} from './icons.js';
import {subjectTestCatalog,subjectTestGroups} from './subject-test-catalog.js';
import {escapeHTML,validateTest} from './subject-test-data.js';
import {createSubjectTestPlayer} from './subject-test-player.js';
import {validateGraphicTest} from './graphic-test-engine.js';
import {createGraphicTestPlayer} from './graphic-test-player.js';
import {mountHistology} from './histology.js';
function testList(subject){
 if(subject==='histology')return '<div data-histology-panel></div>';
 const tests=subjectTestCatalog.filter(test=>test.subject===subject);
 const groups=subjectTestGroups.filter(group=>group.subject===subject);
 const testButton=test=>`<button type="button" class="subject-test-start" data-test-id="${escapeHTML(test.id)}" aria-label="Открыть тест ${escapeHTML(test.title)}"><span class="subject-test-mark">${icon('test-check')}</span><span class="subject-test-copy"><strong>${escapeHTML(test.title)}</strong>${test.description?`<small>${escapeHTML(test.description)}</small>`:''}</span><span class="subject-test-action" aria-hidden="true">${icon('search')}</span></button>`;
 const renderGroup=group=>{
  const entries=tests.filter(test=>test.group===group.id),body=entries.map(testButton).join('')||`<p class="subject-group-empty">${escapeHTML(group.emptyText??'Тесты пока не загружены.')}<span>Скоро</span></p>`;
  if(group.collapsible)return `<details class="subject-test-group subject-lesson" ${entries.length?'open':''}><summary><h3 id="group-${escapeHTML(group.id)}">${escapeHTML(group.title)}</h3><span class="subject-lesson-count">${entries.length?(entries.length===1?'1 тест':entries.length+' теста'):'Скоро'}</span><span class="subject-lesson-chevron" aria-hidden="true">${icon('chevron')}</span></summary><div class="subject-lesson-tests">${body}</div></details>`;
  return `<section class="subject-test-group" aria-labelledby="group-${escapeHTML(group.id)}"><h3 id="group-${escapeHTML(group.id)}">${escapeHTML(group.title)}</h3>${body}</section>`;
 };
 if(groups.length){
  if(subject!=='pharmacology')return groups.map(renderGroup).join('');
  const recent=groups.slice(-3),previous=groups.slice(0,-3);
  return recent.map(renderGroup).join('')+(previous.length?`<button type="button" class="subject-previous-toggle" data-previous-lessons aria-expanded="false" aria-controls="pharmacology-previous"><span>Показать предыдущие занятия</span>${icon('chevron')}</button><div id="pharmacology-previous" class="subject-previous-lessons" hidden>${previous.map(renderGroup).join('')}</div>`:'');
 }
 return tests.length?tests.map(testButton).join(''):'<p>Тесты пока не загружены.</p>';
}
export const subjects=[['pharmacology','ФАРМАКОЛОГИЯ'],['pathological-anatomy','ПАТОЛОГИЧЕСКАЯ АНАТОМИЯ'],['histology','ГИСТОЛОГИЯ']];
export function subjectsPage(selected=''){
 return `<section class="subjects-page"><div class="page-heading"><h1>ДРУГИЕ ПРЕДМЕТЫ</h1><p class="subjects-note">Учитывая недавнюю ситуацию с рунетом (удары по датацентрам яндекса), принял решение публиковать тесты здесь. #1408лучшая группа на потоке.</p></div><div class="subject-cards">${subjects.map(([id,title])=>`<article class="subject-card ${selected===id?'is-open':''}" data-subject-card="${id}"><button type="button" class="subject-banner" id="subject-${id}" aria-expanded="${selected===id}" aria-controls="subject-content-${id}"><span class="subject-title">${title}</span><span class="subject-art subject-art-${id}" aria-hidden="true"><img src="./assets/subject-${id}.webp" alt="" loading="eager" decoding="async"></span><span class="subject-indicator" aria-hidden="true">${icon('plus')}</span></button><section id="subject-content-${id}" class="subject-content" data-subject="${id}" aria-labelledby="subject-${id}" ${selected===id?'':'hidden'}><h2>Тесты</h2>${testList(id)}</section></article>`).join('')}</div></section>`;
}
export function mountSubjects(host){
 const cards=[...host.querySelectorAll('.subject-card')],animations=new Map(),players=new Map(),abort=new AbortController();let disposed=false;
 const histologyCard=host.querySelector('[data-subject-card="histology"]');
 const histology=histologyCard&&mountHistology(histologyCard.querySelector('[data-histology-panel]'));
 if(histologyCard?.classList.contains('is-open'))histology.open();
 host.querySelectorAll('[data-previous-lessons]').forEach(button=>button.onclick=()=>{
  const body=host.querySelector('#'+button.getAttribute('aria-controls'));
  const open=button.getAttribute('aria-expanded')!=='true',before=body.getBoundingClientRect().height;
  animations.get(body)?.cancel();animations.delete(body);
  button.setAttribute('aria-expanded',String(open));
  button.querySelector('span').textContent=open?'Скрыть предыдущие занятия':'Показать предыдущие занятия';
  body.hidden=false;
  const after=open?body.scrollHeight:0;
  if(typeof body.animate!=='function'||matchMedia('(prefers-reduced-motion:reduce)').matches){body.hidden=!open;return;}
  const animation=body.animate([{height:before+'px'},{height:after+'px'}],{duration:340,easing:'cubic-bezier(.22,1,.36,1)'});
  animations.set(body,animation);
  animation.finished.then(()=>{if(animations.get(body)!==animation)return;body.hidden=!open;animations.delete(body);},()=>{});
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
  card.classList.toggle('is-open',open);button.setAttribute('aria-expanded',String(open));body.hidden=!open;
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
 return ()=>{disposed=true;abort.abort();histology?.dispose();host.querySelectorAll('[data-previous-lessons]').forEach(button=>button.onclick=null);players.forEach(player=>player.dispose());host.querySelectorAll('[data-test-id]').forEach(button=>button.onclick=null);animations.forEach(animation=>animation.cancel());animations.clear();cards.forEach(card=>card.querySelector('.subject-banner').onclick=null);};
}
