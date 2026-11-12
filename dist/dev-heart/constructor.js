import {EcgViewer} from '../ecg-viewer.js';
import {enhanceControls,syncControls} from '../controls.js';
import {esc} from '../ui.js';
import {HeartRenderer} from './renderer.js';
import {loadAnatomy} from './anatomy.js';
import {createHeartState} from './state.js';
import {valveDiseaseFrame,describeValveDiseaseMechanics} from './valve-disease.js';
import {VALVES} from './valves.js';
import {landmarks,landmarkChambers} from './paths.js';
import {buildHeartCase,DEFAULT_HEART_PARAMETERS} from './constructor-model.js';
import {readHeartCases,writeHeartCases,newHeartCase} from './constructor-store.js';
import {pickHeartChamber} from './constructor-picking.js';
import {DEFAULT_DIMENSIONS,dimensionsUnchanged,measureVentricularDimensions} from './dimensions.js';
import {DIMENSION_MM_FIELDS} from './dimensions-mm.js';
import {createDimensionMmClient} from './dimensions-mm-client.js';
import {createLvWallField,createRvWallField} from './pathology.js';
import {createGeometryEcgSource,createGeometryEcgCorrection,geometryEcgSignature} from './geometry-ecg.js';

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
Object.assign(numbers,{lvCavityScale:['Размер полости ЛЖ','% исходного',80,125,.01],lvWallScale:['Толщина стенки ЛЖ','% исходного',80,125,.01],rvCavityScale:['Размер полости ПЖ','% исходного',80,125,.01],rvWallScale:['Толщина стенки ПЖ','% исходного',80,125,.01]});
for(const valve of VALVES){numbers[valve.id+'Stenosis']=[valve.label+' · стеноз','условно',0,1,.05];numbers[valve.id+'Regurgitation']=[valve.label+' · недостаточность','условно',0,1,.05];}
function valveEditors(){return VALVES.map(v=>`<section data-hc-group="valve-${v.id}"><h3>${esc(v.label)} клапан</h3>${numberField(v.id+'Stenosis')}${numberField(v.id+'Regurgitation')}<output data-hc-valve-state="${v.id}" class="hc-valve-state" aria-live="off"></output></section>`).join('');}
function selectField(key){const [label,options]=selects[key];return `<label class="hc-field" data-hc-field="${key}"><span>${label}</span><select data-hc-param="${key}" aria-label="${label}">${Object.entries(options).map(([value,title])=>`<option value="${value}">${title}</option>`).join('')}</select></label>`;}
function numberField(key){
 const [label,unit,min,max,step]=numbers[key],dimension=Object.hasOwn(DEFAULT_DIMENSIONS,key),factor=dimension?100:1;
 const millimetres=dimension?`<div class="hc-dimension-mm"><label for="hc-mm-${key}">≈ мм</label><input id="hc-mm-${key}" type="number" data-hc-mm="${key}" min="0.1" step="0.1" aria-label="${label} · эквивалентный размер в миллиметрах" disabled><button type="button" data-hc-mm-apply="${key}" aria-label="Задать: ${label} в миллиметрах" disabled>Задать</button></div>`:'';
 return `<div class="hc-number" data-hc-field="${key}"><label for="hc-${key}">${label}<small>${unit}</small></label><div><input type="range" data-hc-factor="${factor}" data-hc-param="${key}" min="${min}" max="${max}" step="${step}" aria-label="${label} · ползунок"><input id="hc-${key}" type="number" data-hc-factor="${factor}" data-hc-param="${key}" min="${min}" max="${max}" step="${step}" aria-label="${label} · число"></div>${millimetres}</div>`;
}
function editor(){return `<div class="hc-editor-heading"><div><span class="hc-eyebrow">ПАРАМЕТРЫ СЕРДЦА</span><h2 data-hc-selection>Все структуры</h2></div><label class="hc-field hc-structure"><span>Выбрать структуру</span><select data-hc-structure aria-label="Выбрать структуру сердца"><option value="all">Все структуры</option><option value="sa">Синусовый узел и предсердия</option><option value="av">АВ-узел</option><option value="branches">Пучок Гиса и ножки</option><option value="lv">Левый желудочек</option><option value="rv">Правый желудочек</option><option value="myocardium">Миокард</option><option value="valves">Клапаны</option>${VALVES.map(v=>`<option value="valve-${v.id}">${esc(v.label)} клапан</option>`).join('')}</select></label></div><div class="hc-editor-groups"><section data-hc-group="sa"><h3>Ритм и узлы</h3>${selectField('rhythm')}${numberField('heartRate')}${numberField('atrialRate')}${numberField('flutterRatio')}${numberField('escapeRate')}</section><section data-hc-group="av"><h3>АВ-проведение</h3>${selectField('avBlock')}${selectField('accessory')}${numberField('pr')}${numberField('normalPr')}</section><section data-hc-group="branches"><h3>Возбуждение и реполяризация</h3>${selectField('bundle')}${numberField('qrs')}${numberField('qt')}${numberField('axis')}</section><section data-hc-group="myocardium"><h3>Желудочки и ткани</h3>${numberField('lvCavityScale')}${numberField('lvWallScale')}${numberField('rvCavityScale')}${numberField('rvWallScale')}<p data-hc-dimensions class="hc-dimensions" role="status"></p>${selectField('hypertrophy')}${numberField('hypertrophySeverity')}${selectField('tissue')}${selectField('territory')}${numberField('tissueSeverity')}${numberField('contractility')}</section>${valveEditors()}</div>`;}

