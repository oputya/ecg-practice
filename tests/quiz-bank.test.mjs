import test from 'node:test';
import assert from 'node:assert/strict';
import {records,bookRecords,questions} from '../dist/content.js';
import {buildRecordQuiz,createQuizSession,answerQuiz,moveQuiz,quizSummary,finishQuiz} from '../dist/quiz-bank.js';
test('every main and archive ECG has at least ten sourced questions with one unambiguous keyed answer',()=>{
 for(const r of [...records,...bookRecords]){const deck=buildRecordQuiz(r,records,questions);assert.ok(deck.length>=10,r.id);assert.equal(new Set(deck.map(q=>q.id)).size,deck.length);assert.equal(new Set(deck.map(q=>q.prompt)).size,deck.length);for(const q of deck){assert.equal(q.recordId,r.id);assert.equal(q.source,'murashko');assert.ok(q.pages);assert.ok(q.difficulty>=5&&q.difficulty<=7);assert.equal(q.options.length,4);assert.equal(new Set(q.options.map(o=>o.label)).size,4);assert.equal(q.options.filter(o=>o.correct).length,1);assert.ok(q.options.every(o=>o.explanation));}}
});
test('a ten-question session cannot skip unanswered questions and preserves answers when moving back',()=>{
 const deck=buildRecordQuiz(records[0],records,questions),s=createQuizSession(deck);assert.equal(moveQuiz(s,1),false);assert.equal(answerQuiz(s,'missing'),false);
 for(let i=0;i<deck.length;i++){assert.equal(s.index,i);const id=deck[i].options.find(o=>o.correct).id;assert.equal(answerQuiz(s,id),true);assert.equal(answerQuiz(s,id),false);if(i<deck.length-1)assert.equal(moveQuiz(s,1),true);}
 assert.deepEqual(quizSummary(s),{total:10,answered:10,correct:10});moveQuiz(s,-1);assert.equal(s.answers[s.index],deck[s.index].options.find(o=>o.correct).id);finishQuiz(s);assert.equal(moveQuiz(s,-1),false);
});
test('finishing an incomplete session counts unanswered items and never invents responses',()=>{
 const s=createQuizSession(buildRecordQuiz(records[0],records,questions));answerQuiz(s,s.deck[0].options.find(o=>!o.correct).id);assert.deepEqual(finishQuiz(s),{total:10,answered:1,correct:0});assert.equal(s.answers.filter(Boolean).length,1);
});

const rhythm=records.filter(r=>r.topic==='rhythm');
const deckFor=id=>buildRecordQuiz(records.find(r=>r.id===id),records,questions);
const measurement=(id,kind)=>deckFor(id).find(q=>q.measurement?.kind===kind);
const keyed=q=>q.options.find(o=>o.correct).label;

