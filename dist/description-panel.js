import {descriptionGroups,descriptionFields,descriptionScoredFields} from './description-schema.js';
import {getDescriptionReference,getVerifiedDescriptionItems,descriptionReferenceVersion} from './description-reference.js';
import {parseNumber} from './domain.js';
import {esc} from './ui.js';
import {enhanceControls} from './controls.js';

const sessions=new Map(),storagePrefix='ecg-description-v1:';
const find=(host,name,value)=>[...host.querySelectorAll(`[data-description-${name}]`)].find(element=>element.getAttribute(`data-description-${name}`)===value);
const scoreStrip=(assessment,animate)=>`<div class="description-score-strip" role="list" aria-label="Результат каждого пункта">${assessment.results.filter(answer=>answer.status!=='unavailable').map((answer,index)=>{
 const label=descriptionFields.find(field=>field.id===answer.id).label,missing=answer.status==='missing',correct=answer.status==='correct',status=missing?'Не заполнено':correct?'Верно':'Ошибка';
 return `<span class="score-${missing?'missing':correct?'correct':'incorrect'}" role="listitem" title="${esc(label)}: ${status}" aria-label="${esc(label)}: ${status}" style="--description-delay:${animate?index*80:0}ms">${missing?'·':correct?'✓':'×'}</span>`;
}).join('')}</div>`;
function sessionFor(record){
 if(!sessions.has(record.id)){
  let saved;try{saved=JSON.parse(globalThis.localStorage?.getItem(storagePrefix+record.id)??'null');}catch{}
  const valid=saved?.version===1&&saved.recordId===record.id&&(!record.sha256||saved.signalSha256===record.sha256)&&saved.answers&&typeof saved.answers==='object'&&!Array.isArray(saved.answers);
  const answers={};
  if(valid)for(const field of descriptionFields){const value=saved.answers[field.id];if(field.type==='multiple'&&Array.isArray(value))answers[field.id]=value.filter(option=>field.options.includes(option));else if(typeof value==='string')answers[field.id]=field.type==='choice'?(field.options.includes(value)?value:''):value;}
  sessions.set(record.id,{answers,unit:valid&&saved.unit==='mm'?'mm':'mV',finished:valid&&saved.finished===true,openGroups:valid&&Array.isArray(saved.openGroups)?saved.openGroups:['rhythm'],updatedAt:valid?saved.updatedAt:null});
 }
 return sessions.get(record.id);
}
const filled=(answer)=>Array.isArray(answer)?answer.length>0:answer!==undefined&&answer!==null&&String(answer).trim()!=='';
export function assessDescription(record,answers){
 const reference=getDescriptionReference(record),keys=getVerifiedDescriptionItems(record),results=[];
 for(const field of descriptionScoredFields){
  const answer=answers[field.id],key=keys[field.id];
  if(!key||key.status!=='verified'){results.push({id:field.id,status:'unavailable',points:0});continue;}
  if(!filled(answer)){results.push({id:field.id,status:'missing',points:0});continue;}
  let correct;
  if(field.type==='number'){
   const value=parseNumber(answer);
   if(!Number.isFinite(value)){results.push({id:field.id,status:'invalid',points:0});continue;}
   correct=Math.abs(value-key.value)<=key.tolerance+1e-10;
  }else if(field.type==='multiple')correct=Array.isArray(answer)&&answer.length===key.value.length&&key.value.every(value=>answer.includes(value));
  else correct=answer===key.value;
  results.push({id:field.id,status:correct?'correct':'incorrect',points:correct?1:0,expected:key.value,explanation:key.explanation});
 }
 const total=results.filter(result=>result.status!=='unavailable').length,points=results.reduce((sum,result)=>sum+result.points,0);
 return {results,total,points,percent:total?Math.round(points/total*100):null,referenceVersion:reference?.version??descriptionReferenceVersion};
}
const displayNumber=(value,field,session,record)=>{
 if(field.unit!=='мВ'||session.unit!=='mm'||!filled(value))return typeof value==='string'&&Number.isFinite(parseNumber(value))?value.replace('.',','):value??'';
 const parsed=parseNumber(value);return Number.isFinite(parsed)?String(Number((parsed*(record.calibration?.mmPerMv??10)).toFixed(6))).replace('.',','):value;
};
function fieldMarkup(field,session,record){
 const answer=session.answers[field.id],id='description-'+field.id,unit=field.unit==='мВ'&&session.unit==='mm'?'мм':field.unit;
 let control;
 if(field.type==='number')control=`<div class="description-number"><input id="${id}" data-description-field="${field.id}" inputmode="decimal" autocomplete="off" value="${esc(displayNumber(answer,field,session,record))}" placeholder="—"><span>${esc(unit)}</span></div>`;
 else if(field.type==='choice')control=`<select id="${id}" data-description-field="${field.id}"><option value="">Выберите</option>${field.options.map(option=>`<option value="${esc(option)}" ${answer===option?'selected':''}>${esc(option)}</option>`).join('')}</select>`;
 else if(field.type==='multiple')control=`<div class="description-findings" role="group" aria-label="${esc(field.label)}">${field.options.map((option,index)=>`<label><input type="checkbox" data-description-finding="${esc(option)}" ${(answer??[]).includes(option)?'checked':''}>${esc(option)}</label>`).join('')}</div>`;
 else control=`<textarea id="${id}" data-description-field="${field.id}" rows="4" placeholder="Сформулируйте заключение">${esc(answer??'')}</textarea>`;
 return `<div class="description-field ${field.type==='number'||['regularity','origin'].includes(field.id)?'description-field-paired':'description-field-wide'}" data-description-row="${field.id}"><label ${field.type==='multiple'?'':`for="${id}"`}>${esc(field.label)}${field.lead?` <small>${esc(field.lead)}</small>`:''}</label>${control}<span class="description-feedback" data-description-feedback="${field.id}"></span></div>`;
}

