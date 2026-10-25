import {getConductionReference,conductionFrame} from './conduction-reference.js';
import {generateEcg} from './generator.js';
import {esc} from './ui.js';
const structures={
 sa:['СА-узел','Начало синусового импульса у входа верхней полой вены в правое предсердие.'],
 atria:['Предсердия','Возбуждение распространяется по предсердному миокарду; на ЭКГ этому соответствует P.'],
 bachmann:['Межпредсердное проведение','Пучок Бахмана — один из путей распространения возбуждения к левому предсердию.'],
 av:['АВ-узел','Физиологическая задержка перед проведением к желудочкам. Интервал P–Q(R) включает также другие участки проведения.'],
 his:['Пучок Гиса','Атриовентрикулярный пучок проходит через фиброзный скелет и далее в перегородку.'],
 right:['Правая ножка','Проводит возбуждение к правому желудочку.'],left:['Левая ножка','Разветвляется к левому желудочку; здесь показано её основное направление.'],
 purkinje:['Волокна Пуркинье','Субэндокардиальная сеть быстро распределяет возбуждение по желудочкам.']
};
const paths=[
 ['atria','M318 230 C270 280 270 370 457 410'],['bachmann','M318 230 C390 230 565 225 650 300'],
 ['ectopic-atria','M380 320 C350 360 400 390 457 410'],['ectopic-atria','M380 320 C460 265 580 255 650 300'],
 ['retrograde','M457 410 C445 355 400 325 350 300'],['retrograde','M457 410 C510 355 580 315 650 300'],
 ['flutter-loop','M380 290 C290 255 285 365 365 385 C440 405 455 310 380 290'],
 ['myocardium-right','M580 660 C500 805 380 720 320 590'],['myocardium-left','M580 660 C630 845 770 815 790 620'],
 ['his','M457 410 Q482 430 497 475'],['right','M497 475 C503 560 520 680 540 760'],['left','M497 475 C551 550 584 700 625 810'],
 ['purkinje-right','M540 760 C489 800 415 759 360 696 C327 654 309 608 300 558'],
 ['purkinje-right','M510 775 Q474 714 442 673'],['purkinje-right','M465 755 Q415 746 392 706'],['purkinje-right','M390 730 Q345 731 315 658'],
 ['purkinje-left','M625 810 C695 865 772 803 795 705 C810 652 800 605 789 555'],
 ['purkinje-left','M671 824 Q689 735 704 700'],['purkinje-left','M746 786 Q739 710 750 674'],['purkinje-left','M788 717 Q746 743 720 743']
];
const stages={rest:['Между импульсами','Система готова к следующему возбуждению.'],atria:['Возбуждение предсердий · P','Импульс распространяется от СА-узла по предсердиям.'],av:['Передача к желудочкам · P–Q(R)','Перед проведением к желудочкам есть задержка.'],his:['Пучок Гиса · начало QRS','Импульс входит в систему Гиса–Пуркинье.'],branches:['Ножки пучка Гиса · QRS','Возбуждение быстро движется по системе проведения желудочков.'],purkinje:['Сеть Пуркинье · QRS','Возбуждение распределяется по стенкам желудочков.'],blocked:['Импульс не проведён','После этого P нет связанного с ним QRS. Красная метка обозначает нарушение проведения, а не доказанное место блока.'],escape:['Независимый замещающий импульс','Желудочки возбуждаются своим источником, без связи с текущим P.'],delayed:['Позднее возбуждение желудочка','Сторона с блокадой ножки возбуждается через миокард; заблокированная ножка не проводит обычным путём.']};
Object.assign(stages,{
 'irbbb-delay':['Замедленное проведение справа · QRS','При неполной блокаде проведение по правой ножке сохранено, но замедлено — по Мурашко–Струтынскому, с.209–210. Правая сеть включается позже левой. Полное выключение ножки и переход через перегородку не подставлены; доли времени на схеме условные, не внутрисердечные измерения.'],
 'preexcitation-paths':['Два пути к желудочкам','Импульс проходит по обычному АВ-пути и дополнительному предсердно-желудочковому соединению. Внешняя схема показывает принцип параллельного проведения; положение дополнительного пути в сердце не установлено.'],
 'preexcitation-delta':['Раннее возбуждение · Δ-волна','Полное начало QRS включает пологое отклонение. Дополнительный путь даёт ранний вклад в возбуждение желудочков, пока обычное проведение ещё проходит АВ-задержку. Общее поле обозначает активацию без указания её локализации.'],
 'preexcitation-fusion':['Слияние двух вкладов · QRS','К раннему возбуждению присоединяется обычное проведение через Гис–Пуркинье. Деление QRS на фазы условное, по Мурашко–Струтынскому, с.226–230; внутрисердечные времена и точка соединения у пациента не измерены. Это не анимация приступа АВРТ.'],
 'posterior-fascicular-early':['Сохранённая передняя ветвь · QRS','При блокаде задней ветви возбуждение сначала поступает по передней ветви к передневерхней области левого желудочка. Правая ножка также проводит.'],
 'posterior-fascicular-late':['Позднее возбуждение нижнезадней области','Возбуждение распространяется от ранее активированной области через межветвевые связи; красная задняя ветвь не проводит обычным путём. Направление и доли времени условные, по Мурашко–Струтынскому, с. 214–215. Правая ось сама по себе не устанавливает блокаду.'],
 'fascicular-early':['Сохранённая задняя ветвь · QRS','При блокаде передней ветви возбуждение поступает по задней ветви к нижнезадней области левого желудочка. Правая ножка также проводит.'],
 'fascicular-late':['Позднее возбуждение переднебоковой области','Возбуждение распространяется от ранее активированной области через межветвевые связи. Красная передняя ветвь не проводит обычным путём. Направление и доли времени условные, по Мурашко–Струтынскому, с. 212–213; это не измеренная карта пациента.'],
 'clinical-svt-unlocalized':['Наджелудочковая тахикардия · источник не уточнён','P не удаётся надёжно отделить от QRS–T. Это не отсутствие предсердного возбуждения. Синусовый, ретроградный и узловой запуск не подставлены; желудочковые пути показаны только в границах собственных QRS.'],
 'clinical-flutter':['Трепетание предсердий · ориентиры F','Условный круг следует соседним видимым пикам F в V1. Пики не обозначают начало возбуждения или точное положение импульса в сердце. Вне размеченных пиков показано только предсердное поле; QRS имеют собственное время.'],
 'av-dissociation':['Независимые предсердия и желудочки','P и QRS следуют собственным последовательностям. Красная метка обозначает отсутствие АВ-связи, её положение не устанавливает уровень блока.'],
 'observed-partial-p':['Видимый фрагмент P','Начало предсердной волны различимо, её конец перекрывается QRS. Показан только наблюдаемый участок, скрытая часть не достроена.'],
 'atrial-hidden':['Предсердная волна перекрыта','На этом участке граница предсердной волны неразличима на фоне QRS. Это ограничение видимости, а не остановка предсердного ритма.'],
 'independent-qrs':['Независимая желудочковая активация · QRS','Этот QRS не привязан к ближайшему P. Подсветка показывает размеченный желудочковый комплекс; точное место замещающего источника не установлено.']
});
Object.assign(stages,{
 'observed-rest':['Между размеченными QRS','Это запись пациента. Непоказанные предсердные события не считаются отсутствующими: их время и путь пока не установлены.'],
 'observed-qrs':['Желудочковая активация · QRS записи','Подсветка соответствует приблизительным границам этого QRS. Точный источник и последовательность внутри желудочков по этой разметке не установлены.'],
 'observed-af':['Предсердная фибрилляторная активность','Организованные P не выделены. Постоянное поле условно обозначает предсердную активность; отдельные импульсы и точная карта не восстановлены.'],
 'observed-flutter':['Предсердные волны F','Непрерывная предсердная активность обозначена полем. Оно не задаёт точный период F, контур трепетания или синусовый источник.'],
 'observed-uncertain':['Край записи · неопределённый участок','Обрезанный либо переходящий в плоский участок сигнал не позволяет надёжно определить все границы. Обычный цикл проведения здесь не воспроизводится.']
});
Object.assign(stages,{
 'ectopic-atria':['Предсердный источник · P′','Изменённый P′ начинается в предсердиях вне СА-узла. Положение источника на схеме условное.'],
 retrograde:['Обратная активация предсердий · P′','Предсердный ответ следует за АВ-импульсом и может накладываться на QRS. Свет движется к предсердиям, без нового синусового старта.'],
 'independent-p':['Независимый предсердный импульс · P','Этот P показан в собственном ритме; связанный с ним желудочковый ответ в модели не задан.'],
 junctional:['Источник в АВ-соединении','Желудочковая активация начинается без предшествующего синусового P. Ретроградный P′ показан только там, где он есть в модели.'],
 'ventricular-ectopic':['Желудочковый источник · широкий QRS','Активация начинается в желудочках. Обычный ход от СА-узла через Гис для этого комплекса не показан; положение источника условное.'],
 capture:['Захваченный комплекс','Этот отдельный узкий QRS связан с синусовым P на фоне желудочковой серии.'],
 fusion:['Сливной комплекс','Желудочки одновременно активируются наджелудочковым и желудочковым импульсами. Два пути обозначают смешанный вклад, а не измеренную карту распространения.'],
 'atrial-flutter':['Трепетание предсердий · волны F','Предсердная активность непрерывная и организованная. Условный круг повторяется с периодом F модели; он не задаёт точную анатомию контура. QRS следуют своим событиям.'],
 'atrial-fibrillation':['Фибрилляция предсердий · волны f','Организованных P нет. Мерцание обозначает неоднородную предсердную активность; желудочки активируются в моменты QRS этой записи.'],
 'ventricular-flutter':['Трепетание желудочков','Непрерывная относительно организованная желудочковая активность. Отдельные P и QRS не выделены; последовательность СА–АВ–Гис не воспроизводится.'],
 'ventricular-fibrillation':['Фибрилляция желудочков','Непрерывная неоднородная желудочковая активность. Мерцание условное: это не карта локальных импульсов и не серия нормальных сокращений.'],
 'ventricular-transition':['Переход трепетания в фибрилляцию','В генераторе между 2,60 и 2,90 с смешиваются организованная и неоднородная желудочковые волны. Анимация следует тому же участку записи.']
});
function heartMarkup(reference){
 const transseptal=reference?.scenario==='lbbb'?'M540 760 Q581 827 625 810':'M625 810 Q581 827 540 760';
 const fascicular=['lafb','lpfb'].includes(reference?.scenario),posteriorBlocked=reference?.scenario==='lpfb';
 const displayedPaths=fascicular?[...paths.filter(([part])=>part!=='left'&&part!=='purkinje-left'),
  ['left-trunk','M497 475 Q518 507 535 550'],
  ['left-posterior','M535 550 C567 650 596 746 625 810'],
  ['left-anterior','M535 550 Q643 558 720 620'],
  ['left-inferoposterior','M625 810 Q660 850 720 820'],
  ['left-interconnections',posteriorBlocked?'M720 620 C748 716 700 810 625 810':'M625 810 C700 810 748 716 720 620'],
  ['left-anterolateral','M720 620 Q780 614 795 705']]:paths;
 return `<div class="conduction-heart"><svg viewBox="0 0 1024 1024" class="conduction-anatomy" role="img" aria-label="Иллюстрированный разрез сердца с проводящей системой. Правые камеры слева на изображении."><image href="./assets/conduction-heart-illustrated.png" width="1024" height="1024"/><g class="conduction-network">${displayedPaths.map(([part,d])=>`<path class="conduction-path" data-conduction-path="${part}" d="${d}"/><path class="conduction-travel" data-conduction-travel="${part}" pathLength="1" d="${d}" stroke-dasharray="1" stroke-dashoffset="1"/><circle class="conduction-spark" data-conduction-spark="${part}" r="10" opacity="0"/>`).join('')}<g data-conduction-field="atrial-field" opacity="0"><circle cx="350" cy="290" r="16"/><circle cx="395" cy="350" r="12"/><circle cx="570" cy="285" r="15"/><circle cx="630" cy="325" r="12"/></g><g data-conduction-field="ventricular-field" opacity="0"><circle cx="370" cy="580" r="18"/><circle cx="430" cy="670" r="13"/><circle cx="520" cy="735" r="18"/><circle cx="650" cy="640" r="14"/><circle cx="735" cy="710" r="18"/></g><circle data-conduction-node="atrial-focus" cx="380" cy="320" r="8"/><circle data-conduction-node="ventricular-focus" cx="580" cy="660" r="8"/><path class="conduction-transseptal" data-conduction-path="transseptal" d="${transseptal}"/><path class="conduction-travel conduction-transseptal" data-conduction-travel="transseptal" pathLength="1" d="${transseptal}" stroke-dasharray="1" stroke-dashoffset="1"/><circle data-conduction-node="sa" cx="318" cy="230" r="9"/><circle data-conduction-node="av" cx="457" cy="410" r="9"/><circle data-conduction-node="escape" cx="497" cy="475" r="7"/><path class="conduction-block-marker" d="M445 398l24 24m0-24-24 24" opacity="0"/></g><g class="conduction-labels"><path d="M318 230H172M457 410H172M499 463H710M506 566H172M563 593H774M753 783H860"/><text x="160" y="225" text-anchor="end">СА-узел</text><text x="160" y="405" text-anchor="end">АВ-узел</text><text x="722" y="458">Гис</text><text x="160" y="548" text-anchor="end">Правая<tspan x="160" dy="28">ножка</tspan></text><text x="788" y="588">Левая ножка</text><text x="872" y="778">Пуркинье</text></g></svg></div>`;
}
export function mountConductionView(host,record,playback){
 const reference=playback?.record.id===record.id?getConductionReference(record):null,abort=new AbortController();let time=0,selected='sa',previousStage;
 const signal=reference?generateEcg(record):null;
 const trace=signal?Array.from({length:801},(_,index)=>{const n=Math.min(signal.samples.II.length-1,Math.round(index/800*(signal.samples.II.length-1)));return `${index?'L':'M'}${(index/800*960+32).toFixed(1)} ${(48-signal.samples.II[n]*35).toFixed(1)}`;}).join(' '):'';
 host.innerHTML=`<section class="conduction-view"><div class="conduction-heading"><div><span class="eyebrow">Проводящая система</span><h3>Как проходит импульс</h3><p class="conduction-record">${esc(record.label)} · ${esc(record.id)}</p></div><button type="button" class="conduction-expand" data-conduction-expand aria-pressed="false">Развернуть</button><button type="button" class="conduction-label-toggle" aria-pressed="true">Подписи</button></div>${heartMarkup(reference)}<div class="conduction-stage">${reference?.scenario==='preexcitation'?`<div class="conduction-bypass"><strong>Два пути · схема без локализации</strong><svg viewBox="0 0 360 116" role="img" aria-label="Условная схема: дополнительный путь параллельно АВ-узлу, без указания стороны сердца"><path class="conduction-path" d="M32 56 Q180 -12 326 56"/><path class="conduction-travel" data-conduction-travel="accessory" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" d="M32 56 Q180 -12 326 56"/><path class="conduction-path" d="M32 56 Q180 124 326 56"/><circle data-conduction-node="av" cx="180" cy="90" r="7"/><text x="7" y="61">P</text><text x="333" y="61">Ж</text><text x="180" y="16" text-anchor="middle">Дополнительный путь</text><text x="180" y="114" text-anchor="middle">АВ-узел → Гис–Пуркинье</text></svg></div>`:''}<strong data-conduction-stage></strong><p data-conduction-stage-text></p>${reference?.kind?.startsWith('patient-')?`<p class="conduction-pending" data-conduction-coverage><strong>${reference.kind==='patient-interpreted'?(reference.scenario==='svt'?'НЖТ и QRS · предсердный источник не уточнён':reference.atrialActivity?.kind==='flutter'?'Волны F и QRS · учебная интерпретация':reference.atrialActivity?.kind==='fibrillation'?'ФП и QRS · учебная интерпретация':'Размечены P и QRS · приблизительно'):'Частичная разметка · QRS'}</strong><br>${esc(reference.note)}<br>Границы приблизительные, с ориентировочной неопределённостью около ${(reference.timingUncertaintySeconds??.02).toFixed(2).replace('.',',')} с; это не ключи для оценки измерений.</p>`:''}</div>${reference?`<div class="conduction-strip"><span>II · синхронно с открытой ЭКГ</span><svg viewBox="0 0 1024 94" aria-label="Отведение II открытой записи"><path d="${trace}"/><line class="conduction-cursor" x1="32" x2="32" y1="4" y2="88"/></svg></div><div class="conduction-timeline"><input type="range" min="0" max="${reference.duration}" step="0.002" value="0" aria-label="Момент проводящей системы"><output data-conduction-time>0,00 с</output></div><div class="conduction-controls"><button type="button" class="button" data-conduction-play aria-pressed="false">Воспроизвести</button><button type="button" class="button" data-conduction-speed aria-label="Скорость анимации">1×</button><button type="button" class="button" data-conduction-start>Сначала</button></div>`:`<p class="conduction-pending">События проведения для записи ${esc(record.id)} ещё размечаются. Анатомия доступна для изучения; анимация этой записи пока отключена.</p>`}<div class="conduction-structures" role="group" aria-label="Структуры проводящей системы">${Object.entries(structures).map(([id,[title]])=>`<button type="button" data-conduction-structure="${id}" aria-pressed="${id===selected}">${esc(title)}</button>`).join('')}</div><p class="conduction-detail" data-conduction-detail>${esc(structures[selected][1])}</p><details class="conduction-evidence"><summary>О связи с этой записью</summary><p>${reference?.kind==='patient-interpreted'?(reference.scenario==='svt'?'В этой записи наджелудочковой тахикардии размечены приблизительные границы27 QRS. Неразличимые P не объявляются отсутствующими; их время, направление и точный механизм тахикардии не восстановлены. Не подставлены СА-узел, ретроградный путь или выдуманная АВ-задержка. Учебный путь Гиса–Пуркинье показан в границах каждого QRS; это не измеренная внутрисердечная карта.':reference.atrialActivity?.kind==='flutter'?'Пики F в V1 — приблизительные ориентиры повторения предсердной волны, а не начала P или доказанная карта контура. Между соседними наблюдаемыми пиками интерполируется условный круг; крайние участки не экстраполируются. Времена желудочковых путей следуют отдельным QRS. Фаза отбора АВ-узлом и точная связь каждого F с QRS не измерены.':reference.atrialActivity?.kind==='fibrillation'?'Организованные P и интервал P–Q при ФП не заданы. По исходной записи размечены приблизительные границы отдельных QRS. Неоднородное предсердное поле и желудочковые пути — учебная интерпретация: фаза мерцания, моменты отбора АВ-узлом и промежуточные анатомические времена не измерены. Нерегулярность желудочкового ответа сохранена; обрезанный конец записи исключён из обычного цикла.':'Начала, длительности P и QRS и их связь размечены по исходной записи приблизительно, а не перенесены из синусовой модели. Путь внутри сердца и промежуточные времена показаны как учебная интерпретация; их точная анатомия по поверхностной ЭКГ не измерена. Обрезанные края отмечены отдельно.'):reference?.kind==='patient-observation'?'Размеченные QRS синхронизированы с исходной записью пациента. Предсердные пути и точное место источника не восстановлены; наблюдаемые события обозначены общей подсветкой камер. Это частичная разметка, отдельные P и связи P–QRS ещё требуют проверки.':reference?'Время, пауза, скорость и повтор общие с проигрывателем открытой ЭКГ. События P/QRS и участки непрерывной активности взяты из этой модели. Пути, мерцание и положения эктопических источников условные; это не измеренная карта возбуждения. Времена прохождения отдельных узлов по поверхностной ЭКГ не измерены.':'По ЭКГ можно оценивать проведение, но нельзя восстановить точную анатомическую траекторию каждого импульса.'}</p><p>Правые камеры — слева на рисунке. Нажмите структуру, чтобы выделить её.</p><a href="https://www.nhlbi.nih.gov/health/heart/heart-beats" target="_blank" rel="noopener noreferrer">Анатомия и электрическая система · NHLBI</a></details></section>`;
 const view=host.querySelector('.conduction-view'),q=selector=>host.querySelector(selector);
 if(reference)view.insertBefore(q('.conduction-controls'),q('.conduction-heart'));
 q('[data-conduction-expand]').onclick=event=>{
  const expanded=view.classList.toggle('is-expanded');event.target.setAttribute('aria-pressed',expanded);event.target.textContent=expanded?'Свернуть':'Развернуть';
 };
 view.classList.toggle('has-posterior-block',reference?.scenario==='lpfb');view.classList.toggle('has-anterior-block',reference?.scenario==='lafb');view.classList.toggle('has-right-block',reference?.scenario==='rbbb');view.classList.toggle('has-left-block',reference?.scenario==='lbbb');
 const lines=[...host.querySelectorAll('[data-conduction-travel]')],sparks=[...host.querySelectorAll('[data-conduction-spark]')];
 // Cache SVG geometry once; do not perform layout measurements every frame.
 const geometries=lines.map(path=>{try{return {path,length:path.getTotalLength()};}catch{return {path,length:0};}});
 const paint=()=>{
  const current=conductionFrame(reference,time);
  geometries.forEach(({path,length},index)=>{
   const progress=current.parts[path.dataset.conductionTravel]??0;path.setAttribute('stroke-dashoffset',1-progress);path.setAttribute('opacity',progress>0?1:0);
   const spark=sparks[index];if(spark){spark.setAttribute('opacity',progress>0&&progress<1?1:0);if(length&&progress>0){const point=path.getPointAtLength(progress*length);spark.setAttribute('cx',point.x);spark.setAttribute('cy',point.y);}}
  });
  host.querySelectorAll('[data-conduction-node]').forEach(node=>node.classList.toggle('is-active',!!current.parts[node.dataset.conductionNode]));
  host.querySelectorAll('[data-conduction-field]').forEach(field=>field.setAttribute('opacity',current.parts[field.dataset.conductionField]??0));
  q('.conduction-block-marker').setAttribute('opacity',current.blocked?1:0);
  if(reference){q('.conduction-timeline').querySelector('input').value=time;q('[data-conduction-time]').textContent=time.toFixed(2).replace('.',',')+' с';const x=32+time/reference.duration*960;q('.conduction-cursor').setAttribute('x1',x);q('.conduction-cursor').setAttribute('x2',x);}
  if(previousStage!==current.stage+'|'+!!current.atrialHidden){previousStage=current.stage+'|'+!!current.atrialHidden;q('[data-conduction-stage]').textContent=stages[current.stage][0];q('[data-conduction-stage-text]').textContent=stages[current.stage][1]+(current.stage==='independent-qrs'&&current.atrialHidden?' Конец P перекрыт QRS; скрытая часть не достроена.':'');}
 };
 q('.conduction-label-toggle').onclick=event=>{const labels=q('.conduction-labels'),hidden=event.target.getAttribute('aria-pressed')==='true';labels.style.display=hidden?'none':'';event.target.setAttribute('aria-pressed',!hidden);};
 host.querySelectorAll('[data-conduction-structure]').forEach(button=>button.onclick=()=>{
  selected=button.dataset.conductionStructure;
  host.querySelectorAll('[data-conduction-structure]').forEach(other=>other.setAttribute('aria-pressed',other===button));
  host.querySelectorAll('[data-conduction-path]').forEach(path=>path.classList.toggle('is-selected',path.dataset.conductionPath===selected||selected==='purkinje'&&path.dataset.conductionPath.startsWith('purkinje')||selected==='left'&&path.dataset.conductionPath.startsWith('left-')));
  host.querySelectorAll('[data-conduction-node]').forEach(node=>node.classList.toggle('is-selected',node.dataset.conductionNode===selected));
  q('[data-conduction-detail]').textContent=structures[selected][1];
 });
 let unsubscribe=()=>{};
 if(reference){
  q('[data-conduction-play]').onclick=()=>playback.playing?playback.pause():playback.play();
  q('[data-conduction-speed]').onclick=()=>{const speeds=[.5,1,2,4];playback.setPlaybackSpeed(speeds[(speeds.indexOf(playback.speed)+1)%speeds.length]);};
  q('[data-conduction-start]').onclick=()=>{playback.seekPlayback(playback.start);playback.play();};
  q('.conduction-timeline').querySelector('input').addEventListener('input',event=>playback.seekPlayback(Number(event.target.value)),{signal:abort.signal});
  unsubscribe=playback.subscribePlayback(state=>{
   if(state.recordId!==record.id)return;
   time=state.time;paint();
   const slider=q('.conduction-timeline').querySelector('input');slider.min=state.start;slider.max=state.start+state.duration;
   const button=q('[data-conduction-play]');button.textContent=state.playing?'Пауза':'Воспроизвести';button.setAttribute('aria-pressed',state.playing);
   q('[data-conduction-speed]').textContent=String(state.speed).replace('.',',')+'×';
  });
 }else paint();
 q('[data-conduction-structure]').onclick();
 return ()=>{unsubscribe();abort.abort();};
}
