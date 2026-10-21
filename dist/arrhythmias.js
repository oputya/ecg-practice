// Educational variants based on the supplied Murashko/Strutynsky figures.
// These are parameterized teaching models, never digitizations of the book ECGs.
import {ectopicDefinitions,ectopicSchedule,ectopicTheory,classifyRhythm} from './ectopic-rhythms.js';
import {rhythmReviewTheory} from './rhythm-review-theory.js';
export {rhythmBranches,classifyRhythm} from './ectopic-rhythms.js';
export const rhythmSections={sinus:'Синусовые',ectopic:'Эктопические ритмы',extrasystoles:'Экстрасистолы',tachycardia:'Тахикардии',atrial:'ФП и трепетание',sinusNode:'СССУ',ventricular:'ТЖ и ФЖ'};
const definitions=[
 ['sinus-tachy','Синусовая тахикардия','sinus','129','5.2, б','Регулярные P перед каждым узким QRS. В модели ЧСС 150/мин, R–R = 0,40 с.'],
 ['sinus-brady','Синусовая брадикардия','sinus','129','5.2, в','Синусовые P и регулярные QRS с ЧСС 50/мин; R–R = 1,20 с.'],
 ['sinus-arrhythmia','Синусовая дыхательная аритмия','sinus','129','5.2, г','Синусовые P сохраняются, интервалы R–R плавно укорачиваются и удлиняются. Дыхательная фаза задана учебной моделью.'],
 ['pac-upper','Предсердная экстрасистола · верхний источник','extrasystoles','145','5.12, а','Преждевременный положительный P′, отличающийся от синусового P; затем узкий QRS. Следующий синусовый цикл сдвинут.'],
 ['pac-middle','Предсердная экстрасистола · средний источник','extrasystoles','145','5.12, б','Преждевременный деформированный двухфазный P′ перед узким QRS.'],
 ['pac-lower','Предсердная экстрасистола · нижний источник','extrasystoles','145','5.12, в','Преждевременный отрицательный P′ во II отведении перед узким QRS.'],
 ['pac-blocked','Блокированная предсердная экстрасистола','extrasystoles','145','5.12, г','Преждевременный P′ не проводится: после него нет QRS. Это отличается от желудочковой экстрасистолы и обычного выпадения синусового импульса.'],
 ['junctional-fused','Экстрасистола из АВ-соединения · P′ в QRS','extrasystoles','147','5.14, а','Преждевременный узкий QRS; ретроградный P′ совпадает с комплексом и отдельно почти не виден. После него показана неполная компенсаторная пауза.'],
 ['junctional-after','Экстрасистола из АВ-соединения · P′ после QRS','extrasystoles','147','5.14, б','Преждевременный узкий QRS; отрицательный ретроградный P′ во II отведении следует за комплексом. После него показана неполная компенсаторная пауза.'],
 ['pvc-left','Левожелудочковая экстрасистола','extrasystoles','149','5.16, а','Преждевременный широкий деформированный комплекс: положительный в V1, преимущественно отрицательный в V6; ST–T направлены противоположно основной части QRS.'],
 ['pvc-right','Правожелудочковая экстрасистола','extrasystoles','149','5.16, б','Преждевременный широкий деформированный комплекс: преимущественно отрицательный в V1, положительный в V6; вторичные дискордантные ST–T.'],
 ['bigeminy','Желудочковая бигеминия','extrasystoles','143','5.11, а','Чередование нормального комплекса и желудочковой экстрасистолы; после экстрасистолы — пауза.'],
 ['trigeminy-single','Желудочковая тригеминия · одна экстрасистола','extrasystoles','143','5.11, б','После двух нормальных комплексов следует одна желудочковая экстрасистола.'],
 ['trigeminy-pair','Желудочковая тригеминия · две экстрасистолы','extrasystoles','143','5.11, в','После одного нормального комплекса следуют две желудочковые экстрасистолы.'],
 ['atrial-tachy','Пароксизмальная предсердная тахикардия','tachycardia','155','5.19, а','В модели внезапный переход от синусового ритма к регулярной тахикардии около 154/мин. Перед узкими QRS — изменённые P′.'],
 ['av-tachy-after','Тахикардия из АВ-соединения · P′ после QRS','tachycardia','155','5.19, б','Внезапное начало регулярной узкокомплексной тахикардии около 143/мин; отрицательные P′ следуют за QRS.'],
 ['av-tachy-fused','Тахикардия из АВ-соединения · P′ в QRS','tachycardia','155','5.19, в','Внезапное начало регулярной узкокомплексной тахикардии 150/мин; ретроградные P′ скрыты внутри QRS.'],
 ['flutter-2','Трепетание предсердий · проведение 2:1','atrial','166','5.25, а','Организованные волны F 300/мин; каждый второй импульс проводится, желудочковая частота 150/мин.'],
 ['flutter-3','Трепетание предсердий · проведение 3:1','atrial','166','5.25, б','Волны F 300/мин; желудочковые комплексы следуют через три предсердных цикла, ЧСС 100/мин.'],
 ['flutter-variable','Трепетание предсердий · переменное проведение','atrial','166','5.25, г','Волны F регулярны, но проведение последовательно 3:1, 4:1 и 5:1; R–R меняются кратно циклу F.'],
 ['af-coarse','Фибрилляция предсердий · крупноволнистая','atrial','169','5.26, а','Нет организованных P; выраженные неодинаковые волны f и нерегулярные интервалы R–R.'],
 ['af-tachy','Фибрилляция предсердий · тахисистолическая','atrial','171','5.27, а','Нет отдельных P; нерегулярные частые желудочковые комплексы.'],
 ['af-brady','Фибрилляция предсердий · брадисистолическая','atrial','171','5.27, б','Нет отдельных P; нерегулярные редкие желудочковые комплексы.'],
 ['sss','СССУ · брадикардия–тахикардия','sinusNode','190','6.7','Тахиаритмия прерывается длительной паузой. Затем одиночный замещающий комплекс из АВ-соединения и возврат тахиаритмии. Это учебная схема одного проявления СССУ.'],
 ['ventricular-flutter','Трепетание желудочков','ventricular','172','5.28, а','Частые регулярные волны без разделения на отдельные P, QRS и T; в модели 250 волн/мин.'],
 ['ventricular-fibrillation','Фибрилляция желудочков','ventricular','172','5.28, б','Неодинаковые по форме, длительности и амплитуде волны; организованные комплексы P–QRS–T отсутствуют.'],
 ['ventricular-transition','Переход трепетания в фибрилляцию желудочков','ventricular','173','5.29','В начале регулярные волны трепетания желудочков, затем переход к дезорганизованной желудочковой активности.']
];
const quizFamily=variant=>variant.startsWith('af-')?'af':variant.startsWith('flutter-')?'flutter':variant.startsWith('pac-')?'pac':variant.startsWith('pvc-')?'pvc':variant.startsWith('junctional-')?'junctional':variant.startsWith('trigeminy-')?'trigeminy':variant.includes('tachy')&&!variant.startsWith('sinus')?'svt':variant;
export const arrhythmiaDefinitions=[...definitions.map(([variant,label,section,pages,figure,explanation])=>({variant,label,section,quizFamily:quizFamily(variant),pages,figure,explanation})),...ectopicDefinitions].map(r=>classifyRhythm({...r,id:'rhythm-'+r.variant,diagnosis:r.label,topic:'rhythm',scenario:'arrhythmia',rr:.8,source:'murashko'}));

