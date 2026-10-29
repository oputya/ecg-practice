import {authorized,denied} from '../server/dev-auth.mjs';
export async function onRequest({request,env,next}){
 let pathname;try{pathname=decodeURIComponent(new URL(request.url).pathname).replaceAll('\\','/').toLowerCase();}catch{return new Response('Bad path',{status:400});}
 if(!pathname.startsWith('/dev-heart/')&&pathname!=='/dev-heart')return next();
 if(!await authorized(request,env))return denied();
 const upstream=await next(),response=new Response(upstream.body,{status:upstream.status,statusText:upstream.statusText,headers:upstream.headers});response.headers.set('Cache-Control','private, no-store');response.headers.set('X-Robots-Tag','noindex, nofollow');return response;
}

