import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,theory,records,bookRecords} from '../dist/content.js';
import {otherChapters} from '../dist/other-theory.js';

test('chapter nine is a separate reading topic with all seven source sections and no invented records',()=>{
 assert.equal(topics.find(t=>t.id==='other').theoryOnly,true);
 assert.equal(theory.other.length,30);assert.equal(Object.keys(otherChapters).length,6);
 assert.deepEqual(Object.fromEntries(Object.keys(otherChapters).map(k=>[k,theory.other.filter(s=>s.chapter===k).length])),{valves:7,pulmonary:3,inflammation:4,electrolytes:6,digitalis:3,pacing:7});
 for(const s of theory.other){assert.equal(s.source,'murashko');assert.ok(s.body.length>180);for(const p of s.pages.match(/\d+/g))assert.ok(+p>=332&&+p<=359);}
 assert.equal(new Set(theory.other.map(s=>s.title)).size,30);
 assert.equal([...records,...bookRecords].filter(r=>r.topic==='other').length,0);
});

test('chapter nine preserves the important differential and interpretation limits',()=>{
 const body=title=>theory.other.find(s=>s.title===title).body;
 assert.match(body('Что показывает ЭКГ при пороке'),/не измеряет площадь/);
 assert.match(body('S в I и Q в III: значение сочетания'),/не устанавливает тромбоэмболию/);
 assert.match(body('Гипокалиемия: ST, T и U'),/Q–U, а не автоматически QT/);
 assert.match(body('Гликозидный эффект и корытообразный ST'),/сам по себе такой ST не доказывает передозировку/);
 assert.match(body('Импульс ЭКС и ответ сердца'),/спайка само по себе не доказывает/);
 assert.match(body('DDD: предсердный и желудочковый этапы'),/не обязательное условие DDD/);
 const p=theory.other.find(s=>s.title==='Перикардит: распространение изменений ST');
 assert.ok(p.reference.url.startsWith('https://www.escardio.org/'));assert.match(p.body,/не исключают инфаркт/);
});
