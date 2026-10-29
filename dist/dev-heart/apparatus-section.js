import {buildSectionMesh} from './section-mesh.js';
import {deformBodyPositions} from './deformation.js';
// Extract only explicit myocardial ranges once; never scan leaflet/chord buffers per frame.
function extract(mesh,range){
 const map=new Map(),vertices=[],indices=[];
 for(let k=range.start;k<range.start+range.count;k++){
  const old=mesh.indices[k];if(!Number.isInteger(old)||old*12+11>=mesh.vertices.length)return null;
  let id=map.get(old);if(id===undefined){id=map.size;map.set(old,id);for(let j=0;j<12;j++)vertices.push(mesh.vertices[old*12+j]);}indices.push(id);
 }
 const edges=new Map();for(let k=0;k<indices.length;k+=3)for(let j=0;j<3;j++){const a=indices[k+j],b=indices[k+(j+1)%3],key=a<b?`${a}/${b}`:`${b}/${a}`,e=edges.get(key)||{count:0,balance:0};e.count++;e.balance+=a<b?1:-1;edges.set(key,e);}
 if(!indices.length||[...edges.values()].some(e=>e.count!==2||e.balance!==0))return null;
 return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices),positions:new Float32Array(vertices.length/4),regionalWeights:new Float32Array(vertices.length/12),chamber:range.chamber,name:range.name};
}
export function extractPapillarySources(anatomy,valves){
 const out=[];for(const s of anatomy.metadata.structures||[])if(s.layer==='interior'&&/papillary muscle/i.test(s.name)){
  const source=extract(anatomy.meshes.interior,{start:s.indexStart,count:s.triangles*3,chamber:s.chamber,name:s.name});if(source)out.push(source);
 }
 const p=valves?.reconstructedPapillary?.part;if(p){const source=extract(valves,{start:p.start,count:p.count,chamber:3,name:'Supplemental LV source-template muscle'});if(source)out.push(source);}return out;
}
export function deformPapillarySource(source,anatomy,state,time,regionalFrame){return deformBodyPositions(source.vertices,anatomy.centers,state,time,source.positions,regionalFrame?{weights:source.regionalWeights,passiveDelta:regionalFrame.passiveDelta}:null);}
export function buildApparatusSection(sources,anatomy,state,time,plane,{cutScope=true,focusedValve=null,viewMode='anatomy',regionalFrame=null}={}){
 const caps=[];let floats=0,count=0,failedCount=0;if(cutScope)for(const source of sources){
  if(focusedValve!==null&&source.chamber!==(focusedValve===0?2:focusedValve===1?3:-1))continue;
  if(viewMode==='conduction')continue;
  const positions=deformPapillarySource(source,anatomy,state,time,regionalFrame),cap=buildSectionMesh(source,plane,positions);
  if(cap.diagnostics.openChainCount||cap.diagnostics.ambiguousJunctionCount||cap.diagnostics.booleanError){failedCount++;continue;}
  caps.push(cap);floats+=cap.vertices.length;count+=cap.indices.length;
 }
 const vertices=new Float32Array(floats),indices=new Uint32Array(count);let v=0,i=0;
 for(const cap of caps){vertices.set(cap.vertices,v);for(const index of cap.indices)indices[i++]=v/12+index;v+=cap.vertices.length;}
 // World-space fields match body cap; chamber=-1 prevents second GPU deformation.
 return {vertices,indices,diagnostics:{failedCount}};
}

