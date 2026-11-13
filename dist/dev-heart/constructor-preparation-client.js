import {normalizeHeartParameters} from './constructor-model.js';
import {restorePreparedTissue} from './prepared-tissue-wire.js';
const aborted=()=>new DOMException('Подготовка сердца отменена','AbortError');
export function createConstructorPreparationClient(anatomy,{workerFactory=()=>new Worker(new URL('./constructor-preparation-worker.js?v=heart-constructor-20261113-r20',import.meta.url),{type:'module'})}={}){
 const worker=workerFactory();let closed=false,pending=null,serial=0,closedError;
 function dispose(error=aborted()){if(closed)return;closed=true;closedError=error;worker.terminate();pending?.reject(error);pending=null;}
 function cancel(){if(closed)return;pending?.reject(aborted());pending=null;try{worker.postMessage({type:'cancel'});}catch(error){dispose(error);}}
 worker.onmessage=({data})=>{
  if(closed)return;if(data.type==='error'&&data.fatal){dispose(Error(data.message));return;}if(!pending||data.id!==pending.id)return;
  const job=pending;pending=null;
  if(data.type==='error'){job.reject(Error(data.message??'Не удалось подготовить сердце'));return;}
  try{
   if(data.type!=='result'||data.kind!=='constructor-preparation-v1'||data.signature!==job.signature||JSON.stringify(data.parameters)!==job.signature||JSON.stringify(data.heartCase?.parameters)!==job.signature||!['baseline','applied'].includes(data.heartCase?.geometryStatus)||typeof data.geometryKey!=='string')throw new Error('Фоновый результат не соответствует текущим параметрам');
   const signal=data.heartCase.signal;if(signal?.fs!==500||signal.duration!==8||Object.keys(signal.samples??{}).length!==12||Object.values(signal.samples).some(v=>!(v instanceof Float64Array)||v.length!==4001||!v.every(Number.isFinite))||data.heartCase.record?.customSignal!==signal)throw new Error('Фоновый результат содержит неверный сигнал');
   if(!data.prepared&&data.geometryKey!==job.knownGeometryKey)throw new Error('Нет соответствующей геометрии фонового результата');
   const prepared=data.prepared?restorePreparedTissue(data.prepared,{takeOwnership:true}):null;if(prepared&&JSON.stringify([prepared.scenario,prepared.optionsKey])!==data.geometryKey)throw new Error('Геометрия фонового результата не соответствует ключу');
   if(!['lv','rv','ra','la'].every(id=>data.measurements?.[id]))throw new Error('Нет измерений фонового результата');
   for(const m of Object.values(data.measurements))if(!['diameterMm','wallMm'].every(key=>m[key]===null||Number.isFinite(m[key])&&m[key]>0)||!Number.isInteger(m.supportedRays)||!Number.isInteger(m.totalRays)||m.supportedRays<0||m.supportedRays>m.totalRays)throw new Error('Неверные измерения фонового результата');
   job.resolve({...data,prepared});
  }catch(error){job.reject(error);}
 };
 worker.onerror=()=>dispose(Error('Не удалось выполнить фоновую подготовку сердца'));
 try{worker.postMessage({type:'init',anatomy:{metadata:anatomy.metadata,centers:anatomy.centers,meshes:Object.fromEntries(Object.entries(anatomy.meshes).map(([name,m])=>[name,{vertices:m.vertices,indices:m.indices}]))}});}catch(error){dispose(error);throw error;}
 return Object.freeze({get closed(){return closed;},cancel,dispose,prepare(input,{knownGeometryKey=null}={}){
  if(closed)return Promise.reject(closedError??aborted());const parameters=normalizeHeartParameters(input),signature=JSON.stringify(parameters);cancel();if(closed)return Promise.reject(closedError??aborted());
  return new Promise((resolve,reject)=>{const id=++serial;pending={id,signature,knownGeometryKey,resolve,reject};try{worker.postMessage({type:'prepare',id,parameters,knownGeometryKey});}catch(error){pending=null;reject(error);}});
 }});
}
