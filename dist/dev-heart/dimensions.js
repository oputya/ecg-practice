import {createLvWallField,createRvWallField,createRaWallField,createLaWallField,serializeWallField,restoreWallField} from './pathology.js';
import {DEFAULT_ATRIAL_DIMENSIONS,createAtrialDimensionFields,createAtrialBoundaryConstraint,serializeAtrialBoundaryConstraint,restoreAtrialBoundaryConstraint} from './atrial-dimensions.js';
const dimensionSnapshots=new WeakMap(),sourceDimensionCaches=new WeakMap();

// Atlas-relative editing, not echocardiographic measurements. A single spatial
// map is shared by tissue, fitted paths, both valve states and their anchors.
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const median=a=>{a.sort((x,y)=>x-y);const i=a.length>>1;return a.length%2?a[i]:(a[i-1]+a[i])/2;};
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const DEFAULT_DIMENSIONS=Object.freeze({lvCavityScale:1,lvWallScale:1,rvCavityScale:1,rvWallScale:1,...DEFAULT_ATRIAL_DIMENSIONS});
export function normalizeDimensions(input={}){
 const result={...DEFAULT_DIMENSIONS};
 for(const name of Object.keys(result))if(Object.hasOwn(input,name)){
  const value=input[name];if(!Number.isFinite(value)||value<.8||value>1.25)throw new RangeError('Размер вне поддержанного диапазона: '+name);result[name]=value;
 }
 return result;
}
export function dimensionsUnchanged(input={}){const p=normalizeDimensions(input);return Object.values(p).every(v=>v===1);}

/** Uniform angular/axial sampling, avoiding bias from the atlas' vertex density.
 * Equivalent radial diameters are restricted to fully supported mid-wall rays.
 * They are not clinical LV/RV linear diameters or septal/free-wall measurements.
 */
export function measureVentricularDimensions(anatomy,field){
 const scale=anatomy?.metadata?.normalization?.scale;
 if(!(scale>0))throw new Error('Нет масштаба исходной анатомии');
 const axis=field.axis,ref=Math.abs(axis[1])<.9?[0,1,0]:[1,0,0],u=cross(axis,ref),length=Math.hypot(...u);u.forEach((v,i)=>u[i]=v/length);const v=cross(axis,u),extent=dot(field.apex.map((x,k)=>x-field.base[k]),axis),diameters=[],walls=[];let attempted=0;
 for(const axial of [.4,.45,.5,.55,.6])for(let j=0;j<48;j++){
  const angle=2*Math.PI*j/48,point=field.base.map((x,k)=>x+axis[k]*extent*axial+u[k]*Math.cos(angle)+v[k]*Math.sin(angle)),q=field.sample(point);attempted++;
  if(!q.valid||q.support<.99)continue;
  diameters.push(2*q.innerRadius/scale*1000);walls.push(q.wallThickness/scale*1000);
 }
 return {diameterMm:diameters.length?median(diameters):null,wallMm:walls.length?median(walls):null,supportedRays:diameters.length,totalRays:attempted,kind:'median equivalent radial dimensions of supported atlas sectors',units:'mm',axialRange:[.4,.6]};
}

/** Atrial equivalent radial estimate, restricted to fully supported source
 * rays in the AV-base/area-centroid frame. No atrial apex, closed volume or
 * clinical diameter is inferred. Coverage is part of the displayed result.
 */
export function measureAtrialDimensions(anatomy,field){
 const scale=anatomy?.metadata?.normalization?.scale;
 if(!(scale>0)||!Number.isFinite(scale)||!(field?.extent>0)||!field.axisEnd||!field.areaCentroid)throw new Error('Нет масштаба или исходного базиса предсердия');
 const axis=field.axis,ref=Math.abs(axis[1])<.9?[0,1,0]:[1,0,0],u=cross(axis,ref),length=Math.hypot(...u);u.forEach((v,i)=>u[i]=v/length);const v=cross(axis,u),diameters=[];let attempted=0;
 for(const axial of [.4,.45,.5,.55,.6])for(let j=0;j<48;j++){
  const angle=2*Math.PI*j/48,point=field.base.map((x,k)=>x+axis[k]*field.extent*axial+u[k]*Math.cos(angle)+v[k]*Math.sin(angle)),q=field.sample(point);attempted++;
  if(!q.valid||q.support<.99||!(q.innerRadius>0)||!Number.isFinite(q.innerRadius))continue;
  diameters.push(2*q.innerRadius/scale*1000);
 }
 return {diameterMm:diameters.length?median(diameters):null,wallMm:null,supportedRays:diameters.length,totalRays:attempted,kind:'median twice-inner-radius of supported atrial atlas sectors; not a whole-chamber diameter',units:'mm',axialRange:[.4,.6],frameKind:field.frameKind};
}

