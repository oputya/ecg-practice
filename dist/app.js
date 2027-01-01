import {installEntryChoice} from './entry-choice.js?v=entry-20261108';
import {installDeveloperAccess} from './dev-access.js';
import {subjectsPage,mountSubjects} from './subjects.js';
import {buildRecordQuiz,createQuizSession,answerQuiz,moveQuiz,quizSummary,finishQuiz} from './quiz-bank.js';
import {hypertrophySections,hypertrophyBranches} from './hypertrophy.js';
import {recordQuestion} from './workspace-layout.js';
import {randomPathology,pathologyQuestion} from './pathology-quiz.js';
import {installPathologyAuras} from './filter-aura.js';
import {prepareWorkspaceMorph} from './workspace-morph.js';
import {installMotion,prepareSidebarMotion,revealSurface,prepareListMotion} from './ui-motion.js';
import {enhanceControls,syncControls} from './controls.js';
import {releases,testUpdate} from './releases.js';
import {icon,mountIcons} from './icons.js';
import {topics,records,bookRecords,theory,sources,questions} from './content.js';
import {EcgViewer} from './ecg-viewer.js';
import {pickRecord,evaluate} from './domain.js';
import {showAnalysis,setAnalysisRecord} from './analysis.js';
import {mountDescriptionPanel} from './description-panel.js';
import {mountConductionView} from './conduction-view.js';
import {parseRoute,navigationSection,filterRecords} from './navigation.js';
import {coronarySections,coronaryGuide,coronaryBranches} from './coronary.js';
import {conductionSections,conductionBranches} from './conduction.js';
import {rhythmSections,rhythmBranches} from './arrhythmias.js';
import {otherChapters} from './other-theory.js';
import {normalChapters} from './normal-theory.js';
import {esc,openDialog} from './ui.js';
const recordSections=topic=>topic==='ischemia'?coronarySections:topic==='rhythm'?rhythmSections:topic==='conduction'?conductionSections:topic==='hypertrophy'?hypertrophySections:{};
const recordBranches=topic=>topic==='ischemia'?coronaryBranches:topic==='conduction'?conductionBranches:topic==='hypertrophy'?hypertrophyBranches:topic==='rhythm'?rhythmBranches:{};
function theorySection(topic,section){
 const group=section.section,branch=section.branch;
 const examples=section.examples!==false&&group&&records.some(r=>r.topic===topic&&r.section===group&&(!branch||r.branch===branch));
 const href=`#/topics/${topic}?tab=examples&section=${group}${branch?'&branch='+branch:''}`;
 return `<section class="theory-section"><h2>${esc(section.title)}</h2><p>${esc(section.body)}</p>${examples?`<a class="theory-examples" href="${href}">${branch==='stages'?'Сравнить стадии на ЭКГ':branch?'ЭКГ с этими признаками':'ЭКГ этой группы'} →</a>`:''}<details class="source"><summary>Источник</summary><p>${esc(sources[section.source])}, с. ${esc(section.pages)}.</p>${section.reference?`<p>Уточнение критериев: <a href="${esc(section.reference.url)}" target="_blank" rel="noopener noreferrer">${esc(section.reference.title??section.reference.label)}</a>.</p>`:''}</details></section>`;
}
function revealCurrentFilter(nav){
 if(nav.hidden||!nav.clientWidth||nav.scrollWidth<=nav.clientWidth||typeof nav.scrollTo!=='function')return;
 const selected=nav.querySelector('[aria-current="page"], [aria-pressed="true"]');if(!selected)return;
 const area=nav.getBoundingClientRect(),item=selected.getBoundingClientRect();
 if(item.left<area.left||item.right>area.right)nav.scrollTo({left:Math.max(0,nav.scrollLeft+item.left-area.left),behavior:'instant'});
}
function normalReading(){
 return Object.entries(normalChapters).map(([chapter,title],i)=>{
  const sections=theory.normal.filter(s=>s.chapter===chapter);
  return `<details class="normal-chapter" ${i===0?'open':''}><summary><span>${esc(title)}</span><small>${sections.length} ${sections.length<5?'темы':'тем'}</small></summary><div class="normal-chapter-body">${sections.map(s=>theorySection('normal',s)).join('')}</div></details>`;
 }).join('');
}
function updateSubgroups(nav,topic,selected,attribute,onPick){
 const groups=recordSections(topic);nav.hidden=!Object.keys(groups).length;nav.setAttribute('aria-label','Подгруппы '+(topics.find(t=>t.id===topic)?.short??'темы'));
 if(nav.dataset.topic!==topic){nav.dataset.topic=topic;nav.innerHTML='<button '+attribute+'="" aria-pressed="true">Все варианты</button>'+Object.entries(groups).map(([id,title])=>'<button '+attribute+'="'+id+'" aria-pressed="false">'+esc(title)+'</button>').join('');
  nav.querySelectorAll('button').forEach(b=>b.onclick=()=>onPick(b.getAttribute(attribute)));
 }
 nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.getAttribute(attribute)===selected));revealCurrentFilter(nav);
}
const main=document.querySelector('main'),dialog=document.querySelector('#dialog'),pathologyDialog=document.querySelector('#pathology-dialog');
let viewer=null,activeRecord=null,question=null,selected=null,quizTopic=null,quizSection='',quizBranch='';
function updateBranches(nav,topic,section,branch,onPick){
 const branches=recordBranches(topic)[section]??{};nav.hidden=!Object.keys(branches).length;nav.setAttribute('aria-label','Варианты: '+(recordSections(topic)[section]??'тема'));const key=topic+':'+section;
 if(nav.dataset.key!==key){nav.dataset.key=key;nav.innerHTML=`<button data-branch="" aria-pressed="true">Все формы</button>${Object.entries(branches).map(([id,title])=>`<button data-branch="${id}" aria-pressed="false">${title}</button>`).join('')}`;nav.querySelectorAll('[data-branch]').forEach(b=>b.onclick=()=>onPick(b.dataset.branch));}
 nav.querySelectorAll('[data-branch]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.branch===branch));revealCurrentFilter(nav);
}
function classificationCaption(record){
 if(record.topic==='rhythm')return '<span class="record-classification">'+esc(rhythmSections[record.section]??'')+(record.branch?' · '+esc(rhythmBranches[record.section]?.[record.branch]??''):'')+'</span>';
 if(record.topic==='hypertrophy')return '<span class="record-classification">'+esc(hypertrophySections[record.section]??'')+(record.branch?' · '+esc(hypertrophyBranches[record.section]?.[record.branch]??''):'')+'</span>';
 if(record.topic==='conduction')return '<span class="record-classification">'+esc(conductionSections[record.section]??'')+(record.branch?' · '+esc(conductionBranches[record.section]?.[record.branch]??''):'')+'</span>';
 return record.topic==='ischemia'?`<span class="record-classification">${esc(coronaryBranches[record.section]?.[record.branch]??coronarySections[record.section]??'')} · ${esc(record.location??'')}</span><span class="record-leads">${esc(record.focusLeads??'')}${record.stage?' · '+esc(record.stage):''}</span>`:'';
}
function coronaryIntro(section){return section?`<div class="classification-intro"><h2>${coronaryGuide[section].title}</h2><p>${coronaryGuide[section].description}</p>${section==='necrosis'?'<p>Примеры без Q имеют заданный учебный контекст: по одной форме ЭКГ слой некроза не определяется.</p>':''}</div>`:'';}
function home(){activeRecord=records.find(r=>r.id==='ecg-01');return workspace(activeRecord);}
function topicsPage(){return `<div class="page-heading"><div><p class="eyebrow">Учебник</p><h1>Теория ЭКГ</h1><p class="muted">От основ к нарушениям ритма и проводимости.</p></div></div><section class="topic-panel panel"><div class="topic-list">${topics.map((t,i)=>`<a class="topic-link" href="#/${t.id==='final'?'practice/final':'topics/'+t.id}"><span class="index">${String(i+1).padStart(2,'0')}</span><strong>${t.title}</strong></a>`).join('')}</div></section>`;}
function libraryPage(){return `<div class="page-heading"><h1>Записи ЭКГ</h1><span class="muted small">${records.length} примеров · 12 отведений</span></div><nav class="catalog-tabs" aria-label="Темы записей"><button data-topic="" aria-pressed="true">Все</button>${topics.filter(t=>t.id!=='final'&&!t.theoryOnly).map(t=>`<button data-topic="${t.id}" aria-pressed="false">${t.id==='ischemia'?'ИБС':t.short}</button>`).join('')}</nav><div class="library-tools"><input id="record-search" aria-label="Поиск записей" type="search" placeholder="Найти запись или признак…"><details class="catalog-settings"><summary>Фильтры</summary><div class="catalog-filters"><label>Тема<select id="catalog-topic"><option value="">Все темы</option>${topics.filter(t=>t.id!=='final'&&!t.theoryOnly).map(t=>`<option value="${t.id}">${t.short}</option>`).join('')}</select></label><label>Источник<select id="catalog-group"><option value="">Все примеры</option><option value="model">Учебные модели</option><option value="clinical">Записи пациентов</option></select></label></div></details></div><nav class="coronary-tabs" hidden aria-label="Признаки ИБС"><button data-section="" aria-pressed="true">Все варианты</button>${Object.entries(coronarySections).map(([id,title])=>`<button data-section="${id}" aria-pressed="false">${title}</button>`).join('')}</nav><nav class="classification-branches" hidden aria-label="Формы изменений ИБС"></nav><div id="catalog-classification"></div><p class="catalog-note" id="catalog-count">${records.length} записей. Учебные модели и реальные записи PTB-XL.</p><div id="catalog-list">${recordList()}</div><details class="book-archive"><summary>Иллюстрации из учебников</summary><p class="muted">Сканы сохранены для сравнения с источником. Наложение линий и неизвестная шкала ограничивают измерения.</p>${recordList(null,bookRecords)}</details>`;}
function bindCatalog(){
 const input=document.querySelector('#record-search');if(!input)return;const topic=document.querySelector('#catalog-topic'),group=document.querySelector('#catalog-group');let section='',branch='';
 const pickSection=value=>{section=value;branch='';refresh();};
 const refresh=()=>{
  const list=filterRecords(records,{topic:topic.value,group:group.value,search:input.value,section,branch});
  document.querySelector('#catalog-list').innerHTML=recordList(null,list);
  document.querySelector('#catalog-count').textContent=list.length+' записей';
  document.querySelector('#catalog-classification').innerHTML=topic.value==='ischemia'?coronaryIntro(section):'';
  updateSubgroups(document.querySelector('.coronary-tabs'),topic.value,section,'data-section',pickSection);
  updateBranches(document.querySelector('.classification-branches'),topic.value,section,branch,value=>{branch=value;refresh();});
  main.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===topic.value));syncControls(main);
 };
 input.oninput=refresh;topic.onchange=()=>{section='';branch='';refresh();};group.onchange=refresh;
 main.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{topic.value=b.dataset.topic;topic.onchange();});refresh();
}


