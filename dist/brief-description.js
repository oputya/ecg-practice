import {briefModelDescriptions} from './brief-model-descriptions.js';
// A changed model or a clinical record must never inherit a different signal's reading.
export function getBriefDescription(record){
 if(!record.generated||record.digital)return null;
 const reference=briefModelDescriptions[record.id];
 const signature=JSON.stringify([record.scenario,record.variant,record.rr,record.pr,record.qrs,record.qt]);
 return reference?.modelSignature===signature?reference:null;
}
