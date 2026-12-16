import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {validateTest} from '../dist/subject-test-data.js';
import {createGraphicSession, fieldCorrect, graphicSummary, retryGraphicMistakes, validateGraphicTest} from '../dist/graphic-test-engine.js';
import {subjectTestCatalog} from '../dist/subject-test-catalog.js';

const load = async id => JSON.parse(await readFile(new URL(`../dist/data/subject-tests/${id}.json`, import.meta.url), 'utf8'));
const bank = validateGraphicTest(await load('pharm-17-graphic'));

test('lesson 17 combines the original topic questions and exposes two test cards', async () => {
  const topic = validateTest(await load('pharm-17-topic'));
  const original = [];
  for (const lesson of [14, 15, 16]) {
    const source = await load(`pharm-${lesson}-topic`);
    original.push(...source.questions.map(question => ({...question, id: `l${lesson}-${question.id}`})));
  }
  assert.equal(topic.questions.length, 381);
  assert.deepEqual(topic.questions, original);
  assert.deepEqual(subjectTestCatalog.filter(entry => entry.group === 'lesson-17').map(entry => entry.id),
    ['pharm-17-topic', 'pharm-17-graphic']);
  const practice = subjectTestCatalog.find(entry => entry.id === bank.id);
  assert.equal(practice.configurableAttempt, true);
  assert.equal(practice.description, undefined);
});

test('a custom attempt honours each count, skips zero-count blocks and rejects invalid totals', () => {
  const counts = {identify: 1, graphic: 3, matching: 2};
  const session = createGraphicSession(bank, {counts}, () => .21);
  assert.deepEqual(session.deck.map(task => task.block), ['identify','graphic','graphic','graphic','matching','matching']);
  assert.deepEqual(createGraphicSession(bank,{counts:{identify:0,graphic:0,matching:1}}).deck.map(task=>task.block), ['matching']);
  for (const invalid of [{identify:0,graphic:0,matching:0}, {identify:182}, {graphic:-1}, {matching:1.5}]) {
    assert.throws(() => createGraphicSession(bank,{counts:invalid}), RangeError);
  }
});

test('final practice preserves all 181 source cards, 37 images and 75 matching cards', async () => {
  const questions = bank.identifyBank.questions;
  assert.deepEqual(questions.map(q => q.source.number).sort((a,b) => a-b), Array.from({length:181}, (_,i) => i+1));
  assert.deepEqual([14, 15, 16, null].map(lesson => questions.filter(q => q.source.lesson === lesson).length), [58,84,36,3]);
  const byNumber = number => questions.find(q => q.source.number === number);
  assert.ok(byNumber(146).answers.includes('бензилпенициллина калиевая соль'));
  assert.ok(byNumber(165).answers.includes('эртапенем'));
  assert.ok(byNumber(143).answers.includes('эсбиол'));
  assert.deepEqual([14,15,16].map(lesson => bank.tasks.filter(task => task.lesson === lesson).length), [9,15,13]);
  for (const task of bank.tasks) {
    const bytes = await readFile(new URL('../dist/'+task.image, import.meta.url));
    assert.equal(bytes.subarray(8,12).toString(), 'WEBP');
  }
  assert.equal(bank.matchingTasks.length,75);
  const sourceCardNumbers = new Set(questions.map(q => q.source.number));
  for (const task of bank.matchingTasks) {
    assert.equal(task.fields.length,4);
    assert.equal(task.fields[0].options.length,5);
    assert.equal(new Set(task.fields.map(field => field.correct[0])).size,4);
    for (const field of task.fields) {
      assert.deepEqual(field.options,task.fields[0].options);
      assert.ok(sourceCardNumbers.has(field.sourceCard));
    }
  }
});

test('a standard 5+2+3 attempt and retry use the same verified answer keys', () => {
  const session = createGraphicSession(bank, {}, () => .21);
  assert.deepEqual(session.deck.map(task => task.block), ['identify','identify','identify','identify','identify','graphic','graphic','matching','matching','matching']);
  for (const [i, task] of session.deck.entries()) {
    for (const field of task.fields) {
      const answer = field.type === 'text' ? field.accepted.at(-1).toUpperCase() : field.correct.slice();
      assert.ok(fieldCorrect(field, answer));
      session.answers[i][field.id] = answer;
    }
  }
  assert.equal(graphicSummary(session).correct,10);
  session.answers[5].r1 = [];
  const retry = retryGraphicMistakes(session);
  assert.deepEqual(retry.deck.map(task => task.id),[session.deck[5].id]);
  assert.equal(graphicSummary(retry).answered,0);
  for (const [block,count] of [['identify',181],['graphic',37],['matching',75]]) {
    assert.equal(createGraphicSession(bank,{block,count}).deck.length,count);
  }
});