export const arrhythmiaTheory=[
 {title:'Как различать аритмии',section:'sinus',pages:'129, 143–149, 155, 166–173, 190',body:'Разбирайте запись в одном порядке: регулярность R–R, частота желудочковых сокращений, наличие предсердной активности и её связь с QRS, ширина и форма желудочковых комплексов. Затем ищите преждевременные сокращения, паузы и начало тахикардии. Ни один признак сам по себе не заменяет сопоставление всей записи.'},
 {title:'Синусовая тахикардия и брадикардия',section:'sinus',pages:'129',body:'Источник ритма остаётся синусовым: P предшествует каждому QRS. На рис. 5.2 исходная частота 75/мин после нагрузки увеличивается до 150/мин; отдельный пример брадикардии имеет частоту 50/мин. Сравнивайте частоту и длительность R–R, сохраняя оценку формы P и связи P–QRS.'},
 {title:'Синусовая дыхательная аритмия',section:'sinus',pages:'129',body:'На вдохе интервалы R–R укорачиваются, на выдохе удлиняются. Синусовые P сохраняются перед QRS. В отличие от фибрилляции предсердий, видна организованная предсердная активность; нерегулярность имеет циклический характер. В учебной модели дыхательная фаза задана, а на записи пациента она требует сопоставления с дыханием.'},
 {title:'Предсердные экстрасистолы',section:'extrasystoles',pages:'145',body:'Ищите преждевременный изменённый P′. В примерах Мурашко он положительный при верхнем источнике, деформированный или двухфазный при среднем, отрицательный во II отведении при нижнем. За проведённым P′ следует QRS. При блокированной предсердной экстрасистоле преждевременный P′ сохраняется, а соответствующего QRS нет. Это важно при разборе пауз.'},
 {title:'Экстрасистолы из АВ-соединения',section:'extrasystoles',pages:'147',body:'Преждевременный импульс возбуждает желудочки и ретроградно предсердия. При одновременном возбуждении P′ сливается с QRS и отдельно не виден. Если сначала возбуждаются желудочки, отрицательный P′ располагается после QRS. В показанных вариантах желудочковый комплекс узкий; положение P′ помогает отличить их от предсердной экстрасистолы.'},
 {title:'Желудочковые экстрасистолы',section:'extrasystoles',pages:'149',body:'Преждевременный желудочковый комплекс отличается шириной и формой от основных комплексов; ST–T имеют вторичные изменения. В рис. 5.16 сравниваются V1 и V6: левожелудочковый и правожелудочковый источник дают разные направления широкого комплекса. Сравнивайте оба отведения и связь с P, а не определяйте источник по одному случайному зубцу.'},
 {title:'Бигеминия и два варианта тригеминии',section:'extrasystoles',pages:'143',body:'Бигеминия — нормальный комплекс чередуется с экстрасистолой. В первом варианте тригеминии после двух нормальных комплексов идёт одна экстрасистола; во втором после одного нормального — две экстрасистолы. Отмечайте последовательность целиком: название описывает чередование комплексов, а происхождение экстрасистол уточняют по их форме.'},
 {title:'Пароксизмальная предсердная тахикардия',section:'tachycardia',pages:'155',body:'Регулярный частый ритм связан с эктопическим предсердным источником: перед QRS видны изменённые P′. В рис. 5.19 частота около 154/мин. Пароксизмальное начало и окончание оценивают по длительной записи; короткий участок уже идущей тахикардии не показывает её начало. В модели начало эпизода показано отдельно.'},
 {title:'Тахикардия из АВ-соединения',section:'tachycardia',pages:'155',body:'При регулярной тахикардии с узкими QRS ретроградные P′ могут находиться после QRS или сливаться с ним. На рисунке приведены оба варианта. Сравните их с предсердной тахикардией, где изменённый P′ предшествует желудочковому комплексу. Термин источника в учебном примере не означает, что по короткой ЭКГ установлен точный механизм всех узкокомплексных тахикардий.'},
 {title:'Трепетание предсердий',section:'atrial',pages:'166',body:'Волны F имеют организованный повторяющийся рисунок. При постоянном проведении 2:1, 3:1 или 4:1 желудочковые комплексы появляются через одинаковое число предсердных циклов. При изменении степени АВ-проведения R–R становятся неодинаковыми, хотя F сохраняют свой ритм. Считайте F между QRS и учитывайте волны, скрытые внутри QRS или T.'},
 {title:'Фибрилляция предсердий',section:'atrial',pages:'169, 171',body:'Организованные зубцы P отсутствуют; предсердные волны f различаются, а желудочковые интервалы R–R нерегулярны. В учебнике показаны крупно- и мелковолнистая формы, отдельно — тахисистолическая и брадисистолическая. Размер f и частота желудочков описывают разные стороны записи: мелкие f не означают редкий желудочковый ритм.'},
 {title:'СССУ: брадикардия–тахикардия',section:'sinusNode',pages:'190',body:'В рис. 6.7 эпизод наджелудочковой тахиаритмии сменяется остановкой СА-узла, длительной паузой и одиночным замещающим комплексом из АВ-соединения; затем тахиаритмия возобновляется. Это один вариант ЭКГ-проявления СССУ. Одна синусовая брадикардия или произвольная пауза сами по себе не доказывают этот синдром.'},
 {title:'Трепетание и фибрилляция желудочков',section:'ventricular',pages:'172–173',body:'При трепетании желудочков рисунок состоит из частых сравнительно регулярных волн; отдельные P, QRS и T не выделяются. При фибрилляции желудочков волны неодинаковы по частоте, форме и амплитуде. На непрерывной записи рис. 5.29 показан переход трепетания в фибрилляцию. Эти примеры относятся к желудочковой активности и отличаются от ФП, при которой желудочковые QRS сохраняются.'}
].map(s=>({...s,source:'murashko',branch:{'Предсердные экстрасистолы':'atrial','Экстрасистолы из АВ-соединения':'junctional','Желудочковые экстрасистолы':'ventricular','Бигеминия и два варианта тригеминии':'allorhythmia','Пароксизмальная предсердная тахикардия':'supraventricular','Тахикардия из АВ-соединения':'supraventricular','Трепетание предсердий':'flutter','Фибрилляция предсердий':'fibrillation'}[s.title]})).concat(ectopicTheory,rhythmReviewTheory).sort((a,b)=>Number(!!b.overview)-Number(!!a.overview));

