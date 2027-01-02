import {testMotion} from './test-motion.js';
import {mountReview} from './subject-review.js';
import {scorePanel} from './subject-ring.js';
import {escapeHTML as esc} from './subject-test-data.js';
import {icon} from './icons.js';
import {enhanceControls} from './controls.js';
import {questionMarks,questionStar,addMarkedPractice} from './test-markers.js';
import {graphicPlan,validateGraphicTest,createGraphicSession,fieldAnswered,fieldCorrect,taskResult,graphicSummary,retryGraphicMistakes} from './graphic-test-engine.js';

const lessons={10:'Адренергия',11:'Холинергия 1',12:'Холинергия 2',14:'Антисептики и противопаразитарные',15:'Антибиотики 1 часть',16:'Антибиотики 2 часть'};
const letters=['А','Б','В','Г','Д','Е','Ж','З','И','К'];
export function createGraphicTestPlayer(rawTest,subjectTitle,{configurableAttempt=false}={}){
 const test=validateGraphicTest(rawTest),plan=graphicPlan(test),attemptTotal=plan.reduce((n,p)=>n+p.count,0),dialog=document.createElement('dialog');
 const hasGraphicBlock=plan.some(p=>p.block==='graphic'),combinedTitle=plan.length===2?test.title:'Три блока — один итог',allLabel=plan.length===3?'Все три блока':'Все блоки';
 const planText=plan.map(p=>p.count+' '+({identify:'угадаек',graphic:'графические задачи',matching:'соответствия'})[p.block]).join(', ');
 const footerText=attemptTotal+' заданий · '+plan.map(p=>p.count+' '+({identify:'угадаек',graphic:'графические',matching:'соответствия'})[p.block]).join(' + ');
 dialog.className='st-test-overlay sg-test';dialog.setAttribute('aria-label',test.title);dialog.classList.toggle('sg-two-blocks',plan.length===2);
 dialog.innerHTML=`<header class="st-test-top"><div class="st-test-brand"><div><strong>OPECG</strong><span>Другие предметы</span></div></div><button class="st-close-test" type="button" aria-label="Закрыть тест"><span>Закрыть</span>${icon('close')}</button></header><div class="st-test-scroll"><div class="st-test-layout"><aside class="st-question-nav"><h2>Вопросы</h2><div class="st-question-dots sg-desktop-dots" aria-label="Список вопросов"></div></aside><main class="st-test-main"><div class="st-test-context"><span>${esc(subjectTitle)}</span><span class="st-test-badge">${esc(test.title)}</span></div><section class="sg-area"></section></main></div></div><footer class="st-test-footer"><div class="st-footer-inner"><div class="st-footer-summary"></div><div class="st-question-dots st-mobile-question-dots" aria-label="Список вопросов"></div><div class="st-test-navigation"><button type="button" class="st-test-back">← Назад</button><button type="button" class="st-test-next">Начать тест ${icon('search')}</button></div></div></footer>`;
 dialog.querySelector('.st-test-scroll').append(dialog.querySelector('.st-test-footer'));
 dialog.querySelector('.st-test-scroll').prepend(dialog.querySelector('.st-test-top'));
 document.body.append(dialog);
 const $=s=>dialog.querySelector(s),$$=s=>[...dialog.querySelectorAll(s)];
 let stopAdvanced=()=>{};
 let session=null,view='setup',lastFocus=null,disposed=false;
 const prefix='sg-'+test.id;
 const marksKey=prefix+'-marked';
 const marked=questionMarks(marksKey,[...test.tasks,...test.matchingTasks,...test.identifyBank.questions].map(task=>task.id));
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
 const fx=testMotion(dialog);dialog.classList.toggle('sg-custom',configurableAttempt);
 function context(){dialog.classList.toggle('sg-guess',view==='quiz'&&session.deck[session.index].block==='identify');if(view==='setup')fx.reset();dialog.classList.toggle('st-is-setup',view==='setup');dialog.classList.toggle('st-is-result',view==='result');}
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
  const controller=new AbortController(),signal=controller.signal;
  stopAdvanced=()=>controller.abort();
  const host=document.createElement('div');host.className='st-test-setup';
  dialog.querySelector('.sg-area').replaceChildren(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
*{box-sizing:border-box}:host{display:block;margin:0;color:#e8eff1;font:16px/1.45 Arial,sans-serif;--mint:#a3e6dc;--line:#ffffff18;--mut:#a0b1ba}
button,input{font:inherit;background:none;color:inherit;border:0;padding:0;min-width:0}button{cursor:pointer;transition:.2s}button:hover{background:#ffffff0b}button:active{scale:.96}button:disabled{opacity:.42;cursor:default}.row,nav,.step,button,.choice{display:flex;align-items:center;justify-content:space-between;gap:10px}strong{letter-spacing:1.6px;color:#efffff;font-size:18px}
button{justify-content:center;min-height:42px;border-radius:12px}svg{width:21px;height:21px;stroke:currentColor;fill:none;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round;flex:none}
main{width:min(580px,92%);margin:24px auto;padding-bottom:20px;animation:show .45s ease-out}small{color:var(--mut);font-size:14px}aside{font-size:12px;color:var(--mint);letter-spacing:1.7px;font-weight:bold}h1{font-size:32px;letter-spacing:-1px;margin:6px 0 22px;line-height:1.2;font-weight:600}
section{background:linear-gradient(130deg,#232f33,#1c2329);border:1px solid var(--line);border-radius:24px;padding:24px 28px}
.choice,.step{padding:4px;background:#12191d;border-radius:14px;gap:0}.choice button{flex:1;color:var(--mut);font-size:15px}.choice .on{background:#304348;color:#c5f5ee;box-shadow:0 1px 5px #0002}
#total{font-size:21px;font-weight:bold;letter-spacing:-.4px}#all{color:var(--mint);font-size:14px}.sum{margin:15px 0 4px}.strip{display:flex;gap:4px;height:6px;margin-bottom:10px}.strip i{border-radius:6px;transition:flex .45s}
.line{padding:14px 0;border-bottom:1px solid var(--line)}.line:last-child{border:0}.type{display:flex;align-items:center;gap:13px}.type small{display:block;font-size:13px;margin-top:1px}.icon{display:grid;place-items:center;background:color-mix(in srgb,currentColor 9%,transparent);width:40px;height:40px;border-radius:13px;flex:none}
.step input{text-align:center;width:44px;font-weight:600;font-size:17px}.step button{width:40px;min-height:38px;color:var(--mint)}.step svg{width:18px}.check{padding-top:18px;border-top:1px solid var(--line);margin-top:5px}.check .choice{width:53%}
nav{margin-top:18px}nav button{height:54px;border:1px solid #ffffff24;padding:0 22px;color:#becbd1;border-radius:15px}.primary{background:var(--mint);color:#11282b;flex:1;font-weight:bold;border:0}.primary:hover{background:#b9f4eb}[hidden]{display:none!important}@keyframes show{from{opacity:0;transform:translateY(12px)}}
@media(max-width:600px){:host{display:block;font-size:15px}h1{font-size:26px;margin-bottom:16px}section{padding:16px 14px;border-radius:20px}.type{gap:9px}.icon{width:32px;height:34px}.type svg{width:18px}.line{padding:12px 0}.step input{width:34px;font-size:16px}.step button{width:34px}.check{display:block;padding-top:14px}.check .choice{width:100%;margin-top:10px}.sum{margin-top:10px}nav button{padding:0 12px;font-size:14px;gap:6px}#track{margin:10px 0 25px}p{font-size:16px;line-height:1.55;margin-bottom:23px}.field input{font-size:16px}.field{padding:0 12px;height:54px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
dialog{background:#202a30;color:inherit;border:1px solid var(--line);border-radius:24px;width:min(410px,96%);padding:20px;box-shadow:0 20px 70px #0005}dialog[open]{animation:show .25s ease-out}dialog::backdrop{background:#08101399;backdrop-filter:blur(3px)}
#heading{font-size:21px;font-weight:bold}#dismiss{width:42px;background:#ffffff09;border-radius:50%}#quantity{width:100%;text-align:center;border:1px solid #ffffff24;background:#141d21;border-radius:14px;font-size:26px;height:54px;margin:12px 0;color:var(--mint)}
#quick button{flex:1;background:#ffffff09;border:1px solid var(--line)}#quick button:last-child{flex:1.6;color:var(--mint)}#solo{margin-top:16px;width:100%;height:50px}#note{display:block;text-align:center;margin-top:8px;font-size:13px}
.step .pick{width:58px;gap:3px;background:#304348;color:#ddfffb;font-weight:bold}.pick svg{width:14px}
@media(max-width:600px){dialog{margin:auto auto 0;width:100%;max-width:100%;border-radius:24px 24px 0 0;padding-bottom:calc(22px + env(safe-area-inset-bottom))}}
.step{flex:none}
@media(max-width:355px){.type .icon{display:none}}
.step button:not(.pick){touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.step button.holding{background:var(--mint);color:#15272b;box-shadow:0 0 14px #a3e6dc30}
@media(max-height:740px){main{margin:12px auto;padding-bottom:8px}h1{font-size:25px;margin:6px 0 12px}section{padding-block:14px}.line{padding-block:8px}.sum{margin-top:6px}.check{padding-top:10px}nav{margin-top:12px}nav button{height:48px}}
</style><main id=setup><aside>ФАРМАКОЛОГИЯ</aside><h1>Графические задачи</h1>
<section><div class=choice id=mode><button class=on>Свой тест</button><button>Симуляция</button></div>
<div class="row sum"><div id=total></div><button id=all>Выбрать все</button></div><div class=strip></div><div id=rows></div>
<div class="row check">Проверка ответов<div class=choice id=timing><button class=on>Сразу</button><button>В конце</button></div></div></section><slot></slot>
<nav><button id=subjects data-icon="M20 12H4M11 5L4 12L11 19">К предметам</button><button class=primary id=start>Начать тест</button></nav></main><dialog id=picker aria-labelledby=heading><div class=row><div id=heading></div><button id=dismiss aria-label="Закрыть" data-icon="M5 5L19 19M19 5L5 19"></button></div><form id=custom><input id=quantity type=number min=0 required inputmode=numeric aria-label="Количество"><div id=quick class=row></div><button class=primary id=solo type=button></button><small id=note>Остальные типы заданий будут отключены</small></form></dialog>`;
  const {setup,mode,total,all,rows,timing,subjects,start,picker,heading,dismiss,custom,quantity,quick,solo,note}=Object.fromEntries([...root.querySelectorAll('[id]')].map(el=>[el.id,el]));
  subjects.onclick=close;
  start.onclick=beginAttempt;
  if(session&&!session.finished){
   const resume=document.createElement('button');resume.className='st-resume-test';resume.textContent='Продолжить начатый тест';
   resume.onclick=()=>{view='quiz';render()};host.append(resume);
  }
const $=s=>root.querySelector(s),icon=d=>'<svg viewBox="0 0 24 24"><path d="'+d+'"/></svg>',arrow=icon('M4 12H20M13 5L20 12L13 19'),pill='M4 12L12 4A5.66 5.66 0 0 1 20 12L12 20A5.66 5.66 0 0 1 4 12ZM8 8L16 16';
root.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));start.innerHTML+=arrow
const keys=['identify','graphic','matching'],initial=keys.map(k=>defaults[k]);
let values=keys.map(k=>pref.counts[k]),sim=simulation,late=!pref.immediate,n;
const max=keys.map(k=>bankSizes[k]),colors=['#a3e6dc','#91bdfa','#c2adf6'];
['Угадайки','Графические задачи','Сопоставления'].forEach((name,i)=>{
$('.strip').innerHTML+='<i style="background:'+colors[i]+'"></i>';
const line=document.createElement('div');line.className='row line';line.innerHTML='<div class=type><div class=icon style="color:'+colors[i]+'">'+icon([pill,'M5 3H19Q21 3 21 5V19Q21 21 19 21H5Q3 21 3 19V5Q3 3 5 3ZM3 17L9 11L14 16L17 13L21 17M16 7A1.5 1.5 0 1 1 15.99 7Z','M3 5H6C12 5 12 19 18 19H21M3 19H6Q9 19 10 16M14 8Q16 5 18 5H21M18 2L21 5L18 8M18 16L21 19L18 22'][i])+'</div><div>'+name+'<small>из '+max[i]+'</small></div></div><div class=step><button aria-label="Уменьшить — '+name+'">'+icon('M5 12H19')+'</button><button class=pick aria-haspopup=dialog aria-label="Количество — '+name+'"><span></span>'+icon('M6 9L12 15L18 9')+'</button><button aria-label="Увеличить — '+name+'">'+icon('M5 12H19M12 5V19')+'</button></div>';rows.append(line);
line.querySelector('.pick').onclick=()=>{
 heading.textContent=name;quantity.value=values[i];quantity.max=max[i];quick.replaceChildren();
 const apply=(x,only=false)=>{if(only)values.fill(0);values[i]=x;sync();picker.close()};
 for(const x of [0,10,20].filter(x=>x<max[i]).concat(max[i])){const b=document.createElement('button');b.type='button';b.textContent=x===max[i]?'Все '+x:x;b.onclick=()=>apply(x);quick.append(b)}
 solo.textContent=['Только угадайки','Только графические задачи','Только сопоставления'][i]+' · '+max[i];solo.onclick=()=>apply(max[i],true);
 custom.onsubmit=e=>{e.preventDefault();apply(+quantity.value)};
 quantity.oninput=()=>{solo.textContent='Применить';solo.onclick=()=>custom.requestSubmit();note.textContent='Остальные значения сохранятся'};
 note.textContent='Остальные типы заданий будут отключены';dismiss.onclick=()=>picker.close();picker.showModal()
};
line.querySelectorAll('.step button:not(.pick)').forEach((b,j)=>{
 let id=null,timer,started,repeated=false;
 const step=()=>{
   if(!b.disabled&&!sim){values[i]=Math.max(0,Math.min(max[i],values[i]+(j?1:-1)));sync()}
 };
 const stop=()=>{clearTimeout(timer);id=null;b.classList.remove('holding')};
 const repeat=()=>{
   if(id===null||b.disabled||!host.isConnected||!dialog.open||document.hidden)return stop();
   repeated=true;b.classList.add('holding');step();
   if(b.disabled)return stop();
   timer=setTimeout(repeat,Math.max(20,145*Math.exp(-(performance.now()-started-400)/660)));
 };
 b.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||b.disabled)return;
   stop();id=e.pointerId;b.setPointerCapture(id);repeated=false;
   started=performance.now();timer=setTimeout(repeat,400);
 };
 b.onpointermove=e=>{
   if(e.pointerId!==id)return;
   const r=b.getBoundingClientRect();
   if(e.clientX<r.left-10||e.clientX>r.right+10||e.clientY<r.top-10||e.clientY>r.bottom+10){repeated=true;stop()}
 };
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(e.pointerId===id)stop()};
 b.oncontextmenu=e=>e.preventDefault();
 b.onclick=e=>{if(!repeated||e.detail===0)step()};
 window.addEventListener('blur',stop,{signal});
 document.addEventListener('visibilitychange',stop,{signal});signal.addEventListener('abort',stop);
})
})
function sync(){
 simulation=sim;pref.immediate=!late;keys.forEach((k,i)=>pref.counts[k]=values[i]);
 [mode,timing].forEach((group,j)=>[...group.children].forEach((b,i)=>{
 const active=!!i===(j?late:sim);b.classList.toggle('on',active);b.setAttribute('aria-pressed',active)
 }));
 let v=sim?initial.slice():values;n=v.reduce((x,y)=>x+y);total.textContent=n+' '+(n%100>=11&&n%100<=14?'заданий':n%10===1?'задание':[2,3,4].includes(n%10)?'задания':'заданий');start.disabled=!n;all.hidden=sim;all.textContent=n===max.reduce((a,b)=>a+b,0)?'Сбросить':'Выбрать все';
v.forEach((x,i)=>{let r=rows.children[i];r.querySelector('.pick span').textContent=x;r.querySelector('.pick').disabled=sim;r.querySelector('.step button').disabled=sim||!x;r.querySelector('.step button:last-child').disabled=sim||x===max[i];$('.strip').children[i].style.flex=x})}
all.onclick=()=>{values=n===max.reduce((a,b)=>a+b,0)?initial.slice():max.slice();sync()};root.querySelectorAll('.choice').forEach(c=>[...c.children].forEach((b,i)=>b.onclick=()=>{c.querySelector('.on').classList.remove('on');b.classList.add('on');if(c===mode)sim=!!i;else late=!!i;sync()}));sync()
 }
 function setup(){
  stopAdvanced();view='setup';context();
  if(configurableAttempt){setupConfigurableAttempt();showMarkedPractice();$('.st-test-scroll').scrollTop=0;return;}
  $('.sg-area').innerHTML=`<div class="st-test-setup"><h1 class="sg-setup-title">${combinedTitle}</h1><p class="st-setup-intro">${attemptTotal} заданий в каждой попытке. Новая подборка из общего банка при каждом запуске.</p><div class="sg-block-plan">${plan.map(({block,count},i)=>`<div data-plan-block="${block}"><span>${String(i+1).padStart(2,'0')}</span><strong>${esc(blocks[block])}</strong><b>${countLabel(count)}</b><small>В банке ${bankSizes[block]}</small></div>`).join('')}</div><section class="st-setup-section sg-specific-section"><label class="st-feedback-toggle"><span><strong>Выбрать конкретные графические задачи</strong><small class="sg-specific-hint">Отметьте ровно две графические задачи. Остальные два блока формируются случайно.</small></span><input class="sg-specific" type="checkbox" ${pref.specific?'checked':''}></label><div class="sg-task-picker" ${pref.specific?'':'hidden'}>${Object.entries(lessons).filter(([lesson])=>test.tasks.some(task=>task.lesson===Number(lesson))).map(([lesson,title])=>`<fieldset class="sg-pick-group"><legend>${esc(title)}</legend>${test.tasks.filter(t=>t.lesson===Number(lesson)).map(t=>`<label class="sg-pick-task"><input type="checkbox" data-task="${t.id}" ${pref.chosen.includes(t.id)?'checked':''}><span class="sg-task-no">${t.number}</span><span>${esc(t.title)}</span></label>`).join('')}</fieldset>`).join('')}<p class="sg-selection-count" aria-live="polite"></p></div></section><section class="st-setup-section sg-feedback-section"><label class="st-feedback-toggle"><span><strong>Показывать правильность сразу</strong><small class="sg-feedback-note"></small></span><input class="sg-immediate" type="checkbox" ${pref.immediate?'checked':''}></label></section><details class="sg-advanced"><summary>ДОПОЛНИТЕЛЬНО ${icon('chevron')}</summary><div class="sg-advanced-body"><fieldset class="sg-block-mode"><legend>Какие задания решать</legend>${[['all',allLabel],...Object.entries(blocks)].map(([value,label])=>`<label><input type="radio" name="${prefix}-block" data-block-mode value="${value}" ${pref.block===value?'checked':''}><span>${label}</span></label>`).join('')}</fieldset><div class="sg-count-settings" ${pref.block==='all'?'hidden':''}><label for="${prefix}-count">Количество заданий</label><div class="sg-count-input-row"><input id="${prefix}-count" class="sg-block-count" type="number" min="1" step="1" inputmode="numeric" value="${pref.counts[pref.block]??5}" aria-describedby="${prefix}-count-note"><button type="button" class="sg-count-all">Все</button></div><p id="${prefix}-count-note" class="sg-count-note"></p></div><p>В режиме «${allLabel}» — ${planText}.</p></div></details><p class="st-settings-error sg-setup-error" role="status" hidden></p>${session&&!session.finished?'<button class="st-resume-test" type="button">Продолжить начатый тест</button>':''}</div>`;
  stopAdvanced=animateAdvanced($('.sg-advanced'));
  $('.sg-specific').onchange=syncSetup;$('.sg-immediate').onchange=syncSetup;
  $$('[data-task]').forEach(input=>input.onchange=syncSetup);
  $$('[data-block-mode]').forEach(input=>input.onchange=()=>{$('.sg-block-count').value=String(pref.counts[input.value]??5);syncSetup();});
  $('.sg-block-count').oninput=syncSetup;
  $('.sg-count-all').onclick=()=>{const block=$$('[data-block-mode]').find(input=>input.checked)?.value;$('.sg-block-count').value=String(block==='graphic'?test.tasks.length:block==='matching'?test.matchingTasks.length:test.identifyBank.questions.length);syncSetup();};
  if($('.st-resume-test'))$('.st-resume-test').onclick=()=>{view='quiz';render();};
  syncSetup();showMarkedPractice();$('.st-test-scroll').scrollTop=0;
 }
 function showMarkedPractice(){
  addMarkedPractice($('.st-test-setup'),marked,()=>{
   session=createGraphicSession(test,{markedIds:marked,immediate:pref.immediate});
   view='quiz';render();
  });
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
 function beginAttempt(){
  const settings=configurableAttempt
   ?{immediate:pref.immediate,counts:simulation?undefined:pref.counts}
   :{ids:hasGraphicBlock&&(pref.block==='all'||pref.block==='graphic')&&pref.specific?pref.chosen:null,immediate:pref.immediate,block:pref.block,count:pref.counts[pref.block]??5};
  session=createGraphicSession(test,settings);
  view='quiz';render();
 }
 function dots(){
  const content=session.deck.map((task,i)=>{const r=taskResult(session,i),checked=session.finished||(session.immediate&&session.checked[i]),status=checked?(r.correct===r.total?'st-passed':'st-failed'):r.filled?'st-answered':'';return `<button type="button" class="${status}" data-goto="${i}" ${i===session.index?'aria-current="step"':''} aria-label="Вопрос ${i+1}: ${esc(labelFor(task))}${checked?(r.correct===r.total?', верно':', есть ошибки'):''}">${i+1}</button>`;}).join('');
  const buttons=content.match(/<button[^]*?<\/button>/g)??[];
  fx.numbers(session.index,buttons,i=>{session.index=i;view='quiz';render()});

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
  $('.st-test-next').disabled=false;$('.st-test-next').innerHTML=session.finished?'К результатам →':session.index===session.deck.length-1?'Завершить тест →':'Далее →';
  if(task.block==='identify'&&$('.sg-check')&&!session.checked[session.index]){
   $('.st-test-next').textContent='Проверить ответ →';
   $('.st-test-next').disabled=r.filled!==r.total;
  }
  dots();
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
  $('.st-question-type').append(questionStar(marksKey,marked,task.id));if(task.block==='identify'){
   $('.st-test-progress span').textContent='Задание '+(session.index+1)+' из '+session.deck.length+' · Угадайки';
   $('.st-test-progress').append($('.st-question-star'));
   $('.sg-drug-input').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!e.repeat){e.preventDefault();$('.st-test-next').click()}};
  }
  enhanceControls($('.sg-area'));update();fx.question(session.index,false,session.deck.length);$('.st-test-scroll').scrollTop=0;
 }
 function result(){
  view='result';session.finished=true;context();const summary=graphicSummary(session);
  $('.sg-area').innerHTML=`<div class="st-test-result">${scorePanel(summary)}${summary.correct<summary.total?`<button type="button" class="sg-retry-mistakes">Прорешать ошибки · ${summary.total-summary.correct}</button>`:''}<button type="button" class="sg-new">Новый тест</button><button type="button" class="sr-close">К предметам</button></div></div></div><div class="sg-block-results">${Object.entries(blocks).filter(([key])=>session.deck.some(t=>t.block===key)).map(([key,title])=>`<div><span>${title}</span><strong>${session.deck.filter((t,i)=>t.block===key&&taskResult(session,i).correct===t.fields.length).length} / ${session.deck.filter(t=>t.block===key).length}</strong></div>`).join('')}</div><div class="review-host"></div></div>`;
  mountReview($('.review-host'),session,session.deck.map((_,i)=>taskResult(session,i)));
  if($('.sg-retry-mistakes'))$('.sg-retry-mistakes').onclick=()=>{const retry=retryGraphicMistakes(session);if(!retry)return;session=retry;view='quiz';render();};$('.sg-new').onclick=setup;$('.sr-close').onclick=close;
  $('.st-test-back').textContent='← Настройки';$('.st-test-next').textContent='К предметам';$('.st-test-next').disabled=false;
  $('.st-mobile-question-dots').innerHTML='';$('.st-test-scroll').scrollTop=0;
 }
 $('.st-test-back').onclick=()=>{if(view==='setup'){close();return;}if(view==='result'||session.index===0){setup();return;}session.index--;render();};
 $('.st-test-next').onclick=()=>{
  if(view==='setup'){if(!$('.st-test-next').disabled)beginAttempt();return;}
  if(view==='result'){close();return;}if(session.finished){result();return;}
  if(dialog.classList.contains('sg-guess')&&$('.sg-check')&&!session.checked[session.index]){$('.sg-check').click();return;}
  if(session.index<session.deck.length-1){session.index++;render(); }else{
   const summary=graphicSummary(session);
   if(fx.confirmEnd(summary.total-summary.answered,()=>$('.st-test-next').click()))result();
  }
 };
 return {open(){if(disposed)return;lastFocus=document.activeElement;document.body.classList.add('st-test-active');setup();if(!dialog.open)dialog.showModal();},dispose(){fx.dispose();disposed=true;stopAdvanced();dialog.remove();document.body.classList.remove('st-test-active');}};
}
