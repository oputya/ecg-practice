import {icon} from './icons.js';
import {escapeHTML, validateTest} from './subject-test-data.js';
import {sampleQuestions} from './subject-test-engine.js';
import {createSubjectTestPlayer} from './subject-test-player.js';

const bankURL = './data/subject-tests/histology.json';
const historyKey = 'histology-structure-history';
const specimenPlural = new Intl.PluralRules('ru');
const specimenNouns = {one: 'препарат', few: 'препарата', many: 'препаратов'};
const shortTitles = {
  digestive: 'Пищеварение',
  'other-systems': 'Железы, дыхание и выделение',
  development: 'Репродукция и эмбриология',
};
const modes = [
  {id: 'pair', label: 'Определи препарат', icon: 'test-check', title: 'Микропрепараты', detail: 'Выберите название и окраску по фото', defaultCount: 12, limit: 74,
    sizes: [6, 12, 24], hint: 'На каждом фото выберите препарат и его окраску.'},
  {id: 'structure', label: 'Определи структуру', icon: 'question', title: 'Структуры тканей', detail: 'Отметьте все видимые структуры на фото', defaultCount: 6, limit: 12,
    sizes: [6, 9, 12], hint: 'Выберите структуры, видимые на фото. Целиком верный набор даёт 1 балл.'},
];

export function selectHistologyQuestions(bank, count, history = [], random = Math.random) {
  const shuffled = sampleQuestions(bank, bank.length, random);
  const bySection = new Map();
  const seenOrder = new Map(history.map((id, index) => [id, index]));
  for (const question of shuffled) {
    if (!bySection.has(question.section)) bySection.set(question.section, []);
    bySection.get(question.section).push(question);
  }
  for (const questions of bySection.values()) {
    questions.sort((a, b) => (seenOrder.get(a.id) ?? -1) - (seenOrder.get(b.id) ?? -1));
  }

  const used = new Set();
  const deck = [];
  while (deck.length < count) {
    const before = deck.length;
    for (const pool of bySection.values()) {
      const question = pool.find(item => !used.has(item.specimen));
      if (!question) continue;
      deck.push(question);
      used.add(question.specimen);
      if (deck.length === count) break;
    }
    if (deck.length === before) throw new RangeError('Недостаточно разных препаратов');
  }
  return deck;
}

function readHistory() {
  try {
    const value = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
    return Array.isArray(value) ? value.filter(id => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function mountHistology(panel) {
  const controller = new AbortController();
  const players = new Map();
  let loading = false;
  let loaded = false;
  let history = readHistory();

  function remember(question) {
    history = [...history.filter(id => id !== question.id), question.id];
    try {
      localStorage.setItem(historyKey, JSON.stringify(history));
    } catch {
      // The current visit still has a history when persistent storage is blocked.
    }
  }

  function render(bank) {
    validateTest({schemaVersion: bank.schemaVersion, id: 'histology-bank',
      title: 'Гистология', subject: 'histology', questions: bank.questions});
    const sections = [{id: 'all', title: 'Все разделы'}, ...bank.sections];
    panel.innerHTML = `<div class="topic-picker histology-topics" role="group" aria-label="Раздел гистологии">${sections.map((section, index) =>
      `<button type="button" aria-pressed="${index === 0}" aria-controls="histology-tests" title="${escapeHTML(section.title)}">${escapeHTML(shortTitles[section.id] || section.title)}</button>`).join('')}</div>
      <div class="topic-panel histology-tests" id="histology-tests"></div>`;
    const buttons = [...panel.querySelectorAll('.histology-topics button')];
    const body = panel.querySelector('.histology-tests');

    function show(section) {
      const questions = bank.questions.filter(question => section.id === 'all' || question.section === section.id);
      const reference = bank.reference.filter(row => section.id === 'all' || section.numbers.includes(row.specimen));
      body.innerHTML = `${modes.map(mode => `<section class="lesson-line">
        <div class="lesson-name"><span>${icon(mode.icon)}</span>
          <div><h3>${mode.title}</h3><small>${mode.detail}</small></div>
        </div>
        <div class="choices"><button type="button" data-histology-mode="${mode.id}">${icon(mode.icon)}<span>${mode.label}</span></button></div>
      </section>`).join('')}
      <details class="histology-reference">
        <summary class="lesson-name"><span>${icon('book')}</span>
          <strong>Справочник структур</strong><small>${reference.length} ${specimenNouns[specimenPlural.select(reference.length)]}</small>${icon('chevron')}
        </summary>
        <div class="histology-reference-list"></div>
      </details>`;
      const details = body.querySelector('.histology-reference');
      details.addEventListener('toggle', () => {
        const list = details.querySelector('.histology-reference-list');
        if (!details.open || list.childElementCount) return;
        list.innerHTML = reference.map(row => `<details><summary><span>${row.specimen}</span>${escapeHTML(row.title)}${icon('chevron')}</summary>
          <p>Страница ${escapeHTML(row.page)} в экзаменационном PDF</p>
          <ul>${row.structures.map(structure => `<li>${escapeHTML(structure)}</li>`).join('')}</ul></details>`).join('');
      });

      for (const button of body.querySelectorAll('[data-histology-mode]')) {
        button.onclick = () => {
          const mode = modes.find(item => item.id === button.dataset.histologyMode);
          const id = `histology-${section.id}-${mode.id}`;
          if (!players.has(id)) {
            const pool = questions.filter(question => question.format === mode.id);
            const maximum = Math.min(mode.limit, new Set(pool.map(question => question.specimen)).size);
            const structure = mode.id === 'structure';
            const test = {schemaVersion: 1, id, subject: 'histology',
              title: `${mode.label} · ${section.title}`, questions: pool};
            players.set(id, createSubjectTestPlayer(test, 'Гистология', {attempt: {
              defaultCount: mode.defaultCount,
              max: maximum,
              sizes: mode.sizes,
              hint: mode.hint,
              pick: (eligible, count) => selectHistologyQuestions(eligible, count, structure ? history : []),
              onQuestion: structure ? remember : undefined,
            }}));
          }
          players.get(id).open();
        };
      }
    }

    buttons.forEach((button, index) => {
      button.onclick = () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        show(sections[index]);
      };
    });
    show(sections[0]);
  }

  async function open() {
    if (loading || loaded || controller.signal.aborted) return;
    loading = true;
    panel.innerHTML = '<p role="status">Загрузка тренажёра…</p>';
    try {
      const response = await fetch(bankURL, {signal: controller.signal, cache: 'no-cache'});
      if (!response.ok) throw new Error('Файл недоступен');
      const bank = await response.json();
      if (controller.signal.aborted) return;
      render(bank);
      loaded = true;
    } catch {
      if (controller.signal.aborted) return;
      panel.innerHTML = '<p role="status">Не удалось загрузить тренажёр.</p><button type="button">Повторить загрузку</button>';
      panel.querySelector('button').onclick = open;
    } finally {
      loading = false;
    }
  }

  return {open, dispose() {
    controller.abort();
    players.forEach(player => player.dispose());
  }};
}
