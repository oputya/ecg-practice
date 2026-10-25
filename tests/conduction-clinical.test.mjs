import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {clinicalRecords} from '../dist/clinical.js';
import {generateEcg} from '../dist/generator.js';
import {getConductionReference,conductionFrame} from '../dist/conduction-reference.js';
import {mountConductionView} from '../dist/conduction-view.js';
import {setup,Element,frames} from './dom-harness.mjs';
const record=id=>clinicalRecords.find(r=>r.id===id);

test('biatrial replacement preserves raw ADC, long own P supports and the unresolved terminal P without inventing AV block',async()=>{
 assert.equal(record('ptb-04995'),undefined);assert.equal(clinicalRecords.length,32);
 const r=record('ptb-00943'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 assert.deepEqual(r.quizFamilies,['lae','rae']);assert.equal(r.section,'combined');assert.ok(r.codes.includes('ASMI'));
 const raw=await readFile(new URL('../../source-review/ptb-xl/00943_hr.dat',import.meta.url)),header=(await readFile(new URL('../../source-review/ptb-xl/00943_hr.hea',import.meta.url),'utf8')).trim().split(/\r?\n/);
 assert.equal(createHash('sha256').update(raw).digest('hex'),r.sha256);
 for(const [j,line]of header.slice(1,13).entries()){
  const f=line.trim().split(/\s+/),m=f[2].match(/^([\d.]+)\((-?\d+)\)\/mV$/),lead=({AVR:'aVR',AVL:'aVL',AVF:'aVF'})[f.at(-1)]??f.at(-1),a=signal.samples[lead];
  for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-(raw.readInt16LE((i*12+j)*2)-Number(m[2]))/Number(m[1]))<1e-6);
 }
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}assert.equal(ref.signalSha256,hash.digest('hex'));
 assert.equal(ref.scenario,'normal');assert.equal(ref.atria.length,20);assert.equal(ref.ventricles.length,20);assert.equal(ref.atria.filter(p=>p.relation==='conducted').length,19);
 assert.equal(ref.atria.some(p=>p.qrs===.038),false);assert.equal(ref.ventricles[0].start,.038);assert.equal(ref.ventricles.at(-1).start,9.422);
 for(const p of ref.atria){assert.ok(p.duration>=.128&&p.duration<=.146);assert.equal(conductionFrame(ref,p.start+p.duration/2).stage,'atria');if(p.qrs!==null)assert.ok(p.start+p.duration<p.qrs);}
 const last=ref.atria.at(-1);assert.equal(last.start,9.752);assert.equal(last.qrs,null);assert.equal(last.relation,'unresolved');
 assert.equal(conductionFrame(ref,9.885).blocked,false);assert.equal(conductionFrame(ref,9.885).parts.av,undefined);assert.equal(conductionFrame(ref,9.96).stage,'observed-uncertain');
 for(let t=.02;t<9.89;t+=.01)assert.equal(conductionFrame(ref,t).blocked,false);
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(9.8);const dispose=mountConductionView(host,r,viewer);
 assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('P'));assert.equal(frames.size,0);dispose();viewer.destroy();
});

test('RVH replacement retains original ADC and explicitly coexisting incomplete right block in all19 own cycles',async()=>{
 assert.equal(record('ptb-02417'),undefined);assert.equal(clinicalRecords.length,32);
 const r=record('ptb-00222'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 assert.equal(r.quizFamily,'rvh');assert.deepEqual(r.quizFamilies,['rvh','rbbb','rae']);assert.equal(r.branch,'rSR');assert.ok(r.codes.includes('IRBBB'));assert.ok(r.label.includes('неполная'));
 const raw=await readFile(new URL('../../source-review/ptb-xl/00222_hr.dat',import.meta.url)),header=(await readFile(new URL('../../source-review/ptb-xl/00222_hr.hea',import.meta.url),'utf8')).trim().split(/\r?\n/);
 assert.equal(createHash('sha256').update(raw).digest('hex'),r.sha256);
 for(const [j,line]of header.slice(1,13).entries()){
  const f=line.trim().split(/\s+/),m=f[2].match(/^([\d.]+)\((-?\d+)\)\/mV$/),lead=({AVR:'aVR',AVL:'aVL',AVF:'aVF'})[f.at(-1)]??f.at(-1),a=signal.samples[lead];
  for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-(raw.readInt16LE((i*12+j)*2)-Number(m[2]))/Number(m[1]))<1e-6);
 }
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}assert.equal(ref.signalSha256,hash.digest('hex'));
 assert.equal(ref.scenario,'irbbb');assert.equal(ref.atria.length,19);assert.equal(ref.ventricles.length,19);
 for(const p of ref.atria){assert.equal(p.relation,'conducted');assert.ok(p.start+p.duration<p.qrs);assert.equal(conductionFrame(ref,p.start+p.duration*.5).stage,'atria');}
 for(const b of ref.ventricles){
  assert.ok(b.duration>=.10&&b.duration<.12);const f=conductionFrame(ref,b.start+b.duration*.5);assert.ok(f.parts.right>0);assert.ok(f.parts.left>0);assert.equal(f.blocked,false);assert.equal(f.parts.transseptal,undefined);
  const late=conductionFrame(ref,b.start+b.duration*.9);assert.equal(late.stage,'irbbb-delay');assert.ok(late.parts['purkinje-right']>0);assert.equal(late.parts['ventricular-focus'],undefined);
 }
 assert.equal(ref.ventricles.at(-1).start,9.672);assert.equal(conductionFrame(ref,9.95).stage,'observed-uncertain');assert.deepEqual(conductionFrame(ref,.01).parts,{});
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(.54);const dispose=mountConductionView(host,r,viewer);
 assert.equal(host.querySelector('.conduction-view').classList.contains('has-right-block'),false);assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('проведение по ней продолжается'));assert.equal(frames.size,0);dispose();viewer.destroy();
});

