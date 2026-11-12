import {createHeartState,heartFrame,describeHeartMechanics} from './state.js';

export const VALVE_IDS=Object.freeze(['tricuspid','mitral','pulmonary','aortic']);
export const DEFAULT_VALVE_DISEASE=Object.freeze(Object.fromEntries(VALVE_IDS.map(id=>[id,Object.freeze({stenosis:0,regurgitation:0})])));
export const DEFAULT_VALVE_CONTROLS=Object.freeze(Object.fromEntries(VALVE_IDS.flatMap(id=>[[id+'Stenosis',0],[id+'Regurgitation',0]])));
export function valveDiseaseFromParameters(parameters={}){
 if(!parameters||typeof parameters!=='object'||Array.isArray(parameters))throw new TypeError('Ожидаются параметры сердца');
 const value=key=>Object.hasOwn(parameters,key)?parameters[key]:0;
 return normalizeValveDisease(Object.fromEntries(VALVE_IDS.map(id=>[id,{stenosis:value(id+'Stenosis'),regurgitation:value(id+'Regurgitation')}])));
}
export function normalizeValveDisease(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw new TypeError('Ожидаются параметры клапанов');
 for(const key of Object.keys(input))if(!VALVE_IDS.includes(key))throw new RangeError('Неизвестный клапан: '+key);
 const result={};for(const id of VALVE_IDS){
  const value=Object.hasOwn(input,id)?input[id]:{};if(!value||typeof value!=='object'||Array.isArray(value))throw new TypeError('Ожидаются параметры клапана: '+id);
  for(const key of Object.keys(value))if(!['stenosis','regurgitation'].includes(key))throw new RangeError('Неизвестный параметр клапана: '+key);
  result[id]={};for(const key of ['stenosis','regurgitation']){const n=Object.hasOwn(value,key)?value[key]:0;if(typeof n!=='number'||!Number.isFinite(n)||n<0||n>1)throw new RangeError('Параметр клапана вне диапазона: '+id+'.'+key);result[id][key]=n;}
 }
 return result;
}
/** Fractions address the EXISTING closed/open leaflet morph. They are neither
 * effective orifice area nor a clinical grade, flow, pressure or regurgitant
 * fraction. Restricted motion and residual coaptation gap remain independent.
 */
export function valveDiseaseOpening(normalOpening,disease){
 if(!Number.isFinite(normalOpening)||normalOpening<0||normalOpening>1)throw new RangeError('Неверная фаза открытия клапана');
 const {stenosis,regurgitation}=normalizeValveDisease({mitral:disease}).mitral;
 const maximum=1-.85*stenosis,minimum=.12*regurgitation;
 return {opening:minimum+(maximum-minimum)*normalOpening,minimum,maximum};
}
/** Shared reference/time and all electrical/mechanical events come exclusively
 * from heartFrame. No added timer, stroke, pressure or automatic ECG diagnosis.
 */
export function valveDiseaseFrame(reference,time,input={},out=createHeartState()){
 const parameters=normalizeValveDisease(input),active=VALVE_IDS.some(id=>parameters[id].stenosis>0||parameters[id].regurgitation>0);
 const state=heartFrame(reference,time,out);state.valveDisease=null;
 if(!active||state.valveMode==='unavailable')return state;
 const normalOpenings=Array.from(state.valves),bounds=[];
 for(let i=0;i<VALVE_IDS.length;i++){const result=valveDiseaseOpening(normalOpenings[i],parameters[VALVE_IDS[i]]);state.valves[i]=result.opening;bounds.push({minimum:result.minimum,maximum:result.maximum});}
 if(state.valveMode==='illustrative')for(let side=0;side<2;side++){
  const leak=parameters[VALVE_IDS[side]].regurgitation>0||parameters[VALVE_IDS[side+2]].regurgitation>0;
  // A leaky chamber cannot be labelled isovolumetric merely because the
  // underlying normal-valve clock is in its nominal closed-valve interval.
  if(leak&&['isovolumetric-contraction','isovolumetric-relaxation'].includes(state.cycle[side]))state.cycle[side]='leaky-transition';
 }
 state.valveDisease={parameters,normalOpenings,bounds,educational:true,flowCalculated:false};return state;
}
export function describeValveDiseaseMechanics(state,silent=false){
 const normal=describeHeartMechanics(state,silent),disease=state.valveDisease;if(!disease)return normal;
 const valves=VALVE_IDS.map((id,i)=>{
  const p=disease.parameters[id],phase=disease.normalOpenings[i];
  if(phase<=.03&&p.regurgitation>0)return 'Неполное смыкание';
  if(phase>=.97&&p.stenosis>0)return 'Открытие ограничено';
  return phase<.03?'Закрыт':phase>.97?'Открыт':'Переход';
 });
 let phase=normal.phase;
 if(state.cycle.includes('leaky-transition')){
  const names={filling:'наполнение',closing:'закрытие',ejection:'выброс','isovolumetric-contraction':'изоволюметрическое сокращение','isovolumetric-relaxation':'изоволюметрическое расслабление','leaky-transition':'переход при неполном смыкании'};
  phase=state.cycle[0]===state.cycle[1]?'Обе стороны: '+names[state.cycle[0]]:`Правые: ${names[state.cycle[0]]??state.cycle[0]} · левые: ${names[state.cycle[1]]??state.cycle[1]}`;
 }
 return {...normal,valves,phase};
}
