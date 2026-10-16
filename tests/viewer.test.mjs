// Offline DOM harness: tests actual EcgViewer event handlers and SVG output.
// This does not launch/access a browser or establish CSS/touch-device QA.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EcgViewer} from '../dist/ecg-viewer.js';
import {records,bookRecords} from '../dist/content.js';
import {LEADS} from '../dist/domain.js';

import {Element,setup,advance,frames} from './dom-harness.mjs';

test('desktop player opens the complete record, static lead labels, and repeat defaults on without autoplay',()=>{
 const old=globalThis.localStorage;globalThis.localStorage={getItem:()=>'{"window":3,"speed":2}',setItem(){}};
 try{
  const record=records.find(r=>r.digital),v=setup(record);document.append(v.host);
  assert.equal(v.window,record.duration);assert.equal(v.start,0);assert.equal(v.speed,2);
  assert.ok(v.sheet.querySelectorAll('.lead-label').every(label=>label.tagName==='span'));
  assert.equal(v.host.querySelectorAll('.play').length,1);assert.equal(v.q('.play').textContent,'Старт');
  assert.equal(v.q('.repeat').checked,true);assert.equal(v.q('.repeat-toggle').getAttribute('aria-pressed'),'true');
  v.q('.player-settings-toggle').fire('click');assert.equal(v.q('.viewer-settings').open,true);
  for(const selector of ['.play','.ruler','.restart','.show-all','.play-position']){
   document.fire('pointerdown',{target:v.q(selector)});
   assert.equal(v.q('.viewer-settings').open,true,'player controls preserve the drawer: '+selector);
  }
  document.fire('pointerdown',{target:v.q('.player-settings-toggle')});v.q('.player-settings-toggle').fire('click');assert.equal(v.q('.viewer-settings').open,false);
  v.q('.play').fire('click');assert.equal(v.q('.play').textContent,'Пауза');v.q('.play').fire('click');assert.equal(v.q('.play').textContent,'Старт');
  v.destroy();
 }finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old;}
});

test('mobile view controls and player settings use own menus; outside clicks and Escape dismiss them',()=>{
 const v=setup(records[0],true),settings=v.q('.viewer-settings'),picker=v.q('.lead-picker');document.append(v.host);
 assert.ok(settings.querySelector('.layout')===v.q('.layout'));assert.equal(v.host.querySelectorAll('[data-lead-choice]').length,12);
 assert.ok(v.host.querySelectorAll('select').every(s=>s.hidden));
 settings.open=true;document.fire('pointerdown',{target:settings.querySelector('.restart')});assert.equal(settings.open,true);
 document.fire('pointerdown',{target:new Element()});assert.equal(settings.open,false);
 settings.open=true;document.fire('keydown',{key:'Escape'});assert.equal(settings.open,false);
 const layout=v.q('.layout').closest('.custom-select');layout.querySelector('.select-trigger').fire('click');
 const options=layout.querySelectorAll('.select-option');assert.equal(options.length,4);options.find(b=>b._value==='3x4').fire('click');
 assert.equal(v.layout,'3x4');assert.equal(layout.querySelector('.select-options').hidden,true);assert.equal(v.sheet.querySelectorAll('svg').length,12);
 picker.open=true;document.fire('pointerdown',{target:v.q('.play')});assert.equal(picker.open,false);
 for(const lead of LEADS){picker.open=true;v.host.querySelectorAll('[data-lead-choice]').find(b=>b.dataset.leadChoice===lead).fire('click');assert.equal(v.layout,'single');assert.equal(v.lead,lead);assert.equal(picker.open,false);}
 const durationButton=v.host.querySelectorAll('[data-window]').find(b=>b.dataset.window==='3');assert.ok(durationButton.closest('.viewer-settings')===settings);durationButton.fire('click');assert.equal(v.duration,3);assert.equal(durationButton.getAttribute('aria-pressed'),'true');assert.ok(settings.querySelector('.play-speed')===v.q('.play-speed'));
 layout.querySelector('.select-trigger').fire('click');layout.fire('keydown',{key:'ArrowDown'});assert.ok(layout.contains(document.activeElement));layout.fire('keydown',{key:'Escape'});assert.equal(layout.querySelector('.select-options').hidden,true);assert.equal(document.activeElement,layout.querySelector('.select-trigger'));
 layout.querySelector('.select-trigger').fire('click');document.fire('pointerdown',{target:v.q('.ruler')});assert.equal(layout.querySelector('.select-options').hidden,true);v.destroy();
});

