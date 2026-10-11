import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {records,theory,questions} from '../dist/content.js';
import {arrhythmiaDefinitions,rhythmSections,rhythmBranches} from '../dist/arrhythmias.js';
import {coronaryBranches} from '../dist/coronary.js';
import {clinicalRecords,clinicalSignals} from '../dist/clinical.js';
import {generateEcg,beatSchedule} from '../dist/generator.js';
import {recordQuestion} from '../dist/workspace-layout.js';
import {filterRecords} from '../dist/navigation.js';
const model=variant=>records.find(r=>r.variant===variant);
const at=(data,lead,time)=>data.samples[lead][Math.round(time*data.fs)];
const range=(data,lead,from,to)=>Array.from(data.samples[lead].slice(Math.round(from*data.fs),Math.round(to*data.fs)));
const rr=variant=>{const events=beatSchedule(model(variant)).events;return events.slice(1).map((e,i)=>e.qrs-events[i].qrs);};

test('slow sources preserve distinct atrial and ventricular activation in actual samples',()=>{
 for(const [variant,cycle,kind]of [['slow-atrial',60/45,'atrial'],['slow-junctional',1.2,'junctional'],['slow-ventricular',2,'ventricular']]){
  const data=generateEcg(model(variant));assert.ok(rr(variant).every(r=>Math.abs(r-cycle)<1e-9));assert.ok(data.schedule.events.every(e=>e.kind===kind));
 }
 const atrial=generateEcg(model('slow-atrial'));assert.ok(at(atrial,'II',.39)<-.1);assert.ok(Math.max(...range(atrial,'II',.5,.58))>.5);
 const av=beatSchedule(model('slow-junctional'));assert.ok(av.atrialWaves.every((p,i)=>p.start>av.events[i].qrs&&p.start<av.events[i].qrs+.08));
 const ventricular=generateEcg(model('slow-ventricular'));assert.ok(at(ventricular,'V1',.575)<-1);assert.ok(at(ventricular,'V6',.575)>1);assert.equal(ventricular.schedule.atrialWaves.length,0);
});

test('escape complexes arrive late, with a real silent gap and source-specific morphology',()=>{
 for(const variant of ['escape-junctional','escape-ventricular']){
  const data=generateEcg(model(variant)),events=data.schedule.events,index=events.findIndex(e=>e.kind!=='sinus');
  assert.ok(Math.abs(events[index].qrs-events[index-1].qrs-1.8)<1e-9);assert.ok(Math.abs(events[1].qrs-events[0].qrs-.8)<1e-9);
  assert.ok(range(data,'II',2,3.08).every(v=>v===0));assert.equal(events[index+1].kind,'sinus');
 }
 const av=generateEcg(model('escape-junctional'));assert.ok(at(av,'II',3.215)<-.08);assert.ok(Math.max(...range(av,'II',3.1,3.18))>.5);
 const ventricular=generateEcg(model('escape-ventricular'));assert.ok(at(ventricular,'V6',3.175)>1);
 // A true ventricular extrasystole is early; adding escapes must not change it.
 const pvc=beatSchedule(model('pvc-right')).events;assert.ok(Math.abs(pvc.find(e=>e.kind==='ventricular').qrs-2.1-.55)<1e-9);
});

test('accelerated sources warm up gradually and retain their atrial or ventricular form',()=>{
 for(const variant of ['accelerated-atrial','accelerated-junctional','accelerated-ventricular']){
  const data=generateEcg(model(variant)),events=data.schedule.events.filter(e=>e.kind!=='sinus'),gaps=events.slice(1).map((e,i)=>e.qrs-events[i].qrs);
  assert.ok(Math.abs(gaps[0]-.73)<1e-9);assert.ok(Math.abs(gaps.at(-1)-.6)<1e-9);gaps.slice(1).forEach((g,i)=>assert.ok(g<=gaps[i]+1e-9));
  assert.ok(Math.max(...range(data,'II',.5,.58))>.5,'the onset includes an ordinary sinus beat');
 }
 const atrial=generateEcg(model('accelerated-atrial'));assert.ok(at(atrial,'II',1.985)<-.08);
 const vent=generateEcg(model('accelerated-ventricular'));assert.ok(at(vent,'V6',2.155)>1);
});

