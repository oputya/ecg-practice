import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {Worker as NodeWorker} from 'node:worker_threads';
import {createDimensionMmSolver,DIMENSION_MM_FIELDS} from '../dist/dev-heart/dimensions-mm.js';
import {DEFAULT_DIMENSIONS,createDimensionModel,measureVentricularDimensions} from '../dist/dev-heart/dimensions.js';
import {createLvWallField,createRvWallField} from '../dist/dev-heart/pathology.js';
import {createTissueModel} from '../dist/dev-heart/tissue-model.js';
import {buildHeartCase} from '../dist/dev-heart/constructor-model.js';
import {createGeometryEcgSource,createGeometryEcgCorrection} from '../dist/dev-heart/geometry-ecg.js';
import {createDimensionMmClient} from '../dist/dev-heart/dimensions-mm-client.js';

async function source(){
 const metadata=JSON.parse(await readFile(new URL('../dist/dev-heart/anatomy.json',import.meta.url),'utf8')),raw=gunzipSync(await readFile(new URL('../dist/dev-heart/anatomy.bin.gz',import.meta.url))),buffer=raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),meshes={};
 for(const [name,l]of Object.entries(metadata.layers))meshes[name]={vertices:new Float32Array(buffer,l.vertexOffset,l.vertexFloats),indices:new Uint32Array(buffer,l.indexOffset,l.indexCount)};
 return {metadata,meshes,centers:metadata.centers};
}
test('millimetre input reaches the displayed actual-atlas measurement and changes only its dimension coefficient',async()=>{
 const anatomy=await source(),before=anatomy.meshes.body.vertices.slice(),solver=createDimensionMmSolver(anatomy),baseline=solver.measure();let cavity;
 for(const [name,target]of Object.entries({lvCavityScale:55.3,lvWallScale:10.5,rvCavityScale:49,rvWallScale:3.7})){
  const started=performance.now(),solved=solver.solve(name,target),field=DIMENSION_MM_FIELDS[name],derived=createDimensionModel(anatomy,solved.parameters),measured=measureVentricularDimensions(derived,field.chamber==='lv'?createLvWallField(derived):createRvWallField(derived))[field.measure];
  assert.ok(Math.abs(measured-target)<=solver.toleranceMm,`${name}: ${measured} vs ${target}`);assert.equal(measured,solved.measurementMm);assert.ok(solved.evaluations<=9);
  for(const key of Object.keys(DEFAULT_DIMENSIONS))if(key!==name)assert.equal(solved.parameters[key],1);
  console.log(`${name}: ${measured.toFixed(4)} mm, scale ${solved.parameters[name]}, ${solved.evaluations} evaluations, ${Math.round(performance.now()-started)} ms including independent geometry verification`);
  if(name==='lvCavityScale')cavity=derived;
 }
 assert.ok(baseline.lv.supportedRays>100&&baseline.rv.supportedRays>100);
 const normal=buildHeartCase(),correction=createGeometryEcgCorrection(createGeometryEcgSource(anatomy),cavity.dimensionMap,{...normal.parameters,...cavity.dimensionModel.parameters}),changed=buildHeartCase({...normal.parameters,...cavity.dimensionModel.parameters},{geometryCorrection:correction});
 assert.equal(changed.geometryStatus,'applied');assert.notDeepEqual(changed.signal.samples,normal.signal.samples);assert.deepEqual(changed.reference,normal.reference);
 for(const value of [0,-1,NaN,Infinity,null,'55.3',10000])assert.throws(()=>solver.solve('lvCavityScale',value));assert.throws(()=>solver.solve('atrialSize',50));assert.throws(()=>createDimensionMmSolver(cavity),/до изменения/);
 assert.deepEqual(anatomy.meshes.body.vertices,before);assert.equal(solver.measure(),baseline);
 const hypertrophy=createTissueModel(anatomy,{...createLvWallField(anatomy),hypertrophySeverity:.4},'lvh'),thickened=createDimensionMmSolver(hypertrophy),target=thickened.measure().lv.wallMm*1.04,solved=thickened.solve('lvWallScale',target),derived=createDimensionModel(hypertrophy,solved.parameters);
 assert.ok(Math.abs(measureVentricularDimensions(derived,createLvWallField(derived)).wallMm-target)<=thickened.toleranceMm,'mm inversion uses the thickened source when hypertrophy is selected');
});
test('background mm client runs the actual worker protocol, rejects overlap, propagates errors and cancels on disposal',async()=>{
 const anatomy=await source(),threads=[],before=anatomy.meshes.body.vertices.slice();
 const workerFactory=()=>{
  const thread=new NodeWorker(new URL('./fixtures/dimensions-mm-worker-node.mjs',import.meta.url)),adapter={postMessage:message=>thread.postMessage(message),terminate:()=>thread.terminate()};threads.push(thread);
  thread.on('message',data=>adapter.onmessage?.({data}));thread.on('error',error=>adapter.onerror?.(error));return adapter;
 };
 const client=createDimensionMmClient(anatomy,{workerFactory});
 try{
  const job=client.solve('lvCavityScale',55.3,{});await assert.rejects(client.solve('rvWallScale',3.7,{}),/Дождитесь/);
  const result=await job;assert.ok(Math.abs(result.measurementMm-55.3)<=.025);assert.equal(result.parameters.rvWallScale,1);
  await assert.rejects(client.solve('lvCavityScale',-1,{}),/положительный/);
  assert.deepEqual(anatomy.meshes.body.vertices,before);assert.ok(anatomy.meshes.body.vertices.byteLength>0,'worker must not detach renderer buffers');
  const pending=client.solve('rvWallScale',3.7,{}),rejected=assert.rejects(pending,error=>error.name==='AbortError');client.dispose();await rejected;assert.equal(client.closed,true);await assert.rejects(client.solve('lvWallScale',10,{}),error=>error.name==='AbortError');
 }finally{client.dispose();await Promise.all(threads.map(thread=>thread.terminate()));}
 const broken=createDimensionMmClient({metadata:{},centers:[],meshes:{body:{vertices:new Float32Array(),indices:new Uint32Array()}}},{workerFactory});
 try{await assert.rejects(broken.solve('lvWallScale',10,{}),/Expected loaded anatomy with metadata and body mesh/);assert.equal(broken.closed,true);}finally{broken.dispose();await Promise.all(threads.map(thread=>thread.terminate()));}
});