test('all digital models, patients and archived illustrations render immediately with truthful layouts',()=>{
 for(const record of [...records,...bookRecords]){
  const v=setup(record);assert.equal(v.playing,false);assert.equal(v.q('.repeat').checked,true);
  const svgs=v.sheet.querySelectorAll('svg');assert.equal(svgs.length,record.sourceLayout?1:record.leads?12:1);
  for(const svg of svgs){assert.ok(svg.querySelector('.ecg-trace').getAttribute('d').length>100);assert.equal(+svg.querySelector('.reveal').getAttribute('width'),svg._geometry.width);assert.equal(svg.querySelector('.playhead').style.display,'none');}
  assert.equal(v.q('.ruler').disabled,!!record.sourceLayout);v.destroy();assert.equal(frames.size,0);
 }
});
test('every separated lead opens from its mobile label and playback survives all layouts',()=>{
 for(const record of records.filter(r=>r.leads&&!r.sourceLayout)){
  const v=setup(record,true);
  for(const lead of LEADS){
   v.layout='3x4';v.draw();const label=v.sheet.querySelectorAll('.lead-label').find(el=>el.textContent===lead);
   v.scroll.fire('pointerdown',{target:label});assert.notEqual(v.scroll.captured,true,'label click was captured by the scroll parent');
   label.fire('click');assert.equal(v.layout,'single');assert.equal(v.sheet.querySelectorAll('svg').length,1);assert.equal(v.sheet.querySelector('svg').dataset.lead,lead);
  }
  for(const layout of ['3x4','6x2','12x1','single']){v.q('.layout').value=layout;v.q('.layout').fire('change');assert.equal(v.sheet.querySelectorAll('svg').length,layout==='single'?1:12);}
  v.destroy();
 }
});
test('play, pause, seek, speed and repeat progressively reveal the recording without rebuilding traces',()=>{
 const v=setup(records[0]);v.q('.play').fire('click');assert.equal(v.playing,true);assert.equal(v.elapsed,0);
 const svg=v.svgFor('II'),cursor=svg.querySelector('.playhead'),start=+cursor.getAttribute('x1'),trace=svg.querySelector('.ecg-trace');
 assert.equal(+svg.querySelector('.reveal').getAttribute('width'),svg._geometry.signalStart);
 advance(v);assert.ok(v.elapsed>0);v.q('.play').fire('click');assert.equal(v.playing,false);const stopped=v.elapsed;
 assert.ok(+cursor.getAttribute('x1')>start);const revealed=+svg.querySelector('.reveal').getAttribute('width');assert.ok(revealed>start&&revealed<svg._geometry.width);assert.equal(svg.querySelector('.ecg-trace'),trace);assert.equal(frames.size,0);assert.equal(v.elapsed,stopped);
 v.q('.play').fire('click');v.q('.play-speed').value='2';v.q('.play-speed').fire('change');advance(v);assert.ok(v.elapsed-stopped>=.19);
 v.q('.play-position').value='500';v.q('.play-position').fire('input');assert.equal(v.elapsed,v.duration/2);assert.equal(v.playing,false);assert.equal(+svg.querySelector('.reveal').getAttribute('width'),svg._geometry.signalStart+v.maxWidth/2);
 v.q('.repeat-toggle').fire('click');assert.equal(v.q('.repeat').checked,false);assert.equal(v.q('.repeat-toggle').getAttribute('aria-pressed'),'false');assert.equal(v.q('.repeat-state').textContent,'Выкл.');v.q('.play').fire('click');for(let n=0;v.playing&&n<100;n++)advance(v);assert.equal(v.elapsed,v.duration);assert.equal(v.playing,false);
 v.q('.repeat').checked=true;v.q('.restart').fire('click');for(let n=0;n<60;n++)advance(v);assert.equal(v.playing,true);assert.ok(v.elapsed<v.duration);v.destroy();
});
test('measurement ignores empty tails; dragging a handle moves it without adding a mark',()=>{
 const v=setup(bookRecords[0]);v.q('.ruler').fire('click');const svg=v.svgFor('aVR'),g=svg._geometry;
 const tap=(x,y)=>{v.scroll.fire('pointerdown',{target:svg,clientX:x,clientY:y});v.scroll.fire('pointerup',{target:svg,clientX:x,clientY:y});};
 tap(g.signalEnd+10,30);assert.equal(v.markers.length,0);
 tap(g.signalStart+10,50);tap(g.signalStart+100,14);assert.equal(v.markers.length,2);assert.match(v.q('.measurement-result').textContent,/1 с.*1 мВ/);
 v.scroll.fire('wheel',{deltaY:-120});assert.match(v.q('.measurement-result').textContent,/1 с.*1 мВ/);
 const handle=svg.querySelectorAll('.mark').find(el=>String(el.dataset.marker)==='0');
 v.scroll.fire('pointerdown',{target:handle,clientX:22,clientY:50});v.scroll.fire('pointermove',{target:handle,clientX:30,clientY:40});v.scroll.fire('pointerup',{target:handle,clientX:30,clientY:40});
 assert.equal(v.markers.length,2);assert.equal(v.markers[0].x,30);
 v.q('.layout').value='single';v.q('.layout').fire('change');assert.equal(v.markers.length,0);assert.equal(v.q('.measured-time').textContent,'—');assert.equal(v.q('.measured-amplitude').textContent,'—');v.destroy();
});
test('saving keeps source measurements after exiting; toggling measure and playback clear every mark',()=>{
 const originalStorage=globalThis.localStorage,items=new Map();globalThis.localStorage={getItem:key=>items.get(key)??null,setItem:(key,value)=>items.set(key,value)};
 try{
  const v=setup(records.find(r=>r.id==='ptb-00003')),svg=v.svgFor('II'),g=svg._geometry;
  const tap=(x,y)=>{v.scroll.fire('pointerdown',{target:svg,clientX:x,clientY:y});v.scroll.fire('pointerup',{target:svg,clientX:x,clientY:y});};
  v.q('.ruler').fire('click');assert.equal(v.q('.measurement-save').disabled,true);
  tap(g.signalStart+100,g.baseline);assert.equal(v.q('.measurement-save').disabled,true);
  tap(g.signalStart+120,g.baseline-18);assert.equal(v.q('.measurement-save').disabled,false);
  const snapshot=v.currentMeasurement();v.q('.measurement-save').fire('click');
  const stored=JSON.parse(items.get('ecg-measurements-v1'));assert.equal(stored.version,1);assert.equal(stored.measurements.length,1);
  const saved=stored.measurements[0];assert.equal(saved.recordId,'ptb-00003');assert.equal(saved.lead,'II');assert.deepEqual(saved.points,snapshot.points);assert.deepEqual(saved.result,snapshot.result);assert.deepEqual(saved.window,{start:0,duration:10});assert.ok(saved.id&&saved.savedAt);
  assert.equal(v.q('.measurement-save').disabled,true);assert.match(v.q('.measurement-save-status').textContent,/Сохранено/);
  v.q('.measurement-save').fire('click');assert.equal(JSON.parse(items.get('ecg-measurements-v1')).measurements.length,1);
  const handle=svg.querySelector('.mark-handle');v.scroll.fire('pointerdown',{target:handle,clientX:110,clientY:30});v.scroll.fire('pointermove',{clientX:115,clientY:25});v.scroll.fire('pointerup');assert.equal(v.q('.measurement-save').disabled,false);
  v.q('.ruler').fire('click');assert.equal(v.mode,'pan');assert.equal(v.markers.length,0);assert.equal(v.sheet.querySelectorAll('.mark').length,0);assert.equal(v.q('.measurement-bar').hidden,true);
  assert.deepEqual(JSON.parse(items.get('ecg-measurements-v1')),stored);
  v.q('.ruler').fire('click');assert.equal(v.sheet.querySelectorAll('.mark').length,0);tap(g.signalStart+100,g.baseline);tap(g.signalStart+120,g.baseline-18);
  v.q('.play').fire('click');assert.equal(v.markers.length,0);assert.equal(v.sheet.querySelectorAll('.mark').length,0);v.destroy();
  const next=setup(records[0]);assert.equal(next.markers.length,0);assert.deepEqual(JSON.parse(items.get('ecg-measurements-v1')),stored);next.destroy();
 }finally{if(originalStorage===undefined)delete globalThis.localStorage;else globalThis.localStorage=originalStorage;}
});

