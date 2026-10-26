import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {bookRecords} from '../dist/content.js';
import {traces} from '../dist/traces.js';
import {getConductionReference,conductionFrame} from '../dist/conduction-reference.js';
import {mountConductionView} from '../dist/conduction-view.js';
import {getBriefDescription} from '../dist/brief-description.js';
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
 // A changed archive source must not inherit a reviewed diagram's events.
 assert.equal(getConductionReference({...record('book-03'),sourceAsset:'missing-source.png'}),null);
});

test('archived AF and flutter preserve the actual unequal and regular QRS rows without a P, sinus source or invented AV clock',()=>{
 const af=getConductionReference(record('book-06')),flutter=getConductionReference(record('book-07'));
 assert.equal(af.ventricles.length,4);assert.equal(flutter.ventricles.length,6);
 const rr=ref=>ref.ventricles.slice(1).map((q,i)=>q.start-ref.ventricles[i].start);
 assert.ok(Math.max(...rr(af))-Math.min(...rr(af))>.1);assert.ok(Math.max(...rr(flutter))-Math.min(...rr(flutter))<.01);
 for(const ref of [af,flutter]){
  assert.equal(ref.atria.length,0);assert.equal(ref.blockedRanges.length,0);
  for(let t=0;t<1;t+=.003){const f=conductionFrame(ref,t);assert.equal(f.blocked,false);assert.ok(f.parts['atrial-field']>0);for(const key of ['sa','atria','bachmann','av','flutter-loop','atrial-focus'])assert.equal(f.parts[key],undefined);}
  for(const q of ref.ventricles){const f=conductionFrame(ref,q.start+q.duration*.4);assert.ok(f.parts.his>0);assert.ok(f.parts.left>0);assert.ok(f.parts.right>0);}
  const viewer=setup(record(ref.recordId),{autoplay:false}),host=new Element();document.append(host);viewer.seekPlayback(viewer.duration*.1);const dispose=mountConductionView(host,record(ref.recordId),viewer);
  assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes(ref.scenario==='af'?'Волны f':'Волны F'));assert.equal(frames.size,0);dispose();viewer.destroy();
 }
});

test('regular archive examples retain individually visible P and leave the first clipped P unassigned',()=>{
 const sinus=getConductionReference(record('book-08')),organized=getConductionReference(record('book-09'));
 assert.equal(sinus.atria.length,4);assert.equal(sinus.ventricles.length,4);
 for(const p of sinus.atria){assert.equal(p.relation,'conducted');assert.equal(conductionFrame(sinus,p.start+p.duration/2).parts.sa,1);}
 assert.equal(organized.atria.length,5);assert.equal(organized.ventricles.length,6);assert.equal(organized.atria.some(p=>p.qrs===organized.ventricles[0].start),false);
 assert.equal(conductionFrame(organized,.01).parts.sa,undefined);
 for(const p of organized.atria){const f=conductionFrame(organized,p.start+p.duration/2);assert.ok(f.parts['atrial-field']>0);assert.equal(f.parts.sa,undefined);assert.equal(f.parts.bachmann,undefined);assert.equal(f.stage,'illustration-organized-p');}
 const brief=getBriefDescription(record('book-09')).items.find(v=>v.id==='p-presence');assert.ok(brief.value.includes('внутренними'));assert.ok(brief.explanation.includes('первым QRS'));assert.ok(!brief.value.includes('каждым'));
});

