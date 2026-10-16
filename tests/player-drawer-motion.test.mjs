import test from 'node:test';
import assert from 'node:assert/strict';
import {createPlayerDrawer} from '../dist/player-drawer-motion.js';

test('drawer reserves real intermediate height, reverses from there and ignores a stale close completion',async()=>{
 const controls=[];globalThis.matchMedia=query=>({matches:query.includes('min-width')});
 globalThis.getComputedStyle=()=>({marginTop:'4px',opacity:'.6'});
 let visualHeight=136;
 const menu={open:false,inert:false,animate(){},style:{},getBoundingClientRect:()=>({height:visualHeight})};
 const button={setAttribute(_key,value){this.expanded=value;}};
 globalThis.Motion={animateMini(_element,frames){let resolve;const control={finished:new Promise(r=>resolve=r),cancel(){visualHeight=136;},finish(){resolve();},frames};controls.push(control);return control;}};
 const drawer=createPlayerDrawer(menu,button);drawer.set(true);
 assert.deepEqual(controls[0].frames.height,['0px','136px']);assert.equal(menu.open,true);assert.equal(menu.inert,false);
 controls[0].finish();await new Promise(resolve=>setImmediate(resolve));
 drawer.set(false);assert.equal(button.expanded,'false');assert.equal(menu.open,true);assert.equal(menu.inert,true);
 visualHeight=52;drawer.set(true);assert.deepEqual(controls[2].frames.height,['52px','136px']);
 controls[1].finish();await new Promise(resolve=>setImmediate(resolve));assert.equal(menu.open,true);assert.equal(menu.inert,false);
 controls[2].finish();await new Promise(resolve=>setImmediate(resolve));assert.equal(menu.style.height,'');assert.equal(drawer.open,true);
 drawer.set(false);controls[3].finish();await new Promise(resolve=>setImmediate(resolve));assert.equal(menu.open,false);assert.equal(menu.inert,true);
 drawer.dispose();delete globalThis.Motion;
});

test('reduced motion and teardown finalize the native open state without leaving a hidden active drawer',()=>{
 globalThis.matchMedia=query=>({matches:query.includes('min-width')||query.includes('reduced-motion')});
 globalThis.Motion={animateMini(){throw new Error('Must not animate');}};
 const menu={open:false,animate(){},style:{}},button={setAttribute(){}};let layouts=0;
 const drawer=createPlayerDrawer(menu,button,{onLayout(){layouts++;}});
 drawer.set(true);assert.equal(menu.open,true);drawer.set(false);assert.equal(menu.open,false);
 drawer.set(true);drawer.dispose();assert.equal(menu.open,false);assert.equal(menu.inert,true);assert.equal(layouts,4);
 delete globalThis.Motion;
});
