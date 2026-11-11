import {normalizeHeartParameters,assessHeartParameters,DEFAULT_HEART_PARAMETERS} from './constructor-model.js';
export const CONSTRUCTOR_STORAGE_KEY='ecg-heart-constructor-v1';
export function readHeartCases(storage){
 try{
  const saved=JSON.parse(storage?.getItem(CONSTRUCTOR_STORAGE_KEY)??'null');
  if(!saved)return {cases:[],activeId:null};
  if(saved.version!==1||!Array.isArray(saved.cases))throw Error('Неподдерживаемый формат');
  const seen=new Set(),cases=saved.cases.slice(0,30).flatMap(item=>{
   try{if(typeof item.id!=='string'||!item.id||seen.has(item.id)||typeof item.name!=='string')return [];const parameters=normalizeHeartParameters(item.parameters);if(assessHeartParameters(parameters).some(issue=>issue.severity==='error'))return [];seen.add(item.id);return [{id:item.id,name:item.name.slice(0,80),parameters}];}catch{return [];}
  });
  return {cases,activeId:cases.some(item=>item.id===saved.activeId)?saved.activeId:cases[0]?.id??null,...(cases.length!==saved.cases.length?{error:'Некоторые сохранённые случаи повреждены и не загружены.'}:{})};
 }catch{return {cases:[],activeId:null,error:'Не удалось прочитать сохранённые случаи. Хранилище не перезаписано.'};}
}
export function writeHeartCases(storage,cases,activeId){
 if(!storage?.setItem)throw Error('Сохранение в этом браузере недоступно.');
 if(cases.length>30)throw Error('В этом браузере уже сохранено 30 случаев.');
 const saved=cases.map(item=>({id:item.id,name:String(item.name).slice(0,80),parameters:normalizeHeartParameters(item.parameters)}));
 storage.setItem(CONSTRUCTOR_STORAGE_KEY,JSON.stringify({version:1,cases:saved,activeId}));
}
export function newHeartCase(id,name='Новый случай'){return {id,name,parameters:{...DEFAULT_HEART_PARAMETERS}};}