function topicPage(id,tab,section='',branch=''){const t=topics.find(x=>x.id===id);if(!t)return notFound();if(t.theoryOnly)return `<a class="back" href="#/topics">Все темы</a><div class="page-heading"><h1>${esc(t.title)}</h1></div><article class="reading">${Object.entries(otherChapters).map(([chapter,title],i)=>`<details class="normal-chapter" ${i===0?'open':''}><summary><span>${esc(title)}</span></summary><div class="normal-chapter-body">${theory[id].filter(s=>s.chapter===chapter).map(s=>theorySection(id,s)).join('')}</div></details>`).join('')}</article>`;const groups=recordSections(id),active=Object.hasOwn(groups,section)?section:'';const activeBranch=active&&Object.hasOwn(recordBranches(id)[active]??{},branch)?branch:'';const suffix=(active?'&section='+active:'')+(activeBranch?'&branch='+activeBranch:'');const subgroup=['rhythm','ischemia','conduction','hypertrophy'].includes(id)?`<nav class="topic-subgroups" aria-label="Подгруппы темы">${[['','Все'],...Object.entries(groups)].map(([value,label])=>`<a href="#/topics/${id}?tab=${tab}${value?'&section='+value:''}" ${value===active?'aria-current="page"':''}>${label}</a>`).join('')}</nav>`:'';return `<a class="back" href="#/topics">Все темы</a><div class="page-heading"><h1>${t.title}</h1></div><nav class="tabs" aria-label="Раздел темы">${[['theory','Теория'],['examples','ЭКГ'],['tests','Тесты']].map(([v,l])=>`<a href="#/topics/${id}?tab=${v}${suffix}" ${tab===v?'aria-current="page"':''}>${l}</a>`).join('')}</nav>${subgroup}${id==='ischemia'?coronaryIntro(active):''}${Object.keys(recordBranches(id)[active]??{}).length?`<nav class="topic-subgroups" aria-label="Варианты группы">${[['','Все формы'],...Object.entries(recordBranches(id)[active]??{})].map(([value,title])=>`<a href="#/topics/${id}?tab=${tab}&section=${active}${value?'&branch='+value:''}" ${value===activeBranch?'aria-current="page"':''}>${title}</a>`).join('')}</nav>`:''}${tab==='examples'?recordList(id,records.filter(r=>(!active||r.section===active)&&(!activeBranch||r.branch===activeBranch))):tab==='tests'?`<div class="panel">${records.some(r=>r.topic===id)?`<h2>Распознавание по ЭКГ</h2><p class="muted">Выберите ответ и сравните признаки на записи.</p><a class="button primary" href="#/practice/test?topic=${id}${suffix}">Открыть тест</a>`:'<h2>Задания готовятся</h2><p class="muted">Для этой темы пока нет проверенных заданий по записям.</p>'}</div>`:`<article class="reading">${id==='normal'?normalReading():(theory[id]??[]).filter(s=>!(active&&s.overview)&&(!active||s.section===active||(!s.section&&(id!=='ischemia'||s.overview)))&&(!activeBranch||!s.branch||s.branch===activeBranch)).map(s=>theorySection(id,s)).join('')}<a class="button primary" href="#/topics/${id}?tab=examples${suffix}">ЭКГ по теме</a></article>`}`;}
function recordList(topic,collection=records){const list=collection.filter(r=>!topic||r.topic===topic);return list.length?`<div class="records">${list.map(r=>`<a class="record-item panel" href="#/ecg?id=${r.id}"><div><span class="record-badge ${r.digital?'clinical':''}">${r.digital?'PTB-XL · запись пациента':r.archive?'Иллюстрация':'Учебная модель'}</span><h2>${esc(r.label)}</h2><p>${esc(topics.find(t=>t.id===r.topic)?.short)}</p>${classificationCaption(r)}<span class="muted small">${r.leads?'12 отведений':'Фрагмент'}${r.calibration?' · с / мВ':''}</span></div><span class="record-open">Смотреть →</span></a>`).join('')}</div>`:'<div class="panel empty"><h2>Подходящих записей нет</h2><p>Измените тему или поисковый запрос.</p></div>';}
function practice(){return `<div class="page-heading"><div><h1>Тесты по ЭКГ</h1><p class="muted">Выберите тему</p></div><a class="button primary" href="#/practice/test">Все темы</a></div><div class="practice-topics">${topics.filter(t=>records.some(r=>r.topic===t.id)).map(t=>`<a class="practice-topic" href="#/practice/test?topic=${t.id}"><span class="practice-topic-copy"><strong>${t.id==='ischemia'?'ИБС':esc(t.short)}</strong><span class="muted">${records.filter(r=>r.topic===t.id).length} ЭКГ</span></span><span class="practice-topic-art" aria-hidden="true">${t.id==='normal'?icon('normal'):'<span class=\"'+({hypertrophy:'hypertrophy-menu-icon',ischemia:'coronary-menu-icon',conduction:'blockade-menu-icon',rhythm:'arrhythmia-menu-icon'})[t.id]+'\"></span>'}</span></a>`).join('')}</div>`;}

