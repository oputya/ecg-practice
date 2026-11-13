import {serializeWallField,restoreWallField} from './pathology.js';
import {serializeDimensionMap,restoreDimensionMap} from './dimensions.js';

/** Structured-clone data only. Do not detach source/cache buffers: a worker
 * keeps them for later cases, while the renderer owns its received copies. */
export function serializePreparedTissue(prepared){
 const {dimensionMap,...anatomy}=prepared.anatomy;
 return {kind:'prepared-heart-v1',anatomy:{...anatomy,...(dimensionMap?{dimensionMap:serializeDimensionMap(dimensionMap)}:{})},field:prepared.field?serializeWallField(prepared.field):null,scenario:prepared.scenario,optionsKey:prepared.optionsKey,accessorySide:prepared.accessorySide};
}
// Ownership mode is for the receiving worker-message handler only: its packet
// is already an isolated structured clone and must not be mutated afterwards.
export function restorePreparedTissue(packet,{takeOwnership=false}={}){
 if(packet?.kind!=='prepared-heart-v1'||!packet.anatomy?.meshes?.body||typeof packet.optionsKey!=='string'||!['normal','lvh','rvh','ischemia','injury','necrosis'].includes(packet.scenario)||!['none','left','right'].includes(packet.accessorySide))throw new TypeError('Invalid prepared-heart packet');
 const {dimensionMap,...anatomy}=packet.anatomy;
 for(const mesh of Object.values(anatomy.meshes))if(!(mesh.vertices instanceof Float32Array)||!(mesh.indices instanceof Uint32Array)||!mesh.vertices.every(Number.isFinite))throw new TypeError('Invalid prepared-heart geometry');
 return {anatomy:{...anatomy,...(dimensionMap?{dimensionMap:restoreDimensionMap(dimensionMap,{takeOwnership})}:{})},field:packet.field?restoreWallField(packet.field,{takeOwnership}):null,scenario:packet.scenario,optionsKey:packet.optionsKey,accessorySide:packet.accessorySide};
}
