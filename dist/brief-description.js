import {briefModelDescriptions} from './brief-model-descriptions.js';
import {briefClinicalDescriptions} from './brief-clinical-descriptions.js';
import {briefArchiveDescriptions} from './brief-archive-descriptions.js';
// A changed model or a clinical record must never inherit a different signal's reading.
export function getBriefDescription(record){
 if(record.archive){
  const reference=briefArchiveDescriptions[record.id];
  const signature=JSON.stringify([record.sourceAsset,record.pages,record.width,record.height]);
  return reference?.sourceSignature===signature?reference:null;
 }
 if(record.digital){
  const reference=briefClinicalDescriptions[record.id];
  return record.sha256&&reference?.recordSha256===record.sha256?reference:null;
 }
 if(!record.generated)return null;
 const reference=briefModelDescriptions[record.id];
 const signature=JSON.stringify([record.scenario,record.variant,record.rr,record.pr,record.qrs,record.qt]);
 return reference?.modelSignature===signature?reference:null;
}
