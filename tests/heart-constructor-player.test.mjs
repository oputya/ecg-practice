import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,advance,frames} from './dom-harness.mjs';
import {buildHeartCase} from '../dist/dev-heart/constructor-model.js';
import {heartFrame} from '../dist/dev-heart/state.js';
test('constructor uses the real viewer clock, full signal, paused cursor, slow speeds and finite playback',()=>{
 const old=globalThis.localStorage,writes=[];globalThis.localStorage={getItem:()=>null,setItem:(...args)=>writes.push(args)};
 try{
  const c=buildHeartCase(),v=setup(c.record,false,{autoplay:false,speeds:[.1,.25,.5,1,2],repeat:false,fullSignal:true,persistentCursor:true,persistPlaybackPreferences:false});
  const svg=v.sheet.querySelectorAll('svg').find(el=>el.dataset.lead==='II'),path=svg.querySelector('.ecg-trace').getAttribute('d'),seen=[];v.subscribePlayback(s=>seen.push(s));
  v.seekPlayback(.5);assert.equal(svg.querySelector('.reveal').getAttribute('width'),String(svg._geometry.width));assert.equal(svg.querySelector('.playhead').style.display,'');
  assert.deepEqual(v.q('.play-speed').querySelectorAll('option').map(o=>Number(o.value)),[.1,.25,.5,1,2]);
  v.setPlaybackSpeed(.1);v.play();advance(v,100);assert.ok(Math.abs(seen.at(-1).time-.51)<1e-12);assert.equal(heartFrame(c.reference,seen.at(-1).time).contraction[2],0);
  v.setPlaybackSpeed(1);advance(v,100);advance(v,100);assert.ok(Math.abs(seen.at(-1).time-.71)<1e-12);assert.ok(heartFrame(c.reference,seen.at(-1).time).contraction[2]>.9);
  v.pause();assert.equal(v.playing,false);assert.equal(svg.querySelector('.playhead').style.display,'');assert.equal(svg.querySelector('.ecg-trace').getAttribute('d'),path);
  v.seekPlayback(7.99);v.play();advance(v,100);assert.equal(v.elapsed,8);assert.equal(v.playing,false);assert.equal(v.q('.repeat').checked,false);assert.equal(writes.length,0);
  v.destroy();assert.equal(frames.size,0);
 }finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old;}
});
