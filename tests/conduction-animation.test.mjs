import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {modelRecords,generateEcg} from '../dist/generator.js';
import {clinicalRecords} from '../dist/clinical.js';
import {getConductionReference,conductionFrame} from '../dist/conduction-reference.js';
import {mountConductionView} from '../dist/conduction-view.js';
import {setup,Element,frames,advance} from './dom-harness.mjs';
const record=id=>modelRecords.find(record=>record.id===id);

test('animation events and signal fingerprints match the open model, never diagnosis-derived patient timings',()=>{
 let count=0;
 for(const model of modelRecords){const reference=getConductionReference(model);if(!reference)continue;count++;
  const signal=generateEcg(model),hash=createHash('sha256');for(const [lead,values] of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
  assert.equal(reference.signalSha256,hash.digest('hex'));
  assert.deepEqual(reference.ventricles.map(beat=>beat.start),signal.schedule.events.map(beat=>Number(beat.qrs.toFixed(6))));
  assert.deepEqual(reference.atria.map(beat=>beat.start),(signal.schedule.atrialWaves??signal.schedule.atrial.map(start=>({start}))).map(p=>Number(p.start.toFixed(6))));
  for(const atrium of reference.atria.filter(beat=>beat.qrs!==null))assert.ok(reference.ventricles.some(beat=>beat.start===atrium.qrs));
  assert.equal(getConductionReference({...model,pr:.3}),null);
 }
 assert.equal(count,80);for(const patient of clinicalRecords){const ref=getConductionReference(patient);if(['ptb-00943','ptb-00222','ptb-00492','ptb-00941','ptb-00912','ptb-00534','ptb-00627','ptb-00765','ptb-00763','ptb-02434','ptb-00052','ptb-00138','ptb-06685','ptb-02145','ptb-07419','ptb-00041','ptb-14009','ptb-00286','ptb-00012','ptb-00037','ptb-07889','ptb-00023','ptb-08215','ptb-00003','ptb-00903','ptb-00102','ptb-00698','ptb-02952','ptb-00959','ptb-00613','ptb-00827','ptb-01175'].includes(patient.id))assert.equal(ref.status,'trace-reviewed');else assert.equal(ref,null);}
 assert.equal(getConductionReference(record('ecg-06')).atrialActivity.kind,'fibrillation');
});

test('ischemia, hypertrophy and sinus variants use their own actual timing without inventing blocked pathways',()=>{
 for(const id of ['ibs-injury-anterior','ibs-necrosis-scar','ecg-02','ecg-03','hyp-left-atrium','hyp-both-atria','rhythm-sinus-tachy','rhythm-sinus-brady','rhythm-sinus-arrhythmia']){
  const ref=getConductionReference(record(id));assert.ok(ref,id);
  assert.ok(ref.atria.every(beat=>beat.qrs!==null),id);
  const beat=ref.ventricles[1],frame=conductionFrame(ref,beat.start+ref.qrsDuration*.5);
  assert.equal(frame.blocked,false);assert.ok(frame.parts.left>0,id);assert.ok(frame.parts.right>0,id);
 }
 for(const id of ['hyp-left-atrium','hyp-both-atria'])assert.equal(getConductionReference(record(id)).pDuration,.14);
 for(const id of ['rhythm-sinus-tachy','rhythm-sinus-brady','rhythm-sinus-arrhythmia']){
  const ref=getConductionReference(record(id));assert.equal(ref.qrsDuration,.08);
  for(const beat of ref.atria)assert.ok(Math.abs(beat.qrs-beat.start-.16)<1e-6);
 }
 const ref=getConductionReference(record('rhythm-sinus-arrhythmia'));
 assert.ok(new Set(ref.ventricles.slice(1).map((beat,i)=>(beat.start-ref.ventricles[i].start).toFixed(2))).size>3);
});

test('dropped beats stop before His; complete AV block has independent ventricular activation; blocked branches do not conduct normally',()=>{
 for(const id of ['ecg-04','ecg-05']){const reference=getConductionReference(record(id)),dropped=reference.atria.find(beat=>beat.qrs===null),frame=conductionFrame(reference,dropped.start+.11);assert.equal(frame.blocked,true);assert.equal(frame.parts.his,undefined);assert.equal(frame.parts.right,undefined);}
 const complete=getConductionReference(record('ecg-13'));
 assert.ok(complete.atria.every(beat=>beat.qrs===null));
 const escape=conductionFrame(complete,complete.ventricles[0].start+.005);assert.equal(escape.parts.escape,1);assert.equal(escape.parts.his,undefined);assert.equal(escape.stage,'escape');
 for(const [id,blocked,other] of [['ecg-10','right','left'],['ecg-11','left','right']]){const ref=getConductionReference(record(id)),time=ref.ventricles[1].start+ref.qrsDuration*.5,frame=conductionFrame(ref,time);assert.equal(frame.parts[blocked],undefined);assert.ok(frame.parts[other]>0);assert.equal(conductionFrame(ref,ref.ventricles[1].start+ref.qrsDuration*.9).stage,'delayed');}
 const normal=getConductionReference(record('ecg-01'));assert.equal(conductionFrame(normal,normal.atria[0].start+.03).stage,'atria');assert.equal(conductionFrame(normal,normal.atria[0].start+.11).stage,'av');
});

test('ectopic and retrograde P use their own waveform supports and never start at the sinus node',()=>{
 const pac=getConductionReference(record('rhythm-pac-lower')),p=pac.atria.find(p=>p.kind==='lower');
 assert.equal(p.start,2.53);assert.equal(p.duration,.065);assert.equal(p.qrs,2.65);
 const frame=conductionFrame(pac,2.56);assert.ok(frame.parts['ectopic-atria']>0);assert.equal(frame.parts.sa,undefined);
 assert.equal(conductionFrame(pac,2.61).stage,'av');
 const blocked=getConductionReference(record('rhythm-pac-blocked'));assert.equal(blocked.atria.find(p=>p.kind==='upper').qrs,null);assert.equal(conductionFrame(blocked,2.62).blocked,true);
 for(const id of ['rhythm-junctional-after','rhythm-junctional-fused']){
  const ref=getConductionReference(record(id)),retro=ref.atria.find(p=>p.kind==='retrograde'),back=conductionFrame(ref,retro.start+.02);
  assert.equal(retro.relation,'retrograde');assert.equal(retro.qrs,2.65);assert.ok(back.parts.retrograde>0);assert.equal(back.parts.sa,undefined);
 }
 const wander=getConductionReference(record('rhythm-wandering'));
 assert.ok(wander.atria.some(p=>p.relation==='retrograde'));assert.ok(wander.atria.some(p=>p.kind==='lower'));assert.ok(wander.atria.every(p=>p.qrs!==null));
});

test('ventricular sources, independent P, capture and fusion follow different clocks and widths',()=>{
 const pvc=getConductionReference(record('rhythm-pvc-left')),f=conductionFrame(pvc,2.70);
 assert.equal(f.stage,'ventricular-ectopic');assert.equal(f.parts.his,undefined);assert.equal(f.parts.sa,undefined);assert.ok(f.parts['myocardium-left']>0);
 assert.equal(pvc.ventricles.find(e=>e.kind==='ventricular').duration,.16);
 const vt=getConductionReference(record('rhythm-vt-capture'));
 const fusion=vt.ventricles.find(e=>e.kind==='fusion'),capture=vt.ventricles.find(e=>e.kind==='capture');
 assert.equal(fusion.start,3.7);assert.equal(capture.start,5.3);assert.equal(capture.duration,.08);
 assert.equal(vt.atria.find(p=>p.qrs===5.3).start,5.14);assert.ok(vt.atria.filter(p=>p.qrs===null).every(p=>p.relation==='independent'));
 const independent=conductionFrame(vt,2.04);assert.equal(independent.blocked,false);assert.equal(independent.parts.av,undefined);
 const mixed=conductionFrame(vt,3.74);assert.equal(mixed.stage,'fusion');assert.ok(mixed.parts.his>0);assert.ok(mixed.parts['ventricular-focus']>0);
 const late=conductionFrame(vt,3.82);assert.equal(late.stage,'fusion');assert.equal(late.parts.his,undefined);assert.ok(late.parts['ventricular-focus']>0);
 const caught=conductionFrame(vt,5.34);assert.equal(caught.stage,'capture');assert.ok(caught.parts.his>0);assert.equal(caught.parts['ventricular-focus'],undefined);
});

test('flutter, fibrillation and the SSS pause never acquire fabricated organized P events',()=>{
 for(const id of ['ecg-06','ecg-07','rhythm-af-tachy','rhythm-flutter-variable']){
  const ref=getConductionReference(record(id));assert.equal(ref.atria.length,0);
  assert.equal(conductionFrame(ref,1.10).parts.sa,undefined);
 }
 const flutter=getConductionReference(record('rhythm-flutter-3'));
 assert.equal(conductionFrame(flutter,1.0).stage,'atrial-flutter');assert.ok(Math.abs(conductionFrame(flutter,1.0).parts['flutter-loop']-conductionFrame(flutter,1.2).parts['flutter-loop'])<1e-8);
 const sss=getConductionReference(record('rhythm-sss'));assert.equal(conductionFrame(sss,4).parts['atrial-field'],undefined);assert.ok(conductionFrame(sss,6).parts['atrial-field']>0);assert.equal(sss.ventricles.find(e=>e.start===5.3).kind,'junctional');
 for(const id of ['rhythm-ventricular-flutter','rhythm-ventricular-fibrillation','rhythm-ventricular-transition']){
  const ref=getConductionReference(record(id));assert.equal(ref.atria.length,0);assert.equal(ref.ventricles.length,0);
  const f=conductionFrame(ref,1);assert.equal(f.parts.his,undefined);assert.equal(f.parts.sa,undefined);assert.ok(f.parts['ventricular-field']>0);
 }
 const change=getConductionReference(record('rhythm-ventricular-transition'));
 assert.equal(conductionFrame(change,2.5).stage,'ventricular-flutter');assert.equal(conductionFrame(change,2.75).stage,'ventricular-transition');assert.equal(conductionFrame(change,3).stage,'ventricular-fibrillation');
});

test('heart and open ECG share one clock, controls and speed; disposal preserves main playback',()=>{
 const viewer=setup(record('ecg-01')),host=new Element();document.append(host);viewer.seekPlayback(.53);
 const dispose=mountConductionView(host,record('ecg-01'),viewer),play=host.querySelector('[data-conduction-play]');
 assert.equal(host.querySelector('[data-conduction-time]').textContent,'0,53 с');assert.equal(play.getAttribute('aria-pressed'),'false');assert.equal(frames.size,0);
 play.fire('click');assert.equal(viewer.playing,true);assert.equal(frames.size,1);advance(viewer);
 assert.equal(host.querySelector('[data-conduction-time]').textContent,viewer.playbackState().time.toFixed(2).replace('.',',')+' с');
 viewer.pause();assert.equal(play.getAttribute('aria-pressed'),'false');assert.equal(frames.size,0);
 const slider=host.querySelector('.conduction-timeline').querySelector('input');slider.value=.54;slider.fire('input');assert.equal(viewer.elapsed,.54);assert.equal(host.querySelector('[data-conduction-stage]').textContent,'Ножки пучка Гиса · QRS');
 viewer.q('.play-position').value=500;viewer.q('.play-position').fire('input');assert.equal(host.querySelector('[data-conduction-time]').textContent,'4,00 с');
 host.querySelector('[data-conduction-speed]').fire('click');assert.equal(viewer.speed,2);assert.equal(viewer.q('.play-speed').value,'2');
 viewer.setPlaybackSpeed(.5);assert.equal(host.querySelector('[data-conduction-speed]').textContent,'0,5×');
 viewer.setWindow(3,2,{persist:false,resume:false});viewer.seekPlayback(2.4);assert.equal(host.querySelector('[data-conduction-time]').textContent,'2,40 с');assert.equal(slider.min,2);assert.equal(slider.max,5);
 host.querySelector('[data-conduction-start]').fire('click');assert.equal(viewer.elapsed,0);assert.equal(viewer.playing,true);
 viewer.elapsed=viewer.duration-.01;advance(viewer);assert.equal(viewer.elapsed,0);assert.equal(host.querySelector('[data-conduction-time]').textContent,'2,00 с');
 dispose();assert.equal(viewer.playbackListeners.size,0);assert.equal(frames.size,1);viewer.destroy();assert.equal(frames.size,0);
});

test('no independent animation for a patient or a mismatched open record',()=>{
 const viewer=setup(record('ecg-01')),host=new Element();document.append(host);
 const disposePatient=mountConductionView(host,clinicalRecords[0],viewer);assert.equal(host.querySelector('[data-conduction-play]'),null);assert.ok(host.querySelector('.conduction-pending').textContent.includes(clinicalRecords[0].id));assert.equal(frames.size,0);disposePatient();
 const disposeMismatch=mountConductionView(host,record('ecg-10'),viewer);assert.equal(host.querySelector('[data-conduction-play]'),null);assert.equal(viewer.playbackListeners.size,0);disposeMismatch();viewer.destroy();
});

test('the new arrhythmia stages render through the real shared player without a separate animation clock',()=>{
 for(const [id,time,title] of [['rhythm-pac-lower',2.56,'Предсердный источник'],['rhythm-junctional-after',2.76,'Обратная активация'],['rhythm-pvc-left',2.70,'Желудочковый источник'],['rhythm-vt-capture',3.74,'Сливной комплекс'],['rhythm-vt-capture',5.34,'Захваченный комплекс'],['rhythm-flutter-3',1,'Трепетание предсердий'],['rhythm-af-tachy',1,'Фибрилляция предсердий'],['rhythm-ventricular-transition',2.75,'Переход трепетания']]){
  const model=record(id),viewer=setup(model),host=new Element();document.append(host);viewer.seekPlayback(time);
  const dispose=mountConductionView(host,model,viewer);
  assert.ok(host.querySelector('[data-conduction-stage]').textContent.startsWith(title),id);
  assert.ok(host.querySelector('[data-conduction-stage-text]').textContent.length>30);
  assert.equal(frames.size,0);assert.equal(viewer.playbackListeners.size,1);
  dispose();assert.equal(viewer.playbackListeners.size,0);viewer.destroy();
 }
});