test('failed measurement saves preserve marks and stored data without showing success',()=>{
 const originalStorage=globalThis.localStorage;
 try{
  for(const raw of ['broken JSON','{"version":2,"measurements":[]}','{"version":1,"measurements":[]}']){
   let writes=0;globalThis.localStorage={getItem:()=>raw,setItem(){writes++;throw new Error('Quota exceeded');}};
   const v=setup(records[0]);v.q('.ruler').fire('click');const svg=v.svgFor('II'),g=svg._geometry;v.markers=[{x:g.signalStart+10,y:30,lead:'II'},{x:g.signalStart+30,y:20,lead:'II'}];v.drawMarkers();v.q('.measurement-save').fire('click');
   assert.equal(writes,raw.includes('"version":1')?1:0);assert.match(v.q('.measurement-save-status').textContent,/Не удалось/);assert.equal(v.q('.measurement-save').disabled,false);assert.equal(v.markers.length,2);v.destroy();
  }
 }finally{if(originalStorage===undefined)delete globalThis.localStorage;else globalThis.localStorage=originalStorage;}
});

test('mobile opens all twelve leads; zoom, expand/Escape and destroy remain usable',()=>{
 const v=setup(records[0],true);assert.equal(v.layout,'12x1');assert.equal(v.sheet.querySelectorAll('svg').length,12);v.setZoom(100);assert.equal(v.zoom,6);v.setZoom(.01);assert.equal(v.zoom,1);
 v.scroll.fire('dblclick');assert.equal(v.zoom,1);v.q('.screen-toggle').fire('click');assert.equal(v.host.classList.contains('expanded'),true);document.fire('keydown',{key:'Escape'});assert.equal(v.host.classList.contains('expanded'),false);
 const svg=v.svgFor('II');v.q('.play').fire('click');advance(v);v.pause();const elapsed=v.elapsed;
 v.q('.screen-toggle').fire('click');assert.equal(v.host.classList.contains('expanded'),true);assert.equal(v.q('.screen-toggle').getAttribute('aria-label'),'Выйти из полноэкранного просмотра');assert.equal(v.svgFor('II'),svg);assert.equal(v.elapsed,elapsed);
 v.q('.screen-toggle').fire('click');assert.equal(v.host.classList.contains('expanded'),false);assert.equal(v.q('.screen-toggle').getAttribute('aria-pressed'),'false');assert.equal(v.elapsed,elapsed);
 v.q('.play').fire('click');v.destroy();v.q('.play').fire('click');assert.equal(v.playing,false);assert.equal(frames.size,0);
});

