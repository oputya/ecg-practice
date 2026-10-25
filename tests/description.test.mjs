import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,Element} from './dom-harness.mjs';
import {records} from '../dist/content.js';
import {descriptionFields,descriptionGroups,quickDescriptionIds} from '../dist/description-schema.js';
import {descriptionReferences} from '../dist/description-reference.js';
import {createHash} from 'node:crypto';
import {modelRecords,generateEcg} from '../dist/generator.js';
import {clinicalRecords} from '../dist/clinical.js';
import {mountDescriptionPanel,assessDescription,descriptionCompletion} from '../dist/description-panel.js';

const control=(host,id)=>host.querySelectorAll('[data-description-field]').find(element=>element.dataset.descriptionField===id);
function fixture(id){setup(records[0]).destroy();const storage=new Map();globalThis.localStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};const record={id,calibration:{mmPerMv:10}},host=new Element();document.append(host);mountDescriptionPanel(host,record);return {record,host,storage};}

test('quick description stores and restores manual answers per record without a full-mode switch',()=>{
 const {record,host,storage}=fixture('description-draft-a');
 assert.equal(host.querySelectorAll('[data-description-mode]').length,0);
 assert.equal(host.querySelectorAll('[data-description-row]').length,12);
 assert.ok(host.querySelector('.description-mode-name').textContent.includes('Быстрое описание'));
 assert.equal(host.querySelectorAll('[data-description-group]').length,5);
 assert.equal(new Set(descriptionFields.map(field=>field.id)).size,descriptionFields.length);
 control(host,'pq').value='0,17';control(host,'pq').fire('input');
 control(host,'rate').value='73';control(host,'rate').fire('input');
 mountDescriptionPanel(host,{...record,id:'description-draft-b'});assert.equal(control(host,'pq').value,'');
 mountDescriptionPanel(host,record);assert.equal(control(host,'pq').value,'0,17');assert.equal(control(host,'rate').value,'73');
 assert.equal(control(host,'p-amplitude'),undefined);
 host.querySelector('form').fire('submit');
 assert.ok(host.querySelector('.description-result').textContent.includes('Заполните все 12'));
 assert.equal(JSON.parse(storage.get('ecg-description-v1:'+record.id)).finished,false);
});

test('saved full-mode drafts reopen as twelve-point quick drafts and retain their entered answers',()=>{
 const {host,storage}=fixture('legacy-seed'),record={id:'legacy-full-restore',calibration:{mmPerMv:10}};
 storage.set('ecg-description-v1:'+record.id,JSON.stringify({version:1,recordId:record.id,mode:'full',finished:true,answers:{pq:'0,17',rate:'73','p-amplitude':'0,15'}}));
 mountDescriptionPanel(host,record);
 assert.equal(host.querySelectorAll('[data-description-row]').length,12);
 assert.equal(host.querySelectorAll('[data-description-mode]').length,0);
 assert.equal(control(host,'pq').value,'0,17');assert.equal(control(host,'rate').value,'73');
 assert.equal(control(host,'p-amplitude'),undefined);assert.notEqual(host.querySelector('.description-result').getAttribute('hidden'),null);
 control(host,'rate').value='74';control(host,'rate').fire('input');
 const saved=JSON.parse(storage.get('ecg-description-v1:'+record.id));assert.equal(saved.mode,'quick');assert.equal(saved.finished,false);assert.equal(saved.answers['p-amplitude'],'0,15');
});

