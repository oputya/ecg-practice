import {conductionModelReferences} from './conduction-model-references.js';
import {conductionClinicalReferences} from './conduction-clinical-references.js';
export const conductionSignature=record=>JSON.stringify([record.scenario,record.variant,record.rr,record.pr,record.qrs,record.qt]);
export function getConductionReference(record){
 if(record.digital){const r=conductionClinicalReferences[record.id];return r&&r.recordSha256===record.sha256?r:null;}
 const reference=conductionModelReferences[record.id];
 if(!record.generated||record.digital||!reference||reference.modelSignature!==conductionSignature(record))return null;
 return reference;
}
const clamp=value=>Math.max(0,Math.min(1,value));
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
// P and QRS boundaries are exact generator events. The intermediate anatomical
// travel fractions are an illustrative allocation, not invasive node timings.
export function conductionFrame(reference,time){
 const parts={},mark=(part,value)=>parts[part]=Math.max(parts[part]??0,clamp(value));
 let stage='rest',blocked=false;
 if(!reference||!Number.isFinite(time))return {parts,stage,blocked};
 if(time<0||time>reference.duration)return {parts,stage,blocked};
 if(reference.kind==='patient-observation')return observedFrame(reference,time);
 if(reference.kind==='patient-interpreted'&&reference.uncertainRanges.some(([from,to])=>time>=from&&time<to))return {parts,stage:'observed-uncertain',blocked:false};
 if(reference.kind==='patient-interpreted'&&reference.scenario==='av3'&&reference.ventricularMechanism==='independent-unlocalized')return dissociatedFrame(reference,time);
 if(reference.kind==='patient-interpreted'&&reference.scenario==='svt')stage='clinical-svt-unlocalized';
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
  const waitingEnd=atrium.qrs??atrium.blockedUntil??atrium.start+pWidth+.14;
  if(dt>=pWidth&&time<waitingEnd){mark('av',1);stage='av';if(atrium.qrs===null){blocked=true;stage='blocked';}}
 }
 for(const beat of reference.ventricles){
  const dt=time-beat.start,totalWidth=beat.duration??reference.qrsDuration,width=beat.kind==='fusion'?.08:totalWidth;
  if(dt<0||dt>=totalWidth)continue;
  if(beat.kind==='ventricular'||beat.kind==='fusion'){
   mark('ventricular-focus',1);mark('myocardium-right',dt/totalWidth);mark('myocardium-left',dt/totalWidth);stage=beat.kind==='fusion'?'fusion':'ventricular-ectopic';
   if(beat.kind==='ventricular'||dt>=width)continue;
  }
  const branchEnd=width*.65,hisEnd=Math.min(.012,width*.2);
  if(beat.kind==='junctional')mark('av',1);
  if(reference.scenario!=='av3')mark('his',dt/hisEnd);
  else mark('escape',1);
  if(dt>=hisEnd){
   const progress=(dt-hisEnd)/(branchEnd-hisEnd);
   if(reference.scenario!=='rbbb')mark('right',progress);
   if(['lafb','lpfb'].includes(reference.scenario)){mark('left-trunk',progress*2);if(progress>.5)mark(reference.scenario==='lafb'?'left-posterior':'left-anterior',(progress-.5)*2);}
   else if(reference.scenario!=='lbbb')mark('left',progress);
   stage='branches';
  }else stage=reference.scenario==='av3'?'escape':'his';
  if(dt>=branchEnd){
   const progress=(dt-branchEnd)/(width-branchEnd);
   if(reference.scenario==='rbbb'||reference.scenario==='lbbb'){
    const healthy=reference.scenario==='rbbb'?'left':'right',delayed=healthy==='left'?'right':'left';
    mark('purkinje-'+healthy,progress/.3);
    if(progress>.3)mark('transseptal',(progress-.3)/.3);
    if(progress>.6)mark('purkinje-'+delayed,(progress-.6)/.4);
    stage='delayed';
   }else if(['lafb','lpfb'].includes(reference.scenario)){
    const anteriorBlocked=reference.scenario==='lafb';
    mark('purkinje-right',progress);mark(anteriorBlocked?'left-inferoposterior':'left-anterolateral',progress/.3);
    if(progress>.3)mark('left-interconnections',(progress-.3)/.4);
    if(progress>.7)mark(anteriorBlocked?'left-anterolateral':'left-inferoposterior',(progress-.7)/.3);
    stage=(anteriorBlocked?'fascicular':'posterior-fascicular')+(progress>.3?'-late':'-early');
   }else{mark('purkinje-right',progress);mark('purkinje-left',progress);stage='purkinje';}
  }
  if(beat.kind==='fusion')stage='fusion';
  else if(beat.kind==='capture')stage='capture';
  else if(beat.kind==='junctional'&&dt<hisEnd)stage='junctional';
 }
 return {parts,stage,blocked};
}
