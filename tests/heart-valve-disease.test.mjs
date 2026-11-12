import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_VALVE_DISEASE,DEFAULT_VALVE_CONTROLS,VALVE_IDS,normalizeValveDisease,valveDiseaseFromParameters,valveDiseaseOpening,valveDiseaseFrame,describeValveDiseaseMechanics} from '../dist/dev-heart/valve-disease.js';
import {createHeartState,heartFrame,describeHeartMechanics} from '../dist/dev-heart/state.js';
import {VALVES,leafletPoint} from '../dist/dev-heart/valves.js';
import {buildHeartCase,normalizeHeartParameters} from '../dist/dev-heart/constructor-model.js';
import {readHeartCases,writeHeartCases,newHeartCase,CONSTRUCTOR_STORAGE_KEY} from '../dist/dev-heart/constructor-store.js';
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
test('independent valve restrictions and residual gaps have exact zero/default and explicit invalid input',()=>{
 assert.ok(Object.isFrozen(DEFAULT_VALVE_DISEASE)&&Object.values(DEFAULT_VALVE_DISEASE).every(Object.isFrozen));
 for(const opening of [0,.1,.4,.8,1])assert.equal(valveDiseaseOpening(opening,{}).opening,opening);
 assert.equal(valveDiseaseOpening(0,{stenosis:1}).opening,0);assert.ok(Math.abs(valveDiseaseOpening(1,{stenosis:1}).opening-.15)<1e-12);
 assert.equal(valveDiseaseOpening(0,{regurgitation:1}).opening,.12);assert.equal(valveDiseaseOpening(1,{regurgitation:1}).opening,1);
 for(const s of [0,.5,1])for(const r of [0,.5,1])for(const o of [0,.25,.5,.75,1]){const p=valveDiseaseOpening(o,{stenosis:s,regurgitation:r});assert.ok(p.minimum<p.maximum);assert.ok(p.opening>=0&&p.opening<=1);}
 for(const input of [{unknown:{}},{mitral:[]},{mitral:null},{aortic:{wrong:1}},{pulmonary:{stenosis:NaN}},{mitral:{regurgitation:null}},{mitral:{regurgitation:-1}},{tricuspid:{stenosis:'1'}}])assert.throws(()=>normalizeValveDisease(input));
 const state=createHeartState(),before=state.valves.slice();assert.throws(()=>valveDiseaseFrame(null,0,{aortic:{stenosis:2}},state));assert.deepEqual(state.valves,before);
});
test('constructor valve parameters round-trip independently, migrate old cases, reset to normal and preserve explicit electrical inputs',()=>{
 const parameters={mitralRegurgitation:.7,aorticStenosis:.8,tricuspidStenosis:.2,pulmonaryRegurgitation:.1},c=buildHeartCase(parameters),normal=buildHeartCase();
 assert.deepEqual(c.signal.samples,normal.signal.samples);assert.deepEqual(c.reference,normal.reference);assert.equal(c.valveDisease.mitral.regurgitation,.7);assert.equal(c.valveDisease.aortic.stenosis,.8);assert.ok(c.issues.some(i=>i.code==='valves'));
 const values=new Map(),storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)},one=newHeartCase('one'),two=newHeartCase('two');Object.assign(one.parameters,parameters);writeHeartCases(storage,[one,two],'one');
 const restored=readHeartCases(storage);for(const [key,value]of Object.entries(parameters)){assert.equal(restored.cases[0].parameters[key],value);assert.equal(restored.cases[1].parameters[key],0);}
 const raw=JSON.parse(values.get(CONSTRUCTOR_STORAGE_KEY));for(const item of raw.cases)for(const key of Object.keys(DEFAULT_VALVE_CONTROLS))delete item.parameters[key];values.set(CONSTRUCTOR_STORAGE_KEY,JSON.stringify(raw));for(const item of readHeartCases(storage).cases)assert.ok(Object.keys(DEFAULT_VALVE_CONTROLS).every(key=>item.parameters[key]===0));
 for(const value of [null,NaN,'0.5',-1,2])assert.throws(()=>normalizeHeartParameters({mitralRegurgitation:value}),RangeError);
 assert.throws(()=>valveDiseaseFromParameters({mitralRegurgitation:null}),RangeError);assert.throws(()=>valveDiseaseFromParameters(null),TypeError);
});
test('valve disease uses actual QRS-driven phases, keeps electrical/contractile events, and resets reused state',()=>{
 const diseases={mitral:{regurgitation:.7},aortic:{stenosis:.8}},out=createHeartState();
 for(const parameters of [{},{avBlock:'mobitz1'},{avBlock:'complete'},{rhythm:'af',heartRate:100},{rhythm:'flutter'},{bundle:'lbbb',qrs:150}]){
  const {reference}=buildHeartCase(parameters);
  for(let t=0;t<8;t+=.017){const normal=heartFrame(reference,t),changed=valveDiseaseFrame(reference,t,diseases,out);
   assert.deepEqual(changed.contraction,normal.contraction);assert.deepEqual(changed.activity,normal.activity);assert.deepEqual(changed.jitter,normal.jitter);assert.equal(changed.stage,normal.stage);assert.equal(changed.blocked,normal.blocked);
   assert.equal(changed.valves[0],normal.valves[0]);assert.equal(changed.valves[2],normal.valves[2]);assert.ok(Math.abs(changed.valves[1]-valveDiseaseOpening(normal.valves[1],diseases.mitral).opening)<1e-7);assert.ok(Math.abs(changed.valves[3]-valveDiseaseOpening(normal.valves[3],diseases.aortic).opening)<1e-7);
   if(normal.cycle[1].startsWith('isovolumetric')){assert.equal(changed.cycle[1],'leaky-transition');assert.match(describeValveDiseaseMechanics(changed).phase,/неполном смыкании/);}
  }
  const reset=valveDiseaseFrame(reference,.7,{},out),normal=heartFrame(reference,.7);assert.deepEqual(reset.valves,normal.valves);assert.equal(reset.valveDisease,null);assert.deepEqual(describeValveDiseaseMechanics(reset),describeHeartMechanics(normal));
 }
 const silent=buildHeartCase({rhythm:'asystole'}).reference,poses=[0,.5,2,7].map(t=>valveDiseaseFrame(silent,t,diseases));for(const state of poses){assert.deepEqual(state.valves,poses[0].valves);assert.ok(state.contraction.every(v=>v===0));assert.ok(state.activity.every(v=>v===0));assert.equal(state.valveMode,'static');assert.equal(state.valveDisease.flowCalculated,false);}
 assert.equal(valveDiseaseFrame(null,1,diseases).valveDisease,null);
});
test('existing thin leaflet morph retains all insertions while limiting opening and showing a real coaptation gap',()=>{
 for(let i=0;i<VALVES.length;i++){const v=VALVES[i];assert.equal(v.id,VALVE_IDS[i]);const maximum=valveDiseaseOpening(1,{stenosis:1}).opening;
  for(let leaf=0;leaf<v.cusps;leaf++)for(const u of [.2,.5,.8]){
   for(const opening of [0,.12,maximum,1])assert.ok(distance(leafletPoint(v,leaf,u,0,opening),leafletPoint(v,leaf,u,0,0))<1e-12,'hinge remains attached');
   const closed=leafletPoint(v,leaf,u,1,0),open=leafletPoint(v,leaf,u,1,1),restricted=leafletPoint(v,leaf,u,1,maximum);assert.ok(Math.abs(distance(closed,restricted)/distance(closed,open)-maximum)<1e-9,'same morph preserves leaflet/chord correspondence');
  }
 }
 const mitral=VALVES.find(v=>v.id==='mitral'),gap=valveDiseaseOpening(0,{regurgitation:1}).opening;
 for(const u of [.25,.5,.75]){assert.ok(distance(leafletPoint(mitral,0,u,1,0),leafletPoint(mitral,1,1-u,1,0))<1e-12);assert.ok(distance(leafletPoint(mitral,0,u,1,gap),leafletPoint(mitral,1,1-u,1,gap))>.01);}
});