export function createDimensionMap(anatomy,input={},fields={}){
 const p=normalizeDimensions(input),identity=Object.values(p).every(v=>v===1),active=[];let automatic=null;
 // The loaded/derived source anatomy is immutable. Reuse its expensive wall
 // intersections and boundary constraints; explicitly supplied fields retain
 // their existing uncached semantics.
 if(!identity&&Object.keys(fields).length===0&&anatomy?.meshes?.body){
  automatic=sourceDimensionCaches.get(anatomy);if(!automatic){automatic={fields:{},stencils:new Map()};sourceDimensionCaches.set(anatomy,automatic);}fields=automatic.fields;
  for(const [id,create]of [['lv',createLvWallField],['rv',createRvWallField],['ra',createRaWallField],['la',createLaWallField]])if(p[id+'CavityScale']!==1||p[id+'WallScale']!==undefined&&p[id+'WallScale']!==1){fields[id]??=create(anatomy);if(id==='ra'||id==='la')fields[id+'Constraint']??=createAtrialBoundaryConstraint(anatomy,id==='ra'?0:1);}
 }
 for(const [id,create]of [['lv',createLvWallField],['rv',createRvWallField]])if(p[id+'CavityScale']!==1||p[id+'WallScale']!==1)active.push({id,field:fields[id]??create(anatomy),cavity:p[id+'CavityScale'],wall:p[id+'WallScale']});
 active.push(...createAtrialDimensionFields(anatomy,p,fields));
 let stencils=null;if(automatic){const key=active.map(row=>row.id).join(':');stencils=automatic.stencils.get(key);if(!stencils){stencils=new WeakMap();automatic.stencils.set(key,stencils);}}
 return createMapFromFields(p,active,stencils,automatic!==null||Object.keys(fields).length===0);
}

function normals(vertices,indices,stride){
 const accumulated=new Float64Array(vertices.length/stride*3);
 for(let i=0;i<indices.length;i+=3){const a=indices[i]*stride,b=indices[i+1]*stride,c=indices[i+2]*stride,n=cross([vertices[b]-vertices[a],vertices[b+1]-vertices[a+1],vertices[b+2]-vertices[a+2]],[vertices[c]-vertices[a],vertices[c+1]-vertices[a+1],vertices[c+2]-vertices[a+2]]);for(let j=0;j<3;j++)for(let k=0;k<3;k++)accumulated[indices[i+j]*3+k]+=n[k];}
 for(let i=0;i<vertices.length/stride;i++){const n=accumulated.subarray(i*3,i*3+3),length=Math.hypot(...n);if(length>1e-12)for(let k=0;k<3;k++)vertices[i*stride+3+k]=n[k]/length;}
}
/** Conservative guard against collapsed or folded source triangles. A rejected
 * edit must leave the last valid anatomy visible; never silently reduce input.
 */