test('mobile fullscreen single-lead reader keeps physical scale across windows and preserves viewer state on exit',()=>{
 const v=setup(records.find(r=>r.id==='ptb-00912'),true);
 v.setLayout('single','V3');v.scroll.clientWidth=370;v.scroll.clientHeight=600;v.applyZoom();
 const regularWidth=v.svgFor('V3').style.width;
 v.setExpanded(true);assert.equal(v.host.classList.contains('reading-mode'),true);
 const scale=()=>parseFloat(v.svgFor('V3').style.width)/v.svgFor('V3')._geometry.width;
 const readerScale=scale();assert.ok(readerScale>parseFloat(regularWidth)/v.svgFor('V3')._geometry.width);
 for(const [seconds,start]of [[3,0],[5,2],[8,1],[10,0]]){
  v.setWindow(seconds,start,{persist:false,resume:false});
  assert.equal(scale(),readerScale);
  const svg=v.svgFor('V3');assert.equal(parseFloat(svg.style.height)/svg._geometry.height,readerScale);
  if(seconds>3)assert.ok(parseFloat(v.sheet.style.width)>v.scroll.clientWidth,'long windows remain wide enough to pan');
 }
 v.setZoom(1.5);v.markers=[{lead:'V3',x:40,y:30},{lead:'V3',x:70,y:40}];v.drawMarkers();
 v.play();advance(v);const svg=v.svgFor('V3'),elapsed=v.elapsed,markers=structuredClone(v.markers),path=svg.querySelector('.ecg-trace').getAttribute('d');
 v.setExpanded(false);assert.equal(v.host.classList.contains('reading-mode'),false);assert.equal(v.zoom,1.5);
 assert.equal(v.svgFor('V3'),svg);assert.equal(v.elapsed,elapsed);assert.equal(v.playing,true);assert.deepEqual(v.markers,markers);assert.equal(svg.querySelector('.ecg-trace').getAttribute('d'),path);
 v.setExpanded(true);assert.ok(Math.abs(scale()-readerScale*1.5)<1e-12);v.destroy();
});

test('either point can be dragged in both axes by its handle or ruler line, updating mV and paper centimeters',()=>{
 const v=setup(records[0]);v.q('.ruler').fire('click');const svg=v.svgFor('II'),g=svg._geometry;
 for(const [x,y]of [[g.signalStart+20,g.baseline],[g.signalStart+40,g.baseline-20]]){
  v.scroll.fire('pointerdown',{target:svg,clientX:x,clientY:y});v.scroll.fire('pointerup',{target:svg,clientX:x,clientY:y});
 }
 const drag=(target,x,y)=>{
  v.scroll.fire('pointerdown',{target,clientX:g.signalStart+20,clientY:g.baseline});
  v.scroll.fire('pointermove',{target:v.scroll,clientX:x,clientY:y});
  v.scroll.fire('pointerup',{target:v.scroll,clientX:x,clientY:y});
 };
 drag(svg.querySelectorAll('.mark').find(n=>String(n.dataset.marker)==='0'),g.signalStart+10,g.baseline+10);
 assert.equal(v.markers.length,2);assert.equal(v.markers[0].x,g.signalStart+10);assert.equal(v.markers[0].y,g.baseline+10);
 assert.equal(v.q('.measured-time').textContent,'0,3 с');assert.equal(v.q('.measured-amplitude').textContent,'0,75 мВ (0,75 см)');
 drag(svg.querySelectorAll('.mark-handle').find(n=>String(n.dataset.marker)==='1'),g.signalStart+60,g.baseline+30);
 assert.equal(v.markers.length,2);assert.equal(v.q('.measured-time').textContent,'0,5 с');assert.equal(v.q('.measured-amplitude').textContent,'-0,5 мВ (0,5 см)');
 drag(svg.querySelectorAll('.mark-handle').find(n=>String(n.dataset.marker)==='0'),g.signalEnd+50,-100);
 assert.equal(v.markers[0].x,g.signalEnd);assert.equal(v.markers[0].y,0);assert.equal(v.markers[0].lead,'II');assert.equal(v.markers.length,2);
 v.setZoom(2);assert.match(v.q('.measured-amplitude').textContent,/мВ \(.* см\)/);v.destroy();
});

test('mobile coronary records show all leads and keep a relevant preferred lead',()=>{
 for(const record of records.filter(r=>r.profiles)){const v=setup(record,true);assert.equal(v.layout,'12x1');assert.equal(v.sheet.querySelectorAll('svg').length,12);assert.ok(record.profiles[v.lead]);v.host.querySelectorAll('[data-lead-choice]').find(b=>b.dataset.leadChoice===v.lead).fire('click');assert.equal(v.layout,'single');v.destroy();}
 for(const [id,lead]of [['ptb-00492','V2'],['ptb-00627','III'],['ptb-00827','III'],['ptb-00613','V5'],['ptb-01175','III'],['ptb-00941','V3'],['ptb-00765','V3'],['ptb-00912','V3']]){const v=setup(records.find(r=>r.id===id),true);assert.equal(v.lead,lead);assert.equal(v.sheet.querySelectorAll('svg').length,12);v.q('.layout').value='single';v.q('.layout').fire('change');assert.equal(v.sheet.querySelector('svg').dataset.lead,lead);v.destroy();}
});

test('autoplay starts and repeats all actual windows; measurement pauses and resumes playback',()=>{
 for(const record of records){
  const v=setup(record,false,{autoplay:true});assert.equal(v.playing,true);assert.equal(v.q('.repeat').checked,true);assert.equal(v.elapsed,0);
  advance(v);assert.ok(v.elapsed>0);
  v.q('.ruler').fire('click');assert.equal(v.playing,false);assert.equal(v.mode,'measure');assert.equal(v.elapsed,v.duration);
  for(const svg of v.sheet.querySelectorAll('svg'))assert.equal(+svg.querySelector('.reveal').getAttribute('width'),svg._geometry.width);
  v.q('.ruler').fire('click');assert.equal(v.playing,true);assert.equal(v.mode,'pan');
  for(let n=0;n<65;n++)advance(v);assert.equal(v.playing,true);assert.ok(v.elapsed<v.duration);v.destroy();assert.equal(frames.size,0);
 }
});

