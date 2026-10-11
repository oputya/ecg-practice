import {featureQuestion} from './record-tests.js';
// One uniform scale for every lead and both axes. Fitting never alters the samples.
export function fitPaper({width,height,columns,rows,geometryWidth,geometryHeight,labelWidth=32,axisHeight=16}){
 const usableWidth=Math.max(1,width),usableHeight=Number.isFinite(height)?Math.max(0,height-axisHeight):Infinity;
 const byWidth=Math.max(0,(usableWidth/columns-labelWidth)/geometryWidth);
 const byHeight=usableHeight/(rows*geometryHeight);
 const scale=Math.min(byWidth,byHeight);
 return {scale,signalWidth:geometryWidth*scale,signalHeight:geometryHeight*scale,
  paperWidth:columns*(labelWidth+geometryWidth*scale),paperHeight:rows*geometryHeight*scale+axisHeight};
}

export function formatMeasurement(value,decimals=3){
 if(!Number.isFinite(value))return '—';
 return String(Number(value.toFixed(decimals))).replace('.',',');
}

export function recordQuestion(record,records,questions){
 const prepared=questions.find(q=>q.recordId===record.id)??featureQuestion(record);
 const label=r=>r.diagnosis.replace(/ · PTB-XL$/,'');
 const priority=r=>Number(r.topic===record.topic);
 const families=r=>r.quizFamilies??(r.quizFamily?[r.quizFamily]:[]);
 const ownFamilies=new Set(families(record));
 const candidates=records.filter(r=>!r.profiles&&!['ecg-08','ecg-09'].includes(r.id)&&label(r)!==label(record)&&!families(r).some(f=>ownFamilies.has(f))).sort((a,b)=>priority(b)-priority(a));
 const alternatives=[...new Map(candidates.map(r=>[label(r),r])).values()].slice(0,3);
 const options=prepared?[...prepared.options]:[{id:'answer',label:label(record),correct:true,explanation:record.explanation},
  ...alternatives.map((r,i)=>({id:'alternative-'+i,label:label(r),correct:false,explanation:record.explanation}))];
 // Shuffle once when the test opens. The ECG and answer stay stable while answering.
 for(let i=options.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[options[i],options[j]]=[options[j],options[i]];}
 return {...(prepared??{id:'record-test-'+record.id,recordId:record.id,prompt:'Какое заключение соответствует этой записи?'}),options};
}
