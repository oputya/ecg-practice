import test from 'node:test';
import assert from 'node:assert/strict';
import {Element,setup,frames} from './dom-harness.mjs';
import {buildHeartCase} from '../dist/dev-heart/constructor-model.js';
import {mountHeartConstructor} from '../dist/dev-heart/constructor.js';
import {CONSTRUCTOR_STORAGE_KEY} from '../dist/dev-heart/constructor-store.js';

// Extend only this test process's offline fixture with the HTML semantics used
// by the editor. This does not test CSS, WebGL, network access or browser layout.
function editorDom(){
 const html=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML'),matches=Element.prototype.matches;
 Element.prototype.matches=function(selector){
  const attribute=/^\[([^=\]]+)(?:="([^"]*)")?\]$/.exec(selector);
  if(attribute)return attribute[2]===undefined?this.getAttribute(attribute[1])!==null:this.getAttribute(attribute[1])===attribute[2];
  if(/^[\w-]+$/.test(selector))return this.tagName.toLowerCase()===selector.toLowerCase();
  return matches.call(this,selector);
 };
 Object.defineProperty(Element.prototype,'innerHTML',{...html,set(value){html.set.call(this,value);const visit=el=>{el.tagName=el.tagName.toUpperCase();for(const child of el.children)visit(child);};visit(this);}});
 Object.defineProperty(Element.prototype,'firstChild',{configurable:true,get(){if(this._text){const owner=this;return {nodeType:3,get textContent(){return owner._text;},set textContent(value){owner._text=String(value);}};}return this.children[0]??null;}});
 Element.prototype.replaceChildren=function(...children){this.textContent='';this.append(...children);};
 const unused=setup(buildHeartCase().record);unused.destroy();
 document.head=new Element('head');document.append(document.head);
 document.head.append=function(...els){Element.prototype.append.apply(this,els);for(const el of els)queueMicrotask(()=>el.onload?.());};
}
function flushEdits(){for(const [id,callback]of [...frames]){frames.delete(id);callback(performance.now());}}

test('mounted editor selects individual valves, pairs controls, saves/reopens cases and follows the ECG clock without anatomy',async()=>{
 const originals={fetch:globalThis.fetch,localStorage:globalThis.localStorage},values=new Map();
 globalThis.localStorage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)};
 globalThis.fetch=async()=>{throw Error('Anatomy unavailable in offline editor test');};
 let close;
 try{
  editorDom();close=await mountHeartConstructor({});let dialog=document.querySelector('dialog'),q=selector=>dialog.querySelector(selector);
  assert.match(q('.hc-heart-error').textContent,/offline editor test/);
  const valveFields=dialog.querySelectorAll('[data-hc-param]').filter(el=>/Stenosis|Regurgitation/.test(el.dataset.hcParam));assert.equal(valveFields.length,16);
  assert.equal(dialog.querySelectorAll('[data-hc-mm]').length,4);assert.ok(dialog.querySelectorAll('[data-hc-mm]').every(el=>el.disabled),'mm input waits for anatomy and worker support');
  const structure=q('[data-hc-structure]');structure.value='valve-mitral';structure.fire('change');
  const shown=()=>dialog.querySelectorAll('[data-hc-group]').filter(el=>!el.hidden).map(el=>el.dataset.hcGroup);assert.deepEqual(shown(),['valve-mitral']);
  const pair=valveFields.filter(el=>el.dataset.hcParam==='mitralRegurgitation'),input=pair.find(el=>el.getAttribute('type')==='number');
  input.value='.7';dialog.fire('input',{target:input});flushEdits();assert.ok(pair.every(el=>Number(el.value)===.7));
  const stored=()=>JSON.parse(values.get(CONSTRUCTOR_STORAGE_KEY));assert.equal(stored().cases[0].parameters.mitralRegurgitation,.7);const savedValue=values.get(CONSTRUCTOR_STORAGE_KEY);
  input.value='';dialog.fire('input',{target:input});flushEdits();assert.equal(q('[data-hc-save]').disabled,true);assert.equal(values.get(CONSTRUCTOR_STORAGE_KEY),savedValue);
  input.value='.7';dialog.fire('input',{target:input});flushEdits();assert.equal(q('[data-hc-save]').disabled,false);
  q('[data-hc-heart]').fire('click');assert.equal(q('.hc-heart').hidden,true);
  const time=buildHeartCase().reference.ventricles[0].start+.14,position=q('.play-position');position.value=String(time/8*1000);position.fire('input');
  assert.match(q('[data-hc-valve-state="mitral"]').textContent,/Неполное смыкание/);assert.equal(q('[data-hc-clock]').textContent,time.toFixed(2).replace('.',',')+' с');
  const firstId=stored().activeId;q('[data-hc-new]').fire('click');assert.equal(stored().cases.length,2);assert.equal(stored().cases[1].parameters.mitralRegurgitation,0);
  q('[data-hc-case]').value=firstId;q('[data-hc-case]').fire('change');assert.equal(Number(q('#hc-mitralRegurgitation').value),.7);
  close();assert.equal(document.querySelector('dialog'),null);assert.equal(frames.size,0);
  close=await mountHeartConstructor({});dialog=document.querySelector('dialog');assert.equal(Number(q('#hc-mitralRegurgitation').value),.7);
  const reopenedStructure=q('[data-hc-structure]');reopenedStructure.value='valves';reopenedStructure.fire('change');assert.deepEqual(shown(),['valve-tricuspid','valve-mitral','valve-pulmonary','valve-aortic']);
  assert.equal(stored().cases[0].parameters.aorticStenosis,0);
  reopenedStructure.value='lv';reopenedStructure.fire('change');assert.deepEqual(shown(),['myocardium']);assert.equal(q('[data-hc-field="rvCavityScale"]').hidden,true);assert.equal(q('[data-hc-field="lvCavityScale"]').hidden,false);
  const cavity=q('#hc-lvCavityScale'),beforePending=values.get(CONSTRUCTOR_STORAGE_KEY);cavity.value='105';dialog.fire('input',{target:cavity});flushEdits();
  assert.match(q('[data-hc-applied]').textContent,/Ожидается расчёт/);assert.equal(values.get(CONSTRUCTOR_STORAGE_KEY),beforePending,'geometry-dependent edits cannot replace the saved case without anatomy');
  cavity.value='100';dialog.fire('input',{target:cavity});flushEdits();assert.equal(stored().cases[0].parameters.lvCavityScale,1);assert.equal(stored().cases[0].parameters.mitralRegurgitation,.7);
 }finally{close?.();for(const [key,value]of Object.entries(originals))if(value===undefined)delete globalThis[key];else globalThis[key]=value;}
});
