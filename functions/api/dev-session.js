import {session} from '../../server/dev-auth.mjs';
export const onRequest=({request,env})=>session(request,env);

