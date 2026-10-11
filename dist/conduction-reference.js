import {conductionModelReferences} from './conduction-model-references.js';
export const conductionSignature=record=>JSON.stringify([record.scenario,record.variant,record.rr,record.pr,record.qrs,record.qt]);
export function getConductionReference(record){
 const reference=conductionModelReferences[record.id];
 if(!record.generated||record.digital||!reference||reference.modelSignature!==conductionSignature(record))return null;
 return reference;
}
const clamp=value=>Math.max(0,Math.min(1,value));
// P and QRS boundaries are exact generator events. The intermediate anatomical
// travel fractions are an illustrative allocation, not invasive node timings.
export function conductionFrame(reference,time){
 const parts={},mark=(part,value)=>parts[part]=Math.max(parts[part]??0,clamp(value));
 let stage='rest',blocked=false;
 if(!reference||!Number.isFinite(time))return {parts,stage,blocked};
 for(const atrium of reference.atria){
  const dt=time-atrium.start,pWidth=reference.pDuration;
  if(dt>=0&&dt<pWidth){mark('atria',dt/pWidth);mark('bachmann',dt/pWidth);mark('sa',1);stage='atria';}
  const waitingEnd=atrium.qrs??atrium.start+pWidth+.14;
  if(dt>=pWidth&&time<waitingEnd){mark('av',1);stage='av';if(atrium.qrs===null){blocked=true;stage='blocked';}}
 }
 for(const beat of reference.ventricles){
  const dt=time-beat.start,width=reference.qrsDuration;
  if(dt<0||dt>=width)continue;
  const branchEnd=width*.65,hisEnd=Math.min(.012,width*.2);
  if(reference.scenario!=='av3')mark('his',dt/hisEnd);
  else mark('escape',1);
  if(dt>=hisEnd){
   const progress=(dt-hisEnd)/(branchEnd-hisEnd);
   if(reference.scenario!=='rbbb')mark('right',progress);
   if(reference.scenario!=='lbbb')mark('left',progress);
   stage='branches';
  }else stage=reference.scenario==='av3'?'escape':'his';
  if(dt>=branchEnd){
   const progress=(dt-branchEnd)/(width-branchEnd);mark('purkinje-right',progress);mark('purkinje-left',progress);stage='purkinje';
   if(reference.scenario==='rbbb'||reference.scenario==='lbbb'){mark('transseptal',progress);stage='delayed';}
  }
 }
 return {parts,stage,blocked};
}
