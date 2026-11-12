import {curve,FS,DURATION,SCALE} from '../generator.js';
import {LEADS} from '../domain.js';
import {DEFAULT_DIMENSIONS,dimensionsUnchanged} from './dimensions.js';
import {geometryEcgSignature,GEOMETRY_ECG_LEADS} from './geometry-ecg.js';
import {DEFAULT_VALVE_CONTROLS,valveDiseaseFromParameters} from './valve-disease.js';

// Explicit teaching inputs, never an inverse reconstruction of patient anatomy.
export const DEFAULT_HEART_PARAMETERS=Object.freeze({mode:'physiological',rhythm:'sinus',heartRate:75,atrialRate:300,flutterRatio:4,escapeRate:40,avBlock:'none',bundle:'none',accessory:'none',normalPr:160,pr:160,qrs:80,qt:400,axis:60,hypertrophy:'none',hypertrophySeverity:.5,tissue:'normal',tissueSeverity:.7,territory:'anterior',contractility:1,...DEFAULT_DIMENSIONS,...DEFAULT_VALVE_CONTROLS});
const enums={mode:['physiological','free'],rhythm:['sinus','af','flutter','asystole'],avBlock:['none','first','mobitz1','mobitz2','complete'],bundle:['none','rbbb','lbbb'],accessory:['none','left','right'],hypertrophy:['none','lvh','rvh'],tissue:['normal','ischemia','injury','necrosis'],territory:['anterior','inferior','lateral']};
const ranges={heartRate:[30,150],atrialRate:[200,350],flutterRatio:[2,8],escapeRate:[25,60],normalPr:[120,300],pr:[80,400],qrs:[60,180],qt:[240,550],axis:[-180,180],hypertrophySeverity:[0,1],tissueSeverity:[0,1],contractility:[0,1]};
for(const name of Object.keys(DEFAULT_DIMENSIONS))ranges[name]=[.8,1.25];
for(const name of Object.keys(DEFAULT_VALVE_CONTROLS))ranges[name]=[0,1];
export function normalizeHeartParameters(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('Ожидаются параметры сердца');
 const p={...DEFAULT_HEART_PARAMETERS};
 for(const key of Object.keys(p))if(Object.hasOwn(input,key))p[key]=input[key];
 for(const [key,values]of Object.entries(enums))if(!values.includes(p[key]))throw new RangeError('Недопустимое значение: '+key);
 for(const [key,[min,max]]of Object.entries(ranges))if(typeof p[key]!=='number'||!Number.isFinite(p[key])||p[key]<min||p[key]>max)throw new RangeError('Параметр вне диапазона: '+key);
 if(!Number.isInteger(p.flutterRatio))throw new RangeError('Кратность проведения должна быть целой');
 return p;
}
export function assessHeartParameters(p){
 const issues=[],issue=(message,severity='warning')=>issues.push({severity,message});
 const constraint=message=>issue(message,p.mode==='physiological'?'error':'warning');
 if(p.rhythm!=='sinus'&&p.avBlock!=='none')issue('Выбранная АВ-блокада реализована только для синусовых импульсов. Верните синусовый ритм или отключите АВ-блокаду.','error');
 if(p.bundle!=='none'&&p.qrs<120)constraint('При полной блокаде ножки задайте QRS не менее 120 мс.');
 if(p.bundle==='none'&&p.accessory==='none'&&p.qrs>=120)issue('Широкий QRS без выбранного механизма: форма показана условно.');
 if(p.rhythm==='sinus'&&p.avBlock==='none'&&p.accessory==='none'&&(p.pr<120||p.pr>200))constraint('Для обычного АВ-проведения задайте PR 120–200 мс; для удлинения выберите АВ-блокаду I степени.');
 if(p.accessory!=='none'){
  if(p.rhythm!=='sinus'||p.avBlock!=='none'||p.bundle!=='none')issue('Дополнительный путь пока моделируется при синусовом ритме без АВ-блокады и блокады ножки. Сочетание этих механизмов ещё не реализовано.','error');
  if(p.pr>=120||p.qrs<120)constraint('Для выбранного примера предвозбуждения задайте PR менее 120 мс и QRS не менее 120 мс.');
  if(p.normalPr-p.pr<20||p.normalPr-p.pr>p.qrs-40)issue('Обычное возбуждение должно приходить на 20 мс или более после начала дельта-волны, оставляя не менее 40 мс до конца QRS. Измените PR, обычный путь или QRS.','error');
  issue('Сторона дополнительного пути выбрана вами. Его положение и форма дельта-волны — учебный пример; это не локализация пути по ЭКГ и не диагноз клинического синдрома WPW.');
 }
 if(['first','mobitz2'].includes(p.avBlock)&&p.pr<=200&&p.avBlock==='first')constraint('При АВ-блокаде I степени задайте PR более 200 мс.');
 if(p.avBlock==='mobitz1'&&p.pr+120>=60000/p.heartRate)constraint('В цикле Венкебаха наибольший PR достигает следующего предсердного импульса. Уменьшите ЧСС или исходный PR.');
 const ventricularRate=p.rhythm==='flutter'?p.atrialRate/p.flutterRatio:p.avBlock==='complete'?p.escapeRate:p.heartRate;
 if(p.rhythm!=='asystole'&&p.qt>=60000/ventricularRate-40)constraint('QT почти достигает следующего QRS: реполяризация перекрывает следующий цикл. Уменьшите QT или частоту.');
 if(p.qt<=p.qrs+80)constraint('QT должен оставлять время для сегмента ST и зубца T после QRS.');
 if(p.pr<120&&p.rhythm==='sinus'&&p.accessory==='none')issue('Укороченный PR сам по себе не доказывает наличие дополнительного пути. Для примера с дельта-волной выберите дополнительный путь.');
 if(p.bundle!=='none'&&p.avBlock!=='none')issue('АВ-блокада и блокада ножки объединены как учебные механизмы. Задержка ножки и АВ-проведение размечены раздельно.');
 if(p.rhythm==='asystole')issue('Асистолия: электрическая активность и сокращения отсутствуют; остальные электрические настройки сохранены для возврата к ритму.');
 if(p.contractility!==1)issue('Сократимость задана отдельно: её изменение не подменяет электрические события и не обязано менять ЭКГ.');
 if(!dimensionsUnchanged(p))issues.push({severity:'warning',code:'geometry',message:'Ожидается электрический расчёт по изменённой геометрии сердца.'});
 if(Object.keys(DEFAULT_VALVE_CONTROLS).some(key=>p[key]>0))issues.push({severity:'warning',code:'valves',message:'Параметры клапанов меняют движение створок. Нагрузка и ремоделирование камер автоматически не рассчитываются; геометрия и электрические параметры задаются отдельно.'});
 if(p.mode==='free')issue('Свободный режим: необычные сочетания показаны условно, без утверждения о физиологической совместимости.');
 return issues;
}
function scheduleFor(p){
 const events=[],atria=[],atrial=[],rr=60/p.heartRate,pr=p.pr/1000,width=p.qrs/1000;
 if(p.rhythm==='asystole')return {events,atria,atrial};
 if(p.rhythm==='af'){
  // Fixed irregular sequence, rescaled to the requested mean RR; no random noise.
  const variation=[.82,1.23,.65,1.05,.76,1.39,.91,.62,1.12,.78],mean=variation.reduce((a,b)=>a+b,0)/variation.length;
  for(let t=.5,n=0;t<DURATION;t+=rr*variation[n++%variation.length]/mean)events.push({qrs:t,pr:null});
 }else if(p.rhythm==='flutter'){
  const interval=60/p.atrialRate*p.flutterRatio;
  for(let t=.5;t<DURATION;t+=interval)events.push({qrs:t,pr:null});
 }else{
  for(let n=0,start=.5-pr;start<DURATION;start+=rr,n++){
   const independent=p.avBlock==='complete',dropped=['mobitz1','mobitz2'].includes(p.avBlock)&&n%4===3;
   const delay=pr+(p.avBlock==='mobitz1'?[0,.06,.12,0][n%4]:0);
   const qrs=independent||dropped?null:start+delay;
   atrial.push(start);atria.push({start,duration:.08,qrs,kind:'sinus',relation:independent?'independent':dropped?'blocked':'conducted',...(p.accessory!=='none'?{accessoryStart:start+.04}:{}),...(dropped?{blockedUntil:Math.min(DURATION,start+Math.max(.24,pr))}:{})});
   if(qrs!==null&&qrs<DURATION)events.push({qrs,pr:delay,...(p.accessory!=='none'?{normalQrs:start+p.normalPr/1000}:{})});
  }
  if(p.avBlock==='complete')for(let t=.55;t<DURATION;t+=60/p.escapeRate)events.push({qrs:t,pr:null});
 }
 return {events,atria,atrial,width};
}
const chest=[[-.02,.15,-.65],[-.03,.35,-1],[-.05,.75,-.75],[-.06,1.15,-.3],[-.08,1.3,-.12],[-.06,1.05,-.06]];
const enlarged={lvh:[[-.02,.15,-2],[-.03,.35,-2.3],[-.05,.8,-1.4],[-.06,1.8,-.5],[-.08,2.6,-.15],[-.06,2.2,-.08]],rvh:[[-.03,1.3,-.2],[-.03,1.1,-.3],[-.04,.7,-.7],[-.03,.4,-1],[-.02,.25,-1.2],[-.02,.2,-.9]]};
const territories={anterior:[.15,-.1,.3,.9,1,1,.6,.3],inferior:[-.25,1,-.2,-.25,-.15,0,.1,.25],lateral:[1,.25,-.3,-.2,0,.25,1,1]};
const wave=(t,start,width,amp)=>curve(t,[[start,0],[start+width*.45,amp],[start+width,0]]);
function qrsNodes(p,lead){
 const width=p.qrs/1000,isChest=lead.startsWith('V'),i=isChest?+lead.slice(1)-1:0;
 let q,r,s;
 if(isChest){[q,r,s]=chest[i];if(p.hypertrophy!=='none'){const target=enlarged[p.hypertrophy][i],k=p.hypertrophySeverity;[q,r,s]=[q,r,s].map((v,j)=>v+(target[j]-v)*k);}}
 else{const angle=(p.axis-(lead==='II'?60:0))*Math.PI/180,gain=1+(p.hypertrophy==='lvh'?.6:p.hypertrophy==='rvh'?.25:0)*p.hypertrophySeverity;[q,r,s]=[-.05,1,-.1].map(v=>v*Math.cos(angle)*gain);}
 const region=territories[p.territory][isChest?i+2:lead==='I'?0:1],severity=p.tissue==='normal'?0:p.tissueSeverity;
 const j=p.tissue==='injury'?.22*region*severity:0;
 if(p.tissue==='necrosis'&&region>0){const k=region*severity;q-=.65*k;r*=1-k;}
 let nodes=[[0,0],[width*.18,q],[width*.43,r],[width*.72,s],[width,j]];
 if(p.bundle==='rbbb')nodes=isChest&&i<2?[[0,0],[width*.17,.25],[width*.36,-.35],[width*.72,1.15+i*.15],[width,j]]:[[0,0],[width*.1,q],[width*.27,r],[width*.52,0],[width*.75,-.35*(isChest?1:Math.cos((p.axis-(lead==='II'?60:0))*Math.PI/180))],[width,j]];
 if(p.bundle==='lbbb')nodes=isChest&&i<3?[[0,0],[width*.1,.08],[width*.47,-1.1-i*.15],[width,j]]:[[0,0],[width*.36,r*.85],[width*.5,r*.65],[width*.7,r],[width,j]];
 // A superimposed loss of initial forces is explicit; no inverse lesion measurement.
 if(p.bundle!=='none'&&p.tissue==='necrosis'&&region>0){nodes=nodes.map(([x,y],index)=>[x,index>0&&index<nodes.length-1?y*(1-region*severity*.7):y]);nodes.splice(1,0,[width*.08,-.5*region*severity]);}
 if(p.accessory!=='none'){
  // One explicit fusion model: slow initial ventricular activation, then the
  // ordinary pathway at its separately scheduled arrival. Not an AP-localizer.
  const delta=Math.max(.01,Math.min(width-.02,(p.normalPr-p.pr)/1000)),remaining=width-delta;
  const polarity=isChest?(i===0&&p.accessory==='right'?-1:1):Math.cos((p.axis-(lead==='II'?60:0))*Math.PI/180);
  const amplitude=.24*polarity;
  nodes=[[0,0],[delta*.5,amplitude*.35],[delta,amplitude],[delta+remaining*.43,r],[delta+remaining*.72,s],[width,j]];
 }
 return {nodes,j,region};
}
function channel(t,lead,p,schedule,shape){
 const isChest=lead.startsWith('V'),i=isChest?+lead.slice(1)-1:0,pa=lead==='I'?.10:lead==='II'?.15:[.06,.09,.1,.1,.08,.07][i];
 let voltage=0;
 for(const onset of schedule.atrial)voltage+=lead==='V1'?wave(t,onset,.04,.07)+wave(t,onset+.04,.04,-.045):wave(t,onset,.08,pa);
 for(const event of schedule.events){
  const dt=t-event.qrs,width=p.qrs/1000,qt=p.qt/1000;
  voltage+=curve(dt,shape.nodes);
  if(shape.geometry&&dt>=0&&dt<=width){const index=dt/width*(shape.geometry.length-1),n=Math.min(shape.geometry.length-2,Math.floor(index)),f=index-n;voltage+=shape.geometry[n]*(1-f)+shape.geometry[n+1]*f;}
  const tStart=width+(qt-width)*.36,peak=tStart+(qt-tStart)*.48;
  let ta=lead==='I'?.20:lead==='II'?.22:[.08,.18,.26,.3,.25,.2][i];
  if(p.hypertrophy==='lvh'&&(lead==='I'||isChest&&i>=3))ta+=(-.25-ta)*p.hypertrophySeverity;
  if(p.hypertrophy==='rvh'&&isChest&&i<3)ta+=(-.2-ta)*p.hypertrophySeverity;
  if(p.bundle==='rbbb'&&isChest&&i<2)ta=-.25;
  if(p.bundle==='lbbb')ta=isChest&&i<3?.32:-.28;
  if(p.tissue==='ischemia')ta+=(-.4-ta)*Math.max(0,shape.region)*p.tissueSeverity;
  if(dt>width)voltage+=curve(dt,[[width,shape.j],[tStart,shape.j],[peak,ta],[qt,0]]);
 }
 if(p.rhythm==='af')voltage+=(lead==='II'?.035:.02)*(Math.sin(2*Math.PI*6.7*t+.7*Math.sin(2*Math.PI*.43*t))+.45*Math.sin(2*Math.PI*9.1*t+.8));
 if(p.rhythm==='flutter'){const period=60/p.atrialRate,phase=((t-.14)%period+period)%period,a=lead==='II'?.2:lead==='V1'?-.13:.07;voltage+=curve(phase,[[0,0],[period*.75,-a],[period*.95,a*.3],[period,0]]);}
 return voltage;
}
export function buildHeartCase(input={},options={}){
 const parameters=normalizeHeartParameters(input),p=parameters,issues=assessHeartParameters(p),schedule=scheduleFor(p);
 const geometry=options.geometryCorrection??null;
 if(geometry){
  if(geometry.kind!=='geometry-dipoles-v1'||geometry.signature!==geometryEcgSignature(p))throw new Error('Геометрический расчёт ЭКГ не соответствует текущим параметрам');
  for(const lead of GEOMETRY_ECG_LEADS){const values=geometry.values?.[lead];if(!values||values.length!==257||!values.every(Number.isFinite)||values[0]!==0||values.at(-1)!==0)throw new Error('Неверный геометрический сигнал: '+lead);}
  const issue=issues.find(i=>i.code==='geometry');if(issue)issue.message='Размеры меняют QRS через учебный расчёт электрических источников. Электроды условные, проводимость однородная; это не прогноз ЭКГ пациента.';
 }
 const geometryStatus=dimensionsUnchanged(p)?'baseline':geometry?'applied':'pending';
 const samples=Object.fromEntries(LEADS.map(lead=>[lead,new Float64Array(FS*DURATION+1)])),independent=['I','II',...LEADS.slice(6)],shapes=Object.fromEntries(independent.map(lead=>[lead,{...qrsNodes(p,lead),geometry:geometry?.values[lead]}]));
 if(p.rhythm!=='asystole')for(let n=0;n<=FS*DURATION;n++){
  for(const lead of independent)samples[lead][n]=channel(n/FS,lead,p,schedule,shapes[lead]);
  const I=samples.I[n],II=samples.II[n];samples.III[n]=II-I;samples.aVR[n]=-(I+II)/2;samples.aVL[n]=I-II/2;samples.aVF[n]=II-I/2;
 }
 const signal={fs:FS,duration:DURATION,samples,schedule};
 const scenario=p.rhythm==='asystole'?'asystole':p.accessory!=='none'?'preexcitation':p.bundle!=='none'?p.bundle:p.avBlock==='complete'?'av3':p.rhythm==='af'?'af':p.rhythm==='flutter'?'flutter':p.avBlock==='first'?'av1':p.avBlock==='none'?'normal':p.avBlock;
 const reference={kind:'model',duration:DURATION,scenario,avBlock:p.avBlock,accessorySide:p.accessory,pDuration:.08,qrsDuration:p.qrs/1000,atria:schedule.atria,ventricles:schedule.events.map(e=>({start:e.qrs,duration:p.qrs/1000,kind:p.avBlock==='complete'?'escape':'conducted',...(e.normalQrs!==undefined?{normalStart:e.normalQrs}:{})})),...(p.rhythm==='af'||p.rhythm==='flutter'?{atrialActivity:{kind:p.rhythm==='af'?'fibrillation':'flutter',ranges:[[0,DURATION]],period:60/p.atrialRate,phase:.14}}:{})};
 const record={id:'heart-constructor',label:'Собственный учебный случай',diagnosis:'Учебный конструктор',source:'model',kind:'Учебная модель',topic:'normal',scenario,generated:true,leads:true,duration:DURATION,calibration:SCALE,customSignal:signal,constructorReference:reference,limitations:'Синтетическая учебная модель. Амплитуды, область поражения и механика заданы параметрами, не измерены по ЭКГ.'};
 return {parameters,record,signal,reference,issues,geometryStatus,valveDisease:valveDiseaseFromParameters(p),tissueScenario:p.tissue!=='normal'&&p.tissueSeverity>0?p.tissue:p.hypertrophy!=='none'&&p.hypertrophySeverity>0?p.hypertrophy:'normal'};
}
