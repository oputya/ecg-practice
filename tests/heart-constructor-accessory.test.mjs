import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {buildHeartCase,normalizeHeartParameters} from '../dist/dev-heart/constructor-model.js';
import {conductionFrame} from '../dist/conduction-reference.js';
import {heartFrame,PATHS} from '../dist/dev-heart/state.js';
import {createConductionGeometry} from '../dist/dev-heart/paths.js';
import {appendAccessoryPath} from '../dist/dev-heart/accessory-path.js';
import {createLvWallField} from '../dist/dev-heart/pathology.js';
import {createTissueModel} from '../dist/dev-heart/tissue-model.js';
const params={accessory:'left',pr:100,qrs:140,normalPr:160};
const sample=(c,lead,t)=>c.signal.samples[lead][Math.round(t*500)];
test('preexcitation signal and animation use explicit accessory and ordinary arrival times',()=>{
 const c=buildHeartCase(params);assert.ok(c.issues.every(i=>i.severity!=='error'));assert.equal(c.reference.scenario,'preexcitation');assert.equal(c.reference.accessorySide,'left');
 const beat=c.reference.ventricles[0],atrium=c.reference.atria[0];assert.ok(Math.abs(beat.start-atrium.start-.1)<1e-12);assert.ok(Math.abs(beat.normalStart-atrium.start-.16)<1e-12);
 assert.equal(sample(c,'II',beat.start),0);assert.ok(sample(c,'II',beat.start+.03)>.07);assert.ok(sample(c,'II',beat.start+.06)>.23);assert.ok(sample(c,'II',beat.start+.094)> .9);
 const before=conductionFrame(c.reference,atrium.start+.07);assert.ok(before.parts.accessory>0&&before.parts.accessory<1);assert.equal(before.parts.his,undefined);assert.equal(heartFrame(c.reference,atrium.start+.07).contraction[2],0);
 assert.equal(conductionFrame(c.reference,beat.start+.02).stage,'preexcitation-delta');assert.equal(conductionFrame(c.reference,beat.start+.02).parts.his,undefined);
 assert.ok(conductionFrame(c.reference,beat.normalStart+.005).parts.his>0);assert.ok(heartFrame(c.reference,beat.normalStart+.005).activity[PATHS.indexOf('accessory')]>0);
 const later=buildHeartCase({...params,qrs:160,normalPr:180});assert.ok(Math.abs(later.reference.ventricles[0].normalStart-beat.normalStart-.02)<1e-12);assert.equal(conductionFrame(later.reference,beat.normalStart+.005).stage,'preexcitation-delta');assert.notEqual(sample(later,'II',.56),sample(c,'II',.56));
 const right=buildHeartCase({...params,accessory:'right'});assert.ok(sample(right,'V1',.53)<0);assert.ok(sample(c,'V1',.53)>0);
 for(let n=0;n<c.signal.samples.I.length;n++){const s=c.signal.samples;assert.ok(Math.abs(s.III[n]-(s.II[n]-s.I[n]))<1e-12);assert.ok(Math.abs(s.aVR[n]+(s.I[n]+s.II[n])/2)<1e-12);assert.ok(Object.values(s).every(values=>Number.isFinite(values[n])));}
});
test('unsupported accessory combinations remain errors even in free mode, old cases migrate with no bypass',()=>{
 for(const change of [{rhythm:'af'},{rhythm:'flutter'},{avBlock:'complete'},{bundle:'rbbb'},{normalPr:120,pr:110},{normalPr:300}])for(const mode of ['physiological','free'])assert.ok(buildHeartCase({...params,...change,mode}).issues.some(issue=>issue.severity==='error'));
 assert.throws(()=>normalizeHeartParameters({accessory:'unknown'}),RangeError);assert.throws(()=>normalizeHeartParameters({normalPr:NaN}),RangeError);
 assert.equal(normalizeHeartParameters({heartRate:90}).accessory,'none');assert.deepEqual(buildHeartCase({accessory:'none',normalPr:300}).signal.samples,buildHeartCase().signal.samples);
});
test('chosen AV bypass has source-wall attachments, finite GPU path data, and leaves all approved network buffers intact',async()=>{
 const metadata=JSON.parse(await readFile(new URL('../dist/dev-heart/anatomy.json',import.meta.url),'utf8')),data=gunzipSync(await readFile(new URL('../dist/dev-heart/anatomy.bin.gz',import.meta.url))),buffer=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),meshes={};
 for(const [name,l]of Object.entries(metadata.layers))meshes[name]={vertices:new Float32Array(buffer,l.vertexOffset,l.vertexFloats),indices:new Uint32Array(buffer,l.indexOffset,l.indexCount)};
 const anatomy={meshes,metadata,centers:metadata.centers},base=createConductionGeometry(anatomy),before=base.vertices.slice(),source=meshes.body.vertices.slice(),thickened=createTissueModel(anatomy,createLvWallField(anatomy),'lvh');
 for(const variant of [anatomy,thickened])for(const side of ['left','right']){
  const network=variant===anatomy?base:createConductionGeometry(variant),result=appendAccessoryPath(network,variant,side);assert.equal(result.accessory.side,side);assert.ok(result.vertices.length>network.vertices.length);assert.deepEqual(result.vertices.subarray(0,network.vertices.length),network.vertices);assert.deepEqual(result.indices.subarray(0,network.indices.length),network.indices);assert.ok(result.vertices.every(Number.isFinite));
  for(let i=network.vertices.length;i<result.vertices.length;i+=12){assert.equal(result.vertices[i+10],PATHS.indexOf('accessory'));assert.ok(result.vertices[i+11]>=0&&result.vertices[i+11]<=1);}
  const {sourceEndpoints:end,atrial,ventricular}=result.accessory;
  for(const [point,chamber]of [[end.atrial,atrial],[end.ventricular,ventricular]]){let closest=Infinity;for(const s of metadata.structures.filter(s=>s.layer==='body'&&s.chamber===chamber))for(let i=s.vertexStart;i<s.vertexStart+s.vertices;i++){const v=variant.meshes.body.vertices;closest=Math.min(closest,Math.hypot(v[i*12]-point[0],v[i*12+1]-point[1],v[i*12+2]-point[2]));}assert.ok(closest<1e-7);}
  assert.ok(Math.hypot(...end.atrial.map((v,i)=>v-end.ventricular[i]))>=.025);assert.ok(result.indices.every(index=>index<result.vertices.length/12));
 }
 assert.equal(appendAccessoryPath(base,anatomy,'none'),base);assert.deepEqual(base.vertices,before);assert.deepEqual(meshes.body.vertices,source);
});
