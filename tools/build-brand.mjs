// Raster fallbacks from the same vector mark; pass a local Sharp package path if needed.
import {createRequire} from 'node:module';
import {readFile,writeFile} from 'node:fs/promises';
const require=createRequire(import.meta.url),sharp=require(process.argv[2]??'sharp');
const assets=new URL('../dist/assets/',import.meta.url),svg=await readFile(new URL('favicon.svg',assets));
const sizes=[16,32,48],pngs=[];
for(const size of sizes){
 const png=await sharp(svg).resize(size,size).png().toBuffer();
 const meta=await sharp(png).metadata();if(meta.width!==size||meta.height!==size)throw new Error('Unexpected favicon size');
 pngs.push(png);if(size!==48)await writeFile(new URL(`favicon-${size}.png`,assets),png);
}
await writeFile(new URL('apple-touch-icon.png',assets),await sharp(svg).resize(180,180).png().toBuffer());
const directory=Buffer.alloc(6+16*sizes.length);directory.writeUInt16LE(1,2);directory.writeUInt16LE(sizes.length,4);
let offset=directory.length;
sizes.forEach((size,i)=>{const entry=6+16*i;directory[entry]=directory[entry+1]=size;directory.writeUInt16LE(1,entry+4);directory.writeUInt16LE(32,entry+6);directory.writeUInt32LE(pngs[i].length,entry+8);directory.writeUInt32LE(offset,entry+12);offset+=pngs[i].length;});
await writeFile(new URL('../dist/favicon.ico',import.meta.url),Buffer.concat([directory,...pngs]));
console.log('Built favicon 16/32/48, PNG fallbacks and 180px touch icon');