function workspace(record,{test=false}={}){
 return `<div class="workspace-layout ${test?'panel-open panel-test':''}"><div class="workspace-fit-budget" aria-hidden="true"></div><section class="ecg-viewer" id="viewer"></section><aside class="record-workspace" aria-label="Работа с ЭКГ"><div class="record-actions"><div class="record-actions-left"><button type="button" class="record-action" data-record-action="theory" aria-controls="record-panel" aria-pressed="false">${icon('book')}<span>ТЕОРИЯ</span></button><button type="button" class="record-action" data-record-action="conduction" aria-controls="record-panel" aria-pressed="false"><span class="conduction-heart-icon" aria-hidden="true"></span><span>Проводящая система</span></button></div><div class="record-actions-right"><button type="button" class="record-action" data-record-action="description" aria-controls="record-panel" aria-pressed="false">${icon('panel')}<span>ОПИСАНИЕ</span></button><button type="button" class="record-action" data-record-action="test" aria-controls="record-panel" aria-pressed="${test}">${icon('clipboard')}<span>ТЕСТ</span><span class="test-new-badge" aria-hidden="true">НОВОЕ</span></button></div></div><section id="record-panel" class="record-panel" aria-live="polite" tabindex="-1" ${test?'':'hidden'}>${test?'<div class="record-panel-head"><h2>Тест</h2><button class="icon-button" data-close-record-panel aria-label="Закрыть тест">'+icon('close')+'</button></div><div id="quiz"></div>':''}</section></aside></div>`;
}
let recordPanelMode=null,disposeConduction=()=>{};
let outsidePress=null,outsideDragged=false;
document.addEventListener('pointerdown',e=>{outsidePress={x:e.clientX,y:e.clientY};outsideDragged=false;},{capture:true});
document.addEventListener('pointerup',e=>{outsideDragged=!!outsidePress&&Math.hypot(e.clientX-outsidePress.x,e.clientY-outsidePress.y)>5;outsidePress=null;},{capture:true});
document.addEventListener('pointercancel',()=>{outsidePress=null;outsideDragged=true;},{capture:true});
document.addEventListener('click',e=>{
 if(!recordPanelMode||e.target.closest('.record-panel')||e.target.closest('[data-record-action]')||e.target.closest('.ecg-player')||e.target.closest('.measurement-bar')||(e.detail!==0&&outsideDragged))return;
 closeRecordPanel({restoreFocus:false});
},{capture:true});
const quizSessions=new Map();let quizSession=null,quizMode='record';
function renderTestChoice(body){
 viewer.endQuiz();quizMode='record';viewer.showTitle=true;
 body.innerHTML='<div class="test-mode-choice"><p class="eyebrow">Два режима</p><h2>Выберите режим теста</h2><button type="button" class="test-mode-button test-mode-record" data-test-mode="record"><strong>Тест по конкретной ЭКГ</strong><span>Вопросы по текущей записи: признаки, измерения и заключение.</span></button><button type="button" class="test-mode-button test-mode-pathology" data-test-mode="pathology"><strong>Тест на патологию</strong><span>Случайная ЭКГ без подсказки диагноза. Определите патологию по записи.</span></button></div>';
 body.querySelector('.test-mode-record').onclick=()=>{quizMode='record';body.innerHTML='<div id="quiz"></div>';viewer.beginQuiz();viewer.q('.viewer-title').textContent='ЭКГ для теста';useQuiz(activeRecord);renderQuiz();};
 body.querySelector('.test-mode-pathology').onclick=startPathologyQuiz;
}
function startPathologyQuiz(){
 const record=randomPathology(records,activeRecord?.id);if(!record)return;
 disposeConduction();disposeConduction=()=>{};viewer?.destroy();activeRecord=record;quizMode='pathology';
 quizSession=createQuizSession([pathologyQuestion(record,records)]);
 main.innerHTML=workspace(record,{test:true});viewer=new EcgViewer(main.querySelector('#viewer'),record,{showTitle:false,autoplay:false});
 bindWorkspace();viewer.beginQuiz();renderQuiz();
 viewer.q('.viewer-title').textContent='Определите патологию на ЭКГ';
 document.querySelectorAll('[data-pathology]').forEach(button=>button.setAttribute('aria-pressed','false'));
}
function useQuiz(record){if(!quizSessions.has(record.id))quizSessions.set(record.id,createQuizSession(buildRecordQuiz(record,records,questions)));quizSession=quizSessions.get(record.id);}
function closeRecordPanel({restoreFocus=true}={}){
 const panel=main.querySelector('.record-panel');if(!panel)return;
 const morph=prepareWorkspaceMorph(main.querySelector('.workspace-layout'),null);
 const action=[...main.querySelectorAll('[data-record-action]')].find(b=>b.dataset.recordAction===recordPanelMode);
 disposeConduction();disposeConduction=()=>{};
 if(quizMode==='pathology'){viewer.showTitle=true;quizMode='record';}
 viewer.endQuiz();panel.hidden=true;main.querySelector('.workspace-layout').classList.remove('panel-open','panel-theory','panel-conduction','panel-description','panel-test');main.querySelectorAll('[data-record-action]').forEach(b=>{b.hidden=false;b.setAttribute('aria-pressed','false');});recordPanelMode=null;
 if(viewer.showTitle)viewer.q('.viewer-title').textContent=activeRecord.id==='ecg-01'?'Нормальная ЭКГ':activeRecord.label;
 viewer.applyZoom();morph();if(restoreFocus)action?.focus();
}
function openRecordPanel(mode){
 if(recordPanelMode===mode){closeRecordPanel();return;}
 disposeConduction();disposeConduction=()=>{};
 const morph=prepareWorkspaceMorph(main.querySelector('.workspace-layout'),mode);
 if(mode==='test')viewer.endQuiz();else{viewer.endQuiz();if(!['theory','conduction'].includes(mode))viewer.showAll();}recordPanelMode=mode;
 const panel=main.querySelector('.record-panel');panel.hidden=false;const layout=main.querySelector('.workspace-layout');layout.classList.remove('panel-theory','panel-conduction','panel-description','panel-test');layout.classList.add('panel-open','panel-'+mode);main.querySelectorAll('[data-record-action]').forEach(b=>{b.hidden=true;b.setAttribute('aria-pressed',b.dataset.recordAction===mode);});
 panel.innerHTML=`<div class="record-panel-head"><h2>${mode==='test'?'Тест':mode==='theory'?'Теория':mode==='conduction'?'Проводящая система':'Описание'}</h2><button class="icon-button" data-close-record-panel aria-label="Закрыть ${mode==='test'?'тест':mode==='theory'?'теорию':mode==='conduction'?'проводящую систему':'описание'}">${icon('close')}</button></div><div class="record-panel-body"></div>`;
 panel.querySelector('[data-close-record-panel]').onclick=closeRecordPanel;
 const body=panel.querySelector('.record-panel-body');
 if(mode==='description'){
  viewer.q('.viewer-title').textContent='ЭКГ для описания';
  mountDescriptionPanel(body,activeRecord);
  const source=document.createElement('button');source.type='button';source.className='description-source';source.setAttribute('data-source-info','');source.textContent='О записи';source.onclick=showInfo;
  body.querySelector('.description-context').append(source);
 }else if(mode==='theory'){
  if(viewer.showTitle)viewer.q('.viewer-title').textContent=activeRecord.id==='ecg-01'?'Нормальная ЭКГ':activeRecord.label;
  body.innerHTML=`<h3>${esc(activeRecord.diagnosis)}</h3><p>${esc(activeRecord.explanation)}</p>${activeRecord.limitations?`<p class="muted small">${esc(activeRecord.limitations)}</p>`:''}<button class="button quiet" data-source-info>О записи и источнике</button><a class="button quiet" href="#/topics/${activeRecord.topic}${['rhythm','ischemia','conduction','hypertrophy'].includes(activeRecord.topic)&&activeRecord.section?'?section='+activeRecord.section+(activeRecord.branch?'&branch='+activeRecord.branch:''):''}">Теория по теме</a>`;
  body.querySelector('[data-source-info]').onclick=showInfo;
 }else if(mode==='conduction'){
  if(viewer.showTitle)viewer.q('.viewer-title').textContent=activeRecord.id==='ecg-01'?'Нормальная ЭКГ':activeRecord.label;
  disposeConduction=mountConductionView(body,activeRecord,viewer);
 }else{
  renderTestChoice(body);
 }
 viewer.applyZoom();morph();panel.focus?.();
}

