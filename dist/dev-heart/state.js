import {conductionFrame} from '../conduction-reference.js';
import {FASCICULAR_PATHS,isFascicularBlock} from './fascicular-model.js';
const clamp=v=>Math.max(0,Math.min(1,v));
// Mechanical motion is schematic, driven by actual electrical events. It is not
// a measurement of ejection fraction, pressure, valve function or pulse from ECG.
function twitch(time,onset,length){const p=(time-onset)/length;return p>0&&p<1?Math.sin(Math.PI*p)**1.6:0;}
export function createHeartState(){return {contraction:new Float32Array(4),activity:new Float32Array(PATHS.length),jitter:new Float32Array(2),valves:new Float32Array([1,1,0,0]),cycle:['filling','filling'],valveMode:'unavailable',stage:'rest',available:false,blocked:false};}
const smooth=(a,b,t)=>{const p=clamp((t-a)/(b-a));return p*p*(3-2*p);};
// Normal-valve teaching sequence: closure, isovolumetric contraction, ejection,
// isovolumetric relaxation, filling. It is explicitly not echocardiography.
export function valveCycle(elapsed,interval=.8){
 const duration=Math.min(.34,Math.max(.14,interval*.62)),scale=duration/.32;
 const close=.024*scale,eject=.062*scale,end=duration-.055*scale,reopen=duration+.005*scale,finish=reopen+.045*scale;
 if(elapsed<0||elapsed>=finish)return {av:1,semilunar:0,phase:'filling'};
 const av=elapsed<close?1-smooth(0,close,elapsed):smooth(reopen,finish,elapsed);
 const semilunar=smooth(eject,eject+.025*scale,elapsed)*(1-smooth(end,end+.022*scale,elapsed));
 return {av,semilunar,phase:elapsed<close?'closing':elapsed<eject?'isovolumetric-contraction':elapsed<end+.022*scale?'ejection':elapsed<reopen?'isovolumetric-relaxation':'filling'};
}
export const PATHS=['sa','atria','bachmann','av','his','right','left','purkinje-right','purkinje-left','retrograde','ectopic-atria','atrial-focus','ventricular-focus','myocardium-right','myocardium-left','escape','transseptal','flutter-loop','atrial-field','ventricular-field','accessory',...FASCICULAR_PATHS];
// A neutral rendered pose is only a placeholder when timing is unknown.
export function describeHeartMechanics(state,silent=false){
 if(state.valveMode==='unavailable')return {valves:['Нет данных','Нет данных','Нет данных','Нет данных'],phase:'Механика не определена',mechanical:'Нет данных о механике'};
 const names={filling:'наполнение',closing:'закрытие','isovolumetric-contraction':'изоволюметрическое сокращение',ejection:'выброс','isovolumetric-relaxation':'изоволюметрическое расслабление',uncoordinated:'несогласованное движение'};
 const phase=state.valveMode==='static'?(state.jitter[1]?'Нет согласованного цикла':silent?'Движение остановлено':'Клапаны без согласованного цикла'):state.cycle[0]===state.cycle[1]?`Обе стороны: ${names[state.cycle[0]]??state.cycle[0]}`:`Правые: ${names[state.cycle[0]]??state.cycle[0]} · левые: ${names[state.cycle[1]]??state.cycle[1]}`;
 const ventricular=Math.max(state.contraction[2],state.contraction[3]);
 const mechanical=state.stage==='asystole'?'Сокращений нет':state.jitter[1]?'Некоординированное дрожание желудочков':ventricular>.12?'Сокращение желудочков':Math.max(state.contraction[0],state.contraction[1])>.12?'Сокращение предсердий':state.jitter[0]?'Неоднородная активность предсердий':'Расслабление камер';
 return {valves:Array.from(state.valves,value=>value<.03?'Закрыт':value>.97?'Открыт':'Переход'),phase,mechanical};
}
export function heartFrame(reference,time,out=createHeartState()){
 out.contraction.fill(0);out.activity.fill(0);out.jitter.fill(0);out.valves.set([1,1,0,0]);out.cycle.fill('filling');out.valveMode='unavailable';out.available=!!reference;out.blocked=false;out.stage='unavailable';
 out.fascicular=reference?.fascicularProxy===true&&isFascicularBlock(reference?.scenario);
 if(!reference||!Number.isFinite(time)||time<0||time>reference.duration)return out;
 if(reference.scenario==='asystole'){out.valveMode='static';out.stage='asystole';return out;}
 const frame=conductionFrame(reference,time);out.stage=frame.stage;out.blocked=frame.blocked;
 PATHS.forEach((key,i)=>out.activity[i]=frame.parts[key]??0);
 if(frame.stage==='observed-uncertain')return out;
 out.valveMode=reference.scenario==='asystole'?'static':'illustrative';
 const atrial=reference.atrialActivity,ventricular=reference.ventricularActivity;
 const activeAtrial=atrial?.ranges?.some(([from,to])=>time>=from&&time<to);
 if(activeAtrial)out.jitter[0]=atrial.kind==='fibrillation'?1:.45;
 // The observed-only reference does not invent organized P or a node pathway.
 if(!activeAtrial)for(let i=0;i<(reference.atria?.length??0);i++){
  const event=reference.atria[i];if(event.endCensored)continue;
  const interval=(reference.atria[i+1]?.start??event.start+.8)-event.start;
  const a=twitch(time,event.start+.035,Math.min(.2,interval*.7));
  out.contraction[0]=Math.max(out.contraction[0],a);
  out.contraction[1]=Math.max(out.contraction[1],twitch(time,event.start+.055,Math.min(.2,interval*.7)));
 }
 if(ventricular){
  // No coordinated ventricular stroke during VF/ventricular flutter.
  const [from,to]=ventricular.transition??[0,0];
  const fibrillation=ventricular.kind==='fibrillation'||ventricular.kind==='transition'&&time>=to;
  out.jitter[1]=fibrillation?1:ventricular.kind==='transition'&&time>=from?.8:.6;
  out.valves.set([.35,.35,0,0]);out.cycle.fill('uncoordinated');out.valveMode='static';
  return out;
 }
 for(let i=0;i<(reference.ventricles?.length??0);i++){
  const beat=reference.ventricles[i];if(beat.endCensored)continue;
  const interval=(reference.ventricles[i+1]?.start??beat.start+.9)-beat.start;
  const length=Math.min(.36,Math.max(.12,interval*.72)),gain=beat.kind==='ventricular'?.68:beat.kind==='fusion'?.82:1;
  const delayR=reference.scenario==='rbbb'?.045:0,delayL=reference.scenario==='lbbb'?.045:0;
  out.contraction[2]=Math.max(out.contraction[2],gain*twitch(time,beat.start+.035+delayR,length));
  out.contraction[3]=Math.max(out.contraction[3],gain*twitch(time,beat.start+.035+delayL,length));
  for(let side=0;side<2;side++){
   const cycle=valveCycle(time-beat.start-.025-(side?delayL:delayR),interval);
   out.valves[side]=Math.min(out.valves[side],cycle.av);out.valves[side+2]=Math.max(out.valves[side+2],cycle.semilunar);
   if(cycle.phase!=='filling')out.cycle[side]=cycle.phase;
  }
 }
 // Very short coupled beats can overlap the previous relaxation envelope.
 // Keep inflow closed whenever its same-side outflow is open.
 for(let side=0;side<2;side++)if(out.valves[side+2]>.001)out.valves[side]=0;
 return out;
}
export function qualityBudget(mode,width,height,dpr=1){
 const cap=mode==='low'?1:mode==='high'?1.75:1.35;
 const ratio=Math.min(dpr,cap,Math.sqrt(2400000/Math.max(1,width*height)));
 return {ratio:Math.max(.5,ratio),segments:mode==='low'?28:48,targetFps:mode==='low'?30:60};
}