test('remaining coronary examples retain the initial ventricular event and do not fit a P clock into the clipped edge',()=>{
 for(const [id,pCount,qrsCount]of [['ptb-00492',12,13],['ptb-00941',13,14],['ptb-00912',11,11]]){
  const r=record(id),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
  for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}
  assert.equal(ref.signalSha256,hash.digest('hex'));assert.equal(ref.recordSha256,r.sha256);
  assert.equal(ref.atria.length,pCount);assert.equal(ref.ventricles.length,qrsCount);assert.equal(ref.scenario,'normal');
  for(const p of ref.atria){assert.equal(p.kind,'sinus');assert.equal(p.relation,'conducted');assert.ok(p.start+p.duration<p.qrs);assert.equal(conductionFrame(ref,p.start+p.duration*.5).stage,'atria');}
  for(const b of ref.ventricles){const f=conductionFrame(ref,b.start+b.duration*.5);assert.equal(f.blocked,false);assert.ok(f.parts.right>0);assert.ok(f.parts.left>0);for(const part of ['escape','ventricular-focus','atrial-focus','retrograde','transseptal'])assert.equal(f.parts[part],undefined);}
  const tail=conductionFrame(ref,9.96);assert.equal(tail.stage,'observed-uncertain');assert.deepEqual(tail.parts,{});
 }
 for(const id of ['ptb-00492','ptb-00941']){const ref=getConductionReference(record(id));assert.ok(!ref.atria.some(p=>p.qrs===ref.ventricles[0].start));assert.ok(ref.atria[0].start>.5);assert.deepEqual(conductionFrame(ref,.02).parts,{});}
 const r=record('ptb-00941'),ref=getConductionReference(r);assert.equal(ref.ventricles[0].start,.058);
 assert.equal(conductionFrame(ref,.09).parts.sa,undefined);assert.ok(conductionFrame(ref,.09).parts.his>0);
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(.09);const dispose=mountConductionView(host,r,viewer);
 assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('QRS'));assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('пропущенный прежним поиском'));assert.equal(frames.size,0);dispose();viewer.destroy();
 const corrected=getConductionReference(record('ptb-00912'));assert.equal(conductionFrame(corrected,4.836).parts.his,undefined);assert.ok(conductionFrame(corrected,4.88).parts.his>0);
});

test('sinus ST-T and inferior Q examples preserve their own irregular timing and complete terminal QRS without inventing a block',()=>{
 for(const [id,count]of [['ptb-00534',8],['ptb-00627',12],['ptb-00765',8]]){
  const r=record(id),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
  for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}
  assert.equal(ref.signalSha256,hash.digest('hex'));assert.equal(ref.recordSha256,r.sha256);
  assert.equal(ref.atria.length,count);assert.equal(ref.ventricles.length,count);assert.equal(ref.scenario,'normal');
  for(const p of ref.atria){
   assert.equal(p.relation,'conducted');assert.ok(p.start+p.duration<p.qrs);
   assert.equal(conductionFrame(ref,p.start+p.duration*.5).stage,'atria');
   const av=conductionFrame(ref,(p.start+p.duration+p.qrs)/2);assert.equal(av.stage,'av');assert.equal(av.blocked,false);
   const b=ref.ventricles.find(b=>b.start===p.qrs),qrs=conductionFrame(ref,b.start+b.duration*.5);
   assert.ok(qrs.parts.right>0);assert.ok(qrs.parts.left>0);assert.equal(qrs.blocked,false);
   for(const key of ['atrial-focus','ventricular-focus','retrograde','transseptal','escape'])assert.equal(qrs.parts[key],undefined);
  }
  const tail=conductionFrame(ref,9.95);assert.equal(tail.stage,'observed-uncertain');assert.deepEqual(tail.parts,{});
 }
 const irregular=getConductionReference(record('ptb-00534')),rr=irregular.ventricles.slice(1).map((b,i)=>b.start-irregular.ventricles[i].start);
 assert.ok(Math.max(...rr)-Math.min(...rr)>.3);assert.ok(irregular.atria.some(p=>p.duration>.13));
 const inferior=getConductionReference(record('ptb-00627')),last=inferior.ventricles.at(-1);assert.equal(last.start,9.774);
 assert.ok(last.start+last.duration<9.88);assert.ok(conductionFrame(inferior,9.81).parts.his>0);
 const slow=getConductionReference(record('ptb-00765'));assert.ok(slow.ventricles.slice(1).every((b,i)=>b.start-slow.ventricles[i].start>1.1));
 const r=record('ptb-00534'),viewer=setup(r),host=new Element();document.append(host);const dispose=mountConductionView(host,r,viewer);
 viewer.seekPlayback(1.57);assert.equal(host.querySelector('[data-conduction-stage]').textContent,'Возбуждение предсердий · P');
 assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('неравные интервалы'));assert.equal(frames.size,0);dispose();viewer.destroy();
});