export function dimensionMeshDiagnostics(before,after,stride=12){
 let folded=0,collapsed=0,minAreaRatio=Infinity;const a=before.vertices,b=after.vertices;
 for(let i=0;i<before.indices.length;i+=3){
  const ids=Array.from(before.indices.subarray(i,i+3)),normal=v=>cross([0,1,2].map(k=>v[ids[1]*stride+k]-v[ids[0]*stride+k]),[0,1,2].map(k=>v[ids[2]*stride+k]-v[ids[0]*stride+k])),n=normal(a),m=normal(b),length=Math.hypot(...n);if(length<1e-12)continue;
  const ratio=Math.hypot(...m)/length;minAreaRatio=Math.min(minAreaRatio,ratio);if(ratio<.05)collapsed++;if(dot(n,m)<=0)folded++;
 }
 return {folded,collapsed,minAreaRatio};
}
export function mapDimensionMesh(mesh,map,{validate=true}={}){
 if(map.identity)return mesh;
 const vertices=mesh.vertices.slice(),morph=mesh.morph?.slice(),point=[0,0,0];
 for(let i=0;i<vertices.length;i+=12){map.point(Array.from(mesh.vertices.subarray(i,i+3)),point);vertices.set(point,i);}
 if(morph)for(let i=0;i<morph.length;i+=6){map.point(Array.from(mesh.morph.subarray(i,i+3)),point);morph.set(point,i);}
 const result={...mesh,vertices,...(morph?{morph}:{})};
 const diagnostics=dimensionMeshDiagnostics(mesh,result);
 if(validate&&(diagnostics.folded||diagnostics.collapsed))throw new Error('Изменение размеров деформирует исходные треугольники; уменьшите изменение размеров.');
 if(morph&&validate){const open=dimensionMeshDiagnostics({vertices:mesh.morph,indices:mesh.indices},{vertices:morph},6);if(open.folded||open.collapsed)throw new Error('Изменение размеров деформирует открытые створки; уменьшите изменение размеров.');}
 normals(vertices,mesh.indices,12);if(morph)normals(morph,mesh.indices,6);
 // Only declared geometric positions are mapped. Colours, index triples,
 // travel ranges and normals must never be mistaken for positions.
 const positions=new Set(['origin','openOrigin','end','openEnd','point','position','muscle','closed','open','landmark','accessoryLandmark','points','guide','commissures','papillary','sourceEndpoints','ra','la','atrial','ventricular']);
 const mappedData=(value,key='')=>{
  if(Array.isArray(value))return positions.has(key)&&value.length===3&&value.every(Number.isFinite)?map.point(value):value.map(item=>mappedData(item,key));
  if(value&&typeof value==='object'&&!ArrayBuffer.isView(value))return Object.fromEntries(Object.entries(value).map(([name,item])=>[name,mappedData(item,positions.has(key)?key:name)]));
  return value;
 };
 for(const key of ['parts','leaflets','chords','insertions','apparatus','reconstructedPapillary','landmarks','accessory','accessoryLandmark'])if(mesh[key])result[key]=key==='landmarks'?Object.fromEntries(Object.entries(mesh[key]).map(([name,p])=>[name,map.point(p)])):mappedData(mesh[key],key);
 return result;
}

export function createDimensionModel(anatomy,input={},fields={}){
 const map=createDimensionMap(anatomy,input,fields);if(map.identity)return anatomy;
 const meshes=Object.fromEntries(Object.entries(anatomy.meshes).map(([name,mesh])=>[name,mapDimensionMesh(mesh,map)]));
 return {...anatomy,meshes,centers:anatomy.centers.map(p=>map.point(p)),dimensionSource:anatomy,dimensionMap:map,dimensionModel:{parameters:map.parameters,educational:true}};
}

function createMapFromFields(p,active,sharedStencils=null,cacheMetrics=true){
 const identity=Object.values(p).every(v=>v===1),metrics=new WeakMap(),stats={metricBuilds:0,metricHits:0,stencilBuilds:0,stencilHits:0},coefficients=active.flatMap(row=>[row.cavity-1,row.wall-1]);
 const point=(position,out=[0,0,0])=>{
  if(position.length<3||!position.every(Number.isFinite))throw new TypeError('Expected finite source position');
  const source=[...position],delta=[0,0,0];let total=0;
  for(const {field,cavity,wall,pinWeight}of active){
   const q=field.sample(source);if(!q.valid||!(q.wallThickness>0))continue;
   const weight=smooth(q.axial/.18)*smooth((1-q.axial)/.16)*(q.support??0)*(pinWeight?pinWeight(source):1);if(!weight)continue;
   const depth=q.wallDepth,radius=q.innerRadius+depth*q.wallThickness;
   // Independent inner-radius and wall-width changes; cavity does not scale
   // wall thickness. The interior field vanishes at the polar axis. Exterior
   // influence fades to zero instead of translating remote vessels/atria.
   const inner=q.innerRadius*(cavity-1),outer=inner+q.wallThickness*(wall-1);
   const displacement=depth<0?inner*Math.max(0,radius/q.innerRadius):depth<=1?inner+depth*(outer-inner):outer*(1-smooth((radius-q.outerRadius)/.3));
   for(let k=0;k<3;k++)delta[k]+=q.radialDirection[k]*displacement*weight;
   total+=weight;
  }
  // A shared septal point has ONE image, regardless of mesh/chamber ownership.
  // Overlapping LV/RV fields blend; opposing walls are never moved separately.
  for(let k=0;k<3;k++)out[k]=source[k]+delta[k]/Math.max(1,total);
  return out;
 };
 const matches=(record,position)=>record&&record.source.every((v,k)=>v===position[k]);
 const differential=position=>{
  const cached=cacheMetrics?metrics.get(position):null;if(matches(cached,position)){stats.metricHits++;return cached.value;}
  const h=1e-4;let columns;
  if(sharedStencils){
   let stencil=sharedStencils.get(position);if(!matches(stencil,position)){stencil={source:Array.from(position),gradient:new Float64Array(active.length*18)};
    for(let k=0;k<3;k++){const a=Array.from(position),b=Array.from(position);a[k]+=h;b[k]-=h;const pa=dimensionBasis(active,a),pb=dimensionBasis(active,b);for(let j=0;j<active.length*2;j++)for(let n=0;n<3;n++)stencil.gradient[j*9+k*3+n]=(pa[j*3+n]-pb[j*3+n])/(2*h);}
    sharedStencils.set(position,stencil);stats.stencilBuilds++;
   }else stats.stencilHits++;
   columns=[[1,0,0],[0,1,0],[0,0,1]];for(let j=0;j<coefficients.length;j++)for(let k=0;k<3;k++)for(let n=0;n<3;n++)columns[k][n]+=coefficients[j]*stencil.gradient[j*9+k*3+n];
  }else columns=[0,1,2].map(k=>{const a=position.slice(),b=position.slice();a[k]+=h;b[k]-=h;const pa=point(a),pb=point(b);return pa.map((v,i)=>(v-pb[i])/(2*h));});
  const cofactor=[cross(columns[1],columns[2]),cross(columns[2],columns[0]),cross(columns[0],columns[1])],value=Object.freeze({position:Object.freeze(point(position)),cofactor:Object.freeze(cofactor.map(row=>Object.freeze(row))),determinant:dot(columns[0],cofactor[0])});metrics.set(position,{source:Array.from(position),value});stats.metricBuilds++;return value;
 };
 const map={point,differential,identity,parameters:p};dimensionSnapshots.set(map,{parameters:p,active,stats});return map;
}

