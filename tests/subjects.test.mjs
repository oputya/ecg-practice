import test from 'node:test';
import assert from 'node:assert/strict';
import {Element} from './dom-harness.mjs';
import {subjectsPage,mountSubjects} from '../dist/subjects.js';
function fixture(){const host=new Element();host.innerHTML=subjectsPage();globalThis.window={history:{replaceState(){}}};globalThis.matchMedia=()=>({matches:false});return host;}
test('subject rectangle expands for 750ms and an interrupted close cannot hide a reopened section',async()=>{
 const host=fixture(),card=host.querySelector('.subject-card'),body=card.querySelector('.subject-content'),button=card.querySelector('.subject-banner'),runs=[];
 card.getBoundingClientRect=()=>({height:body.hidden?184:338});
 card.animate=(frames,options)=>{let resolve,reject;const finished=new Promise((a,b)=>{resolve=a;reject=b;});const run={frames,options,finished,finish:resolve,cancel(){this.cancelled=true;reject(new Error('cancelled'));}};runs.push(run);return run;};
 const dispose=mountSubjects(host);button.fire('click');assert.equal(runs[0].options.duration,750);assert.equal(body.hidden,false);runs[0].finish();await Promise.resolve();
 button.fire('click');assert.equal(button.getAttribute('aria-expanded'),'false');assert.equal(body.hidden,false);
 button.fire('click');assert.equal(runs[1].cancelled,true);assert.equal(button.getAttribute('aria-expanded'),'true');runs[2].finish();await Promise.resolve();assert.equal(body.hidden,false);
 button.fire('click');runs[3].finish();await Promise.resolve();assert.equal(body.hidden,true);dispose();assert.equal(button.onclick,null);
});
test('reduced motion changes section state without starting the expansion animation',()=>{
 const host=fixture();globalThis.matchMedia=()=>({matches:true});host.querySelectorAll('.subject-card').forEach(card=>card.animate=()=>{throw new Error('animation should be disabled');});const dispose=mountSubjects(host),cards=host.querySelectorAll('.subject-card');cards[0].querySelector('.subject-banner').fire('click');cards[1].querySelector('.subject-banner').fire('click');assert.equal(cards[0].querySelector('.subject-content').hidden,true);assert.equal(cards[1].querySelector('.subject-content').hidden,false);dispose();
});

test('pharmacology shows three newest whole lessons and reveals earlier lessons without dropping tests',()=>{
 const host=fixture(),pharm=host.querySelector('#subject-content-pharmacology'),archive=pharm.querySelector('#pharmacology-previous'),toggle=pharm.querySelector('[data-previous-lessons]');
 const recent=pharm.querySelectorAll('.subject-lesson').filter(lesson=>!archive.querySelectorAll('.subject-lesson').includes(lesson));
 assert.deepEqual(recent.map(lesson=>lesson.querySelector('h3').getAttribute('id')),['group-lesson-11','group-lesson-12','group-lesson-13']);
 assert.equal(recent[2].querySelectorAll('[data-test-id]').length,3);assert.equal(recent[0].querySelectorAll('[data-test-id]').length,2);
 assert.notEqual(archive.getAttribute('hidden'),null);assert.equal(archive.querySelectorAll('.subject-lesson').length,4);
 archive.getBoundingClientRect=()=>({height:0});const dispose=mountSubjects(host);
 toggle.fire('click');assert.equal(archive.hidden,false);assert.equal(toggle.getAttribute('aria-expanded'),'true');
 toggle.fire('click');assert.equal(archive.hidden,true);assert.equal(toggle.getAttribute('aria-expanded'),'false');
 assert.equal(host.querySelector('#subject-content-pathological-anatomy').querySelector('[data-previous-lessons]'),null);
 dispose();assert.equal(toggle.onclick,null);
});
