import {escapeHTML as esc} from './subject-test-data.js';
import {icon} from './icons.js';
import {validateGraphicTest,createGraphicSession,fieldAnswered,fieldCorrect,taskResult,graphicSummary} from './graphic-test-engine.js';

const lessons={10:'Адренергия',11:'Холинергия 1',12:'Холинергия 2'};
const letters=['А','Б','В','Г','Д','Е','Ж','З','И','К'];
export function createGraphicTestPlayer(rawTest,subjectTitle){
 const test=validateGraphicTest(rawTest),dialog=document.createElement('dialog');
 dialog.className='st-test-overlay sg-test';dialog.setAttribute('aria-label','Графические задачи по синаптотропным средствам');
 dialog.innerHTML=`<header class="st-test-top"><div class="st-test-brand"><div><strong>ЭКГ · Практика</strong><span>Другие предметы</span></div></div><button class="st-close-test" type="button" aria-label="Закрыть тест"><span>Закрыть</span>${icon('close')}</button></header><div class="st-test-scroll"><div class="st-test-layout"><aside class="st-question-nav"><h2>Вопросы</h2><div class="st-question-dots sg-desktop-dots" aria-label="Список вопросов"></div></aside><main class="st-test-main"><div class="st-test-context"><span>${esc(subjectTitle)}</span><span class="st-test-badge">${esc(test.title)}</span></div><section class="sg-area"></section></main></div></div><footer class="st-test-footer"><div class="st-footer-inner"><div class="st-footer-summary"></div><div class="st-question-dots st-mobile-question-dots" aria-label="Список вопросов"></div><div class="st-test-navigation"><button type="button" class="st-test-back">← Назад</button><button type="button" class="st-test-next">Начать тест ${icon('search')}</button></div></div></footer>`;
 document.body.append(dialog);
 const $=s=>dialog.querySelector(s),$$=s=>[...dialog.querySelectorAll(s)];
 let session=null,view='setup',lastFocus=null,disposed=false;
 const prefix='sg-'+test.id;
 let pref={count:Math.min(20,test.tasks.length),specific:false,chosen:test.tasks.map(t=>t.id),immediate:true};
 const labelFor=t=>`${lessons[t.lesson]} · № ${t.number}`;
 function close(){dialog.close();document.body.classList.remove('st-test-active');lastFocus?.focus();}
 $('.st-close-test').onclick=close;
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 function context(){dialog.classList.toggle('st-is-setup',view==='setup');dialog.classList.toggle('st-is-result',view==='result');}
 function setup(){
  view='setup';context();
  $('.sg-area').innerHTML=`<div class="st-test-setup"><h1>Настройка теста</h1><p class="st-setup-intro">Количество или конкретные графические задачи. Один вопрос теста — одно задание методички со всеми его ответами.</p><section class="st-setup-section"><div class="st-setup-section-head"><label for="${prefix}-count">Количество вопросов</label><span>В банке ${test.tasks.length}</span></div><div class="st-count-row"><input id="${prefix}-count" class="sg-count" type="number" min="1" max="${test.tasks.length}" step="1" value="${pref.count}" inputmode="numeric"><span>из ${test.tasks.length}</span></div><div class="st-count-presets">${[10,20,test.tasks.length].filter((n,i,a)=>n<=test.tasks.length&&a.indexOf(n)===i).map(n=>`<button type="button" data-count="${n}">${n===test.tasks.length?'Все '+n:n}</button>`).join('')}</div><p class="sg-count-hint">Случайная выборка из всех трёх тем.</p></section><section class="st-setup-section"><label class="st-feedback-toggle"><span><strong>Выбрать конкретные задачи</strong><small>Тема и номер графического задания в методичке.</small></span><input class="sg-specific" type="checkbox" ${pref.specific?'checked':''}></label><div class="sg-task-picker" ${pref.specific?'':'hidden'}>${Object.entries(lessons).map(([lesson,title])=>`<fieldset class="sg-pick-group"><legend>${esc(title)}</legend><div class="sg-pick-actions"><button type="button" data-select-lesson="${lesson}">Выбрать все</button><button type="button" data-clear-lesson="${lesson}">Снять выбор</button></div>${test.tasks.filter(t=>t.lesson===Number(lesson)).map(t=>`<label class="sg-pick-task"><input type="checkbox" data-task="${t.id}" ${pref.chosen.includes(t.id)?'checked':''}><span class="sg-task-no">${t.number}</span><span>${esc(t.title)}</span></label>`).join('')}</fieldset>`).join('')}<p class="sg-selection-count" aria-live="polite"></p></div></section><section class="st-setup-section"><label class="st-feedback-toggle"><span><strong>Показывать правильность сразу</strong><small class="sg-feedback-note"></small></span><input class="sg-immediate" type="checkbox" ${pref.immediate?'checked':''}></label></section><p class="st-settings-error sg-setup-error" role="status" hidden></p>${session&&!session.finished?'<button class="st-resume-test" type="button">Продолжить начатый тест</button>':''}</div>`;
  $('.sg-count').oninput=syncSetup;$('.sg-specific').onchange=syncSetup;$('.sg-immediate').onchange=syncSetup;
  $$('[data-task]').forEach(input=>input.onchange=syncSetup);
  $$('[data-count]').forEach(b=>b.onclick=()=>{$('.sg-count').value=b.dataset.count;syncSetup();});
  function selectLesson(lesson,checked){const ids=new Set(test.tasks.filter(t=>t.lesson===Number(lesson)).map(t=>t.id));$$('[data-task]').filter(el=>ids.has(el.dataset.task)).forEach(el=>el.checked=checked);syncSetup();}
  $$('[data-select-lesson]').forEach(b=>b.onclick=()=>selectLesson(b.dataset.selectLesson,true));
  $$('[data-clear-lesson]').forEach(b=>b.onclick=()=>selectLesson(b.dataset.clearLesson,false));
  if($('.st-resume-test'))$('.st-resume-test').onclick=()=>{view='quiz';render();};
  syncSetup();$('.st-test-scroll').scrollTop=0;
 }
 function syncSetup(){
  const specific=$('.sg-specific').checked,count=Number($('.sg-count').value),chosen=$$('[data-task]').filter(i=>i.checked).map(i=>i.dataset.task),immediate=$('.sg-immediate').checked;
  const valid=specific?chosen.length>0:Number.isInteger(count)&&count>=1&&count<=test.tasks.length;
  pref={count,specific,chosen,immediate};$('.sg-count').disabled=specific;$('.sg-count').setAttribute('aria-invalid',String(!specific&&!valid));$('.sg-task-picker').hidden=!specific;
  $$('[data-count]').forEach(b=>{b.disabled=specific;b.setAttribute('aria-pressed',String(!specific&&Number(b.dataset.count)===count));});
  $('.sg-count-hint').textContent=specific?'В тест войдут все отмеченные задачи; количество определяется выбором.':'Случайная выборка из всех трёх тем.';
  $('.sg-selection-count').textContent=`Выбрано: ${chosen.length} из ${test.tasks.length}`;
  $('.sg-feedback-note').textContent=immediate?'После нажатия «Проверить ответы».':'Правильность будет показана после завершения теста.';
  $('.sg-setup-error').hidden=valid;$('.sg-setup-error').textContent=specific?'Выберите хотя бы одну задачу.':`Введите целое число от 1 до ${test.tasks.length}.`;
  $('.st-footer-summary').textContent=valid?(specific?`Выбрано задач: ${chosen.length}`:`${count} из ${test.tasks.length} · случайная выборка`):'Проверьте настройки';
  $('.st-test-back').textContent='← К предметам';$('.st-test-back').disabled=false;
  $('.st-test-next').disabled=!valid;$('.st-test-next').innerHTML=`Начать тест ${icon('search')}`;
 }
 function start(){session=createGraphicSession(test,{count:pref.count,ids:pref.specific?pref.chosen:null,immediate:pref.immediate});view='quiz';render();}
 function dots(){
  const content=session.deck.map((task,i)=>{const r=taskResult(session,i),checked=session.finished||(session.immediate&&session.checked[i]),status=checked?(r.correct===r.total?'st-passed':'st-failed'):r.filled?'st-answered':'';return `<button type="button" class="${status}" data-goto="${i}" ${i===session.index?'aria-current="step"':''} aria-label="Вопрос ${i+1}: ${esc(labelFor(task))}${checked?(r.correct===r.total?', верно':', есть ошибки'):''}">${i+1}</button>`;}).join('');
  $('.sg-desktop-dots').innerHTML=content;$('.st-mobile-question-dots').innerHTML=content;
  $$('[data-goto]').forEach(b=>b.onclick=()=>{session.index=Number(b.dataset.goto);view='quiz';render();});
 }
 function expected(field){return field.type==='text'?field.answer:field.correct.map(i=>field.options[i]).join('; ');}
 function fieldMarkup(field,index,review=false){
  const value=session.answers[session.index][field.id],show=review||session.finished||(session.immediate&&session.checked[session.index]),good=fieldCorrect(field,value),disabled=session.finished?'disabled':'',inputId=`${prefix}-${session.index}-${field.id}`;
  const heading=`<span class="sg-field-no">${index+1}</span>${esc(field.label)}`;
  const control=field.type==='text'?`<label class="sg-field-label" for="${inputId}">${heading}</label><input type="text" id="${inputId}" class="sg-drug-input" data-field="${field.id}" value="${esc(value)}" placeholder="Введите название препарата" autocomplete="off" spellcheck="false" aria-describedby="${inputId}-note" aria-invalid="${show&&!good}" ${disabled}>`:`<fieldset><legend class="sg-field-label">${heading}</legend>${field.type==='multiple'?'<p class="sg-multiple-hint">Выберите все подходящие варианты</p>':''}${field.options.map((option,i)=>`<label class="st-answer-option"><input type="${field.type==='multiple'?'checkbox':'radio'}" name="${inputId}" data-field="${field.id}" data-option="${i}" ${value.includes(i)?'checked':''} ${disabled}><span class="st-answer-letter">${letters[i]??i+1}</span><span class="st-answer-label">${esc(option)}</span><span class="st-answer-check" aria-hidden="true">✓</span></label>`).join('')}</fieldset>`;
  return `<section class="sg-field ${show?(good?'sg-correct':'sg-incorrect'):''}" data-field-box="${field.id}">${control}<div id="${inputId}-note" class="sg-field-feedback" role="status" ${show?'':'hidden'}>${show?`<strong>${good?'Верно':'Неверно'}</strong>${!good?`<p>Правильный ответ: ${esc(expected(field))}</p>`:''}<p>${esc(field.explanation)}</p>`:''}</div></section>`;
 }
 function updateFeedback(){
  const task=session.deck[session.index],show=session.finished||(session.immediate&&session.checked[session.index]);
  for(const field of task.fields){
   const box=$$('[data-field-box]').find(el=>el.dataset.fieldBox===field.id),good=fieldCorrect(field,session.answers[session.index][field.id]),note=box.querySelector('.sg-field-feedback');
   box.classList.toggle('sg-correct',show&&good);box.classList.toggle('sg-incorrect',show&&!good);note.hidden=!show;
   note.innerHTML=show?`<strong>${good?'Верно':'Неверно'}</strong>${!good?`<p>Правильный ответ: ${esc(expected(field))}</p>`:''}<p>${esc(field.explanation)}</p>`:'';
   const input=box.querySelector('.sg-drug-input');if(input)input.setAttribute('aria-invalid',String(show&&!good));
  }
 }
 function update(){
  const task=session.deck[session.index],r=taskResult(session,session.index),summary=graphicSummary(session);
  $('.sg-filled').textContent=`Заполнено ${r.filled} / ${r.total}`;
  $('.sg-session-progress').textContent=`${session.immediate?'Проверено '+session.checked.filter(Boolean).length:'Отвечено '+summary.answered} / ${session.deck.length}`;
  if($('.sg-check'))$('.sg-check').disabled=r.filled!==r.total;
  $('.st-test-back').textContent=session.index===0?'← Настройки':'← Назад';$('.st-test-back').disabled=false;
  $('.st-test-next').disabled=false;$('.st-test-next').innerHTML=session.finished?'К результатам →':session.index===session.deck.length-1?'Завершить тест →':'Далее →';dots();
 }
 function render(){
  context();const task=session.deck[session.index];
  $('.sg-area').innerHTML=`<div class="st-test-progress"><span>Вопрос ${session.index+1} из ${session.deck.length}</span><span class="sg-session-progress"></span></div><div class="st-question-type">${esc(labelFor(task))}</div><h1>${esc(task.title)}</h1><div class="sg-workspace"><section class="sg-source"><div class="sg-source-head"><span>Оригинал · страница PDF ${task.sourcePage}</span><button type="button" class="sg-enlarge">Крупнее ${icon('search')}</button></div><div class="sg-paper"><img src="${esc(task.image)}" alt="${esc(task.imageAlt)}"></div></section><section class="sg-answer-panel"><div class="sg-answer-heading"><h2>Ваши ответы</h2><span class="sg-filled"></span></div><p class="sg-prompt">${esc(task.prompt)}</p><div class="sg-fields">${task.fields.map((f,i)=>fieldMarkup(f,i)).join('')}</div>${session.immediate&&!session.finished?'<button type="button" class="sg-check">Проверить ответы →</button>':''}</section></div>`;
  $$('[data-field]').forEach(input=>{
   const change=()=>{if(session.finished)return;const field=task.fields.find(f=>f.id===input.dataset.field);if(field.type==='text')session.answers[session.index][field.id]=input.value;else{const i=Number(input.dataset.option),old=session.answers[session.index][field.id];session.answers[session.index][field.id]=field.type==='single'?[i]:input.checked?[...new Set([...old,i])]:old.filter(v=>v!==i);}session.checked[session.index]=false;updateFeedback();update();};
   if(input.type==='text')input.oninput=change;else input.onchange=change;
  });
  if($('.sg-check'))$('.sg-check').onclick=()=>{const r=taskResult(session,session.index);if(r.filled!==r.total)return;session.checked[session.index]=true;updateFeedback();update();};
  $('.sg-enlarge').onclick=()=>{dialog.classList.toggle('sg-expanded');$('.sg-enlarge').setAttribute('aria-pressed',String(dialog.classList.contains('sg-expanded')));};
  update();$('.st-test-scroll').scrollTop=0;
 }
 function result(){
  view='result';session.finished=true;context();const summary=graphicSummary(session);
  $('.sg-area').innerHTML=`<div class="st-test-result"><h1>Тест завершён</h1><div class="st-result-score">${summary.correct} / ${summary.total}</div><p>Полностью верных задач: ${summary.correct}. Без полного ответа: ${summary.total-summary.answered}.</p><p>Верных отдельных ответов: ${summary.correctFields} из ${summary.fields}.</p><div class="st-result-actions"><button type="button" class="sg-new">Настроить новый тест</button></div><div class="sg-result-list">${session.deck.map((task,i)=>{const r=taskResult(session,i);return `<button type="button" data-review="${i}" class="${r.correct===r.total?'sg-correct':'sg-incorrect'}"><span>${i+1}. ${esc(labelFor(task))} — ${esc(task.title)}</span><strong>${r.correct} / ${r.total} →</strong></button>`;}).join('')}</div></div>`;
  $('.sg-new').onclick=setup;$$('[data-review]').forEach(b=>b.onclick=()=>{session.index=Number(b.dataset.review);view='quiz';render();});
  $('.st-test-back').textContent='← Настройки';$('.st-test-next').textContent='К предметам';$('.st-test-next').disabled=false;
  $('.st-mobile-question-dots').innerHTML='';$('.st-test-scroll').scrollTop=0;
 }
 $('.st-test-back').onclick=()=>{if(view==='setup'){close();return;}if(view==='result'||session.index===0){setup();return;}session.index--;render();};
 $('.st-test-next').onclick=()=>{
  if(view==='setup'){if(!$('.st-test-next').disabled)start();return;}
  if(view==='result'){close();return;}if(session.finished){result();return;}
  if(session.index<session.deck.length-1){session.index++;render();}else result();
 };
 return {open(){if(disposed)return;lastFocus=document.activeElement;document.body.classList.add('st-test-active');setup();if(!dialog.open)dialog.showModal();},dispose(){disposed=true;dialog.remove();document.body.classList.remove('st-test-active');}};
}
