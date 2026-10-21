import {writeFile,mkdir,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {modelRecords,generateEcg} from '../../dist/generator.js';
import {LEADS} from '../../dist/domain.js';
import {quickDescriptionIds} from '../../dist/description-schema.js';

// Record-specific short readings of the actual educational signals. These are
// descriptions, not new patient measurement keys or anatomical diagnoses.
const fmt=(n,d=2)=>Number(n.toFixed(d)).toString().replace('.',',');
const span=(values,unit)=>{
 const lo=Math.min(...values),hi=Math.max(...values);
 return (Math.abs(hi-lo)<.005?fmt(lo):fmt(lo)+'–'+fmt(hi))+' '+unit;
};
const pageDefaults={normal:'71–123',conduction:'95–100, 180–234',rhythm:'124–173',hypertrophy:'241–274',ischemia:'275–309'};
const references={};
const generatorSha256=createHash('sha256').update(await readFile(new URL('../../dist/generator.js',import.meta.url))).digest('hex');
for(const record of modelRecords){
 const signal=generateEcg(record),{schedule,fs,samples}=signal,events=schedule.events;
 const variant=record.variant??'',scenario=record.scenario;
 const waves=schedule.atrialWaves??schedule.atrial.map(start=>({start,kind:'sinus'}));
 const continuous=!!schedule.ventricular,af=scenario==='af'||variant.startsWith('af-'),flutter=scenario==='flutter'||variant.startsWith('flutter');
 const independent=scenario==='av3'||variant.startsWith('vt-');
 const irregularIntervals=events.slice(1).map((beat,i)=>beat.qrs-events[i].qrs);
 const mean=irregularIntervals.reduce((sum,n)=>sum+n,0)/irregularIntervals.length;
 const regular=irregularIntervals.length&&irregularIntervals.every(rr=>Math.abs(rr-mean)<=mean*.1);
 const ventricularKinds=new Set(['ventricular','fusion']),kinds=new Set(events.map(beat=>beat.kind??'sinus'));
 const ordinary=events.find(beat=>!ventricularKinds.has(beat.kind))??events[0];
 const width=beat=>ventricularKinds.has(beat.kind)?.16:scenario==='rbbb'?.14:scenario==='lbbb'?.15:scenario==='arrhythmia'?.08:record.qrs??.08;
 const slice=(lead,start,end)=>Array.from(samples[lead].slice(Math.ceil(start*fs),Math.floor(end*fs)+1));
 const extrema=(lead,start,end)=>{const a=slice(lead,start,end);return {max:Math.max(0,...a),min:Math.min(0,...a)};};
 const at=(lead,time)=>samples[lead][Math.round(time*fs)];
 const items=[];
 const add=(id,label,value,explanation,pages=record.pages??pageDefaults[record.topic])=>items.push({id,label,value,explanation,source:'murashko',pages});

 add('regularity','Ритм',continuous?'Отдельные циклы QRS не выделяются':regular?'Правильный':'Неправильный',
  continuous?'Волны желудочковой активности не разделены на обычные P–QRS–T.':
  'Интервалы между началами QRS: '+span(irregularIntervals,'с')+'. '+(regular?'Разброс укладывается в учебные ±10% от среднего.':'Есть изменение длительности циклов; источник определяется отдельно.'),'90–92');
 let origin=continuous?'Желудочковая волновая активность':af?'Фибрилляция предсердий':flutter?'Трепетание предсердий':scenario==='av3'?'Синусовые P и независимый желудочковый ритм':variant==='wandering'?'Миграция наджелудочкового водителя':variant.startsWith('vt-')?'Желудочковая серия на фоне независимых P':variant.startsWith('pac-')?'Синусовый ритм с предсердным эктопическим импульсом':kinds.size>1?'Основной ритм с эктопическими комплексами':kinds.has('atrial')?'Предсердный':kinds.has('junctional')?'Из АВ-соединения':kinds.has('ventricular')?'Желудочковый':'Синусовый';
 if(variant==='sss')origin='Тахиаритмия, пауза и замещающий комплекс';
 add('origin','Источник',origin,continuous?'Это учебная волновая схема, а не последовательность нормальных желудочковых комплексов.':
  independent?'Предсердную и желудочковую активацию отслеживают раздельно; совпадение отдельных волн не устанавливает проведение.':
  af||flutter?'Отдельные синусовые P не заданы; организованные F и неодинаковые f различают по предсердному рисунку.':
  'Сопоставлены предсердные волны и виды желудочковых событий именно этой модели.','92–95, 124–173');
 add('rate','Частота желудочков',continuous?'По отдельным QRS не рассчитывается':'Средняя ≈ '+fmt(60/mean,0)+'/мин',
  continuous?'Частоту непрерывных волн нельзя выдавать за частоту отдельных организованных сокращений.':
  '60 делится на средний интервал между отмеченными QRS; '+(regular?'одинаковые циклы дают одну частоту.':'мгновенная частота меняется примерно от '+fmt(60/Math.max(...irregularIntervals),0)+' до '+fmt(60/Math.min(...irregularIntervals),0)+'/мин.'));
 const associations=[];
 if(!continuous&&!independent&&!af&&!flutter&&variant!=='sss')for(const beat of events){
  if(ventricularKinds.has(beat.kind)||beat.kind==='junctional')continue;
  if(Number.isFinite(beat.pr)){associations.push(beat.pr);continue;}
  const p=waves.filter(p=>p.kind!=='retrograde'&&beat.qrs-p.start>=.05&&beat.qrs-p.start<=.30).at(-1);
  if(p)associations.push(beat.qrs-p.start);
 }
 add('pq','Связь P–QRS',independent?'Постоянной связи нет':af||flutter||continuous?'Отдельный PR не измеряется':associations.length?'PR проведённых циклов '+span(associations,'с'):!waves.length?'Связь P–QRS в модели не представлена':'P′ скрыты в QRS или следуют после него',
  scenario==='mobitz1'?'Перед выпадением QRS PR последовательно удлиняется; одного числа для всего ряда недостаточно.':
  scenario==='mobitz2'?'У проведённых комплексов PR постоянен; отдельный P не сопровождается QRS.':
  variant==='pac-blocked'?'У обычных циклов есть PR, но преждевременный P′ не даёт желудочкового ответа.':
  independent?'Не связывайте независимый P с ближайшим QRS только из-за расстояния между ними.':
  'Для PR нужны начало отдельного P и связанного с ним QRS; ретроградный P′ после QRS не образует положительный PR.','75, 94–100');
 add('qrs','Длительность QRS',continuous?'Отдельный QRS не очерчен':span(events.map(width),'с'),
  continuous?'Ширина обычного комплекса неприменима к непрерывным волнам.':kinds.has('ventricular')||kinds.has('fusion')?'В желудочковых событиях задан широкий комплекс; обычные и захваченные комплексы оцениваются отдельно.':'Указана полная ширина желудочкового шаблона, а не время до вершины R.','76–81, 95–100');
 let axis='Не оценивается по этой схеме';
 if(ordinary&&!continuous&&!af&&!flutter&&variant!=='sss'&&!ventricularKinds.has(ordinary.kind)){
  const net=lead=>{const t=ordinary.qrs,w=width(ordinary),all=extrema(lead,t,t+w),q=extrema(lead,t,t+w*.3),s=extrema(lead,t+w*.5,t+w);return all.max+q.min+s.min;};
  const i=net('I'),ii=net('II'),angle=Math.atan2((ii-i*.5)/Math.sin(Math.PI/3),i)*180/Math.PI;
  const location=angle>=30&&angle<70?'Нормальное':angle>=0&&angle<30?'Горизонтальное':angle>=70&&angle<=90?'Вертикальное':angle<0?'Влево по книжной классификации':'Вправо';
  axis=location+' · ориентировочно '+(angle>=0?'+':'')+fmt(angle,0)+'°';
 }
 if((af||flutter||variant==='sss')&&!continuous)axis='Ориентировочно горизонтальная по обычным QRS';
 add('axis','Электрическая ось',axis,axis.startsWith('Не оценивается')?'Непрерывные волны или меняющийся предсердный фон не используются для автоматического учебного угла.':'Оценка по суммам обычного QRS в I и II, без переноса на эктопические комплексы. Книжная граница 0° отличается от диапазона −30…+90° стандарта для взрослых.','101–113');
 const pPresence=continuous?'Отдельные P не выделяются':af?'Вместо P — неодинаковые f':flutter?'Вместо P — повторяющиеся F':waves.length?'Предсердные волны представлены':'Отдельные P в модели не заданы';
 add('p-presence','Предсердная активность',pPresence,
  independent?'P могут накладываться на разные части QRST и не обязаны предшествовать желудочковым комплексам.':variant==='sss'?'В быстрой части присутствует неодинаковый предсердный фон; пауза и замещающий QRS рассматриваются отдельно.':'Описывается фактический предсердный компонент сигнала; отсутствие видимого P не заменяется выдуманной предсердной частотой.','72–75, 92–95');
 const pKinds=new Set(waves.map(p=>p.kind));
 let pShape=!waves.length?'Форма отдельного P не определяется':scenario==='interatrial'||['atrial-left','atrial-both'].includes(variant)?'Широкий двухвершинный P · 0,14 с':variant==='atrial-right'?'Высокий заострённый P · 0,08 с':pKinds.size>1?'Форма P меняется между циклами':pKinds.has('retrograde')?'Отрицательный ретроградный P′':pKinds.has('lower')?'Отрицательный P′ во II':pKinds.has('middle')?'Двухфазный P′':pKinds.has('upper')?'Изменённый положительный P′':'Одинаковый положительный P во II';
 add('p-shape','Форма P',pShape,scenario==='interatrial'||variant.startsWith('atrial-')?record.explanation.split('. ')[0]+'.':'Описание относится к отведению II; двухфазность P в V1 сама по себе не означает патологию.','74–75, 120, 132–149');
 const profiles=record.profiles??{},qs=Object.keys(profiles).filter(lead=>profiles[lead].qs),qwave=Object.keys(profiles).filter(lead=>profiles[lead].qwave);
 let qrsShape=continuous?'Нет отдельных организованных QRS':scenario==='rbbb'?'rSR′ справа; широкий конечный S слева':scenario==='lbbb'?'Широкие изменённые комплексы; QS/rS справа':qs.length?'QS в '+qs.join(', '):qwave.length?'Широкий Q в '+qwave.join(', '):kinds.has('ventricular')||kinds.has('fusion')?'Изменённые широкие желудочковые комплексы':variant==='rvh-rsr'?'rSR′ в V1–V2':scenario==='rvh'?'Высокие правогрудные R, глубокие левые S':variant==='rvh-s'?'Преобладающий S в грудных отведениях':scenario==='lvh'||variant==='lvh-voltage'?'Высокие R в V5–V6, глубокие S в V1–V2':variant==='both-ventricles'?'Усиленные правые и левые желудочковые признаки':'Обычный узкий желудочковый рисунок';
 add('qrs-shape','Форма QRS',qrsShape,variant==='vt-capture'?'Среди широких комплексов есть захваченный и сливной; это разные виды активации.':record.topic==='hypertrophy'?'Вольтаж и форму сопоставляют в нескольких отведениях; модель не измеряет массу миокарда.':'Q/QS, расщепление и ширину оценивают вместе, не устанавливая некроз по одному зубцу.','76–81, 121');
 const complicated=continuous||af||flutter||variant==='sss'||kinds.has('ventricular')||kinds.has('fusion');
 let st='Отдельный ST на устойчивой изолинии не выделяется',tPolarity='Отдельный T не оценивается';
 if(!complicated&&ordinary){
  const time=ordinary.qrs,w=width(ordinary),up=[],down=[],negative=[],biphasic=[];
  const qt=scenario==='rbbb'||scenario==='lbbb'?.46:scenario==='hypertrophy'?.42:scenario==='arrhythmia'?(variant==='sinus-tachy'||variant.includes('tachy')||variant.startsWith('vt-')?.29:.4):record.qt??.4;
  const tStart=scenario==='rbbb'||scenario==='lbbb'?.23:scenario==='hypertrophy'?.20:scenario==='arrhythmia'?.15:record.profiles?Math.max(.18,w+.10):.17;
  const peak=record.profiles?(tStart+qt)/2:tStart+(qt-tStart)*.55;
  for(const lead of LEADS){const shift=at(lead,time+w+.04);if(shift>.025)up.push(lead);if(shift<-.025)down.push(lead);if(profiles[lead]?.biphasic)biphasic.push(lead);else if(at(lead,time+peak)<-.04)negative.push(lead);}
  st=up.length||down.length?[up.length?'Подъём: '+up.join(', '):'',down.length?'Депрессия: '+down.join(', '):''].filter(Boolean).join('; '):'В показанных отведениях — на изолинии';
  tPolarity=[negative.length?'Отрицательный: '+negative.join(', '):'',biphasic.length?'Двухфазный: '+biphasic.join(', '):''].filter(Boolean).join('; ')||'Преимущественно положительный';
 }else if(kinds.has('ventricular')||kinds.has('fusion')){st='Вторичные изменения при желудочковых комплексах';tPolarity=variant==='pvc-left'||variant.startsWith('vt-')?'T во II отрицательный при желудочковых комплексах':'T во II положительный при желудочковых комплексах';}
 else if(af||flutter||variant==='sss'){st='Без заданного желудочкового смещения; наложен предсердный фон';tPolarity='T во II положительный, в aVR отрицательный; возможны наложения f/F';}
 add('st-shape','Сегмент ST',st,complicated?'Не подменяйте вторичную реполяризацию, f/F-фон или непрерывную волну диагнозом ишемии.':'Знак смещения проверен на отсчётах через 40 мс после окончания QRS. Это описание модели, не универсальный диагностический порог ST.','82, 121–122');
 add('t-polarity','Зубец T',tPolarity,complicated?'Для оценки отдельного T нужны различимые границы QRST и учёт предсердного фона.':'Знаки сопоставлены между отведениями; отрицательный T в aVR ожидаем и сам по себе не доказывает ишемию.','82–86, 122');
 const sentence=record.explanation.split(/(?<=[.!?])\s+/)[0];
 add('conclusion','Краткое заключение',record.diagnosis,'Учебная модель. '+(sentence.length>240?sentence.slice(0,237)+'…':sentence));
 if(items.length!==12||items.some((item,i)=>item.id!==quickDescriptionIds[i]))throw Error('Invalid brief fields '+record.id);
 const hash=createHash('sha256');for(const [lead,values]of Object.entries(samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
 references[record.id]={recordId:record.id,status:'model-derived',modelSignature:JSON.stringify([record.scenario,record.variant,record.rr,record.pr,record.qrs,record.qt]),signalSha256:hash.digest('hex'),generatorSha256,items};
}
await mkdir(new URL('../../data/description/',import.meta.url),{recursive:true});
await writeFile(new URL('../../data/description/brief-models.json',import.meta.url),JSON.stringify({version:1,references},null,2)+'\n');
await writeFile(new URL('../../dist/brief-model-descriptions.js',import.meta.url),'// Generated from the actual educational model signals; never patient timing.\nexport const briefModelDescriptions='+JSON.stringify(references,null,1)+';\n');
console.log(JSON.stringify({models:Object.keys(references).length,briefItems:Object.values(references).reduce((n,r)=>n+r.items.length,0)}));
