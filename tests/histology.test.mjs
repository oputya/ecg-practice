import assert from 'node:assert/strict';
import {access, readFile} from 'node:fs/promises';
import test from 'node:test';
import {Element} from './dom-harness.mjs';
import {icon} from '../dist/icons.js';
import {mountHistology, selectHistologyQuestions} from '../dist/histology.js';
import {validateTest} from '../dist/subject-test-data.js';
import {evaluateAnswer} from '../dist/subject-test-engine.js';

const bank = JSON.parse(await readFile(new URL('../dist/data/subject-tests/histology.json', import.meta.url)));
const numbers = Array.from({length: 74}, (_, index) => index + 1);
const byNumber = values => [...new Set(values)].sort((a, b) => a - b);
const structures = bank.questions.filter(question => question.format === 'structure');
const pairs = bank.questions.filter(question => question.format === 'pair');

test('all 74 preparations are available in both test modes and belong to one section', async () => {
  validateTest({schemaVersion: bank.schemaVersion, id: 'histology', subject: 'histology',
    title: 'Гистология', questions: bank.questions});
  assert.equal(bank.sections.length, 6);
  assert.deepEqual(bank.sections.flatMap(section => section.numbers).sort((a, b) => a - b), numbers);
  assert.deepEqual(byNumber(pairs.map(question => question.specimen)), numbers);
  assert.deepEqual(byNumber(structures.map(question => question.specimen)), numbers);
  assert.equal(bank.reference.reduce((total, row) => total + row.structures.length, 0), 769);
  for (const question of bank.questions) {
    const section = bank.sections.find(item => item.id === question.section);
    assert.ok(section?.numbers.includes(question.specimen));
    assert.match(question.image, /\/field-\d+\.webp$/);
    assert.equal(new Set(question.options.map(option => option.label.toLocaleLowerCase('ru'))).size,
      question.options.length);
  }
  await Promise.all([...new Set(bank.questions.map(question => question.image))]
    .map(image => access(new URL(image, new URL('../dist/', import.meta.url)))));
});

test('recognition uses one answer and structure tasks require the exact set', () => {
  for (const question of pairs) {
    assert.equal(question.options.length, 4);
    assert.equal(question.correct.length, 1);
    assert.equal(question.multiple, false);
  }
  assert.deepEqual(byNumber(structures.map(question => question.correct.length)), [1, 2, 3]);
  for (const question of structures) {
    assert.equal(question.options.length - question.correct.length, 2);
    assert.equal(question.multiple, question.correct.length > 1);
    assert.ok(evaluateAnswer(question, [...question.correct].reverse()).correct);
    assert.ok(!evaluateAnswer(question, question.correct.slice(1)).correct);
    const extra = question.options.find(option => !question.correct.includes(option.id));
    assert.ok(!evaluateAnswer(question, [...question.correct, extra.id]).correct);
  }
});

test('overall attempts cover six sections, avoid repetition, and prefer unseen structures', () => {
  const first = selectHistologyQuestions(structures, 6, [], () => 0.9);
  const second = selectHistologyQuestions(structures, 6, first.map(question => question.id), () => 0.9);
  for (const deck of [first, second]) {
    assert.equal(new Set(deck.map(question => question.section)).size, 6);
    assert.equal(new Set(deck.map(question => question.specimen)).size, 6);
  }
  assert.ok(second.every(question => !first.includes(question)));

  for (const section of bank.sections) {
    for (const pool of [pairs, structures]) {
      const local = pool.filter(question => question.section === section.id);
      const count = Math.min(12, section.numbers.length);
      const deck = selectHistologyQuestions(local, count, []);
      assert.equal(new Set(deck.map(question => question.specimen)).size, count);
      assert.ok(deck.every(question => section.numbers.includes(question.specimen)));
    }
  }
});

test('histology keeps both launchers and the reference in sync across topics', async t => {
  const panel = new Element();
  t.mock.method(globalThis, 'fetch', async () => ({ok: true, json: async () => bank}));
  const histology = mountHistology(panel);
  t.after(() => histology.dispose());
  await histology.open();
  const buttons = panel.querySelectorAll('.histology-topics button');
  const sections = [{numbers: bank.reference}, ...bank.sections];
  assert.equal(buttons.length, sections.length);
  const body = panel.querySelector('.histology-tests');
  for (const [i, button] of buttons.entries()) {
    button.fire('click');
    assert.deepEqual(buttons.filter(b => b.getAttribute('aria-pressed') === 'true'), [button]);
    assert.deepEqual(body.querySelectorAll('[data-histology-mode]').map(b => b.dataset.histologyMode), ['pair', 'structure']);
    assert.equal(body.querySelectorAll('.lesson-line').length, 2);
    for (const name of ['test-check', 'question']) {
      assert.equal(body.innerHTML.split(icon(name)).length - 1, 2);
    }
    assert.ok(!body.innerHTML.includes(icon('activity')));
    const details = body.querySelector('.histology-reference');
    details.open = true;
    details.fire('toggle');
    assert.equal(details.querySelectorAll('details').length, sections[i].numbers.length);
  }
});