test('patient atrial ectopy keeps early narrow QRS without manufacturing the P-prime hidden in T',()=>{
 const r=record('ptb-00763'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}assert.equal(ref.signalSha256,hash.digest('hex'));
 assert.equal(ref.atria.length,9);assert.equal(ref.ventricles.length,11);const early=ref.ventricles.filter(b=>b.kind==='supraventricular-ectopic');assert.deepEqual(early.map(b=>b.start),[3.036,8.092]);
 for(const [i,b]of early.entries()){
  assert.ok(!ref.atria.some(p=>p.qrs===b.start));const before=conductionFrame(ref,i?8:2.92);assert.equal(before.stage,'clinical-atrial-overlap');assert.deepEqual(before.parts,{});assert.equal(before.blocked,false);
  const f=conductionFrame(ref,b.start+b.duration*.5);assert.equal(f.stage,'clinical-pac-qrs');assert.ok(f.parts.right>0);assert.ok(f.parts.left>0);for(const name of ['sa','atria','av','atrial-focus','retrograde'])assert.equal(f.parts[name],undefined);assert.equal(f.blocked,false);
 }
 for(let t=0;t<9.8;t+=.01)assert.equal(conductionFrame(ref,t).blocked,false);
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(2.92);const dispose=mountConductionView(host,r,viewer);assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('P′ перекрыт T'));assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('не отделена'));viewer.seekPlayback(3.065);assert.ok(host.querySelector('[data-conduction-stage-text]').textContent.includes('исходном заключении'));dispose();viewer.destroy();
});

test('patient ventricular ectopy uses its own two wide QRS and never invents a mapped focus or sinus start for them',()=>{
 const r=record('ptb-02434'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}assert.equal(ref.signalSha256,hash.digest('hex'));
 assert.equal(ref.atria.length,9);assert.equal(ref.ventricles.length,11);const wide=ref.ventricles.filter(b=>b.kind==='ventricular');assert.deepEqual(wide.map(b=>b.start),[5.668,8.452]);assert.ok(wide.every(b=>b.duration>=.12));
 for(const b of wide)for(const phase of [.2,.5,.9]){const f=conductionFrame(ref,b.start+b.duration*phase);assert.equal(f.stage,'clinical-ventricular-ectopic');assert.ok(f.parts['ventricular-field']>0);for(const name of ['sa','atria','av','his','right','left','ventricular-focus','myocardium-right','myocardium-left','retrograde'])assert.equal(f.parts[name],undefined);assert.equal(f.blocked,false);}
 for(const t of [6.1,8.9]){const f=conductionFrame(ref,t);assert.equal(f.stage,'clinical-atrial-overlap');assert.deepEqual(f.parts,{});assert.equal(f.blocked,false);}
 const narrow=ref.ventricles.find(b=>b.start===7.056),normal=conductionFrame(ref,narrow.start+narrow.duration*.5);assert.ok(normal.parts.right>0);assert.ok(normal.parts.left>0);assert.ok(ref.atria.some(p=>p.qrs===7.056));
 assert.equal(ref.ventricles.at(-1).start,9.784);assert.equal(conductionFrame(ref,9.95).stage,'observed-uncertain');
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(5.72);const dispose=mountConductionView(host,r,viewer);assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('Желудочковая экстрасистола'));assert.ok(host.querySelector('[data-conduction-stage-text]').textContent.includes('точка'));assert.equal(frames.size,0);dispose();viewer.destroy();
});

test('incomplete RBBB preserves right-branch conduction and delays its terminal network without a full-block crossover',()=>{
 const r=record('ptb-00052'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}assert.equal(ref.signalSha256,hash.digest('hex'));
 assert.equal(ref.scenario,'irbbb');assert.equal(ref.atria.length,13);assert.equal(ref.ventricles.length,13);
 for(const b of ref.ventricles){
  const before=conductionFrame(ref,b.start+b.duration*.25);assert.ok(before.parts.left>0);assert.equal(before.parts.right,undefined);
  const middle=conductionFrame(ref,b.start+b.duration*.5);assert.ok(middle.parts.right>0);assert.ok(middle.parts.right<middle.parts.left);
  const left=conductionFrame(ref,b.start+b.duration*.7);assert.ok(left.parts['purkinje-left']>0);assert.equal(left.parts['purkinje-right'],undefined);
  const late=conductionFrame(ref,b.start+b.duration*.95);assert.equal(late.stage,'irbbb-delay');assert.ok(late.parts.right>0);assert.ok(late.parts['purkinje-right']>0);assert.equal(late.parts.transseptal,undefined);assert.equal(late.blocked,false);
 }
 assert.equal(conductionFrame(ref,9.9).stage,'observed-uncertain');
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(.275);const dispose=mountConductionView(host,r,viewer);assert.ok(!host.querySelector('.conduction-view').classList.contains('has-right-block'));assert.ok(host.querySelector('[data-conduction-stage-text]').textContent.includes('сохранено'));dispose();viewer.destroy();
});

test('hypertrophy traces keep their own P durations and QRS without inventing AV or bundle block',()=>{
 for(const [id,pCount,qrsCount]of [['ptb-00138',15,15],['ptb-06685',13,13]]){
  const r=record(id),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
  for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}assert.equal(ref.signalSha256,hash.digest('hex'));
  assert.equal(ref.scenario,'normal');assert.equal(ref.atria.length,pCount);assert.equal(ref.ventricles.length,qrsCount);
  for(const b of ref.ventricles){const f=conductionFrame(ref,b.start+b.duration*.5);assert.ok(f.parts.right>0);assert.ok(f.parts.left>0);assert.equal(f.blocked,false);assert.equal(f.parts.transseptal,undefined);}
  for(let t=0;t<10;t+=.01)assert.equal(conductionFrame(ref,t).blocked,false);
 }
 const lv=getConductionReference(record('ptb-00138'));assert.equal(lv.ventricles[0].start,.062);assert.equal(lv.atria[0].qrs,.712);assert.equal(conductionFrame(lv,.08).parts.sa,undefined);
 assert.equal(lv.atria.at(-1).relation,'unresolved');assert.equal(conductionFrame(lv,9.72).parts.av,undefined);assert.equal(conductionFrame(lv,9.78).stage,'observed-uncertain');
 const la=getConductionReference(record('ptb-06685'));assert.ok(la.atria.every(p=>p.duration>=.13&&p.duration<=.15));assert.equal(conductionFrame(la,.265).stage,'atria');assert.equal(conductionFrame(la,.295).stage,'av');
 const viewer=setup(record('ptb-06685')),host=new Element();document.append(host);viewer.seekPlayback(.265);const dispose=mountConductionView(host,record('ptb-06685'),viewer);assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('предсердий'));dispose();viewer.destroy();
});