test('autoplay sleeps in hidden tabs, resumes on return, and respects manual pause',()=>{
 const v=setup(records[0],false,{autoplay:true});advance(v);const elapsed=v.elapsed;
 document.hidden=true;document.fire('visibilitychange');assert.equal(v.playing,false);assert.equal(frames.size,0);
 document.hidden=false;document.fire('visibilitychange');assert.equal(v.playing,true);assert.equal(v.elapsed,elapsed);
 v.q('.play').fire('click');document.hidden=true;document.fire('visibilitychange');document.hidden=false;document.fire('visibilitychange');assert.equal(v.playing,false);
 v.q('.ruler').fire('click');v.q('.ruler').fire('click');assert.equal(v.playing,false);
 v.q('.play').fire('click');v.host.querySelectorAll('[data-window]').find(b=>b.dataset.window==='3').fire('click');assert.equal(v.playing,true);assert.equal(v.duration,3);
 v.destroy();document.fire('visibilitychange');assert.equal(frames.size,0);
});

test('measurement controls return seconds and mV in every digital lead',()=>{
 for(const record of records){
  const v=setup(record);v.q('.ruler').fire('click');
  for(const lead of LEADS){
   v.layout='3x4';v.draw();const svg=v.svgFor(lead),g=svg._geometry;
   for(const [x,y] of [[g.signalStart+20,g.baseline],[g.signalStart+40,g.baseline-20]]){
    v.scroll.fire('pointerdown',{target:svg,clientX:x,clientY:y});v.scroll.fire('pointerup',{target:svg,clientX:x,clientY:y});
   }
   assert.match(v.q('.measurement-result').textContent,/0,2 с.*0,5 мВ/);
   assert.equal(v.q('.measurement-result').children.length,2);assert.equal(v.q('.fine-adjust'),null);assert.equal(v.q('.measurement-result').textContent.includes('точка'),false);
   v.setZoom(2);assert.match(v.q('.measurement-result').textContent,/0,2 с.*0,5 мВ/);v.setZoom(1);v.markers=[];
  }
  v.destroy();
 }
});
test('window/offset controls retain absolute source coordinates and invalidate old markers',()=>{
 const v=setup(records[0]);v.host.querySelectorAll('[data-window]').find(b=>b.dataset.window==='5').fire('click');assert.equal(v.window,5);assert.equal(v.duration,5);
 v.q('.window-start').value='2';v.q('.window-start').fire('input');assert.equal(v.start,2);assert.equal(v.svgFor('II')._signal.box[0],200);
 v.q('.ruler').fire('click');const svg=v.svgFor('II'),g=svg._geometry;
 for(const [x,y]of [[g.signalStart+20,g.baseline],[g.signalStart+40,g.baseline-20]]){v.scroll.fire('pointerdown',{target:svg,clientX:x,clientY:y});v.scroll.fire('pointerup',{target:svg,clientX:x,clientY:y});}
 assert.equal(v.q('.measured-time').textContent,'0,2 с');assert.equal(v.q('.measured-amplitude').textContent,'0,5 мВ (0,5 см)');
 v.host.querySelectorAll('[data-window]').find(b=>b.dataset.window==='8').fire('click');assert.equal(v.start,0);assert.equal(v.markers.length,0);assert.equal(v.q('.measured-time').textContent,'—');assert.equal(v.q('.measured-amplitude').textContent,'—');
 v.host.querySelectorAll('[data-lead-choice]').find(b=>b.dataset.leadChoice==='V6').fire('click');assert.equal(v.layout,'single');assert.equal(v.lead,'V6');assert.equal(v.q('.lead-picker').open,false);
 v.q('.layout').value='6x2';v.q('.layout').fire('change');assert.equal(v.layout,'6x2');assert.equal(v.sheet.querySelectorAll('svg').length,12);v.destroy();
});


test('automatic layout adapts to low landscape screens, preserves markers, and respects manual choices',()=>{
 const v=setup(records[0],true);assert.equal(v.layout,'12x1');
 const svg=v.sheet.querySelector('svg'),g=svg._geometry;
 v.q('.ruler').fire('click');v.scroll.fire('pointerdown',{target:svg,clientX:g.signalStart+20,clientY:g.baseline});v.scroll.fire('pointerup',{target:svg,clientX:g.signalStart+20,clientY:g.baseline});
 v.scroll.fire('pointerdown',{target:svg,clientX:g.signalStart+40,clientY:g.baseline-20});v.scroll.fire('pointerup',{target:svg,clientX:g.signalStart+40,clientY:g.baseline-20});
 const measured=v.q('.measured-amplitude').textContent;
 globalThis.matchMedia=query=>({matches:query.includes('max-width')||query.includes('orientation:landscape')});v.resize.callback();
 assert.equal(v.layout,'6x2');assert.equal(v.sheet.querySelectorAll('svg').length,12);assert.equal(v.markers.length,2);assert.equal(v.q('.measured-amplitude').textContent,measured);
 globalThis.matchMedia=query=>({matches:query.includes('max-width')});v.resize.callback();assert.equal(v.layout,'12x1');
 v.setLayout('3x4');globalThis.matchMedia=()=>({matches:true});v.resize.callback();assert.equal(v.layout,'3x4');v.destroy();
});