export function mountDescriptionPanel(host,record){
 const session=sessionFor(record),ready=Object.keys(getVerifiedDescriptionItems(record)).length;
 const amplitudeCalibrated=Number.isFinite(record.calibration?.mmPerMv)&&record.calibration.mmPerMv>0;
 if(!amplitudeCalibrated)session.unit='mV';
 // Keep calibration evidence beside the form; never prefill the student's answers.
 host.innerHTML=`<form class="description-form" novalidate><div class="description-context"><span>По Мурашко–Струтынскому</span><span>Запись ${esc(record.id)}</span></div><div class="description-progress"><div class="description-steps" aria-label="Пять разделов описания">${descriptionGroups.map((group,index)=>`<button type="button" data-description-jump="${group.id}" aria-label="${index+1}. ${esc(group.title)}">${index+1}</button>`).join('')}</div><output data-description-progress></output></div><div class="description-result" hidden aria-live="polite"></div><div class="description-scroll">${descriptionGroups.map((group,index)=>`<details class="description-group" data-description-group="${group.id}" ${session.openGroups.includes(group.id)?'open':''}><summary><span class="description-group-number">${index+1}</span><span>${esc(group.title)}</span><small data-description-group-count="${group.id}"></small></summary><div class="description-group-body"><p class="description-hint">${esc(group.hint)}</p><div class="description-fields">${group.fields.map(field=>fieldMarkup(field,session,record)).join('')}</div></div></details>`).join('')}</div><footer class="description-footer"><div class="description-units"><span>Время — с · Амплитуда</span><select data-description-unit aria-label="Единицы амплитуды"><option value="mV" ${session.unit==='mV'?'selected':''}>мВ</option><option value="mm" ${session.unit==='mm'?'selected':''}>мм</option></select></div><p class="description-availability">${ready?`Проверка доступна для ${ready} параметров этой записи.`:'Эталон этой записи готовится. Пока сохраняется ваш разбор.'}</p><button type="submit" class="button description-finish">ЗАВЕРШИТЬ ОПИСАНИЕ</button><output class="description-save-status" role="status"></output></footer></form>`;
 const form=host.querySelector('form'),progress=host.querySelector('[data-description-progress]'),saveStatus=host.querySelector('.description-save-status');
 if(!amplitudeCalibrated)host.querySelector('[data-description-unit]').querySelectorAll('option').find(option=>option.value==='mm').disabled=true;
 const refreshProgress=()=>{
  const count=descriptionScoredFields.filter(field=>filled(session.answers[field.id])).length;
  progress.textContent=`Заполнено ${count} из ${descriptionScoredFields.length}`;
  descriptionGroups.forEach(group=>{
   const fields=group.fields.filter(field=>field.type!=='text'),answered=fields.filter(field=>filled(session.answers[field.id])).length;
   find(host,'group-count',group.id).textContent=`${answered}/${fields.length}`;
   find(host,'jump',group.id).classList.toggle('is-complete',answered===fields.length);
  });
 };
 const persist=()=>{
  session.updatedAt=new Date().toISOString();
  try{if(!globalThis.localStorage)throw new Error('No storage');localStorage.setItem(storagePrefix+record.id,JSON.stringify({version:1,recordId:record.id,signalSha256:record.sha256??null,...session}));saveStatus.textContent='Сохранено в этом браузере';}
  catch{saveStatus.textContent='Ответы сохранены до перезагрузки. Постоянное сохранение недоступно.';}
 };
 const clearResult=()=>{
  session.finished=false;host.querySelector('.description-result').hidden=true;
  host.querySelectorAll('[data-description-row]').forEach(row=>{row.classList.remove('is-correct','is-incorrect','is-neutral');row.style.removeProperty?.('--description-delay');});
  host.querySelectorAll('[data-description-feedback]').forEach(out=>out.textContent='');
 };
 host.querySelectorAll('[data-description-field]').forEach(control=>{
  const field=descriptionFields.find(field=>field.id===control.dataset.descriptionField);
  const update=()=>{
   let value=control.value;
   if(field.unit==='мВ'&&session.unit==='mm'&&filled(value)&&Number.isFinite(parseNumber(value)))value=String(parseNumber(value)/(record.calibration?.mmPerMv??10));
   session.answers[field.id]=value;clearResult();refreshProgress();persist();
  };
  control.addEventListener('input',update);control.addEventListener('change',update);
 });
 host.querySelectorAll('[data-description-finding]').forEach(control=>control.addEventListener('change',()=>{
  const normals=['ЭКГ в пределах нормы','Недостаточно данных'];
  if(control.checked){const exclusive=normals.includes(control.dataset.descriptionFinding);host.querySelectorAll('[data-description-finding]').forEach(other=>{if(other!==control&&(exclusive||normals.includes(other.dataset.descriptionFinding)))other.checked=false;});}
  session.answers.conclusion=[...host.querySelectorAll('[data-description-finding]')].filter(input=>input.checked).map(input=>input.dataset.descriptionFinding);
  clearResult();refreshProgress();persist();
 }));
 host.querySelectorAll('[data-description-group]').forEach(group=>group.addEventListener('toggle',()=>{session.openGroups=[...host.querySelectorAll('[data-description-group]')].filter(group=>group.open).map(group=>group.dataset.descriptionGroup);persist();}));
 host.querySelectorAll('[data-description-jump]').forEach(button=>button.onclick=()=>{
  const group=find(host,'group',button.dataset.descriptionJump);group.open=true;group.querySelector('summary').scrollIntoView?.({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 });
 host.querySelector('[data-description-unit]').addEventListener('change',event=>{
  session.unit=event.target.value;
  host.querySelectorAll('[data-description-field]').forEach(control=>{const field=descriptionFields.find(field=>field.id===control.dataset.descriptionField);if(field.unit==='мВ'){control.value=displayNumber(session.answers[field.id],field,session,record);control.parentElement.querySelector('span').textContent=session.unit==='mm'?'мм':'мВ';}});
  persist();
  if(session.finished)showResult(false);
 });
 const showResult=(animate=true)=>{
  const assessment=assessDescription(record,session.answers),result=host.querySelector('.description-result');result.hidden=false;
  result.innerHTML=assessment.total?`<strong>${assessment.points} из ${assessment.total}<span>${assessment.percent}%</span></strong>${scoreStrip(assessment,animate)}<p>Проверены параметры с готовым эталоном. Остальные сохранены без оценки.</p>`:'<strong>Описание сохранено</strong><p>Проверка включится после подготовки эталона этой ЭКГ.</p>';
  let index=0;
  assessment.results.forEach(answer=>{
   const row=find(host,'row',answer.id),out=find(host,'feedback',answer.id);
   const state=answer.status==='correct'?'correct':['incorrect','invalid'].includes(answer.status)?'incorrect':'neutral';
   if(!filled(session.answers[answer.id])&&answer.status==='unavailable')return;
   row.classList.add('is-'+state);row.style.setProperty?.('--description-delay',animate?`${index++*80}ms`:'0ms');
   const field=descriptionFields.find(field=>field.id===answer.id),expected=field.type==='number'?`${displayNumber(String(Number(answer.expected?.toFixed(3))),field,session,record)} ${field.unit==='мВ'&&session.unit==='mm'?'мм':field.unit}`:Array.isArray(answer.expected)?answer.expected.join(', '):answer.expected;
   out.textContent=answer.status==='correct'?'✓ Верно · +1':answer.status==='invalid'?'× Введите число':answer.status==='missing'?'× Не заполнено':answer.status==='incorrect'?`× Ошибка · Эталон: ${expected}. ${answer.explanation??''}`:'Сохранено · пока без оценки';
  });
  result.scrollIntoView?.({block:'nearest'});
 };
 form.onsubmit=event=>{event.preventDefault();session.finished=true;persist();showResult();};
 enhanceControls(host);refreshProgress();if(session.finished)showResult(false);
}