test('preexcitation includes the slow delta onset and merges two illustrative routes without localizing the accessory pathway',()=>{
 const r=record('ptb-02145'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}assert.equal(ref.signalSha256,hash.digest('hex'));
 assert.equal(ref.scenario,'preexcitation');assert.equal(ref.atria.length,12);assert.equal(ref.ventricles.length,12);assert.equal(ref.ventricles[0].start,.574);assert.ok(ref.ventricles[0].duration>.1);
 for(const [i,b]of ref.ventricles.entries()){
  const p=ref.atria[i];assert.equal(p.qrs,b.start);assert.ok(b.start-p.start<.12);
  const waiting=conductionFrame(ref,(p.start+p.duration+b.start)/2);assert.equal(waiting.stage,'preexcitation-paths');assert.ok(waiting.parts.accessory>0);assert.equal(waiting.parts.av,1);assert.equal(waiting.parts.his,undefined);
  const early=conductionFrame(ref,b.start+b.duration*.2);assert.equal(early.stage,'preexcitation-delta');assert.equal(early.parts.accessory,1);assert.ok(early.parts['ventricular-field']>0);assert.equal(early.parts.av,1);
  for(const part of ['his','right','left','retrograde','ventricular-focus'])assert.equal(early.parts[part],undefined);
  const later=conductionFrame(ref,b.start+b.duration*.7);assert.equal(later.stage,'preexcitation-fusion');assert.ok(later.parts.right>0);assert.ok(later.parts.left>0);assert.equal(later.parts.accessory,1);assert.equal(later.parts.retrograde,undefined);assert.equal(later.blocked,false);
  const rest=conductionFrame(ref,b.start+b.duration+.005);assert.equal(rest.parts.accessory,undefined);
 }
 assert.equal(conductionFrame(ref,9.85).stage,'observed-uncertain');assert.equal(conductionFrame(ref,9.85).parts.sa,undefined);
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(.59);const dispose=mountConductionView(host,r,viewer);
 assert.ok(host.querySelector('.conduction-bypass').textContent.includes('без локализации'));assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('Δ-волна'));
 assert.ok(host.querySelector('[data-conduction-stage-text]').textContent.includes('без указания'));assert.equal(frames.size,0);
 viewer.seekPlayback(.65);assert.ok(host.querySelector('[data-conduction-stage-text]').textContent.includes('не измерены'));dispose();viewer.destroy();
});

test('clean LPFB replacement retains actual P/QRS, preserves the anterior fascicle and reverses regional spread',()=>{
 assert.equal(record('ptb-00032'),undefined);assert.equal(clinicalRecords.length,32);
 const r=record('ptb-07419'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 assert.equal(r.quizFamily,'lpfb');assert.equal(r.primaryCode,'LPFB');assert.ok(r.explanation.includes('правую ось'));
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}assert.equal(ref.signalSha256,hash.digest('hex'));
 assert.equal(ref.atria.length,13);assert.equal(ref.ventricles.length,13);assert.equal(ref.atria.at(-1).start,9.386);
 for(const b of ref.ventricles){
  const branch=conductionFrame(ref,b.start+b.duration*.5);assert.ok(branch.parts.right>0);assert.ok(branch.parts['left-anterior']>0);assert.equal(branch.parts['left-posterior'],undefined);assert.equal(branch.parts.left,undefined);
  const early=conductionFrame(ref,b.start+b.duration*.7);assert.ok(early.parts['left-anterolateral']>0);assert.equal(early.parts['left-inferoposterior'],undefined);assert.equal(early.parts['left-interconnections'],undefined);
  const middle=conductionFrame(ref,b.start+b.duration*.82);assert.ok(middle.parts['left-interconnections']>0);assert.equal(middle.parts['left-inferoposterior'],undefined);
  const late=conductionFrame(ref,b.start+b.duration*.97);assert.ok(late.parts['left-inferoposterior']>0);assert.equal(late.parts.transseptal,undefined);assert.equal(late.blocked,false);
 }
 assert.equal(conductionFrame(ref,9.96).stage,'observed-uncertain');
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(.58);const dispose=mountConductionView(host,r,viewer);
 assert.ok(host.querySelector('.conduction-view').classList.contains('has-posterior-block'));
 const path=host.querySelectorAll('[data-conduction-travel]').find(p=>p.dataset.conductionTravel==='left-interconnections');assert.ok(path.getAttribute('d').startsWith('M720 620'));
 assert.ok(host.querySelector('[data-conduction-stage-text]').textContent.includes('Правая ось'));dispose();viewer.destroy();
});

