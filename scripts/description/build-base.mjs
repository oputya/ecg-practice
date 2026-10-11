// Reproducible seed data for the description panel. Only the three explicitly
// inspected normal generators are enabled. Patient annotations are queued,
// never promoted from diagnosis codes into measurement truth.
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {modelRecords,generateEcg} from '../../dist/generator.js';
import {clinicalRecords} from '../../dist/clinical.js';
import {bookRecords} from '../../dist/content.js';
import {descriptionScoredFields} from '../../dist/description-schema.js';
const directory=new URL('../../data/description/',import.meta.url);
await mkdir(directory,{recursive:true});
const round=value=>Number(value.toFixed(6));
const digest=signal=>{const hash=createHash('sha256');for(const [lead,values]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}return hash.digest('hex');};
const signature=record=>JSON.stringify([record.scenario,record.variant,record.rr,record.pr,record.qrs,record.qt]);
const enabledIds=['ecg-01','ecg-08','ecg-09'];
const references={};
const generatorSha256=createHash('sha256').update(await readFile(new URL('../../dist/generator.js',import.meta.url))).digest('hex');
for(const id of enabledIds){
 const record=modelRecords.find(record=>record.id===id),signal=generateEcg(record),{fs,samples,schedule}=signal;
 const beat=schedule.events[2],qrs=beat.qrs,pr=beat.pr,width=record.qrs??.08,qt=record.qt??.4;
 const slice=(lead,start,end)=>Array.from(samples[lead].slice(Math.ceil(start*fs-1e-6),Math.floor(end*fs+1e-6)+1));
 const max=(lead,start,end)=>Math.max(...slice(lead,start,end));
 const min=(lead,start,end)=>Math.min(...slice(lead,start,end));
 const rr=schedule.events[3].qrs-qrs,q=Math.abs(min('II',qrs,qrs+width*.25)),rII=max('II',qrs,qrs+width);
 let qEnd;
 for(let sample=Math.ceil((qrs+width*.18)*fs);sample<Math.floor((qrs+width*.43)*fs);sample++){
  const a=samples.II[sample],b=samples.II[sample+1];if(a<0&&b>=0){qEnd=(sample-a/(b-a))/fs-qrs;break;}
 }
 const sum=lead=>max(lead,qrs,qrs+width)+min(lead,qrs,qrs+width*.25)+min(lead,qrs+width*.5,qrs+width);
 const sigmaI=sum('I'),sigmaII=sum('II'),alpha=Math.atan2((sigmaII-sigmaI*.5)/Math.sin(Math.PI/3),sigmaI)*180/Math.PI;
 const evidence={kind:'generator-support-and-samples',generatorSha256,lead:'II',cycle:{qrsStart:round(qrs),pStart:round(qrs-pr),pEnd:round(qrs-pr+.08),qrsEnd:round(qrs+width),tStart:round(qrs+.17),tEnd:round(qrs+qt)}};
 const reference={recordId:id,version:1,modelSignature:signature(record),signalSha256:digest(signal),status:'partial',evidence,items:{}};
 const numeric=(id,value,tolerance,explanation)=>{const field=descriptionScoredFields.find(field=>field.id===id);reference.items[id]={status:'verified',type:'number',value:round(value),tolerance,unit:field.unit,...(field.lead?{lead:field.lead}:{}),explanation};};
 const choice=(id,value,explanation)=>reference.items[id]={status:'verified',type:'choice',value,explanation};
 numeric('rr',rr,.012,'Расстояние между соседними QRS в этой модели.');
 numeric('rate',60/rr,2,'ЧСС рассчитана по постоянному R–R именно этой модели.');
 numeric('pq',pr,.012,'От начала P до начала QRS в II.');
 numeric('qrs',width,.012,'От первого отклонения QRS до окончания комплекса в II.');
 numeric('p-duration',.08,.012,'Границы отдельной предсердной волны в II заданы генератором.');
 numeric('p-amplitude',max('II',qrs-pr,qrs-pr+.08),.02,'Положительная вершина P относительно нулевой изолинии в II.');
 numeric('q-duration',qEnd,.006,'Начальная отрицательная часть QRS в II, до первого пересечения изолинии.');
 numeric('q-amplitude',q,.015,'Глубина начального Q относительно изолинии в II.');
 numeric('q-ratio',q/rII*100,2,'Глубина Q разделена на высоту R в том же отведении II.');
 numeric('r-amplitude',max('V5',qrs,qrs+width),.03,'Высота R в V5 по отсчётам этой модели.');
 numeric('s-amplitude',Math.abs(min('V1',qrs,qrs+width)),.03,'Глубина S в V1 по отсчётам этой модели.');
 numeric('j',samples.II[Math.round((qrs+width)*fs)],.025,'В конце QRS этой модели сигнал возвращается на изолинию.');
 numeric('st-shift',samples.II[Math.round((qrs+width+.08)*fs)],.025,'В II, через 80 мс после окончания QRS, ST находится на изолинии.');
 numeric('t-amplitude',max('II',qrs+.17,qrs+qt),.02,'Амплитуда T в II по отсчётам этой модели.');
 numeric('qt',qt,.016,'От начала QRS до возврата T на изолинию в II.');
 numeric('qtc',qt/Math.sqrt(rr),.02,'Учебный расчёт QTc по Базетту, с использованием QT и R–R этой модели.');
 numeric('angle',alpha,5,'Угол восстановлен из алгебраических сумм QRS в I и II; классификация положения — по Мурашко.');
 numeric('vat-v1',width*.43,.006,'От начала QRS до вершины R в V1; положение вершины задано узлами генератора.');
 numeric('vat-v6',width*.43,.006,'От начала QRS до вершины R в V6; положение вершины задано узлами генератора.');
 choice('regularity','Правильный ритм','Желудочковые циклы этой модели повторяются через одинаковые интервалы.');
 choice('origin','Синусовый','Одинаковые положительные P в II предшествуют каждому QRS с постоянным PR.');
 choice('conduction','Без выявленных нарушений','В синтетическом примере каждый P проводится, специальных нарушений проведения не задано.');
 choice('av-block','Нет','Все предсердные импульсы этой модели проведены с постоянным PR.');
 choice('bundle-block','Без выявленных нарушений','В этой модели задан обычный узкий QRS без морфологии блокады ножек.');
 choice('axis',alpha>=30&&alpha<70?'Нормальное':alpha>=0&&alpha<30?'Горизонтальное':alpha>=70&&alpha<=90?'Вертикальное':alpha<0?'Отклонение влево':'Отклонение вправо','Положение по рассчитанному углу α в книжной классификации Мурашко.');
 choice('transition','V3','В V3 амплитуды R и глубина S одинаковы; V2 имеет преобладающий S, V4 — R.');
 choice('p-presence','Определяется','P имеет отдельные границы перед QRS в II.');
 choice('p-polarity','Положительный','Предсердная волна в II направлена вверх от изолинии.');
 choice('p-shape','Без заметной деформации','Одиночная плавная предсердная волна в II без расщепления.');
 choice('qrs-shape','Без заметной деформации','В II обычная последовательность Q–R–S без дополнительного R′.');
 choice('st-shape','На изолинии','ST в II на нулевой изолинии до начала T.');
 choice('t-polarity','Положительный','T в II направлен вверх от изолинии.');
 reference.items.conclusion={status:'verified',type:'multiple',value:['ЭКГ в пределах нормы'],explanation:'Этот синтетический пример демонстрирует обычный синусовый шаблон.'};
 references[id]=reference;
}
await writeFile(new URL('reviewed-models.json',directory),JSON.stringify({version:1,references},null,2)+'\n');
await writeFile(new URL('../../dist/description-reviewed-models.js',import.meta.url),'// Generated by scripts/description/build-base.mjs; verify before enabling more models.\nexport const reviewedModelDescriptions='+JSON.stringify(references,null,1)+';\n');
const catalogue=[...modelRecords,...clinicalRecords,...bookRecords].map(record=>({recordId:record.id,label:record.label,kind:record.digital?'patient':record.generated?'model':'illustration',source:record.source,sourceUrl:record.sourceUrl??null,signalSha256:record.sha256??references[record.id]?.signalSha256??null,fs:record.digital||record.generated?500:null,calibration:record.calibration??null,status:references[record.id]?'partial':'awaiting-review',verifiedFields:Object.keys(references[record.id]?.items??{}),pendingFields:descriptionScoredFields.map(field=>field.id).filter(id=>!references[record.id]?.items[id]),...(record.digital?{originalReport:record.report,diagnosticCodes:record.codes,landmarks:[],note:'Диагностическая аннотация не заменяет измерения P/QRS/T/ST; границы требуют разметки и проверки.'}:{})}));
await writeFile(new URL('catalogue.json',directory),JSON.stringify({version:1,records:catalogue},null,2)+'\n');
console.log(JSON.stringify({records:catalogue.length,patients:clinicalRecords.length,enabledModels:enabledIds.length,verifiedParameters:Object.values(references).reduce((count,ref)=>count+Object.keys(ref.items).length,0)}));
