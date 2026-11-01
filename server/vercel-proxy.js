import {next,ipAddress} from '@vercel/functions';
import {createVercelHandler} from './vercel-handler.mjs';

export default createVercelHandler({next,env:process.env,clientIp:ipAddress});
