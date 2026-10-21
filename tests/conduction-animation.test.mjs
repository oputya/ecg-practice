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
  assert.deepEqual(reference.atria.map(beat=>beat.start),signal.schedule.atrial.map(start=>Number(start.toFixed(6))));
  for(const atrium of reference.atria.filter(beat=>beat.qrs!==null))assert.ok(reference.ventricles.some(beat=>beat.start===atrium.qrs));
  assert.equal(getConductionReference({...model,pr:.3}),null);
 }
 assert.equal(count,43);for(const patient of clinicalRecords)assert.equal(getConductionReference(patient),null);
 assert.equal(getConductionReference(record('ecg-06')),null);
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
