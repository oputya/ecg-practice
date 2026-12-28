import {validateCount,createSession,chooseAnswer,submitAnswer,evaluateAnswer,sessionSummary,retrySubjectMistakes} from './subject-test-engine.js';
import {escapeHTML,validateTest} from './subject-test-data.js';
import {questionMarks,questionStar,addMarkedPractice} from './test-markers.js';
const questionTypes={text:'Введите препарат',single:'Один ответ',multiple:'Несколько ответов',pictures:'Ответы по изображениям',image:'Вопрос с изображением'};
export function createSubjectTestPlayer(rawTest,subjectTitle,{attempt}={}){
const test=validateTest(rawTest),banks={[test.id]:test.questions};
const setupLimit=()=>attempt?.max??banks[current].length;
const marksKey='st-'+test.id+'-marked';
const marked=questionMarks(marksKey,test.questions.map(q=>q.id));
const dialog=document.createElement('dialog');
dialog.className='st-test-overlay';dialog.setAttribute('aria-labelledby','st-test-title-'+test.id);
dialog.dataset.subjectTest=test.subject;
setContent(dialog,"<header class=\"st-test-top\"><div class=\"st-test-brand\"><svg class=\"st-brand-mark\" aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"382 490 490 290\" fill=\"none\" stroke=\"#f6f7f7\" stroke-width=\"8\" stroke-linejoin=\"round\">\n <path d=\"M398 568v-45q0-17 17-17h34M805 506h34q16 0 16 17v45M398 707v41q0 16 17 16h34M805 764h34q16 0 16-16v-41\"/>\n <path d=\"M394 666h99c16 0 23-14 32-23 15-13 23 23 36 23 14 0 14 1 21 26l24-172 22 221c10-46 12-75 31-75h33c18 0 28-31 49-31 23 0 27 31 51 31h67\" stroke-linecap=\"round\"/>\n</svg>\n<div><strong>ЭКГ · Практика</strong><span>Другие предметы</span></div></div><button class=\"st-close-test\" type=\"button\" aria-label=\"Закрыть тест\"><span>Закрыть</span><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg></button></header><div class=\"st-test-scroll\"><div class=\"st-test-layout\"><aside class=\"st-question-nav\" aria-label=\"Навигация по вопросам\"><h2>Вопросы</h2><div class=\"st-question-dots st-desktop-question-dots\" aria-label=\"Вопросы теста\"></div><div class=\"st-question-pages\" hidden><button class=\"st-page-prev\" type=\"button\" aria-label=\"Предыдущая страница вопросов\">←</button><span class=\"st-page-count\" aria-live=\"polite\"></span><button class=\"st-page-next\" type=\"button\" aria-label=\"Следующая страница вопросов\">→</button></div></aside><div class=\"st-test-main\"><div class=\"st-test-content\"><div class=\"st-test-context\"><span id=\"st-subject-label\"></span><span class=\"st-test-badge\" id=\"st-test-name\"></span></div><div class=\"st-test-progress\"><span id=\"st-question-number\"></span><span id=\"st-answer-count\"></span></div><div class=\"st-progress-track\" aria-hidden=\"true\"><span id=\"st-progress-fill\"></span></div><section id=\"st-question-area\" class=\"st-question-area\"></section></div></div></div></div><footer class=\"st-test-footer\"><div class=\"st-footer-inner\"><div class=\"st-footer-summary\"></div><div class=\"st-question-dots st-mobile-question-dots\" aria-label=\"Вопросы теста\"></div><div class=\"st-test-navigation\"><button class=\"st-test-back\" type=\"button\">← Назад</button><button class=\"st-test-next\" type=\"button\" disabled>Далее <span aria-hidden=\"true\">→</span></button></div></div></footer>");
dialog.querySelector('.st-test-scroll').append(dialog.querySelector('.st-test-footer'));
document.body.append(dialog);let closeTimer;
const sessions={},preferences={};let current=test.id,session=null,view='setup',closing=false,lastFocus=null,questionPage=0,lastShown=null;
const $=selector=>dialog.querySelector(selector.replace(/#(st-[\w-]+)/g,'#$1-'+test.id));
function setContent(element,html){element.innerHTML=html.replace(/(id|for|aria-describedby|aria-labelledby)="(st-[\w-]+)"/g,(_,attribute,value)=>attribute+'="'+value+'-'+test.id+'"');}
function reviewMarkup(){return '<div class="st-test-review">'+session.deck.map((q,i)=>{const a=session.answers[i];const labels=ids=>q.type==='text'?escapeHTML(ids[0]??'—'):q.options.filter(o=>ids.includes(o.id)).map(o=>escapeHTML(o.label)).join(', ');return '<section class="st-answer-feedback '+(a?.correct?'st-correct':'st-incorrect')+'"><h2>'+escapeHTML(q.text)+'</h2><strong>'+(a?(a.correct?'Верно':'Неверно'):'Без ответа')+'</strong><p>Ваш ответ: '+(a?labels(a.selected):'—')+'</p><p>Правильный ответ: '+labels(q.correct)+'</p>'+(q.explanation?'<p>'+escapeHTML(q.explanation)+'</p>':'')+'</section>';}).join('')+'</div>';}
const letters=['А','Б','В','Г','Д','Е'];
function openSetup(){session=sessions[current]??null;view='setup';lastFocus=document.activeElement;closing=false;dialog.classList.remove('st-closing');document.body.classList.add('st-test-active');renderSetup();if(!dialog.open)dialog.showModal();queueFit();}
function finishClose(){clearTimeout(closeTimer);dialog.close();document.body.classList.remove('st-test-active');dialog.classList.remove('st-closing');closing=false;lastFocus?.focus();}
function closeTest(){if(closing)return;closing=true;if(matchMedia('(prefers-reduced-motion:reduce)').matches){finishClose();return;}dialog.classList.add('st-closing');closeTimer=setTimeout(finishClose,320);}
$('.st-close-test').onclick=closeTest;dialog.addEventListener('cancel',event=>{event.preventDefault();closeTest();});
function context(){$('#st-subject-label').textContent=subjectTitle;$('#st-test-name').textContent=test.title;dialog.classList.toggle('st-is-setup',view==='setup');dialog.classList.toggle('st-is-result',view!=='setup'&&Boolean(session?.finished));}
function renderSetup(){context();const total=setupLimit(),pref=preferences[current]??{count:Math.min(attempt?.defaultCount??20,total),immediate:true};setContent($('#st-question-area'),'<div class="st-test-setup"><h1 id="st-test-title">Настройка теста</h1><p class="st-setup-intro">Выберите объём теста и режим проверки.</p><section class="st-setup-section"><div class="st-setup-section-head"><label for="st-question-limit">Количество вопросов</label><span>'+(attempt?'До ':'В банке ')+total+'</span></div><div class="st-count-row"><input id="st-question-limit" type="number" min="1" max="'+total+'" step="1" value="'+pref.count+'" inputmode="numeric" aria-describedby="st-count-hint"><span>из '+total+'</span></div><div class="st-count-presets">'+[...new Set([...(attempt?.sizes??[10,20,50]),total].filter(n=>n<=total))].map(count=>'<button type="button" data-count="'+count+'" aria-pressed="'+(pref.count===count)+'">'+(count===total&&!attempt?'Все '+total:count)+'</button>').join('')+'</div><p id="st-count-hint">От 1 до '+total+' вопросов. '+(attempt?'В одной попытке препараты не повторяются.':'Вопросы выбираются из банка случайно.')+'</p><p id="st-count-error" class="st-settings-error" role="status" hidden></p></section><section class="st-setup-section"><label class="st-feedback-toggle"><span><strong>Показывать правильность сразу</strong><small id="st-feedback-note">После нажатия «Проверить ответ».</small></span><input id="st-feedback-mode" type="checkbox" '+(pref.immediate?'checked':'')+' aria-describedby="st-feedback-note"></label></section><p class="st-setup-types">'+(attempt?escapeHTML(attempt.hint):test.questions.every(q=>q.type==='text')?'Введите название препарата самостоятельно. Названия тем и варианты ответа не показываются.':'Один или несколько ответов, задания с изображениями.')+'</p>'+(session&&!session.finished?'<button class="st-resume-test" type="button">Продолжить начатый тест · '+sessionSummary(session).answered+' / '+session.deck.length+'</button>':'')+'</div>');
 $('#st-question-limit').oninput=syncSetup;$('#st-feedback-mode').onchange=syncSetup;$('.st-count-presets').querySelectorAll('button').forEach(button=>button.onclick=()=>{$('#st-question-limit').value=button.dataset.count;syncSetup();});const resume=$('.st-resume-test');if(resume)resume.onclick=()=>{view='quiz';questionPage=Math.floor(session.index/50);renderQuiz();};syncSetup();
 addMarkedPractice($('.st-test-setup'),marked,()=>{
  const bank=banks[current].filter(q=>marked.has(q.id));
  if(attempt){
   const count=Math.min(setupLimit(),new Set(bank.map(q=>q.specimen)).size);
   launchTest(attempt.pick(bank,count),count);
  }else launchTest(bank,bank.length);
 });
 $('.st-test-scroll').scrollTop=0;queueFit();
}
function syncSetup(){const total=setupLimit(),value=$('#st-question-limit').value,valid=validateCount(value,total),immediate=$('#st-feedback-mode').checked;$('#st-question-limit').setAttribute('aria-invalid',String(!valid));$('#st-count-error').hidden=valid;$('#st-count-error').textContent=valid?'':'Введите целое число от 1 до '+total+'.';$('.st-count-presets').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(Number(value)===Number(button.dataset.count))));$('#st-feedback-note').textContent=immediate?'После нажатия «Проверить ответ».':'Правильность ответов будет показана после завершения теста.';if(valid)preferences[current]={count:Number(value),immediate};$('.st-footer-summary').innerHTML='<span class="st-setup-summary">'+(valid?Number(value)+' из '+total+' · случайная выборка':'Проверьте количество вопросов')+'</span>';$('.st-test-back').disabled=false;$('.st-test-back').textContent='← К предметам';$('.st-test-next').disabled=!valid;$('.st-test-next').innerHTML='Начать тест <span aria-hidden="true">→</span>';}
function launchTest(bank,count){lastShown=null;session=sessions[current]=createSession(bank,count,$('#st-feedback-mode').checked);view='quiz';questionPage=0;renderQuiz();}
function startTest(){
 const count=Number($('#st-question-limit').value);
 if(!validateCount(count,setupLimit()))return;
 const bank=banks[current];
 launchTest(attempt?attempt.pick(bank,count):bank,count);
}
function updateCounters(){const total=session.deck.length,summary=sessionSummary(session),selected=session.drafts.filter(a=>a.length).length;$('#st-question-number').textContent=session.finished?'Тест завершён':'Вопрос '+(session.index+1)+' из '+total;$('#st-answer-count').textContent=(session.immediate?'Проверено '+summary.answered:'Отвечено '+selected)+' / '+total;$('#st-progress-fill').style.width=(session.finished?100:session.index/total*100)+'%';}
function optionMarkup(q,option,index){const checked=session.drafts[session.index].includes(option.id),result=session.answers[session.index],feedback=session.immediate&&result;let status='';if(feedback&&result.expected.includes(option.id))status='st-correct';else if(feedback&&result.selected.includes(option.id))status='st-incorrect';return '<label class="st-answer-option '+(option.image?'st-image-option ':'')+status+'"><input type="'+(q.multiple?'checkbox':'radio')+'" name="answer" value="'+escapeHTML(option.id)+'" '+(checked?'checked':'')+' '+(feedback?'disabled':'')+'><span class="st-answer-letter">'+(letters[index]??String(index+1))+'</span>'+(option.image?'<img class="st-answer-image" src="'+escapeHTML(option.image)+'" alt="'+escapeHTML(option.alt)+'" loading="eager">':'')+'<span class="st-answer-label">'+escapeHTML(option.label)+'</span><span class="st-answer-check" aria-hidden="true">'+(status==='st-incorrect'?'×':'✓')+'</span></label>';}
function renderQuiz(){context();updateCounters();const host=$('#st-question-area');if(session.finished){const result=sessionSummary(session);setContent(host,'<div class="st-test-result"><h1 id="st-test-title">Тест завершён</h1><div class="st-result-score">'+result.correct+' / '+result.total+(test.subject==='histology'?' · '+Math.round(result.correct*100/result.total)+'%':'')+'</div><p>Правильных ответов: '+result.correct+'. Без ответа: '+result.unanswered+'.</p><div class="st-result-actions">'+(result.correct<result.total?'<button type="button" id="st-retry-mistakes">Прорешать ошибки · '+(result.total-result.correct)+'</button>':'')+'<button type="button" id="st-restart-test">Настроить новый тест</button><button type="button" id="st-return-subject">К предметам</button></div>'+reviewMarkup()+'</div>');if($('#st-retry-mistakes'))$('#st-retry-mistakes').onclick=()=>{const retry=retrySubjectMistakes(session);if(!retry)return;session=sessions[current]=retry;questionPage=0;view='quiz';renderQuiz();};$('#st-restart-test').onclick=()=>{view='setup';renderSetup();};$('#st-return-subject').onclick=closeTest;}else{const q=session.deck[session.index],feedback=session.immediate&&session.answers[session.index];setContent(host,'<div class="st-question-type">'+questionTypes[q.type]+'</div><h1 id="st-test-title">'+escapeHTML(q.text)+'</h1>'+(q.image?'<button type="button" class="st-question-image" aria-label="Увеличить изображение вопроса"><img src="'+escapeHTML(q.image)+'" alt="'+escapeHTML(q.imageAlt)+'"><span>Увеличить ↗</span></button>':'')+'<p class="st-answer-hint">'+(q.type==='text'?'Определите препарат по описанию и введите название':q.multiple?(test.subject==='histology'?'Выберите '+q.correct.length+' ответа':'Выберите все подходящие варианты'):'Выберите один ответ')+'</p>'+ (q.type==='text'?'<label class="st-drug-label" for="st-drug-answer">Название препарата</label><input class="st-drug-input" id="st-drug-answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" value="'+escapeHTML(session.drafts[session.index][0]??'')+'" '+(feedback?'disabled':'')+'>':'<fieldset class="st-test-answers '+(q.type==='pictures'?'st-image-answers':'')+'"><legend>Варианты ответа</legend>'+q.options.map((option,i)=>optionMarkup(q,option,i)).join('')+'</fieldset>')+(feedback?'<section class="st-answer-feedback '+(feedback.correct?'st-correct':'st-incorrect')+'" role="status"><strong>'+(feedback.correct?'Верно':'Неверно')+'</strong><p>'+(q.type==='text'?'Правильный ответ: '+escapeHTML(q.correct[0])+'. ':'')+escapeHTML(q.explanation)+'</p></section>':''));host.querySelectorAll('input').forEach(input=>{const update=()=>{chooseAnswer(session,input.value,q.type==='text'||input.checked);updateCounters();renderDots();syncQuizFooter();};if(q.type==='text'){input.oninput=update;input.onkeydown=event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();$('.st-test-next').click();}};}else input.onchange=update;});const imageButton=$('.st-question-image');if(imageButton)imageButton.onclick=()=>openPicture(q.image,q.imageAlt);}
 if(!session.finished){
  const question=session.deck[session.index];
  $('.st-question-type').append(questionStar(marksKey,marked,question.id));
  if(question.id!==lastShown){
   lastShown=question.id;
   attempt?.onQuestion?.(question);
  }
 }
 renderDots();syncQuizFooter();$('.st-test-scroll').scrollTop=0;queueFit();
}
function renderDots(){
 const pages=Math.ceil(session.deck.length/50);questionPage=Math.max(0,Math.min(questionPage,pages-1));
 const markup=(question,i)=>{let state=session.drafts[i].length?'st-answered':'';if(session.immediate&&session.answers[i])state+=' '+(session.answers[i].correct?'st-passed':'st-failed');return '<button type="button" data-question-type="'+question.type+'" aria-label="Вопрос '+(i+1)+': '+questionTypes[question.type]+'" '+(i===session.index&&!session.finished?'aria-current="step"':'')+' class="'+state+'">'+(i+1)+'</button>';};
 const desktop=$('.st-desktop-question-dots'),start=questionPage*50;desktop.innerHTML=session.deck.slice(start,start+50).map((q,i)=>markup(q,start+i)).join('');desktop.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>moveTo(start+i));
 const mobile=$('.st-mobile-question-dots'),oldLeft=mobile.scrollLeft;mobile.innerHTML=session.deck.map(markup).join('');mobile.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>moveTo(i));mobile.scrollLeft=oldLeft;
 const pager=$('.st-question-pages');pager.hidden=pages<=1;$('.st-page-count').textContent=(questionPage+1)+' / '+pages;$('.st-page-prev').disabled=questionPage===0;$('.st-page-next').disabled=questionPage===pages-1;
 $('.st-page-prev').onclick=()=>{if(questionPage>0){questionPage--;renderDots();queueFit();}};$('.st-page-next').onclick=()=>{if(questionPage<pages-1){questionPage++;renderDots();queueFit();}};
}
function syncQuizFooter(){const next=$('.st-test-next'),back=$('.st-test-back');next.disabled=session.finished||!session.drafts[session.index].length;next.innerHTML=(session.immediate&&!session.answers[session.index]?'Проверить ответ':session.index===session.deck.length-1?'Завершить':'Далее')+' <span aria-hidden="true">→</span>';back.textContent='← Назад';back.disabled=session.finished||session.index===0;}
function moveTo(index){if(session.finished)return;if(!session.immediate&&session.drafts[session.index].length)submitAnswer(session);session.index=index;questionPage=Math.floor(index/50);session.finished=false;renderQuiz();const strip=$(matchMedia('(max-width:760px)').matches?'.st-mobile-question-dots':'.st-desktop-question-dots');const active=strip.querySelector('[aria-current="step"]');active?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});}
$('.st-test-back').onclick=()=>{if(view==='setup'){closeTest();return;}if(session.index>0)moveTo(session.index-1);};
$('.st-test-next').onclick=()=>{if(view==='setup'){startTest();return;}if(!session.drafts[session.index].length)return;if(session.immediate&&!session.answers[session.index]){submitAnswer(session);renderQuiz();$(".st-answer-feedback")?.scrollIntoView({block:"nearest",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});return;}if(!session.answers[session.index])submitAnswer(session);if(session.index===session.deck.length-1){session.drafts.forEach((draft,i)=>{if(draft.length&&!session.answers[i])session.answers[i]=evaluateAnswer(session.deck[i],draft);});session.finished=true;renderQuiz();}else moveTo(session.index+1);};
let fitFrame;
function queueFit(){if(fitFrame!==undefined)return;fitFrame=requestAnimationFrame(()=>{fitFrame=undefined;fitLayout();});}
function fitLayout(){
 const main=$('.st-test-main'),content=$('.st-test-content');content.style.setProperty('--st-content-scale','1');
 if(matchMedia('(max-width:760px)').matches||session?.finished||content.querySelector('.st-question-image'))return;
 if(main.clientHeight<=0)return;
 const mainStyle=getComputedStyle(main),height=main.clientHeight-parseFloat(mainStyle.paddingTop)-parseFloat(mainStyle.paddingBottom);
 if(content.scrollHeight>height){let low=0,high=1;for(let i=0;i<10;i++){const scale=(low+high)/2;content.style.setProperty('--st-content-scale',String(scale));if(content.scrollHeight*scale<=height)low=scale;else high=scale;}content.style.setProperty('--st-content-scale',String(low));}
 const nav=$('.st-question-nav'),strip=$('.st-desktop-question-dots');
 if(view==='setup')return;
 const rows=Math.ceil(Math.min(50,session.deck.length-questionPage*50)/5),pager=$('.st-question-pages'),available=Math.max(1,nav.clientHeight-nav.querySelector('h2').offsetHeight-20-(pager.hidden?0:pager.offsetHeight+16)),gap=Math.min(7,Math.max(2,available/(rows*12)));
 const navStyle=getComputedStyle(nav),width=nav.clientWidth-parseFloat(navStyle.paddingLeft)-parseFloat(navStyle.paddingRight);
 const cell=Math.max(1,Math.min(34,(available-gap*(rows-1))/rows,(width-gap*4)/5));
 strip.style.gridTemplateColumns='repeat(5,'+cell+'px)';strip.style.gap=gap+'px';strip.style.setProperty('--st-nav-font',Math.min(13,cell*.46)+'px');
}
const fitObserver=typeof ResizeObserver==='function'?new ResizeObserver(queueFit):null;
fitObserver?.observe($('.st-test-main'));window.addEventListener('resize',queueFit);
const pictureDialog=document.createElement('dialog');
pictureDialog.className='st-picture-viewer';
pictureDialog.setAttribute('aria-label','Просмотр изображения');
pictureDialog.innerHTML='<button type="button" class="st-picture-close" aria-label="Закрыть изображение">×</button><div class="st-picture-viewport" tabindex="0" aria-label="Изображение: колёсико меняет масштаб, перетаскивание перемещает, двойной щелчок сбрасывает"><img alt="" draggable="false"></div><div class="st-picture-hint"><svg class="st-wheel-demo" viewBox="0 0 24 32" fill="none" aria-hidden="true"><rect x="3" y="1" width="18" height="28" rx="9" stroke="currentColor" stroke-width="1.5"/><path class="st-wheel-dot" d="M12 7v5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg><svg class="st-pinch-demo" viewBox="0 0 104 80" fill="none" aria-hidden="true"><path class="st-pinch-guide" d="m23 58 58-40" stroke="currentColor" stroke-opacity=".18" stroke-width="1.5" stroke-linecap="round"/><g class="st-pinch-left"><circle class="st-pinch-contact" cx="40" cy="38" r="10" stroke="currentColor" stroke-opacity=".55"/><path d="M34 63V39a6 6 0 0 1 12 0v24c0 7-12 7-12 0Z" fill="#24383d" stroke="currentColor" stroke-width="1.8"/><path d="M37 43v-4a3 3 0 0 1 6 0v4Z" fill="currentColor" fill-opacity=".35"/><circle cx="40" cy="38" r="2" fill="currentColor"/></g><g class="st-pinch-right"><circle class="st-pinch-contact" cx="64" cy="22" r="10" stroke="currentColor" stroke-opacity=".55"/><path d="M58 47V23a6 6 0 0 1 12 0v24c0 7-12 7-12 0Z" fill="#24383d" stroke="currentColor" stroke-width="1.8"/><path d="M61 27v-4a3 3 0 0 1 6 0v4Z" fill="currentColor" fill-opacity=".35"/><circle cx="64" cy="22" r="2" fill="currentColor"/></g></svg><span class="st-hint-desktop">Крутите колёсико, чтобы приблизить<small>Перетаскивайте фото · Двойной щелчок — сброс</small></span><span class="st-hint-touch">Разведите два пальца, чтобы приблизить<small>Сведите — уменьшить · Двигайте фото пальцем</small></span></div>';
document.body.append(pictureDialog);
const pictureViewport=pictureDialog.querySelector('.st-picture-viewport'),pictureImage=pictureViewport.querySelector('img');
let pictureZoom=1,pictureX=0,pictureY=0,pictureDrag=null;
function paintPicture(){
 const rect=pictureViewport.getBoundingClientRect(),ratio=pictureImage.naturalWidth/pictureImage.naturalHeight;
 const width=Math.min(rect.width,rect.height*ratio)||rect.width,height=width/ratio||rect.height;
 const limitX=Math.max(0,(width*pictureZoom-rect.width)/2),limitY=Math.max(0,(height*pictureZoom-rect.height)/2);
 pictureX=Math.max(-limitX,Math.min(limitX,pictureX));pictureY=Math.max(-limitY,Math.min(limitY,pictureY));
 pictureImage.style.transform='translate('+pictureX+'px,'+pictureY+'px) scale('+pictureZoom+')';
 pictureViewport.classList.toggle('st-picture-zoomed',pictureZoom>1);
}
function resetPicture(){pictureZoom=1;pictureX=pictureY=0;pictureDrag=null;pictureViewport.classList.remove('st-picture-dragging');paintPicture();}
function zoomPicture(next,x,y){
 const previous=pictureZoom;pictureZoom=Math.max(1,Math.min(5,next));
 const ratio=pictureZoom/previous;pictureX=x-(x-pictureX)*ratio;pictureY=y-(y-pictureY)*ratio;
 pictureDialog.classList.add('st-picture-used');paintPicture();
}
pictureImage.onload=resetPicture;
pictureViewport.addEventListener('wheel',event=>{
 event.preventDefault();const rect=pictureViewport.getBoundingClientRect();
 const delta=event.deltaY*(event.deltaMode===1?16:event.deltaMode===2?rect.height:1);
 zoomPicture(pictureZoom*Math.exp(-Math.max(-160,Math.min(160,delta))*.0025),event.clientX-rect.left-rect.width/2,event.clientY-rect.top-rect.height/2);
},{passive:false});
const picturePointers=new Map();let picturePinch=null;
function pinchState(){
 const [a,b]=[...picturePointers.values()],rect=pictureViewport.getBoundingClientRect();
 return {distance:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),x:(a.x+b.x)/2-rect.left-rect.width/2,y:(a.y+b.y)/2-rect.top-rect.height/2};
}
pictureViewport.addEventListener('pointerdown',event=>{
 if(event.button!==0)return;
 picturePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});pictureViewport.setPointerCapture(event.pointerId);
 if(picturePointers.size===2){picturePinch=pinchState();pictureDrag=null;return;}
 pictureDrag={id:event.pointerId,x:event.clientX,y:event.clientY,startX:pictureX,startY:pictureY};
 if(pictureZoom>1)pictureViewport.classList.add('st-picture-dragging');
});
pictureViewport.addEventListener('pointermove',event=>{
 if(!picturePointers.has(event.pointerId))return;
 picturePointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
 if(picturePointers.size===2){
  const next=pinchState();if(picturePinch){zoomPicture(pictureZoom*next.distance/picturePinch.distance,picturePinch.x,picturePinch.y);pictureX+=next.x-picturePinch.x;pictureY+=next.y-picturePinch.y;paintPicture();}picturePinch=next;return;
 }
 if(!pictureDrag||pictureDrag.id!==event.pointerId||pictureZoom<=1)return;
 pictureX=pictureDrag.startX+event.clientX-pictureDrag.x;pictureY=pictureDrag.startY+event.clientY-pictureDrag.y;paintPicture();
});
function endPictureDrag(event){
 picturePointers.delete(event.pointerId);picturePinch=null;pictureDrag=null;pictureViewport.classList.remove('st-picture-dragging');
 if(picturePointers.size===1){const [id,point]=[...picturePointers.entries()][0];pictureDrag={id,x:point.x,y:point.y,startX:pictureX,startY:pictureY};}
}
pictureViewport.addEventListener('pointerup',endPictureDrag);pictureViewport.addEventListener('pointercancel',endPictureDrag);pictureViewport.addEventListener('lostpointercapture',endPictureDrag);
pictureViewport.addEventListener('dblclick',resetPicture);
pictureViewport.addEventListener('keydown',event=>{
 if(['+','=','-','0'].includes(event.key)){event.preventDefault();if(event.key==='0')resetPicture();else zoomPicture(pictureZoom*(event.key==='-'?1/1.25:1.25),0,0);}
});
pictureDialog.querySelector('.st-picture-close').onclick=()=>pictureDialog.close();
pictureDialog.addEventListener('close',resetPicture);
window.addEventListener('resize',paintPicture);
function openPicture(source,alt){
 pictureDialog.classList.remove('st-picture-used');pictureImage.src=source;pictureImage.alt=alt;
 picturePointers.clear();picturePinch=null;pictureDialog.showModal();resetPicture();pictureViewport.focus({preventScroll:true});
}

return {open:openSetup,dispose(){clearTimeout(closeTimer);if(fitFrame!==undefined)cancelAnimationFrame(fitFrame);fitObserver?.disconnect();window.removeEventListener('resize',queueFit);window.removeEventListener('resize',paintPicture);pictureDialog.remove();dialog.remove();document.body.classList.remove('st-test-active');}};
}
