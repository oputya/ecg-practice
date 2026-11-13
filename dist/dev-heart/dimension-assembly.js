import {createDimensionModel,mapDimensionMesh} from './dimensions.js';
import {createValveGeometry} from './valves.js';
import {createConductionGeometry} from './paths.js';
import {appendAccessoryPath} from './accessory-path.js';
const sourceAssemblies=new WeakMap();

// Finish and validate both valve states and all conduction buffers BEFORE a
// renderer replaces the current anatomy. A rejected edit leaves its GPU intact.
export function createDimensionAssembly(anatomy,parameters,accessory='none',fields={}){
 const sized=createDimensionModel(anatomy,parameters,fields);if(sized===anatomy)return anatomy;
 let source=sourceAssemblies.get(anatomy);if(!source){source={valves:createValveGeometry(anatomy),conduction:createConductionGeometry(anatomy),sides:new Map()};sourceAssemblies.set(anatomy,source);}
 if(!source.sides.has(accessory))source.sides.set(accessory,appendAccessoryPath(source.conduction,anatomy,accessory));
 const valves=mapDimensionMesh(source.valves,sized.dimensionMap),conductionSource=source.sides.get(accessory),conduction=mapDimensionMesh(conductionSource,sized.dimensionMap);
 return {...sized,dimensionModel:{...sized.dimensionModel,valves,conduction,conductionSource}};
}
