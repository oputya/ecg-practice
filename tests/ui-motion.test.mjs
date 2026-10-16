import test from 'node:test';
import assert from 'node:assert/strict';
import {animateElement,motionAllowed,prepareSidebarMotion,prepareListMotion,installMotion} from '../dist/ui-motion.js';

test('interrupted Motion restores owned styles and stale completion cannot clear the new transition',async()=>{
 const calls=[];globalThis.matchMedia=()=>({matches:false});
 globalThis.Motion={animateMini(element,keyframes,options){let finish;const finished=new Promise(resolve=>finish=resolve);const control={finished,cancel(){this.cancelled=true;},finish};calls.push({element,keyframes,options,control});return control;}};
 const element={animate(){},style:{transform:'',width:'140px'}};
 const first=animateElement(element,{transform:['translateX(30px)','translateX(0px)'],width:['100px','140px']});
 element.style.transform='translateX(15px)';
 const second=animateElement(element,{transform:['translateX(15px)','translateX(0px)']});
 assert.equal(calls[0].control.cancelled,true);await first.finished;
 element.style.transform='translateX(7px)';calls[0].control.finish();await Promise.resolve();
 assert.equal(element.style.transform,'translateX(7px)');
 calls[1].control.finish();await second.finished;assert.equal(element.style.transform,'');assert.equal(element.style.width,'140px');
 assert.deepEqual(calls[1].options.ease,[.16,1,.3,1]);
});

test('sidebar reversal captures the visual position before cancellation and targets the new CSS position',async()=>{
 const calls=[];globalThis.Motion={animateMini(element,keyframes){const result={finished:new Promise(()=>{}),cancel(){element.visual=element.target;}};calls.push(keyframes);return result;}};
 globalThis.getComputedStyle=element=>({transform:element.visual});globalThis.matchMedia=()=>({matches:false});
 const sidebar={animate(){},style:{},visual:'matrix(1,0,0,1,0,0)',target:'matrix(1,0,0,1,360,0)'};
 let commit=prepareSidebarMotion(sidebar);sidebar.visual=sidebar.target;const first=commit();
 sidebar.visual='matrix(1,0,0,1,170,0)';commit=prepareSidebarMotion(sidebar);sidebar.visual='matrix(1,0,0,1,0,0)';const second=commit();
 assert.deepEqual(calls[1].transform,['matrix(1,0,0,1,170,0)','matrix(1,0,0,1,0,0)']);first.cancel();second.cancel();await second.finished;
});

test('reduced motion cancels live transitions; unavailable Motion falls back without changing visibility or starting clocks',async()=>{
 let change,cancels=0;const query={matches:false,addEventListener(_type,listener){change=listener;}};globalThis.matchMedia=()=>query;
 globalThis.Motion={animateMini(){return {finished:new Promise(()=>{}),cancel(){cancels++;}};}};
 const doc={documentElement:{classList:{add(){}}},addEventListener(){}};installMotion(doc);
 const element={animate(){},style:{}};const animation=animateElement(element,{transform:['translateY(8px)','translateY(0px)']});
 // The preference object is the live MediaQueryList in a browser.
 query.matches=true;change();assert.equal(cancels,1);await animation.finished;
 // Start no new animation under the changed preference.
 assert.equal(motionAllowed(element),false);await animateElement(element,{opacity:[0,1]}).finished;
 assert.equal(cancels,1);await animation.finished;
 assert.equal(typeof change,'function');
 delete globalThis.Motion;assert.equal(motionAllowed(element),false);await animateElement(element,{opacity:[0,1]}).finished;
});

test('filtered lists animate from the visible height and clean up after rapid replacements',async()=>{
 const calls=[];let height=400;globalThis.matchMedia=()=>({matches:false});
 globalThis.Motion={animateMini(element,frames){let finish;const control={finished:new Promise(resolve=>finish=resolve),cancel(){},finish};calls.push({frames,control});return control;}};
 const list={animate(){},style:{},getBoundingClientRect:()=>({height})};
 let commit=prepareListMotion(list);height=200;const first=commit();assert.deepEqual(calls[0].frames.height,['400px','200px']);
 height=280;commit=prepareListMotion(list);height=90;const second=commit();assert.deepEqual(calls[1].frames.height,['280px','90px']);
 await first.finished;list.style.height='160px';calls[0].control.finish();await Promise.resolve();assert.equal(list.style.height,'160px');
 calls[1].control.finish();await second.finished;assert.equal(list.style.height,'');assert.equal(list.style.opacity,'');assert.equal(list.style.transform,'');
 delete globalThis.Motion;
});