test('LAFB keeps the functioning posterior fascicle and delayed anterior territory within each actual narrow QRS',()=>{
 const r=record('ptb-00041'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}
 assert.equal(ref.signalSha256,hash.digest('hex'));assert.equal(ref.atria.length,12);assert.equal(ref.ventricles.length,12);assert.equal(ref.scenario,'lafb');
 for(const b of ref.ventricles){
  const branch=conductionFrame(ref,b.start+b.duration*.5);assert.ok(branch.parts.right>0);assert.ok(branch.parts['left-posterior']>0);assert.equal(branch.parts.left,undefined);assert.equal(branch.parts['left-anterior'],undefined);
  const early=conductionFrame(ref,b.start+b.duration*.7);assert.ok(early.parts['left-inferoposterior']>0);assert.equal(early.parts['left-interconnections'],undefined);assert.equal(early.parts['left-anterolateral'],undefined);
  const spreading=conductionFrame(ref,b.start+b.duration*.82);assert.ok(spreading.parts['left-interconnections']>0);assert.equal(spreading.parts['left-anterolateral'],undefined);
  const late=conductionFrame(ref,b.start+b.duration*.97);assert.ok(late.parts['left-anterolateral']>0);assert.equal(late.parts.transseptal,undefined);assert.equal(late.blocked,false);
 }
 assert.equal(conductionFrame(ref,9.96).stage,'observed-uncertain');assert.equal(conductionFrame(ref,.2).parts.sa,undefined);
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(ref.ventricles[0].start+.08);const dispose=mountConductionView(host,r,viewer);
 assert.ok(host.querySelector('.conduction-view').classList.contains('has-anterior-block'));assert.ok(host.querySelector('[data-conduction-stage-text]').textContent.includes('межветвевые'));
 const names=host.querySelectorAll('[data-conduction-travel]').map(p=>p.dataset.conductionTravel);assert.ok(names.includes('left-posterior'));assert.ok(names.includes('left-anterior'));assert.ok(!names.includes('left'));assert.ok(!names.includes('purkinje-left'));
 dispose();viewer.destroy();
});

test('reviewed Mobitz I replacement preserves progressive conduction and two observed nonconducted P without fabricated QRS',()=>{
 assert.equal(record('ptb-01222'),undefined);const r=record('ptb-14009'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 assert.equal(clinicalRecords.length,32);assert.equal(r.quizFamily,'mobitz1');assert.equal(r.primaryCode,'2AVB');
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}assert.equal(ref.signalSha256,hash.digest('hex'));
 assert.equal(ref.ventricles.length,13);assert.equal(ref.atria.length,15);const blocked=ref.atria.filter(p=>p.relation==='blocked');assert.equal(blocked.length,2);
 for(const [p,at]of [[blocked[0],4.6],[blocked[1],8.9]]){assert.equal(p.qrs,null);const f=conductionFrame(ref,at);assert.equal(f.stage,'blocked');assert.equal(f.blocked,true);assert.equal(f.parts.his,undefined);assert.equal(f.parts.right,undefined);assert.equal(f.parts.left,undefined);assert.ok(!ref.ventricles.some(b=>b.start>=p.start&&b.start<p.blockedUntil));}
 const conducted=ref.atria.filter(p=>p.qrs!==null),pr=p=>p.qrs-p.start;
 assert.ok(pr(conducted[5])-pr(conducted[0])>.08);assert.ok(pr(conducted[11])-pr(conducted[6])>.1);assert.ok(pr(conducted[6])<pr(conducted[5])-.08);
 assert.equal(conductionFrame(ref,4.85).stage,'atria');assert.equal(conductionFrame(ref,4.85).blocked,false);assert.equal(conductionFrame(ref,5).stage,'av');
 assert.equal(conductionFrame(ref,9.85).stage,'observed-uncertain');assert.equal(getConductionReference({...r,sha256:'wrong'}),null);
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(4.6);const dispose=mountConductionView(host,r,viewer);assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('не проведён'));dispose();viewer.destroy();
});

test('patient flutter interpolates only between visible F crests and keeps ventricular responses independent',()=>{
 const r=record('ptb-00023'),ref=getConductionReference(r),a=ref.atrialActivity,signal=generateEcg(r),hash=createHash('sha256');
 for(const [lead,values]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
 assert.equal(ref.signalSha256,hash.digest('hex'));assert.equal(ref.status,'trace-reviewed');assert.equal(ref.scenario,'flutter');assert.deepEqual(ref.atria,[]);assert.equal(ref.ventricles.length,21);
 assert.equal(a.crests.length,42);assert.equal(a.markerSemantics,'positive F crest in V1, not atrial onset');assert.equal(ref.timingUncertaintySeconds,.02);
 const intervals=a.crests.slice(1).map((t,i)=>t-a.crests[i]);assert.ok(Math.max(...intervals)-Math.min(...intervals)>.01);
 for(let i=1;i<a.crests.length;i++){const f=conductionFrame(ref,(a.crests[i-1]+a.crests[i])/2);assert.ok(Math.abs(f.parts['flutter-loop']-.5)<1e-12);assert.equal(f.parts.sa,undefined);assert.equal(f.parts.av,undefined);assert.equal(f.blocked,false);}
 for(const t of [.08,9.78]){const f=conductionFrame(ref,t);assert.equal(f.parts['flutter-loop'],undefined);assert.ok(f.parts['atrial-field']>0);}
 assert.equal(conductionFrame(ref,.02).stage,'observed-uncertain');assert.equal(conductionFrame(ref,9.95).stage,'observed-uncertain');
 for(const b of ref.ventricles){const f=conductionFrame(ref,b.start+b.duration*.4);assert.ok(f.parts.right>0);assert.ok(f.parts.left>0);assert.equal(f.parts.sa,undefined);assert.equal(f.parts.av,undefined);}
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(.7);const dispose=mountConductionView(host,r,viewer);
 assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('Волны F и QRS'));assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('ориентиры F'));assert.equal(frames.size,0);
 dispose();viewer.destroy();
});

