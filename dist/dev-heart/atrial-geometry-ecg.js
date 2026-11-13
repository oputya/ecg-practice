import {createRaWallField,createLaWallField} from './pathology.js';
import {dipoleLeadWeights,transferGeometryDipole,sourceUpstroke,GEOMETRY_ECG_LEADS,geometryEcgSignature} from './geometry-ecg.js';

// Supported-wall source differences added to existing teaching P waves. This
// does not solve atrial electrophysiology, fibre propagation or a torso model.
const dot=(a,b)=>a.reduce((s,v,k)=>s+v*b[k],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mul=(a,k)=>a.map(v=>v*k),add=(a,b)=>a.map((v,k)=>v+b[k]);
const originFor=p=>p.rhythm==='sinus'?'sinus':p.rhythm==='atrial'?'ectopic':p.rhythm==='junctional'&&p.junctionalAtria==='retrograde'?'retrograde':null;
export const atrialGeometryEcgKey=p=>JSON.stringify(['lvCavityScale','lvWallScale','rvCavityScale','rvWallScale','raCavityScale','laCavityScale','hypertrophy','hypertrophySeverity','rhythm','atrialAxis','junctionalAtria'].map(key=>p[key]));

// Fix the illustrative propagation length to the actual source anatomy.
// Normalizing by the furthest quadrature cell changes activation timing when
// the integration grid changes. The maximum distance on each source triangle
// is attained at a vertex, so this reference is independent of quadrature.
function sourcePhaseScales(anatomy,origins){
 const body=anatomy?.meshes?.body,stride=anatomy?.metadata?.stride??12,structures=anatomy?.metadata?.structures?.filter(s=>s.layer==='body'&&(s.chamber===0||s.chamber===1));
 if(!body?.vertices||!structures?.length)throw new Error('Нет исходной поверхности предсердий для нормировки времени');
 const result={};for(const [name,origin]of Object.entries(origins)){
  let maximum=0;
  for(const structure of structures)for(let i=structure.vertexStart;i<structure.vertexStart+structure.vertices;i++){
   const offset=i*stride;maximum=Math.max(maximum,Math.hypot(body.vertices[offset]-origin[0],body.vertices[offset+1]-origin[1],body.vertices[offset+2]-origin[2]));
  }
  if(!(maximum>1e-8)||!Number.isFinite(maximum))throw new Error('Недостаточная протяжённость исходной поверхности предсердий');result[name]=maximum;
 }
 return Object.freeze(result);
}
function project(source,map,p,{difference=false,gain=source.gain??1}={}){
 const count=257,values=Object.fromEntries(GEOMETRY_ECG_LEADS.map(lead=>[lead,new Float64Array(count)])),origin=originFor(p),angle=p.rhythm==='atrial'?-(p.atrialAxis+60)*Math.PI/180:0,c=Math.cos(angle),s=Math.sin(angle);let minDeterminant=Infinity,maxDeterminant=0;
 for(const cell of source.cells){
  const activation=origin?cell.activation[origin]:null,moment=activation?[activation.moment[0]*c-activation.moment[1]*s,activation.moment[0]*s+activation.moment[1]*c,activation.moment[2]]:[0,0,0],moved=transferGeometryDipole({...cell,moment},map);
  minDeterminant=Math.min(minDeterminant,moved.determinant);maxDeterminant=Math.max(maxDeterminant,moved.determinant);if(!activation)continue;
  const before=dipoleLeadWeights(cell.position,moment),after=dipoleLeadWeights(moved.position,moved.moment),first=Math.max(1,Math.floor((activation.phase-activation.halfWidth-.075)*(count-1))),last=Math.min(count-2,Math.ceil((activation.phase+activation.halfWidth+.075)*(count-1)));
  for(let n=first;n<=last;n++){const weight=sourceUpstroke(n/(count-1),activation.phase,activation.halfWidth,.075)*gain;for(let k=0;k<GEOMETRY_ECG_LEADS.length;k++)values[GEOMETRY_ECG_LEADS[k]][n]+=(difference?after[k]-before[k]:after[k])*weight;}
 }
 for(const v of Object.values(values))if(!v.every(Number.isFinite))throw new Error('Неконечный геометрический расчёт предсердий');
 return {values,minDeterminant,maxDeterminant,origin};
}
export function createAtrialGeometryEcgSource(anatomy,conduction,{fields={},axialBins=48,angularBins=96,depthBins=5}={}){
 for(const [value,min,max]of [[axialBins,8,96],[angularBins,16,192],[depthBins,2,8]])if(!Number.isInteger(value)||value<min||value>max)throw new RangeError('Unsupported atrial quadrature');
 const origins={};for(const [name,path]of [['sinus','sa'],['ectopic','atrial-focus'],['retrograde','av']]){const part=conduction?.parts?.find(p=>p.path===path),point=part?.points?.[0];if(!Array.isArray(point)||point.length!==3||!point.every(Number.isFinite))throw new Error('Нет зарегистрированного предсердного источника: '+name);origins[name]=point.slice();}
 const phaseScales=sourcePhaseScales(anatomy,origins);
 fields={ra:fields.ra??createRaWallField(anatomy),la:fields.la??createLaWallField(anatomy)};const cells=[],counts={ra:0,la:0};
 for(const [id,chamber]of [['ra',0],['la',1]]){
  const field=fields[id],ref=Math.abs(field.axis[1])<.9?[0,1,0]:[1,0,0],raw=cross(field.axis,ref),u=mul(raw,1/Math.hypot(...raw)),v=cross(field.axis,u),dz=field.extent/axialBins,da=2*Math.PI/angularBins;
  for(let z=0;z<axialBins;z++)for(let j=0;j<angularBins;j++){
   // Subdivide the 24x48 source wall grid twice by default, over its full
   // available axial range. Grid refinement then subdivides the same cells
   // instead of shifting samples across piecewise field-gradient boundaries.
   const axial=(z+.5)/axialBins,angle=(j+.5)*da,direction=add(mul(u,Math.cos(angle)),mul(v,Math.sin(angle))),center=add(field.base,mul(field.axis,field.extent*axial)),wall=field.sample(add(center,direction));if(!wall.valid||wall.support<=0)continue;
   for(let d=0;d<depthBins;d++){
    const depth=(d+.5)/depthBins,r=wall.innerRadius+wall.wallThickness*depth,position=add(center,mul(direction,r)),q=field.sample(position),ri=wall.innerRadius+wall.wallThickness*d/depthBins,ro=wall.innerRadius+wall.wallThickness*(d+1)/depthBins;let confidence=wall.support;
    // All four ray crossings must exist (valid). Taper their existing support
    // continuously instead of thresholding source occupancy at 0.99; that
    // threshold aliases the wall-grid boundary when quadrature changes.
    if(chamber===0){const other=fields.la.sample(position);if(other.valid&&other.wallDepth>=0&&other.wallDepth<=1)confidence*=1-other.support;}
    if(confidence<=1e-12)continue;const volume=(ro*ro-ri*ri)/2*da*dz*confidence;
    cells.push({position,chamber,volume,wall:q,activation:{}});counts[id]++;
   }
  }
 }
 if(counts.ra<50||counts.la<50)throw new Error('Недостаточно подтверждённых стенок предсердий для электрического расчёта');
 for(const [name,origin]of Object.entries(origins)){
  const maximum=phaseScales[name];
  for(const cell of cells){const delta=cell.position.map((v,k)=>v-origin[k]),distance=Math.hypot(...delta),gradient=distance>1e-8?mul(delta,.74/(maximum*distance)):[0,0,0];cell.activation[name]={phase:.08+.74*distance/maximum,moment:mul(gradient,cell.volume),halfWidth:Math.abs(dot(gradient,cell.wall.radialDirection))*cell.wall.wallThickness/(2*depthBins)};}
 }
 const source={cells,fields,origins,counts},normal=project(source,{identity:true},{rhythm:'sinus'}),peak=Math.max(...Object.values(normal.values).map(v=>Math.max(...v.map(Math.abs))));if(!(peak>1e-8))throw new Error('Не удалось нормировать предсердное поле');
 return {...source,phaseScales,phaseScaleKind:'maximum registered-origin distance on source atrial body vertices; independent of quadrature',gain:.15/peak,calibration:'one fixed atlas-source gain to a 0.15 mV peak; no per-edit/per-lead fitting',quadrature:{axialBins,angularBins,depthBins},kind:'illustrative distance-phase atrial wall dipoles; not a tissue propagation solver'};
}
export function createAtrialGeometryEcgCorrection(source,map,p){
 return {kind:'atrial-geometry-dipoles-v1',signature:geometryEcgSignature(p),...project(source,map,p,{difference:true}),sourceCounts:{...source.counts},calibration:source.calibration};
}
export function projectAtrialGeometryEcg(source,p,map={identity:true}){
 return {kind:'atrial-geometry-forward-v1',signature:geometryEcgSignature(p),...project(source,map,p),sourceCounts:{...source.counts},calibration:source.calibration};
}