test('migration changes P polarity, position and intervals instead of only changing RR',()=>{
 const data=generateEcg(model('wandering')),s=data.schedule,p=s.atrialWaves;
 assert.equal(p[0].kind,'sinus');assert.equal(p[1].kind,'upper');assert.equal(p[2].kind,'lower');assert.equal(p[4].kind,'retrograde');assert.equal(p.at(-1).kind,'sinus');
 assert.ok(Math.abs(s.events[0].qrs-p[0].start-.18)<1e-9);assert.ok(Math.abs(s.events[2].qrs-p[2].start-.10)<1e-9);assert.ok(Math.abs(p[4].start-s.events[4].qrs-.09)<1e-9);
 assert.ok(at(data,'II',.356)>0);assert.ok(at(data,'II',2.069)<0);assert.ok(at(data,'II',4.059)<0);
 assert.ok(rr('wandering').every(r=>r>=.8-1e-9&&r<=.92+1e-9));
});

test('VT has separate faster ventricular and slower atrial clocks, with capture and fusion in actual waveforms',()=>{
 const regular=generateEcg(model('vt-monomorphic')),capture=generateEcg(model('vt-capture'));
 const burst=regular.schedule.events.filter(e=>e.kind==='ventricular'),p=regular.schedule.atrial;
 assert.ok(burst.slice(1).every((e,i)=>Math.abs(e.qrs-burst[i].qrs-.3)<1e-9));assert.ok(p.slice(1).every((a,i)=>Math.abs(a-p[i]-.8)<1e-9));
 const phases=p.filter(a=>a>1.9).map(a=>{const before=burst.filter(e=>e.qrs<a).at(-1);return (a-before.qrs).toFixed(2);});assert.ok(new Set(phases).size>=3,'atrial waves occupy different phases of QRST');
 assert.ok(at(regular,'V1',1.975)>1);assert.ok(at(regular,'V6',1.975)<-1);assert.ok(at(regular,'V1',2.14)<0);
 const e=capture.schedule.events;assert.ok(Math.abs(e.find(e=>e.kind==='capture').qrs-5.3)<1e-9);assert.ok(Math.abs(e.find(e=>e.kind==='fusion').qrs-3.7)<1e-9);
 assert.ok(Math.max(...range(capture,'II',5.3,5.38))>.5,'narrow capture has a real normal QRS');
 assert.ok(range(capture,'II',5.38,5.44).every(v=>Math.abs(v)<1e-8),'capture is over by 0.08 s before its T');
 assert.ok(at(regular,'V1',3.775)>at(capture,'V1',3.775));assert.ok(at(capture,'V1',3.775)>.3,'fusion retains part of the broad complex');
 assert.ok(e.filter(e=>e.qrs>5.3).every(e=>e.kind==='ventricular'),'one capture does not end VT');
});