test('patient AF preserves its irregular QRS response with continuous schematic atria and no fictitious P or AV delay',()=>{
 const r=record('ptb-08215'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}
 assert.equal(ref.signalSha256,hash.digest('hex'));assert.equal(ref.kind,'patient-interpreted');assert.equal(ref.status,'trace-reviewed');assert.equal(ref.scenario,'af');
 assert.deepEqual(ref.atria,[]);assert.equal(ref.ventricles.length,13);assert.deepEqual(ref.remaining,[]);
 const rr=ref.ventricles.slice(1).map((b,i)=>b.start-ref.ventricles[i].start);assert.ok(Math.max(...rr)-Math.min(...rr)>.2);
 assert.equal(conductionFrame(ref,1.5).stage,'atrial-fibrillation');
 for(const beat of ref.ventricles){const f=conductionFrame(ref,beat.start+beat.duration*.4);assert.ok(f.parts['atrial-field']>0);assert.ok(f.parts.right>0);assert.ok(f.parts.left>0);assert.equal(f.parts.sa,undefined);assert.equal(f.parts.av,undefined);assert.equal(f.blocked,false);}
 for(let t=0;t<9.84;t+=.025){const f=conductionFrame(ref,t);assert.equal(f.parts.sa,undefined);assert.equal(f.parts.atria,undefined);assert.equal(f.parts.av,undefined);}
 assert.equal(conductionFrame(ref,9.96).stage,'observed-uncertain');
 const viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(1.5);const dispose=mountConductionView(host,r,viewer);
 const scope=host.querySelector('[data-conduction-coverage]').textContent;assert.ok(scope.includes('ФП и QRS'));assert.ok(!scope.includes('Размечены P и QRS'));
 assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('Фибрилляция'));assert.equal(frames.size,0);
 dispose();viewer.destroy();
});

test('unlocalized patient SVT uses the original narrow QRS without fabricated atrial source or retrograde P',()=>{
 for(const [id,count]of [['ptb-07889',27]]){
  const r=record(id),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
  for(const [lead,values]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
  assert.equal(ref.signalSha256,hash.digest('hex'));assert.equal(ref.status,'trace-reviewed');assert.equal(ref.atria.length,0);assert.equal(ref.remaining.length,0);assert.equal(ref.ventricles.length,count);
  for(const beat of ref.ventricles){assert.ok(beat.duration>0&&beat.duration<.2);assert.equal(beat.uncertaintySeconds,.016);}
  assert.equal(getConductionReference({...r,sha256:'changed'}),null);
 }
 assert.equal(getConductionReference({digital:true,id:'unreviewed'}),null);
 const svt=getConductionReference(record('ptb-07889'));assert.equal(svt.ventricles[0].start,.046);assert.equal(svt.ventricles[0].duration,.08);
 for(let t=0;t<9.9;t+=.01){const f=conductionFrame(svt,t);for(const part of ['sa','av','atria','retrograde','ectopic-atria','atrial-focus','escape','ventricular-focus'])assert.equal(f.parts[part],undefined);assert.equal(f.blocked,false);}
 for(const b of svt.ventricles){const f=conductionFrame(svt,b.start+b.duration*.4);assert.ok(f.parts.his>0);assert.ok(f.parts.right>0);assert.ok(f.parts.left>0);}
 assert.equal(conductionFrame(svt,.3).stage,'clinical-svt-unlocalized');
});

test('a deliberately partial observation keeps the chamber-only fallback without fabricated pathways',()=>{
 for(const id of ['ptb-07889']){
  const ref={...getConductionReference(record(id)),kind:'patient-observation',status:'trace-partial-reviewed'};
  for(const beat of ref.ventricles){
   const frame=conductionFrame(ref,beat.start+beat.duration/2);assert.equal(frame.stage,'observed-qrs');assert.ok(frame.parts['ventricular-field']>0);
   for(const part of ['sa','av','his','right','left','escape','ventricular-focus'])assert.equal(frame.parts[part],undefined);
  }
  assert.equal(conductionFrame(ref,9.96).stage,'observed-uncertain');assert.equal(conductionFrame(ref,9.96).parts['ventricular-field'],undefined);
 }


 const svt=conductionFrame({...getConductionReference(record('ptb-07889')),kind:'patient-observation'},.3);assert.equal(svt.stage,'observed-rest');assert.deepEqual(svt.parts,{});
});

test('unlocalized SVT panel exposes uncertainty in P and follows the actual patient playback clock',()=>{
 const r=record('ptb-07889'),ref=getConductionReference(r),viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(ref.ventricles[0].start+.02);
 const dispose=mountConductionView(host,r,viewer);
 assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('предсердный источник не уточнён'));
 assert.ok(!host.querySelector('[data-conduction-coverage]').textContent.includes('Размечены P и QRS'));assert.equal(frames.size,0);
 const path=host.querySelectorAll('[data-conduction-travel]').find(e=>e.dataset.conductionTravel==='right');assert.equal(+path.getAttribute('opacity'),1);
 const slider=host.querySelector('.conduction-timeline input');slider.value=9.96;slider.fire('input');
 assert.equal(viewer.playbackState().time,9.96);assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('неопределённый'));assert.equal(+path.getAttribute('opacity'),0);
 dispose();assert.equal(viewer.playbackListeners.size,0);viewer.destroy();
});

