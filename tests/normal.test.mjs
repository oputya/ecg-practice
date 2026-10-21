import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {records,analysisKeys,theory,questions} from '../dist/content.js';
import {generateEcg} from '../dist/generator.js';
import {buildRecordQuiz} from '../dist/quiz-bank.js';
import {normalChapters} from '../dist/normal-theory.js';
const model=id=>records.find(r=>r.id===id);
const deck=record=>buildRecordQuiz(record,records,questions);
const key=(record,kind)=>deck(record).find(q=>q.measurement?.kind===kind).measurement.value;
const near=(actual,expected,tolerance=1e-8)=>assert.ok(Math.abs(actual-expected)<tolerance,`${actual} versus ${expected}`);
function bounds(samples,fs,from,to){
 const times=[];for(let i=Math.ceil(from*fs);i<=Math.floor(to*fs);i++)if(Math.abs(samples[i])>1e-8)times.push(i/fs);
 return [times[0]-1/fs,times.at(-1)+1/fs];
}
test('all three normal model intervals and QTc keys agree with their actual waveform supports',()=>{
 for(const [id,rr,qt,rate]of [['ecg-01',.96,.40,63],['ecg-08',.78,.36,77],['ecg-09',.75,.35,80]]){
  const record=model(id),data=generateEcg(record),a=data.samples.II,fs=data.fs;
  const p=bounds(a,fs,.30,.45),qrs=bounds(a,fs,.47,.65),t=bounds(a,fs,.66,.94);
  near(p[1]-p[0],.08);near(qrs[1]-qrs[0],.08);near(t[1]-qrs[0],qt);
  near(key(record,'pWidth'),p[1]-p[0]);near(key(record,'pr'),qrs[0]-p[0]);near(key(record,'qrsWidth'),qrs[1]-qrs[0]);near(key(record,'qt'),t[1]-qrs[0]);
  const peaks=[];for(let i=1;i<a.length-1;i++)if(a[i]>.5&&a[i]>=a[i-1]&&a[i]>a[i+1])peaks.push(i/fs);
  near(peaks[1]-peaks[0],rr,.0021);assert.equal(key(record,'rate'),rate);
  assert.equal(key(record,'qtcBazett'),Math.round(1000*qt/Math.sqrt(rr)));assert.ok(key(record,'qtcBazett')<450);
  near(analysisKeys[id].qt.value,qt);
 }
});
test('normal model keys follow modified actual model parameters rather than fixed legacy answers',()=>{
 const record={...model('ecg-08'),rr:.9,pr:.20,qrs:.10,qt:.44};
 near(key(record,'pr'),.20);near(key(record,'qrsWidth'),.10);near(key(record,'qt'),.44);
 assert.equal(key(record,'rate'),67);assert.equal(key(record,'qtcBazett'),464);
 near(key(record,'twoRr'),1.8);near(key(record,'paperRr')[0],22.5);
});
test('the four normal records receive different applied decks; original patient has no invented numeric keys',()=>{
 const normal=records.filter(r=>r.topic==='normal');assert.equal(normal.length,4);
 const texts=new Set();for(const r of normal){const d=deck(r);assert.equal(d.length,10);texts.add(d.map(q=>q.prompt+'|'+q.options.find(o=>o.correct).label).join('\n'));}
 assert.equal(texts.size,4);const patient=deck(model('ptb-00003'));assert.ok(patient.every(q=>!q.measurement));
 assert.ok(patient.some(q=>q.prompt.includes('II, III и aVF')));assert.ok(patient.some(q=>q.prompt.includes('V1–V2')));
 assert.ok(patient.every(q=>q.context==='Разбор этой записи'));
 assert.ok(patient.every(q=>q.options.every(o=>!/PR =|ЧСС =|QT =/.test(o.explanation))));
});
test('all twelve original patient channels remain identical to the reviewed pre-change signal',()=>{
 const data=generateEcg(model('ptb-00003'));
 const samples=Object.fromEntries(Object.entries(data.samples).map(([lead,values])=>[lead,Array.from(values)]));
 assert.equal(createHash('sha256').update(JSON.stringify(samples)).digest('hex'),'573c12eb9872c985e778a5db305d4b186b66e317d07c87697b33074a95125e30');
});
test('normal theory covers ten reading groups with source pages and explicit limits on textbook criteria',()=>{
 assert.equal(theory.normal.length,85);assert.equal(Object.keys(normalChapters).length,10);
 for(const chapter of Object.keys(normalChapters))assert.ok(theory.normal.filter(s=>s.chapter===chapter).length>=3);
 for(const s of theory.normal){assert.equal(s.source,'murashko');assert.ok(Object.hasOwn(normalChapters,s.chapter));const [min,max]=['bioelectric','vectors'].includes(s.chapter)?[12,44]:['leads','methods'].includes(s.chapter)?[45,70]:s.chapter==='registration'?[45,123]:[71,123];for(const page of s.pages.match(/\d+/g))assert.ok(+page>=min&&+page<=max);}
 assert.match(theory.normal.find(s=>s.title==='Длительность и амплитуда P').body,/0,10.*0,12/);
 assert.match(theory.normal.find(s=>s.title==='Полная длительность QRS').body,/0,10.*0,11/);
 assert.ok(theory.normal.find(s=>s.title.includes('Ограничения')||s.title.includes('ограничения')).body.includes('не является универсальным порогом'));
 assert.ok(theory.normal.some(s=>s.title.includes('конец T')&&s.body.includes('касательной')));
});

