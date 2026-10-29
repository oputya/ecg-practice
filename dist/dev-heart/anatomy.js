// Native GPU buffers extracted from Z-Anatomy, with source mappings in anatomy.json.
export async function loadAnatomy(){
 const [metadataResponse,geometryResponse]=await Promise.all([fetch('/dev-heart/anatomy.json'),fetch('/dev-heart/anatomy.bin.gz')]);
 if(!metadataResponse.ok||!geometryResponse.ok)throw Error('Не удалось загрузить анатомическую модель. Войдите в лабораторию заново.');
 const metadata=await metadataResponse.json(),transfer=await geometryResponse.arrayBuffer(),header=new Uint8Array(transfer,0,Math.min(2,transfer.byteLength));
 const buffer=header[0]===31&&header[1]===139?await new Response(new Blob([transfer]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():transfer;
 if(buffer.byteLength!==metadata.bytes)throw Error('Анатомическая модель загружена не полностью.');
 const digest=await crypto.subtle.digest('SHA-256',buffer),hash=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('');
 if(hash!==metadata.sha256)throw Error('Нарушена целостность анатомической модели.');
 const meshes={};for(const [name,layer]of Object.entries(metadata.layers))meshes[name]={vertices:new Float32Array(buffer,layer.vertexOffset,layer.vertexFloats),indices:new Uint32Array(buffer,layer.indexOffset,layer.indexCount)};
 return {meshes,centers:metadata.centers,metadata};
}

