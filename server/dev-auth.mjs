// Server-only: never copy this module into dist/. PBKDF2 verifier, no plaintext password.
const DEFAULT_SALT="49fba174145aa5f27fbe74dad7e491c4";
const DEFAULT_VERIFIER="a3bc92d050f89ab5ec8ab2d5043dfe43a1452f4a22895030250ac74a89038acd";
const DEFAULT_SESSION_SECRET="0588937bd024e291eae86d3ff52d3197794054800bdb101381258c4185871eb5";
const COOKIE='ecg_developer',TTL=4*60*60,encoder=new TextEncoder();
const failures=new Map();
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
const equal=(a,b)=>{if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0;};
const config=env=>({salt:env?.DEV_PASSWORD_SALT??DEFAULT_SALT,verifier:env?.DEV_PASSWORD_VERIFIER??DEFAULT_VERIFIER});
async function sign(value,env){const signingSecret=env?.DEV_SESSION_SECRET??DEFAULT_SESSION_SECRET,key=await crypto.subtle.importKey('raw',encoder.encode(signingSecret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',key,encoder.encode(value)));}
export async function authorized(request,env={}){
 const token=request.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);
 if(!token)return false;const [expires,nonce,signature,...extra]=token.split('.');
 if(extra.length||!/^\d+$/.test(expires)||!/^\w{32}$/.test(nonce??'')||!/^\w{64}$/.test(signature??'')||Number(expires)<=Date.now()/1000||Number(expires)>Date.now()/1000+TTL+5)return false;
 return equal(await sign(expires+'.'+nonce,env),signature);
}
const json=(status,body,headers={})=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers}});
export async function session(request,env={}){
 const url=new URL(request.url),secure=url.protocol==='https:'?'; Secure':'';
 if(request.method==='GET')return json(200,{authenticated:await authorized(request,env)});
 // Same-origin writes only, including logout. Cookies are HttpOnly; no localStorage token.
 if(request.headers.get('origin')!==url.origin)return json(403,{error:'Недопустимый источник запроса.'});
 if(request.method==='DELETE')return json(200,{authenticated:false},{'Set-Cookie':`${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`});
 if(request.method!=='POST')return json(405,{error:'Метод не поддерживается.'},{Allow:'GET, POST, DELETE'});
 const ip=request.headers.get('CF-Connecting-IP')??'local',now=Date.now(),prior=failures.get(ip);
 if(prior&&now-prior.at<60000&&prior.count>=5)return json(429,{error:'Слишком много попыток. Повторите через минуту.'},{'Retry-After':'60'});
 if(Number(request.headers.get('content-length'))>1024)return json(413,{error:'Запрос слишком большой.'});
 let body;try{const raw=await request.text();if(raw.length>1024)return json(413,{error:'Запрос слишком большой.'});body=JSON.parse(raw);}catch{return json(400,{error:'Некорректный запрос.'});}
 const password=body?.password;
 if(typeof password!=='string'||password.length>256)return json(400,{error:'Введите пароль.'});
 const {salt,verifier}=config(env),key=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 const candidate=hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:encoder.encode(salt),iterations:100000,hash:'SHA-256'},key,256));
 if(!equal(candidate,verifier)){
  if(failures.size>2048)failures.clear();
  failures.set(ip,{at:prior&&now-prior.at<60000?prior.at:now,count:prior&&now-prior.at<60000?prior.count+1:1});
  return json(401,{error:'Неверный пароль.'});
 }
 failures.delete(ip);const expires=String(Math.floor(now/1000)+TTL),nonce=hex(crypto.getRandomValues(new Uint8Array(16))),payload=expires+'.'+nonce;
 return json(200,{authenticated:true},{'Set-Cookie':`${COOKIE}=${payload}.${await sign(payload,env)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${TTL}${secure}`});
}
export const denied=()=>json(401,{error:'Войдите через DEVELOPER MODE в боковом меню или Ctrl+1.'});