test('bioelectric explanations distinguish membrane signals, nodal activation and surface vectors',()=>{
 const section=title=>theory.normal.find(s=>s.title===title);
 assert.match(section('Потенциал покоя и потенциал действия').body,/кожные электроды измеряют другую/);
 assert.match(section('Автоматизм и узловая клетка').body,/Ca²⁺/);assert.ok(section('Автоматизм и узловая клетка').reference.url.startsWith('https://openstax.org/'));
 assert.match(section('Зачем нужна АВ-задержка').body,/не равен времени прохождения только АВ-узла/);
 assert.match(section('Малый комплекс и двухфазность').body,/обе фазы заметны/);
 assert.match(section('Почему изолиния ST не означает отсутствие возбуждения').body,/клетки ещё возбуждены/);
 assert.match(section('Q, R и S — этапы суммарного процесса').body,/любой Q — признаком некроза/);
});

test('detailed analysis distinguishes rhythm source, conduction, spatial planes and source-specific worked examples',()=>{
 const section=title=>theory.normal.find(s=>s.title===title);
 assert.match(section('Источник ритма: P, затем его связь с QRS').body,/Равные R–R сами по себе не определяют источник/);
 assert.match(section('Желудочковый источник и независимые циклы').body,/по отдельности не доказывают полную АВ-блокаду/);
 assert.match(section('Проведение: три измерения и время до R').body,/весь PR.*ширина QRS/);
 assert.match(section('Что показывает электрическая ось').body,/другой плоскости/);
 const limits=section('Положения ЭОС: книга и границы стандарта');assert.match(limits.body,/−30…\+90°/);assert.match(limits.body,/не исключает гипертрофию/);assert.ok(limits.reference.url.includes('2008.12.013'));
 assert.match(section('Алгебраическая сумма QRS').body,/R − \|Q\| − \|S\|/);
 assert.match(section('Графический метод: два известных направления').body,/\+12.*−12.*−30°/);
 assert.match(section('Графический метод: два известных направления').body,/не к открытой ЭКГ пациента/);
 assert.match(section('Визуальный метод: почти нулевой комплекс').body,/двух противоположных направлений/);
 assert.match(section('Продольный поворот по часовой стрелке').body,/верхушки.*V4.*V6/);
 assert.match(section('Продольный поворот против часовой стрелки').body,/V2.*V6.*не обязаны сочетаться/);
 assert.match(section('Поперечный поворот: верхушка вперёд или назад').body,/qR.*RS/);
 assert.match(section('ST: точка J и место измерения').body,/не универсальное место/);
 assert.match(section('Как составить ЭКГ-заключение').body,/ограничение вместо неподтверждённого числа/);
 const rate=section('Частота при нерегулярных циклах');assert.match(rate.body,/3 с.*20/);assert.match(rate.body,/0,65.*92.*82/);
});
