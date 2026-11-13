import {buildHeartCase,normalizeHeartParameters} from './constructor-model.js';
import {DEFAULT_DIMENSIONS,dimensionsUnchanged,measureVentricularDimensions,measureAtrialDimensions,dimensionComputationStats} from './dimensions.js';
import {createLvWallField,createRvWallField,createRaWallField,createLaWallField} from './pathology.js';
import {prepareTissueScenario} from './prepared-tissue.js';
import {createValveGeometry} from './valves.js';
import {createConductionGeometry} from './paths.js';
import {appendAccessoryPath} from './accessory-path.js';
import {createGeometryEcgSource,createGeometryEcgCorrection,geometryEcgSignature,ventricularGeometryEcgKey} from './geometry-ecg.js';
import {createAtrialGeometryEcgSource,createAtrialGeometryEcgCorrection,atrialGeometryEcgKey} from './atrial-geometry-ecg.js';
import {fascicularSourceOrigins} from './fascicular-model.js';

export const preparedTissueKey=p=>JSON.stringify([p.scenario,p.optionsKey]);
export function constructorTissueOptions(p){return {dimensions:Object.fromEntries(Object.keys(DEFAULT_DIMENSIONS).map(k=>[k,p[k]])),accessory:p.accessory,hypertrophy:p.hypertrophy,hypertrophySeverity:p.hypertrophySeverity,tissueSeverity:p.tissueSeverity,territory:p.territory};}

/** CPU-only preparation, shared by worker and tests. Source/cache buffers stay
 * owned by this preparer; sending a result must not transfer/detach them. */
export function createConstructorPreparer(anatomy){
 if(!anatomy?.meshes?.body||!Array.isArray(anatomy.centers)||!anatomy.metadata)throw new TypeError('Нет исходной анатомии для подготовки');
 const state={baseAnatomy:anatomy},stats={sourceBuilds:0,ventricularProjections:0,atrialProjections:0,measurementBuilds:0,atrialMeasurementBuilds:0};let sourceCache=null,ventricularCache=null,atrialCache=null,measurementCache=null,atrialMeasurementCache=null;
 return {get stats(){return {...stats,dimension:dimensionComputationStats(state.anatomy?.dimensionMap)};},prepare(input){
  const p=normalizeHeartParameters(input);let heartCase=buildHeartCase(p);const invalid=heartCase.issues.filter(i=>i.severity==='error');if(invalid.length)throw new Error(invalid.map(i=>i.message).join(' '));
  const options=constructorTissueOptions(p);let prepared=prepareTissueScenario(state,heartCase.tissueScenario,options);
  if(!prepared.anatomy.dimensionModel?.valves){const a=prepared.anatomy,conduction=appendAccessoryPath(createConductionGeometry(a),a,p.accessory);prepared={...prepared,anatomy:{...a,dimensionModel:{parameters:options.dimensions,valves:createValveGeometry(a),conduction,conductionSource:conduction,precomputed:true}}};}
  if(!dimensionsUnchanged(p)){
   const a=prepared.anatomy,atrialDimensions=p.raCavityScale!==1||p.laCavityScale!==1,sourceKey=JSON.stringify([p.hypertrophy,p.hypertrophy==='none'?0:p.hypertrophySeverity,atrialDimensions]);
   if(sourceCache?.key!==sourceKey){const network=a.dimensionModel.conductionSource,focus=network.parts.find(part=>part.path==='ventricular-focus')?.points[0];sourceCache={key:sourceKey,ventricular:createGeometryEcgSource(a.dimensionSource,{ventricularFocus:focus??null,fascicularOrigins:fascicularSourceOrigins(network)}),atrial:atrialDimensions?createAtrialGeometryEcgSource(a.dimensionSource,network):null};ventricularCache=null;atrialCache=null;stats.sourceBuilds++;}
   const ventricularKey=ventricularGeometryEcgKey(p);if(ventricularCache?.key!==ventricularKey){ventricularCache={key:ventricularKey,correction:createGeometryEcgCorrection(sourceCache.ventricular,a.dimensionMap,p)};stats.ventricularProjections++;}
   if(atrialDimensions){const atrialKey=atrialGeometryEcgKey(p);if(atrialCache?.key!==atrialKey){atrialCache={key:atrialKey,correction:createAtrialGeometryEcgCorrection(sourceCache.atrial,a.dimensionMap,p)};stats.atrialProjections++;}}
   const signature=geometryEcgSignature(p),correction={...ventricularCache.correction,signature,...(atrialDimensions?{atrial:{...atrialCache.correction,signature}}:{})};
   heartCase=buildHeartCase(p,{geometryCorrection:correction});
  }
  // Atrial fields pin every other source chamber vertex and centre exactly;
  // they cannot change either ventricular radial measurement.
  const measureKey=JSON.stringify([p.lvCavityScale,p.lvWallScale,p.rvCavityScale,p.rvWallScale,p.hypertrophy,p.hypertrophySeverity]);if(measurementCache?.key!==measureKey){const a=prepared.anatomy;measurementCache={key:measureKey,lv:measureVentricularDimensions(a,createLvWallField(a)),rv:measureVentricularDimensions(a,createRvWallField(a))};stats.measurementBuilds++;}
  const atrialMeasureKey=JSON.stringify([measureKey,p.raCavityScale,p.laCavityScale]);if(atrialMeasurementCache?.key!==atrialMeasureKey){const a=prepared.anatomy;atrialMeasurementCache={key:atrialMeasureKey,ra:measureAtrialDimensions(a,createRaWallField(a)),la:measureAtrialDimensions(a,createLaWallField(a))};stats.atrialMeasurementBuilds++;}
  state.anatomy=prepared.anatomy;state.wallField=prepared.field;state.tissueScenario=prepared.scenario;state.tissueOptionsKey=prepared.optionsKey;
  return {parameters:p,signature:JSON.stringify(p),heartCase,prepared,geometryKey:preparedTissueKey(prepared),measurements:{lv:measurementCache.lv,rv:measurementCache.rv,ra:atrialMeasurementCache.ra,la:atrialMeasurementCache.la}};
 }};
}
