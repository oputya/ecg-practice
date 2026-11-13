import {createLvWallField,createRvWallField} from './pathology.js';
import {createTissueModel} from './tissue-model.js';
import {dimensionsUnchanged,normalizeDimensions} from './dimensions.js';
import {createDimensionAssembly} from './dimension-assembly.js';
export const isRegionalTissueScenario=scenario=>scenario==='ischemia'||scenario==='injury'||scenario==='necrosis';

// CPU-only candidate preparation. No visible anatomy or GPU buffers are committed here.
export function prepareTissueScenario(state,scenario,options={}){
  const key=JSON.stringify(options);if(scenario===state.tissueScenario&&key===(state.tissueOptionsKey??'{}'))return {anatomy:state.anatomy,field:state.wallField??null,scenario,optionsKey:key,accessorySide:options.accessory??'none'};
  if(!['normal','lvh','rvh','ischemia','injury','necrosis'].includes(scenario))throw new RangeError('Unknown tissue model');
  for(const name of ['tissueSeverity','hypertrophySeverity'])if(options[name]!==undefined&&(!Number.isFinite(options[name])||options[name]<0||options[name]>1))throw new RangeError('Invalid tissue severity');
  if(options.territory!==undefined&&!['anterior','inferior','lateral'].includes(options.territory))throw new RangeError('Unknown teaching territory');
  if(options.hypertrophy!==undefined&&!['none','lvh','rvh'].includes(options.hypertrophy))throw new RangeError('Unknown hypertrophy model');
  if(options.accessory!==undefined&&!['none','left','right'].includes(options.accessory))throw new RangeError('Unknown accessory pathway');
  let source=state.baseAnatomy,compoundField=null,appliedScenario=scenario;
  const dimensions=normalizeDimensions(options.dimensions),hasDimensions=!dimensionsUnchanged(dimensions);
  if(hasDimensions){
   const hypertrophy=['lvh','rvh'].includes(scenario)?scenario:options.hypertrophy??'none',severity=options.hypertrophySeverity??1,geometryKey=JSON.stringify([dimensions,hypertrophy,severity,options.accessory??'none']);
   if(state.dimensionCache?.key!==geometryKey){
    const baseKey=JSON.stringify([hypertrophy,severity]);
    if(state.dimensionBaseCache?.key!==baseKey){let base=state.baseAnatomy;if(hypertrophy!=='none'&&severity>0){const wall=hypertrophy==='rvh'?(state.rvWallField??=createRvWallField(base)):(state.lvWallField??=createLvWallField(base));base=createTissueModel(base,{...wall,hypertrophySeverity:severity},hypertrophy);}state.dimensionBaseCache={key:baseKey,anatomy:base};}
    const base=state.dimensionBaseCache.anatomy;
    const anatomy=createDimensionAssembly(base,dimensions,options.accessory??'none');
    state.dimensionCache={key:geometryKey,anatomy,field:isRegionalTissueScenario(scenario)?createLvWallField(anatomy):null};
   }
   source=state.dimensionCache.anatomy;
   if(isRegionalTissueScenario(scenario))compoundField=state.dimensionCache.field??=createLvWallField(source);else appliedScenario='normal';
  }else if(isRegionalTissueScenario(scenario)&&options.hypertrophy&&options.hypertrophy!=='none'&&(options.hypertrophySeverity??1)>0){
   // Compose in order: thicken the actual atlas wall, then measure that derived
   // wall for BOTH the colour and regional-motion masks. Sampling the original
   // wall after moving its boundaries would detach the two masks.
   const compoundKey=JSON.stringify([options.hypertrophy,options.hypertrophySeverity??1]);
   if(state.compoundTissueCache?.key!==compoundKey){
    const hypertrophyField=options.hypertrophy==='rvh'?(state.rvWallField??=createRvWallField(state.baseAnatomy)):(state.lvWallField??=createLvWallField(state.baseAnatomy));
    const anatomy=createTissueModel(state.baseAnatomy,{...hypertrophyField,hypertrophySeverity:options.hypertrophySeverity??1},options.hypertrophy);
    state.compoundTissueCache={key:compoundKey,anatomy,field:createLvWallField(anatomy)};
   }
   source=state.compoundTissueCache.anatomy;compoundField=state.compoundTissueCache.field;
  }
  let field=appliedScenario==='normal'?null:compoundField??(scenario==='rvh'?(state.rvWallField??=createRvWallField(state.baseAnatomy)):(state.lvWallField??=createLvWallField(state.baseAnatomy)));
  if(field&&Object.keys(options).length){
   field={...field,...options};
   if(options.territory){
    // Atlas axes: X towards anatomical left, Y superior, Z anterior. These are
    // broad teaching wall sectors, not measured coronary perfusion territories.
    const axis=field.axis,ref=Math.abs(axis[1])<.9?[0,1,0]:[1,0,0],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0),u=cross(axis,ref),length=Math.hypot(...u);
    u.forEach((v,i)=>u[i]=v/length);const w=cross(axis,u),direction={anterior:[0,0,1],inferior:[0,-1,0],lateral:[1,0,0]}[options.territory];field.sectorAngle=Math.atan2(dot(direction,w),dot(direction,u));
   }
  }
  const derived=createTissueModel(source,field,appliedScenario);return {anatomy:derived,field,scenario,optionsKey:key,accessorySide:options.accessory??'none'};
}
