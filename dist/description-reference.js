// Only reviewed, record-specific measurements belong here. Diagnostic labels
// are not interval or amplitude annotations. Add evidence before enabling a key.
import {reviewedModelDescriptions} from './description-reviewed-models.js';
import {descriptionScoredFields} from './description-schema.js';
export const descriptionReferenceVersion=1;
export const descriptionReferences={...reviewedModelDescriptions};
export function getDescriptionReference(record){
 const reference=descriptionReferences[record.id];
 if(!reference||reference.recordId!==record.id)return null;
 if(record.sha256&&reference.signalSha256!==record.sha256)return null;
 if(reference.modelSignature&&reference.modelSignature!==JSON.stringify([record.scenario,record.variant,record.rr,record.pr,record.qrs,record.qt]))return null;
 return reference;
}
export function getVerifiedDescriptionItems(record){
 const reference=getDescriptionReference(record),items={};
 for(const field of descriptionScoredFields){
  const key=reference?.items?.[field.id];
  if(!key||key.status!=='verified'||key.type!==field.type)continue;
  if(field.type==='number'&&(!Number.isFinite(key.value)||!Number.isFinite(key.tolerance)||key.tolerance<0||key.unit!==field.unit||key.lead!==field.lead))continue;
  if(field.type==='choice'&&!field.options.includes(key.value))continue;
  if(field.type==='multiple'&&(!Array.isArray(key.value)||!key.value.length||new Set(key.value).size!==key.value.length||!key.value.every(value=>field.options.includes(value))))continue;
  items[field.id]=key;
 }
 return items;
}