test('quick controls persist duration and speed across recordings and full view is one click away',()=>{
 const originalStorage=globalThis.localStorage,values=new Map();
 globalThis.localStorage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
 try{
  const v=setup(records[0],false,{autoplay:true});
  v.host.querySelectorAll('[data-window]').find(b=>b.dataset.window==='8').fire('click');
  v.q('.play-speed').value='2';v.q('.play-speed').fire('change');advance(v);
  for(const svg of v.sheet.querySelectorAll('svg'))assert.ok(+svg.querySelector('.reveal').getAttribute('width')<svg._geometry.width);
  v.q('.show-all').fire('click');assert.equal(v.playing,false);assert.equal(v.elapsed,v.duration);
  for(const svg of v.sheet.querySelectorAll('svg'))assert.equal(+svg.querySelector('.reveal').getAttribute('width'),svg._geometry.width);
  v.destroy();
  const patient=setup(records.find(r=>r.digital),true);assert.equal(patient.window,8);assert.equal(patient.speed,2);
  assert.ok(patient.q('.play-speed').closest('.viewer-settings')===patient.q('.viewer-settings'));
  patient.host.querySelectorAll('[data-window]').find(b=>b.dataset.window==='10').fire('click');assert.equal(patient.window,10);
  patient.destroy();
  const model=setup(records[0]);assert.equal(model.window,8);assert.equal(model.speed,2);model.destroy();
  values.set('ecg-playback-v1','{"window":-1,"speed":0}');const invalid=setup(records[0]);assert.equal(invalid.window,records[0].duration);assert.equal(invalid.speed,1);invalid.destroy();
  values.set('ecg-playback-v1','broken');const broken=setup(records[0]);assert.equal(broken.window,records[0].duration);broken.destroy();
 }finally{if(originalStorage===undefined)delete globalThis.localStorage;else globalThis.localStorage=originalStorage;}
});

test('changing duration and offset preserves physical grid scale, voltage height and baseline',()=>{
 for(const record of [records[0],records.find(r=>r.scenario==='av3'),records.find(r=>r.digital)])for(const layout of ['6x2','12x1']){
  const v=setup(record);v.setLayout(layout);v.scroll.clientWidth=layout==='12x1'?366:1100;v.scroll.clientHeight=580;v.applyZoom();
  const metrics=()=>{const svg=v.svgFor('II');return {x:parseFloat(svg.style.width)/svg._geometry.width,y:parseFloat(svg.style.height)/svg._geometry.height,height:parseFloat(svg.style.height),baseline:svg._geometry.baseline};};
  const original=metrics();
  for(const seconds of [3,8,5]){
   v.host.querySelectorAll('[data-window]').find(b=>+b.dataset.window===seconds).fire('click');
   const current=metrics();for(const key of ['x','y','height','baseline'])assert.ok(Math.abs(current[key]-original[key])<1e-10,`${record.id}/${layout}/${seconds}: ${key}`);
   assert.ok(Math.abs(current.x-current.y)<1e-10);
   assert.ok(parseFloat(v.sheet.style.width)<=v.scroll.clientWidth);
   v.q('.window-start').value=String(Math.max(0,record.duration-seconds));v.q('.window-start').fire('input');
   const shifted=metrics();for(const key of ['x','y','height','baseline'])assert.ok(Math.abs(shifted[key]-original[key])<1e-10,`${record.id}: offset changed ${key}`);
  }
  v.destroy();
 }
});

test('transient scrollbars during reconstruction do not shrink the grid scale',()=>{
 const v=setup(records[0],true);v.scroll.offsetWidth=390;v.scroll.offsetHeight=580;v.scroll.clientWidth=390;v.scroll.clientHeight=580;v.applyZoom();
 const height=parseFloat(v.svgFor('II').style.height);
 v.scroll.clientWidth=380;v.scroll.clientHeight=570;
 v.host.querySelectorAll('[data-window]').find(b=>b.dataset.window==='3').fire('click');
 assert.equal(parseFloat(v.svgFor('II').style.height),height);
 v.scroll.clientWidth=390;v.scroll.clientHeight=580;
 v.host.querySelectorAll('[data-window]').find(b=>b.dataset.window==='8').fire('click');
 assert.equal(parseFloat(v.svgFor('II').style.height),height);v.destroy();
});


test('wheel zoom needs no modifier, is scoped to ECG, normalizes deltas and keeps traces and measurements',()=>{
 const v=setup(records[0]),svg=v.svgFor('II'),trace=svg.querySelector('.ecg-trace').getAttribute('d'),elapsed=v.elapsed;
 assert.equal(v.q('.paper-zoom'),null);assert.equal(v.q('.plus'),null);assert.equal(v.q('.minus'),null);
 let prevented=false;v.scroll.fire('wheel',{deltaY:-120,preventDefault(){prevented=true;}});
 assert.equal(prevented,true);assert.ok(Math.abs(v.zoom-Math.exp(.24))<1e-12);
 const zoom=v.zoom;v.host.fire('wheel',{deltaY:-120});assert.equal(v.zoom,zoom);
 v.scroll.fire('wheel',{deltaY:120});assert.ok(Math.abs(v.zoom-1)<1e-12);
 v.scroll.fire('wheel',{deltaY:-3,deltaMode:1});assert.ok(Math.abs(v.zoom-Math.exp(.096))<1e-12);
 v.scroll.fire('dblclick');assert.equal(v.zoom,1);
 v.scroll.clientHeight=400;v.scroll.fire('wheel',{deltaY:-.12,deltaMode:2});assert.ok(Math.abs(v.zoom-Math.exp(.096))<1e-12);
 v.setZoom(6);v.scroll.fire('wheel',{deltaY:-1000});assert.equal(v.zoom,6);
 v.setZoom(.5);v.scroll.fire('wheel',{deltaY:1000});assert.equal(v.zoom,1);
 v.scroll.fire('wheel',{deltaY:NaN});assert.equal(v.zoom,1);
 v.scroll.fire('keydown',{key:'0'});assert.equal(v.zoom,1);
 assert.equal(svg.querySelector('.ecg-trace').getAttribute('d'),trace);assert.equal(v.elapsed,elapsed);v.destroy();
});