export function arrhythmiaSchedule(record,duration){
 const variant=record.variant,events=[],atrialWaves=[];
 if(!arrhythmiaDefinitions.some(r=>r.variant===variant))throw new RangeError('Unknown arrhythmia variant');
 const atrium=(start,kind='sinus')=>atrialWaves.push({start,kind});
 const beat=(qrs,kind='sinus',p=true)=>{events.push({qrs,kind});if(p)atrium(qrs-.16);};
 const ventricular=['ventricular-flutter','ventricular-fibrillation','ventricular-transition'].includes(variant);
 if(ventricular)return {rhythm:true,events,atrial:[],atrialWaves,ventricular:true};
 if(ectopicSchedule(variant,duration,beat,atrium)){
  // The helper supplied all events and atrial waves for this scheme.
 }else if(variant.startsWith('sinus-')){
  let t=.5,n=0;const rr=variant==='sinus-tachy'?.4:variant==='sinus-brady'?1.2:null;
  while(t<duration){beat(t);t+=rr??(.8+.20*Math.sin(n++*Math.PI/4));}
 }else if(variant.startsWith('flutter-')){
  const ratios=variant==='flutter-variable'?[3,4,5]:[+variant.split('-')[1]];
  for(let t=.5,n=0;t<duration;t+=.2*ratios[n++%ratios.length])beat(t,'sinus',false);
 }else if(variant.startsWith('af-')){
  const intervals=variant==='af-brady'?[1.1,1.6,1.25,1.8,1.35]:variant==='af-tachy'?[.34,.52,.40,.31,.62,.44,.37]:[.62,.91,.48,.76,.55,1.03,.67,.46];
  for(let t=.5,n=0;t<duration;t+=intervals[n++%intervals.length])beat(t,'sinus',false);
 }else if(variant==='sss'){
  for(const qrs of [.5,.93,1.28,1.74,2.08,2.51,5.3,6.1,6.54,6.89,7.35,7.73])beat(qrs,qrs===5.3?'junctional':'sinus',false);
 }else if(variant.includes('tachy')){
  beat(.5);beat(1.3);const cycle=variant==='atrial-tachy'?60/154:variant==='av-tachy-after'?.42:.4;
  for(let t=1.9;t<duration;t+=cycle){beat(t,variant==='atrial-tachy'?'atrial':'junctional',false);atrium(variant==='atrial-tachy'?t-.12:variant==='av-tachy-after'?t+.09:t+.025,variant==='atrial-tachy'?'upper':'retrograde');}
 }else if(['bigeminy','trigeminy-single','trigeminy-pair'].includes(variant)){
  const cycle=variant==='bigeminy'?1.6:2.4;
  for(let base=.5;base<duration;base+=cycle){beat(base);if(variant==='trigeminy-single')beat(base+.8);beat(base+(variant==='trigeminy-single'?1.35:.55),'ventricular',false);if(variant==='trigeminy-pair')beat(base+1.1,'ventricular',false);}
 }else{
  const isPac=variant.startsWith('pac-');
  // The atrial and ordinary AV examples reset the sinus cycle (figs. 5.12/5.14).
  const resetSinus=isPac||variant.startsWith('junctional');
  for(const t of [.5,1.3,2.1,...(resetSinus?[3.45,4.25,5.05,5.85,6.65,7.45]:[3.7,4.5,5.3,6.1,6.9,7.7])])beat(t);
  if(isPac){atrium(2.53,variant==='pac-lower'?'lower':variant==='pac-middle'?'middle':'upper');if(variant!=='pac-blocked')beat(2.65,'atrial',false);}
  else if(variant.startsWith('junctional')){beat(2.65,'junctional',false);atrium(variant==='junctional-after'?2.74:2.675,'retrograde');}
  else{beat(2.65,'ventricular',false);atrium(2.74);}
 }
 if(variant.startsWith('pvc-')||['bigeminy','trigeminy-single','trigeminy-pair'].includes(variant)){
  // The ventricular premature beat does not delete the independent sinus P train.
  atrialWaves.length=0;for(let p=.34;p<duration;p+=.8)atrium(p);
 }
 events.sort((a,b)=>a.qrs-b.qrs);
 return {rhythm:true,events:events.filter(e=>e.qrs<duration),atrial:atrialWaves.filter(p=>p.kind==='sinus').map(p=>p.start),atrialWaves};
}

