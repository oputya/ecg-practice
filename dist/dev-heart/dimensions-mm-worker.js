import {createDimensionMmSolver} from './dimensions-mm.js?v=heart-constructor-20261113-r18';
let solver;
self.onmessage=({data})=>{
 try{
  if(data.type==='init'){solver=createDimensionMmSolver(data.anatomy);return;}
  if(data.type!=='solve'||!solver)throw Error('Не удалось подготовить подбор размера');
  self.postMessage({type:'result',id:data.id,result:solver.solve(data.name,data.targetMm,data.parameters)});
 }catch(error){self.postMessage({type:'error',id:data.id,message:error.message,fatal:data.type==='init'});}
};