test('separate archive lead fragments follow only their reviewed II or aVF contour and fit the entire preview height',()=>{
 for(const [id,lead,count]of [['book-01','II',6],['book-02','aVF',1]]){
  const r=record(id),ref=getConductionReference(r),source=traces[id.replace('book-','ecg-')][lead];
  assert.equal(ref.lead,lead);assert.equal(ref.atria.length,count);assert.equal(ref.ventricles.length,count);assert.equal(ref.traceSignature,JSON.stringify(source));
  const viewer=setup(r,{autoplay:false}),host=new Element();document.append(host);const dispose=mountConductionView(host,r,viewer);
  assert.ok(host.querySelector('.conduction-strip').textContent.includes(lead+' · только собственный фрагмент'));assert.ok(host.querySelector('.conduction-evidence').textContent.includes('не объявлены синхронными')||host.querySelector('.conduction-evidence').textContent.includes('не считаются синхронными'));
  const path=host.querySelector('.conduction-strip').querySelector('path');assert.equal(path.getAttribute('d'),source.outline);
  const transform=path.getAttribute('transform').match(/translate\(32 ([\d.]+)\) scale\(([\d.]+) ([\d.]+)\)/),y=Number(transform[1]),scaleY=Number(transform[3]);assert.ok(y>=0);assert.ok(y+source.box[3]*scaleY<=94);assert.equal(scaleY,Math.min(1,70/source.box[3]));
  for(const q of ref.ventricles){const position=q.start+q.duration*.4;viewer.seekPlayback(viewer.duration*position);const svg=viewer.svgFor(lead),g=svg._geometry;assert.ok(Math.abs(Number(svg.querySelector('.reveal').getAttribute('width'))-(g.offsetX+position*source.box[2]))<1e-6);assert.equal(host.querySelector('[data-conduction-stage]').textContent,'Ножки пучка Гиса · QRS');}
  if(id==='book-01'){
   assert.equal(ref.calibrated,true);assert.ok(host.querySelector('[data-conduction-coverage]').textContent.includes('время ЭКГ показано'));assert.ok(!host.querySelector('[data-conduction-coverage]').textContent.includes('временной масштаб не установлен'));
   assert.equal(viewer.maxWidth,source.box[2]);assert.ok(ref.atria.every(p=>p.kind==='sinus'));
  }else{const p=ref.atria[0],f=conductionFrame(ref,p.start+p.duration/2);assert.equal(f.parts.sa,undefined);assert.ok(f.parts['atrial-field']>0);assert.equal(ref.blockedRanges.length,0);}
  assert.equal(frames.size,0);dispose();viewer.destroy();
 }
});

test('the clearer Murashko LVH replacement has twelve source contours and its own II P-QRS without invented block',()=>{
 const r=record('book-03'),ref=getConductionReference(r),data=traces['ecg-03'];
 assert.equal(r.source,'murashko');assert.equal(r.sourceAsset,'record-lvh-murashko-7-10.png');assert.equal(r.sourceLayout,undefined);assert.equal(Object.keys(data).length,12);assert.equal(data.source,undefined);
 assert.equal(ref.lead,'II');assert.equal(ref.atria.length,1);assert.equal(ref.ventricles.length,1);assert.equal(ref.traceSignature,JSON.stringify(data.II));
 const p=ref.atria[0],q=ref.ventricles[0];assert.ok(p.start+p.duration<q.start);assert.equal(conductionFrame(ref,p.start+p.duration/2).parts.sa,undefined);
 for(let x=0;x<1;x+=.003){const f=conductionFrame(ref,x);assert.equal(f.blocked,false);assert.equal(f.parts.transseptal,undefined);}
 const f=conductionFrame(ref,q.start+q.duration*.4);assert.ok(f.parts.left>0);assert.ok(f.parts.right>0);
 const desc=getBriefDescription(r);assert.equal(desc.items.length,12);assert.ok(desc.items.every(i=>i.pages==='250–255'));assert.ok(desc.items.find(i=>i.id==='qrs-shape').explanation.includes('27 мм'));assert.ok(desc.items.find(i=>i.id==='qrs-shape').explanation.includes('47 мм'));
 const viewer=setup(r,{autoplay:false}),host=new Element();document.append(host);viewer.seekPlayback(viewer.duration*(q.start+q.duration*.4));const dispose=mountConductionView(host,r,viewer);
 assert.equal(viewer.sheet.querySelectorAll('svg').length,12);assert.equal(host.querySelector('[data-conduction-stage]').textContent,'Ножки пучка Гиса · QRS');assert.ok(host.querySelector('.conduction-strip').textContent.includes('II · только собственный фрагмент'));assert.equal(frames.size,0);dispose();viewer.destroy();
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
