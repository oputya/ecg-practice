import {EcgViewer} from '../ecg-viewer.js';
import {enhanceControls,syncControls} from '../controls.js';
import {esc} from '../ui.js';
import {HeartRenderer} from './renderer.js';
import {loadAnatomy} from './anatomy.js';
import {createHeartState,heartFrame,describeHeartMechanics} from './state.js';
import {landmarks,landmarkChambers} from './paths.js';
import {buildHeartCase,DEFAULT_HEART_PARAMETERS} from './constructor-model.js';
import {readHeartCases,writeHeartCases,newHeartCase} from './constructor-store.js';
import {pickHeartChamber} from './constructor-picking.js';

const selects={
 rhythm:['Источник ритма',{sinus:'Синусовый узел',af:'Фибрилляция предсердий',flutter:'Трепетание предсердий',asystole:'Асистолия'}],
 avBlock:['АВ-проведение',{none:'Обычное проведение',first:'АВ-блокада I степени',mobitz1:'Мобитц I',mobitz2:'Мобитц II',complete:'Полная АВ-блокада'}],
 accessory:['Дополнительный путь',{none:'Нет дополнительного пути',left:'Левосторонний · учебный пример',right:'Правосторонний · учебный пример'}],
 bundle:['Ножки пучка Гиса',{none:'Обе ножки проводят',rbbb:'Блокада правой ножки',lbbb:'Блокада левой ножки'}],
 hypertrophy:['Стенка желудочка',{none:'Без гипертрофии',lvh:'Гипертрофия ЛЖ',rvh:'Гипертрофия ПЖ'}],
 tissue:['Состояние миокарда',{normal:'Без поражения',ischemia:'Ишемия · изменения T',injury:'Повреждение · смещение ST',necrosis:'Некроз · изменения QRS'}],
 territory:['Область ЛЖ · учебный сектор',{anterior:'Передняя',inferior:'Нижняя',lateral:'Боковая'}]
};
const numbers={heartRate:['Частота синусового узла','в мин',30,150,1],atrialRate:['Частота волн F','в мин',200,350,1],flutterRatio:['Проведение F : QRS','к 1',2,8,1],escapeRate:['Замещающий ритм','в мин',25,60,1],normalPr:['Обычный путь · P–QRS','мс',120,300,10],pr:['Интервал PR','мс',80,400,10],qrs:['Возбуждение желудочков · QRS','мс',60,180,10],qt:['Реполяризация · QT','мс',240,550,10],axis:['Электрическая ось · ЭОС','°',-180,180,5],hypertrophySeverity:['Выраженность гипертрофии','условно',0,1,.05],tissueSeverity:['Выраженность поражения','условно',0,1,.05],contractility:['Амплитуда сокращения','условно',0,1,.05]};
function selectField(key){const [label,options]=selects[key];return `<label class="hc-field" data-hc-field="${key}"><span>${label}</span><select data-hc-param="${key}" aria-label="${label}">${Object.entries(options).map(([value,title])=>`<option value="${value}">${title}</option>`).join('')}</select></label>`;}
function numberField(key){const [label,unit,min,max,step]=numbers[key];return `<div class="hc-number" data-hc-field="${key}"><label for="hc-${key}">${label}<small>${unit}</small></label><div><input type="range" data-hc-param="${key}" min="${min}" max="${max}" step="${step}" aria-label="${label} · ползунок"><input id="hc-${key}" type="number" data-hc-param="${key}" min="${min}" max="${max}" step="${step}" aria-label="${label} · число"></div></div>`;}
function editor(){return `<div class="hc-editor-heading"><div><span class="hc-eyebrow">ПАРАМЕТРЫ СЕРДЦА</span><h2 data-hc-selection>Все структуры</h2></div><label class="hc-field hc-structure"><span>Выбрать структуру</span><select data-hc-structure aria-label="Выбрать структуру сердца"><option value="all">Все структуры</option><option value="sa">Синусовый узел и предсердия</option><option value="av">АВ-узел</option><option value="branches">Пучок Гиса и ножки</option><option value="lv">Левый желудочек</option><option value="rv">Правый желудочек</option><option value="myocardium">Миокард</option></select></label></div><div class="hc-editor-groups"><section data-hc-group="sa"><h3>Ритм и узлы</h3>${selectField('rhythm')}${numberField('heartRate')}${numberField('atrialRate')}${numberField('flutterRatio')}${numberField('escapeRate')}</section><section data-hc-group="av"><h3>АВ-проведение</h3>${selectField('avBlock')}${selectField('accessory')}${numberField('pr')}${numberField('normalPr')}</section><section data-hc-group="branches"><h3>Возбуждение и реполяризация</h3>${selectField('bundle')}${numberField('qrs')}${numberField('qt')}${numberField('axis')}</section><section data-hc-group="myocardium"><h3>Желудочки и ткани</h3>${selectField('hypertrophy')}${numberField('hypertrophySeverity')}${selectField('tissue')}${selectField('territory')}${numberField('tissueSeverity')}${numberField('contractility')}</section></div>`;}

