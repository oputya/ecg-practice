import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {modelRecords,generateEcg} from '../dist/generator.js';
import {clinicalRecords} from '../dist/clinical.js';
import {quickDescriptionIds} from '../dist/description-schema.js';
import {getBriefDescription} from '../dist/brief-description.js';
const model=id=>modelRecords.find(r=>r.id===id);
const item=(id,field)=>getBriefDescription(model(id)).items.find(item=>item.id===field);

test('every educational model has twelve ordered record-specific brief items tied to its unchanged signal',()=>{
 assert.equal(modelRecords.length,80);
 for(const record of modelRecords){
  const reference=getBriefDescription(record);assert.ok(reference,record.id);assert.equal(reference.recordId,record.id);
  assert.deepEqual(reference.items.map(item=>item.id),quickDescriptionIds);
  for(const item of reference.items){assert.ok(item.label&&item.value&&item.explanation&&item.pages,record.id);assert.equal(item.source,'murashko');assert.doesNotMatch(JSON.stringify(item),/NaN|Infinity|undefined|готовится/);assert.ok(item.explanation.length<=350,record.id+' '+item.id);}
  const signal=generateEcg(record),hash=createHash('sha256');for(const [lead,values] of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
  assert.equal(reference.signalSha256,hash.digest('hex'),record.id);
 }
 for(const record of clinicalRecords)assert.equal(getBriefDescription(record),null,'model summaries must not be copied onto patient traces');
 assert.equal(getBriefDescription({...model('ecg-01'),rr:.7}),null);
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
