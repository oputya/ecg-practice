import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {bookRecords} from '../../dist/content.js';
import {traces} from '../../dist/traces.js';
const root=new URL('../../',import.meta.url),input=JSON.parse(await readFile(new URL('data/conduction/reviewed-archive.json',root),'utf8')),references={};
if(input.coordinateUnit!=='source-image-pixel')throw Error('Expected image coordinates');
for(const [id,r]of Object.entries(input.references)){
 const record=bookRecords.find(v=>v.id===id),trace=traces[id.replace('book-','ecg-')]?.[r.lead];
 if(!record||!trace||record.sourceLayout||!['mobitz1','mobitz2','normal','organized','af','flutter'].includes(r.scenario)||record.source!==r.source||record.pages!==r.pages)throw Error('Invalid archive record '+id);
 const [left,,width]=trace.box,normalize=x=>Number(((x-left)/width).toFixed(9));
 if(record.calibration?.pxPerSecond&&width!==Math.max(...Object.values(traces[id.replace('book-','ecg-')]).map(t=>t.box[2])))throw Error('Calibrated archive lead must span the reveal timeline '+id);
 const check=spans=>{let before=-Infinity;for(const [a,b]of spans){if(!Number.isFinite(a)||!Number.isFinite(b)||a<left||b<=a||b>left+width||a<before)throw Error('Invalid ordered image support '+id);before=b;}};
 check(r.p);check(r.qrs);check(r.blockedMarkers);
 if(r.association.length!==r.p.length||r.uncertaintyPixels<=0||!r.note||!r.mechanismSource||!r.reviewAssets?.length)throw Error('Incomplete review '+id);
 const continuous=['af','flutter'].includes(r.scenario),unlinked=r.unlinkedQrs??[],linked=r.association.filter(n=>n!==null),all=[...linked,...unlinked];
 if(new Set(all).size!==r.qrs.length||all.length!==r.qrs.length||all.some(n=>!Number.isInteger(n)||n<0||n>=r.qrs.length))throw Error('Invalid association '+id);
 if(continuous&&(r.p.length||r.association.length||r.blockedMarkers.length||unlinked.length!==r.qrs.length))throw Error('Continuous atria cannot have P or fixed AV associations '+id);
 if(!continuous&&r.association.some(n=>n===null)&&!['mobitz1','mobitz2'].includes(r.scenario))throw Error('Unreviewed nonconduction '+id);
 if(r.atrialAssessment&&!['sinus','organized','fibrillation','flutter'].includes(r.atrialAssessment))throw Error('Unknown atrial assessment '+id);
 if(continuous&&r.atrialAssessment!==(r.scenario==='af'?'fibrillation':'flutter'))throw Error('Missing continuous atrial assessment '+id);
 const atria=r.p.map(([a,b],i)=>{const n=r.association[i],qrs=n===null?null:normalize(r.qrs[n][0]);if(qrs!==null&&r.qrs[n][0]<=b)throw Error('QRS does not follow P '+id);return {start:normalize(a),duration:Number((normalize(b)-normalize(a)).toFixed(9)),kind:r.atrialAssessment==='organized'?'unlocalized':'sinus',relation:qrs===null?'nonconducted':'conducted',qrs};});
 const blockedRanges=r.blockedMarkers.map(([a,b])=>[normalize(a),normalize(b)]);
 for(const p of atria.filter(p=>p.qrs===null))if(!blockedRanges.some(([a])=>Math.abs(a-(p.start+p.duration))<1e-8))throw Error('Missing nonconducted marker '+id);
 for(const [a,b]of blockedRanges)if(r.qrs.some(([c,d])=>normalize(c)<b&&normalize(d)>a))throw Error('Marker overlaps observed QRS '+id);
 const traceSignature=JSON.stringify(trace);
 if(createHash('sha256').update(traceSignature).digest('hex')!==r.traceSha256)throw Error('Changed archive trace '+id);
 references[id]={recordId:id,kind:'illustration-interpreted',status:'illustration-reviewed',sourceSignature:JSON.stringify([record.sourceAsset,record.pages,record.width,record.height]),traceSignature,traceSha256:createHash('sha256').update(traceSignature).digest('hex'),lead:r.lead,...(record.calibration?.pxPerSecond?{calibrated:true}:{}),coordinateUnit:'fraction-of-source-width',duration:1,scenario:r.scenario,atria,...(r.atrialAssessment?{atrialAssessment:r.atrialAssessment}:{}),ventricles:r.qrs.map(([a,b])=>({start:normalize(a),duration:Number((normalize(b)-normalize(a)).toFixed(9))})),blockedRanges,uncertaintyPixels:r.uncertaintyPixels,sourceWidth:width,note:r.note,evidence:{eventSource:'Individually reviewed visible P/QRS image supports; no seconds assigned',source:r.source,pages:r.pages,mechanismSource:r.mechanismSource,reviewAssets:r.reviewAssets}};
}
await writeFile(new URL('dist/conduction-archive-references.js',root),'// Reviewed archive image coordinates. Fractional progress is not recording time.\nexport const conductionArchiveReferences='+JSON.stringify(references,null,1)+';\n');
const catFile=new URL('data/conduction/catalogue.json',root),cat=JSON.parse(await readFile(catFile,'utf8'));
for(const [id,ref]of Object.entries(references)){const row=cat.records.find(r=>r.recordId===id);if(!row)throw Error('Missing catalogue row '+id);Object.assign(row,{status:ref.status,traceSha256:ref.traceSha256,coordinateUnit:ref.coordinateUnit});}
await writeFile(catFile,JSON.stringify(cat,null,2)+'\n');
console.log(JSON.stringify({reviewedIllustrations:Object.keys(references).length}));
