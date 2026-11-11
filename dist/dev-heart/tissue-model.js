import {deformLvHypertrophy,deformRvHypertrophy} from './pathology.js';
import {TISSUE_SCENARIOS,tissueScenarioSample} from './tissue-scenarios.js';

export function tissueOverlayAt(point,field,scenario){
 if(!TISSUE_SCENARIOS[scenario]?.color)return null;
 const wall=field.sample(point);
 // A sampled polar grid approximates source boundaries. Clamp only a narrow
 // boundary band; never extend the overlay arbitrarily outside myocardium.
 if(!wall.valid||wall.wallDepth<-.1||wall.wallDepth>1.1)return null;
 const sample={...wall,wallDepth:Math.max(0,Math.min(1,wall.wallDepth))},weight=tissueScenarioSample(sample,scenario,{severity:field.tissueSeverity??.7,angle:field.sectorAngle??0,width:Math.PI/2,depth:scenario==='ischemia'?.45:scenario==='injury'?.65:1}).weight*(wall.support??0);
 return weight>0?{color:TISSUE_SCENARIOS[scenario].color,weight}:null;
}
function updateNormals(vertices,indices){
 const normals=new Float64Array(vertices.length/4);
 for(let k=0;k<indices.length;k+=3){const a=indices[k]*12,b=indices[k+1]*12,c=indices[k+2]*12,ux=vertices[b]-vertices[a],uy=vertices[b+1]-vertices[a+1],uz=vertices[b+2]-vertices[a+2],vx=vertices[c]-vertices[a],vy=vertices[c+1]-vertices[a+1],vz=vertices[c+2]-vertices[a+2],n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];for(let j=0;j<3;j++)for(let axis=0;axis<3;axis++)normals[indices[k+j]*3+axis]+=n[axis];}
 for(let i=0;i<normals.length;i+=3){const length=Math.hypot(normals[i],normals[i+1],normals[i+2]);if(length>1e-12)for(let k=0;k<3;k++)vertices[i*4+3+k]=normals[i+k]/length;}
}
/** Derived educational anatomy. Original source arrays and indices remain intact. */
export function createTissueModel(anatomy,field,scenario){
 if(scenario==='normal')return anatomy;
 if(scenario!=='lvh'&&scenario!=='rvh'&&!Object.hasOwn(TISSUE_SCENARIOS,scenario))throw new RangeError('Unknown tissue model');
 const meshes={},point=[0,0,0],out=[0,0,0];let displacedVertices=0,coloredVertices=0,maxDisplacement=0;
 for(const [name,mesh]of Object.entries(anatomy.meshes)){
  const vertices=mesh.vertices.slice();
  for(let i=0;i<vertices.length;i+=12){point[0]=vertices[i];point[1]=vertices[i+1];point[2]=vertices[i+2];
   if(scenario==='lvh'||scenario==='rvh'){
    (scenario==='rvh'?deformRvHypertrophy:deformLvHypertrophy)(point,field,field.hypertrophySeverity??1,out);const distance=Math.hypot(out[0]-point[0],out[1]-point[1],out[2]-point[2]);if(distance>1e-7){displacedVertices++;maxDisplacement=Math.max(maxDisplacement,distance);}vertices.set(out,i);
   }else if(name==='body'&&vertices[i+9]===3){const overlay=tissueOverlayAt(point,field,scenario);if(overlay){coloredVertices++;for(let k=0;k<3;k++)vertices[i+6+k]+=(overlay.color[k]-vertices[i+6+k])*overlay.weight;}}
  }
  if(scenario==='lvh'||scenario==='rvh')updateNormals(vertices,mesh.indices);
  meshes[name]={...mesh,vertices};
 }
 const hypertrophy=['lvh','rvh'].includes(anatomy.tissueModel?.scenario)?{...anatomy.tissueModel}:undefined;
 return {...anatomy,meshes,tissueModel:{scenario,displacedVertices,coloredVertices,maxDisplacement,educational:true,...(hypertrophy?{hypertrophy}:{})}};
}

