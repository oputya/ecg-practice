import {createLvWallField,createRvWallField} from './pathology.js';
import {normalizeDimensions} from './dimensions.js';
import {tissueScenarioSample} from './tissue-scenarios.js';

// Reduced educational forward DIFFERENCE, added to the existing teaching QRS.
// Sources occupy supported source-wall cells. There is no torso mesh, fibre
// model, patient electrode registration, absolute conductivity or inverse fit.
// Each cell carries grad(activation phase) * volume. Under deformation it is
// transferred by det(F) F^-T, rather than a global voltage/mass multiplier.
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const mul=(a,k)=>a.map(x=>x*k);
const clamp=x=>Math.max(0,Math.min(1,x));
export const GEOMETRY_ECG_LEADS=Object.freeze(['I','II','V1','V2','V3','V4','V5','V6']);
// Illustrative fixed electrodes in atlas axes: x subject-left, y superior,
// z anterior. They do not claim clinical placement on a measured torso.
const ELECTRODES=[[-4,3,0],[4,3,0],[2,-5,0],[-.4,.4,2.5],[.4,.4,2.5],[1,0,2.5],[1.6,-.4,2.3],[2.3,-.4,1.5],[2.8,-.4,.7]];
const SIGNATURE_KEYS=['lvCavityScale','lvWallScale','rvCavityScale','rvWallScale','hypertrophy','hypertrophySeverity','bundle','accessory','normalPr','pr','qrs','axis','tissue','tissueSeverity','territory'];
export const geometryEcgSignature=p=>JSON.stringify(SIGNATURE_KEYS.map(key=>p[key]));
function basis(field){const ref=Math.abs(field.axis[1])<.9?[0,1,0]:[1,0,0],u=cross(field.axis,ref),length=Math.hypot(...u);return [mul(u,1/length),cross(field.axis,mul(u,1/length))];}
function territoryAngle(field,territory){const [u,v]=basis(field),direction={anterior:[0,0,1],inferior:[0,-1,0],lateral:[1,0,0]}[territory];return Math.atan2(dot(direction,v),dot(direction,u));}
export function dipoleLeadWeights(position,moment){
 const potentials=ELECTRODES.map(e=>{const d=e.map((x,k)=>x-position[k]),r=Math.hypot(...d);if(r<.15)throw new Error('Источник слишком близок к условному электроду');return dot(moment,d)/(r*r*r);});
 const [ra,la,ll]=potentials,wct=(ra+la+ll)/3;
 return [la-ra,ll-ra,...potentials.slice(3).map(v=>v-wct)];
}
/** Transfer a material dipole (volume * phase gradient), with a positive local
 * Jacobian guard. Source and target arrays are never mutated. */
