import test from 'node:test';
import assert from 'node:assert/strict';
import {pathologyPool,pathologyQuestion,randomPathology} from '../dist/pathology-quiz.js';
import {records} from '../dist/content.js';
import {evaluate} from '../dist/domain.js';
test('every pathology has unique diagnosis choices, one correct answer and stable grading',()=>{
 const pool=pathologyPool(records);assert.ok(pool.length>20);assert.ok(pool.every(r=>r.topic!=='normal'&&!r.combined));
 for(const record of pool){const q=pathologyQuestion(record,records);assert.equal(q.recordId,record.id);assert.equal(q.options.length,4,record.id);assert.equal(new Set(q.options.map(o=>o.label)).size,4);assert.equal(q.options.filter(o=>o.correct).length,1);for(const option of q.options)assert.equal(evaluate(option.id,q).status,option.correct?'correct':'incorrect');}
});
test('the next random pathology excludes the current ECG and handles empty banks',()=>{
 for(const record of pathologyPool(records))assert.notEqual(randomPathology(records,record.id).id,record.id);
 assert.equal(randomPathology([]),null);
});
