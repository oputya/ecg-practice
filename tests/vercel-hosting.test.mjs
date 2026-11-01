import test from 'node:test';
import assert from 'node:assert/strict';
import {createVercelHandler} from '../server/vercel-handler.mjs';

const env={DEV_SESSION_SECRET:'local-hosting-regression-secret'};
const next=()=>new Response(null,{headers:{'x-middleware-next':'1'}});
const handle=createVercelHandler({next,env,clientIp:()=> '192.0.2.1'});
const req=(path,init)=>new Request('https://ecg.example'+path,init);

test('Vercel gate denies private files including encoded and case variants',async()=>{
 for(const path of ['/dev-heart','/dev-heart/lab.js','/DEV-HEART/lab.js','/%64ev-heart/lab.js','/dev-heart%2flab.js']){
  const response=await handle(req(path));assert.equal(response.status,401,path);
  assert.equal(response.headers.has('x-middleware-next'),false,path);
 }
 assert.equal((await handle(req('/%ZZ'))).status,400);
});

test('Vercel serves public resources and keeps session status and origin checks',async()=>{
 for(const path of ['/','/app.js','/assets/logo.svg'])assert.equal((await handle(req(path))).headers.get('x-middleware-next'),'1');
 assert.deepEqual(await (await handle(req('/api/dev-session'))).json(),{authenticated:false});
 assert.equal((await handle(req('/api/dev-session',{method:'POST',headers:{origin:'https://other.example'},body:'{}'}))).status,403);
 const logout=await handle(req('/api/dev-session',{method:'DELETE',headers:{origin:'https://ecg.example'}}));
 assert.equal(logout.status,200);assert.match(logout.headers.get('set-cookie'),/HttpOnly.*Secure/);
});

test('Vercel permits correctly signed sessions without caching private assets',async()=>{
 const expiry=String(Math.floor(Date.now()/1000)+600),nonce='a'.repeat(32),value=expiry+'.'+nonce;
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(env.DEV_SESSION_SECRET),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const sig=Buffer.from(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(value))).toString('hex');
 const response=await handle(req('/dev-heart/lab.js',{headers:{cookie:'ecg_developer='+value+'.'+sig}}));
 assert.equal(response.headers.get('x-middleware-next'),'1');
 assert.equal(response.headers.get('cache-control'),'private, no-store');
 assert.equal(response.headers.get('x-robots-tag'),'noindex, nofollow');
 const bad=await handle(req('/dev-heart/lab.js',{headers:{cookie:'ecg_developer='+value+'.'+'0'.repeat(64)}}));
 assert.equal(bad.status,401);
});