test('quick mode requires exactly twelve manual answers before revealing record-specific extras',()=>{
 const {host,record,storage}=fixture('quick-draft');
 assert.equal(quickDescriptionIds.length,12);assert.equal(new Set(quickDescriptionIds).size,12);
 assert.equal(host.querySelectorAll('[data-description-row]').length,12);
 host.querySelector('form').fire('submit');assert.notEqual(host.querySelector('.description-completion').getAttribute('hidden'),null);
 assert.ok(host.querySelector('.description-save-status').textContent.includes('12 пунктов'));
 for(const field of descriptionFields.filter(field=>quickDescriptionIds.includes(field.id))){
  if(field.type==='multiple'){const finding=host.querySelectorAll('[data-description-finding]')[0];finding.checked=true;finding.fire('change');}
  else {const input=control(host,field.id);input.value=field.type==='number'?'0,16':field.options[0];input.fire('change');}
 }
 host.querySelector('form').fire('submit');assert.equal(host.querySelector('.description-completion').hidden,false);
 assert.ok(host.querySelector('.description-completion').textContent.includes('Описание этой записи готовится'));
 assert.equal(host.querySelectorAll('[data-brief-item]').length,12);
 const saved=JSON.parse(storage.get('ecg-description-v1:'+record.id));assert.equal(Object.keys(saved.answers).length,12);
 assert.equal(saved.mode,'quick');assert.equal(saved.finished,true);
 mountDescriptionPanel(host,record);assert.equal(host.querySelectorAll('[data-description-row]').length,12);assert.equal(control(host,'pq').value,'0,16');
 const button=host.querySelectorAll('[data-description-undetermined]').find(button=>button.dataset.descriptionUndetermined==='pq');button.fire('click');
 assert.equal(control(host,'pq').disabled,true);assert.equal(JSON.parse(storage.get('ecg-description-v1:'+record.id)).answers.pq,'Не определяется');
 host.querySelector('form').fire('submit');assert.equal(host.querySelector('.description-completion').hidden,false);
});

test('quick grading counts only its twelve fields and tolerates numbers; automatic reference data never corrects the learner',()=>{
 const record=modelRecords.find(record=>record.id==='ecg-01'),keys=descriptionReferences[record.id].items;
 const answers=Object.fromEntries(quickDescriptionIds.map(id=>[id,keys[id].type==='number'?String(keys[id].value):keys[id].value]));
 answers.rate=String(keys.rate.value+1.9);answers.pq=String(keys.pq.value+.011);
 assert.equal(assessDescription(record,answers,'quick').points,12);assert.equal(assessDescription(record,answers,'quick').total,12);
 const before=structuredClone(answers);answers.qrs='.5';const result=assessDescription(record,answers,'quick');assert.equal(result.points,11);
 assert.deepEqual(descriptionCompletion(record,answers,'quick',false),[]);
 const brief=descriptionCompletion(record,answers,'quick',true);assert.equal(brief.length,12);assert.deepEqual(brief.map(item=>item.field.id),quickDescriptionIds);
 assert.ok(brief.every(item=>item.brief?.explanation));assert.ok(brief.some(item=>item.field.id==='pq'&&item.brief.value.includes('0,16')));
 assert.equal(answers.qrs,'.5');assert.equal(answers.rate,before.rate);assert.equal(answers.rr,undefined);
 assert.deepEqual(descriptionCompletion(record,answers,'full',true),[]);
 assert.equal(assessDescription({...record,id:'other-record'},answers,'quick').total,0);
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

test('description aura follows the active open group and placeholders clear after choosing a real answer',()=>{
 const {host}=fixture('description-active-ui');const groups=host.querySelectorAll('[data-description-group]');
 groups[0].open=true;groups[0].fire('toggle');assert.equal(groups[0].classList.contains('is-active'),true);
 groups[1].open=true;groups[1].fire('toggle');assert.equal(groups[1].classList.contains('is-active'),true);assert.equal(groups[0].classList.contains('is-active'),false);
 host.fire('focusin',{target:groups[0].querySelector('summary')});assert.equal(groups[0].classList.contains('is-active'),true);
 const select=control(host,'regularity'),wrap=select.closest('.custom-select');assert.equal(wrap.classList.contains('is-placeholder'),true);
 select.value=select.querySelectorAll('option')[1].value;select.fire('change');assert.equal(wrap.classList.contains('is-placeholder'),false);
 select.value='';select.fire('change');assert.equal(wrap.classList.contains('is-placeholder'),true);
});
