import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {modelRecords,generateEcg} from '../dist/generator.js';
import {clinicalRecords} from '../dist/clinical.js';
import {getConductionReference,conductionFrame} from '../dist/conduction-reference.js';
import {mountConductionView} from '../dist/conduction-view.js';
import {setup,Element,frames} from './dom-harness.mjs';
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
 assert.equal(count,11);for(const patient of clinicalRecords)assert.equal(getConductionReference(patient),null);
 assert.equal(getConductionReference(record('ecg-06')),null);
});

test('dropped beats stop before His; complete AV block has independent ventricular activation; blocked branches do not conduct normally',()=>{
 for(const id of ['ecg-04','ecg-05']){const reference=getConductionReference(record(id)),dropped=reference.atria.find(beat=>beat.qrs===null),frame=conductionFrame(reference,dropped.start+.11);assert.equal(frame.blocked,true);assert.equal(frame.parts.his,undefined);assert.equal(frame.parts.right,undefined);}
 const complete=getConductionReference(record('ecg-13'));
 assert.ok(complete.atria.every(beat=>beat.qrs===null));
 const escape=conductionFrame(complete,complete.ventricles[0].start+.005);assert.equal(escape.parts.escape,1);assert.equal(escape.parts.his,undefined);assert.equal(escape.stage,'escape');
 for(const [id,blocked,other] of [['ecg-10','right','left'],['ecg-11','left','right']]){const ref=getConductionReference(record(id)),time=ref.ventricles[1].start+ref.qrsDuration*.5,frame=conductionFrame(ref,time);assert.equal(frame.parts[blocked],undefined);assert.ok(frame.parts[other]>0);assert.equal(conductionFrame(ref,ref.ventricles[1].start+ref.qrsDuration*.9).stage,'delayed');}
 const normal=getConductionReference(record('ecg-01'));assert.equal(conductionFrame(normal,normal.atria[0].start+.03).stage,'atria');assert.equal(conductionFrame(normal,normal.atria[0].start+.11).stage,'av');
});

test('view pauses, seeks, resumes and cleans up animation; pending patient view starts no fake animation',()=>{
 setup(record('ecg-01')).destroy();const host=new Element();document.append(host);const dispose=mountConductionView(host,record('ecg-01'));
 const play=host.querySelector('[data-conduction-play]');assert.equal(play.getAttribute('aria-pressed'),'true');assert.equal(frames.size,1);
 play.fire('click');assert.equal(frames.size,0);assert.equal(play.getAttribute('aria-pressed'),'false');
 const slider=host.querySelector('.conduction-timeline').querySelector('input');slider.value=.53;slider.fire('input');assert.equal(host.querySelector('[data-conduction-time]').textContent,'0,53 с');
 play.fire('click');assert.equal(frames.size,1);dispose();assert.equal(frames.size,0);
 const disposePatient=mountConductionView(host,clinicalRecords[0]);assert.equal(host.querySelector('[data-conduction-play]'),null);assert.ok(host.querySelector('.conduction-pending').textContent.includes(clinicalRecords[0].id));assert.equal(frames.size,0);disposePatient();
});
