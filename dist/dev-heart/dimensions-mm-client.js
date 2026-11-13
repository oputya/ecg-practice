import {normalizeDimensions} from './dimensions.js';
import {DIMENSION_MM_FIELDS,DIMENSION_MM_TOLERANCE} from './dimensions-mm.js';
const cancelled=()=>new DOMException('Подбор размера отменён','AbortError');
/** One bounded request at a time, without transferring/detaching source arrays.
 * Closing the dialog or changing its geometry disposes this source-bound job.
 */
export function createDimensionMmClient(anatomy,{workerFactory=()=>new Worker(new URL('./dimensions-mm-worker.js?v=heart-constructor-20261113-r18',import.meta.url),{type:'module'})}={}){
 const worker=workerFactory();let closed=false,pending=null,serial=0,closedError;
 function dispose(error=cancelled()){
  if(closed)return;closed=true;closedError=error;worker.terminate();pending?.reject(error);pending=null;
 }
 worker.onmessage=({data})=>{
  if(closed)return;
  if(data.type==='error'&&data.fatal){dispose(Error(data.message));return;}
  if(!pending||data.id!==pending.id)return;
  const job=pending;pending=null;
  if(data.type==='error'){job.reject(Error(data.message??'Не удалось подобрать размер'));return;}
  try{
   const result=data.result;if(data.type!=='result'||!result||!result.parameters||Object.keys(result.parameters).length!==Object.keys(job.parameters).length)throw Error('Неверный результат подбора размера');
   const parameters=normalizeDimensions(result.parameters);
   if(Object.keys(result.parameters).some(key=>!Object.hasOwn(job.parameters,key))||Object.keys(parameters).some(key=>key!==job.name&&parameters[key]!==job.parameters[key]))throw Error('Подбор изменил посторонний параметр');
   if(!Number.isFinite(result.measurementMm)||result.measurementMm<=0||!Number.isFinite(result.errorMm)||Math.abs(result.measurementMm-job.targetMm)>DIMENSION_MM_TOLERANCE||Math.abs(result.errorMm-(result.measurementMm-job.targetMm))>1e-7||!Number.isInteger(result.evaluations)||result.evaluations<1||result.evaluations>9)throw Error('Подбор не подтвердил заданный размер');
   job.resolve({...result,parameters});
  }catch(error){job.reject(error);}
 };
 worker.onerror=()=>dispose(Error('Не удалось выполнить подбор размера'));
 try{worker.postMessage({type:'init',anatomy:{metadata:anatomy.metadata,centers:anatomy.centers,meshes:{body:{vertices:anatomy.meshes.body.vertices,indices:anatomy.meshes.body.indices}}}});}catch(error){dispose(error);throw error;}
 return Object.freeze({
  solve(name,targetMm,parameters){
   if(closed)return Promise.reject(closedError);
   if(pending)return Promise.reject(Error('Дождитесь подбора текущего размера'));
   try{if(!Object.hasOwn(DIMENSION_MM_FIELDS,name))throw new RangeError('Неизвестный размер: '+name);if(typeof targetMm!=='number'||!Number.isFinite(targetMm)||targetMm<=0)throw new RangeError('Введите положительный размер в миллиметрах');parameters=normalizeDimensions(parameters);}catch(error){return Promise.reject(error);}
   return new Promise((resolve,reject)=>{pending={id:++serial,resolve,reject,name,targetMm,parameters};try{worker.postMessage({type:'solve',id:serial,name,targetMm,parameters});}catch(error){pending=null;reject(error);}});
  },dispose,get closed(){return closed;}
 });
}