export async function mountHeartConstructor(context,onClose=()=>{}){
 context.viewer?.pause?.();
 const css=document.createElement('link');css.rel='stylesheet';css.href='/dev-heart/constructor.css?v=heart-constructor-20261112-r7';
 const cssLoaded=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=()=>reject(Error('Не удалось загрузить оформление конструктора.'));});document.head.append(css);
 try{await cssLoaded;}catch(error){css.remove();throw error;}
 let storage;try{storage=globalThis.localStorage;}catch{}
 const saved=readHeartCases(storage);let cases=saved.cases,activeId=saved.activeId;
 if(!cases.length){const initial=newHeartCase(crypto.randomUUID(),'Нормальное сердце');cases=[initial];activeId=initial.id;}
 let active=cases.find(item=>item.id===activeId),draft={...active.parameters},current=buildHeartCase(draft),viewer=null,renderer=null,closed=false,frame=0,editFrame=0,unsubscribe=()=>{},selected='all',heartVisible=true,time=0,canWrite=!saved.error,dirty=false;
 let mmClient=null,mmSourceKey='',mmEdit=0,mmBusy=false;
 const state=createHeartState(),abort=new AbortController(),dialog=document.createElement('dialog');dialog.className='heart-constructor';dialog.setAttribute('aria-label','Конструктор сердца и ЭКГ');
 dialog.innerHTML=`<div class="hc-shell"><header class="hc-header"><div><span class="hc-eyebrow">СЕРДЦЕ → ЭКГ</span><h1>Конструктор</h1></div><div class="hc-header-actions"><button type="button" data-hc-new>Новый случай</button><button type="button" data-hc-heart aria-pressed="true">3D-сердце</button><button type="button" data-hc-close aria-label="Закрыть конструктор">✕</button></div></header><div class="hc-casebar"><label class="hc-field"><span>Случай</span><select data-hc-case aria-label="Сохранённые случаи"></select></label><label class="hc-field hc-name"><span>Название</span><input data-hc-name maxlength="80" aria-label="Название случая"></label><button type="button" data-hc-save>Сохранить</button><output data-hc-saved role="status"></output><label class="hc-field hc-mode"><span>Режим</span><select data-hc-param="mode" aria-label="Режим конструктора"><option value="physiological">Физиологический</option><option value="free">Свободный</option></select></label></div><div class="hc-content"><div class="hc-preview"><section class="hc-ecg" aria-label="ЭКГ по параметрам сердца"><div data-hc-viewer class="ecg-viewer"></div></section><section class="hc-heart" aria-label="Модель сердца"><header><span>СЕРДЦЕ · ОБЩЕЕ ВРЕМЯ</span><output data-hc-clock>0,00 с</output></header><canvas tabindex="0" aria-label="3D-сердце: нажмите на камеру или метку структуры; перетаскивайте для поворота"></canvas><div class="hc-markers"></div><p class="hc-heart-error" role="alert" hidden></p><div class="hc-heart-toolbar"><label><input type="checkbox" data-hc-cut checked> Разрез</label><label><input type="checkbox" data-hc-paths checked> Проведение</label><button type="button" data-hc-reset>Ракурс</button></div><p data-hc-phase class="hc-phase"></p><p class="hc-heart-hint">Нажмите на стенку или метку, чтобы открыть её параметры.</p></section></div><div class="hc-feedback"><strong data-hc-applied>ЭКГ рассчитана по параметрам сердца</strong><div data-hc-issues role="status" aria-live="polite"></div></div><section class="hc-editor" aria-label="Редактор параметров сердца">${editor()}</section><details class="hc-method"><summary>Как связаны сердце и ЭКГ · возможности модели</summary><p>Электрические параметры задают события P и QRS, интервалы и формы 12 отведений. Те же события управляют импульсами и учебным сокращением сердца. Отведения связаны формулами Эйнтховена и Гольдбергера.</p><p>Ишемия, повреждение и некроз показаны разными учебными изменениями. Выраженность задаётся условной шкалой 0–1; область на сердце — широкий сектор, а не измеренная граница поражения. Модель не восстанавливает размеры, жизнеспособность, давление или сократимость пациента по ЭКГ.</p><p>Размеры полостей и стенок задаются относительно исходного атласа; оценки в миллиметрах относятся только к поддержанным секторам средней части желудочков. Это не стандартные диаметры ЭхоКГ и не измерения пациента. ЭКГ получает разность сигналов электрических источников до и после изменения геометрии. Источники расположены в поддержанных участках стенок; электроды условные, среда однородная. Учитывается только QRS; заданные длительность QRS, реполяризация и события ритма сохраняются. Абсолютные амплитуды не являются клиническим прогнозом. При опасной деформации редактирование отклоняется. Для каждого клапана задаются ограничение открытия и остаточный зазор при смыкании. Эти условные коэффициенты не равны площади отверстия или клинической степени порока. Давление, расход и вызванное пороком ремоделирование пока не рассчитываются. Более сложные сочетания электрических механизмов ещё разрабатываются. Дополнительный путь выбранной стороны — учебная перемычка через АВ-соединение; его положение не определяется из ЭКГ. Амплитуда сокращения управляет движением; клапаны следуют общим событиям QRS с заданными ограничениями открытия и смыкания. Гипертрофия и поражение могут сочетаться: маска поражения рассчитывается уже на утолщённой стенке.</p><p>Анатомия: Z-Anatomy / BodyParts3D, адаптация Anatria3D, CC BY-SA 4.0. <a href="/dev-heart/ATTRIBUTION.md" target="_blank" rel="noopener">Источник анатомии</a> · <a href="https://www.ahajournals.org/doi/10.1161/CIRCULATIONAHA.108.191095" target="_blank" rel="noopener">Критерии проведения AHA/ACCF/HRS</a>. Случаи сохраняются только в текущем браузере.</p></details></div></div>`;
 document.body.append(dialog);dialog.showModal();
 const q=selector=>dialog.querySelector(selector),on=(element,event,fn)=>element.addEventListener(event,fn,{signal:abort.signal});
 function request(){if(!closed&&heartVisible&&!frame&&!document.hidden)frame=requestAnimationFrame(drawHeart);}
 function drawHeart(){
  frame=0;if(closed||!heartVisible||!renderer||document.hidden)return;
  updateMechanics();renderer.render(state,time);
  for(const button of dialog.querySelectorAll('[data-hc-marker]')){
   const id=button.dataset.hcMarker,valve=VALVES.find(v=>id==='valve-'+v.id),point=valve?(renderer.anatomy.dimensionMap?.point(valve.center)??valve.center):id==='accessory'?renderer.accessoryLandmark:landmarks[id]?(renderer.anatomy.dimensionMap?.point(landmarks[id])??landmarks[id]):renderer.anatomy.centers[+id],chamber=valve?valve.chamber:id==='accessory'?(current.parameters.accessory==='left'?3:2):landmarkChambers[id]??+id;if(!point){button.hidden=true;continue;}const projected=renderer.project(point,chamber);
   button.hidden=!!valve&&!['valves','valve-'+valve.id].includes(selected)||['his','right','left'].includes(id)&&selected!=='branches'||!projected.visible||projected.x<8||projected.x>renderer.canvas.clientWidth-8||projected.y<8||projected.y>renderer.canvas.clientHeight-8;
   button.style.left=projected.x+'px';button.style.top=(projected.y-(id==='accessory'?24:0))+'px';
  }
 }
 function updateMechanics(){
  valveDiseaseFrame(current.reference,time,current.valveDisease,state);for(let i=0;i<4;i++)state.contraction[i]*=current.parameters.contractility;
  const presentation=describeValveDiseaseMechanics(state,current.parameters.rhythm==='asystole'),preexcitationStages={'preexcitation-paths':'Импульс по дополнительному пути','preexcitation-delta':'Дельта-волна · раннее возбуждение','preexcitation-fusion':'Слияние возбуждения двух путей'};q('[data-hc-phase]').textContent=preexcitationStages[state.stage]??presentation.mechanical;
  for(let i=0;i<VALVES.length;i++)q(`[data-hc-valve-state="${VALVES[i].id}"]`).textContent=presentation.valves[i];
  q('.hc-heart-hint').textContent=current.parameters.accessory==='none'?'Нажмите на стенку или метку, чтобы открыть её параметры.':'ДП — выбранный учебный путь; положение не выведено из ЭКГ.';
 }
 function save(){
  if(current.issues.some(issue=>issue.severity==='error')||dirty){q('[data-hc-saved]').textContent='Есть неприменённые параметры';return;}
  if(current.geometryStatus==='pending'||!renderer&&!dimensionsUnchanged(current.parameters)){q('[data-hc-saved]').textContent='Ожидается проверка геометрии';return;}
  if(!canWrite){q('[data-hc-saved]').textContent=saved.error;return;}
  active.name=q('[data-hc-name]').value.trim()||'Без названия';active.parameters={...current.parameters};
  try{writeHeartCases(storage,cases,active.id);q('[data-hc-saved]').textContent='Сохранено в браузере';refreshCaseList();}catch(error){q('[data-hc-saved]').textContent=error.message;}
 }
 function refreshCaseList(){q('[data-hc-case]').innerHTML=cases.map(item=>`<option value="${esc(item.id)}">${esc(item.name)}</option>`).join('');q('[data-hc-case]').value=active.id;syncControls(dialog);}
 function updateFields(){
  for(const el of dialog.querySelectorAll('[data-hc-param]'))el.value=fieldValue(el);
  q('[data-hc-name]').value=active.name;syncControls(dialog);updateVisibility();updateMmFields();
 }
 function fieldValue(el){return String(el.tagName==='SELECT'?draft[el.dataset.hcParam]:Number((draft[el.dataset.hcParam]*(Number(el.dataset.hcFactor)||1)).toFixed(8)));}
 function updateVisibility(){
  const hidden={heartRate:!['sinus','af'].includes(draft.rhythm),atrialRate:draft.rhythm!=='flutter',flutterRatio:draft.rhythm!=='flutter',escapeRate:draft.avBlock!=='complete',normalPr:draft.accessory==='none',hypertrophySeverity:draft.hypertrophy==='none',territory:draft.tissue==='normal',tissueSeverity:draft.tissue==='normal'};
  for(const [name,value]of Object.entries(hidden))q(`[data-hc-field="${name}"]`).hidden=value;
  for(const name of Object.keys(DEFAULT_DIMENSIONS))q(`[data-hc-field="${name}"]`).hidden=selected==='lv'&&name.startsWith('rv')||selected==='rv'&&name.startsWith('lv');
  q('[data-hc-field="heartRate"] label').firstChild.textContent=draft.rhythm==='af'?'Средняя частота желудочков':'Частота синусового узла';
  dialog.dataset.mode=draft.mode;
 }
 function applyTissue(candidate=current){
  if(!renderer||closed)return candidate;
  try{
   const p=candidate.parameters,dimensions=Object.fromEntries(Object.keys(DEFAULT_DIMENSIONS).map(key=>[key,p[key]]));
   renderer.setTissueScenario(candidate.tissueScenario,{dimensions,accessory:p.accessory,hypertrophy:p.hypertrophy,hypertrophySeverity:p.hypertrophySeverity,tissueSeverity:p.tissueSeverity,territory:p.territory},anatomy=>{
    if(dimensionsUnchanged(p))return;
    const sourceKey=JSON.stringify([p.hypertrophy,p.hypertrophy==='none'?0:p.hypertrophySeverity]);
    if(renderer.geometryEcgSourceCache?.key!==sourceKey)renderer.geometryEcgSourceCache={key:sourceKey,source:createGeometryEcgSource(anatomy.dimensionSource)};
    const key=geometryEcgSignature(p);if(renderer.geometryEcgCache?.key!==key)renderer.geometryEcgCache={key,correction:createGeometryEcgCorrection(renderer.geometryEcgSourceCache.source,anatomy.dimensionMap,p)};
    candidate=buildHeartCase(p,{geometryCorrection:renderer.geometryEcgCache.correction});
   });
   const geometry=renderer.anatomy.tissueModel,heart=q('.hc-heart');heart.dataset.appliedTissue=renderer.tissueScenario;heart.dataset.appliedHypertrophy=geometry?.hypertrophy?.scenario??(['lvh','rvh'].includes(geometry?.scenario)?geometry.scenario:'none');heart.dataset.displacedVertices=String(geometry?.hypertrophy?.displacedVertices??geometry?.displacedVertices??0);heart.dataset.coloredVertices=String(geometry?.coloredVertices??0);
   if(!renderer.lost)q('.hc-heart-error').hidden=true;request();
   heart.dataset.appliedAccessory=renderer.accessorySide??'none';
   const measurementKey=JSON.stringify([dimensions,p.hypertrophy,p.hypertrophySeverity]);if(renderer.measurementCache?.key!==measurementKey){const anatomy=renderer.anatomy;renderer.measurementCache={key:measurementKey,lv:measureVentricularDimensions(anatomy,createLvWallField(anatomy)),rv:measureVentricularDimensions(anatomy,createRvWallField(anatomy))};}
   const mm=value=>value===null?'нет данных':value.toFixed(1).replace('.',',')+' мм',m=renderer.measurementCache;q('[data-hc-dimensions]').textContent=`Поддержанные сектора модели: ЛЖ — полость ≈ ${mm(m.lv.diameterMm)}, стенка ≈ ${mm(m.lv.wallMm)}; ПЖ — полость ≈ ${mm(m.rv.diameterMm)}, стенка ≈ ${mm(m.rv.wallMm)}. Это радиальные оценки атласа, не размеры по ЭхоКГ. Введите размер в мм и нажмите «Задать» или Enter.`;updateMmFields();
   heart.dataset.appliedDimensions=JSON.stringify(dimensions);
   heart.dataset.geometryEcg=candidate.geometryStatus;
   return candidate;
  }catch(error){showHeartError(error.message);throw error;}
 }
 function showHeartError(message){q('.hc-heart-error').hidden=false;q('.hc-heart-error').textContent=message;}
 function updateMmFields(){
  for(const el of dialog.querySelectorAll('[data-hc-mm]')){
   const {chamber,measure}=DIMENSION_MM_FIELDS[el.dataset.hcMm],value=renderer?.measurementCache?.[chamber]?.[measure];
   el.disabled=typeof Worker!=='function'||!Number.isFinite(value)||mmBusy;
   q(`[data-hc-mm-apply="${el.dataset.hcMm}"]`).disabled=el.disabled;
   if(Number.isFinite(value))el.value=String(Number(value.toFixed(1)));
  }
 }
 function cancelDimensionMm(){mmEdit++;mmClient?.dispose();mmClient=null;mmBusy=false;updateMmFields();}
 async function applyDimensionMm(name){
  if(mmBusy||!renderer||closed)return;
  const target=q(`[data-hc-mm="${name}"]`).value;
  if(editFrame){cancelAnimationFrame(editFrame);applyDraft();}
  const token=++mmEdit,signature=JSON.stringify(draft);
  try{
   const checked=buildHeartCase(draft);if(checked.issues.some(issue=>issue.severity==='error')||JSON.stringify(checked.parameters)!==JSON.stringify(current.parameters))throw Error('Сначала исправьте остальные параметры сердца');
   if(target.trim()===''||!Number.isFinite(Number(target))||Number(target)<=0)throw Error('Введите положительный размер в миллиметрах');
   const sourceKey=JSON.stringify([current.parameters.hypertrophy,current.parameters.hypertrophySeverity]);
   if(!mmClient||mmClient.closed||mmSourceKey!==sourceKey){mmClient?.dispose();mmClient=null;mmClient=createDimensionMmClient(renderer.anatomy.dimensionSource??renderer.anatomy);mmSourceKey=sourceKey;}
   mmBusy=true;dirty=true;q('[data-hc-save]').disabled=true;q('[data-hc-applied]').textContent='Подбираем размер · показан предыдущий вариант';
   for(const el of dialog.querySelectorAll('[data-hc-mm]')){el.disabled=true;q(`[data-hc-mm-apply="${el.dataset.hcMm}"]`).disabled=true;}
   const solved=await mmClient.solve(name,Number(target),draft);
   if(closed||token!==mmEdit||JSON.stringify(draft)!==signature)return;
   mmBusy=false;draft={...draft,...solved.parameters};for(const el of dialog.querySelectorAll('[data-hc-param]'))el.value=fieldValue(el);
   updateVisibility();syncControls(dialog);applyDraft();
  }catch(error){
   if(closed||token!==mmEdit||error.name==='AbortError')return;
   dirty=true;viewer?.pause();q('[data-hc-issues]').textContent=error.message;q('[data-hc-applied]').textContent='Показан последний допустимый вариант';q('[data-hc-save]').disabled=true;q('[data-hc-saved]').textContent='Размер не применён';
  }finally{if(token===mmEdit&&!closed){mmBusy=false;for(const el of dialog.querySelectorAll('[data-hc-mm]')){const m=DIMENSION_MM_FIELDS[el.dataset.hcMm];el.disabled=typeof Worker!=='function'||!Number.isFinite(renderer?.measurementCache?.[m.chamber]?.[m.measure]);q(`[data-hc-mm-apply="${el.dataset.hcMm}"]`).disabled=el.disabled;}}}
 }
 function renderSignal({reset=false}={}){
  const previous=viewer?.playbackState(),zoom=viewer?.zoom??1,pan=viewer?.panOffset;unsubscribe();viewer?.destroy();
  viewer=new EcgViewer(q('[data-hc-viewer]'),current.record,{autoplay:false,speeds:[.1,.25,.5,1,2],repeat:false,fullSignal:true,persistentCursor:true,persistPlaybackPreferences:false});
  viewer.q('.repeat-toggle').hidden=true;viewer.setWindow(8,0,{persist:false,resume:false});
  viewer.speed=reset?1:previous?.speed??1;viewer.q('.play-speed').value=String(viewer.speed);syncControls(viewer.host);
  if(zoom>1&&!reset){viewer.zoom=zoom;viewer.panOffset=pan;viewer.applyZoom();}
  time=reset?0:Math.min(previous?.time??0,8);viewer.seekPlayback(time);
  unsubscribe=viewer.subscribePlayback(playback=>{time=playback.time;q('[data-hc-clock]').textContent=time.toFixed(2).replace('.',',')+' с';if(!renderer||!heartVisible)updateMechanics();request();});
  if(previous?.playing&&!reset)viewer.play();
 }
 function applyDraft({reset=false}={}){
  editFrame=0;let next;
  try{next=buildHeartCase(draft);}catch(error){dirty=true;viewer?.pause();q('[data-hc-issues]').textContent=error.message;q('[data-hc-applied]').textContent='Показан последний допустимый вариант';q('[data-hc-save]').disabled=true;return;}
  q('[data-hc-issues]').replaceChildren(...next.issues.map(issue=>{const el=document.createElement('p');el.className='hc-issue '+issue.severity;el.textContent=issue.message;return el;}));
  const invalid=next.issues.some(issue=>issue.severity==='error');q('[data-hc-save]').disabled=invalid;dirty=invalid;
  if(invalid){viewer?.pause();q('[data-hc-applied]').textContent='Показан последний допустимый вариант · исправьте параметры';q('[data-hc-saved]').textContent='Изменения ещё не применены';return;}
  try{next=applyTissue(next);}catch(error){dirty=true;viewer?.pause();q('[data-hc-applied]').textContent='Показан последний допустимый вариант · размеры не применены';q('[data-hc-save]').disabled=true;q('[data-hc-saved]').textContent='Изменения ещё не применены';return;}
  q('[data-hc-issues]').replaceChildren(...next.issues.map(issue=>{const el=document.createElement('p');el.className='hc-issue '+issue.severity;el.textContent=issue.message;return el;}));
  current=next;draft={...next.parameters};q('[data-hc-applied]').textContent=next.geometryStatus==='pending'?'Ожидается расчёт по геометрии сердца':'ЭКГ рассчитана по параметрам сердца';renderSignal({reset});save();
 }
 function changeParameter(event){
  cancelDimensionMm();
  const el=event.target,key=el.dataset.hcParam;if(!key)return;
  draft[key]=el.tagName==='SELECT'?el.value:el.value===''?NaN:Number(el.value)/(Number(el.dataset.hcFactor)||1);
  // A mechanism selection chooses its conventional starting duration, visible
  // in both paired controls. Subsequent numerical edits remain explicit.
  if(key==='bundle'){draft.qrs=draft.bundle==='none'?80:draft.bundle==='rbbb'?140:150;}
  if(key==='avBlock'){draft.pr=draft.avBlock==='first'?260:160;}
  if(key==='accessory'){draft.pr=draft.accessory==='none'?(draft.avBlock==='first'?260:160):100;draft.qrs=draft.accessory==='none'?(draft.bundle==='rbbb'?140:draft.bundle==='lbbb'?150:80):140;}
  for(const other of dialog.querySelectorAll('[data-hc-param]'))if(other!==el&&(other.dataset.hcParam===key||key==='bundle'&&other.dataset.hcParam==='qrs'||key==='avBlock'&&other.dataset.hcParam==='pr'||key==='accessory'&&['pr','qrs'].includes(other.dataset.hcParam)))other.value=fieldValue(other);
  updateVisibility();syncControls(dialog);dirty=true;if(!editFrame)editFrame=requestAnimationFrame(()=>applyDraft());
 }
 function chooseStructure(value){
  selected=value;q('[data-hc-structure]').value=value;
  const labels={all:'Все структуры',sa:'Синусовый узел и предсердия',av:'АВ-узел',branches:'Пучок Гиса и ножки',lv:'Левый желудочек',rv:'Правый желудочек',myocardium:'Миокард',valves:'Клапаны',...Object.fromEntries(VALVES.map(v=>['valve-'+v.id,v.label+' клапан']))};q('[data-hc-selection]').textContent=labels[value];
  for(const group of dialog.querySelectorAll('[data-hc-group]'))group.hidden=value!=='all'&&!(value==='valves'&&group.dataset.hcGroup.startsWith('valve-'))&&group.dataset.hcGroup!==(value==='lv'||value==='rv'?'myocardium':value);
  for(const marker of dialog.querySelectorAll('[data-hc-marker]'))marker.setAttribute('aria-pressed',marker.dataset.hcSelect===selected);
  q('.hc-editor').scrollTop=0;
  updateVisibility();
  request();
  syncControls(dialog);
 }
 on(dialog,'input',event=>{if(event.target===q('[data-hc-name]'))save();else if(event.target.matches('[data-hc-mm]')){dirty=true;q('[data-hc-save]').disabled=true;q('[data-hc-applied]').textContent='Нажмите «Задать» или Enter, чтобы применить размер';}else if(event.target.matches('[data-hc-param]')&&event.target.tagName!=='SELECT')changeParameter(event);});
 for(const button of dialog.querySelectorAll('[data-hc-mm-apply]'))on(button,'click',()=>{void applyDimensionMm(button.dataset.hcMmApply);});
 on(dialog,'keydown',event=>{if(event.key==='Enter'&&event.target.matches('[data-hc-mm]')){event.preventDefault();void applyDimensionMm(event.target.dataset.hcMm);}});
 on(dialog,'change',event=>{if(event.target.matches('[data-hc-param]')&&event.target.tagName==='SELECT')changeParameter(event);});
 on(q('[data-hc-structure]'),'change',event=>chooseStructure(event.target.value));
 on(q('[data-hc-save]'),'click',save);on(q('[data-hc-name]'),'change',save);
 on(q('[data-hc-case]'),'change',event=>{cancelDimensionMm();if(editFrame){cancelAnimationFrame(editFrame);editFrame=0;}active=cases.find(item=>item.id===event.target.value);activeId=active.id;draft={...active.parameters};updateFields();applyDraft({reset:true});});
 on(q('[data-hc-new]'),'click',()=>{if(cases.length>=30){q('[data-hc-saved]').textContent='Уже сохранено 30 случаев';return;}cancelDimensionMm();if(editFrame){cancelAnimationFrame(editFrame);editFrame=0;}active=newHeartCase(crypto.randomUUID(),'Случай '+(cases.length+1));cases.push(active);activeId=active.id;draft={...DEFAULT_HEART_PARAMETERS};refreshCaseList();updateFields();applyDraft({reset:true});});
 on(q('[data-hc-heart]'),'click',()=>{heartVisible=!heartVisible;dialog.classList.toggle('hc-without-heart',!heartVisible);q('.hc-heart').hidden=!heartVisible;q('[data-hc-heart]').setAttribute('aria-pressed',heartVisible);if(!heartVisible){cancelAnimationFrame(frame);frame=0;}else request();});
 on(q('[data-hc-cut]'),'change',event=>{if(renderer){renderer.cut=event.target.checked;renderer.invalidate();}});on(q('[data-hc-paths]'),'change',event=>{if(renderer){renderer.paths=event.target.checked;renderer.invalidate();}});on(q('[data-hc-reset]'),'click',()=>renderer?.reset());
 let pointerStart=null;on(q('canvas'),'pointerdown',event=>{pointerStart=[event.clientX,event.clientY];});on(q('canvas'),'pointerup',event=>{if(!renderer||!pointerStart||Math.hypot(event.clientX-pointerStart[0],event.clientY-pointerStart[1])>5)return;const rect=renderer.canvas.getBoundingClientRect(),chamber=pickHeartChamber(renderer,event.clientX-rect.left,event.clientY-rect.top);if(chamber!==null)chooseStructure(['sa','sa','rv','lv'][chamber]);pointerStart=null;});
 on(q('[data-hc-close]'),'click',close);on(dialog,'cancel',event=>{event.preventDefault();close();});on(document,'visibilitychange',()=>{if(document.hidden){viewer?.pause();cancelAnimationFrame(frame);frame=0;}else request();});
 function close(){if(closed)return;cancelDimensionMm();if(editFrame){cancelAnimationFrame(editFrame);applyDraft();}closed=true;cancelAnimationFrame(frame);cancelAnimationFrame(editFrame);unsubscribe();viewer?.destroy();renderer?.destroy();abort.abort();dialog.close();dialog.remove();css.remove();onClose();}
 refreshCaseList();updateFields();enhanceControls(dialog);syncControls(dialog);applyDraft({reset:true});
 if(saved.error)q('[data-hc-saved]').textContent=saved.error;
 try{
  const anatomy=await loadAnatomy();if(closed)return null;
  renderer=new HeartRenderer(q('canvas'),{anatomy,onChange:event=>{if(event==='context-lost'){viewer?.pause();showHeartError('Графический контекст потерян. Закройте и снова откройте конструктор.');}else if(event==='context-restored')showHeartError('Графический контекст восстановлен. Откройте конструктор заново.');request();}});
  const markers=[...Object.entries({sa:'СА',av:'АВ',his:'Гис',right:'ПН',left:'ЛН'}).map(([id,label])=>[id,label,id==='sa'?'sa':id==='av'?'av':'branches']),['2','ПЖ','rv'],['3','ЛЖ','lv'],['accessory','ДП','av'],...VALVES.map((v,i)=>['valve-'+v.id,['ТК','МК','ЛК','АК'][i],'valve-'+v.id,v.label+' клапан'])];
  q('.hc-markers').innerHTML=markers.map(([id,label,selection,description])=>`<button type="button" data-hc-marker="${id}" data-hc-select="${selection}" aria-label="Параметры: ${esc(description??label)}" aria-pressed="false">${esc(label)}</button>`).join('');
  for(const button of dialog.querySelectorAll('[data-hc-marker]'))on(button,'click',()=>chooseStructure(button.dataset.hcSelect));applyDraft();request();
 }catch(error){if(!closed)showHeartError(error.message);}
 return closed?null:close;
}
