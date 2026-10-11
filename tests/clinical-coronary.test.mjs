import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {records,questions} from '../dist/content.js';
import {clinicalSignals} from '../dist/clinical.js';
import {buildRecordQuiz} from '../dist/quiz-bank.js';
import {filterRecords} from '../dist/navigation.js';
import {generateEcg} from '../dist/generator.js';
// Independent hashes recorded from downloaded PhysioNet .dat files before import.
const hashes={
 'ptb-00492':'ba0081541721b6e2e9095469982a6e3ca9d835a56b4e0a0de2c2c95bc17e94fa',
 'ptb-00627':'6a4a8640202f6a073bf427c567fa953fbd2589703dcac728d4dae6c53c4a40eb',
 'ptb-00827':'79bb9ac23923c35685c5e5ca06ea993d9fce630e854da8a6c1d7ffc490244f1c',
 'ptb-00613':'e868642f6dc8f763ad9e90fe506df57e561c1acf006b29f6eb619c48696ac35b',
 'ptb-01175':'0455cbc445e3d271cad496c1bc00abffa0ffe027b0f0c244bc32dba9e4769359',
 'ptb-00941':'bca34730bcc3008fe959c13946f4469646bbcd58be5bb4236d914254265c48ab',
 'ptb-00765':'d750c2833eeae87d50ee0fb5e472afbb7d01d3b9663ad981a28bd785f6488fa3',
 'ptb-00912':'4650643729e3c9e60d0fabd1a8aad7849da6f154b4a2eab17599660437c46260'
};
const patients=records.filter(r=>r.digital&&r.topic==='ischemia');
test('coronary patients reproduce the independently reviewed original WFDB files',()=>{
 assert.deepEqual(new Set(patients.map(r=>r.id)),new Set(Object.keys(hashes)));
 for(const r of patients){
  const channels=Object.values(clinicalSignals[r.id].channels),bytes=Buffer.alloc(120000);
  for(let n=0;n<5000;n++)channels.forEach((channel,i)=>bytes.writeInt16LE(channel.adc[n],(n*12+i)*2));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),hashes[r.id]);
  assert.equal(r.sha256,hashes[r.id]);assert.equal(r.validatedByHuman,true);assert.ok(r.codeLikelihood>=80);
  assert.ok(r.report.length>40);assert.equal(r.stage,undefined);assert.ok(r.explanation.length>180);
 }
});
test('clinical morphology filters coexist with model forms without assigning histological stages',()=>{
 const ids=(section,branch)=>filterRecords(patients,{section,branch}).map(r=>r.id).sort();
 assert.deepEqual(ids('necrosis','q'),['ptb-00492','ptb-00627','ptb-00827']);
 assert.deepEqual(ids('injury','depression'),['ptb-00613','ptb-00941','ptb-01175']);
 assert.deepEqual(ids('ischemia','negative'),['ptb-00765','ptb-00912']);
 assert.equal(filterRecords(patients,{branch:'stages'}).length,0);
 for(const r of patients)assert.ok(r.location&&r.focusLeads);
 for(const id of ['ptb-00765','ptb-00912']){const r=patients.find(r=>r.id===id);assert.equal(r.primaryCode,'INJAS');assert.ok(r.report.includes('uncertain age'));assert.ok(r.explanation.includes('помех')||r.explanation.includes('колебания'));}
});
test('each new patient has ten contextual Murashko questions without fabricated interval measurements',()=>{
 const decks=patients.map(r=>buildRecordQuiz(r,records,questions));
 assert.equal(new Set(decks.map(d=>d.map(q=>q.prompt).join('|'))).size,8);
 for(const deck of decks){assert.equal(deck.length,10);assert.notEqual(deck[0].prompt,'Какое заключение соответствует этой записи?');
  assert.equal(new Set(deck.map(q=>q.prompt)).size,10);
  for(const q of deck){assert.equal(q.source,'murashko');assert.ok(q.pages);assert.ok(q.difficulty>=5&&q.difficulty<=7);assert.equal(q.options.filter(o=>o.correct).length,1);assert.equal(q.measurement,undefined);assert.equal(new Set(q.options.map(o=>o.label)).size,q.options.length);}
 }
});
test('reviewed QS and inverted T remain visible in the original signals, independently of metadata labels',()=>{
 const sample=id=>generateEcg(patients.find(r=>r.id===id)).samples;
 const qs=sample('ptb-00492').V2;
 assert.ok(Math.min(...qs.slice(20,130))<-.5);
 assert.ok(Math.max(...qs.slice(20,130))<.08,'V2 should not gain a positive R');
 // First V3 R peaks and post-QRS T windows independently located on review plots.
 // Excluding QRS prevents a negative S from falsely passing a T-polarity check.
 for(const [id,rTime]of [['ptb-00765',.71],['ptb-00912',.284]]){
  const a=sample(id).V3,k=Math.round(rTime*500),reference=a[k-20];
  const t=a.slice(k+110,k+180);
  assert.ok(Math.min(...t)<reference-.12,`${id}: inverted T is preserved after QRS`);
 }
});
