// Shared spatial deformation keeps adjoining source parts and their cut contours together.
export const DEFORMATION_GLSL=`
void deformContinuous(inout vec3 p,inout vec3 n){
 vec3 source=p,result=vec3(0.),resultNormal=vec3(0.);float total=0.;
 float weights[4];float maximum=-1.e20;
 for(int c=0;c<4;c++){vec3 q=source-uCenters[c];weights[c]=-4.5*dot(q,q);maximum=max(maximum,weights[c]);}
 for(int c=0;c<4;c++){
  float w=exp(weights[c]-maximum),k=uContraction[c];vec3 q=source-uCenters[c];
  float angle=k*(c>1?.20:.04)*clamp(-q.y+.35,0.,1.5),co=cos(angle),si=sin(angle);
  vec3 scale=vec3(1.-k*.13,1.-k*.09,1.-k*.13);
  vec3 rotated=vec3(co*q.x+si*q.z,q.y,-si*q.x+co*q.z);
  vec3 rotatedNormal=vec3(co*n.x+si*n.z,n.y,-si*n.x+co*n.z);
  float jitter=c<2?uJitter.x:uJitter.y;
  float ripple=sin(uTime*51.+source.x*19.+source.y*17.)*sin(uTime*37.-source.z*23.)*jitter*(c<2?.012:.026);
  vec3 direction=normalize(vec3(sin(source.y*3.+.7),cos(source.z*4.+.2),sin(source.x*3.+1.3)));
  result+=w*(uCenters[c]+rotated*scale+direction*ripple);resultNormal+=w*rotatedNormal/scale;total+=w;
 }
 p=result/total;n=normalize(resultNormal);
}`;

export function deformPosition(point,centers,state,time,out=[0,0,0]){
 const px=point[0],py=point[1],pz=point[2],scores=centers.map(c=>-4.5*((px-c[0])**2+(py-c[1])**2+(pz-c[2])**2)),maximum=Math.max(...scores);
 let x=0,y=0,z=0,total=0;
 let dx=Math.sin(py*3+.7),dy=Math.cos(pz*4+.2),dz=Math.sin(px*3+1.3);const length=Math.hypot(dx,dy,dz)||1;dx/=length;dy/=length;dz/=length;
 const wave=Math.sin(time*51+px*19+py*17)*Math.sin(time*37-pz*23);
 for(let c=0;c<4;c++){
  const center=centers[c],k=state.contraction[c],qx=px-center[0],qy=py-center[1],qz=pz-center[2],angle=k*(c>1?.20:.04)*Math.max(0,Math.min(1.5,-qy+.35)),co=Math.cos(angle),si=Math.sin(angle),sx=1-k*.13,sy=1-k*.09,w=Math.exp(scores[c]-maximum),ripple=wave*state.jitter[c<2?0:1]*(c<2?.012:.026);
  x+=w*(center[0]+(co*qx+si*qz)*sx+dx*ripple);y+=w*(center[1]+qy*sy+dy*ripple);z+=w*(center[2]+(-si*qx+co*qz)*sx+dz*ripple);total+=w;
 }
 out[0]=x/total;out[1]=y/total;out[2]=z/total;return out;
}
const bodyFields=new WeakMap();
function bodyField(vertices,centers){
 let field=bodyFields.get(vertices);if(field?.centers===centers)return field;
 const count=vertices.length/12,weights=new Float32Array(count*4),angles=new Float32Array(count*4),phases=new Float32Array(count*2),scores=new Float64Array(4);
 for(let i=0;i<count;i++){const j=i*12,px=vertices[j],py=vertices[j+1],pz=vertices[j+2];let maximum=-Infinity;
  for(let c=0;c<4;c++){const qx=px-centers[c][0],qy=py-centers[c][1],qz=pz-centers[c][2];scores[c]=-4.5*(qx*qx+qy*qy+qz*qz);maximum=Math.max(maximum,scores[c]);angles[i*4+c]=(c>1?.20:.04)*Math.max(0,Math.min(1.5,-qy+.35));}
  let total=0;for(let c=0;c<4;c++){scores[c]=Math.exp(scores[c]-maximum);total+=scores[c];}for(let c=0;c<4;c++)weights[i*4+c]=scores[c]/total;
  phases[i*2]=px*19+py*17;phases[i*2+1]=-pz*23;
 }
 field={centers,weights,angles,phases,directions:null};bodyFields.set(vertices,field);return field;
}
export function deformBodyPositions(vertices,centers,state,time,out=new Float32Array(vertices.length/4),regional=null){
 if(regional&&(!regional.weights||regional.weights.length!==vertices.length/12||!regional.passiveDelta||regional.passiveDelta.length!==3||!Array.from(regional.passiveDelta).every(Number.isFinite)))throw new TypeError('Invalid regional motion field');
 const active=[];for(let c=0;c<4;c++){const k=state.contraction[c];if(k)active.push({c,k,sx:1-k*.13,sy:1-k*.09});}
 const jitter=state.jitter[0]||state.jitter[1];
 if(!active.length&&!jitter&&(!regional||regional.passiveDelta.every(x=>x===0))){for(let i=0,j=0;i<vertices.length;i+=12,j+=3){out[j]=vertices[i];out[j+1]=vertices[i+1];out[j+2]=vertices[i+2];}return out;}
 const field=bodyField(vertices,centers),{weights,angles,phases}=field;
 if(jitter&&!field.directions){field.directions=new Float32Array(vertices.length/4);for(let i=0,j=0;i<vertices.length;i+=12,j+=3){let x=Math.sin(vertices[i+1]*3+.7),y=Math.cos(vertices[i+2]*4+.2),z=Math.sin(vertices[i]*3+1.3);const l=Math.hypot(x,y,z)||1;field.directions[j]=x/l;field.directions[j+1]=y/l;field.directions[j+2]=z/l;}}
 for(let i=0,j=0,id=0;i<vertices.length;i+=12,j+=3,id++){
  const px=vertices[i],py=vertices[i+1],pz=vertices[i+2];let x=px,y=py,z=pz;
  if(vertices[i+9]>=0){
   for(const {c,k,sx,sy}of active){const center=centers[c],qx=px-center[0],qy=py-center[1],qz=pz-center[2],angle=k*angles[id*4+c],co=Math.cos(angle),si=Math.sin(angle),w=weights[id*4+c];x+=w*(center[0]+(co*qx+si*qz)*sx-px);y+=w*(center[1]+qy*sy-py);z+=w*(center[2]+(-si*qx+co*qz)*sx-pz);}
   if(jitter){const amplitude=(weights[id*4]+weights[id*4+1])*state.jitter[0]*.012+(weights[id*4+2]+weights[id*4+3])*state.jitter[1]*.026,ripple=Math.sin(time*51+phases[id*2])*Math.sin(time*37+phases[id*2+1])*amplitude;x+=field.directions[j]*ripple;y+=field.directions[j+1]*ripple;z+=field.directions[j+2]*ripple;}
  }
  if(regional){const weight=regional.weights[id],delta=regional.passiveDelta;x+=(px+delta[0]-x)*weight;y+=(py+delta[1]-y)*weight;z+=(pz+delta[2]-z)*weight;}
  out[j]=x;out[j+1]=y;out[j+2]=z;
 }
 return out;
}

