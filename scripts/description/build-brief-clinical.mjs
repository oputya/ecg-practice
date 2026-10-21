import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {clinicalRecords} from '../../dist/clinical.js';
import {generateEcg} from '../../dist/generator.js';
import {descriptionFields,quickDescriptionIds} from '../../dist/description-schema.js';

// Curated observations of each original trace, with separately identified database
// annotations. Book pages explain reading criteria; these patients are not in the book.
// Reviewed QRS centers support approximate rates only, never interval grading or
// conduction animation: they are not P/QRS onset annotations.
const readings=JSON.parse(await readFile(new URL('../../data/description/clinical-brief-readings.json',import.meta.url),'utf8'));
const references={};
const pages={regularity:'90–92',origin:'92–95, 124–173',rate:'90–92',pq:'75, 94–100',qrs:'76–81, 95–100',axis:'101–113','p-presence':'72–75, 92–95','p-shape':'74–75, 241–246','qrs-shape':'76–81, 121','st-shape':'82, 121–122','t-polarity':'82–86, 122'};
const chapter={normal:'71–123',rhythm:'124–173',conduction:'180–240',hypertrophy:'241–274',ischemia:'275–309'};
for(const record of clinicalRecords){
 const reading=readings[record.id];
 if(!reading||reading.recordSha256!==record.sha256)throw Error('Missing or changed clinical reading: '+record.id);
 const signal=generateEcg(record),hash=createHash('sha256');
 for(const [lead,values]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
 if(hash.digest('hex')!==reading.signalSha256)throw Error('Changed decoded clinical signal: '+record.id);
 if(Object.keys(reading.items).length!==12||quickDescriptionIds.some(id=>!reading.items[id]))throw Error('Incomplete brief reading: '+record.id);
 const centers=reading.reviewedQrsCenters;
 if(!Array.isArray(centers)||centers.length<2||centers.some((t,i)=>!Number.isFinite(t)||t<0||t>signal.duration||i&&t<=centers[i-1]))throw Error('Invalid reviewed centers: '+record.id);
 const items=quickDescriptionIds.map(id=>{
  const [value,explanation]=reading.items[id];
  if(!value||!explanation||explanation.length>350)throw Error('Invalid brief item: '+record.id+' '+id);
  return {id,label:descriptionFields.find(field=>field.id===id).label,value,explanation,source:'murashko',recordSource:'ptb-xl',pages:pages[id]??chapter[record.topic]};
 });
 references[record.id]={recordId:record.id,status:'trace-reviewed',reviewMethod:'visual-12-lead-and-cycle',recordSha256:reading.recordSha256,signalSha256:reading.signalSha256,items};
}
await writeFile(new URL('../../dist/brief-clinical-descriptions.js',import.meta.url),'// Individual PTB-XL trace readings; book pages refer to criteria, not patient provenance.\nexport const briefClinicalDescriptions='+JSON.stringify(references,null,1)+';\n');
console.log(JSON.stringify({patients:Object.keys(references).length,briefItems:Object.values(references).reduce((n,r)=>n+r.items.length,0)}));
