import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateGraphicTest,createGraphicSession,graphicSummary,retryGraphicMistakes} from '../dist/graphic-test-engine.js';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';
const load=async file=>JSON.parse(await readFile(new URL('../dist/data/subject-tests/'+file,import.meta.url),'utf8'));
const bank=validateGraphicTest(await load('pharm-16-practice.json'));
test('all 25 original AB2 guesses are preserved exactly and matching has 25 four-row cards',async()=>{
 assert.deepEqual(bank.identifyBank,await load('pharm-16-identify.json'));assert.equal(bank.matchingTasks.length,25);assert.equal(bank.tasks.length,0);assert.deepEqual(bank.plan,[{block:'identify',count:5},{block:'matching',count:3}]);
 const covered=new Set(bank.matchingTasks.flatMap(t=>t.fields.map(f=>f.drug)));assert.equal(covered.size,62);assert.deepEqual([...covered].sort(),bank.source.coverage.medicines.slice().sort());for(const q of bank.identifyBank.questions)assert.ok(covered.has(q.correct[0]));
 for(const t of bank.matchingTasks){assert.equal(t.fields.length,4);assert.equal(t.fields[0].options.length,5);assert.equal(new Set(t.optionCategories).size,5);assert.equal(new Set(t.fields.map(f=>f.correct[0])).size,4);for(const f of t.fields){assert.deepEqual(f.options,t.fields[0].options);assert.deepEqual(t.optionCategories.flatMap((c,i)=>c===f.category?[i]:[]),f.correct);}}
 assert.equal(bank.matchingTasks.filter(t=>t.direction==='group-to-drug').length,13);assert.equal(bank.matchingTasks.filter(t=>t.direction==='drug-to-group').length,12);
 const entry=subjectTestCatalog.find(t=>t.id===bank.id);assert.equal(entry.group,'lesson-16');assert.equal(entry.kind,'graphic');assert.equal(subjectTestCatalog.some(t=>t.id==='pharm-16-identify'),false);
});
test('five guesses plus three matching tasks score with shuffled options and support retry',()=>{
 const before=JSON.stringify(bank);const s=createGraphicSession(bank);assert.deepEqual(s.deck.map(t=>t.block),['identify','identify','identify','identify','identify','matching','matching','matching']);
 for(const [i,t] of s.deck.entries())for(const f of t.fields)s.answers[i][f.id]=f.type==='text'?f.accepted.at(-1):f.correct.slice();assert.equal(graphicSummary(s).correct,8);assert.equal(retryGraphicMistakes(s),null);
 const f=s.deck[5].fields[0];s.answers[5][f.id]=[];const retry=retryGraphicMistakes(s);assert.equal(retry.deck.length,1);assert.equal(retry.deck[0].fields.length,4);assert.equal(graphicSummary(retry).answered,0);assert.equal(JSON.stringify(bank),before);
 assert.equal(createGraphicSession(bank,{block:'matching',count:25}).deck.length,25);
});
