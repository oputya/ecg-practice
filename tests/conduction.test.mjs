import test from 'node:test';
import assert from 'node:assert/strict';
import {records,theory} from '../dist/content.js';
import {generateEcg,beatSchedule} from '../dist/generator.js';
import {recordQuestion} from '../dist/workspace-layout.js';
import {conductionSections,conductionBranches} from '../dist/conduction.js';
const byId=id=>records.find(r=>r.id===id);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
test('every conduction record has a valid group and branch; clinical II-degree is classified from its report',()=>{
 const list=records.filter(r=>r.topic==='conduction');assert.equal(list.length,17);
 assert.deepEqual(Object.fromEntries(Object.keys(conductionSections).map(s=>[s,list.filter(r=>r.section===s).length])),{sinusNode:1,atrial:1,av:7,bundle:7,preexcitation:1});
 for(const r of list){assert.ok(conductionSections[r.section]);if(r.branch)assert.ok(conductionBranches[r.section]?.[r.branch]);}
 assert.match(byId('ptb-01222').report,/wenckebach/i);assert.equal(byId('ptb-01222').branch,'mobitz1');
 assert.equal(byId('ptb-02145').section,'preexcitation');assert.ok(!byId('ptb-02145').label.includes('синдром'));
 assert.equal(theory.conduction.length,26);for(const s of theory.conduction){assert.equal(s.source,'murashko');assert.ok(s.pages);if(s.section)assert.ok(conductionSections[s.section]);}
});
test('SA block removes the entire cycle; AV block keeps an unconducted atrial wave',()=>{
 const sa=generateEcg(byId('conduction-sa-block')),av=generateEcg(byId('ecg-04'));
 near(sa.schedule.atrial[3]-sa.schedule.atrial[2],1.6);near(sa.schedule.events[3].qrs-sa.schedule.events[2].qrs,1.6);
 // Missing fourth cycle is completely isoelectric, including the expected P and QRS.
 for(let n=Math.round(2.72*sa.fs);n<=Math.round(3.30*sa.fs);n++)near(sa.samples.II[n],0);
 assert.ok(av.schedule.atrial.some(p=>Math.abs(p-2.74)<1e-8));assert.ok(av.samples.II[Math.round(2.776*av.fs)]>.14);
 assert.ok(!av.schedule.events.some(e=>e.qrs>2.74&&e.qrs<3.3));
});
test('interatrial model broadens and notches P while preserving PR and narrow QRS',()=>{
 const r=byId('conduction-interatrial'),s=generateEcg(r),p=s.schedule.atrial[0],q=s.schedule.events[0].qrs;
 near(q-p,.18);const at=t=>s.samples.II[Math.round(t*s.fs)];
 assert.ok(at(p+.04)>.14);assert.ok(at(p+.10)>.14);assert.ok(at(p+.07)<.075);
 assert.ok(at(p+.12)>.01);near(at(p+.142),0);near(at(q+.082),0);
 near(s.schedule.events[1].qrs-q,.9);
});
test('quiz excludes any diagnosis also present in a patients high-confidence annotations',()=>{
 const r=byId('ptb-00959');assert.ok(r.quizFamilies.includes('av3'));assert.ok(r.quizFamilies.includes('rbbb'));
 for(let n=0;n<30;n++){const q=recordQuestion(r,records,[]);assert.equal(q.options.length,4);assert.equal(q.options.filter(o=>o.correct).length,1);for(const o of q.options.filter(o=>!o.correct))assert.ok(!/правой ножки|Полная АВ-блокада/.test(o.label),o.label);}
 for(const id of ['ecg-10','ptb-00052']){const q=recordQuestion(byId(id),records,[]);assert.ok(!q.options.filter(o=>!o.correct).some(o=>/правой ножки/.test(o.label)));}
});