function versionsPage(){return `<div class="page-heading"><h1>Версии</h1></div><div class="release-list"><article class="release"><header><span class="release-version">Обновление тестов</span><time datetime="${testUpdate.date}">${testUpdate.date.split('-').reverse().join('.')}</time></header><p>${esc(testUpdate.text)}</p></article>${releases.map((r,i)=>`<article class="release"><header><span class="release-version">${esc(r.version)}</span>${i===0?'<span class="release-current">Текущая</span>':''}<time datetime="${r.date}">${new Intl.DateTimeFormat('ru',{day:'numeric',month:'long',year:'numeric',timeZone:'Asia/Tomsk'}).format(new Date(r.date+'T12:00:00+07:00'))}</time></header>${r.changes.map(c=>`<p>${esc(c)}</p>`).join('')}</article>`).join('')}</div>`;}

let disposePathologyAuras=()=>{};
function openPathologies(initial='all'){
 disposePathologyAuras();
 let topic=initial,section='',branch='';
 const categories=[['all','Все'],['normal','Норма'],['conduction','Блокады'],['rhythm','Аритмии'],['hypertrophy','Гипертрофия'],['ischemia','ИБС']];
 pathologyDialog.innerHTML=`<div class="dialog-head"><div><p class="eyebrow">Выбор ЭКГ</p><h2 id="pathology-title">${categories.find(([id])=>id===topic)?.[1]??'Все записи'}</h2></div><button class="icon-button" data-pathology-close aria-label="Закрыть выбор ЭКГ">${icon('close')}</button></div><nav class="pathology-tabs" aria-label="Группы ЭКГ">${categories.map(([id,title])=>`<button data-pathology-tab="${id}" aria-pressed="${id===topic}">${title}</button>`).join('')}</nav><input id="pathology-search" type="search" autofocus aria-label="Поиск в выбранной группе" placeholder="Название или признак…"><nav class="pathology-subgroups" aria-label="Варианты ИБС" hidden><button data-pathology-subgroup="" aria-pressed="true">Все варианты</button>${Object.entries(coronarySections).map(([id,title])=>`<button data-pathology-subgroup="${id}" aria-pressed="false">${title}</button>`).join('')}</nav><nav class="classification-branches" hidden aria-label="Формы изменений ИБС"></nav><div id="pathology-classification"></div><p class="muted small" id="pathology-count"></p><div id="pathology-list"></div>`;
 const search=pathologyDialog.querySelector('#pathology-search');
 const refresh=()=>{
  const animateList=pathologyDialog.open?prepareListMotion(pathologyDialog.querySelector('#pathology-list')):()=>{};
  const list=filterRecords(records,{topic:topic==='all'?'':topic,section,branch,search:search.value});
  pathologyDialog.querySelector('#pathology-title').textContent=categories.find(([id])=>id===topic)[1];
  updateSubgroups(pathologyDialog.querySelector('.pathology-subgroups'),topic,section,'data-pathology-subgroup',value=>{section=value;branch='';refresh();});
  updateBranches(pathologyDialog.querySelector('.classification-branches'),topic,section,branch,value=>{branch=value;refresh();});
  pathologyDialog.querySelector('#pathology-classification').innerHTML=topic==='ischemia'?coronaryIntro(section):'';
  pathologyDialog.querySelector('#pathology-count').textContent=list.length+' записей';
  pathologyDialog.querySelectorAll('[data-pathology-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pathologyTab===topic));
  pathologyDialog.querySelectorAll('[data-pathology-subgroup]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pathologySubgroup===section));
  pathologyDialog.querySelector('#pathology-list').innerHTML=list.length?`<div class="pathology-records">${list.map(r=>`<a class="pathology-record" href="#/ecg?id=${r.id}" data-pick-record="${r.id}" ${activeRecord?.id===r.id?'aria-current="true"':''}><div><h3>${esc(r.label)}</h3><span class="muted small">${r.digital?'PTB-XL · пациент':recordSections(r.topic)[r.section]??'Учебная модель'}</span>${classificationCaption(r)}</div><span class="record-status record-magnifier" aria-hidden="true" title="Открыть ЭКГ">${icon('search')}</span><span class="sr-only">${activeRecord?.id===r.id?'Текущая ЭКГ. ':''}Открыть запись</span></a>`).join('')}</div>`:'<p class="empty">Подходящих записей нет. Измените поиск.</p>';
  pathologyDialog.querySelectorAll('[data-pick-record]').forEach(a=>a.onclick=e=>{e.preventDefault();pathologyDialog.close();location.hash='/ecg?id='+a.dataset.pickRecord;});
  animateList();
 };
 search.oninput=refresh;
 pathologyDialog.querySelectorAll('[data-pathology-tab]').forEach(b=>b.onclick=()=>{topic=b.dataset.pathologyTab;section='';branch='';search.value='';refresh();});
 pathologyDialog.querySelectorAll('[data-pathology-subgroup]').forEach(b=>b.onclick=()=>{section=b.dataset.pathologySubgroup;refresh();});
 pathologyDialog.querySelector('[data-pathology-close]').onclick=()=>pathologyDialog.close();
 refresh();disposePathologyAuras=installPathologyAuras(pathologyDialog);if(!pathologyDialog.open){pathologyDialog.showModal();revealSurface(pathologyDialog);}
}

function showInfo(){const r=activeRecord;openDialog('О записи',`<p>${esc(r.kind)}. ${esc(r.limitations??'')}</p>${r.digital?`<p>Wagner et al., PTB-XL 1.0.3 · запись ${esc(r.pages)}. 500 Гц; 10 секунд; оригинальные отсчёты АЦП переведены в мВ по усилению и нулю каждого канала. Без сглаживания и удаления помех.</p><details><summary>Исходная аннотация</summary><p>${esc(r.report)}</p><p>${esc(r.codes)}</p>${Object.entries(r.sourceNoise??{}).map(([key,value])=>`<p>${esc({baseline_drift:'Дрейф изолинии',static_noise:'Постоянные помехи',burst_noise:'Эпизоды помех',electrodes_problems:'Контакт электродов'}[key])}: ${esc(value)}.</p>`).join('')}</details><a class="button" href="https://physionet.org/content/ptb-xl/1.0.3/" target="_blank" rel="noopener">Источник: PTB-XL ↗</a><p class="small muted">CC BY 4.0 · <a href="./licenses/PTB-XL.txt" target="_blank">Атрибуция и лицензия</a></p>`:r.generated?`<p>Генератор задаёт предсердные и желудочковые события либо непрерывную активность в секундах и мВ. ${r.source==='murashko'?'Основа признаков: '+esc(sources.murashko)+', с. '+esc(r.pages)+(r.figure?', рис. '+esc(r.figure):'')+'.':''} 500 отсчётов в секунду; 8 секунд; отведения синхронны. Конечностные отведения связаны формулами Эйнтховена и Гольдбергера. Грудные формы заданы учебными шаблонами.</p><span class="muted small">Конструктор · Coming soon</span><p class="small muted">Основа признаков: учебные материалы раздела «Теория» и ${r.topic==='ischemia'?'<a href="https://abccardiol.org/wp-content/uploads/2022/10/Revista_ABC_11904_ingles.x74770.pdf" target="_blank" rel="noopener">Рекомендации по интерпретации ЭКГ, 2022</a>':'<a href="https://www.msdmanuals.com/professional/cardiovascular-disorders/specific-cardiac-arrhythmias/bundle-branch-block-and-fascicular-block" target="_blank" rel="noopener">MSD Manual</a>'}. Модель не воспроизводит электрофизиологию отдельного пациента.</p>`:`<p>Вектор передаёт контур линии иллюстрации; увеличение не восстанавливает детали скана. Разные отведения не считаются синхронными. Измерения возможны только при известной шкале.</p><p>${esc(sources[r.source])}, с. ${esc(r.pages)}.</p>`}`);}
function showLibrary(){viewer?.pause();openDialog('Записи',`<label class="field-label" for="topic-filter">Тема</label><select id="topic-filter" class="field"><option value="">Все темы</option>${topics.filter(t=>t.id!=='final'&&!t.theoryOnly).map(t=>`<option value="${t.id}">${t.short}</option>`).join('')}</select><div id="library-list">${recordList()}</div>`);dialog.querySelector('#topic-filter').onchange=e=>{dialog.querySelector('#library-list').innerHTML=recordList(e.target.value);};}
function renderQuiz(){
 const host=main.querySelector('#quiz');if(!host||!quizSession)return;
 const session=quizSession,summary=quizSummary(session);
 if(session.finished){
  host.innerHTML='<div class="quiz-result"><p class="eyebrow">Тест завершён</p><h2>'+summary.correct+' / '+summary.total+'</h2><p>Отвечено: '+summary.answered+' из '+summary.total+'.</p><p>'+esc(activeRecord.label)+'</p><button class="button primary" data-review>Разобрать ответы</button><button class="button quiet" data-next-record>Следующая ЭКГ</button></div>';
  host.querySelector('[data-review]').onclick=()=>{session.finished=false;session.index=0;renderQuiz();};
  host.querySelector('[data-next-record]').onclick=()=>quizMode==='pathology'?startPathologyQuiz():nextQuestion(quizTopic??activeRecord.topic,quizSection,quizBranch);return;
 }
 const q=session.deck[session.index],saved=session.answers[session.index];
 host.innerHTML='<div class="quiz-progress"><span>Номер вопроса</span><strong><b>'+(session.index+1)+'</b> / '+session.deck.length+'</strong><div class="quiz-steps" aria-label="Прогресс теста">'+session.deck.map((_,i)=>'<span class="'+(i===session.index?'current':session.answers[i]?'answered':'')+'"></span>').join('')+'</div></div><p class="eyebrow quiz-context">'+esc(q.context)+'</p><h2>'+esc(q.prompt)+'</h2><div class="options">'+q.options.map(o=>'<button class="option" data-option="'+o.id+'" data-record-option="'+o.id+'" aria-pressed="'+(saved===o.id)+'">'+esc(o.label)+'</button>').join('')+'</div><div class="feedback" aria-live="polite"></div><div class="quiz-navigation"><button class="button quiet" data-back '+(session.index===0?'disabled':'')+'>Назад</button><button class="button primary" data-next '+(!saved?'disabled':'')+'>'+(session.index===session.deck.length-1?'Итог':'Далее')+'</button><button class="button quiet" data-finish>Завершить</button></div>';
 if(saved){const result=evaluate(saved,q);host.querySelectorAll('[data-option]').forEach(b=>{b.disabled=true;if(q.options.find(o=>o.id===b.dataset.option)?.correct)b.classList.add('correct');else if(b.dataset.option===saved)b.classList.add('incorrect');});host.querySelector('.feedback').innerHTML='<h3>'+(result.status==='correct'?'Верно':'Неверно')+'</h3><p>'+esc(result.message)+'</p><details class="quiz-source"><summary>Источник вопроса</summary><p>'+esc(sources.murashko)+', с. '+esc(q.pages)+'. Адаптированный вопрос; числа учебной модели описывают её сигнал.</p></details>';}
 if(saved&&quizMode==='pathology')host.querySelector('.quiz-source p').textContent=activeRecord.digital?'Источник: PTB-XL, оригинальная аннотация записи.':(sources[activeRecord.source]??sources.murashko)+', с. '+(activeRecord.pages??'—')+'. Учебная модель.';
 host.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{if(answerQuiz(session,b.dataset.option)){viewer.showAll();renderQuiz();host.querySelectorAll('[data-option]').forEach(o=>{if(o.dataset.option===session.answers[session.index])o.focus?.();});}});
 host.querySelector('[data-back]').onclick=()=>{if(moveQuiz(session,-1))renderQuiz();};
 if(quizMode==='pathology')host.querySelector('[data-next]').textContent='Следующая ЭКГ';
 host.querySelector('[data-next]').onclick=()=>{if(quizMode==='pathology'){if(saved)startPathologyQuiz();return;}if(session.index===session.deck.length-1){finishQuiz(session);renderQuiz();}else if(moveQuiz(session,1))renderQuiz();};
 host.querySelector('[data-finish]').onclick=()=>{finishQuiz(session);renderQuiz();};
}
function nextQuestion(topic,section='',branch=''){
 quizMode='record';
 const record=pickRecord(filterRecords(records,{section,branch}),topic,activeRecord?.id);
 if(!record){main.innerHTML='<div class="empty"><h1>В этой теме нет записей</h1><a class="button" href="#/practice">Выбрать тему</a></div>';return;}
 disposeConduction();disposeConduction=()=>{};selected=null;activeRecord=record;useQuiz(record);viewer?.destroy();
 main.innerHTML=workspace(activeRecord,{test:true});viewer=new EcgViewer(document.querySelector('#viewer'),activeRecord,{showTitle:false,autoplay:false});bindWorkspace();viewer.beginQuiz();renderQuiz();
}

function bindWorkspace(){recordPanelMode=main.querySelector('#quiz')?'test':null;main.querySelectorAll('[data-record-action]').forEach(b=>{b.hidden=!!recordPanelMode;b.onclick=()=>openRecordPanel(b.dataset.recordAction);});const close=main.querySelector('[data-close-record-panel]');if(close)close.onclick=closeRecordPanel;setAnalysisRecord(activeRecord);main.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{switch(b.dataset.action){case'analysis':viewer.showAll();showAnalysis();break;case'library':showLibrary();break;case'info':showInfo();break;case'random':{const r=pickRecord(records,null,activeRecord?.id);location.hash='/ecg?id='+r.id;break;}}});}
const sidebarMedia=matchMedia('(max-width:760px)');
function setSidebar(open){
 const animateSidebar=prepareSidebarMotion(document.querySelector('.app-sidebar'));
 document.querySelector('body').classList.toggle('sidebar-collapsed',!open);
 const toggle=document.querySelector('.sidebar-toggle');toggle.setAttribute('aria-expanded',String(open));toggle.innerHTML=icon(open?'close':'menu');toggle.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
 document.querySelector('.sidebar-backdrop').hidden=!open;
 document.querySelector('.app-sidebar').inert=!open;
 main.inert=open;
 animateSidebar();
}
function setupSidebar(){
 const toggle=document.querySelector('.sidebar-toggle');document.querySelector('.sidebar-menu').open=true;
 setSidebar(false);
 toggle.onclick=()=>{setSidebar(toggle.getAttribute('aria-expanded')!=='true');toggle.focus?.();};
 document.querySelector('.sidebar-backdrop').onclick=()=>{setSidebar(false);toggle.focus?.();};
 sidebarMedia.addEventListener?.('change',()=>setSidebar(false));
 document.querySelectorAll('.app-sidebar a').forEach(a=>a.addEventListener('click',()=>setSidebar(false)));
 document.addEventListener('keydown',e=>{
  if(toggle.getAttribute('aria-expanded')!=='true')return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation?.();setSidebar(false);toggle.focus?.();}
  if(e.key==='Tab'){
   const nodes=[toggle,...document.querySelectorAll('.app-sidebar a'),...[...document.querySelectorAll('.app-sidebar button')].filter(b=>b.getAttribute('disabled')===null)];
   const first=nodes[0],last=nodes.at(-1);
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus?.();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus?.();}
  }
 });
}
function notFound(){return '<div class="empty"><h1>Страница не найдена</h1><a class="button" href="#/">На главную</a></div>';}
let disposeSubjects=()=>{};
function render(){disposeSubjects();disposeSubjects=()=>{};disposeConduction();disposeConduction=()=>{};recordPanelMode=null;const route=parseRoute(location.hash);document.querySelector('body').classList.toggle('ecg-screen',!route.path||route.path.startsWith('ecg')||route.path.startsWith('practice/'));viewer?.destroy();viewer=null;if(dialog.open)dialog.close();if(pathologyDialog.open)pathologyDialog.close();const {path,params,parts}=parseRoute(location.hash),section=navigationSection(path);document.querySelectorAll('.header nav a').forEach(a=>{a.removeAttribute('aria-current');if(a.dataset.section===section)a.setAttribute('aria-current','page');});if(!path){main.innerHTML=home();viewer=new EcgViewer(document.querySelector('#viewer'),activeRecord);bindWorkspace();}else if(path==='library'){main.innerHTML=libraryPage();bindCatalog();}else if(path==='subjects'){main.innerHTML=subjectsPage(params.get('subject'));disposeSubjects=mountSubjects(main);}else if(path==='versions')main.innerHTML=versionsPage();else if(path==='topics')main.innerHTML=topicsPage();else if(parts[0]==='topics')main.innerHTML=topicPage(parts[1],params.get('tab')??'theory',params.get('section')??'',params.get('branch')??'');else if(path==='simulator'){main.innerHTML='<section class="panel constructor-entry"><p class="eyebrow">Сердце → ЭКГ</p><h1>Конструктор</h1><p>Меняйте ритм, проведение и состояние миокарда. ЭКГ в 12 отведениях и движение 3D-сердца следуют общим параметрам.</p><button type="button" class="button" data-developer-mode data-developer-view="constructor">Открыть конструктор</button><p class="muted small">В разработке · доступ через действующий вход лаборатории. Случаи сохраняются в этом браузере.</p></section>';}else if(path==='practice')main.innerHTML=practice();else if(path==='practice/test'){quizTopic=params.get('topic');quizSection=params.get('section')??'';quizBranch=params.get('branch')??'';nextQuestion(quizTopic,quizSection,quizBranch);}else if(parts[0]==='ecg'||['practice/final','practice/guided'].includes(path)){activeRecord=params.has('random')||path.endsWith('final')?pickRecord(records):[...records,...bookRecords].find(r=>r.id===params.get('id'))??records[0];main.innerHTML=workspace(activeRecord,{final:path.endsWith('final')});viewer=new EcgViewer(document.querySelector('#viewer'),activeRecord);bindWorkspace();if(path.startsWith('practice/')){viewer.showAll();showAnalysis(path.endsWith('guided')?'guided':'self');}}else main.innerHTML=notFound();document.querySelectorAll('[data-pathology]').forEach(b=>b.setAttribute('aria-pressed',!!activeRecord&&b.dataset.pathology===activeRecord.topic&&(path===''||path.startsWith('ecg'))));enhanceControls(main);syncControls(main);main.querySelectorAll('.topic-subgroups,.coronary-tabs,.classification-branches').forEach(revealCurrentFilter);window.scrollTo(0,0);}
installMotion();mountIcons();setupSidebar();installDeveloperAccess(()=>({record:activeRecord,viewer,records:[...records,...bookRecords]}));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&viewer&&recordPanelMode&&!main.querySelector('.select-open')&&!dialog.open&&!pathologyDialog.open&&document.querySelector('.sidebar-toggle').getAttribute('aria-expanded')!=='true'&&!viewer.q('.viewer-settings').open&&!viewer.q('.lead-picker').open&&!viewer.host.classList.contains('expanded'))closeRecordPanel();});document.querySelectorAll('[data-pathology]').forEach(b=>b.onclick=()=>{setSidebar(false);openPathologies(b.dataset.pathology);});pathologyDialog.addEventListener('click',e=>{if(e.target===pathologyDialog){const r=pathologyDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)pathologyDialog.close();}});window.addEventListener('hashchange',render);dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});render();
if(!location.hash||location.hash==='#/'||location.hash==='#'){viewer?.showAll();installEntryChoice({onEcg:()=>viewer?.play()});}
