// Run the actual browser worker's protocol in a real Node worker thread.
import {parentPort} from 'node:worker_threads';
globalThis.self={postMessage:message=>parentPort.postMessage(message)};
await import('../../dist/dev-heart/dimensions-mm-worker.js');
parentPort.on('message',data=>self.onmessage({data}));
