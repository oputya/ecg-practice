import test from 'node:test';
import assert from 'node:assert/strict';
import {records,analysisKeys,questions} from '../dist/content.js';
import {LEADS,measure} from '../dist/domain.js';
import {beatSchedule,generateEcg,sampleTraces} from '../dist/generator.js';
import {clinicalSignals} from '../dist/clinical.js';
import {signalGeometry,sourcePosition} from '../dist/signal.js';
import {filterRecords,navigationSection,neighbors,parseRoute} from '../dist/navigation.js';
const model=id=>records.find(r=>r.id===id);
const approx=(a,b,tolerance=1e-9)=>assert.ok(Math.abs(a-b)<=tolerance,`${a} != ${b}`);
function extrema(samples,fs,from,to){const part=Array.from(samples.slice(Math.round(from*fs),Math.round(to*fs)+1));return {max:Math.max(...part),min:Math.min(...part)};}
function peaks(samples,fs,threshold=.4){const out=[];for(let i=1;i<samples.length-1;i++)if(samples[i]>threshold&&samples[i]>=samples[i-1]&&samples[i]>samples[i+1])out.push(i/fs);return out;}

test('all cases expose 12 finite, calibrated channels without clipped extrema in any layout',()=>{
 assert.equal(records.length,112);
 for(const record of records){
  const {samples,fs,duration}=generateEcg(record);assert.deepEqual(Object.keys(samples).sort(),[...LEADS].sort());
  for(const lead of LEADS){assert.ok(samples[lead].length>=fs*duration);for(const value of samples[lead])assert.ok(Number.isFinite(value));}
  for(const window of [3,5,8]){
   const data=sampleTraces(record,0,window);
   for(const layout of ['3x4','6x2','12x1','single'])for(const lead of LEADS){
    const s=data[lead],g=signalGeometry(data,lead,layout);
    assert.ok(s.box[1]+g.baseline>=0);assert.ok(s.box[1]+s.box[3]+g.baseline<=g.height);
    const a=sourcePosition({x:g.signalStart+20,y:g.baseline,lead},s,g);
    const b=sourcePosition({x:g.signalStart+100,y:g.baseline-40,lead},s,g);
    const delta=measure(a,b,record.calibration);approx(delta.seconds,.8);approx(delta.millivolts,1);
   }
  }
 }
});

