// Small geometry helpers. Coordinates are in the atlas' normalized world space.
export const add=(a,b)=>a.map((v,i)=>v+b[i]);
export const sub=(a,b)=>a.map((v,i)=>v-b[i]);
export const mul=(a,k)=>a.map(v=>v*k);
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
export const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const EPS=1e-10;
export function spline(points,t){
 if(t<=0)return [...points[0]];
 if(t>=1)return [...points[points.length-1]];
 const q=t*(points.length-1),i=Math.floor(q),f=q-i,a=points[Math.max(0,i-1)],b=points[i],c=points[i+1],d=points[Math.min(points.length-1,i+2)];
 return b.map((_,j)=>.5*(2*b[j]+(-a[j]+c[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(-a[j]+3*b[j]-3*c[j]+d[j])*f*f*f));
}
// Projecting the previous cross-section axis onto the next tangent plane avoids
// the abrupt twist caused by repeatedly switching an arbitrary world-up vector.
function tubeFrames(points,steps){
 const frames=[];let previous;
 for(let i=0;i<=steps;i++){
  const t=i/steps,p=spline(points,t),tangent=norm(sub(spline(points,Math.min(1,t+.001)),spline(points,Math.max(0,t-.001))));
  let x=previous?sub(previous,mul(tangent,dot(previous,tangent))):[0,0,0];
  if(Math.hypot(...x)<EPS)x=cross(tangent,Math.abs(tangent[1])>.94?[1,0,0]:[0,1,0]);
  x=norm(x);frames.push({p,x,y:norm(cross(tangent,x)),tangent});previous=x;
 }
 return frames;
}
export class MeshBuilder{
 constructor(){this.vertices=[];this.indices=[];this.morph=[];this.parts=[];}
 vertex(p,n,color,chamber=-1,path=-1,travel=0,open=p,openNormal=n){const index=this.vertices.length/12;this.vertices.push(...p,...n,...color,chamber,path,travel);this.morph.push(...open,...openNormal);return index;}
 triangle(a,b,c){
  const p=i=>this.vertices.slice(i*12,i*12+3),o=i=>this.morph.slice(i*6,i*6+3),area=cross(sub(p(b),p(a)),sub(p(c),p(a))),openArea=cross(sub(o(b),o(a)),sub(o(c),o(a))); 
  // Parametric commissures converge to one point. Do not retain collapsed
  // triangles along those edges; undefined normals otherwise cause speckles.
  if(Math.max(Math.hypot(...area),Math.hypot(...openArea))>EPS)this.indices.push(a,b,c);
 }
 surface(fn,{rows=14,cols=36,color=[.5,.35,.3],chamber=-1,path=-1,thickness=0}={}){
  const start=this.indices.length,vertexStart=this.vertices.length/12,bases={},surfaces=[];
  const sampleNormal=(u,v,op)=>{
   // Evaluate just inside convergent edges, where the tangent plane exists.
   const a=Math.max(.0001,Math.min(.9999,u)),b=u<=.0001||u>=.9999?.5:Math.max(.0001,Math.min(.9999,v)),delta=.00005;
   const du=sub(fn(a+delta,b,op),fn(a-delta,b,op)),dv=sub(fn(a,b+delta,op),fn(a,b-delta,op));
   return norm(cross(du,dv));
  };
  for(const side of thickness?[-1,1]:[1]){
   const base=this.vertices.length/12,partStart=this.indices.length;bases[side]=base;
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const u=j/cols,v=i/rows,p=fn(u,v,0),o=fn(u,v,1),n=mul(sampleNormal(u,v,0),side),on=mul(sampleNormal(u,v,1),side);
    this.vertex(add(p,mul(n,thickness/2)),n,color,chamber,path,v,add(o,mul(on,thickness/2)),on);
   }
   for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
    const a=base+i*(cols+1)+j,b=a+cols+1;
    // The analytic normal is du × dv. Keep triangle winding consistent with it.
    if(side===1){this.triangle(a,a+1,b);this.triangle(a+1,b+1,b);}
    else{this.triangle(a,b,a+1);this.triangle(a+1,b,b+1);}
   }
   surfaces.push({side,start:partStart,count:this.indices.length-partStart});
  }
  const wallStart=this.indices.length;
  if(thickness){
   // Close the actual submillimetre membrane at insertion and free margin.
   // Separate rim vertices retain sharp edge normals.
   const boundary=[];
   for(let j=0;j<=cols;j++)boundary.push(j);
   for(let i=1;i<=rows;i++)boundary.push(i*(cols+1)+cols);
   for(let j=cols-1;j>=0;j--)boundary.push(rows*(cols+1)+j);
   for(let i=rows-1;i>0;i--)boundary.push(i*(cols+1));
   for(let k=0;k<boundary.length;k++){
    const a=boundary[k],b=boundary[(k+1)%boundary.length],topA=bases[1]+a,topB=bases[1]+b,bottomA=bases[-1]+a,bottomB=bases[-1]+b;
    const p=i=>this.vertices.slice(i*12,i*12+3),o=i=>this.morph.slice(i*6,i*6+3),normal=norm(cross(sub(p(bottomA),p(topA)),sub(p(topB),p(topA)))),openNormal=norm(cross(sub(o(bottomA),o(topA)),sub(o(topB),o(topA))));
    if(Math.hypot(...normal)<EPS&&Math.hypot(...openNormal)<EPS)continue;
    const ids=[topA,topB,bottomA,bottomB].map(i=>this.vertex(p(i),normal,color,chamber,path,this.vertices[i*12+11],o(i),openNormal));
    this.triangle(ids[0],ids[2],ids[1]);this.triangle(ids[1],ids[2],ids[3]);
   }
  }
  const part={start,count:this.indices.length-start,vertexStart,vertexCount:this.vertices.length/12-vertexStart,surfaces,walls:{start:wallStart,count:this.indices.length-wallStart},thickness};this.parts.push({type:'surface',...part});return part;
 }
 tube(points,{radius=.004,endRadius=radius*.65,color=[.2,.7,.8],chamber=-1,path=-1,from=0,to=1,steps=Math.max(12,points.length*8),sides=6,openPoints=points,caps=false,pointedEnd=false}={}){
  if(pointedEnd && (!caps || endRadius!==0))throw new Error('A pointed end requires caps and zero end radius');
  const base=this.vertices.length/12,start=this.indices.length,closed=tubeFrames(points,steps),opened=tubeFrames(openPoints,steps);
  for(let i=0;i<=steps;i++){
   const t=i/steps;
   for(let j=0;j<=sides;j++){
    const angle=j/sides*Math.PI*2,around=f=>add(mul(f.x,Math.cos(angle)),mul(f.y,Math.sin(angle))),n=around(closed[i]),on=around(opened[i]),r=radius+(endRadius-radius)*t;
    this.vertex(add(closed[i].p,mul(n,r)),n,color,chamber,path,from+(to-from)*t,add(opened[i].p,mul(on,r)),on);
   }
  }
  const lastCenter=base+(steps+1)*(sides+1)+1;
  for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){
   const a=base+i*(sides+1)+j,b=a+sides+1;
   if(pointedEnd && i===steps-1)this.triangle(a,a+1,lastCenter);
   else {this.triangle(a,a+1,b);this.triangle(a+1,b+1,b);}
  }
  if(caps)for(const [i,direction]of [[0,-1],[steps,1]]){
   const center=this.vertex(closed[i].p,mul(closed[i].tangent,direction),color,chamber,path,i?to:from,opened[i].p,mul(opened[i].tangent,direction)),ring=base+i*(sides+1);
   if(!(pointedEnd && direction>0))for(let j=0;j<sides;j++)if(direction<0)this.triangle(center,ring+j+1,ring+j);else this.triangle(center,ring+j,ring+j+1);
  }
  const part={start,count:this.indices.length-start,vertexStart:base,vertexCount:this.vertices.length/12-base,radius,endRadius,origin:[...points[0]],openOrigin:[...openPoints[0]],end:[...points.at(-1)],openEnd:[...openPoints.at(-1)]};this.parts.push({type:'tube',...part});return part;
 }
 finish(){return {vertices:new Float32Array(this.vertices),indices:new Uint32Array(this.indices),morph:new Float32Array(this.morph),parts:this.parts};}
}