export function arrhythmiaVoltage(t,lead,record,schedule,{curve,wave,morphology}){
 const variant=record.variant,chest=lead.startsWith('V'),index=chest?+lead.slice(1)-1:0;
 if(schedule.ventricular){
  const amp=lead==='II'?1:lead==='I'?.7:[.65,.85,1.05,1,.8,.65][index],phase=lead==='II'?0:lead==='I'?.25:index*.08;
  const flutter=amp*Math.sin(2*Math.PI*(250/60)*t+phase);
  const chaotic=amp*(.48*Math.sin(2*Math.PI*(4.1*t+.26*Math.sin(1.7*t))+phase)+.26*Math.sin(2*Math.PI*6.7*t+1.1)+.15*Math.sin(2*Math.PI*9.3*t+.4))* (.7+.3*Math.sin(2.3*t)**2);
  if(variant==='ventricular-flutter')return flutter;
  if(variant==='ventricular-fibrillation')return chaotic;
  const blend=Math.max(0,Math.min(1,(t-2.6)/.3));return flutter*(1-blend)+chaotic*blend;
 }
 let v=0;const pAmp=lead==='II'?.15:lead==='I'?.1:[.06,.09,.1,.1,.08,.07][index];
 for(const p of schedule.atrialWaves){
  if(p.kind==='sinus'){v+=lead==='V1'?wave(t,p.start,.04,.07)+wave(t,p.start+.04,.04,-.045):wave(t,p.start,.08,pAmp);}
  else if(p.kind==='middle'){v+=wave(t,p.start,.04,pAmp*.65)+wave(t,p.start+.04,.04,-pAmp*.55);}
  else v+=wave(t,p.start,.065,pAmp*(p.kind==='upper'?1.35:-1));
 }
 for(const event of schedule.events){
  const x=t-event.qrs;
  if(event.kind==='ventricular'||event.kind==='fusion'){
   // Opposing V1/V6 polarity for the two illustrative ventricular origins.
   const left=variant==='pvc-left'||variant.startsWith('vt-'),polarity=chest?(left?(index<3?1:-1):(index<3?-1:1)):(left?1:-1);
   const amp=chest?1.35:lead==='II'?1.05:.8,width=.16;
   const mixed=event.kind==='fusion',factor=mixed?.5:1;
   v+=factor*curve(x,[[0,0],[.022,-polarity*.15],[.075,polarity*amp],[.115,polarity*amp*.8],[width,-polarity*.1]]);
   if(x>width)v+=factor*curve(x,variant.startsWith('vt-')?[[width,-polarity*.1],[.19,-polarity*.15],[.24,-polarity*.4],[.29,0]]:[[width,-polarity*.1],[.23,-polarity*.15],[.34,-polarity*.4],[.49,0]]);
   if(mixed){v+=.5*curve(x,morphology('normal',lead,.08));v+=.5*wave(t,event.qrs+.15,.14,lead==='II'?.22:lead==='I'?.2:[.08,.18,.26,.3,.25,.2][index],.55);}
  }else{
   const width=.08;v+=curve(x,morphology('normal',lead,width));
   const qt=variant==='sinus-tachy'||variant.includes('tachy')||variant.startsWith('flutter')||variant==='sss'||variant.startsWith('vt-')?.29:.4;
   v+=wave(t,event.qrs+.15,qt-.15,lead==='II'?.22:lead==='I'?.2:[.08,.18,.26,.3,.25,.2][index],.55);
  }
 }
 if(variant.startsWith('flutter')){
  const phase=((t-.14)%.2+.2)%.2,a=lead==='II'?.2:lead==='I'?.07:chest?(index===0?-.13:.07):.1;
  v+=curve(phase,[[0,0],[.15,-a],[.19,a*.3],[.2,0]]);
 }
 if(variant.startsWith('af')||variant==='sss'){
  const active=variant!=='sss'||t<2.8||t>5.8;
  if(active){const a=(variant==='af-coarse'?.17:.035)*(lead==='II'?1:lead==='I'?.5:.65);v+=a*(Math.sin(2*Math.PI*6.7*t+.7*Math.sin(2*Math.PI*.43*t))+.45*Math.sin(2*Math.PI*9.1*t+.8));}
 }
 return v;
}
