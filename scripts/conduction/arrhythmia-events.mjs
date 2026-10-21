// Read the actual generator schedule; never assign a sinus P to every QRS.
const near=(a,b)=>Math.abs(a-b)<1e-6;
const round=n=>Number(n.toFixed(6));
export function arrhythmiaEvents(record,signal){
 const {schedule,duration}=signal,v=record.variant??'',rhythm=record.scenario==='arrhythmia';
 if(!rhythm&&!['af','flutter'].includes(record.scenario))return null;
 let atrialActivity=null,ventricularActivity=null;
 if(v.startsWith('flutter-')||record.scenario==='flutter')atrialActivity={kind:'flutter',period:.2,phase:.14,ranges:[[0,duration]]};
 if(v.startsWith('af-')||record.scenario==='af'||v==='sss')atrialActivity={kind:'fibrillation',ranges:v==='sss'?[[0,2.8],[5.8,duration]]:[[0,duration]]};
 if(schedule.ventricular)ventricularActivity={kind:v==='ventricular-transition'?'transition':v==='ventricular-flutter'?'flutter':'fibrillation',transition:[2.6,2.9],frequency:250/60};
 const events=schedule.events;
 const atria=(schedule.atrialWaves??[]).map(p=>{
  const width=p.kind==='sinus'||p.kind==='middle'?.08:.065;
  let linked;
  if(p.kind==='retrograde')linked=events.find(e=>e.kind==='junctional'&&(near(p.start-e.qrs,.025)||near(p.start-e.qrs,.09)));
  else if(p.kind==='sinus'){
   const pr=v==='wandering'?.18:.16;
   linked=events.find(e=>['sinus','capture','fusion'].includes(e.kind)&&near(e.qrs-p.start,pr));
  }else linked=events.find(e=>e.kind==='atrial'&&e.qrs>p.start&&e.qrs-p.start<=.2);
  return {start:round(p.start),duration:width,kind:p.kind,qrs:linked?round(linked.qrs):null,relation:p.kind==='retrograde'?'retrograde':linked?'conducted':v==='pac-blocked'&&p.kind!=='sinus'?'blocked':'independent'};
 });
 const ventricles=events.map(e=>{
  const kind=e.kind??'conducted',p=atria.find(p=>p.qrs===round(e.qrs)&&p.relation==='conducted');
  return {start:round(e.qrs),kind,duration:['ventricular','fusion'].includes(kind)?.16:.08,pr:p?round(e.qrs-p.start):null};
 });
 return {atria,ventricles,atrialActivity,ventricularActivity,
  evidence:{eventSource:'generateEcg(record).schedule and arrhythmiaVoltage waveform supports',timingScope:'Exact model P/QRS supports and continuous activity windows; sources and anatomical travel illustrative',sources:['https://www.nhlbi.nih.gov/health/heart/heart-beats'],sourcePages:record.pages??null}};
}