// For a fixed set of active source fields, displacement is linear in cavity
// and wall coefficients. Its support, pins and overlap denominator depend only
// on source position. Cache their central-difference stencils across edits;
// the public point() calculation above keeps its original arithmetic.
function dimensionBasis(active,position){
 const result=new Float64Array(active.length*6);let total=0;
 for(let i=0;i<active.length;i++){
  const {field,pinWeight}=active[i],q=field.sample(position);if(!q.valid||!(q.wallThickness>0))continue;const weight=smooth(q.axial/.18)*smooth((1-q.axial)/.16)*(q.support??0)*(pinWeight?pinWeight(position):1);if(!weight)continue;
  const depth=q.wallDepth,radius=q.innerRadius+depth*q.wallThickness,fade=depth>1?1-smooth((radius-q.outerRadius)/.3):1,cavity=q.innerRadius*(depth<0?Math.max(0,radius/q.innerRadius):fade),wall=depth<0?0:q.wallThickness*(depth<=1?depth:fade);
  for(let k=0;k<3;k++){result[i*6+k]=q.radialDirection[k]*cavity*weight;result[i*6+3+k]=q.radialDirection[k]*wall*weight;}total+=weight;
 }
 const denominator=Math.max(1,total);for(let i=0;i<result.length;i++)result[i]/=denominator;return result;
}
export function dimensionComputationStats(map){const record=dimensionSnapshots.get(map);return record?{...record.stats}:null;}

export function serializeDimensionMap(map){
 const data=dimensionSnapshots.get(map);if(!data)throw new TypeError('Unknown dimension map');
 return {kind:'dimension-map-v1',parameters:{...data.parameters},active:data.active.map(row=>({field:serializeWallField(row.field),cavity:row.cavity,wall:row.wall,...(row.constraint?{constraint:serializeAtrialBoundaryConstraint(row.constraint),id:row.id}:{})}))};
}
export function restoreDimensionMap(snapshot,{takeOwnership=false}={}){
 if(snapshot?.kind!=='dimension-map-v1'||!Array.isArray(snapshot.active))throw new TypeError('Invalid dimension-map snapshot');const p=normalizeDimensions(snapshot.parameters);
 const active=snapshot.active.map(row=>{if(!Number.isFinite(row.cavity)||row.cavity<.8||row.cavity>1.25||!Number.isFinite(row.wall)||row.wall<.8||row.wall>1.25)throw new TypeError('Invalid dimension-map coefficients');const field=restoreWallField(row.field,{takeOwnership}),constraint=row.constraint?restoreAtrialBoundaryConstraint(row.constraint,{takeOwnership}):null;return {field,cavity:row.cavity,wall:row.wall,...(constraint?{constraint,pinWeight:constraint.weight,id:row.id}:{})};});
 return createMapFromFields(p,active);
}
