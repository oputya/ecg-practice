import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createDimensionMap,createDimensionModel,mapDimensionMesh,measureVentricularDimensions,dimensionMeshDiagnostics} from '../dist/dev-heart/dimensions.js';
import {createLvWallField,createRvWallField} from '../dist/dev-heart/pathology.js';
import {createValveGeometry} from '../dist/dev-heart/valves.js';
import {createConductionGeometry} from '../dist/dev-heart/paths.js';
import {appendAccessoryPath} from '../dist/dev-heart/accessory-path.js';
import {buildSectionMesh} from '../dist/dev-heart/section-mesh.js';
import {sectionPlane} from '../dist/dev-heart/section.js';
import {deformBodyPositions} from '../dist/dev-heart/deformation.js';
import {HeartRenderer} from '../dist/dev-heart/renderer.js';
import {buildHeartCase,DEFAULT_HEART_PARAMETERS} from '../dist/dev-heart/constructor-model.js';
import {readHeartCases,writeHeartCases,newHeartCase,CONSTRUCTOR_STORAGE_KEY} from '../dist/dev-heart/constructor-store.js';

const close=(a,b,tolerance=2e-6)=>{assert.equal(a.length,b.length);for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-b[i])<tolerance,`${i}: ${a[i]} versus ${b[i]}`);};
async function source(){
 const metadata=JSON.parse(await readFile(new URL('../dist/dev-heart/anatomy.json',import.meta.url),'utf8')),data=gunzipSync(await readFile(new URL('../dist/dev-heart/anatomy.bin.gz',import.meta.url))),buffer=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),meshes={};
 for(const [name,l]of Object.entries(metadata.layers))meshes[name]={vertices:new Float32Array(buffer,l.vertexOffset,l.vertexFloats),indices:new Uint32Array(buffer,l.indexOffset,l.indexCount)};
 return {meshes,metadata,centers:metadata.centers};
}
test('cavity and wall dimensions are independent; invalid and unsupported inputs are explicit',()=>{
 const field={sample:p=>({valid:true,support:1,wallThickness:.2,innerRadius:1,outerRadius:1.2,wallDepth:(Math.hypot(...p)-1)/.2,axial:.5,radialDirection:p.map(x=>x/Math.hypot(...p))})};
 const cavity=createDimensionMap({}, {lvCavityScale:1.1},{lv:field});close(cavity.point([1,0,0]),[1.1,0,0]);close(cavity.point([1.2,0,0]),[1.3,0,0]);
 const wall=createDimensionMap({}, {lvWallScale:1.25},{lv:field});close(wall.point([1,0,0]),[1,0,0]);close(wall.point([1.2,0,0]),[1.25,0,0]);
 assert.deepEqual(wall.point([3,0,0]),[3,0,0]);
 const unsupported=createDimensionMap({}, {lvWallScale:1.25},{lv:{sample:()=>({valid:false})}});assert.deepEqual(unsupported.point([1,0,0]),[1,0,0]);
 assert.throws(()=>createDimensionMap({}, {lvWallScale:NaN}),RangeError);assert.throws(()=>createDimensionMap({}, {rvCavityScale:2}),RangeError);
 const mesh={vertices:new Float32Array([0,0,0,0,0,1,1,0,0,3,-1,0, 1,0,0,0,0,1,1,0,0,3,-1,0, 0,1,0,0,0,1,1,0,0,3,-1,0]),indices:new Uint32Array([0,1,2])};
 assert.throws(()=>mapDimensionMesh(mesh,{identity:false,point:p=>[-p[0],p[1],p[2]]}),/деформирует/);
});
test('source atlas dimension map preserves immutable buffers, finite normals, attachments, and hollow moving sections',async()=>{
 const anatomy=await source(),before=Object.fromEntries(Object.entries(anatomy.meshes).map(([name,mesh])=>[name,mesh.vertices.slice()])),fields={lv:createLvWallField(anatomy),rv:createRvWallField(anatomy)};
 assert.equal(createDimensionModel(anatomy,{},fields),anatomy);
 const measurements=Object.fromEntries(Object.entries(fields).map(([name,field])=>[name,measureVentricularDimensions(anatomy,field)]));
 for(const m of Object.values(measurements)){assert.ok(m.supportedRays>100);assert.ok(m.supportedRays<m.totalRays);assert.ok(m.diameterMm>30&&m.diameterMm<80);assert.ok(m.wallMm>1&&m.wallMm<20);}
 assert.throws(()=>createDimensionModel(anatomy,{lvCavityScale:1.1,lvWallScale:1.2,rvWallScale:1.1},fields),/деформирует/,'a folded source triangle must reject the whole edit');
 const parameters={lvCavityScale:1.05,lvWallScale:1.1,rvWallScale:1.05},derived=createDimensionModel(anatomy,parameters,fields),map=derived.dimensionMap;
 let moved=0;for(const [name,mesh]of Object.entries(derived.meshes)){
  assert.equal(mesh.indices,anatomy.meshes[name].indices);assert.deepEqual(anatomy.meshes[name].vertices,before[name]);
  assert.equal(dimensionMeshDiagnostics(anatomy.meshes[name],mesh).folded,0);
  for(let i=0;i<mesh.vertices.length;i+=12){const p=map.point(Array.from(before[name].subarray(i,i+3)));close(Array.from(mesh.vertices.subarray(i,i+3)),p);if(Math.hypot(...p.map((x,k)=>x-before[name][i+k]))>1e-6)moved++;for(let k=6;k<12;k++)assert.equal(mesh.vertices[i+k],before[name][i+k]);}
  assert.ok(mesh.vertices.every(Number.isFinite));
 }assert.ok(moved>10000);
 const valves=createValveGeometry(anatomy),mappedValves=mapDimensionMesh(valves,map),paths=createConductionGeometry(anatomy),mappedPaths=mapDimensionMesh(paths,map);
 for(const chord of mappedValves.chords.filter(c=>c.kind==='marginal')){
  close(chord.closed,Array.from(mappedValves.vertices.subarray(chord.attachmentVertex*12,chord.attachmentVertex*12+3)));close(chord.open,Array.from(mappedValves.morph.subarray(chord.attachmentVertex*6,chord.attachmentVertex*6+3)));
 }
 assert.ok(mappedValves.morph.every(Number.isFinite));assert.deepEqual(mappedPaths.indices,paths.indices);assert.deepEqual(paths.vertices,createConductionGeometry(anatomy).vertices);
 for(let i=0;i<paths.vertices.length;i+=12)close(Array.from(mappedPaths.vertices.subarray(i,i+3)),map.point(Array.from(paths.vertices.subarray(i,i+3))));
 for(const side of ['left','right']){const accessory=appendAccessoryPath(paths,anatomy,side),mapped=mapDimensionMesh(accessory,map);for(const chamber of ['atrial','ventricular'])close(mapped.accessory.sourceEndpoints[chamber],map.point(accessory.accessory.sourceEndpoints[chamber]));}
 for(const contraction of [[0,0,0,0],[0,0,.9,.9]]){
  const positions=deformBodyPositions(derived.meshes.body.vertices,derived.centers,{contraction,jitter:[0,0]},.68);
  for(const reverse of [false,true]){const section=buildSectionMesh(derived.meshes.body,sectionPlane(0,-8,.28,reverse),positions);assert.equal(section.diagnostics.openChainCount,0);assert.ok(section.diagnostics.holeCount>=1);}
 }
 const actual=measureVentricularDimensions(derived,createLvWallField(derived));assert.ok(actual.diameterMm>measurements.lv.diameterMm+1);assert.ok(actual.wallMm>measurements.lv.wallMm+.25);
 let builds=0;const renderer={baseAnatomy:anatomy,tissueScenario:'normal',passiveDelta:new Float32Array(3),build(){builds++;},invalidate(){}};const set=(scenario,options)=>HeartRenderer.prototype.setTissueScenario.call(renderer,scenario,options);
 set('normal',{dimensions:parameters});assert.ok(renderer.anatomy.dimensionModel.valves.morph.length);assert.ok(renderer.anatomy.dimensionModel.conduction.vertices.length);
 const applied=renderer.anatomy,previousBuilds=builds;assert.throws(()=>set('normal',{dimensions:{lvCavityScale:1.1,lvWallScale:1.2,rvWallScale:1.1}}),/деформирует/);assert.equal(renderer.anatomy,applied);assert.equal(builds,previousBuilds);
 const cache=renderer.dimensionCache;set('injury',{dimensions:parameters,territory:'inferior',tissueSeverity:.5});assert.equal(renderer.dimensionCache,cache);assert.ok(renderer.anatomy.tissueModel.coloredVertices>20);assert.equal(renderer.anatomy.dimensionModel.valves,applied.dimensionModel.valves);
 const committed=renderer.anatomy,beforeCallbackBuilds=builds;
 assert.throws(()=>HeartRenderer.prototype.setTissueScenario.call(renderer,'normal',{dimensions:{lvCavityScale:1.04}},()=>{throw Error('EP calculation rejected');}),/EP calculation rejected/);assert.equal(renderer.anatomy,committed);assert.equal(builds,beforeCallbackBuilds);
 let reused=false;HeartRenderer.prototype.setTissueScenario.call(renderer,'injury',{dimensions:parameters,territory:'inferior',tissueSeverity:.5},candidate=>{assert.equal(candidate,committed);reused=true;});assert.ok(reused);assert.equal(builds,beforeCallbackBuilds);
 set('normal',{});assert.equal(renderer.anatomy,anatomy);
 assert.deepEqual(anatomy.meshes.body.vertices,before.body);
});
test('dimension parameters migrate, persist, restore normal, and do not fabricate an electrical diagnosis',()=>{
 const normal=buildHeartCase(),sized=buildHeartCase({lvCavityScale:1.1,lvWallScale:1.2});assert.deepEqual(normal.signal.samples,sized.signal.samples);assert.equal(sized.geometryStatus,'pending');assert.ok(sized.issues.some(i=>i.code==='geometry'));
 const values=new Map(),storage={getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value)},one=newHeartCase('one');one.parameters.rvWallScale=1.15;writeHeartCases(storage,[one],'one');assert.equal(readHeartCases(storage).cases[0].parameters.rvWallScale,1.15);
 const raw=JSON.parse(values.get(CONSTRUCTOR_STORAGE_KEY));for(const key of ['lvCavityScale','lvWallScale','rvCavityScale','rvWallScale'])delete raw.cases[0].parameters[key];values.set(CONSTRUCTOR_STORAGE_KEY,JSON.stringify(raw));assert.equal(readHeartCases(storage).cases[0].parameters.rvWallScale,1);assert.equal(newHeartCase('two').parameters.rvWallScale,DEFAULT_HEART_PARAMETERS.rvWallScale);
});
