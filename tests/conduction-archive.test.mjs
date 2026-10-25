import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {bookRecords} from '../dist/content.js';
import {traces} from '../dist/traces.js';
import {getConductionReference,conductionFrame} from '../dist/conduction-reference.js';
import {mountConductionView} from '../dist/conduction-view.js';
import {setup,Element,frames,advance} from './dom-harness.mjs';
const record=id=>bookRecords.find(r=>r.id===id);

test('archive Mobitz events use reviewed image coordinates and reject a changed contour or source',async()=>{
 const readings=JSON.parse(await readFile(new URL('../data/conduction/reviewed-archive.json',import.meta.url),'utf8')).references;
 for(const id of ['book-04','book-05']){
  const r=record(id),ref=getConductionReference(r),trace=traces[id.replace('book-','ecg-')].strip,reading=readings[id];
  assert.equal(ref.kind,'illustration-interpreted');assert.equal(ref.status,'illustration-reviewed');assert.equal(ref.coordinateUnit,'fraction-of-source-width');assert.equal(ref.duration,1);assert.equal(r.calibration,undefined);
  assert.equal(createHash('sha256').update(JSON.stringify(trace)).digest('hex'),reading.traceSha256);assert.equal(ref.traceSha256,reading.traceSha256);
  assert.equal(ref.atria.length,5);assert.equal(ref.ventricles.length,4);
  for(const [i,b]of ref.ventricles.entries())assert.ok(Math.abs(b.start-(reading.qrs[i][0]-trace.box[0])/trace.box[2])<1e-8);
  assert.equal(getConductionReference({...r,pages:'other'}),null);assert.equal(getConductionReference({...r,width:r.width+1}),null);
  const original=trace.outline;try{trace.outline+=' M0,0 L1,1';assert.equal(getConductionReference(r),null);}finally{trace.outline=original;}
 }
 // Unreviewed or obscured archive illustrations must not inherit model events.
 assert.equal(getConductionReference(record('book-03')),null);
});

test('the archive retains its own Wenckebach distance increase and its visible nonconducted P without a ventricular event',()=>{
 const type1=getConductionReference(record('book-05')),type2=getConductionReference(record('book-04'));
 const intervals=type1.atria.filter(p=>p.qrs!==null).map(p=>p.qrs-p.start);
 assert.ok(intervals[1]>intervals[0]*1.4);assert.ok(intervals[2]<intervals[1]);
 const constant=type2.atria.filter(p=>p.qrs!==null).map(p=>p.qrs-p.start);assert.ok(Math.max(...constant)-Math.min(...constant)<.01);
 for(const ref of [type1,type2]){
  for(const p of ref.atria){const f=conductionFrame(ref,p.start+p.duration/2);assert.equal(f.stage,'atria');assert.equal(f.blocked,false);if(p.qrs!==null)assert.equal(conductionFrame(ref,(p.start+p.duration+p.qrs)/2).stage,'av');}
  const blocked=ref.atria.find(p=>p.qrs===null);assert.equal(blocked.relation,'nonconducted');const [a,b]=ref.blockedRanges[0],f=conductionFrame(ref,(a+b)/2);
  assert.equal(f.blocked,true);assert.equal(f.stage,'blocked');for(const key of ['his','right','left','purkinje-left','purkinje-right','escape'])assert.equal(f.parts[key],undefined);
  assert.equal(ref.ventricles.some(q=>q.start>=a&&q.start<=b),false);
  for(const q of ref.ventricles){const f=conductionFrame(ref,q.start+q.duration*.4);assert.equal(f.blocked,false);assert.ok(f.parts.right>0);assert.ok(f.parts.left>0);}
  assert.deepEqual(conductionFrame(ref,-.01).parts,{});assert.deepEqual(conductionFrame(ref,1.01).parts,{});
 }
});

test('uncalibrated archive animation follows actual contour reveal, seek, speed, pause and repeat on one player clock',()=>{
 for(const id of ['book-04','book-05']){
  const r=record(id),ref=getConductionReference(r),viewer=setup(r,{autoplay:false}),host=new Element();document.append(host);viewer.seekPlayback(viewer.duration*.5);
  const dispose=mountConductionView(host,r,viewer),slider=host.querySelector('.conduction-timeline').querySelector('input');
  assert.equal(host.querySelector('[data-conduction-time]').textContent,'50%');assert.equal(slider.min,0);assert.equal(slider.max,1);
  assert.ok(host.querySelector('.conduction-strip').textContent.includes('положение'));assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('временной масштаб не установлен'));
  const contour=host.querySelector('.conduction-strip').querySelector('path');assert.equal(contour.getAttribute('d'),traces[id.replace('book-','ecg-')].strip.outline);
  const b=ref.ventricles[1],position=b.start+b.duration*.4;slider.value=position;slider.fire('input');assert.ok(Math.abs(viewer.elapsed/viewer.duration-position)<1e-9);
  assert.equal(host.querySelector('[data-conduction-stage]').textContent,'Ножки пучка Гиса · QRS');
  const svg=viewer.sheet.querySelector('svg'),g=svg._geometry;assert.ok(Math.abs(Number(svg.querySelector('.reveal').getAttribute('width'))-(g.offsetX+position*svg._signal.box[2]))<1e-7);
  host.querySelector('[data-conduction-play]').fire('click');assert.equal(frames.size,1);advance(viewer);assert.equal(host.querySelector('[data-conduction-time]').textContent,Math.round(viewer.elapsed/viewer.duration*100)+'%');
  viewer.pause();assert.equal(frames.size,0);viewer.setPlaybackSpeed(.5);assert.equal(host.querySelector('[data-conduction-speed]').textContent,'0,5×');
  viewer.q('.play-position').value=250;viewer.q('.play-position').fire('input');assert.equal(host.querySelector('[data-conduction-time]').textContent,'25%');
  viewer.play();viewer.elapsed=viewer.duration-.001;advance(viewer);assert.equal(viewer.elapsed,0);assert.equal(host.querySelector('[data-conduction-time]').textContent,'0%');
  dispose();assert.equal(viewer.playbackListeners.size,0);assert.equal(frames.size,1);viewer.destroy();assert.equal(frames.size,0);
 }
});