export async function mountHeartConstructor(context,onClose=()=>{}){
 context.viewer?.pause?.();
 const css=document.createElement('link');css.rel='stylesheet';css.href='/dev-heart/constructor.css?v=heart-constructor-20261111-r3';
 const cssLoaded=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=()=>reject(Error('Не удалось загрузить оформление конструктора.'));});document.head.append(css);
 try{await cssLoaded;}catch(error){css.remove();throw error;}
 let storage;try{storage=globalThis.localStorage;}catch{}
 const saved=readHeartCases(storage);let cases=saved.cases,activeId=saved.activeId;
 if(!cases.length){const initial=newHeartCase(crypto.randomUUID(),'Нормальное сердце');cases=[initial];activeId=initial.id;}
 let active=cases.find(item=>item.id===activeId),draft={...active.parameters},current=buildHeartCase(draft),viewer=null,renderer=null,closed=false,frame=0,editFrame=0,tissueTimer=0,unsubscribe=()=>{},selected='all',heartVisible=true,time=0,canWrite=!saved.error,dirty=false;
 const state=createHeartState(),abort=new AbortController(),dialog=document.createElement('dialog');dialog.className='heart-constructor';dialog.setAttribute('aria-label','Конструктор сердца и ЭКГ');
 dialog.innerHTML=`<div class="hc-shell"><header class="hc-header"><div><span class="hc-eyebrow">СЕРДЦЕ → ЭКГ</span><h1>Конструктор</h1></div><div class="hc-header-actions"><button type="button" data-hc-new>Новый случай</button><button type="button" data-hc-heart aria-pressed="true">3D-сердце</button><button type="button" data-hc-close aria-label="Закрыть конструктор">✕</button></div></header><div class="hc-casebar"><label class="hc-field"><span>Случай</span><select data-hc-case aria-label="Сохранённые случаи"></select></label><label class="hc-field hc-name"><span>Название</span><input data-hc-name maxlength="80" aria-label="Название случая"></label><button type="button" data-hc-save>Сохранить</button><output data-hc-saved role="status"></output><label class="hc-field hc-mode"><span>Режим</span><select data-hc-param="mode" aria-label="Режим конструктора"><option value="physiological">Физиологический</option><option value="free">Свободный</option></select></label></div><div class="hc-content"><div class="hc-preview"><section class="hc-ecg" aria-label="ЭКГ по параметрам сердца"><div data-hc-viewer class="ecg-viewer"></div></section><section class="hc-heart" aria-label="Модель сердца"><header><span>СЕРДЦЕ · ОБЩЕЕ ВРЕМЯ</span><output data-hc-clock>0,00 с</output></header><canvas tabindex="0" aria-label="3D-сердце: нажмите на камеру или метку структуры; перетаскивайте для поворота"></canvas><div class="hc-markers"></div><p class="hc-heart-error" role="alert" hidden></p><div class="hc-heart-toolbar"><label><input type="checkbox" data-hc-cut checked> Разрез</label><label><input type="checkbox" data-hc-paths checked> Проведение</label><button type="button" data-hc-reset>Ракурс</button></div><p data-hc-phase class="hc-phase"></p><p class="hc-heart-hint">Нажмите на стенку или метку, чтобы открыть её параметры.</p></section></div><div class="hc-feedback"><strong data-hc-applied>ЭКГ рассчитана по параметрам сердца</strong><div data-hc-issues role="status" aria-live="polite"></div></div><section class="hc-editor" aria-label="Редактор параметров сердца">${editor()}</section><details class="hc-method"><summary>Как связаны сердце и ЭКГ · возможности модели</summary><p>Электрические параметры задают события P и QRS, интервалы и формы 12 отведений. Те же события управляют импульсами и учебным сокращением сердца. Отведения связаны формулами Эйнтховена и Гольдбергера.</p><p>Ишемия, повреждение и некроз показаны разными учебными изменениями. Выраженность задаётся условной шкалой 0–1; область на сердце — широкий сектор, а не измеренная граница поражения. Модель не восстанавливает размеры, жизнеспособность, давление или сократимость пациента по ЭКГ.</p><p>Клапанные болезни, размеры камер и более сложные сочетания электрических механизмов ещё разрабатываются. Дополнительный путь выбранной стороны — учебная перемычка через АВ-соединение; его положение не определяется из ЭКГ. Амплитуда сокращения управляет движением; клапанный цикл остаётся условным нормальным циклом. Гипертрофия и поражение могут сочетаться: маска поражения рассчитывается уже на утолщённой стенке.</p><p>Анатомия: Z-Anatomy / BodyParts3D, адаптация Anatria3D, CC BY-SA 4.0. <a href="/dev-heart/ATTRIBUTION.md" target="_blank" rel="noopener">Источник анатомии</a> · <a href="https://www.ahajournals.org/doi/10.1161/CIRCULATIONAHA.108.191095" target="_blank" rel="noopener">Критерии проведения AHA/ACCF/HRS</a>. Случаи сохраняются только в текущем браузере.</p></details></div></div>`;
 document.body.append(dialog);dialog.showModal();
 const q=selector=>dialog.querySelector(selector),on=(element,event,fn)=>element.addEventListener(event,fn,{signal:abort.signal});
 function request(){if(!closed&&heartVisible&&!frame&&!document.hidden)frame=requestAnimationFrame(drawHeart);}
 function drawHeart(){
  frame=0;if(closed||!heartVisible||!renderer||document.hidden)return;
  heartFrame(current.reference,time,state);for(let i=0;i<4;i++)state.contraction[i]*=current.parameters.contractility;
  renderer.render(state,time);const presentation=describeHeartMechanics(state,current.parameters.rhythm==='asystole'),preexcitationStages={'preexcitation-paths':'Импульс по дополнительному пути','preexcitation-delta':'Дельта-волна · раннее возбуждение','preexcitation-fusion':'Слияние возбуждения двух путей'};q('[data-hc-phase]').textContent=preexcitationStages[state.stage]??presentation.mechanical;
  q('.hc-heart-hint').textContent=current.parameters.accessory==='none'?'Нажмите на стенку или метку, чтобы открыть её параметры.':'ДП — выбранный учебный путь; положение не выведено из ЭКГ.';
  for(const button of dialog.querySelectorAll('[data-hc-marker]')){
   const id=button.dataset.hcMarker,point=id==='accessory'?renderer.accessoryLandmark:landmarks[id]??renderer.anatomy.centers[+id],chamber=id==='accessory'?(current.parameters.accessory==='left'?3:2):landmarkChambers[id]??+id;if(!point){button.hidden=true;continue;}const projected=renderer.project(point,chamber);
   button.hidden=['his','right','left'].includes(id)&&selected!=='branches'||!projected.visible||projected.x<8||projected.x>renderer.canvas.clientWidth-8||projected.y<8||projected.y>renderer.canvas.clientHeight-8;
   button.style.left=projected.x+'px';button.style.top=(projected.y-(id==='accessory'?24:0))+'px';
  }
 }
 function save(){
  if(current.issues.some(issue=>issue.severity==='error')||dirty){q('[data-hc-saved]').textContent='Есть неприменённые параметры';return;}
  if(!canWrite){q('[data-hc-saved]').textContent=saved.error;return;}
  active.name=q('[data-hc-name]').value.trim()||'Без названия';active.parameters={...current.parameters};
  try{writeHeartCases(storage,cases,active.id);q('[data-hc-saved]').textContent='Сохранено в браузере';refreshCaseList();}catch(error){q('[data-hc-saved]').textContent=error.message;}
 }
 function refreshCaseList(){q('[data-hc-case]').innerHTML=cases.map(item=>`<option value="${esc(item.id)}">${esc(item.name)}</option>`).join('');q('[data-hc-case]').value=active.id;syncControls(dialog);}
 function updateFields(){
  for(const el of dialog.querySelectorAll('[data-hc-param]'))el.value=String(draft[el.dataset.hcParam]);
  q('[data-hc-name]').value=active.name;syncControls(dialog);updateVisibility();
 }
 function updateVisibility(){
  const hidden={heartRate:!['sinus','af'].includes(draft.rhythm),atrialRate:draft.rhythm!=='flutter',flutterRatio:draft.rhythm!=='flutter',escapeRate:draft.avBlock!=='complete',normalPr:draft.accessory==='none',hypertrophySeverity:draft.hypertrophy==='none',territory:draft.tissue==='normal',tissueSeverity:draft.tissue==='normal'};
  for(const [name,value]of Object.entries(hidden))q(`[data-hc-field="${name}"]`).hidden=value;
  q('[data-hc-field="heartRate"] label').firstChild.textContent=draft.rhythm==='af'?'Средняя частота желудочков':'Частота синусового узла';
  dialog.dataset.mode=draft.mode;
 }
 function applyTissue(){
  if(!renderer||closed)return;
  try{
   const p=current.parameters;renderer.setTissueScenario(current.tissueScenario,current.tissueScenario==='normal'?(p.accessory==='none'?{}:{accessory:p.accessory}):{accessory:p.accessory,hypertrophy:p.hypertrophy,hypertrophySeverity:p.hypertrophySeverity,tissueSeverity:p.tissueSeverity,territory:p.territory});
   const geometry=renderer.anatomy.tissueModel,heart=q('.hc-heart');heart.dataset.appliedTissue=renderer.tissueScenario;heart.dataset.appliedHypertrophy=geometry?.hypertrophy?.scenario??(['lvh','rvh'].includes(geometry?.scenario)?geometry.scenario:'none');heart.dataset.displacedVertices=String(geometry?.hypertrophy?.displacedVertices??geometry?.displacedVertices??0);heart.dataset.coloredVertices=String(geometry?.coloredVertices??0);
   if(!renderer.lost)q('.hc-heart-error').hidden=true;request();
   heart.dataset.appliedAccessory=renderer.accessorySide??'none';
  }catch(error){showHeartError(error.message);}
 }
 function showHeartError(message){q('.hc-heart-error').hidden=false;q('.hc-heart-error').textContent=message;}
 function renderSignal({reset=false}={}){
  const previous=viewer?.playbackState(),zoom=viewer?.zoom??1,pan=viewer?.panOffset;unsubscribe();viewer?.destroy();
  viewer=new EcgViewer(q('[data-hc-viewer]'),current.record,{autoplay:false,speeds:[.1,.25,.5,1,2],repeat:false,fullSignal:true,persistentCursor:true,persistPlaybackPreferences:false});
  viewer.q('.repeat-toggle').hidden=true;viewer.setWindow(8,0,{persist:false,resume:false});
  viewer.speed=reset?1:previous?.speed??1;viewer.q('.play-speed').value=String(viewer.speed);syncControls(viewer.host);
  if(zoom>1&&!reset){viewer.zoom=zoom;viewer.panOffset=pan;viewer.applyZoom();}
  time=reset?0:Math.min(previous?.time??0,8);viewer.seekPlayback(time);
  unsubscribe=viewer.subscribePlayback(playback=>{time=playback.time;q('[data-hc-clock]').textContent=time.toFixed(2).replace('.',',')+' с';request();});
  if(previous?.playing&&!reset)viewer.play();
 }
 function applyDraft({reset=false}={}){
  editFrame=0;let next;
  try{next=buildHeartCase(draft);}catch(error){dirty=true;viewer?.pause();q('[data-hc-issues]').textContent=error.message;q('[data-hc-applied]').textContent='Показан последний допустимый вариант';q('[data-hc-save]').disabled=true;return;}
  q('[data-hc-issues]').replaceChildren(...next.issues.map(issue=>{const el=document.createElement('p');el.className='hc-issue '+issue.severity;el.textContent=issue.message;return el;}));
  const invalid=next.issues.some(issue=>issue.severity==='error');q('[data-hc-save]').disabled=invalid;dirty=invalid;
  if(invalid){viewer?.pause();q('[data-hc-applied]').textContent='Показан последний допустимый вариант · исправьте параметры';q('[data-hc-saved]').textContent='Изменения ещё не применены';return;}
  current=next;draft={...next.parameters};q('[data-hc-applied]').textContent='ЭКГ рассчитана по параметрам сердца';renderSignal({reset});
  clearTimeout(tissueTimer);tissueTimer=setTimeout(applyTissue,100);save();
 }
 function changeParameter(event){
  const el=event.target,key=el.dataset.hcParam;if(!key)return;
  draft[key]=el.tagName==='SELECT'?el.value:el.value===''?NaN:Number(el.value);
  // A mechanism selection chooses its conventional starting duration, visible
  // in both paired controls. Subsequent numerical edits remain explicit.
  if(key==='bundle'){draft.qrs=draft.bundle==='none'?80:draft.bundle==='rbbb'?140:150;}
  if(key==='avBlock'){draft.pr=draft.avBlock==='first'?260:160;}
  if(key==='accessory'){draft.pr=draft.accessory==='none'?(draft.avBlock==='first'?260:160):100;draft.qrs=draft.accessory==='none'?(draft.bundle==='rbbb'?140:draft.bundle==='lbbb'?150:80):140;}
  for(const other of dialog.querySelectorAll('[data-hc-param]'))if(other!==el&&(other.dataset.hcParam===key||key==='bundle'&&other.dataset.hcParam==='qrs'||key==='avBlock'&&other.dataset.hcParam==='pr'||key==='accessory'&&['pr','qrs'].includes(other.dataset.hcParam)))other.value=String(draft[other.dataset.hcParam]);
  updateVisibility();syncControls(dialog);dirty=true;if(!editFrame)editFrame=requestAnimationFrame(()=>applyDraft());
 }
 function chooseStructure(value){
  selected=value;q('[data-hc-structure]').value=value;
  const labels={all:'Все структуры',sa:'Синусовый узел и предсердия',av:'АВ-узел',branches:'Пучок Гиса и ножки',lv:'Левый желудочек',rv:'Правый желудочек',myocardium:'Миокард'};q('[data-hc-selection]').textContent=labels[value];
  for(const group of dialog.querySelectorAll('[data-hc-group]'))group.hidden=value!=='all'&&group.dataset.hcGroup!==(value==='lv'||value==='rv'?'myocardium':value);
  for(const marker of dialog.querySelectorAll('[data-hc-marker]'))marker.setAttribute('aria-pressed',marker.dataset.hcSelect===selected);
  q('.hc-editor').scrollTop=0;
  request();
  syncControls(dialog);
 }
 on(dialog,'input',event=>{if(event.target===q('[data-hc-name]'))save();else if(event.target.matches('[data-hc-param]')&&event.target.tagName!=='SELECT')changeParameter(event);});
 on(dialog,'change',event=>{if(event.target.matches('[data-hc-param]')&&event.target.tagName==='SELECT')changeParameter(event);});
 on(q('[data-hc-structure]'),'change',event=>chooseStructure(event.target.value));
 on(q('[data-hc-save]'),'click',save);on(q('[data-hc-name]'),'change',save);
 on(q('[data-hc-case]'),'change',event=>{if(editFrame){cancelAnimationFrame(editFrame);editFrame=0;}active=cases.find(item=>item.id===event.target.value);activeId=active.id;draft={...active.parameters};updateFields();applyDraft({reset:true});});
 on(q('[data-hc-new]'),'click',()=>{if(cases.length>=30){q('[data-hc-saved]').textContent='Уже сохранено 30 случаев';return;}if(editFrame){cancelAnimationFrame(editFrame);editFrame=0;}active=newHeartCase(crypto.randomUUID(),'Случай '+(cases.length+1));cases.push(active);activeId=active.id;draft={...DEFAULT_HEART_PARAMETERS};refreshCaseList();updateFields();applyDraft({reset:true});});
 on(q('[data-hc-heart]'),'click',()=>{heartVisible=!heartVisible;dialog.classList.toggle('hc-without-heart',!heartVisible);q('.hc-heart').hidden=!heartVisible;q('[data-hc-heart]').setAttribute('aria-pressed',heartVisible);if(!heartVisible){cancelAnimationFrame(frame);frame=0;}else request();});
 on(q('[data-hc-cut]'),'change',event=>{if(renderer){renderer.cut=event.target.checked;renderer.invalidate();}});on(q('[data-hc-paths]'),'change',event=>{if(renderer){renderer.paths=event.target.checked;renderer.invalidate();}});on(q('[data-hc-reset]'),'click',()=>renderer?.reset());
 let pointerStart=null;on(q('canvas'),'pointerdown',event=>{pointerStart=[event.clientX,event.clientY];});on(q('canvas'),'pointerup',event=>{if(!renderer||!pointerStart||Math.hypot(event.clientX-pointerStart[0],event.clientY-pointerStart[1])>5)return;const rect=renderer.canvas.getBoundingClientRect(),chamber=pickHeartChamber(renderer,event.clientX-rect.left,event.clientY-rect.top);if(chamber!==null)chooseStructure(['sa','sa','rv','lv'][chamber]);pointerStart=null;});
 on(q('[data-hc-close]'),'click',close);on(dialog,'cancel',event=>{event.preventDefault();close();});on(document,'visibilitychange',()=>{if(document.hidden){viewer?.pause();cancelAnimationFrame(frame);frame=0;}else request();});
 function close(){if(closed)return;if(editFrame){cancelAnimationFrame(editFrame);applyDraft();}closed=true;cancelAnimationFrame(frame);cancelAnimationFrame(editFrame);clearTimeout(tissueTimer);unsubscribe();viewer?.destroy();renderer?.destroy();abort.abort();dialog.close();dialog.remove();css.remove();onClose();}
 refreshCaseList();updateFields();enhanceControls(dialog);syncControls(dialog);applyDraft({reset:true});
 if(saved.error)q('[data-hc-saved]').textContent=saved.error;
 try{
  const anatomy=await loadAnatomy();if(closed)return null;
  renderer=new HeartRenderer(q('canvas'),{anatomy,onChange:event=>{if(event==='context-lost'){viewer?.pause();showHeartError('Графический контекст потерян. Закройте и снова откройте конструктор.');}else if(event==='context-restored')showHeartError('Графический контекст восстановлен. Откройте конструктор заново.');request();}});
  const markers=[...Object.entries({sa:'СА',av:'АВ',his:'Гис',right:'ПН',left:'ЛН'}).map(([id,label])=>[id,label,id==='sa'?'sa':id==='av'?'av':'branches']),['2','ПЖ','rv'],['3','ЛЖ','lv'],['accessory','ДП','av']];
  q('.hc-markers').innerHTML=markers.map(([id,label,selection])=>`<button type="button" data-hc-marker="${id}" data-hc-select="${selection}" aria-label="Параметры: ${esc(label)}" aria-pressed="false">${esc(label)}</button>`).join('');
  for(const button of dialog.querySelectorAll('[data-hc-marker]'))on(button,'click',()=>chooseStructure(button.dataset.hcSelect));applyTissue();request();
 }catch(error){if(!closed)showHeartError(error.message);}
 return closed?null:close;
}