test('coronary profiles preserve J/ST levels, T polarity and distinct Q versus QS morphology',()=>{
 const signal=(id,lead='V3')=>generateEcg(model('ibs-'+id)).samples[lead];
 const at=(a,t)=>a[Math.round(t*500)];
 approx(at(signal('injury-anterior'),.66),.30);
 approx(at(signal('injury-inferior','II'),.66),.22);
 approx(at(signal('injury-inferior','I'),.66),-.10);
 approx(at(signal('injury-horizontal','V5'),.66),-.18);
 assert.ok(at(signal('injury-downsloping','V5'),.675)<at(signal('injury-downsloping','V5'),.59));
 assert.ok(at(signal('ischemia-anterior'),.81)<-.35);
 assert.ok(at(signal('ischemia-tall'),.81)>.60);
 const q=signal('necrosis-q'),qs=signal('necrosis-qs');
 assert.ok(at(q,.518)<-.40);assert.ok(at(q,.530)<0);assert.ok(at(q,.560)>.55);
 assert.ok(extrema(qs,500,.5,.6).max<=0);assert.ok(extrema(qs,500,.5,.6).min<-.90);
 assert.ok(at(signal('necrosis-acute'),.68)>.24);assert.ok(at(signal('necrosis-acute'),.82)<-.29);
 approx(at(signal('necrosis-scar'),.68),0);
 for(const r of records.filter(r=>r.generated&&r.topic==='ischemia'))assert.equal(analysisKeys[r.id].conclusion.value,'Ишемические изменения');
});
test('all synthetic limb samples obey electrical lead identities, not independently drawn shapes',()=>{
 for(const record of records.filter(r=>r.generated)){
  const s=generateEcg(record).samples;
  for(let n=0;n<s.I.length;n++){
   approx(s.I[n]+s.III[n],s.II[n]);approx(s.aVR[n]+s.aVL[n]+s.aVF[n],0);
   approx(s.aVR[n],-(s.I[n]+s.II[n])/2);approx(s.aVF[n],s.II[n]-s.I[n]/2);
  }
 }
});
test('normal RR, P support, PR, QRS and QT agree with the actual sampled signal',()=>{
 const {samples:s,fs}=generateEcg(model('ecg-01')),r=peaks(s.II,fs);
 assert.ok(r.length>=7);for(let i=1;i<r.length;i++)approx(r[i]-r[i-1],.96,.0021);
 const nonzero=(from,to)=>Array.from(s.II.slice(Math.round(from*fs),Math.round(to*fs)+1)).map((v,n)=>({v,t:from+n/fs})).filter(p=>Math.abs(p.v)>1e-8);
 const p=nonzero(.3,.45),qrs=nonzero(.45,.62),t=nonzero(.63,.95);
 approx(p[0].t,.34,.0021);approx(p.at(-1).t,.42,.0021);approx(qrs[0].t,.5,.0021);approx(qrs.at(-1).t,.58,.0021);approx(t.at(-1).t,.9,.0021);
 approx(qrs[0].t-p[0].t,.16,.0021);
 approx(extrema(s.V5,fs,.5,.58).max,1.3,.01);approx(extrema(s.V1,fs,.5,.58).min,-.65,.01);
 assert.ok(extrema(s.aVR,fs,.34,.42).min<-.1);assert.ok(extrema(s.II,fs,.34,.42).max>.1);
});
test('Mobitz II drops QRS but retains P; Mobitz I has progressive PR before the pause',()=>{
 const II=generateEcg(model('ecg-04')),I=generateEcg(model('ecg-05'));
 assert.equal(peaks(II.samples.II,II.fs).length,8);assert.equal(peaks(I.samples.II,I.fs).length,8);
 assert.ok(extrema(II.samples.II,II.fs,2.74,2.82).max>.1,'blocked atrial impulse was lost');
 assert.equal(extrema(II.samples.II,II.fs,2.95,3.1).max,0,'a ventricular beat was fabricated');
 const rp=peaks(I.samples.II,I.fs);
 approx(rp[1]-rp[0],.86,.0021);approx(rp[2]-rp[1],.86,.0021);approx(rp[3]-rp[2],1.48,.0021);
 assert.ok(extrema(I.samples.II,I.fs,2.74,2.82).max>.1);
});
test('AF has irregular RR and no isolated atrial pulses; flutter preserves a 4:1 rhythm',()=>{
 const af=generateEcg(model('ecg-06')),flutter=generateEcg(model('ecg-07'));
 const r=peaks(af.samples.II,af.fs),rr=r.slice(1).map((t,i)=>t-r[i]);assert.ok(Math.max(...rr)-Math.min(...rr)>.5);
 assert.equal(af.schedule.atrial.length,0);
 const f=peaks(flutter.samples.II,flutter.fs,.4);for(let i=1;i<f.length;i++)approx(f[i]-f[i-1],.8,.0021);
 for(const t of [.96,.99,1.01])approx(flutter.samples.II[Math.round(t*500)],flutter.samples.II[Math.round((t+.2)*500)],1e-8);
});
test('bundle blocks have the defining wide shapes and discordant repolarization',()=>{
 const rb=generateEcg(model('ecg-10')),lb=generateEcg(model('ecg-11'));
 const r=extrema(rb.samples.V1,500,.5,.64);assert.ok(r.max>1.1&&r.min<-.3);
 assert.ok(extrema(rb.samples.V1,500,.73,.96).min<-.24);
 const v5=lb.samples.V5;
 assert.ok(v5[ Math.round(.555*500)]>v5[Math.round(.575*500)]);assert.ok(v5[Math.round(.6*500)]>v5[Math.round(.575*500)]);
 assert.ok(extrema(v5,500,.5,.65).min>=0,'LBBB lateral Q was fabricated');
 assert.ok(extrema(lb.samples.V1,500,.5,.65).min<-1);assert.ok(extrema(v5,500,.73,.96).min<-.27);
});
test('complete AV block has independent atrial and ventricular frequencies',()=>{
 const {schedule,samples,fs}=generateEcg(model('ecg-13'));
 for(let i=1;i<schedule.atrial.length;i++)approx(schedule.atrial[i]-schedule.atrial[i-1],.8);
 const r=peaks(samples.II,fs);assert.equal(r.length,5);for(let i=1;i<r.length;i++)approx(r[i]-r[i-1],1.5,.0021);
 const offsets=schedule.events.map(e=>e.qrs-schedule.atrial.filter(t=>t<e.qrs).at(-1));assert.ok(new Set(offsets.map(t=>Math.round(t*1000))).size>=4);
});
test('patient mV equals every original ADC/gain conversion; no clipping, interpolation or smoothing',()=>{
 for(const record of records.filter(r=>r.digital)){
  const raw=clinicalSignals[record.id],data=generateEcg(record);assert.equal(data.duration,10);assert.equal(data.fs,500);
  for(const lead of LEADS){const channel=raw.channels[lead];assert.equal(data.samples[lead].length,5000);for(let n=0;n<5000;n++)approx(data.samples[lead][n],(channel.adc[n]-channel.baseline)/channel.gain,0);}
  assert.equal(analysisKeys[record.id],undefined);
 }
});
test('model parameters change PR and QRS in physical units; invalid RR cannot hang the generator',()=>{
 const base=model('ecg-01'),changed=generateEcg({...base,pr:.26,qrs:.1}),normal=generateEcg(base);
 // The atrial start is tied to the explicitly selected PR in the first beat;
 // subsequent events preserve RR and exactly defined PR, not a rescaled bitmap.
 approx(changed.schedule.events[0].qrs-changed.schedule.atrial[0],.26);
 assert.notDeepEqual(Array.from(changed.samples.II),Array.from(normal.samples.II));
 for(const rr of [0,-1,NaN,Infinity])assert.throws(()=>generateEcg({...base,rr}),RangeError);
});
test('navigation maps each route to one section and filters/adjacent records remain usable',()=>{
 for(const [hash,section]of [['#/','library'],['#/ecg?id=ecg-01','library'],['#/library','library'],['#/topics/normal?tab=examples','topics'],['#/practice/test','practice'],['#/simulator','simulator']])assert.equal(navigationSection(parseRoute(hash).path),section);
 assert.equal(filterRecords(records,{group:'clinical'}).length,32);assert.equal(filterRecords(records,{topic:'conduction',search:'ножки'}).length,8);
 const n=neighbors(records,records[0].id);assert.equal(n.previous.id,records.at(-1).id);assert.equal(n.next.id,records[1].id);
 for(const question of questions)assert.ok(records.some(r=>r.id===question.recordId));
});

