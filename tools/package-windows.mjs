// Native Windows fallback when the plugin's bash wrapper is unavailable.
// Uses the plugin's own static-build validator and Windows tar; no source/secrets.
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,readFileSync,existsSync} from 'node:fs';
import {resolve,relative,join,isAbsolute} from 'node:path';
const root=resolve('.'),[helper,archiveArg]=process.argv.slice(2),archive=resolve(archiveArg??'ecg-deploy.tar.gz');
function inside(path){const part=relative(root,resolve(path));if(part==='..'||part.startsWith('..\\')||part.startsWith('../')||isAbsolute(part))throw new Error('Packaging target must remain inside project');}
inside(archive);if(!helper||!existsSync(helper))throw new Error('Pass the official prepare-site-build.cjs path');
mkdirSync(join(root,'.sites-runtime'),{recursive:true});
const stage=mkdtempSync(join(root,'.sites-runtime/package-')),destination=join(stage,'dist');
// Verify the resolved destination before the official helper's recursive cleanup.
inside(stage);inside(destination);
function run(command,args){const r=spawnSync(command,args,{encoding:'utf8'});if(r.status!==0)throw new Error(r.stderr||r.error?.message||'Packaging failed');return r.stdout;}
run(process.execPath,[resolve(helper),root,destination]);
const manifest=JSON.parse(readFileSync(join(destination,'.openai/hosting.json'),'utf8'));
if(manifest.static.directory!=='dist'||!existsSync(join(destination,'index.html')))throw new Error('Invalid staged static build');
run('tar.exe',['-C',stage,'-czf',archive,'dist']);
const members=run('tar.exe',['-tzf',archive]).trim().split(/\r?\n/);
for(const required of ['dist/index.html','dist/.openai/hosting.json','dist/generator.js','dist/clinical.js'])if(!members.includes(required))throw new Error('Archive missing '+required);
if(members.some(p=>!p.startsWith('dist/')||p.split('/').includes('..')||p.includes('/.git/')))throw new Error('Unsafe archive member');
console.log(JSON.stringify({archive,files:members.length,project_id:manifest.project_id}));
