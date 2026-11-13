import {createConstructorPreparer} from './constructor-preparation.js?v=heart-constructor-20261113-r20';
import {serializePreparedTissue} from './prepared-tissue-wire.js';
let preparer=null,latest=null,running=false;
const tick=()=>new Promise(resolve=>setTimeout(resolve,0));
async function drain(){
 if(running)return;running=true;
 try{
  await tick();
  while(latest){
   const job=latest;let result,error;
   try{result=preparer.prepare(job.parameters);}catch(e){error=e;}
   // Let queued edits/cancel messages replace this job before serializing or
   // sending its (potentially large) anatomy buffers to the main thread.
   await tick();if(latest!==job)continue;latest=null;
   if(error){self.postMessage({type:'error',id:job.id,message:error.message});continue;}
   try{self.postMessage({type:'result',id:job.id,kind:'constructor-preparation-v1',signature:result.signature,parameters:result.parameters,heartCase:result.heartCase,geometryKey:result.geometryKey,prepared:result.geometryKey===job.knownGeometryKey?null:serializePreparedTissue(result.prepared),measurements:result.measurements});}catch(e){self.postMessage({type:'error',id:job.id,message:e.message});}
   await tick();
  }
 }finally{running=false;}
}
self.onmessage=({data})=>{
 try{
  if(data.type==='init'){preparer=createConstructorPreparer(data.anatomy);return;}
  if(data.type==='cancel'){latest=null;return;}
  if(data.type!=='prepare'||!preparer)throw new Error('Не удалось подготовить фоновый расчёт сердца');
  latest={id:data.id,parameters:data.parameters,knownGeometryKey:data.knownGeometryKey??null};void drain();
 }catch(error){self.postMessage({type:'error',id:data.id,message:error.message,fatal:data.type==='init'});}
};