test('rhythm branches partition classified groups and theory links target those forms',()=>{
 for(const [section,branches]of Object.entries(rhythmBranches)){
  const group=records.filter(r=>r.topic==='rhythm'&&r.section===section);
  assert.ok(group.length);assert.ok(group.every(r=>Object.hasOwn(branches,r.branch)),section);
  assert.equal(Object.keys(branches).reduce((sum,branch)=>sum+filterRecords(records,{topic:'rhythm',section,branch}).length,0),group.length);
 }
 for(const [branch,count]of [['slow',3],['escape',2],['accelerated',3],['wandering',1]]){
  assert.equal(filterRecords(records,{topic:'rhythm',section:'ectopic',branch}).length,count);assert.ok(theory.rhythm.some(s=>s.section==='ectopic'&&s.branch===branch&&s.pages));
 }
 assert.equal(filterRecords(records,{topic:'rhythm',section:'tachycardia',branch:'ventricular'}).length,2);assert.equal(filterRecords(records,{topic:'rhythm',section:'tachycardia',branch:'supraventricular'}).length,4);
});
test('all supplied rhythm figure variants have models, source pages and a classified theory section',()=>{
 assert.equal(arrhythmiaDefinitions.length,38);assert.equal(new Set(arrhythmiaDefinitions.map(r=>r.id)).size,38);
 for(const r of arrhythmiaDefinitions){assert.ok(Object.hasOwn(rhythmSections,r.section));assert.ok(theory.rhythm.some(s=>s.section===r.section&&s.source==='murashko'));assert.ok(r.pages&&r.figure);assert.ok(records.find(x=>x.id===r.id).limitations.includes('не перенос'));}
 assert.throws(()=>beatSchedule({...model('sinus-brady'),variant:'unknown'}),RangeError);
});
test('sinus examples preserve P conduction while rate and respiratory cycle differ',()=>{
 assert.ok(rr('sinus-tachy').every(x=>Math.abs(x-.4)<1e-8));assert.ok(rr('sinus-brady').every(x=>Math.abs(x-1.2)<1e-8));
 const respiratory=rr('sinus-arrhythmia');assert.ok(Math.max(...respiratory)-Math.min(...respiratory)>.35);
 for(const variant of ['sinus-tachy','sinus-brady','sinus-arrhythmia']){const schedule=beatSchedule(model(variant));assert.equal(schedule.events.length,schedule.atrial.length);schedule.events.forEach((e,i)=>assert.ok(Math.abs(e.qrs-schedule.atrial[i]-.16)<1e-8));}
});
test('premature atrial polarity and a blocked P are present in the actual signal',()=>{
 const upper=generateEcg(model('pac-upper')),lower=generateEcg(model('pac-lower')),blocked=generateEcg(model('pac-blocked'));
 assert.ok(at(upper,'II',2.56)>.15);assert.ok(at(lower,'II',2.56)<-.1);
 assert.ok(Math.max(...range(upper,'II',2.65,2.73))>.5);
 assert.ok(range(blocked,'II',2.65,2.73).every(x=>Math.abs(x)<1e-9));
 assert.ok(at(blocked,'II',2.56)>.15);assert.equal(beatSchedule(model('pac-blocked')).events.some(e=>e.qrs===2.65),false);
});
test('retrograde P changes its relationship to a narrow junctional QRS',()=>{
 const after=beatSchedule(model('junctional-after')),fused=beatSchedule(model('junctional-fused'));
 const p=s=>s.atrialWaves.find(x=>x.kind==='retrograde').start;
 assert.ok(p(after)>2.65+.08);assert.ok(p(fused)>2.65&&p(fused)<2.65+.08);
 const signal=generateEcg(model('junctional-after'));assert.ok(at(signal,'II',2.767)<-.08);
});
test('ventricular premature beats preserve sinus P, opposite chest polarity and compensatory timing',()=>{
 const left=generateEcg(model('pvc-left')),right=generateEcg(model('pvc-right'));
 assert.ok(at(left,'V1',2.725)>1);assert.ok(at(left,'V6',2.725)<-1);
 assert.ok(at(right,'V1',2.725)<-1);assert.ok(at(right,'V6',2.725)>1);
 for(const variant of ['pvc-left','pvc-right','bigeminy','trigeminy-single','trigeminy-pair']){
  const schedule=beatSchedule(model(variant));const gaps=schedule.atrial.slice(1).map((p,i)=>p-schedule.atrial[i]);assert.ok(gaps.every(x=>Math.abs(x-.8)<1e-8));
 }
 assert.deepEqual(beatSchedule(model('bigeminy')).events.slice(0,4).map(e=>e.kind),['sinus','ventricular','sinus','ventricular']);
 assert.deepEqual(beatSchedule(model('trigeminy-single')).events.slice(0,3).map(e=>e.kind),['sinus','sinus','ventricular']);
 assert.deepEqual(beatSchedule(model('trigeminy-pair')).events.slice(0,3).map(e=>e.kind),['sinus','ventricular','ventricular']);
});
test('flutter conduction is tied to F cycles and atrial fibrillation remains irregular at both rates',()=>{
 for(const [variant,ratio] of [['flutter-2',2],['flutter-3',3]])assert.ok(rr(variant).every(x=>Math.abs(x-.2*ratio)<1e-8));
 const variable=rr('flutter-variable');assert.ok(variable.every(x=>Math.abs(x/.2-Math.round(x/.2))<1e-8));assert.ok(new Set(variable.map(x=>x.toFixed(2))).size===3);
 for(const variant of ['af-coarse','af-tachy','af-brady']){const gaps=rr(variant);assert.ok(Math.max(...gaps)-Math.min(...gaps)>.2);assert.equal(beatSchedule(model(variant)).atrialWaves.length,0);}
 assert.ok(rr('af-tachy').every(x=>x<.65));assert.ok(rr('af-brady').every(x=>x>1));
});
test('paroxysmal models show onset and SSS has a true pause before the escape beat',()=>{
 for(const variant of ['atrial-tachy','av-tachy-after','av-tachy-fused']){const gaps=rr(variant);assert.ok(Math.abs(gaps[0]-.8)<1e-8);assert.ok(gaps.slice(2).every(x=>x<.43));}
 const sss=generateEcg(model('sss'));assert.ok(range(sss,'II',3,5.2).every(v=>v===0));assert.ok(Math.max(...range(sss,'II',5.3,5.38))>.5);
 assert.equal(sss.schedule.events.find(e=>e.qrs===5.3).kind,'junctional');
 for(const variant of ['ventricular-flutter','ventricular-fibrillation','ventricular-transition']){const data=generateEcg(model(variant));assert.equal(data.schedule.events.length,0);assert.ok(Math.max(...data.samples.II)-Math.min(...data.samples.II)>.5);}
});
test('clinical ADC payload reconstructs each original file hash and keeps annotation uncertainty',()=>{
 assert.equal(clinicalRecords.length,32);
 for(const r of clinicalRecords){
  const raw=clinicalSignals[r.id],channels=Object.values(raw.channels),bytes=Buffer.alloc(channels[0].adc.length*channels.length*2);
  for(let n=0;n<channels[0].adc.length;n++)channels.forEach((channel,i)=>bytes.writeInt16LE(channel.adc[n],(n*channels.length+i)*2));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),r.sha256);assert.equal(r.validatedByHuman,true);
  assert.equal(JSON.parse(r.codes.replaceAll("'",'"'))[r.primaryCode],r.codeLikelihood);
 }
 assert.equal(clinicalRecords.find(r=>r.primaryCode==='PAC').codeLikelihood,0);
});
test('quiz alternatives exclude overlapping rhythm families; coronary branches partition all examples',()=>{
 for(const record of records.filter(r=>r.quizFamily)){
  const quiz=recordQuestion(record,records,questions);assert.equal(quiz.options.filter(o=>o.correct).length,1);
  for(const option of quiz.options.filter(o=>!o.correct))assert.ok(!records.some(r=>r.quizFamily===record.quizFamily&&r.diagnosis.replace(/ · PTB-XL$/,'')===option.label));
 }
 const coronary=records.filter(r=>r.topic==='ischemia');assert.equal(coronary.length,28);
 for(const r of coronary){assert.ok(coronaryBranches[r.section][r.branch]);assert.ok(r.location&&r.focusLeads);}
 assert.equal(filterRecords(records,{topic:'ischemia',section:'injury',branch:'depression'}).length,6);
 assert.equal(filterRecords(records,{topic:'ischemia',section:'necrosis',branch:'withoutQ'}).length,3);
});

test('ordinary AV premature models reset sinus timing and display an incomplete pause in actual samples',()=>{
 for(const variant of ['junctional-after','junctional-fused']){
  const signal=generateEcg(model(variant)),events=signal.schedule.events,index=events.findIndex(e=>e.kind==='junctional');
  assert.ok(Math.abs(events[index].qrs-events[index-1].qrs-.55)<1e-9);assert.ok(Math.abs(events[index+1].qrs-events[index-1].qrs-1.35)<1e-9);
  assert.ok(Math.max(...range(signal,'II',3.45,3.53))>.5);assert.ok(range(signal,'II',3.7,3.78).every(x=>Math.abs(x)<.4),'the previous delayed QRS must no longer be present');
 }
});