test('reviewed patient P/QRS relationships preserve the longer AV interval and late right-branch component',()=>{
 for(const [id,qrsCount,pCount]of [['ptb-00003',11,10],['ptb-00903',13,14],['ptb-00102',13,13],['ptb-00698',19,18],['ptb-02952',17,17],['ptb-00613',11,10],['ptb-00827',16,15],['ptb-01175',11,11],['ptb-00012',7,7],['ptb-00037',9,9],['ptb-00286',8,9]]){
  const r=record(id),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
  for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}
  assert.equal(ref.signalSha256,hash.digest('hex'));assert.equal(ref.status,'trace-reviewed');assert.equal(ref.kind,'patient-interpreted');assert.equal(ref.atria.length,pCount);assert.equal(ref.ventricles.length,qrsCount);
  for(const p of ref.atria){assert.ok(p.duration>.04&&p.duration<.15);if(p.qrs!==null){assert.ok(ref.ventricles.some(b=>b.start===p.qrs));assert.equal(conductionFrame(ref,(p.start+p.duration+p.qrs)/2).stage,'av');}}
 }
 const normal=getConductionReference(record('ptb-00003')),av1=getConductionReference(record('ptb-00102'));
 assert.equal(normal.ventricles[0].start,.042);assert.equal(normal.atria.some(p=>p.qrs===.042),false);
 assert.ok(av1.atria.every(p=>p.qrs-p.start>.22));assert.ok(normal.atria.every(p=>p.qrs-p.start<.17));
 const right=getConductionReference(record('ptb-00903'));
 const late=conductionFrame(right,2.206);assert.equal(late.stage,'delayed');assert.equal(late.parts.right,undefined);assert.ok(late.parts.left>0);assert.ok(late.parts.transseptal>0);
 const last=right.atria.at(-1);assert.equal(last.qrs,null);assert.equal(last.relation,'unresolved');assert.equal(conductionFrame(right,last.start+last.duration+.02).blocked,false);
 assert.equal(conductionFrame(right,9.87).stage,'observed-uncertain');
});

test('interpreted patient panel displays its approximate scope rather than model timing claims',()=>{
 const r=record('ptb-00102'),viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(.60);
 const dispose=mountConductionView(host,r,viewer);
 assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('Размечены P и QRS'));
 assert.ok(host.querySelector('.conduction-evidence').textContent.includes('не перенесены из синусовой модели'));
 assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('P–Q(R)'));
 dispose();viewer.destroy();
});

test('tachycardia boundary correction and wider P search retain actual events and visible uncertainty',()=>{
 const fast=getConductionReference(record('ptb-00698')),qrs=fast.ventricles.find(b=>b.start===4.306),p=fast.atria.find(p=>p.qrs===4.306);
 assert.ok(qrs);assert.ok(p.start>4.18&&p.start<4.22);assert.ok(p.duration>.04);assert.equal(fast.atria.some(p=>p.qrs===.092),false);assert.equal(fast.ventricles.length,19);
 assert.equal(conductionFrame(fast,4.27).stage,'av');assert.equal(conductionFrame(fast,4.25).parts.his,undefined);
 const right=getConductionReference(record('ptb-02952'));
 assert.equal(right.atria[0].start,.024);assert.equal(right.atria[0].qrs,.162);assert.ok(right.atria.find(p=>p.qrs===1.944).start<1.81);assert.equal(right.timingUncertaintySeconds,.03);
 const viewer=setup(record('ptb-02952')),host=new Element();document.append(host);const dispose=mountConductionView(host,record('ptb-02952'),viewer);
 assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('0,03 с'));dispose();viewer.destroy();
});

test('bundle-block paths cross from the functioning side before the delayed network and reverse direction for LBBB',()=>{
 for(const [id,healthy,delayed,start]of [['ptb-00286','right','left','M540'],['ptb-00903','left','right','M625']]){
  const r=record(id),ref=getConductionReference(r),b=ref.ventricles[1];
  const early=conductionFrame(ref,b.start+b.duration*.7);assert.ok(early.parts['purkinje-'+healthy]>0);assert.equal(early.parts['purkinje-'+delayed],undefined);assert.equal(early.parts.transseptal,undefined);
  const crossing=conductionFrame(ref,b.start+b.duration*.82);assert.ok(crossing.parts.transseptal>0);assert.equal(crossing.parts['purkinje-'+delayed],undefined);
  const late=conductionFrame(ref,b.start+b.duration*.97);assert.ok(late.parts['purkinje-'+delayed]>0);assert.equal(late.parts[delayed],undefined);
  const viewer=setup(r),host=new Element();document.append(host);const dispose=mountConductionView(host,r,viewer);
  const path=host.querySelectorAll('[data-conduction-travel]').find(x=>x.dataset.conductionTravel==='transseptal');assert.ok(path.getAttribute('d').startsWith(start));dispose();viewer.destroy();
 }
 const ref=getConductionReference(record('ptb-00286'));assert.equal(conductionFrame(ref,.02).stage,'observed-uncertain');assert.equal(conductionFrame(ref,9.82).stage,'observed-uncertain');
 const last=ref.atria.at(-1);assert.equal(last.qrs,null);assert.equal(last.relation,'unresolved');assert.equal(conductionFrame(ref,9.74).blocked,false);
});

