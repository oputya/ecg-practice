import {createDimensionModel,mapDimensionMesh} from './dimensions.js';
import {createValveGeometry} from './valves.js';
import {createConductionGeometry} from './paths.js';
import {appendAccessoryPath} from './accessory-path.js';

// Finish and validate both valve states and all conduction buffers BEFORE a
// renderer replaces the current anatomy. A rejected edit leaves its GPU intact.
export function createDimensionAssembly(anatomy,parameters,accessory='none',fields={}){
 const sized=createDimensionModel(anatomy,parameters,fields);if(sized===anatomy)return anatomy;
 const valves=mapDimensionMesh(createValveGeometry(anatomy),sized.dimensionMap),conduction=mapDimensionMesh(appendAccessoryPath(createConductionGeometry(anatomy),anatomy,accessory),sized.dimensionMap);
 return {...sized,dimensionModel:{...sized.dimensionModel,valves,conduction}};
}
