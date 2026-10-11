import test from 'node:test';
import assert from 'node:assert/strict';
import {fitPaper,formatMeasurement,recordQuestion} from '../dist/workspace-layout.js';
import {records,questions} from '../dist/content.js';
import {sampleTraces} from '../dist/generator.js';
import {signalGeometry} from '../dist/signal.js';
import {setup} from './dom-harness.mjs';

test('all recordings fit width and height at one uniform scale, across windows and viewport budgets',()=>{
 // Available plot budgets after toolbar, metadata, rail and page padding.
 // These test geometry, not a browser's actual CSS layout.
 const budgets=[[1738,940],[1202,605],[842,425],[248,445],[228,345]];
 for(const record of records)for(const duration of [3,5,8]){
  const data=sampleTraces(record,0,duration);
  for(const [columns,rows,layout] of [[2,6,'6x2'],[4,3,'3x4'],[1,12,'12x1']]){
   const g=signalGeometry(data,'II',layout);
   for(const [width,height] of budgets){
    const fit=fitPaper({width,height,columns,rows,geometryWidth:g.width,geometryHeight:g.height});
    assert.ok(fit.paperWidth<=width+1e-8,record.id+' width');
    assert.ok(fit.paperHeight<=height+1e-8,record.id+' height');
    assert.ok(Math.abs(fit.signalWidth/g.width-fit.signalHeight/g.height)<1e-10,'X and Y retain the same scale');
    assert.ok(fit.scale>0);
   }
  }
 }
});

test('height fitting and zoom resize SVGs uniformly without changing their samples or geometry',()=>{
 const v=setup(records[0]),svg=v.svgFor('II'),geometry=svg._geometry,path=svg.querySelector('.ecg-trace').getAttribute('d');
 v.scroll.clientWidth=1000;v.scroll.clientHeight=480;v.applyZoom();
 let w=parseFloat(svg.style.width),h=parseFloat(svg.style.height);
 assert.ok(h*6+16<=478+1e-8);assert.ok(parseFloat(v.sheet.style.width)<=998+1e-8);
 assert.ok(Math.abs(w/geometry.width-h/geometry.height)<1e-10);
 v.setZoom(2);assert.ok(Math.abs(parseFloat(svg.style.width)-w*2)<1e-8);assert.ok(Math.abs(parseFloat(svg.style.height)-h*2)<1e-8);
 assert.equal(svg.querySelector('.ecg-trace').getAttribute('d'),path);assert.equal(svg._geometry,geometry);
 v.scroll.clientHeight=300;v.setZoom(1);assert.ok(parseFloat(svg.style.height)*6+16<=298+1e-8);
 v.destroy();
});

test('measurement rounds to useful precision, trims zeroes and never shows negative zero',()=>{
 assert.equal(formatMeasurement(.8999),'0,9');assert.equal(formatMeasurement(1.00001),'1');
 assert.equal(formatMeasurement(.15649),'0,156');assert.equal(formatMeasurement(.6666,2),'0,67');
 assert.equal(formatMeasurement(-.00001),'0');assert.equal(formatMeasurement(-.8999,2),'-0,9');
 assert.equal(formatMeasurement(NaN),'—');
});

test('each record has one correct answer; curated questions preserve their content and profiles test visible features',()=>{
 for(const record of records){
  const q=recordQuestion(record,records,questions);
  assert.equal(q.recordId,record.id);assert.equal(q.options.length,4);
  assert.equal(new Set(q.options.map(o=>o.label)).size,4);
  assert.equal(q.options.filter(o=>o.correct).length,1);
  const saved=questions.find(q=>q.recordId===record.id);
  if(saved){assert.equal(q.prompt,saved.prompt);assert.deepEqual([...q.options].sort((a,b)=>a.id.localeCompare(b.id)),[...saved.options].sort((a,b)=>a.id.localeCompare(b.id)));}
  else{
   assert.equal(q.options.find(o=>o.correct).explanation,record.explanation);
   if(q.id.startsWith('record-test-'))assert.equal(q.options.find(o=>o.correct).label,record.diagnosis.replace(/ · PTB-XL$/,''));
  }
 }
});

test('tests never ask a learner to infer a histological necrosis type from an ECG',()=>{
 for(const id of ['ibs-necrosis-subendo','ibs-necrosis-intramural','ibs-necrosis-subepi']){
  const record=records.find(r=>r.id===id),q=recordQuestion(record,records,questions);
  assert.match(q.prompt,/гистологическую глубину/);
  assert.equal(q.options.find(o=>o.correct).label,'Нет, одной ЭКГ для этого недостаточно');
 }
 for(const id of ['ecg-08','ecg-09']){
  const record=records.find(r=>r.id===id),q=recordQuestion(record,records,questions);
  assert.match(q.prompt,/ЧСС/);assert.equal(q.options.find(o=>o.correct).label,Math.round(60/record.rr)+' в минуту');
 }
});
