import {hypertrophyDefinitions,classifyHypertrophy,hypertrophyVoltage} from './hypertrophy.js';
import {conductionDefinitions,classifyConduction} from './conduction.js';
import {LEADS} from './domain.js';
import {clinicalSignals} from './clinical.js';
import {coronaryRecords,coronaryProfiles} from './coronary.js';
import {arrhythmiaDefinitions,arrhythmiaSchedule,arrhythmiaVoltage} from './arrhythmias.js';

// Educational morphology model, in seconds and mV. This is not ECGSYN,
// a patient recording, or a diagnostic simulation of every disease variant.
// Compact, smooth pulses have exact supports; no raster tracing is involved.
export const FS=500, DURATION=8;
export const SCALE={pxPerSecond:100,pxPerMv:40,mmPerMv:10,note:'25 мм/с · 10 мм/мВ · малая клетка: 0,04 с / 0,1 мВ'};
const definitions=[
 ['ecg-01','Синусовый ритм','normal','normal',.96,'P перед каждым QRS; одинаковые RR. В модели PR = 0,16 с, QRS = 0,08 с, QT = 0,40 с.'],
 ['ecg-02','Гипертрофия правого желудочка','hypertrophy','rvh',.8,'Учебный R-тип: доминирующий R в V1, глубокий S в V5–V6, правое направление оси и отрицательный T в правых грудных отведениях.'],
 ['ecg-03','Гипертрофия левого желудочка','hypertrophy','lvh',.9,'Глубокий S в V1–V2 и высокий R в V5–V6. В модели S(V1) + R(V5) = 4,6 мВ; показаны вторичные изменения ST–T.'],
 ['ecg-04','АВ-блокада II степени · Мобитц II','conduction','mobitz2',.8,'Регулярные P. У проведённых комплексов PR постоянно 0,18 с; каждый четвёртый QRS выпадает.'],
 ['ecg-05','АВ-блокада II степени · Мобитц I','conduction','mobitz1',.8,'PR последовательно 0,16 → 0,22 → 0,28 с, затем P не проводится. После выпадения последовательность повторяется.'],
 ['ecg-06','Фибрилляция предсердий','rhythm','af',.7,'Нет организованных P; небольшие неповторяющиеся предсердные волны. RR нерегулярны. Это один учебный вариант ФП.'],
 ['ecg-07','Трепетание предсердий · 4:1','rhythm','flutter',.8,'Волны F с частотой 300/мин, особенно в II, III и aVF; регулярный желудочковый ритм 75/мин при проведении 4:1.'],
 ['ecg-08','Расчёт ЧСС · RR 0,78 с','normal','normal',.78,'Регулярный синусовый ритм: 60 / 0,78 ≈ 77 в минуту. PR = 0,16 с, QRS = 0,08 с, QT = 0,36 с. Измерьте соседние циклы в одном отведении.'],
 ['ecg-09','Расчёт ЧСС · 80 в минуту','normal','normal',.75,'RR = 0,75 с; ЧСС = 80 в минуту. PR = 0,16 с, QRS = 0,08 с, QT = 0,35 с. Все отведения показывают одну и ту же последовательность.'],
 ['ecg-10','Блокада правой ножки','conduction','rbbb',.9,'QRS = 0,14 с; rSR′ в V1–V2 и широкий конечный S в I, V5–V6. T в V1 направлен противоположно конечному R′.'],
 ['ecg-11','Блокада левой ножки','conduction','lbbb',.9,'QRS = 0,15 с; широкий раздвоенный R без Q в I, aVL, V5–V6, отрицательный комплекс в V1 и дискордантные ST–T.'],
 ['ecg-12','АВ-блокада I степени','conduction','av1',.9,'Каждый P проводится. PR постоянно 0,26 с, выпадений желудочковых комплексов нет.'],
 ['ecg-13','Полная АВ-блокада','conduction','av3',.8,'P с частотой 75/мин и независимые узкие QRS замещающего ритма 40/мин. Связь P–QRS меняется; видны наложения P на другие волны.']
];
export const modelRecords=[...definitions.map(([id,label,topic,scenario,rr,explanation])=>({
 id,label,diagnosis:label,topic,scenario,rr,generated:true,leads:true,duration:DURATION,
 kind:'Учебная модель',calibration:SCALE,source:'model',pages:'параметры генератора',explanation,
 limitations:'Синтетический пример типичных признаков. Не отражает все клинические варианты и не является записью пациента.'
})).map(r=>({...r,...(r.topic==='normal'?{qt:r.id==='ecg-08'?.36:r.id==='ecg-09'?.35:.40,source:'murashko',pages:'71–91'}:{}),...(r.topic==='rhythm'?{section:'atrial',quizFamily:r.scenario==='af'?'af':'flutter'}:{})})),...arrhythmiaDefinitions.map(r=>({...r,generated:true,leads:true,duration:DURATION,kind:'Учебная модель',calibration:SCALE,limitations:'Синтетическая схема признаков по Мурашко. Это не перенос кривых из рисунка и не запись пациента; дополнительные отведения заданы учебной моделью.'})),...hypertrophyDefinitions.map(r=>({...r,generated:true,leads:true,duration:DURATION,kind:'Учебная модель',calibration:SCALE,limitations:'Синтетическая схема признаков по Мурашко; не оцифровка книжной кривой и не запись пациента.'})),...conductionDefinitions.map(r=>({...r,generated:true,leads:true,duration:DURATION,kind:'Учебная модель',calibration:SCALE,limitations:'Синтетическая схема признаков по Мурашко. Это не оцифровка рисунка и не запись пациента.'})),...coronaryRecords.map(r=>({...r,generated:true,leads:true,duration:DURATION,kind:'Учебная модель',calibration:SCALE,source:'model',pages:'параметры генератора',limitations:'Синтетическая схема признаков ИБС. Гистологический вид поражения задан условием примера; ЭКГ не определяет его самостоятельно.'}))].map(classifyConduction).map(classifyHypertrophy);