test('sinus variants preserve the slow and variable patient schedules without filling the clipped initial cycle',()=>{
 const slow=getConductionReference(record('ptb-00012')),variable=getConductionReference(record('ptb-00037'));
 assert.equal(conductionFrame(slow,.02).stage,'observed-uncertain');assert.equal(slow.ventricles[0].start,1.15);
 const slowRR=slow.ventricles.slice(1).map((b,i)=>b.start-slow.ventricles[i].start);assert.ok(slowRR.every(rr=>rr>1.2));
 const variableRR=variable.ventricles.slice(1).map((b,i)=>b.start-variable.ventricles[i].start);assert.ok(Math.max(...variableRR)-Math.min(...variableRR)>.2);
 assert.equal(variable.ventricles[6].start,6.946);assert.equal(conductionFrame(variable,6.87).stage,'atria');assert.equal(conductionFrame(variable,6.93).stage,'av');
 for(const ref of [slow,variable])for(let t=.15;t<9.8;t+=.01)assert.equal(conductionFrame(ref,t).blocked,false);
});

test('ischemia traces retain the missed initial QRS and reject the terminal processing spike as a new cycle',()=>{
 const infarct=getConductionReference(record('ptb-00827')),st=getConductionReference(record('ptb-01175'));
 assert.equal(infarct.ventricles[0].start,.038);assert.equal(infarct.ventricles[0].duration,.078);
 const early=conductionFrame(infarct,.075);assert.ok(early.parts.right>0);assert.equal(early.parts.sa,undefined);assert.equal(early.blocked,false);
 assert.ok(infarct.atria.every(p=>p.qrs>=.654));
 assert.equal(conductionFrame(infarct,.01).stage,'observed-uncertain');
 assert.equal(st.ventricles.at(-1).start,9.306);assert.equal(conductionFrame(st,9.85).stage,'observed-uncertain');
 for(const ref of [infarct,st])for(const p of ref.atria){assert.ok(p.qrs>p.start+p.duration);assert.equal(conductionFrame(ref,p.start+p.duration/2).blocked,false);}
});

test('small sinus P in the ST-depression trace use the reviewed full support and do not invent a block or edge cycle',()=>{
 const ref=getConductionReference(record('ptb-00613'));
 assert.equal(ref.timingUncertaintySeconds,.03);
 assert.equal(conductionFrame(ref,.05).stage,'observed-uncertain');
 assert.ok(ref.atria.every(p=>p.qrs>ref.ventricles[0].start));
 const expanded=ref.atria.find(p=>p.qrs===6.368);assert.equal(expanded.start,6.204);assert.equal(expanded.duration,.102);
 const p=conductionFrame(ref,6.29);assert.ok(p.parts.atria>0);assert.equal(p.blocked,false);
 const av=conductionFrame(ref,6.33);assert.equal(av.stage,'av');assert.equal(av.blocked,false);
 assert.equal(conductionFrame(ref,6.42).stage,'purkinje');
 assert.equal(conductionFrame(ref,6.55).stage,'rest');
 assert.equal(conductionFrame(ref,9.8).stage,'observed-uncertain');
});

test('complete AV block preserves independent observed P and QRS without fitting or nearest-P association',()=>{
 const r=record('ptb-00959'),ref=getConductionReference(r),signal=generateEcg(r),hash=createHash('sha256');
 for(const [lead,a]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}
 assert.equal(ref.signalSha256,hash.digest('hex'));assert.equal(ref.scenario,'av3');assert.equal(ref.ventricularMechanism,'independent-unlocalized');
 assert.equal(ref.atria.length,16);assert.equal(ref.atria.filter(p=>p.endCensored).length,3);assert.equal(ref.ventricles.length,6);
 assert.ok(ref.atria.every(p=>p.qrs===null&&p.relation==='dissociated'));
 assert.equal(conductionFrame(ref,.38).stage,'independent-p');assert.equal(conductionFrame(ref,.38).parts.sa,1);assert.equal(conductionFrame(ref,.38).blocked,true);
 for(const b of ref.ventricles){const f=conductionFrame(ref,b.start+b.duration/2);assert.equal(f.stage,'independent-qrs');assert.ok(f.parts['ventricular-field']>0);for(const part of ['sa','av','his','right','left','escape','ventricular-focus'])assert.equal(f.parts[part],undefined);}
 const partial=conductionFrame(ref,2.72);assert.equal(partial.stage,'observed-partial-p');assert.ok(partial.parts['atrial-field']>0);assert.equal(partial.parts.atria,undefined);
 const hidden=conductionFrame(ref,2.772);assert.equal(hidden.stage,'atrial-hidden');assert.equal(hidden.atrialHidden,true);assert.equal(hidden.parts['atrial-field'],undefined);
 const overlap=conductionFrame(ref,2.82);assert.equal(overlap.stage,'independent-qrs');assert.equal(overlap.atrialHidden,true);assert.equal(overlap.parts.sa,undefined);
 assert.equal(conductionFrame(ref,9.96).stage,'observed-uncertain');
});

test('the patient AV dissociation panel exposes visible P fragments, overlap and the shared ventricular clock',()=>{
 const r=record('ptb-00959'),viewer=setup(r),host=new Element();document.append(host);viewer.seekPlayback(2.72);const dispose=mountConductionView(host,r,viewer);
 assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('фрагмент P'));assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('не доказанное место блока'));
 viewer.seekPlayback(2.82);assert.ok(host.querySelector('[data-conduction-stage]').textContent.includes('Независимая желудочковая'));assert.ok(host.querySelector('[data-conduction-stage-text]').textContent.includes('Конец P перекрыт QRS'));
 const marker=host.querySelector('.conduction-block-marker');assert.equal(+marker.getAttribute('opacity'),1);assert.equal(frames.size,0);
 dispose();assert.equal(viewer.playbackListeners.size,0);viewer.destroy();
});