export function transferGeometryDipole(cell,map){
 if(map.identity)return {position:cell.position,moment:cell.moment,determinant:1};
 const h=1e-4,columns=[0,1,2].map(k=>{const a=cell.position.slice(),b=cell.position.slice();a[k]+=h;b[k]-=h;const pa=map.point(a),pb=map.point(b);return pa.map((v,i)=>(v-pb[i])/(2*h));});
 const cofactor=[cross(columns[1],columns[2]),cross(columns[2],columns[0]),cross(columns[0],columns[1])],determinant=dot(columns[0],cofactor[0]);
 if(!Number.isFinite(determinant)||determinant<=.02||determinant>20)throw new Error('Изменение размеров нарушает локальную геометрию электрических источников');
 return {position:map.point(cell.position),moment:[0,1,2].map(k=>cofactor.reduce((s,c,j)=>s+c[k]*cell.moment[j],0)),determinant};
}
function activation(cell,p){
 let scale=1,delay=0;
 if(p.bundle==='rbbb'){scale=cell.chamber===2?.7:.8;delay=cell.chamber===2?.23:0;}
 if(p.bundle==='lbbb'){scale=cell.chamber===3?.7:.8;delay=cell.chamber===3?.23:0;}
 if(p.accessory!=='none'){
  delay=clamp((p.normalPr-p.pr)/p.qrs);scale=1-delay;
  // Explicit annular-to-apical educational shortcut; no claim of AP mapping.
  const selected=cell.chamber===(p.accessory==='left'?3:2),early=.04+.82*cell.wall.axial;
  if(selected&&early<delay+scale*cell.phase)return {phase:early,moment:mul(cell.axis,cell.volume*.82/cell.extent),halfWidth:0,width:.075};
 }
 return {phase:delay+scale*cell.phase,moment:mul(cell.moment,scale),halfWidth:cell.phaseHalfWidth*scale,width:.075*scale};
}
function pulseIntegral(x){return x<=-1?0:x>=1?1:.5*(x+1)+Math.sin(Math.PI*x)/(2*Math.PI);}
// Integrate the upstroke over a radial cell's activation interval. Sampling a
// single mid-layer phase otherwise creates artificial three-layer QRS ripples.
export function sourceUpstroke(phase,onset,halfWidth,width){
 if(halfWidth>1e-12)return (pulseIntegral((phase-onset+halfWidth)/width)-pulseIntegral((phase-onset-halfWidth)/width))/(2*halfWidth);
 const x=(phase-onset)/width;return Math.abs(x)<1?.5*(1+Math.cos(Math.PI*x))/width:0;
}
function project(cells,source,map,p,{difference=false,gain=1}={}){
 const count=257,values=Object.fromEntries(GEOMETRY_ECG_LEADS.map(lead=>[lead,new Float64Array(count)]));
 const angle=(p.axis-60)*Math.PI/180,rotate=m=>[m[0]*Math.cos(angle)-m[1]*Math.sin(angle),m[0]*Math.sin(angle)+m[1]*Math.cos(angle),m[2]];
 let minDeterminant=Infinity,maxDeterminant=0;
 for(const cell of cells){
  const a=activation(cell,p),moment=rotate(a.moment),before=dipoleLeadWeights(cell.position,moment),moved=transferGeometryDipole({...cell,moment},map),after=dipoleLeadWeights(moved.position,moved.moment);
  minDeterminant=Math.min(minDeterminant,moved.determinant);maxDeterminant=Math.max(maxDeterminant,moved.determinant);
  let viable=1;
  if(p.tissue==='necrosis'&&cell.chamber===3)viable-=tissueScenarioSample(cell.wall,'necrosis',{severity:p.tissueSeverity,angle:territoryAngle(source.fields.lv,p.territory),width:Math.PI/2,depth:1}).weight;
  const first=Math.max(1,Math.floor((a.phase-a.halfWidth-a.width)*(count-1))),last=Math.min(count-2,Math.ceil((a.phase+a.halfWidth+a.width)*(count-1)));
  for(let n=first;n<=last;n++){const weight=sourceUpstroke(n/(count-1),a.phase,a.halfWidth,a.width)*viable*gain;if(!weight)continue;for(let k=0;k<GEOMETRY_ECG_LEADS.length;k++)values[GEOMETRY_ECG_LEADS[k]][n]+=(difference?after[k]-before[k]:after[k])*weight;}
 }
 return {values,minDeterminant,maxDeterminant};
}
export function createGeometryEcgSource(anatomy,{fields={},axialBins=24,angularBins=64,depthBins=5}={}){
 for(const [name,value,min,max]of [['axialBins',axialBins,8,48],['angularBins',angularBins,16,128],['depthBins',depthBins,2,8]])if(!Number.isInteger(value)||value<min||value>max)throw new RangeError('Unsupported source quadrature: '+name);
 fields={lv:fields.lv??createLvWallField(anatomy),rv:fields.rv??createRvWallField(anatomy)};
 const cells=[],counts={lv:0,rv:0};
 for(const [name,chamber]of [['lv',3],['rv',2]]){
  const field=fields[name],[u,v]=basis(field),extent=dot(field.apex.map((x,k)=>x-field.base[k]),field.axis),dz=extent*.6/axialBins,da=2*Math.PI/angularBins;
  for(let z=0;z<axialBins;z++)for(let j=0;j<angularBins;j++){
   const axial=.2+(z+.5)*.6/axialBins,angle=(j+.5)*da,direction=add(mul(u,Math.cos(angle)),mul(v,Math.sin(angle))),center=add(field.base,mul(field.axis,extent*axial)),wall=field.sample(add(center,direction));
   if(!wall.valid||wall.support<.99)continue;
   for(let depth=0;depth<depthBins;depth++){
    const d=(depth+.5)/depthBins,r=wall.innerRadius+wall.wallThickness*d,position=add(center,mul(direction,r)),q=field.sample(position),tangent=add(mul(u,-Math.sin(angle)),mul(v,Math.cos(angle))),gradient=add(mul(direction,.48/wall.wallThickness),add(mul(field.axis,.18/extent),mul(tangent,.04*Math.sin(angle)/r))),ri=wall.innerRadius+wall.wallThickness*depth/depthBins,ro=wall.innerRadius+wall.wallThickness*(depth+1)/depthBins,volume=(ro*ro-ri*ri)/2*da*dz;
    // The two polar fields can overlap in the shared septal wall. Assign those
    // source cells to LV; do not count the same myocardial region twice or
    // leave an RV-labelled live source inside a selected LV necrosis sector.
    if(chamber===2){const other=fields.lv.sample(position);if(other.valid&&other.support>=.99&&other.wallDepth>=0&&other.wallDepth<=1)continue;}
    cells.push({position,moment:mul(gradient,volume),phase:.08+.48*d+.18*axial+.04*(1-Math.cos(angle)),phaseHalfWidth:.48/(2*depthBins),chamber,wall:q,axis:field.axis,extent,volume});counts[name]++;
   }
  }
 }
 if(counts.lv<50||counts.rv<50)throw new Error('Недостаточно достоверных участков стенки для электрического расчёта');
 const source={cells,fields,counts},normal={axis:60,bundle:'none',accessory:'none',tissue:'normal'},identity={identity:true},reference=project(cells,source,identity,normal);
 const peak=Math.max(...Object.values(reference.values).map(values=>Math.max(...values.map(Math.abs))));if(!(peak>1e-8))throw new Error('Не удалось нормировать учебные электрические источники');
 // One fixed calibration for the source atlas, NOT per-lead/per-edit scaling.
 return {...source,gain:1/peak,quadrature:{axialBins,angularBins,depthBins},kind:'supported-wall dipoles in a homogeneous infinite conductor',electrodes:ELECTRODES.map(p=>p.slice())};
}
export function createGeometryEcgCorrection(source,map,p){
 normalizeDimensions(p);
 const {values,minDeterminant,maxDeterminant}=project(source.cells,source,map,p,{difference:true,gain:source.gain});
 for(const valuesForLead of Object.values(values))if(!valuesForLead.every(Number.isFinite))throw new Error('Неконечный результат геометрического расчёта ЭКГ');
 return {kind:'geometry-dipoles-v1',signature:geometryEcgSignature(p),values,sourceCounts:{...source.counts},minDeterminant,maxDeterminant,calibration:'one source-atlas gain; normalized QRS phase; illustrative electrodes; QRS geometry difference only'};
}
