// Pick actual visible chamber triangles, rather than nearby projected centroids.
// Source buffers remain immutable. Called only on a click, never each frame.
export function pickHeartChamber(renderer,x,y){
 const mesh=renderer.anatomy.meshes.body,v=mesh.vertices,idx=mesh.indices,m=renderer.matrix,plane=renderer.cut?renderer.sectionPlane():null;
 const positions=new Map();
 const vertex=id=>{
  if(positions.has(id))return positions.get(id);
  const i=id*12,point=[v[i],v[i+1],v[i+2]],world=renderer.lastState?renderer.deformModelPosition(point,renderer.lastState,renderer.lastTime??0):point;
  const [a,b,c]=world,w=m[3]*a+m[7]*b+m[11]*c+m[15],p={x:((m[0]*a+m[4]*b+m[8]*c+m[12])/w*.5+.5)*renderer.canvas.clientWidth,y:(.5-(m[1]*a+m[5]*b+m[9]*c+m[13])/w*.5)*renderer.canvas.clientHeight,z:(m[2]*a+m[6]*b+m[10]*c+m[14])/w,w,world,chamber:v[i+9]};positions.set(id,p);return p;
 };
 let best=Infinity,chamber=null;
 for(let i=0;i<idx.length;i+=3){
  const a=vertex(idx[i]),b=vertex(idx[i+1]),c=vertex(idx[i+2]);if(a.w<=0||b.w<=0||c.w<=0||a.chamber<0||a.chamber>3)continue;
  if(x<Math.min(a.x,b.x,c.x)||x>Math.max(a.x,b.x,c.x)||y<Math.min(a.y,b.y,c.y)||y>Math.max(a.y,b.y,c.y))continue;
  const d=(b.y-c.y)*(a.x-c.x)+(c.x-b.x)*(a.y-c.y);if(Math.abs(d)<1e-9)continue;
  const u=((b.y-c.y)*(x-c.x)+(c.x-b.x)*(y-c.y))/d,w=((c.y-a.y)*(x-c.x)+(a.x-c.x)*(y-c.y))/d,t=1-u-w;
  if(u<0||w<0||t<0)continue;
  // Perspective-correct interpolation is required when the clipping plane cuts
  // a triangle. Screen barycentric weights alone can select discarded tissue.
  const weights=[u/a.w,w/b.w,t/c.w],sum=weights.reduce((a,b)=>a+b,0),point=[0,1,2].map(k=>(a.world[k]*weights[0]+b.world[k]*weights[1]+c.world[k]*weights[2])/sum);
  if(plane&&point[0]*plane[0]+point[1]*plane[1]+point[2]*plane[2]-plane[3]>0)continue;
  const z=u*a.z+w*b.z+t*c.z;if(z<best){best=z;chamber=Math.round(a.chamber);}
 }
 return chamber;
}