test('zoom out cannot shrink model or PTB-XL paper below the fitted baseline',()=>{
 for(const record of [records[0],records.find(r=>r.id==='ptb-00003')]){
  const v=setup(record),svg=v.svgFor('II');v.scroll.clientHeight=700;v.applyZoom();
  const baseline=[v.sheet.style.width,v.sheet.style.height,svg.style.width,svg.style.height],trace=svg.querySelector('.ecg-trace').getAttribute('d');
  for(let i=0;i<5;i++){v.scroll.fire('wheel',{deltaY:240,clientX:700,clientY:350,target:svg});v.scroll.fire('keydown',{key:'-'});}
  assert.equal(v.zoom,1);assert.deepEqual([v.sheet.style.width,v.sheet.style.height,svg.style.width,svg.style.height],baseline);
  v.setZoom(2);v.scroll.fire('pointerdown',{target:svg,pointerId:1,clientX:200,clientY:200});v.scroll.fire('pointerdown',{target:svg,pointerId:2,clientX:400,clientY:200});
  v.scroll.fire('pointermove',{pointerId:2,clientX:250,clientY:200});v.scroll.fire('pointercancel');
  assert.equal(v.zoom,1);assert.deepEqual([v.sheet.style.width,v.sheet.style.height,svg.style.width,svg.style.height],baseline);
  assert.deepEqual(v.panOffset,{x:0,y:0});assert.equal(v.scroll.scrollLeft,0);assert.equal(v.scroll.scrollTop,0);
  assert.equal(svg.querySelector('.ecg-trace').getAttribute('d'),trace);v.destroy();
 }
});

test('zoom preserves the hovered point in both coordinates when scroll space is available',()=>{
 const v=setup(records[0]),svg=v.svgFor('II');let call=0;
 svg.getBoundingClientRect=()=>call++===0?{left:100,top:50,width:400,height:200}:{left:50,top:25,width:800,height:400};
 v.scroll.clientWidth=500;v.scroll.clientHeight=300;v.scroll.scrollWidth=1200;v.scroll.scrollHeight=900;v.scroll.scrollLeft=200;v.scroll.scrollTop=100;
 v.setZoom(2,{x:220,y:110,element:svg});
 assert.equal(v.scroll.scrollLeft,270);assert.equal(v.scroll.scrollTop,135);
 // The point at 30% of each SVG dimension stays at (220,110) after scrolling.
 assert.equal(50-(270-200)+.3*800,220);assert.equal(25-(135-100)+.3*400,110);
 v.destroy();
});

test('touch pinch still scales the ECG after removing its zoom buttons',()=>{
 const v=setup(records[0],true),svg=v.svgFor('II');
 v.scroll.fire('pointerdown',{target:svg,pointerId:1,clientX:200,clientY:200});
 v.scroll.fire('pointerdown',{target:svg,pointerId:2,clientX:300,clientY:200});
 v.scroll.fire('pointermove',{pointerId:2,clientX:400,clientY:200});assert.equal(v.zoom,2);
 v.scroll.fire('pointercancel');assert.equal(v.pointers.size,0);v.destroy();
});

test('baseline paper stays fixed; zoom enables panning and returning to 100 percent restores its position',()=>{
 const v=setup(records[0]),svg=v.svgFor('II'),original=svg.querySelector('.ecg-trace').getAttribute('d');
 v.scroll.clientWidth=1100;v.scroll.clientHeight=700;v.sheet.offsetWidth=800;v.sheet.offsetHeight=600;
 let prevented=false;v.scroll.fire('pointerdown',{target:svg,clientX:200,clientY:200,preventDefault(){prevented=true;}});
 assert.equal(prevented,true);assert.equal(v.scroll.classList.contains('is-panning'),false);
 v.scroll.fire('pointermove',{target:v.scroll,clientX:280,clientY:150});
 assert.deepEqual(v.panOffset,{x:0,y:0});assert.equal(v.sheet.style.transform,'translate(0px, 0px)');assert.equal(v.q('.zoom-label'),null);
 v.scroll.fire('keydown',{key:'ArrowRight'});assert.equal(v.scroll.scrollLeft,0);
 assert.equal(svg.querySelector('.ecg-trace').getAttribute('d'),original);
 v.scroll.fire('pointerup');assert.equal(v.scroll.classList.contains('is-panning'),false);assert.equal(v.drag,null);
 v.setZoom(2);v.sheet.offsetWidth=2200;v.sheet.offsetHeight=1400;v.scroll.scrollLeft=100;v.scroll.scrollTop=100;
 v.scroll.fire('pointerdown',{target:svg,clientX:200,clientY:200});v.scroll.fire('pointermove',{clientX:120,clientY:150});v.scroll.fire('pointerup');
 assert.equal(v.scroll.scrollLeft,180);assert.equal(v.scroll.scrollTop,150);
 v.setZoom(1);assert.equal(v.scroll.scrollLeft,0);assert.equal(v.scroll.scrollTop,0);assert.deepEqual(v.panOffset,{x:0,y:0});
 v.scroll.fire('pointerdown',{target:svg,clientX:200,clientY:200});v.scroll.fire('pointermove',{clientX:300,clientY:300});v.scroll.fire('pointerup');
 assert.equal(v.scroll.scrollLeft,0);assert.equal(v.scroll.scrollTop,0);assert.deepEqual(v.panOffset,{x:0,y:0});
 v.setZoom(.75);v.scroll.fire('pointerdown',{target:svg,clientX:200,clientY:200});v.scroll.fire('pointermove',{clientX:300,clientY:300});v.scroll.fire('pointerup');
 assert.deepEqual(v.panOffset,{x:0,y:0});v.scroll.fire('dblclick');assert.equal(v.zoom,1);assert.equal(v.q('.zoom-label'),null);v.destroy();
});

