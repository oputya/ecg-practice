import {conductionModelReferences} from './conduction-model-references.js';
import {conductionClinicalReferences} from './conduction-clinical-references.js';
import {conductionArchiveReferences} from './conduction-archive-references.js';
import {traces} from './traces.js';
export const conductionSignature=record=>JSON.stringify([record.scenario,record.variant,record.rr,record.pr,record.qrs,record.qt]);
export function getConductionReference(record){
 if(record.id==='heart-constructor'&&record.generated&&record.constructorReference)return record.constructorReference;
 if(record.archive){
  const r=conductionArchiveReferences[record.id],trace=traces[record.id.replace('book-','ecg-')]?.[r?.lead];
  return r&&r.sourceSignature===JSON.stringify([record.sourceAsset,record.pages,record.width,record.height])&&r.traceSignature===JSON.stringify(trace)?r:null;
 }
 if(record.digital){const r=conductionClinicalReferences[record.id];return r&&r.recordSha256===record.sha256?r:null;}
 const reference=conductionModelReferences[record.id];
 if(!record.generated||record.digital||!reference||reference.modelSignature!==conductionSignature(record))return null;
 return reference;
}
const clamp=value=>Math.max(0,Math.min(1,value));
// An uncalibrated illustration is traversed by image position, never by invented seconds.
function illustrationFrame(reference,position){
 const parts={};let stage='rest',blocked=false;
 if(['fibrillation','flutter'].includes(reference.atrialAssessment)){parts['atrial-field']=.65;stage=reference.atrialAssessment==='flutter'?'illustration-flutter':'illustration-af';}
 for(const p of reference.atria){
  const fraction=(position-p.start)/p.duration;
  if(fraction>=0&&fraction<1){
   if(p.kind==='unlocalized'){parts['atrial-field']=.65;stage='illustration-organized-p';}
   else{parts.sa=1;parts.atria=fraction;parts.bachmann=fraction;stage='atria';}
  }
  if(p.qrs!==null&&position>=p.start+p.duration&&position<p.qrs){parts.av=1;stage='av';}
 }
 for(const [a,b]of reference.blockedRanges)if(position>=a&&position<b){blocked=true;stage='blocked';}
 for(const beat of reference.ventricles){
  const fraction=(position-beat.start)/beat.duration;if(fraction<0||fraction>=1)continue;
  if(fraction<.2){parts.his=fraction/.2;stage='his';}
  else if(fraction<.6){parts.his=1;parts.right=parts.left=(fraction-.2)/.4;stage='branches';}
  else{parts.his=parts.right=parts.left=1;parts['purkinje-right']=parts['purkinje-left']=(fraction-.6)/.4;stage='purkinje';}
 }
 return {parts,stage,blocked};
}
function observedFrame(reference,time){
 const parts={};let stage='observed-rest';
 if(reference.uncertainRanges.some(([from,to])=>time>=from&&time<to))return {parts,stage:'observed-uncertain',blocked:false};
 if(['fibrillation','flutter'].includes(reference.atrialAssessment)){parts['atrial-field']=.65;stage=reference.atrialAssessment==='flutter'?'observed-flutter':'observed-af';}
 for(const beat of reference.ventricles){const p=(time-beat.start)/beat.duration;if(p>=0&&p<1){parts['ventricular-field']=.35+.5*Math.sin(Math.PI*p)**2;stage='observed-qrs';}}
 return {parts,stage,blocked:false};
}
function dissociatedFrame(reference,time){
 const parts={};let stage='av-dissociation';
 const hidden=reference.atrialVisibility.some(v=>time>=v.from&&time<v.to);
 if(hidden)stage='atrial-hidden';
 for(const p of reference.atria){const t=(time-p.start)/p.duration;if(t<0||t>=1)continue;
  if(p.endCensored){parts['atrial-field']=.65;stage='observed-partial-p';}
  else{parts.sa=1;parts.atria=t;parts.bachmann=t;stage='independent-p';}
 }
 for(const beat of reference.ventricles){const t=(time-beat.start)/beat.duration;if(t>=0&&t<1){parts['ventricular-field']=.35+.5*Math.sin(Math.PI*t)**2;stage='independent-qrs';}}
 // A persistent relationship marker, not a measured block site or AV-node delay.
 return {parts,stage,blocked:true,atrialHidden:hidden};
}
// Model P/QRS boundaries are generator events; patient supports are approximate
// observations. Intermediate anatomical fractions are illustrative, not invasive timings.
export function conductionFrame(reference,time){
 const parts={},mark=(part,value)=>parts[part]=Math.max(parts[part]??0,clamp(value));
 let stage='rest',blocked=false;
 if(!reference||!Number.isFinite(time))return {parts,stage,blocked};
 if(time<0||time>reference.duration)return {parts,stage,blocked};
 if(reference.kind==='illustration-interpreted')return illustrationFrame(reference,time);
 if(reference.kind==='patient-observation')return observedFrame(reference,time);
 if(reference.kind==='patient-interpreted'&&reference.uncertainRanges.some(([from,to])=>time>=from&&time<to))return {parts,stage:'observed-uncertain',blocked:false};
 if(reference.kind==='patient-interpreted'&&reference.scenario==='av3'&&reference.ventricularMechanism==='independent-unlocalized')return dissociatedFrame(reference,time);
 if(reference.kind==='patient-interpreted'&&reference.scenario==='svt')stage='clinical-svt-unlocalized';
 if(reference.kind==='patient-interpreted'&&['pac','pvc'].includes(reference.scenario)&&reference.atrialVisibility?.some(v=>time>=v.from&&time<v.to))stage='clinical-atrial-overlap';
 const activity=reference.atrialActivity;
 if(activity?.ranges.some(([from,to])=>time>=from&&time<to)){
  if(activity.kind==='flutter'){
   if(reference.kind==='patient-interpreted'){
    const next=activity.crests.findIndex(t=>t>time);
    // Visible F crests anchor a schematic cycle, not atrial onsets or a measured circuit.
    // Never extend the last interval or fit a clock into an unobserved edge.
    if(next>0)mark('flutter-loop',(time-activity.crests[next-1])/(activity.crests[next]-activity.crests[next-1]));
    else mark('atrial-field',.65);
    stage='clinical-flutter';
   }else{mark('flutter-loop',((time-activity.phase)%activity.period+activity.period)%activity.period/activity.period);stage='atrial-flutter';}
  }else{mark('atrial-field',.45+.4*Math.sin(time*23)**2);stage='atrial-fibrillation';}
 }
 const continuous=reference.ventricularActivity;
 if(continuous){
  const [from,to]=continuous.transition,isFlutter=continuous.kind==='flutter'||continuous.kind==='transition'&&time<from;
  mark('ventricular-field',isFlutter?.3+.65*Math.sin(2*Math.PI*continuous.frequency*time)**2:.3+.6*Math.sin(25*time+Math.sin(11*time))**2);
  stage=isFlutter?'ventricular-flutter':continuous.kind==='transition'&&time<to?'ventricular-transition':'ventricular-fibrillation';
  return {parts,stage,blocked};
 }
 for(const atrium of reference.atria){
  const dt=time-atrium.start,pWidth=atrium.duration??reference.pDuration;
  if(dt>=0&&dt<pWidth){
   if(atrium.kind==='retrograde'){mark('retrograde',dt/pWidth);stage='retrograde';}
   else if(atrium.kind&&atrium.kind!=='sinus'){mark('ectopic-atria',dt/pWidth);mark('atrial-focus',1);stage='ectopic-atria';}
   else{mark('atria',dt/pWidth);mark('bachmann',dt/pWidth);mark('sa',1);stage=atrium.relation==='independent'?'independent-p':'atria';}
  }
  if(['retrograde','independent','unresolved'].includes(atrium.relation))continue;
  const preexcited=reference.scenario==='preexcitation'&&atrium.qrs!==null;
  const linked=preexcited?reference.ventricles.find(b=>b.start===atrium.qrs):null;
  // The additional .35 of QRS is a schematic allocation, not a measured His time.
  const waitingEnd=preexcited?linked?.normalStart??atrium.qrs+(linked?.duration??reference.qrsDuration)*.35:atrium.qrs??atrium.blockedUntil??atrium.start+pWidth+.14;
  const accessoryStart=atrium.accessoryStart??atrium.start+pWidth;
  if(preexcited&&time>=accessoryStart&&time<atrium.qrs){mark('accessory',(time-accessoryStart)/(atrium.qrs-accessoryStart));stage='preexcitation-paths';}
  const avArrival=reference.kind==='model'&&Number.isFinite(atrium.avArrival)?atrium.avArrival:atrium.start+pWidth;
  if(time>=avArrival&&time<waitingEnd){mark('av',1);stage='av';if(atrium.qrs===null){blocked=true;stage='blocked';}}
  if(preexcited&&time>=accessoryStart&&time<atrium.qrs)stage='preexcitation-paths';
 }
 for(const beat of reference.ventricles){
  if(reference.kind==='model'&&beat.kind==='junctional'&&Number.isFinite(beat.sourceStart)&&time>=beat.sourceStart&&time<beat.start){mark('av',1);stage='junctional';}
  const totalWidth=beat.duration??reference.qrsDuration,preexcited=reference.scenario==='preexcitation';
  let dt=time-beat.start,width=beat.kind==='fusion'?.08:totalWidth;
  if(dt<0||dt>=totalWidth)continue;
  if(reference.kind==='patient-interpreted'&&beat.kind==='ventricular'&&reference.ventricularMechanism==='ectopic-unlocalized'){
   mark('ventricular-field',.35+.5*Math.sin(Math.PI*dt/totalWidth)**2);stage='clinical-ventricular-ectopic';continue;
  }
  if(preexcited){
   mark('accessory',1);mark('ventricular-field',.3);
   const normalDelay=beat.normalStart!==undefined?beat.normalStart-beat.start:totalWidth*.35;
   if(dt<normalDelay){mark('av',1);stage='preexcitation-delta';continue;}
   dt-=normalDelay;width-=normalDelay;
  }
  if(beat.kind==='ventricular'||beat.kind==='fusion'){
   mark('ventricular-focus',1);mark('myocardium-right',dt/totalWidth);mark('myocardium-left',dt/totalWidth);stage=beat.kind==='fusion'?'fusion':'ventricular-ectopic';
   if(beat.kind==='ventricular'||dt>=width)continue;
  }
  const branchEnd=width*.65,hisEnd=Math.min(.012,width*.2);
  if(beat.kind==='junctional')mark('av',1);
  if(reference.scenario!=='av3'&&reference.avBlock!=='complete')mark('his',dt/hisEnd);
  else mark('escape',1);
  if(dt>=hisEnd){
   const progress=(dt-hisEnd)/(branchEnd-hisEnd);
   if(reference.scenario==='irbbb'){
    const rightStart=hisEnd+width*.15;
    if(dt>=rightStart)mark('right',(dt-rightStart)/(width*.8-rightStart));
   }else if(reference.scenario!=='rbbb')mark('right',progress);
   if(['lafb','lpfb'].includes(reference.scenario)){mark('left-trunk',progress*2);if(progress>.5)mark(reference.scenario==='lafb'?'left-posterior':'left-anterior',(progress-.5)*2);}
   else if(reference.scenario!=='lbbb')mark('left',progress);
   stage='branches';
  }else stage=reference.scenario==='av3'||reference.avBlock==='complete'?'escape':'his';
  if(dt>=branchEnd){
   const progress=(dt-branchEnd)/(width-branchEnd);
   if(reference.scenario==='rbbb'||reference.scenario==='lbbb'){
    const healthy=reference.scenario==='rbbb'?'left':'right',delayed=healthy==='left'?'right':'left';
    mark('purkinje-'+healthy,progress/.3);
    if(progress>.3)mark('transseptal',(progress-.3)/.3);
    if(progress>.6)mark('purkinje-'+delayed,(progress-.6)/.4);
    stage='delayed';
   }else if(reference.scenario==='irbbb'){
    mark('purkinje-left',progress);
    if(dt>=width*.8)mark('purkinje-right',(dt-width*.8)/(width*.2));
    stage='irbbb-delay';
   }else if(['lafb','lpfb'].includes(reference.scenario)){
    const anteriorBlocked=reference.scenario==='lafb';
    mark('purkinje-right',progress);mark(anteriorBlocked?'left-inferoposterior':'left-anterolateral',progress/.3);
    if(progress>.3)mark('left-interconnections',(progress-.3)/.4);
    if(progress>.7)mark(anteriorBlocked?'left-anterolateral':'left-inferoposterior',(progress-.7)/.3);
    stage=(anteriorBlocked?'fascicular':'posterior-fascicular')+(progress>.3?'-late':'-early');
   }else{mark('purkinje-right',progress);mark('purkinje-left',progress);stage='purkinje';}
  }
  if(beat.kind==='supraventricular-ectopic')stage='clinical-pac-qrs';
  else if(preexcited)stage='preexcitation-fusion';
  else if(beat.kind==='fusion')stage='fusion';
  else if(beat.kind==='capture')stage='capture';
  else if(beat.kind==='junctional'&&dt<hisEnd)stage='junctional';
 }
 return {parts,stage,blocked};
}