// Half-cosine interpolation stays between control amplitudes and joins with
// zero slope: no overshoots, discontinuities, rectangular peaks or fake noise.
export function curve(t,nodes){
 if(t<nodes[0][0]||t>nodes.at(-1)[0])return 0;
 for(let i=1;i<nodes.length;i++)if(t<=nodes[i][0]){
  const [x0,y0]=nodes[i-1],[x1,y1]=nodes[i];
  return y0+(y1-y0)*(1-Math.cos(Math.PI*(t-x0)/(x1-x0)))/2;
 }
 return 0;
}
const wave=(t,start,width,amp,peak=.45)=>curve(t,[[start,0],[start+width*peak,amp],[start+width,0]]);
const standard=(q,r,s,width=.08)=>[[0,0],[width*.18,q],[width*.43,r],[width*.72,s],[width,0]];
const normalChest=[[-.02,.15,-.65],[-.03,.35,-1],[-.05,.75,-.75],[-.06,1.15,-.3],[-.08,1.3,-.12],[-.06,1.05,-.06]];

function validateModelIntervals(record){
 for(const [name,min,max] of [['rr',.4,2],['pr',.04,.5],['qrs',.04,.2],['qt',.2,.6]])if(record[name]!==undefined&&(!Number.isFinite(record[name])||record[name]<min||record[name]>max))throw new RangeError(name+' outside educational model range');
}
export function beatSchedule(record){
 validateModelIntervals(record);
 if(record.scenario==='arrhythmia')return arrhythmiaSchedule(record,DURATION);
 const rr=record.rr??.96,scenario=record.scenario??'normal',events=[],atrial=[];
 if(scenario==='af'){
  const intervals=[.62,.91,.48,.76,.55,1.03,.67,.46,.83,.58];
  for(let t=.5,n=0;t<DURATION;t+=intervals[n++%intervals.length])events.push({qrs:t,pr:null});
 }else if(scenario==='flutter'){
  for(let t=.5;t<DURATION;t+=.8)events.push({qrs:t,pr:null});
 }else if(scenario==='av3'){
  for(let p=.15;p<DURATION;p+=rr)atrial.push(p);
  for(let t=.55;t<DURATION;t+=1.5)events.push({qrs:t,pr:null});
 }else{
  for(let n=0,p=.5-(record.pr??.16);p<DURATION;p+=rr,n++){
   if(scenario==='saBlock'&&n%4===3)continue;
   atrial.push(p);
   const pr=scenario==='mobitz1'?[.16,.22,.28,null][n%4]:scenario==='mobitz2'?(n%4===3?null:.18):scenario==='av1'?.26:(record.pr??.16);
   if(pr!==null)events.push({qrs:p+pr,pr});
  }
 }
 return {events,atrial};
}
function morphology(scenario,lead,width){
 const profile=coronaryProfiles[scenario]?.[lead];
 if(profile){
  const st=profile.st??0;
  if(profile.qs)return [[0,0],[width*.45,-.95],[width,st]];
  if(profile.qwave)return [[0,0],[.018,-.45],[.042,0],[.060,.60],[.080,-.06],[width,st]];
  const base=lead==='I'?[-.06,.75,-.12]:lead==='II'?[-.03,.60,-.08]:normalChest[+lead.slice(1)-1];
  const points=standard(profile.q??base[0],profile.r??base[1],profile.s??base[2],width);points.at(-1)[1]=st;return points;
 }
 if(lead==='I'||lead==='II'){
  if(scenario==='lbbb')return lead==='I'?[[0,0],[.055,.95],[.072,.7],[.095,1.15],[width,0]]:[[0,0],[.055,.4],[.075,.25],[.10,.48],[width,0]];
  if(scenario==='rbbb')return [[0,0],[.012,lead==='I'?-.06:-.03],[.035,lead==='I'?.8:.65],[.072,0],[.10,lead==='I'?-.35:-.18],[width,0]];
  if(scenario==='lvh')return standard(-.07,lead==='I'?1.4:.45,lead==='I'?-.1:-.2,width);
  if(scenario==='rvh')return standard(-.03,lead==='I'?.12:.8,lead==='I'?-.65:-.15,width);
  return standard(lead==='I'?-.06:-.03,lead==='I'?.75:.6,lead==='I'?-.12:-.08,width);
 }
 const index=+lead.slice(1)-1;
 if(scenario==='rbbb')return index<2?[[0,0],[.024,.25],[.050,-.35],[.10,index===0?1.15:1.3],[width,0]]:[[0,0],[.014,-.04],[.036,.8+index*.08],[.075,0],[.105,-.32],[width,0]];
 if(scenario==='lbbb')return index<3?[[0,0],[.015,.08],[.065,-1.1-index*.15],[width,0]]:[[0,0],[.055,1.0+(index-3)*.2],[.075,.8+(index-3)*.15],[.10,1.3+(index-3)*.2],[width,0]];
 if(scenario==='lvh')return standard(...[[-.02,.15,-2],[-.03,.35,-2.3],[-.05,.8,-1.4],[-.06,1.8,-.5],[-.08,2.6,-.15],[-.06,2.2,-.08]][index],width);
 if(scenario==='rvh')return standard(...[[-.03,1.3,-.2],[-.03,1.1,-.3],[-.04,.7,-.7],[-.03,.4,-1],[-.02,.25,-1.2],[-.02,.2,-.9]][index],width);
 return standard(...normalChest[index],width);
}
function channel(t,lead,record,schedule){
 if(record.scenario==='hypertrophy')return hypertrophyVoltage(t,lead,record,schedule,{curve,wave,morphology});
 if(schedule.rhythm)return arrhythmiaVoltage(t,lead,record,schedule,{curve,wave,morphology});
 const scenario=record.scenario,block=scenario==='lbbb'||scenario==='rbbb';
 const width=block?(scenario==='lbbb'?.15:.14):(record.qrs??.08);
 const nodes=morphology(scenario,lead,width),isChest=lead.startsWith('V'),index=isChest?+lead.slice(1)-1:0;
 let v=0;
 const pAmp=lead==='I'?.10:lead==='II'?.15:[.06,.09,.10,.10,.08,.07][index];
 for(const p of schedule.atrial){
  if(scenario==='interatrial'){
   if(lead==='V1')v+=wave(t,p,.07,.07)+wave(t,p+.07,.07,-.045);
   else v+=curve(t-p,[[0,0],[.04,pAmp],[.07,pAmp*.45],[.10,pAmp],[.14,0]]);
  }else if(lead==='V1')v+=wave(t,p,.04,.07)+wave(t,p+.04,.04,-.045);
  else v+=wave(t,p,.08,pAmp);
 }
 for(const {qrs} of schedule.events){
  v+=curve(t-qrs,nodes);
  const profile=coronaryProfiles[scenario]?.[lead];
  if(profile){
   const st=profile.st??0,endST=st+(profile.slope??0),tStart=Math.max(.18,width+.10),qt=record.qt??.44;
   const tAmp=profile.t??(lead==='I'?.20:lead==='II'?.22:[.08,.18,.26,.30,.25,.20][index]);
   const repolarization=profile.biphasic?[[width,st],[tStart,endST],[tStart+.06,tAmp],[tStart+.14,-.32],[qt,0]]:[[width,st],[tStart,endST],[(tStart+qt)/2,tAmp],[qt,0]];
   // QRS ends at the displaced J point; ST and T join continuously.
   if(t-qrs>width)v+=curve(t-qrs,repolarization);
   continue;
  }
  let tAmp=lead==='I'?.20:lead==='II'?.22:[.08,.18,.26,.30,.25,.20][index],st=0;
  if(scenario==='lvh'){
   if(lead==='I'||(isChest&&index>=3)){tAmp=-.25;st=-.10;}
   else if(isChest&&index<2){tAmp=.32;st=.06;}
  }
  if(scenario==='rvh'&&isChest&&index<3){tAmp=-.20;st=-.05;}
  if(scenario==='rbbb'&&isChest&&index<2)tAmp=-.25;
  if(scenario==='lbbb'){tAmp=isChest&&index<3?.32:-.28;st=isChest&&index<3?.08:-.07;}
  const qt=block?.46:(record.qt??.40),tStart=block?.23:.17;
  v+=curve(t-qrs,[[width,0],[width+.02,st],[tStart,st],[tStart+.01,0],[qt,0]]);
  v+=wave(t,qrs+tStart,qt-tStart,tAmp,.55);
 }
 if(scenario==='af'){
  const a=lead==='II'?.035:lead==='I'?.018:isChest?.020:.025;
  v+=a*(Math.sin(2*Math.PI*6.7*t+.7*Math.sin(2*Math.PI*.43*t))+.45*Math.sin(2*Math.PI*9.1*t+.8));
 }
 if(scenario==='flutter'){
  const phase=((t-.14)% .2+.2)%.2;
  const a=lead==='II'?.20:lead==='I'?.07:isChest?(index===0?-.13:.07):.1;
  // Continuous sloping F waves, not a discontinuous sawtooth/reset.
  v+=curve(phase,[[0,0],[.15,-a],[.19,a*.30],[.2,0]]);
 }
 return v;
}
const cache=new Map();
export function generateEcg(record){
 if(record.id==='heart-constructor'&&record.customSignal)return record.customSignal;
 if(record.digital){const raw=clinicalSignals[record.id];return {fs:raw.fs,duration:raw.duration,samples:Object.fromEntries(Object.entries(raw.channels).map(([lead,s])=>[lead,Float64Array.from(s.adc,v=>(v-s.baseline)/s.gain)]))};}
 validateModelIntervals(record);
 const key=JSON.stringify([record.scenario,record.variant,record.rr,record.pr,record.qrs,record.qt]);
 if(cache.has(key))return cache.get(key);
 const schedule=beatSchedule(record),samples=Object.fromEntries(LEADS.map(l=>[l,new Float64Array(FS*DURATION+1)]));
 for(let n=0;n<=FS*DURATION;n++){
  const t=n/FS,I=channel(t,'I',record,schedule),II=channel(t,'II',record,schedule);
  samples.I[n]=I;samples.II[n]=II;samples.III[n]=II-I;samples.aVR[n]=-(I+II)/2;samples.aVL[n]=I-II/2;samples.aVF[n]=II-I/2;
  for(const lead of LEADS.slice(6))samples[lead][n]=channel(t,lead,record,schedule);
 }
 const result={fs:FS,duration:DURATION,samples,schedule};
 if(cache.size>=32)cache.delete(cache.keys().next().value);cache.set(key,result);return result;
}
export function sampleTraces(record,start=0,duration=DURATION,{includePath=true}={}){
 if(!Number.isFinite(start)||start<0)throw new RangeError('window start must be finite and nonnegative');
 if(!Number.isFinite(duration)||duration<=0)throw new RangeError('window duration must be finite and positive');
 const {samples,fs}=generateEcg(record),out={};
 const first=Math.round(start*fs),last=Math.min(samples.I.length-1,Math.round((start+duration)*fs));
 if(last<=first)throw new RangeError('window must contain at least two recorded samples');
 for(const lead of LEADS){
  const a=samples[lead];let low=0,high=0;
  for(let n=first;n<=last;n++){low=Math.min(low,-a[n]*40);high=Math.max(high,-a[n]*40);}
  const x0=first/fs*100,y0=low,w=(last-first)/fs*100,h=high-low;
  let line='';if(includePath)for(let n=first;n<=last;n++)line+=(n===first?'M':' L')+((n-first)/fs*100).toFixed(2)+','+(-a[n]*40-y0).toFixed(3);
  out[lead]={box:[x0,y0,w,h],baseline:0,...(includePath?{line}:{})};
 }
 return out;
}
