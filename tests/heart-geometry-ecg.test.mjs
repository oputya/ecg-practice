import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {createGeometryEcgSource,createGeometryEcgCorrection,transferGeometryDipole,dipoleLeadWeights,sourceUpstroke} from '../dist/dev-heart/geometry-ecg.js';
import {createDimensionMap} from '../dist/dev-heart/dimensions.js';
import {buildHeartCase,normalizeHeartParameters} from '../dist/dev-heart/constructor-model.js';
import {HeartRenderer} from '../dist/dev-heart/renderer.js';
const close=(a,b,eps=1e-8)=>{for(let i=0;i<a.length;i++)assert.ok(Math.abs(a[i]-b[i])<eps,`${a[i]} versus ${b[i]}`);};
async function source(){const metadata=JSON.parse(await readFile(new URL('../dist/dev-heart/anatomy.json',import.meta.url),'utf8')),data=gunzipSync(await readFile(new URL('../dist/dev-heart/anatomy.bin.gz',import.meta.url))),buffer=data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),meshes={};for(const[name,l]of Object.entries(metadata.layers))meshes[name]={vertices:new Float32Array(buffer,l.vertexOffset,l.vertexFloats),indices:new Uint32Array(buffer,l.indexOffset,l.indexCount)};return {meshes,metadata,centers:metadata.centers};}
test('material dipoles use cofactor transfer, reject inverted maps and obey linear conductor superposition',()=>{
 const cell={position:[1,2,3],moment:[2,-3,4]},map={identity:false,point:p=>p.map(v=>v*2)},moved=transferGeometryDipole(cell,map);close(moved.position,[2,4,6]);close(moved.moment,[8,-12,16],1e-7);assert.ok(Math.abs(moved.determinant-8)<1e-8);
 assert.deepEqual(cell,{position:[1,2,3],moment:[2,-3,4]});assert.throws(()=>transferGeometryDipole(cell,{identity:false,point:p=>[-p[0],p[1],p[2]]}),/локальную геометрию/);
 const a=dipoleLeadWeights([0,0,0],[1,2,3]),b=dipoleLeadWeights([0,0,0],[-1,-2,-3]);close(a.map((x,i)=>x+b[i]),Array(8).fill(0));close(dipoleLeadWeights([0,0,0],[2,4,6]),a.map(x=>x*2));
 for(const halfWidth of [0,.03,.08]){let integral=0;for(let n=0;n<=10000;n++){const y=sourceUpstroke(n/10000,.5,halfWidth,.075);assert.ok(y>=-1e-12);integral+=y/10000;}assert.ok(Math.abs(integral-1)<1e-6);assert.equal(sourceUpstroke(0,.5,halfWidth,.075),0);assert.equal(sourceUpstroke(1,.5,halfWidth,.075),0);}
});
test('compound atlas geometry prepares its own source field and ECG before renderer commit',async()=>{
 const anatomy=await source(),p=normalizeHeartParameters({hypertrophy:'lvh',hypertrophySeverity:.5,lvCavityScale:1.05,tissue:'injury',territory:'inferior'});let result,builds=0;
 const renderer={baseAnatomy:anatomy,tissueScenario:'normal',passiveDelta:new Float32Array(3),build(){builds++;},invalidate(){}},options={dimensions:p,hypertrophy:p.hypertrophy,hypertrophySeverity:p.hypertrophySeverity,tissueSeverity:p.tissueSeverity,territory:p.territory,accessory:p.accessory};
 HeartRenderer.prototype.setTissueScenario.call(renderer,'injury',options,candidate=>{
  assert.equal(renderer.anatomy,undefined,'candidate must be checked before assignment');assert.notEqual(candidate.dimensionSource,anatomy);const source=createGeometryEcgSource(candidate.dimensionSource),correction=createGeometryEcgCorrection(source,candidate.dimensionMap,p);result=buildHeartCase(p,{geometryCorrection:correction});
 });
 assert.equal(builds,1);assert.equal(result.geometryStatus,'applied');assert.ok(renderer.anatomy.tissueModel.coloredVertices>0);assert.equal(renderer.anatomy.dimensionModel.parameters.lvCavityScale,1.05);
 const previous=renderer.anatomy;assert.throws(()=>HeartRenderer.prototype.setTissueScenario.call(renderer,'normal',{dimensions:{lvCavityScale:1.04}},()=>buildHeartCase(p,{geometryCorrection:{kind:'geometry-dipoles-v1',signature:'stale'}})),/не соответствует/);assert.equal(renderer.anatomy,previous);assert.equal(builds,1);
});
test('source-wall geometry changes actual QRS samples with exact default/reset and limb algebra, and no ST/T or timing substitution',async()=>{
 const anatomy=await source(),before=anatomy.meshes.body.vertices.slice(),sources=createGeometryEcgSource(anatomy),normal=normalizeHeartParameters(),identity=createGeometryEcgCorrection(sources,{identity:true},normal);
 assert.ok(sources.counts.lv>100&&sources.counts.rv>100);assert.equal(buildHeartCase().geometryStatus,'baseline');
 for(const cell of sources.cells.filter(c=>c.chamber===2)){const q=sources.fields.lv.sample(cell.position);assert.ok(!(q.valid&&q.support>=.99&&q.wallDepth>=0&&q.wallDepth<=1),'shared septal source assigned once');}
 assert.deepEqual(buildHeartCase(normal,{geometryCorrection:identity}).signal.samples,buildHeartCase().signal.samples);
 const changed=[];
 for(const params of [{lvCavityScale:1.05},{lvWallScale:1.1},{rvCavityScale:1.03},{rvWallScale:1.1},{lvCavityScale:1.05,bundle:'rbbb',qrs:140},{lvCavityScale:1.05,bundle:'lbbb',qrs:150},{lvCavityScale:1.05,accessory:'left',pr:100,qrs:140},{rvCavityScale:1.03,accessory:'right',pr:100,qrs:140},{lvWallScale:1.1,tissue:'necrosis',territory:'inferior'},{lvCavityScale:1.05,rhythm:'af',heartRate:100},{lvCavityScale:1.05,rhythm:'flutter'},{lvCavityScale:1.05,avBlock:'mobitz1'},{lvCavityScale:1.05,avBlock:'complete'}]){
  const p=normalizeHeartParameters(params),map=createDimensionMap(anatomy,p,sources.fields),correction=createGeometryEcgCorrection(sources,map,p),plain=buildHeartCase(p),applied=buildHeartCase(p,{geometryCorrection:correction});
  assert.equal(applied.geometryStatus,'applied');assert.deepEqual(applied.reference,plain.reference);assert.ok(correction.minDeterminant>0);let maximum=0;
  for(const lead of ['I','II','V1','V2','V3','V4','V5','V6']){const a=applied.signal.samples[lead],b=plain.signal.samples[lead];assert.ok(a.every(Number.isFinite));for(let n=0;n<a.length;n++){
   const t=n/500,inside=plain.reference.ventricles.some(v=>t>=v.start-1e-12&&t<=v.start+v.duration+1e-12),difference=Math.abs(a[n]-b[n]);maximum=Math.max(maximum,difference);if(!inside)assert.equal(a[n],b[n]);
  }}assert.ok(maximum>1e-4,JSON.stringify(params)+' changes raw QRS');assert.ok(maximum<2,'bounded educational difference, not a clinical amplitude criterion');changed.push(Array.from(applied.signal.samples.V1));
  const s=applied.signal.samples;for(let n=0;n<s.I.length;n++){assert.ok(Math.abs(s.III[n]-(s.II[n]-s.I[n]))<1e-12);assert.ok(Math.abs(s.aVR[n]+(s.I[n]+s.II[n])/2)<1e-12);assert.ok(Math.abs(s.aVL[n]-(s.I[n]-s.II[n]/2))<1e-12);assert.ok(Math.abs(s.aVF[n]-(s.II[n]-s.I[n]/2))<1e-12);}
  assert.throws(()=>buildHeartCase({...p,axis:p.axis+5},{geometryCorrection:correction}),/не соответствует/);
  const silent=normalizeHeartParameters({...p,rhythm:'asystole',avBlock:'none',accessory:'none'}),silence=createGeometryEcgCorrection(sources,map,silent);for(const values of Object.values(buildHeartCase(silent,{geometryCorrection:silence}).signal.samples))assert.ok(values.every(v=>v===0));
 }
 assert.notDeepEqual(changed[0],changed[1]);assert.notDeepEqual(changed[1],changed[3]);assert.deepEqual(anatomy.meshes.body.vertices,before);
 const malformed={...identity,values:{...identity.values,I:new Float64Array(257).fill(NaN)}};assert.throws(()=>buildHeartCase(normal,{geometryCorrection:malformed}),/Неверный геометрический сигнал/);
});
test('default quadrature agrees with a finer source grid for representative LV and RV geometry changes',async()=>{
 const anatomy=await source(),coarse=createGeometryEcgSource(anatomy),fine=createGeometryEcgSource(anatomy,{fields:coarse.fields,axialBins:48,angularBins:128,depthBins:8});
 for(const parameters of [{lvWallScale:1.1},{rvCavityScale:1.03}]){
  const p=normalizeHeartParameters(parameters),map=createDimensionMap(anatomy,p,coarse.fields),a=createGeometryEcgCorrection(coarse,map,p),b=createGeometryEcgCorrection(fine,map,p);let error=0,total=0,maximum=0;
  for(const lead of Object.keys(a.values))for(let n=0;n<257;n++){const difference=a.values[lead][n]-b.values[lead][n];error+=difference*difference;total+=b.values[lead][n]**2;maximum=Math.max(maximum,Math.abs(difference));}
  assert.ok(Math.sqrt(error/total)<.04,JSON.stringify(parameters)+' relative RMS');assert.ok(maximum<.003,JSON.stringify(parameters)+' absolute error mV');
 }
});