test('repeated drags keep moving fitted paper after overflow reduces the inner viewport',()=>{
 const v=setup(records[0]),svg=v.svgFor('II'),trace=svg.querySelector('.ecg-trace').getAttribute('d');
 v.scroll.offsetWidth=1100;v.scroll.offsetHeight=700;v.scroll.clientWidth=1100;v.scroll.clientHeight=700;
 v.setZoom(1.25);v.panOffset={x:0,y:0};
 v.sheet.offsetWidth=1098;v.sheet.offsetHeight=698;
 const drag=(x,y,dx,dy)=>{v.scroll.fire('pointerdown',{target:svg,clientX:x,clientY:y});v.scroll.fire('pointermove',{clientX:x+dx,clientY:y+dy});v.scroll.fire('pointerup');};
 drag(200,200,80,50);assert.deepEqual(v.panOffset,{x:80,y:50});
 v.scroll.clientWidth=1085;v.scroll.clientHeight=685;
 drag(280,250,40,40);assert.deepEqual(v.panOffset,{x:120,y:90});
 drag(320,290,-80,-80);assert.deepEqual(v.panOffset,{x:40,y:10});
 assert.equal(v.pointers.size,0);assert.equal(v.scroll.classList.contains('is-panning'),false);
 assert.equal(svg.querySelector('.ecg-trace').getAttribute('d'),trace);v.destroy();
});

test('dragging enlarged paper scrolls both axes, ignores right clicks and cancels capture cleanly',()=>{
 const v=setup(records[0]),svg=v.svgFor('II');v.scroll.clientWidth=500;v.scroll.clientHeight=400;v.setZoom(2);v.panOffset={x:0,y:0};v.sheet.offsetWidth=1600;v.sheet.offsetHeight=1100;
 v.scroll.scrollLeft=250;v.scroll.scrollTop=150;
 v.scroll.fire('pointerdown',{target:svg,button:2});assert.equal(v.drag,undefined);
 v.scroll.fire('pointerdown',{target:svg,clientX:300,clientY:250});v.scroll.fire('pointermove',{clientX:180,clientY:170});
 assert.equal(v.scroll.scrollLeft,370);assert.equal(v.scroll.scrollTop,230);assert.deepEqual(v.panOffset,{x:0,y:0});
 v.scroll.fire('lostpointercapture');assert.equal(v.drag,null);assert.equal(v.pointers.size,0);assert.equal(v.scroll.classList.contains('is-panning'),false);
 v.scroll.fire('pointermove',{clientX:0,clientY:0});assert.equal(v.scroll.scrollLeft,370);v.destroy();
});

test('quiz reveals the full record including the late SSS escape, then restores the chosen window and offset',()=>{
 const v=setup(records.find(r=>r.id==='rhythm-sss'));v.setWindow(3,2);v.scroll.clientWidth=390;v.scroll.clientHeight=580;v.applyZoom();const metrics=()=>{const svg=v.svgFor('II');return [parseFloat(svg.style.width)/svg._geometry.width,parseFloat(svg.style.height)/svg._geometry.height,svg._geometry.baseline];};const before=metrics();
 v.beginQuiz();assert.equal(v.window,8);assert.equal(v.start,0);assert.equal(v.playing,false);assert.equal(v.elapsed,8);assert.equal(v.svgFor('II')._signal.box[2],800);assert.deepEqual(metrics(),before);assert.ok(v.host.querySelectorAll('[data-window]').every(b=>b.disabled));assert.equal(v.q('.window-start').disabled,true);
 v.beginQuiz();v.endQuiz();assert.equal(v.window,3);assert.equal(v.start,2);assert.equal(v.duration,3);assert.ok(v.host.querySelectorAll('[data-window]').every(b=>!b.disabled));assert.equal(v.q('.window-start').disabled,false);assert.deepEqual(metrics(),before);v.destroy();
});
test('quiz window is temporary even when playback speed is saved, and patient quizzes show ten seconds',()=>{
 const old=globalThis.localStorage,values=new Map([['ecg-playback-v1',JSON.stringify({window:5,speed:1})]]);globalThis.localStorage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
 try{const v=setup(records.find(r=>r.digital),true);v.beginQuiz();assert.equal(v.window,10);assert.equal(v.start,0);v.q('.play-speed').value='2';v.q('.play-speed').fire('change');assert.deepEqual(JSON.parse(values.get('ecg-playback-v1')),{window:5,speed:2});v.endQuiz();assert.equal(v.window,5);assert.equal(v.speed,2);v.destroy();const next=setup(records[0],true);assert.equal(next.window,5);assert.equal(next.speed,2);next.destroy();}finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old;}
});
