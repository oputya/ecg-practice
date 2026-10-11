export const LEADS=['I','II','III','aVR','aVL','aVF','V1','V2','V3','V4','V5','V6'];
export const clamp=(x,min,max)=>Math.min(max,Math.max(min,x));
export function parseNumber(raw){const s=String(raw).trim().replace(',','.');return /^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(s)?Number(s):NaN;}
export function evaluate(answer,key){if(!key)return {status:'unavailable',message:'Для этого пункта нет проверенного ответа.'};if(key.type==='number'){const value=parseNumber(answer);if(!Number.isFinite(value))return {status:'invalid',message:'Введите число. Можно использовать запятую или точку.'};const correct=Math.abs(value-key.value)<=(key.tolerance??0)+1e-10;return {status:correct?'correct':'incorrect',message:key.explanation};}const choice=key.options?.find(x=>x.id===answer);return choice?{status:choice.correct?'correct':'incorrect',message:choice.explanation}:{status:'invalid',message:'Выберите вариант ответа.'};}
export function measure(a,b,calibration){
 const millivolts=calibration?.pxPerMv>0?(a.y-b.y)/calibration.pxPerMv:null;
 return {seconds:calibration?.pxPerSecond>0?Math.abs(b.x-a.x)/calibration.pxPerSecond:null,millivolts,
  centimeters:millivolts!==null&&calibration?.mmPerMv>0?Math.abs(millivolts)*calibration.mmPerMv/10:null,
  pixels:Math.hypot(b.x-a.x,b.y-a.y)};
}
export function pickRecord(records,topic,exclude){const pool=records.filter(r=>(!topic||r.topic===topic)&&!r.combined);const alternatives=pool.filter(r=>r.id!==exclude);const list=alternatives.length?alternatives:pool;return list.length?list[Math.floor(Math.random()*list.length)]:null;}
export function leadOrder(layout){return layout==='3x4'?['I','aVR','V1','V4','II','aVL','V2','V5','III','aVF','V3','V6']:layout==='6x2'?['I','V1','II','V2','III','V3','aVR','V4','aVL','V5','aVF','V6']:LEADS;}
