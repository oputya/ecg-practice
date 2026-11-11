import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {bookRecords,questions} from '../dist/content.js';
const records=bookRecords.map(r=>({...r,id:r.id.replace('book-','ecg-')}));
import {traces} from '../dist/traces.js';
import {LEADS,measure,evaluate,pickRecord} from '../dist/domain.js';
import {signalGeometry,sourcePosition,gridSpacing,revealPosition} from '../dist/signal.js';

function contours(signal){return signal.outline.split(' Z').filter(s=>s.trim()).map(s=>[...s.matchAll(/(-?\d+),(-?\d+)/g)].map(m=>[+m[1],+m[2]]));}

test('every recording contains bounded closed source outlines preserving ink area',()=>{
 for(const r of records){
  assert.ok(traces[r.id],r.id);
  if(r.sourceLayout)assert.deepEqual(Object.keys(traces[r.id]),['source']);
  else if(r.leads)assert.deepEqual(Object.keys(traces[r.id]).sort(),[...LEADS].sort());
  for(const signal of Object.values(traces[r.id])){
   assert.ok(signal.inkPixels>100);
   const [x,y,w,h]=signal.box;
   assert.ok([x,y,w,h,signal.baseline].every(Number.isFinite));
   let area=0;
   for(const c of contours(signal)){
    assert.ok(c.length>=3);
    c.forEach(([px,py])=>{assert.ok(px>=0&&px<=w);assert.ok(py>=0&&py<=h);});
    area+=c.reduce((sum,p,i)=>{const b=c[(i+1)%c.length];return sum+p[0]*b[1]-b[0]*p[1];},0)/2;
   }
   assert.equal(area,signal.inkPixels,`${r.id}: outline lost/added source ink`);
  }
 }
});
test('sharp rhythm peaks survive digitization',()=>{
 for(const id of ['ecg-06','ecg-07']){
  const ys=contours(traces[id].strip).flat().map(p=>p[1]);
  assert.ok(Math.max(...ys)-Math.min(...ys)>20,id);
 }
});
test('all lead layouts preserve geometry and leave space for every high peak',()=>{
 for(const data of Object.values(traces))for(const [lead,s]of Object.entries(data))for(const layout of ['3x4','6x2','12x1','single','strip','source']){
  const g=signalGeometry(data,lead,layout);
  for(const [x,y]of contours(s).flat()){
   assert.ok(x+g.offsetX>=0&&x+g.offsetX<=g.width);
   assert.ok(y+g.offsetY>=0&&y+g.offsetY<=g.height);
   const p=sourcePosition({x:x+g.offsetX,y:y+g.offsetY,lead},s,g);
   assert.equal(p.x,x+s.box[0]);assert.ok(Math.abs(p.y-y-s.box[1])<1e-8);
  }
 }
});
test('paper uses independent time and voltage calibration, never a guessed scale',()=>{
 assert.deepEqual(gridSpacing({pxPerSecond:100,pxPerMv:30}),{x:4,y:3});
 assert.equal(gridSpacing(null),null);assert.equal(gridSpacing({pxPerSecond:90}),null);
});
test('short leads retain their own span and the clearer Murashko LVH illustration has twelve separate contours',()=>{
 const data=traces['ecg-01'],s=data.aVR,g=signalGeometry(data,'aVR','3x4');
 assert.equal(revealPosition(1,s,g,{pxPerSecond:90},492),g.signalEnd);
 assert.equal(revealPosition(.5,s,g,null,492),g.offsetX+s.box[2]/2);
 assert.ok(g.signalEnd<g.width);
 assert.equal(signalGeometry(data,'aVR','single').width,s.box[2]+24);
 assert.equal(records.find(r=>r.id==='ecg-03').sourceLayout,undefined);
 assert.equal(records.find(r=>r.id==='ecg-03').source,'murashko');assert.equal(Object.keys(traces['ecg-03']).length,12);
});
test('III is extracted from the waveform band and annotations stay outside all paths',async()=>{
 assert.deepEqual(traces['ecg-01'].III.box.slice(1,2),[248]);
 const config=JSON.parse(await readFile(new URL('../tools/trace-specs.json',import.meta.url),'utf8'));
 for(const r of records){
  const masks=config.masks[r.sourceAsset]??[];
  for(const s of Object.values(traces[r.id]))for(const c of contours(s)){
   const a=c[0],b=c[1],sample=[(a[0]+b[0])/2+s.box[0],(a[1]+b[1])/2+s.box[1]];
   for(const [x,y,right,bottom]of masks)assert.ok(!(sample[0]>x&&sample[0]<right&&sample[1]>y&&sample[1]<bottom),r.id+' annotation contour');
  }
 }
});
test('time and amplitude use source coordinates; missing calibration is not guessed',()=>{
 assert.deepEqual(measure({x:10,y:50},{x:100,y:14},{pxPerSecond:90,pxPerMv:36}),{seconds:1,millivolts:1,centimeters:null,pixels:Math.hypot(90,-36)});
 assert.equal(measure({x:0,y:0},{x:10,y:10},null).seconds,null);
 assert.equal(measure({x:0,y:0},{x:10,y:10},null).millivolts,null);
 assert.equal(measure({x:0,y:0},{x:10,y:20},{pxPerMv:40,mmPerMv:10}).centimeters,.5);
 assert.equal(measure({x:0,y:0},{x:10,y:20},{pxPerMv:40,mmPerMv:20}).centimeters,1);
});
test('quiz answers have exactly one correct option and individual explanations',()=>{
 for(const q of questions){assert.ok(traces[q.recordId]);assert.equal(q.options.filter(o=>o.correct).length,1);for(const o of q.options){assert.ok(o.explanation);assert.equal(evaluate(o.id,q).status,o.correct?'correct':'incorrect');}}
 assert.equal(evaluate('62,5',{type:'number',value:62.5,tolerance:.1,explanation:'Расчёт'}).status,'correct');
 assert.equal(evaluate('',{type:'number',value:62.5}).status,'invalid');
 assert.equal(evaluate('answer',null).status,'unavailable');
});
test('random selection excludes combined cases and immediate repeats',()=>{
 for(let i=0;i<50;i++)assert.equal(pickRecord([{id:'a'},{id:'b'},{id:'c',combined:true}],null,'a').id,'b');
});
test('ECG rendering stays vector-only; the anatomical illustration is separate from signal rendering',async()=>{
 for(const file of ['app.js','ecg-viewer.js'])assert.doesNotMatch(await readFile(new URL('../dist/'+file,import.meta.url),'utf8'),/<img\b|<image\b/i);
 const html=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/<image\b/i);
 const images=html.match(/<img\b[^>]*>/gi)??[];assert.equal(images.length,1);
 assert.match(images[0],/\bclass="brand-logo"/);assert.match(images[0],/\bsrc="\.\/assets\/logo\.svg"/);
 // The unused local outline preview is optional; runtime assets stay required.
 const files=(await readdir(new URL('../dist/assets/',import.meta.url))).filter(file=>file!=='conduction-heart-outline.png');
 assert.deepEqual(files.sort(),['apple-touch-icon.png','arrhythmia-menu-icon.png','blockade-menu-icon.png','conduction-heart-icon.png','conduction-heart-illustrated.png','coronary-menu-icon.png','favicon-16.png','favicon-32.png','favicon.svg','hypertrophy-menu-icon.png','logo.svg','subject-pathological-anatomy.webp','subject-pharmacology.webp','subject-tests']);
 for(const file of ['logo.svg','favicon.svg'])assert.doesNotMatch(await readFile(new URL('../dist/assets/'+file,import.meta.url),'utf8'),/<image\b|data:image\/(?:png|jpeg|webp)/i);
});
