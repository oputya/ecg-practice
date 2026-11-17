import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createGraphicSession,identifyTasks,fieldCorrect} from '../dist/graphic-test-engine.js';
const bank=JSON.parse(await readFile(new URL('../dist/data/subject-tests/pharm-13-graphic.json',import.meta.url),'utf8'));
const questions=bank.identifyBank.questions;
test('all sixty original IDs are restored and the returning forty-five have revised prose descriptions',()=>{
 const original=questions.filter(q=>/^identify-\d+$/.test(q.id));assert.deepEqual(original.map(q=>q.id),Array.from({length:60},(_,i)=>'identify-'+String(i+1).padStart(3,'0')));
 const revised=original.filter(q=>q.source.restoredOn==='2026-11-17');assert.equal(revised.length,45);
 for(const q of revised){assert.notEqual(q.text,q.source.previousText);assert.equal(q.source.descriptionStyleSource,'1itog_ugadai_774_ki 2.docx');assert.ok(q.text.length>200);assert.ok((q.text.match(/[.!?](?:\s|$)/g)??[]).length>=3);assert.doesNotMatch(q.text,/\n|Определите|Какой препарат|сгенерир|Занятие \d/i);}
 assert.equal(questions.filter(q=>q.id.startsWith('identify-doc-')).length,50);
});
test('all sixteen adrenergic agonists in lesson ten plus dopamine and isoprenaline have descriptions',()=>{
 const drugs=['Эпинефрин','Норэпинефрин','Фенилэфрин','Добутамин','Эфедрин','Сальбутамол','Фенотерол','Салметерол','Формотерол','Нафазолин','Ксилометазолин','Оксиметазолин','Вилантерол','Индакатерол','Олодатерол','Мирабегрон','Допамин','Изопреналин'];
 for(const drug of drugs)assert.ok(questions.some(q=>q.correct[0]===drug),drug);
 const added=questions.filter(q=>q.id.startsWith('identify-adr-'));assert.equal(added.length,8);
 for(const q of added){assert.equal(q.source.lesson,10);assert.ok(q.source.pdfPages.length);assert.ok(q.explanation);for(const name of q.answers)assert.ok(fieldCorrect(identifyTasks(bank).find(t=>t.id===q.id).fields[0],name));}
});
test('similar new agonists have differentiating durations, dosage forms or receptor targets',()=>{
 const find=drug=>questions.find(q=>q.correct[0]===drug);
 assert.match(find('Нафазолин').text,/4–6 часов/);assert.match(find('Ксилометазолин').text,/8–10 часов/);assert.match(find('Ксилометазолин').text,/декспантенол/);assert.match(find('Оксиметазолин').text,/10–12 часов/);
 assert.match(find('Вилантерол').text,/10 минут/);assert.match(find('Вилантерол').text,/флутиказона фуроатом/);
 assert.match(find('Индакатерол').text,/порошка/);assert.match(find('Индакатерол').text,/5 минут/);
 assert.match(find('Олодатерол').text,/раствор/);assert.match(find('Олодатерол').text,/прочным связыванием/);
 assert.match(find('Мирабегрон').text,/β₃/);assert.match(find('Изопреналин').text,/β₁- и β₂/);
});
test('full practice includes 118 unique descriptions and the final attempt still uses five plus two plus three',()=>{
 const all=createGraphicSession(bank,{block:'identify',count:118});assert.equal(all.deck.length,118);assert.equal(new Set(all.deck.map(q=>q.id)).size,118);
 const final=createGraphicSession(bank);assert.deepEqual(final.deck.map(t=>t.block),[...Array(5).fill('identify'),...Array(2).fill('graphic'),...Array(3).fill('matching')]);
});
