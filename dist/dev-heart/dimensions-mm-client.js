const cancelled=()=>new DOMException('Подбор размера отменён','AbortError');
/** One bounded request at a time, without transferring/detaching source arrays.
 * Closing the dialog or changing its geometry disposes this source-bound job.
 */
export function createDimensionMmClient(anatomy,{workerFactory=()=>new Worker(new URL('./dimensions-mm-worker.js?v=heart-constructor-20261112-r7',import.meta.url),{type:'module'})}={}){
 const worker=workerFactory();let closed=false,pending=null,serial=0,closedError;
 function dispose(error=cancelled()){
  if(closed)return;closed=true;closedError=error;worker.terminate();pending?.reject(error);pending=null;
 }
 worker.onmessage=({data})=>{
  if(closed)return;
  if(data.type==='error'&&data.fatal){dispose(Error(data.message));return;}
  if(!pending||data.id!==pending.id)return;
  const job=pending;pending=null;if(data.type==='result')job.resolve(data.result);else job.reject(Error(data.message??'Не удалось подобрать размер'));
 };
 worker.onerror=()=>dispose(Error('Не удалось выполнить подбор размера'));
 try{worker.postMessage({type:'init',anatomy:{metadata:anatomy.metadata,centers:anatomy.centers,meshes:{body:{vertices:anatomy.meshes.body.vertices,indices:anatomy.meshes.body.indices}}}});}catch(error){dispose(error);throw error;}
 return Object.freeze({
  solve(name,targetMm,parameters){
   if(closed)return Promise.reject(closedError);
   if(pending)return Promise.reject(Error('Дождитесь подбора текущего размера'));
   return new Promise((resolve,reject)=>{pending={id:++serial,resolve,reject};try{worker.postMessage({type:'solve',id:serial,name,targetMm,parameters});}catch(error){pending=null;reject(error);}});
  },dispose,get closed(){return closed;}
 });
}
