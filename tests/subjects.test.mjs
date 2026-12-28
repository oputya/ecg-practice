import test from 'node:test';
import assert from 'node:assert/strict';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';
import {icon} from '../dist/icons.js';
import {Element} from './dom-harness.mjs';
import {subjectsPage,mountSubjects} from '../dist/subjects.js';
function fixture(){const host=new Element();host.innerHTML=subjectsPage();globalThis.window={history:{replaceState(){}}};globalThis.matchMedia=()=>({matches:false});return host;}
test('pharmacology topics keep lessons and finals together, with each test reachable once',()=>{
 const host=fixture(),pharm=host.querySelector('#subject-content-pharmacology');
 const expected={hts:[14,15,16,17],synaptic:[10,11,12,13],hormones:[8,9]};
 for(const [id,numbers] of Object.entries(expected)){
  const panel=pharm.querySelector('#panel-'+id);
  assert.deepEqual(panel.querySelectorAll('h3').map(h=>h.id),numbers.map(n=>'group-lesson-'+n));
 }
 assert.equal(pharm.querySelector('#panel-hts').querySelectorAll('[data-test-id]').length,8);
 assert.equal(pharm.querySelector('#panel-lesson-7').querySelectorAll('[data-test-id]').length,2);
 const ids=pharm.querySelectorAll('[data-test-id]').map(el=>el.dataset.testId);
 assert.deepEqual(ids.sort(),subjectTestCatalog.filter(t=>t.subject==='pharmacology').map(t=>t.id).sort());
 assert.equal(pharm.querySelector('#topic-hts').getAttribute('aria-pressed'),'true');
});
test('topic switches are independent and every pathology test is directly accessible',()=>{
 const host=fixture(),dispose=mountSubjects(host);
 const anatomy=host.querySelector('#subject-content-pathological-anatomy');
 const tabs=anatomy.querySelectorAll('.topic-picker button');
 assert.deepEqual(tabs.map(tab=>tab.id),['topic-colloquium-1','topic-colloquium-2','topic-colloquium-3','topic-path-final']);
 assert.equal(tabs[0].getAttribute('aria-pressed'),'true');
 const ids=[];
 for(const tab of tabs){
  tab.fire('click');
  for(const other of tabs){
   const panel=anatomy.querySelector('#'+other.getAttribute('aria-controls'));
   assert.equal(other.getAttribute('aria-pressed'),String(other===tab));
   assert.equal(panel.hidden??(panel.getAttribute('hidden')!==null),other!==tab);
   if(other===tab)ids.push(...panel.querySelectorAll('[data-test-id]').map(b=>b.dataset.testId));
  }
 }
 assert.deepEqual(ids.sort(),subjectTestCatalog.filter(t=>t.subject==='pathological-anatomy').map(t=>t.id).sort());
 assert.equal(host.querySelector('#topic-hts').getAttribute('aria-pressed'),'true');
 host.querySelector('#topic-hormones').fire('click');
 assert.equal(host.querySelector('#panel-hts').hidden,true);
 assert.equal(host.querySelector('#panel-hormones').hidden,false);
 assert.equal(host.querySelector('#panel-path-final').hidden,false);
 dispose();assert.ok(tabs.every(tab=>tab.onclick===null));
});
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

test('graphic practice uses the question mark throughout the subject catalog',()=>{
 const html=subjectsPage();
 assert.ok(!html.includes(icon('activity')));
 assert.equal(html.split(icon('question')).length-1,subjectTestCatalog.filter(t=>t.kind==='graphic').length);
});