test('trace windows reject invalid ranges and preserve actual samples at recording boundaries',()=>{
 for(const record of [model('ecg-01'),records.find(r=>r.digital)]){
  for(const [start,duration] of [[-1,3],[NaN,3],[Infinity,3],[0,-1],[0,0],[0,.0001],[0,NaN],[0,Infinity],[record.duration,3],[record.duration+1,3]]){
   assert.throws(()=>sampleTraces(record,start,duration),RangeError,`${record.id}: ${start}, ${duration}`);
  }
  const {samples,fs}=generateEcg(record),start=record.duration-1;
  const traces=sampleTraces(record,start,3),first=Math.round(start*fs),last=samples.II.length-1;
  for(const lead of LEADS){
   const trace=traces[lead];assert.ok(trace.box.every(Number.isFinite));assert.ok(trace.box[2]>0);
   assert.doesNotMatch(trace.line,/NaN|Infinity/);
   approx(trace.box[0],first/fs*100);approx(trace.box[2],(last-first)/fs*100);
   const points=trace.line.match(/[ML][^ML]+/g);
   assert.equal(points.length,last-first+1);
   const [firstX,firstY]=points[0].slice(1).split(',').map(Number);
   const [lastX,lastY]=points.at(-1).slice(1).split(',').map(Number);
   approx(firstX,0);approx(firstY+trace.box[1],-samples[lead][first]*40,.00051);
   approx(lastX,trace.box[2],.0051);approx(lastY+trace.box[1],-samples[lead][last]*40,.00051);
  }
 }
});

test('direct beat scheduling rejects invalid model intervals before entering event loops',()=>{
 for(const scenario of ['normal','av3'])for(const rr of [0,-1,NaN,Infinity]){
  assert.throws(()=>beatSchedule({...model('ecg-01'),scenario,rr}),RangeError);
 }
});
