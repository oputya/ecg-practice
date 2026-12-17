import {escapeHTML as esc} from './subject-test-data.js';
import {icon} from './icons.js';
import {enhanceControls} from './controls.js';
import {graphicPlan,validateGraphicTest,createGraphicSession,fieldAnswered,fieldCorrect,taskResult,graphicSummary,retryGraphicMistakes} from './graphic-test-engine.js';

const lessons={10:'Адренергия',11:'Холинергия 1',12:'Холинергия 2',14:'Антисептики и противопаразитарные',15:'Антибиотики 1 часть',16:'Антибиотики 2 часть'};
const letters=['А','Б','В','Г','Д','Е','Ж','З','И','К'];
export function createGraphicTestPlayer(rawTest,subjectTitle,{configurableAttempt=false}={}){
 const test=validateGraphicTest(rawTest),plan=graphicPlan(test),attemptTotal=plan.reduce((n,p)=>n+p.count,0),dialog=document.createElement('dialog');
 const hasGraphicBlock=plan.some(p=>p.block==='graphic'),combinedTitle=plan.length===2?test.title:'Три блока — один итог',allLabel=plan.length===3?'Все три блока':'Все блоки';
 const planText=plan.map(p=>p.count+' '+({identify:'угадаек',graphic:'графические задачи',matching:'соответствия'})[p.block]).join(', ');
 const footerText=attemptTotal+' заданий · '+plan.map(p=>p.count+' '+({identify:'угадаек',graphic:'графические',matching:'соответствия'})[p.block]).join(' + ');
 dialog.className='st-test-overlay sg-test';dialog.setAttribute('aria-label',test.title);dialog.classList.toggle('sg-two-blocks',plan.length===2);
 dialog.innerHTML=`<header class="st-test-top"><div class="st-test-brand"><div><strong>ЭКГ · Практика</strong><span>Другие предметы</span></div></div><button class="st-close-test" type="button" aria-label="Закрыть тест"><span>Закрыть</span>${icon('close')}</button></header><div class="st-test-scroll"><div class="st-test-layout"><aside class="st-question-nav"><h2>Вопросы</h2><div class="st-question-dots sg-desktop-dots" aria-label="Список вопросов"></div></aside><main class="st-test-main"><div class="st-test-context"><span>${esc(subjectTitle)}</span><span class="st-test-badge">${esc(test.title)}</span></div><section class="sg-area"></section></main></div></div><footer class="st-test-footer"><div class="st-footer-inner"><div class="st-footer-summary"></div><div class="st-question-dots st-mobile-question-dots" aria-label="Список вопросов"></div><div class="st-test-navigation"><button type="button" class="st-test-back">← Назад</button><button type="button" class="st-test-next">Начать тест ${icon('search')}</button></div></div></footer>`;
 dialog.querySelector('.st-test-scroll').append(dialog.querySelector('.st-test-footer'));
 document.body.append(dialog);
 const $=s=>dialog.querySelector(s),$$=s=>[...dialog.querySelectorAll(s)];
 let stopAdvanced=()=>{};
 let session=null,view='setup',lastFocus=null,disposed=false;
 const prefix='sg-'+test.id;
 const marksKey=prefix+'-marked';
 const taskIds=new Set([...test.tasks,...test.matchingTasks,...test.identifyBank.questions].map(task=>task.id));
 const marked=new Set();
 try {
  const saved=JSON.parse(localStorage.getItem(marksKey));
  if(Array.isArray(saved))saved.filter(id=>taskIds.has(id)).forEach(id=>marked.add(id));
 } catch {}
 let pref={specific:false,chosen:[],immediate:true,block:'all',counts:Object.fromEntries(plan.map(p=>[p.block,p.count]))};
 let simulation=false;
 const names={graphic:'Графические задачи',matching:'Соответствия',identify:'Определи препарат'};
 const blocks=Object.fromEntries(plan.map(p=>[p.block,names[p.block]]));
 const defaults=Object.fromEntries(plan.map(p=>[p.block,p.count]));
 const bankSizes={graphic:test.tasks.length,matching:test.matchingTasks.length,identify:test.identifyBank.questions.length};
 const countLabel=n=>n+' '+(n%100>=11&&n%100<=14?'заданий':n%10===1?'задание':n%10>=2&&n%10<=4?'задания':'заданий');
 const labelFor=t=>blocks[t.block];
 function close(){stopAdvanced();dialog.close();document.body.classList.remove('st-test-active');lastFocus?.focus();}
 $('.st-close-test').onclick=close;
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape'&&dialog.querySelector('.select-open'))event.preventDefault();},true);
 function placeMenu(event){
  const wrap=event.target.closest?.('.custom-select');if(!wrap||!dialog.contains(wrap))return;
  const menu=wrap.querySelector('.select-options');if(!menu||menu.hidden)return;
  wrap.classList.remove('select-up');menu.style.maxHeight='none';
 }
 dialog.addEventListener('click',placeMenu);dialog.addEventListener('keydown',placeMenu);
 function animateAdvanced(details){
  const summary=details.querySelector('summary');let animation=null,expanded=details.open;
  const stop=()=>{animation?.cancel();animation=null;details.style.overflow='';};
  summary.onclick=event=>{
   event.preventDefault();const before=details.getBoundingClientRect().height;expanded=!expanded;stop();
   details.open=expanded;const after=details.getBoundingClientRect().height;
   if(typeof details.animate!=='function'||globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches)return;
   details.open=true;details.style.overflow='hidden';
   const run=details.animate([{height:before+'px'},{height:after+'px'}],{duration:480,easing:'cubic-bezier(.22,1,.36,1)'});animation=run;
   run.finished.then(()=>{if(animation!==run)return;details.open=expanded;stop();},()=>{});
  };
  return stop;
 }
 function context(){dialog.classList.toggle('st-is-setup',view==='setup');dialog.classList.toggle('st-is-result',view==='result');}
 function setupFooter(valid, message, summary){
  $('.sg-feedback-note').textContent=pref.immediate?'После нажатия «Проверить ответы».':'Правильность будет показана после завершения теста.';
  $('.sg-setup-error').hidden=valid;
  $('.sg-setup-error').textContent=message;
  $('.st-footer-summary').textContent=summary;
  $('.st-test-back').textContent='← К предметам';
  $('.st-test-back').disabled=false;
  $('.st-test-next').disabled=!valid;
  $('.st-test-next').innerHTML=`Начать тест ${icon('search')}`;
 }
 function setupConfigurableAttempt(){
  const countNames={identify:'Угадайки',graphic:'Графические задачи',matching:'Сопоставления'};
  const countsMarkup=plan.map(({block})=>{
   const id=`${prefix}-count-${block}`;
   return `<div><label for="${id}">${countNames[block]}</label><input id="${id}" type="number" class="sg-block-count" data-attempt-count="${block}" min="0" max="${bankSizes[block]}" step="1" inputmode="numeric" value="${pref.counts[block]}" aria-describedby="${id}-note"><small id="${id}-note">От 0 до ${bankSizes[block]}</small></div>`;
  }).join('');
  $('.sg-area').innerHTML=`
   <div class="st-test-setup">
    <h1 class="sg-setup-title">${esc(test.title)}</h1>
    <section class="st-setup-section sg-simulation-section">
     <label class="st-feedback-toggle"><span><strong>Симуляция</strong><small class="sg-simulation-note" hidden>${esc(planText)}</small></span><input class="sg-simulation" type="checkbox" ${simulation?'checked':''}></label>
    </section>
    <section class="sg-attempt-settings">
     <button type="button" class="sg-count-all" aria-label="Выбрать все задания">Все</button>
     <div class="sg-block-plan sg-attempt-counts">${countsMarkup}</div>
    </section>
    <section class="st-setup-section sg-feedback-section"><label class="st-feedback-toggle"><span><strong>Показывать правильность сразу</strong><small class="sg-feedback-note"></small></span><input class="sg-immediate" type="checkbox" ${pref.immediate?'checked':''}></label></section>
    <p class="st-settings-error sg-setup-error" role="status" hidden></p>
    ${session&&!session.finished?'<button class="st-resume-test" type="button">Продолжить начатый тест</button>':''}
   </div>`;
  const fields=$$('[data-attempt-count]');
  function sync(){
   simulation=$('.sg-simulation').checked;
   pref.immediate=$('.sg-immediate').checked;
   $('.sg-simulation-note').hidden=!simulation;
   $('.sg-attempt-settings').hidden=simulation;
   let valid=true;
   let total=0;
   for(const input of fields){
    const block=input.dataset.attemptCount;
    const count=Number(input.value);
    const withinRange=input.value!==''&&Number.isInteger(count)&&count>=0&&count<=bankSizes[block];
    input.disabled=simulation;
    input.setAttribute('aria-invalid',String(!simulation&&!withinRange));
    if(withinRange){pref.counts[block]=count;total+=count;}
    else valid=false;
   }
   if(simulation){setupFooter(true,'',countLabel(attemptTotal));return;}
   const message=!valid?'Введите целые числа в пределах, указанных под полями.':total===0?'Выберите хотя бы одно задание.':'';
   setupFooter(!message,message,message?'':countLabel(total));
  }
  fields.forEach(input=>input.oninput=sync);
  $('.sg-count-all').onclick=()=>{
   fields.forEach(input=>input.value=input.max);
   sync();
  };
  $('.sg-simulation').onchange=sync;
  $('.sg-immediate').onchange=sync;
  if($('.st-resume-test'))$('.st-resume-test').onclick=()=>{view='quiz';render();};
  sync();
 }
 function setup(){
  stopAdvanced();view='setup';context();
  if(configurableAttempt){setupConfigurableAttempt();addMarkedPractice($('.st-test-setup'));$('.st-test-scroll').scrollTop=0;return;}
  $('.sg-area').innerHTML=`<div class="st-test-setup"><h1 class="sg-setup-title">${combinedTitle}</h1><p class="st-setup-intro">${attemptTotal} заданий в каждой попытке. Новая подборка из общего банка при каждом запуске.</p><div class="sg-block-plan">${plan.map(({block,count},i)=>`<div data-plan-block="${block}"><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(blocks[block])}</strong><b>${countLabel(count)}</b><small>В банке ${bankSizes[block]}</small></div>`).join('')}</div><section class="st-setup-section sg-specific-section"><label class="st-feedback-toggle"><span><strong>Выбрать конкретные графические задачи</strong><small class="sg-specific-hint">Отметьте ровно две графические задачи. Остальные два блока формируются случайно.</small></span><input class="sg-specific" type="checkbox" ${pref.specific?'checked':''}></label><div class="sg-task-picker" ${pref.specific?'':'hidden'}>${Object.entries(lessons).filter(([lesson])=>test.tasks.some(task=>task.lesson===Number(lesson))).map(([lesson,title])=>`<fieldset class="sg-pick-group"><legend>${esc(title)}</legend>${test.tasks.filter(t=>t.lesson===Number(lesson)).map(t=>`<label class="sg-pick-task"><input type="checkbox" data-task="${t.id}" ${pref.chosen.includes(t.id)?'checked':''}><span class="sg-task-no">${t.number}</span><span>${esc(t.title)}</span></label>`).join('')}</fieldset>`).join('')}<p class="sg-selection-count" aria-live="polite"></p></div></section><section class="st-setup-section sg-feedback-section"><label class="st-feedback-toggle"><span><strong>Показывать правильность сразу</strong><small class="sg-feedback-note"></small></span><input class="sg-immediate" type="checkbox" ${pref.immediate?'checked':''}></label></section><details class="sg-advanced"><summary>ДОПОЛНИТЕЛЬНО ${icon('chevron')}</summary><div class="sg-advanced-body"><fieldset class="sg-block-mode"><legend>Какие задания решать</legend>${[['all',allLabel],...Object.entries(blocks)].map(([value,label])=>`<label><input type="radio" name="${prefix}-block" data-block-mode value="${value}" ${pref.block===value?'checked':''}><span>${label}</span></label>`).join('')}</fieldset><div class="sg-count-settings" ${pref.block==='all'?'hidden':''}><label for="${prefix}-count">Количество заданий</label><div class="sg-count-input-row"><input id="${prefix}-count" class="sg-block-count" type="number" min="1" step="1" inputmode="numeric" value="${pref.counts[pref.block]??5}" aria-describedby="${prefix}-count-note"><button type="button" class="sg-count-all">Все</button></div><p id="${prefix}-count-note" class="sg-count-note"></p></div><p>В режиме «${allLabel}» — ${planText}.</p></div></details><p class="st-settings-error sg-setup-error" role="status" hidden></p>${session&&!session.finished?'<button class="st-resume-test" type="button">Продолжить начатый тест</button>':''}</div>`;
  stopAdvanced=animateAdvanced($('.sg-advanced'));
  $('.sg-specific').onchange=syncSetup;$('.sg-immediate').onchange=syncSetup;
  $$('[data-task]').forEach(input=>input.onchange=syncSetup);
  $$('[data-block-mode]').forEach(input=>input.onchange=()=>{$('.sg-block-count').value=String(pref.counts[input.value]??5);syncSetup();});
  $('.sg-block-count').oninput=syncSetup;
  $('.sg-count-all').onclick=()=>{const block=$$('[data-block-mode]').find(input=>input.checked)?.value;$('.sg-block-count').value=String(block==='graphic'?test.tasks.length:block==='matching'?test.matchingTasks.length:test.identifyBank.questions.length);syncSetup();};
  if($('.st-resume-test'))$('.st-resume-test').onclick=()=>{view='quiz';render();};
  syncSetup();addMarkedPractice($('.st-test-setup'));$('.st-test-scroll').scrollTop=0;
 }
 function addMarkedPractice(container){
  if(!marked.size)return;
  const button=document.createElement('button');
  button.type='button';
  button.className='st-resume-test sg-practice-marked';
  button.textContent='Прорешать отмеченные · '+marked.size;
  button.onclick=()=>{
   session=createGraphicSession(test,{markedIds:marked,immediate:pref.immediate});
   view='quiz';render();
  };
  container.append(button);
 }
 function addMarkButton(task){
  const button=document.createElement('button');
  button.type='button';
  button.className='sg-count-all sg-mark-question';
  button.textContent='Отметить вопрос';
  button.setAttribute('aria-pressed',String(marked.has(task.id)));
  button.onclick=()=>{
   if(marked.has(task.id))marked.delete(task.id);else marked.add(task.id);
   button.setAttribute('aria-pressed',String(marked.has(task.id)));
   try {localStorage.setItem(marksKey,JSON.stringify([...marked]));} catch {}
  };
  $('.sg-workspace').before(button);
 }
 function syncSetup(){
  const specific=$('.sg-specific').checked,chosen=$$('[data-task]').filter(i=>i.checked).map(i=>i.dataset.task),immediate=$('.sg-immediate').checked;
  const block=$$('[data-block-mode]').find(input=>input.checked)?.value??'all',hasGraphics=hasGraphicBlock&&(block==='all'||block==='graphic');
  const total=block==='graphic'?test.tasks.length:block==='matching'?test.matchingTasks.length:test.identifyBank.questions.length;
  const count=block==='all'?(defaults.graphic??0):Number($('.sg-block-count').value),countValid=block==='all'||(Number.isInteger(count)&&count>=1&&count<=total);
  const valid=countValid&&(!hasGraphics||!specific||chosen.length===count),counts={...pref.counts};if(block!=='all'&&countValid)counts[block]=count;
  pref={specific,chosen,immediate,block,counts};
  $('.sg-count-settings').hidden=block==='all';$('.sg-block-count').max=String(total);$('.sg-block-count').setAttribute('aria-invalid',String(!countValid));
  $('.sg-count-note').textContent='От 1 до '+total+' заданий в банке.';
  $('.sg-specific-hint').textContent='Отметьте ровно '+count+' графических задач.'+(block==='all'?' Остальные два блока формируются случайно.':'');
  $('.sg-specific-section').hidden=!hasGraphics;
  $('.sg-setup-title').textContent=block==='all'?combinedTitle:blocks[block];
  $('.st-setup-intro').textContent=block==='all'?attemptTotal+' заданий в каждой попытке. Новая подборка из общего банка при каждом запуске.':(countValid?count+' случайных заданий выбранного блока.':'Укажите количество заданий выбранного блока.');
  $$('[data-plan-block]').forEach(el=>{const included=block==='all'||el.dataset.planBlock===block;el.classList.toggle('sg-plan-inactive',!included);el.querySelector('b').textContent=included?(countValid?countLabel(block==='all'?defaults[el.dataset.planBlock]:count):'— заданий'):'Не включён';});$('.sg-task-picker').hidden=!specific;
  $('.sg-selection-count').textContent=`Выбрано: ${chosen.length} / ${count}`;
  const message=!countValid?'Введите целое число от 1 до '+total+'.':'Выберите ровно '+count+' графических задач.';
  const summary=valid?(block==='all'?footerText:count+' заданий · '+blocks[block]):(!countValid?'Проверьте количество заданий':'Выберите ровно '+count+' графических задач');
  setupFooter(valid,message,summary);
 }
 function start(){
  const settings=configurableAttempt
   ?{immediate:pref.immediate,counts:simulation?undefined:pref.counts}
   :{ids:hasGraphicBlock&&(pref.block==='all'||pref.block==='graphic')&&pref.specific?pref.chosen:null,immediate:pref.immediate,block:pref.block,count:pref.counts[pref.block]??5};
  session=createGraphicSession(test,settings);
  view='quiz';render();
 }
 function dots(){
  const content=session.deck.map((task,i)=>{const r=taskResult(session,i),checked=session.finished||(session.immediate&&session.checked[i]),status=checked?(r.correct===r.total?'st-passed':'st-failed'):r.filled?'st-answered':'';return `<button type="button" class="${status}" data-goto="${i}" ${i===session.index?'aria-current="step"':''} aria-label="Вопрос ${i+1}: ${esc(labelFor(task))}${checked?(r.correct===r.total?', верно':', есть ошибки'):''}">${i+1}</button>`;}).join('');
  const buttons=content.match(/<button[^]*?<\/button>/g)??[];
  $('.sg-desktop-dots').innerHTML=Object.entries(blocks).filter(([key])=>session.deck.some(t=>t.block===key)).map(([block,title])=>`<div class="sg-nav-block"><span>${title}</span><div>${session.deck.flatMap((task,i)=>task.block===block?[buttons[i]]:[]).join('')}</div></div>`).join('');$('.st-mobile-question-dots').innerHTML=content;
  $$('[data-goto]').forEach(b=>b.onclick=()=>{session.index=Number(b.dataset.goto);view='quiz';render();});
 }
 function expected(field){return field.type==='text'?field.answer:field.correct.map(i=>field.options[i]).join('; ');}
 function fieldMarkup(field,index,review=false){
  const value=session.answers[session.index][field.id],show=review||session.finished||(session.immediate&&session.checked[session.index]),good=fieldCorrect(field,value),disabled=session.finished?'disabled':'',inputId=`${prefix}-${session.index}-${field.id}`;
  const heading=`<span class="sg-field-no">${index+1}</span>${esc(field.label)}`;
  const control=field.type==='select'?`<label class="sg-field-label" for="${inputId}">${heading}</label><select id="${inputId}" data-field="${field.id}" aria-label="${esc(field.label)}" aria-describedby="${inputId}-note" ${disabled}><option value="">Выберите ответ</option>${field.options.map((o,i)=>`<option value="${i}" ${value.includes(i)?'selected':''}>${esc(o)}</option>`).join('')}</select>`:field.type==='text'?`<label class="sg-field-label" for="${inputId}">${heading}</label><input type="text" id="${inputId}" class="sg-drug-input" data-field="${field.id}" value="${esc(value)}" placeholder="Введите название препарата" autocomplete="off" spellcheck="false" aria-describedby="${inputId}-note" aria-invalid="${show&&!good}" ${disabled}>`:`<fieldset><legend class="sg-field-label">${heading}</legend>${field.type==='multiple'?'<p class="sg-multiple-hint">Выберите все подходящие варианты</p>':''}${field.options.map((option,i)=>`<label class="st-answer-option"><input type="${field.type==='multiple'?'checkbox':'radio'}" name="${inputId}" data-field="${field.id}" data-option="${i}" ${value.includes(i)?'checked':''} ${disabled}><span class="st-answer-letter">${letters[i]??i+1}</span><span class="st-answer-label">${esc(option)}</span><span class="st-answer-check" aria-hidden="true">✓</span></label>`).join('')}</fieldset>`;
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
  stopAdvanced();context();const task=session.deck[session.index];
  $('.sg-area').innerHTML=`<div class="st-test-progress"><span>Вопрос ${session.index+1} из ${session.deck.length}</span><span class="sg-session-progress"></span></div><div class="st-question-type">Блок ${[...new Set(session.deck.map(t=>t.block))].indexOf(task.block)+1} / ${new Set(session.deck.map(t=>t.block)).size} · ${esc(labelFor(task))}</div><h1>${task.block==='graphic'?'Разберите графическую задачу':esc(task.title)}</h1><div class="sg-workspace ${task.image?'':'sg-without-image'}">${task.image?`<section class="sg-source"><div class="sg-source-head"><span>Оригинал · страница PDF ${task.sourcePage}</span><button type="button" class="sg-enlarge">Крупнее ${icon('search')}</button></div><div class="sg-paper"><img src="${esc(task.image)}" alt="Графическая задача"></div></section>`:''}<section class="sg-answer-panel ${task.block==='matching'?'sg-matching':''}"><div class="sg-answer-heading"><h2>${task.block==='matching'?'Установите соответствия':'Ваш ответ'}</h2><span class="sg-filled"></span></div><p class="sg-prompt ${task.block==='identify'?'sg-description':''}">${esc(task.prompt)}</p><div class="sg-fields">${task.fields.map((f,i)=>fieldMarkup(f,i)).join('')}</div>${session.immediate&&!session.finished?'<button type="button" class="sg-check">Проверить ответы →</button>':''}</section></div>`;
  $$('[data-field]').forEach(input=>{
   const change=()=>{if(session.finished)return;const field=task.fields.find(f=>f.id===input.dataset.field);if(field.type==='text')session.answers[session.index][field.id]=input.value;else if(field.type==='select')session.answers[session.index][field.id]=input.value===''?[]:[Number(input.value)];else{const i=Number(input.dataset.option),old=session.answers[session.index][field.id];session.answers[session.index][field.id]=field.type==='single'?[i]:input.checked?[...new Set([...old,i])]:old.filter(v=>v!==i);}session.checked[session.index]=false;updateFeedback();update();};
   if(input.type==='text')input.oninput=change;else input.onchange=change;
  });
  if($('.sg-check'))$('.sg-check').onclick=()=>{const r=taskResult(session,session.index);if(r.filled!==r.total)return;session.checked[session.index]=true;updateFeedback();update();};
  if($('.sg-enlarge'))$('.sg-enlarge').onclick=()=>{dialog.classList.toggle('sg-expanded');$('.sg-enlarge').setAttribute('aria-pressed',String(dialog.classList.contains('sg-expanded')));};
  addMarkButton(task);enhanceControls($('.sg-area'));update();$('.st-test-scroll').scrollTop=0;
 }
 function result(){
  view='result';session.finished=true;context();const summary=graphicSummary(session);
  $('.sg-area').innerHTML=`<div class="st-test-result"><h1>Тест завершён</h1><div class="st-result-score">${summary.correct} / ${summary.total}</div><p>Полностью верных задач: ${summary.correct}. Без полного ответа: ${summary.total-summary.answered}.</p><p>Верных отдельных ответов: ${summary.correctFields} из ${summary.fields}.</p><div class="sg-block-results">${Object.entries(blocks).filter(([key])=>session.deck.some(t=>t.block===key)).map(([key,title])=>`<div><span>${title}</span><strong>${session.deck.filter((t,i)=>t.block===key&&taskResult(session,i).correct===t.fields.length).length} / ${session.deck.filter(t=>t.block===key).length}</strong></div>`).join('')}</div><div class="st-result-actions">${summary.correct<summary.total?`<button type="button" class="sg-retry-mistakes">Прорешать ошибки · ${summary.total-summary.correct}</button>`:''}<button type="button" class="sg-new">Настроить новый тест</button></div><div class="sg-result-list">${session.deck.map((task,i)=>{const r=taskResult(session,i);return `<button type="button" data-review="${i}" class="${r.correct===r.total?'sg-correct':'sg-incorrect'}"><span>${i+1}. ${esc(labelFor(task))} — ${esc(task.title)}</span><strong>${r.correct} / ${r.total} →</strong></button>`;}).join('')}</div></div>`;
  if($('.sg-retry-mistakes'))$('.sg-retry-mistakes').onclick=()=>{const retry=retryGraphicMistakes(session);if(!retry)return;session=retry;view='quiz';render();};$('.sg-new').onclick=setup;$$('[data-review]').forEach(b=>b.onclick=()=>{session.index=Number(b.dataset.review);view='quiz';render();});
  $('.st-test-back').textContent='← Настройки';$('.st-test-next').textContent='К предметам';$('.st-test-next').disabled=false;
  $('.st-mobile-question-dots').innerHTML='';$('.st-test-scroll').scrollTop=0;
 }
 $('.st-test-back').onclick=()=>{if(view==='setup'){close();return;}if(view==='result'||session.index===0){setup();return;}session.index--;render();};
 $('.st-test-next').onclick=()=>{
  if(view==='setup'){if(!$('.st-test-next').disabled)start();return;}
  if(view==='result'){close();return;}if(session.finished){result();return;}
  if(session.index<session.deck.length-1){session.index++;render();}else result();
 };
 return {open(){if(disposed)return;lastFocus=document.activeElement;document.body.classList.add('st-test-active');setup();if(!dialog.open)dialog.showModal();},dispose(){disposed=true;stopAdvanced();dialog.remove();document.body.classList.remove('st-test-active');}};
}
