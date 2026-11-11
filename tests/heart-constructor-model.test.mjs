import test from 'node:test';
import assert from 'node:assert/strict';
import {buildHeartCase,normalizeHeartParameters,DEFAULT_HEART_PARAMETERS} from '../dist/dev-heart/constructor-model.js';
import {generateEcg,sampleTraces} from '../dist/generator.js';
import {getConductionReference,conductionFrame} from '../dist/conduction-reference.js';
import {heartFrame} from '../dist/dev-heart/state.js';
import {readHeartCases,writeHeartCases,newHeartCase,CONSTRUCTOR_STORAGE_KEY} from '../dist/dev-heart/constructor-store.js';
import {pickHeartChamber} from '../dist/dev-heart/constructor-picking.js';
const at=(c,lead,time)=>c.signal.samples[lead][Math.round(time*500)],peak=(c,lead,from,to)=>Math.max(...c.signal.samples[lead].slice(Math.round(from*500),Math.round(to*500)+1));
test('heart parameters generate finite calibrated output, preserve limb algebra and bypass library-ID timing',()=>{
 for(const params of [{},{axis:-90,heartRate:120},{rhythm:'af',heartRate:90},{bundle:'rbbb',qrs:140},{bundle:'lbbb',qrs:150},{hypertrophy:'lvh',tissue:'injury'},{tissue:'necrosis',territory:'inferior'},{rhythm:'flutter'},{rhythm:'asystole'}]){
  const c=buildHeartCase(params),s=c.signal.samples;assert.equal(Object.keys(s).length,12);assert.equal(c.signal.fs,500);assert.equal(s.I.length,4001);
  for(const values of Object.values(s))assert.ok(values.every(Number.isFinite));
  for(let i=0;i<s.I.length;i++){assert.ok(Math.abs(s.III[i]-(s.II[i]-s.I[i]))<1e-12);assert.ok(Math.abs(s.aVR[i]+(s.I[i]+s.II[i])/2)<1e-12);assert.ok(Math.abs(s.aVL[i]-(s.I[i]-s.II[i]/2))<1e-12);assert.ok(Math.abs(s.aVF[i]-(s.II[i]-s.I[i]/2))<1e-12);}
  assert.equal(generateEcg(c.record),c.signal);assert.equal(getConductionReference(c.record),c.reference);assert.equal(sampleTraces(c.record).II.box[2],800);
 }
});
test('sinus-rate and PR edits move actual signal onsets and actual mechanical events together',()=>{
 const slow=buildHeartCase({heartRate:50}),fast=buildHeartCase({heartRate:100});assert.ok(fast.reference.ventricles.length>=slow.reference.ventricles.length*1.8);
 assert.ok(Math.abs(fast.reference.ventricles[1].start-fast.reference.ventricles[0].start-.6)<1e-12);
 const delayed=buildHeartCase({avBlock:'first',pr:280});
 for(const a of delayed.reference.atria){assert.ok(Math.abs(a.qrs-a.start-.28)<1e-12);assert.ok(at(delayed,'II',a.start+.036)>.12);}
 for(const v of fast.reference.ventricles.filter(v=>v.start+.12<8)){assert.ok(peak(fast,'II',v.start,v.start+.08)>.95);assert.equal(heartFrame(fast.reference,v.start).contraction[2],0);assert.ok(heartFrame(fast.reference,v.start+.12).contraction[2]>.5);}
});
test('Mobitz drops retain P while dropping QRS and ventricular strokes; complete block is independent',()=>{
 for(const avBlock of ['mobitz1','mobitz2']){
  const c=buildHeartCase({avBlock}),dropped=c.reference.atria.find(a=>a.relation==='blocked');assert.ok(dropped);assert.equal(dropped.qrs,null);
  assert.ok(at(c,'II',dropped.start+.036)>.12);assert.ok(Math.abs(at(c,'II',dropped.start+.16+.034))<1e-10);
  assert.ok(heartFrame(c.reference,dropped.start+.1).contraction[0]>.5);assert.equal(heartFrame(c.reference,dropped.start+.24).contraction[2],0);
  const prs=c.signal.schedule.events.slice(0,3).map(e=>e.pr);if(avBlock==='mobitz1')assert.deepEqual(prs,[.16,.22,.28]);else assert.ok(prs.every(value=>value===.16));
 }
 const c=buildHeartCase({avBlock:'complete',bundle:'rbbb',qrs:140,heartRate:90,escapeRate:40});assert.ok(c.reference.atria.every(a=>a.relation==='independent'&&a.qrs===null));
 const events=c.reference.ventricles;assert.ok(Math.abs(events[1].start-events[0].start-1.5)<1e-12);assert.ok(c.reference.atria.length>events.length*2);
 const frame=conductionFrame(c.reference,events[0].start+.004);assert.equal(frame.parts.his,undefined);assert.equal(frame.parts.escape,1);
});
test('AF has rate-controlled irregular events without P; flutter has a separate continuous F clock',()=>{
 const af=buildHeartCase({rhythm:'af',heartRate:100}),slow=buildHeartCase({rhythm:'af',heartRate:50});assert.equal(af.reference.atria.length,0);assert.equal(af.signal.schedule.atrial.length,0);assert.ok(af.reference.ventricles.length>slow.reference.ventricles.length*1.7);
 const rr=af.reference.ventricles.slice(1).map((e,i)=>e.start-af.reference.ventricles[i].start);assert.ok(Math.max(...rr)-Math.min(...rr)>.2);assert.equal(heartFrame(af.reference,.65).contraction[0],0);assert.ok(heartFrame(af.reference,.65).jitter[0]>0);
 const flutter=buildHeartCase({rhythm:'flutter',atrialRate:300,flutterRatio:4});assert.equal(flutter.reference.atrialActivity.period,.2);assert.ok(Math.abs(flutter.reference.ventricles[1].start-flutter.reference.ventricles[0].start-.8)<1e-12);assert.notEqual(at(flutter,'II',.25),0);
});
test('axis and bundle branch morphology affect output rather than metadata only',()=>{
 const left=buildHeartCase({axis:0}),down=buildHeartCase({axis:90});assert.ok(peak(left,'I',.5,.58)>.95);assert.ok(peak(down,'I',.5,.58)<1e-12);assert.ok(peak(down,'II',.5,.58)>.8);
 const right=buildHeartCase({bundle:'rbbb',qrs:140}),blockLeft=buildHeartCase({bundle:'lbbb',qrs:150});
 assert.ok(at(right,'V1',.5+.14*.72)>1);assert.ok(at(right,'V1',.5+.14*.36)<-.3);assert.ok(at(blockLeft,'V1',.5+.15*.47)<-1);assert.equal(right.reference.ventricles[0].duration,.14);
 const normal=buildHeartCase(),lvh=buildHeartCase({hypertrophy:'lvh',hypertrophySeverity:1});assert.ok(peak(lvh,'V5',.5,.58)>peak(normal,'V5',.5,.58)*1.8);
});
test('ischemia T, injury ST and necrosis Q are distinct, with exact zero-severity baseline',()=>{
 const normal=buildHeartCase(),ischemia=buildHeartCase({tissue:'ischemia',tissueSeverity:1}),injury=buildHeartCase({tissue:'injury',tissueSeverity:1}),necrosis=buildHeartCase({tissue:'necrosis',tissueSeverity:1});
 assert.ok(at(ischemia,'V3',.82)<-.3);assert.ok(at(normal,'V3',.82)>.2);assert.ok(at(injury,'V3',.62)>.21);assert.equal(at(normal,'V3',.62),0);
 assert.ok(at(necrosis,'V3',.514)<-.6);assert.ok(peak(necrosis,'V3',.5,.58)<.01);
 for(const tissue of ['ischemia','injury','necrosis'])assert.deepEqual(buildHeartCase({tissue,tissueSeverity:0}).signal.samples,normal.signal.samples);
 assert.deepEqual(buildHeartCase({hypertrophy:'lvh',hypertrophySeverity:0}).signal.samples,normal.signal.samples);
 const silent=buildHeartCase({rhythm:'asystole'});for(const values of Object.values(silent.signal.samples))assert.ok(values.every(v=>v===0));assert.equal(silent.reference.ventricles.length,0);assert.ok(heartFrame(silent.reference,1).contraction.every(v=>v===0));
});
test('invalid values and unsupported physiological combinations are explicit; defaults stay immutable',()=>{
 for(const heartRate of [null,undefined,'75',NaN,Infinity,0,200])assert.throws(()=>normalizeHeartParameters({heartRate}),RangeError);
 assert.throws(()=>normalizeHeartParameters({rhythm:'unknown'}),RangeError);assert.throws(()=>normalizeHeartParameters({flutterRatio:2.5}),RangeError);
 const hasError=c=>c.issues.some(i=>i.severity==='error');assert.ok(hasError(buildHeartCase({rhythm:'af',avBlock:'mobitz1'})));assert.ok(hasError(buildHeartCase({bundle:'rbbb',qrs:80})));assert.ok(!hasError(buildHeartCase({mode:'free',bundle:'rbbb',qrs:80})));
 assert.ok(hasError(buildHeartCase({heartRate:150,qt:550})));assert.ok(hasError(buildHeartCase({avBlock:'first',pr:160})));
 const before=JSON.stringify(DEFAULT_HEART_PARAMETERS);buildHeartCase({heartRate:90});assert.equal(JSON.stringify(DEFAULT_HEART_PARAMETERS),before);assert.equal(normalizeHeartParameters().heartRate,75);
 assert.deepEqual(buildHeartCase({contractility:0}).signal.samples,buildHeartCase().signal.samples);
});
test('local cases persist only normalized parameters, round-trip, reject corrupt data and restore new normal',()=>{
 const values=new Map(),storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)},one=newHeartCase('one');one.parameters.heartRate=100;
 writeHeartCases(storage,[one],'one');const saved=readHeartCases(storage);assert.equal(saved.cases[0].parameters.heartRate,100);assert.equal(saved.activeId,'one');assert.doesNotMatch(values.get(CONSTRUCTOR_STORAGE_KEY),/samples|customSignal|constructorReference/);
 const two=newHeartCase('two');assert.equal(two.parameters.heartRate,75);assert.equal(two.parameters.tissue,'normal');assert.equal(DEFAULT_HEART_PARAMETERS.heartRate,75);
 values.set(CONSTRUCTOR_STORAGE_KEY,'broken');assert.ok(readHeartCases(storage).error);assert.equal(values.get(CONSTRUCTOR_STORAGE_KEY),'broken');assert.throws(()=>writeHeartCases({setItem(){throw Error('quota');}},[one],'one'),/quota/);
});
test('surface picking selects nearest retained triangle and respects cut direction',()=>{
 const vertices=new Float32Array(6*12);[[-.8,-.8,.2],[.8,-.8,.2],[0,.8,.2],[-.8,-.8,-.2],[.8,-.8,-.2],[0,.8,-.2]].forEach((p,i)=>{vertices.set(p,i*12);vertices[i*12+9]=i<3?2:3;});
 const r={anatomy:{meshes:{body:{vertices,indices:new Uint32Array([0,1,2,3,4,5])}}},matrix:new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),canvas:{clientWidth:100,clientHeight:100},cut:false,sectionPlane:()=>new Float32Array([0,0,-1,0])};
 assert.equal(pickHeartChamber(r,50,50),3);r.cut=true;assert.equal(pickHeartChamber(r,50,50),2);assert.equal(pickHeartChamber(r,99,99),null);
});