test('new ectopic model answers follow actual onset, late complexes, migration and independent clocks',()=>{
 for(const r of records.filter(r=>['escape','accelerated','wandering','vt'].includes(r.quizFamily))){const first=deckFor(r.id)[0];assert.notEqual(first.prompt,'Какое заключение соответствует этой записи?');assert.ok(keyed(first)!==r.diagnosis,'first task describes visible evidence instead of guessing a hidden model source');}
 for(const [id,rate,width]of [['slow-atrial',45,.08],['slow-junctional',50,.08],['slow-ventricular',30,.16]]){assert.equal(measurement('rhythm-'+id,'rate').measurement.value,rate);assert.equal(measurement('rhythm-'+id,'qrsWidth').measurement.value,width);}
 for(const id of ['escape-junctional','escape-ventricular'])assert.ok(Math.abs(measurement('rhythm-'+id,'escapeDelay').measurement.value-1.8)<1e-9);
 for(const id of ['accelerated-atrial','accelerated-junctional','accelerated-ventricular']){const acceleration=measurement('rhythm-'+id,'acceleration').measurement.value;assert.ok(Math.abs(acceleration[0]-.73)<1e-9);assert.ok(Math.abs(acceleration[1]-.6)<1e-9);assert.equal(measurement('rhythm-'+id,'settledRate').measurement.value,100);}
 const pr=measurement('rhythm-wandering','visiblePrRange').measurement.value;assert.ok(Math.abs(pr[0]-.1)<1e-9);assert.ok(Math.abs(pr[1]-.18)<1e-9);assert.ok(Math.abs(measurement('rhythm-wandering','retrogradeDelay').measurement.value-.09)<1e-9);
 for(const id of ['rhythm-vt-monomorphic','rhythm-vt-capture']){assert.equal(measurement(id,'burstRate').measurement.value,200);assert.equal(measurement(id,'atrialRate').measurement.value,75);assert.ok(deckFor(id).every(q=>q.family!=='ventricular'),'VT is not assigned the continuous-wave TJ/VF deck');}
 assert.equal(measurement('rhythm-vt-capture','captureTime').measurement.value,5.3);
});
test('all 48 rhythm records use their own family; clinical records receive no fabricated measurements',()=>{
 assert.equal(rhythm.length,48);for(const r of rhythm){const deck=buildRecordQuiz(r,records,questions);assert.equal(deck.length,10);assert.ok(deck.slice(1).every(q=>q.family&&q.context));if(r.digital)assert.ok(deck.every(q=>!q.measurement),r.id);}
 const families=new Map();for(const r of rhythm){const deck=buildRecordQuiz(r,records,questions);families.set(deck[1].family,deck.slice(1).map(q=>q.prompt).join('|'));}assert.equal(families.size,13);assert.equal(new Set(families.values()).size,13);
});
test('model rate keys use actual rhythm cycles rather than the shared rr field',()=>{
 assert.equal(keyed(measurement('rhythm-sinus-tachy','rate')),'150 в минуту');assert.equal(keyed(measurement('rhythm-sinus-brady','rate')),'50 в минуту');
 for(const [id,expected]of [['rhythm-atrial-tachy',154],['rhythm-av-tachy-after',143],['rhythm-av-tachy-fused',150]]){const q=measurement(id,'burstRate');assert.equal(q.measurement.value,expected);assert.equal(keyed(q),expected+' в минуту');}
 const altered={...records.find(r=>r.id==='rhythm-sinus-tachy'),rr:.6};assert.equal(keyed(buildRecordQuiz(altered,records,questions).find(q=>q.measurement?.kind==='rate')),'150 в минуту');
});
test('premature atrial coupling uses P onsets, and blocked PAC has no invented QRS response',()=>{
 for(const id of ['rhythm-pac-upper','rhythm-pac-middle','rhythm-pac-lower','rhythm-pac-blocked']){const q=measurement(id,'atrialCoupling');assert.ok(Math.abs(q.measurement.value-.59)<1e-9);assert.equal(keyed(q),'0,59 с');const response=measurement(id,'conductedPac');assert.equal(response.measurement.value,id!=='rhythm-pac-blocked');assert.match(keyed(response),id==='rhythm-pac-blocked'?/нет соответствующего QRS/:/следует узкий QRS/);}
 for(const id of ['rhythm-pvc-left','rhythm-pvc-right','rhythm-junctional-after','rhythm-junctional-fused']){assert.equal(keyed(measurement(id,'ventricularCoupling')),'0,55 с');assert.match(keyed(measurement(id,'compensatorySum')),id.startsWith('rhythm-pvc')?/^1,60 с, равно двум/:/^1,35 с, меньше двух/);}
});
test('flutter keys distinguish atrial and ventricular frequency, and a post-tachycardia gap is a duration',()=>{
 for(const [id,rate,ratios]of [['ecg-07',75,[4]],['rhythm-flutter-2',150,[2]],['rhythm-flutter-3',100,[3]]]){assert.equal(keyed(measurement(id,'rate')),rate+' в минуту');assert.deepEqual(measurement(id,'flutterRatios').measurement.value,ratios);}
 assert.deepEqual(measurement('rhythm-flutter-variable','flutterRatios').measurement.value,[3,4,5]);assert.equal(keyed(measurement('rhythm-sss','longestGap')),'2,79 с');
 for(const id of ['rhythm-ventricular-flutter','rhythm-ventricular-fibrillation'])assert.ok(deckFor(id).every(q=>!q.measurement),'no ordinary RR/PR invented without distinct complexes');
});
