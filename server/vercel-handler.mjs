import {authorized,denied,session} from './dev-auth.mjs';

// Server-only adapter. Keep the existing signed-session gate on the new host.
export function createVercelHandler({next,env,clientIp}){
 return async function handle(request){
  let path;
  try{path=decodeURIComponent(new URL(request.url).pathname).replaceAll('\\','/').toLowerCase();}
  catch{return new Response('Bad path',{status:400});}
  if(path==='/api/dev-session'){
   const headers=new Headers(request.headers);
   headers.set('CF-Connecting-IP',clientIp(request)??'unknown');
   return session(new Request(request,{headers}),env);
  }
  if(path==='/dev-heart'||path.startsWith('/dev-heart/')){
   if(!await authorized(request,env))return denied();
   const response=next();
   response.headers.set('Cache-Control','private, no-store');
   response.headers.set('X-Robots-Tag','noindex, nofollow');
   return response;
  }
  return next();
 };
}
