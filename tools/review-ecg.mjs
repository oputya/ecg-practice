// Reproducible physical-unit review data; never access a browser.
import {mkdir,writeFile} from 'node:fs/promises';
import {records} from '../dist/content.js';
import {generateEcg} from '../dist/generator.js';
await mkdir('test-results',{recursive:true});
const review=records.map(r=>{const data=generateEcg(r);return {id:r.id,label:r.label,generated:!!r.generated,fs:data.fs,duration:data.duration,schedule:data.schedule,samples:Object.fromEntries(Object.entries(data.samples).map(([l,s])=>[l,Array.from(s)]))};});
await writeFile('test-results/ecg-samples.json',JSON.stringify(review));
console.log(`Exported ${review.length} recordings with all 12 physical-unit channels.`);
