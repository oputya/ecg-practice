import {readFile} from 'node:fs/promises';
import {validateTest} from '../dist/subject-test-data.js';
import {validateGraphicTest} from '../dist/graphic-test-engine.js';
const path=process.argv[2];
if(!path){console.error('Usage: node scripts/validate-subject-test.mjs <file.json>');process.exitCode=1;}
else try{const raw=JSON.parse(await readFile(path,'utf8')),test=raw.kind==='graphic'?validateGraphicTest(raw):validateTest(raw);console.log(`${test.title}: ${(test.tasks??test.questions).length} questions — valid`);}catch(error){console.error(error.message);process.exitCode=1;}
