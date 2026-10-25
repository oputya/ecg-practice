import test from 'node:test';
import assert from 'node:assert/strict';
import {records,theory} from '../dist/content.js';
import {generateEcg} from '../dist/generator.js';
import {hypertrophySections,hypertrophyBranches} from '../dist/hypertrophy.js';
const get=id=>records.find(r=>r.id===id),near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' != '+b);
test('hypertrophy groups cover models and patient annotations; unspecified patient forms stay unspecified',()=>{
 const list=records.filter(r=>r.topic==='hypertrophy');assert.equal(list.length,15);
 for(const r of list){assert.ok(hypertrophySections[r.section]);if(r.branch)assert.ok(hypertrophyBranches[r.section]?.[r.branch]);}
 assert.equal(get('ptb-02417'),undefined);assert.equal(get('ptb-00222').branch,'rSR');assert.ok(get('ptb-00222').quizFamilies.includes('rbbb'));assert.equal(get('ptb-04995'),undefined);assert.equal(get('ptb-00943').section,'combined');assert.equal(get('ptb-00943').branch,'atrial');assert.deepEqual(get('ptb-00943').quizFamilies,['lae','rae']);
 assert.equal(theory.hypertrophy.length,26);for(const s of theory.hypertrophy){assert.equal(s.source,'murashko');assert.ok(s.pages);}
});
test('atrial models preserve P width, phase and calibrated inferior amplitudes',()=>{
 const left=generateEcg(get('hyp-left-atrium')),right=generateEcg(get('hyp-right-atrium')),p=left.schedule.atrial[0],at=(s,l,t)=>s.samples[l][Math.round(t*s.fs)];
 near(at(left,'V1',p+.10),-.14);near(at(left,'V1',p+.142),0);near(at(left,'II',p+.04),.18);near(at(left,'II',p+.10),.18);assert.ok(at(left,'II',p+.07)<.09);
 near(at(right,'II',p+.04),.34);near(at(right,'III',p+.04),.29);near(at(right,'aVF',p+.04),.315);near(at(right,'II',p+.082),0);
});
test('ventricular models have true voltage sums, delayed R peak, rSR prime and S-type distribution',()=>{
 const lv=generateEcg(get('hyp-lvh-voltage')),rv=generateEcg(get('hyp-rvh-rsr')),s=generateEcg(get('hyp-rvh-s'));const at=(r,l,t)=>r.samples[l][Math.round(t*r.fs)];
 near(at(lv,'V1',.572),-2);near(at(lv,'V5',.558),2.6);near(at(lv,'V5',.66),0);near(at(rv,'V1',.524),.2);near(at(rv,'V1',.548),-.25);near(at(rv,'V1',.570),.8);assert.ok(Math.abs(at(rv,'V1',.602))<.002);
 for(const l of ['V1','V2','V3','V4','V5','V6']){const a=Array.from(s.samples[l].slice(250,301));assert.ok(-Math.min(...a)>Math.max(...a));}
});
