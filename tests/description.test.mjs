import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,Element} from './dom-harness.mjs';
import {records} from '../dist/content.js';
import {descriptionFields,descriptionGroups} from '../dist/description-schema.js';
import {descriptionReferences} from '../dist/description-reference.js';
import {createHash} from 'node:crypto';
import {modelRecords,generateEcg} from '../dist/generator.js';
import {clinicalRecords} from '../dist/clinical.js';
import {mountDescriptionPanel,assessDescription} from '../dist/description-panel.js';

const control=(host,id)=>host.querySelectorAll('[data-description-field]').find(element=>element.dataset.descriptionField===id);
function fixture(id){setup(records[0]).destroy();const storage=new Map();globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};const record={id,calibration:{mmPerMv:10}},host=new Element();document.append(host);mountDescriptionPanel(host,record);return {record,host,storage};}

test('description stores actual user input per record, restores it and preserves amplitude when changing units',()=>{
 const {record,host,storage}=fixture('description-draft-a');
 assert.equal(host.querySelectorAll('[data-description-group]').length,5);
 assert.equal(descriptionGroups.length,5);assert.equal(new Set(descriptionFields.map(field=>field.id)).size,descriptionFields.length);
 assert.equal(control(host,'pq').value,'');
 control(host,'pq').value='0,17';control(host,'pq').fire('input');
 control(host,'p-amplitude').value='0,15';control(host,'p-amplitude').fire('input');
 const units=host.querySelector('[data-description-unit]');units.value='mm';units.fire('change');
 assert.equal(control(host,'p-amplitude').value,'1,5');
 control(host,'p-amplitude').value='1,6';control(host,'p-amplitude').fire('input');
 units.value='mV';units.fire('change');assert.equal(control(host,'p-amplitude').value,'0,16');
 mountDescriptionPanel(host,{...record,id:'description-draft-b'});assert.equal(control(host,'pq').value,'');
 mountDescriptionPanel(host,record);assert.equal(control(host,'pq').value,'0,17');assert.equal(control(host,'p-amplitude').value,'0,16');
 host.querySelector('form').fire('submit');
 assert.ok(host.querySelector('.description-result').textContent.includes('Описание сохранено'));
 assert.equal(host.querySelectorAll('.is-incorrect').length,0);
 assert.equal(host.querySelectorAll('.is-correct').length,0);
 assert.equal(JSON.parse(storage.get('ecg-description-v1:'+record.id)).recordId,record.id);
 assert.equal(JSON.parse(storage.get('ecg-description-v1:'+record.id)).finished,true);
 control(host,'rate').value='75';control(host,'rate').fire('input');assert.equal(host.querySelector('.description-result').hidden,true);
});

test('verified measurement tolerance gives full credit, unavailable keys do not enter the score and repeated assessment does not accumulate points',()=>{
 const record={id:'description-assessment',sha256:'same-signal'};
 descriptionReferences[record.id]={recordId:record.id,version:1,signalSha256:record.sha256,items:{pq:{status:'verified',type:'number',unit:'с',lead:'II',value:.16,tolerance:.02},qrs:{status:'verified',type:'number',unit:'с',lead:'II',value:.08,tolerance:.012}}};
 try{
  for(const answer of ['0,14','0,16','0,17','0,18']){const result=assessDescription(record,{pq:answer,qrs:'0,08'});assert.equal(result.points,2);assert.equal(result.total,2);assert.equal(result.percent,100);}
  assert.equal(assessDescription(record,{pq:'0,1801',qrs:'0,08'}).points,1);
  assert.equal(assessDescription(record,{pq:'oops',qrs:'0,08'}).points,1);
  assert.equal(assessDescription(record,{pq:'',qrs:'0,08'}).points,1);
  assert.equal(assessDescription({...record,sha256:'changed-signal'},{pq:'0,16'}).total,0);
  const initial=assessDescription(record,{pq:'0,17',qrs:'0,08'});assert.deepEqual(assessDescription(record,{pq:'0,17',qrs:'0,08'}),initial);
 }finally{delete descriptionReferences[record.id];}
});

test('failed permanent storage retains draft and displays the limitation without claiming that it was saved',()=>{
 const {record,host}=fixture('description-storage-failure');localStorage.setItem=()=>{throw new Error('quota');};
 control(host,'rate').value='73';control(host,'rate').fire('input');
 assert.ok(host.querySelector('.description-save-status').textContent.includes('Постоянное сохранение недоступно'));
 mountDescriptionPanel(host,record);assert.equal(control(host,'rate').value,'73');
});

test('enabled model references match actual generated signals, sample amplitudes and activation timing; patient measurements stay pending',()=>{
 for(const record of modelRecords.filter(record=>['ecg-01','ecg-08','ecg-09'].includes(record.id))){
  const reference=descriptionReferences[record.id],signal=generateEcg(record),hash=createHash('sha256');
  for(const [lead,values]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
  assert.equal(reference.signalSha256,hash.digest('hex'));
  const beat=reference.evidence.cycle,fs=signal.fs;
  const amplitude=(lead,start,end,kind='max')=>Math[kind](...signal.samples[lead].slice(Math.ceil(start*fs-1e-6),Math.floor(end*fs+1e-6)+1));
  const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<.000001,`${actual} differs from ${expected}`);
  near(reference.items['p-amplitude'].value,amplitude('II',beat.pStart,beat.pEnd));
  near(reference.items['r-amplitude'].value,amplitude('V5',beat.qrsStart,beat.qrsEnd));
  near(reference.items['s-amplitude'].value,-amplitude('V1',beat.qrsStart,beat.qrsEnd,'min'));
  near(reference.items['t-amplitude'].value,amplitude('II',beat.tStart,beat.tEnd));
  near(reference.items.pq.value,beat.qrsStart-beat.pStart);near(reference.items.qrs.value,beat.qrsEnd-beat.qrsStart);near(reference.items.qt.value,beat.tEnd-beat.qrsStart);
  assert.ok(signal.samples.II[Math.round((beat.pStart+.04)*fs)]>0);
  assert.ok(signal.samples.II[Math.round((beat.pEnd+.01)*fs)]===0);
  const answers=Object.fromEntries(Object.entries(reference.items).map(([id,key])=>[id,key.type==='number'?String(key.value):key.value]));
  const result=assessDescription(record,answers);assert.equal(result.points,33);assert.equal(result.total,33);
 }
 for(const record of clinicalRecords)assert.equal(assessDescription(record,{}).total,0,'patient diagnosis must not invent a measurement key');
});

test('evaluation rejects stale model parameters and incomplete or incompatible reference measurements',()=>{
 const normal=modelRecords.find(record=>record.id==='ecg-01');assert.equal(assessDescription({...normal,rr:1.2},{}).total,0);
 const record={id:'bad-reference'};descriptionReferences[record.id]={recordId:record.id,items:{pq:{status:'verified',type:'number',value:.16,unit:'с',lead:'II'},qrs:{status:'verified',type:'number',value:.08,tolerance:.02,unit:'с',lead:'V1'},rate:{status:'candidate',type:'number',value:75,tolerance:2,unit:'/мин'}}};
 try{assert.equal(assessDescription(record,{pq:'.16',qrs:'.08',rate:'75'}).total,0);}finally{delete descriptionReferences[record.id];}
});
