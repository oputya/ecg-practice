import {MeshBuilder,add,sub,mul,norm,cross,dot} from './mesh.js';
import {VALVES} from './valves.js';
import {PATHS} from './state.js';

// Optional user-chosen AV bypass. This is an illustrative annular bridge, not
// localization of a patient's pathway from the surface ECG. Existing paths are
// copied byte-for-byte and the bridge is appended only when explicitly chosen.
export function appendAccessoryPath(base,anatomy,side){
 if(side==='none'||side===undefined)return base;
 if(!['left','right'].includes(side))throw new RangeError('Unknown accessory pathway side');
 const left=side==='left',valve=VALVES[left?1:0],atrial=left?1:0,ventricular=left?3:2;
 const normal=norm(valve.normal),x=norm(cross([0,0,1],normal)),y=cross(normal,x);
 const contour=valve.contour?.map(p=>add(valve.center,add(mul(x,p[0]),add(mul(y,p[1]),mul(normal,p[2])))));
 if(!contour?.length)throw Error('Accessory pathway needs a source-fitted AV contour');
 const site=contour.reduce((best,p)=>left?p[0]>best[0]?p:best:p[0]<best[0]?p:best);
 const body=anatomy.meshes.body,vertices=body.vertices;
 const nearest=chamber=>{
  const target=add(site,mul(norm(sub(anatomy.centers[chamber],site)),.08));let point=null,best=Infinity;
  for(const s of anatomy.metadata.structures.filter(s=>s.layer==='body'&&s.chamber===chamber))for(let id=s.vertexStart;id<s.vertexStart+s.vertices;id++){
   const offset=id*12,p=Array.from(vertices.subarray(offset,offset+3)),distance=Math.hypot(...sub(p,site));if(distance<.025||distance>.25)continue;
   const score=dot(sub(p,target),sub(p,target));if(score<best){best=score;point=p;}
  }
  if(!point||Math.sqrt(best)>.16)throw Error('No supported AV attachment for the selected accessory pathway');
  return point;
 };
 const from=nearest(atrial),to=nearest(ventricular);
 if(Math.hypot(...sub(from,to))<.025)throw Error('Accessory pathway attachments are not separated');
 const builder=new MeshBuilder(),part=builder.tube([from,site,to],{radius:.004,endRadius:.003,color:[.92,.40,.68],chamber:ventricular,path:PATHS.indexOf('accessory'),from:0,to:1,steps:24,sides:6}),extra=builder.finish();
 const combinedVertices=new Float32Array(base.vertices.length+extra.vertices.length),indices=new Uint32Array(base.indices.length+extra.indices.length);combinedVertices.set(base.vertices);combinedVertices.set(extra.vertices,base.vertices.length);indices.set(base.indices);for(let i=0;i<extra.indices.length;i++)indices[base.indices.length+i]=extra.indices[i]+base.vertices.length/12;
 return {...base,vertices:combinedVertices,indices,accessoryLandmark:site.slice(),accessory:{side,atrial,ventricular,sourceEndpoints:{atrial:from,ventricular:to},landmark:site.slice(),kind:'user-selected educational AV bypass',part:{...part,start:base.indices.length+part.start,vertexStart:base.vertices.length/12+part.vertexStart}}};
}
