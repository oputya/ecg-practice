import {readFile} from 'node:fs/promises';
import {validateTest} from '../dist/subject-test-data.js';
const path=process.argv[2];
if(!path){console.error('Usage: node scripts/validate-subject-test.mjs <file.json>');process.exitCode=1;}
else try{const test=validateTest(JSON.parse(await readFile(path,'utf8')));console.log(`${test.title}: ${test.questions.length} questions — valid`);}catch(error){console.error(error.message);process.exitCode=1;}
