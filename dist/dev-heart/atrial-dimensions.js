import {createRaWallField,createLaWallField} from './pathology.js';
import {ANNULI} from './valve-landmarks.js';
const constraintSnapshots=new WeakMap();

export const DEFAULT_ATRIAL_DIMENSIONS=Object.freeze({raCavityScale:1,laCavityScale:1});
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const key=p=>p.map(v=>Math.round(v*1e7)).join(',');
export function normalizeAtrialDimensions(input={}){
 const result={...DEFAULT_ATRIAL_DIMENSIONS};for(const name of Object.keys(result))if(Object.hasOwn(input,name)){const value=input[name];if(typeof value!=='number'||!Number.isFinite(value)||value<.8||value>1.25)throw new RangeError('Размер предсердия вне диапазона: '+name);result[name]=value;}return result;
}
/** Fix actual atrial source boundaries, including AV rims already stitched to
 * neighbouring body structures. No inferred openings or newly generated cap.
 * A shared spatial query gives every attached structure the same displacement.
 */
export function createAtrialBoundaryConstraint(anatomy,chamber,fade=.25){
 if(![0,1].includes(chamber)||!(fade>0)||!Number.isFinite(fade))throw new RangeError('Invalid atrial boundary constraint');
 const body=anatomy?.meshes?.body,s=anatomy?.metadata?.structures?.find(s=>s.layer==='body'&&s.chamber===chamber&&s.name===(chamber===0?'Right atrium':'Left atrium'));
 if(!body||!s)throw new Error('Нет исходной границы предсердия');
 const positions=[],lookup=new Map(),ids=new Map(),edges=new Map(),sliverEdges=new Map();let sourceSliverFaces=0;
 for(let i=s.vertexStart;i<s.vertexStart+s.vertices;i++){const p=Array.from(body.vertices.subarray(i*12,i*12+3)),k=key(p);if(!lookup.has(k)){lookup.set(k,positions.length);positions.push(p);}ids.set(i,lookup.get(k));}
 for(let t=s.indexStart;t<s.indexStart+s.triangles*3;t+=3){const tri=Array.from(body.indices.subarray(t,t+3)).map(i=>ids.get(i));if(tri.some(i=>i===undefined)||new Set(tri).size!==3)continue;
  const [p,q,r]=tri.map(i=>positions[i]),u=q.map((v,k)=>v-p[k]),v=r.map((x,k)=>x-p[k]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],maxEdgeSquared=Math.max(...[[p,q],[q,r],[r,p]].map(([a,b])=>a.reduce((sum,x,k)=>sum+(x-b[k])**2,0))),sliver=Math.hypot(...normal)/maxEdgeSquared<.001;if(sliver)sourceSliverFaces++;
  for(let j=0;j<3;j++){const a=tri[j],b=tri[(j+1)%3],k=a<b?a+':'+b:b+':'+a;const edge=edges.get(k);if(edge)edge.count++;else edges.set(k,{a,b,count:1});if(sliver)sliverEdges.set(k,{a,b});}
 }
 // Extremely thin source faces are held in place, with the same smooth
 // spatial fade. Their topology is preserved; the folding guard is unchanged.
 const pins=new Map([...edges.entries()].filter(([,e])=>e.count!==2));for(const [key,e]of sliverEdges)pins.set(key,e);
 const segments=[...pins.values()].map(e=>({a:positions[e.a].slice(),b:positions[e.b].slice()})),grid=new Map(),protectedGrid=new Map(),bucket=(x,y,z)=>x+','+y+','+z;
 for(const segment of segments){const {a,b}=segment,lo=a.map((v,k)=>Math.floor((Math.min(v,b[k])-fade)/fade)),hi=a.map((v,k)=>Math.floor((Math.max(v,b[k])+fade)/fade));segment.delta=b.map((v,k)=>v-a[k]);segment.lengthSquared=segment.delta.reduce((s,v)=>s+v*v,0);for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=bucket(x,y,z);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(segment);}}
 // Other source chambers remain fixed. The distance field is spatial and
 // continuous, so this also protects nearby attached structures without
 // applying different maps to coincident vertices on different meshes.
 const protectedKeys=new Set();let protectedPoints=0;
 const protect=p=>{
  const pk=key(p);if(protectedKeys.has(pk))return;protectedKeys.add(pk);protectedPoints++;
  const lo=p.map(v=>Math.floor((v-fade)/fade)),hi=p.map(v=>Math.floor((v+fade)/fade));for(let x=lo[0];x<=hi[0];x++)for(let y=lo[1];y<=hi[1];y++)for(let z=lo[2];z<=hi[2];z++){const k=bucket(x,y,z);if(!protectedGrid.has(k))protectedGrid.set(k,[]);protectedGrid.get(k).push(p);}
 };
 for(const other of anatomy.metadata.structures.filter(other=>other.layer==='body'&&other!==s))for(let i=other.vertexStart;i<other.vertexStart+other.vertices;i++)protect(Array.from(body.vertices.subarray(i*12,i*12+3)));
 for(let i=0;i<4;i++)if(i!==chamber&&anatomy.centers?.[i])protect(anatomy.centers[i]);
 for(const annulus of Object.values(ANNULI))protect(annulus.center);
 const data={grid,protectedGrid,segments,protectedPoints,sourceSliverFaces,fade},weight=createConstraintWeight(data);constraintSnapshots.set(weight,data);
 return {weight,segments:segments.map(({a,b})=>({a:a.slice(),b:b.slice()})),protectedPoints,sourceSliverFaces,fade};
}
export function createAtrialDimensionFields(anatomy,input={},fields={}){
 const p=normalizeAtrialDimensions(input),active=[];
 for(const [id,chamber,create]of [['ra',0,createRaWallField],['la',1,createLaWallField]])if(p[id+'CavityScale']!==1){const constraint=fields[id+'Constraint']??createAtrialBoundaryConstraint(anatomy,chamber);active.push({id,field:fields[id]??create(anatomy),cavity:p[id+'CavityScale'],wall:1,pinWeight:constraint.weight,constraint});}
 return active;
}

