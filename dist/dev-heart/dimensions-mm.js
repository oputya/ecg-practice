import {createDimensionMap,normalizeDimensions,measureVentricularDimensions,measureAtrialDimensions} from './dimensions.js';
import {createLvWallField,createRvWallField,createRaWallField,createLaWallField} from './pathology.js';
import {createAtrialBoundaryConstraint} from './atrial-dimensions.js';

export const DIMENSION_MM_FIELDS=Object.freeze({
 lvCavityScale:Object.freeze({chamber:'lv',measure:'diameterMm'}),
 lvWallScale:Object.freeze({chamber:'lv',measure:'wallMm'}),
 rvCavityScale:Object.freeze({chamber:'rv',measure:'diameterMm'}),
 rvWallScale:Object.freeze({chamber:'rv',measure:'wallMm'}),
 raCavityScale:Object.freeze({chamber:'ra',measure:'diameterMm'}),
 laCavityScale:Object.freeze({chamber:'la',measure:'diameterMm'})
});
const clamp=scale=>Math.max(.8,Math.min(1.25,Math.round(scale*10000)/10000));
export const DIMENSION_MM_TOLERANCE=.025;
const toleranceMm=DIMENSION_MM_TOLERANCE;

/** Invert the SAME supported-sector atlas measurements shown by the editor.
 * Each trial maps actual body positions and rebuilds its source wall fields;
 * no clinical diameter formula or proportional global heart scaling is used.
 * This numerical search does not authorize a geometry: the complete assembly
 * and electrical correction must still pass their normal pre-commit checks.
 */
export function createDimensionMmSolver(anatomy){
 if(anatomy?.dimensionMap&&!anatomy.dimensionMap.identity)throw new Error('Для ввода в мм нужна анатомия до изменения размеров');
 const body=anatomy?.meshes?.body;if(!body?.vertices||!body?.indices)throw new TypeError('Нет исходных поверхностей камер');
 const factories={lv:createLvWallField,rv:createRvWallField,ra:createRaWallField,la:createLaWallField},fields=Object.fromEntries(Object.entries(factories).map(([id,create])=>[id,create(anatomy)])),cache=new Map();
 function trial(input={}){
  const parameters=normalizeDimensions(input),key=JSON.stringify(parameters);if(cache.has(key))return cache.get(key);
  for(const [id,chamber]of [['ra',0],['la',1]])if(parameters[id+'CavityScale']!==1)fields[id+'Constraint']??=createAtrialBoundaryConstraint(anatomy,chamber);
  const map=createDimensionMap(anatomy,parameters,fields);let derived=anatomy;
  if(!map.identity){
   const vertices=body.vertices.slice(),point=[0,0,0];
   for(let offset=0;offset<vertices.length;offset+=12){map.point(Array.from(body.vertices.subarray(offset,offset+3)),point);vertices.set(point,offset);}
   derived={...anatomy,centers:anatomy.centers.map(p=>map.point(p)),meshes:{...anatomy.meshes,body:{...body,vertices}}};
  }
  const result={derived,identity:map.identity,measurements:{}};
  if(cache.size>=16)cache.delete(cache.keys().next().value);cache.set(key,result);return result;
 }
 function chamberMeasurement(record,id){
  if(!record.measurements[id]){const field=record.identity?fields[id]:factories[id](record.derived),measure=id==='ra'||id==='la'?measureAtrialDimensions:measureVentricularDimensions;record.measurements[id]=Object.freeze(measure(record.derived,field));}
  return record.measurements[id];
 }
 function measure(input={}){
  const record=trial(input);return record.result??=Object.freeze(Object.fromEntries(Object.keys(factories).map(id=>[id,chamberMeasurement(record,id)])));
 }
 function solve(name,targetMm,input={}){
  const field=DIMENSION_MM_FIELDS[name];if(!field)throw new RangeError('Неизвестный размер: '+name);
  if(typeof targetMm!=='number'||!Number.isFinite(targetMm)||targetMm<=0)throw new RangeError('Введите положительный размер в миллиметрах');
  const parameters=normalizeDimensions(input),samples=[];
  const evaluate=scale=>{
   const p={...parameters,[name]:scale},m=chamberMeasurement(trial(p),field.chamber),value=m[field.measure];
   if(!Number.isFinite(value)||m.supportedRays<1)throw new Error('Нет поддержанных секторов для этого размера');
   const sample={scale,value,error:value-targetMm};samples.push(sample);return sample;
  };
  let current=evaluate(parameters[name]);
  for(let iteration=0;iteration<8;iteration++){
   if(Math.abs(current.error)<=toleranceMm)return {parameters:{...parameters,[name]:current.scale},measurementMm:current.value,errorMm:current.error,evaluations:samples.length};
   const sorted=samples.slice().sort((a,b)=>a.scale-b.scale),brackets=sorted.slice(1).map((b,i)=>[sorted[i],b]).filter(([a,b])=>a.error*b.error<0),bracket=brackets.sort((a,b)=>(a[1].scale-a[0].scale)-(b[1].scale-b[0].scale))[0];
   const previous=samples.at(-2);let next;
   if(bracket){const [a,b]=bracket;next=a.scale-a.error*(b.scale-a.scale)/(b.error-a.error);if(next<=a.scale+.05*(b.scale-a.scale)||next>=b.scale-.05*(b.scale-a.scale))next=(a.scale+b.scale)/2;}
   else{const slope=previous&&(current.error-previous.error)/(current.scale-previous.scale);next=current.scale-current.error/(Number.isFinite(slope)&&Math.abs(slope)>1e-8?slope:current.value/current.scale);}
   next=clamp(next);if(samples.some(s=>s.scale===next))break;
   current=evaluate(next);
  }
  throw new RangeError('Размер не достигнут в поддержанном диапазоне 80–125%; последний допустимый вариант сохранён');
 }
 return Object.freeze({measure,solve,toleranceMm,educational:true});
}
