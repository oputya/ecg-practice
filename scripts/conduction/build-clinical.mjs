import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {clinicalRecords} from '../../dist/clinical.js';
import {generateEcg} from '../../dist/generator.js';
const input=JSON.parse(await readFile(new URL('../../data/conduction/reviewed-clinical.json',import.meta.url),'utf8'));
const references={};
for(const [id,reading]of Object.entries(input.references)){
 const record=clinicalRecords.find(r=>r.id===id);if(!record||record.sha256!==reading.recordSha256)throw Error('Changed record '+id);
 const signal=generateEcg(record),hash=createHash('sha256');
 for(const [lead,values]of Object.entries(signal.samples)){hash.update(lead);hash.update(new Uint8Array(values.buffer,values.byteOffset,values.byteLength));}
 if(hash.digest('hex')!==reading.signalSha256)throw Error('Changed decoded signal '+id);
 if(signal.duration!==reading.duration||!reading.qrs.length||!['trace-partial-reviewed','trace-reviewed'].includes(reading.status))throw Error('Incomplete review '+id);
 let previous=-1;
 for(const beat of reading.qrs){
  if(!Number.isFinite(beat.start)||!Number.isFinite(beat.end)||beat.start<=previous||beat.end<=beat.start||beat.end>signal.duration||beat.end-beat.start>.25||!(beat.uncertaintySeconds>0))throw Error('Invalid observed QRS '+id);
  previous=beat.end;
  if(beat.kind!==undefined&&!['ventricular','supraventricular-ectopic'].includes(beat.kind))throw Error('Unsupported clinical beat kind '+id);
  if(beat.kind==='ventricular'&&(reading.status!=='trace-reviewed'||reading.conductionScenario!=='pvc'||reading.ventricularMechanism!=='ectopic-unlocalized'||reading.atria?.some(p=>p.qrs===beat.start)))throw Error('Invalid unlocalized ventricular ectopy '+id);
  if(beat.kind==='supraventricular-ectopic'&&(reading.status!=='trace-reviewed'||reading.conductionScenario!=='pac'||reading.atria?.some(p=>p.qrs===beat.start)))throw Error('Invalid overlapped atrial ectopy '+id);
 }
 for(const p of reading.atria??[]){
  if(!Number.isFinite(p.start)||p.start<0||!(p.duration>0)||p.start+p.duration>signal.duration||!['conducted','unresolved','dissociated','blocked'].includes(p.relation)||p.qrs!==null&&!reading.qrs.some(b=>b.start===p.qrs)||p.qrs!==null&&p.start+p.duration>=p.qrs||p.relation==='dissociated'&&(p.qrs!==null||reading.conductionScenario!=='av3'))throw Error('Invalid P association '+id);
  if(p.relation==='blocked'&&(p.qrs!==null||reading.conductionScenario!=='mobitz1'||!Number.isFinite(p.blockedUntil)||p.blockedUntil<=p.start+p.duration||p.blockedUntil>signal.duration||reading.qrs.some(b=>b.start>p.start&&b.start<p.blockedUntil)))throw Error('Invalid observed nonconducted P '+id);
 }
 const interpreted=reading.status==='trace-reviewed';
 if(reading.conductionScenario==='pvc'&&(!interpreted||record.quizFamily!=='pvc'||!reading.qrs.some(b=>b.kind==='ventricular')))throw Error('Missing reviewed ventricular ectopy '+id);
 if(reading.conductionScenario==='pac'&&(!interpreted||record.quizFamily!=='pac'||!reading.qrs.some(b=>b.kind==='supraventricular-ectopic')))throw Error('Missing reviewed atrial ectopy '+id);
 if(reading.conductionScenario==='preexcitation'&&(!interpreted||record.primaryCode!=='WPW'||reading.atria?.length!==reading.qrs.length||reading.qrs.some(b=>!reading.atria.some(p=>p.qrs===b.start&&p.relation==='conducted'&&p.kind==='sinus'))))throw Error('Incomplete reviewed preexcitation relationship '+id);
 if(reading.conductionScenario==='svt'&&(!interpreted||reading.atria?.length||reading.atrialActivity||reading.atrialAssessment!=='unresolved'))throw Error('Invalid unlocalized SVT interpretation '+id);
 const atrialActivity=reading.atrialActivity;
 if(atrialActivity){
  if(!interpreted||!['af','flutter'].includes(reading.conductionScenario)||atrialActivity.kind!==(reading.conductionScenario==='af'?'fibrillation':'flutter')||reading.atria?.length||!Array.isArray(atrialActivity.ranges)||!atrialActivity.ranges.length)throw Error('Invalid continuous atrial activity '+id);
  for(const [from,to]of atrialActivity.ranges)if(!Number.isFinite(from)||!Number.isFinite(to)||from<0||to<=from||to>signal.duration)throw Error('Invalid atrial activity range '+id);
  if(atrialActivity.kind==='flutter'){
   if(!Array.isArray(atrialActivity.crests)||atrialActivity.crests.length<2||!(atrialActivity.uncertaintySeconds>0)||atrialActivity.markerSemantics!=='positive F crest in V1, not atrial onset')throw Error('Invalid F crest review '+id);
   let before=-1;for(const t of atrialActivity.crests){if(!Number.isFinite(t)||t<=before||!atrialActivity.ranges.some(([a,b])=>t>=a&&t<=b))throw Error('Invalid F crest ordering '+id);before=t;}
  }
 }
 const atrialVisibility=reading.atrialVisibility??[];
 for(const v of atrialVisibility)if(!Number.isFinite(v.from)||!Number.isFinite(v.to)||v.from<0||v.to<=v.from||v.to>signal.duration)throw Error('Invalid atrial visibility range '+id);
 if(['pac','pvc'].includes(reading.conductionScenario)&&atrialVisibility.some(v=>reading.atria.some(p=>p.start<v.to&&p.start+p.duration>v.from)))throw Error('Known P overlaps unresolved ectopy window '+id);
 references[id]={recordId:id,kind:interpreted?'patient-interpreted':'patient-observation',status:reading.status,recordSha256:reading.recordSha256,signalSha256:reading.signalSha256,duration:signal.duration,scenario:reading.conductionScenario??null,ventricularMechanism:reading.ventricularMechanism??null,atrialVisibility,...(atrialActivity?{atrialActivity}:{}),timingUncertaintySeconds:Math.max(atrialActivity?.uncertaintySeconds??0,...reading.qrs.map(b=>b.uncertaintySeconds),...(reading.atria??[]).map(p=>p.uncertaintySeconds)),pDuration:.08,atria:reading.atria??[],ventricles:reading.qrs.map(b=>({start:b.start,duration:Number((b.end-b.start).toFixed(6)),kind:b.kind??(interpreted?'interpreted':'observed'),uncertaintySeconds:b.uncertaintySeconds})),atrialAssessment:reading.atrialAssessment,uncertainRanges:reading.uncertainRanges,note:reading.note,remaining:reading.remaining,evidence:{eventSource:'Visually reviewed approximate supports of the actual patient trace; no inferred P clock',anatomicalTimings:'Illustrative, not invasively measured',reviewMethod:reading.reviewMethod,reviewAssets:reading.reviewAssets}};
}
await writeFile(new URL('../../dist/conduction-clinical-references.js',import.meta.url),'// Generated from separately reviewed approximate clinical boundaries. Individual coverage status; timings approximate.\nexport const conductionClinicalReferences='+JSON.stringify(references,null,1)+';\n');
console.log(JSON.stringify({reviewedPatients:Object.values(references).filter(r=>r.status==='trace-reviewed').length,partiallyReviewedPatients:Object.values(references).filter(r=>r.status==='trace-partial-reviewed').length}));
