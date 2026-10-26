import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {modelRecords,generateEcg} from '../dist/generator.js';
import {clinicalRecords} from '../dist/clinical.js';
import {bookRecords} from '../dist/content.js';
import {traces} from '../dist/traces.js';
import {quickDescriptionIds} from '../dist/description-schema.js';
import {getBriefDescription} from '../dist/brief-description.js';
const model=id=>modelRecords.find(r=>r.id===id);
const item=(id,field)=>getBriefDescription(model(id)).items.find(item=>item.id===field);

test('archived illustrations retain twelve individual observations and explicit limits of incomplete sources',()=>{
 assert.equal(bookRecords.length,9);
 for(const record of bookRecords){
  const reference=getBriefDescription(record);assert.ok(reference,record.id);
  assert.deepEqual(reference.items.map(item=>item.id),quickDescriptionIds);
  assert.equal(reference.status,'illustration-reviewed');
  const source=traces[record.id]??traces[record.id.replace('book-','ecg-')];
  assert.equal(reference.traceSha256,createHash('sha256').update(JSON.stringify(source)).digest('hex'));
  for(const item of reference.items){assert.ok(item.value&&item.explanation&&item.pages);assert.equal(item.recordSource,'archive');}
  assert.equal(getBriefDescription({...record,pages:'changed'}),null);
 }
 const brief=(id,field)=>getBriefDescription(bookRecords.find(r=>r.id===id)).items.find(item=>item.id===field);
 assert.match(brief('book-02','rate').explanation,/Нет серии R–R/);
 assert.match(brief('book-03','qrs').explanation,/временную калибровку/);assert.match(brief('book-03','qrs-shape').explanation,/47 мм/);
 assert.match(brief('book-06','pq').value,/не измеряется/);
 assert.match(brief('book-07','st-shape').value,/F/);
 assert.match(brief('book-08','rate').value,/77/);
 assert.match(brief('book-09','rate').value,/80/);
});

test('every educational model has twelve ordered record-specific brief items tied to its unchanged signal',()=>{
 assert.equal(modelRecords.length,80);
 for(const record of modelRecords){
  const reference=getBriefDescription(record);assert.ok(reference,record.id);assert.equal(reference.recordId,record.id);
  assert.deepEqual(reference.items.map(item=>item.id),quickDescriptionIds);
  for(const item of reference.items){assert.ok(item.label&&item.value&&item.explanation&&item.pages,record.id);assert.equal(item.source,'murashko');assert.doesNotMatch(JSON.stringify(item),/NaN|Infinity|undefined|готовится/);assert.ok(item.explanation.length<=350,record.id+' '+item.id);}
  const signal=generateEcg(record),hash=createHash('sha256');for(const [lead,values] of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
  assert.equal(reference.signalSha256,hash.digest('hex'),record.id);
 }
 assert.equal(getBriefDescription({...model('ecg-01'),rr:.7}),null);
});

test('all clinical traces have their own twelve items bound to original and decoded signal fingerprints',()=>{
 assert.equal(clinicalRecords.length,32);
 for(const record of clinicalRecords){
  const reference=getBriefDescription(record);assert.ok(reference,record.id);
  assert.equal(reference.status,'trace-reviewed');assert.equal(reference.recordId,record.id);
  assert.equal(reference.recordSha256,record.sha256);
  assert.deepEqual(reference.items.map(item=>item.id),quickDescriptionIds);
  for(const item of reference.items){assert.ok(item.label&&item.value&&item.explanation&&item.pages,record.id);assert.equal(item.recordSource,'ptb-xl');assert.doesNotMatch(JSON.stringify(item),/NaN|Infinity|undefined|готовится/);}
  const signal=generateEcg(record),hash=createHash('sha256');for(const [lead,values]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
  assert.equal(reference.signalSha256,hash.digest('hex'),record.id);
  assert.equal(getBriefDescription({...record,sha256:'changed'}),null);
  assert.equal(getBriefDescription({...record,sha256:undefined}),null);
 }
 assert.equal(getBriefDescription({id:'unknown-clinical',digital:true,sha256:clinicalRecords[0].sha256}),null);
});

test('clinical readings retain record-specific limitations and annotation conflicts',()=>{
 const brief=(id,field)=>getBriefDescription(clinicalRecords.find(r=>r.id===id)).items.find(item=>item.id===field);
 assert.match(brief('ptb-02434','rate').value,/65/);assert.match(brief('ptb-02434','rate').explanation,/не подтверждается/);
 assert.match(brief('ptb-08215','rate').value,/82/);assert.match(brief('ptb-08215','rate').explanation,/скачок изолинии/);
 assert.match(brief('ptb-00959','pq').value,/Постоянной связи.*нет/);
 assert.match(brief('ptb-00023','pq').value,/не измеряется/);
 assert.match(brief('ptb-14009','pq').explanation,/не служат ключами/);
 assert.match(brief('ptb-00003','st-shape').value,/дрейф/);
 assert.match(brief('ptb-02145','conclusion').explanation,/не доказывает клинический синдром/);
 assert.match(brief('ptb-00912','conclusion').explanation,/не устанавливает/);
});

test('conduction and ectopic summaries distinguish failed conduction, missing atrial data and independent clocks',()=>{
 assert.match(item('ecg-05','pq').value,/0,16–0,28/);assert.match(item('ecg-05','pq').explanation,/удлиняется/);
 assert.match(item('ecg-04','pq').value,/0,18/);assert.match(item('ecg-04','pq').explanation,/не сопровождается QRS/);
 assert.match(item('ecg-13','pq').value,/Постоянной связи нет/);
 assert.match(item('rhythm-pac-blocked','origin').value,/предсердным эктопическим/);assert.match(item('rhythm-pac-blocked','pq').explanation,/не даёт желудочкового ответа/);
 assert.match(item('rhythm-vt-capture','pq').value,/Постоянной связи нет/);assert.match(item('rhythm-vt-capture','qrs').value,/0,08–0,16/);
 assert.match(item('rhythm-slow-ventricular','pq').value,/не представлена/);assert.doesNotMatch(item('rhythm-slow-ventricular','pq').value,/скрыты|следуют/);
 assert.match(item('rhythm-ventricular-fibrillation','rate').value,/не рассчитывается/);
});

test('ST and T describe the actual model leads without mistaking an ST transition for a biphasic T',()=>{
 assert.match(item('ecg-01','st-shape').value,/на изолинии/);assert.equal(item('ecg-01','t-polarity').value,'Отрицательный: aVR');
 assert.match(item('ibs-injury-anterior','st-shape').value,/Подъём:.*V2.*V3.*V4/);
 assert.doesNotMatch(item('ibs-injury-anterior','t-polarity').value,/Двухфазный: II/);
 assert.match(item('ibs-ischemia-biphasic','t-polarity').value,/Двухфазный:/);
 assert.match(item('hyp-lvh-voltage','qrs-shape').value,/Высокие R в V5–V6/);
 assert.match(item('hyp-lvh-voltage','st-shape').value,/на изолинии/);
 assert.match(item('conduction-interatrial','p-shape').value,/0,14/);
});