function createConstraintWeight(data){
 const {grid,protectedGrid,fade}=data,bucket=(x,y,z)=>x+','+y+','+z;
 return p=>{
  const bucketKey=bucket(...p.map(v=>Math.floor(v/fade))),candidates=grid.get(bucketKey)??[],protectedCandidates=protectedGrid.get(bucketKey)??[];let distanceSquared=fade*fade;
  for(const q of protectedCandidates){const squared=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(squared<1e-20)return 0;distanceSquared=Math.min(distanceSquared,squared);}
  for(const {a,delta,lengthSquared}of candidates){let numerator=0;for(let k=0;k<3;k++)numerator+=(p[k]-a[k])*delta[k];const t=lengthSquared?Math.max(0,Math.min(1,numerator/lengthSquared)):0;let squared=0;for(let k=0;k<3;k++){const d=p[k]-a[k]-t*delta[k];squared+=d*d;}distanceSquared=Math.min(distanceSquared,squared);}
  return smooth(Math.sqrt(distanceSquared)/fade);
 };
}

export function serializeAtrialBoundaryConstraint(constraint){
 const data=constraintSnapshots.get(constraint?.weight);if(!data)throw new TypeError('Unknown atrial boundary constraint');return {kind:'atrial-boundary-v1',data:structuredClone(data)};
}
export function restoreAtrialBoundaryConstraint(snapshot,{takeOwnership=false}={}){
 if(snapshot?.kind!=='atrial-boundary-v1')throw new TypeError('Invalid atrial boundary snapshot');const data=takeOwnership?snapshot.data:structuredClone(snapshot.data);
 if(!data||!(data.fade>0)||!Number.isFinite(data.fade)||!(data.grid instanceof Map)||!(data.protectedGrid instanceof Map)||!Array.isArray(data.segments))throw new TypeError('Invalid atrial boundary grid');
 const finite=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite),seen=new Set();
 for(const [name,grid]of [['segments',data.grid],['points',data.protectedGrid]])for(const [key,items]of grid){if(typeof key!=='string'||!Array.isArray(items))throw new TypeError('Invalid atrial boundary bucket');for(const item of items){if(seen.has(item))continue;seen.add(item);if(name==='points'?!finite(item):!finite(item.a)||!finite(item.b)||!finite(item.delta)||!Number.isFinite(item.lengthSquared)||item.lengthSquared<0)throw new TypeError('Invalid atrial boundary data');}}
 const weight=createConstraintWeight(data);constraintSnapshots.set(weight,data);return {weight,segments:data.segments.map(({a,b})=>({a:a.slice(),b:b.slice()})),protectedPoints:data.protectedPoints,sourceSliverFaces:data.sourceSliverFaces,fade:data.fade};
}
