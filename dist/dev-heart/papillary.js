// Source-template transfer for the atlas' missing anterior LV papillary group.
// This is an illustrative contralateral reconstruction, NOT a measured muscle.
import {add,sub,mul,dot,cross,norm} from './mesh.js';
import {analyzeEndocardium} from './endocardium.js';
const NAME='Inferior papillary muscle of left ventricle';
const position=(v,i)=>Array.from(v.subarray(i*12,i*12+3));
const distanceSquared=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
const distance=(a,b)=>Math.sqrt(distanceSquared(a,b));
const mean=points=>points.reduce((a,p)=>add(a,mul(p,1/points.length)),[0,0,0]);
const bounds=points=>({min:[0,1,2].map(k=>Math.min(...points.map(p=>p[k]))),max:[0,1,2].map(k=>Math.max(...points.map(p=>p[k])))});
function nearest(points,p){let best=null,d=Infinity;for(const q of points){const dd=distanceSquared(q.p,p);if(dd<d){d=dd;best=q;}}return {...best,distance:Math.sqrt(d)};}
function frame(axis,reference){const z=norm(axis),x=norm(sub(reference,mul(z,dot(reference,z))));return {x,y:cross(z,x),z};}
// Closest point on a source triangle (Ericson's Voronoi-region construction).
function closest(p,a,b,c){
 const ab=sub(b,a),ac=sub(c,a),ap=sub(p,a),d1=dot(ab,ap),d2=dot(ac,ap);if(d1<=0&&d2<=0)return a;
 const bp=sub(p,b),d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return b;
 const vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return add(a,mul(ab,d1/(d1-d3)));
 const cp=sub(p,c),d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return c;
 const vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return add(a,mul(ac,d2/(d2-d6)));
 const va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0)return add(b,mul(sub(c,b),(d4-d3)/((d4-d3)+(d5-d6))));
 const inv=1/(va+vb+vc);return add(a,add(mul(ab,vb*inv),mul(ac,vc*inv)));
}
export function papillaryWallSupport(anatomy){
 const body=anatomy?.meshes?.body,lv=anatomy?.metadata?.structures?.find(s=>s.name==='Left ventricle'&&s.layer==='body');
 if(!body?.indices||!body?.vertices||!lv)return null;
 const analysis=analyzeEndocardium(anatomy),vertices=[],faces=[],tissueFaces=[];
 for(let i=lv.vertexStart;i<lv.vertexStart+lv.vertices;i++)if(analysis.masks.vertexMask[i])vertices.push({i,p:position(body.vertices,i),n:position(body.vertices.subarray(3),i)});
 for(let i=lv.indexStart;i<lv.indexStart+lv.triangles*3;i+=3){
  const ids=Array.from(body.indices.subarray(i,i+3)),p=ids.map(i=>position(body.vertices,i)),face={offset:i,ids,p,n:norm(cross(sub(p[1],p[0]),sub(p[2],p[0]))),lo:[0,1,2].map(k=>Math.min(p[0][k],p[1][k],p[2][k])),hi:[0,1,2].map(k=>Math.max(p[0][k],p[1][k],p[2][k]))};
  tissueFaces.push(face);if(analysis.masks.triangleMask[i/3])faces.push(face);
 }
 return {vertices,faces,tissueFaces};
}
export function nearestPapillaryWall(wall,p){
 let best=null,d=Infinity;for(const face of wall.faces){
  // A triangle cannot beat the current nearest distance if its enclosing box
  // is farther away. Keep the exact point/triangle calculation for candidates.
  let lower=0;for(let k=0;k<3;k++){const delta=p[k]<face.lo[k]?face.lo[k]-p[k]:p[k]>face.hi[k]?p[k]-face.hi[k]:0;lower+=delta*delta;}
  if(lower>=d)continue;
  const q=closest(p,...face.p),dd=distanceSquared(p,q);if(dd<d){d=dd;best={face:face.offset,ids:face.ids,point:q,normal:face.n,distance:Math.sqrt(dd),signed:dot(sub(p,q),face.n)};}
 }return best;
}
/** Append an affine copy, preserving all 782 vertices/1560 faces and its irregular
 * head/root morphology. No radial resampling, synthetic noise or web geometry.
 * Absent indices in reduced test fixtures are a capability limit: omit the
 * supplement rather than fabricate topology or throw. Original anchors survive.
 */
export function appendReconstructedPapillary(mesh,anatomy,tip,valveCenter){
 const source=anatomy?.metadata?.structures?.find(s=>s.name===NAME&&s.layer==='interior'&&s.chamber===3),interior=anatomy?.meshes?.interior;
 if(!source||!interior?.indices||!interior?.vertices)return null;
 const wall=papillaryWallSupport(anatomy);if(!wall?.vertices.length||!wall.faces.length)return null;
 const points=Array.from({length:source.vertices},(_,i)=>position(interior.vertices,source.vertexStart+i)),sourceTip=points.reduce((best,p,i)=>distance(p,valveCenter)<distance(points[best],valveCenter)?i:best,0);
 const sourceRoot=points.map((p,i)=>({...nearest(wall.vertices,p),i})).filter(p=>p.distance<.035);
 if(sourceRoot.length<12)return null;
 const rootCenter=mean(sourceRoot.map(r=>points[r.i])),sourceAxis=sub(points[sourceTip],rootCenter),sourceLength=Math.hypot(...sourceAxis),rootNormal=norm(mean(sourceRoot.map(r=>r.n))),from=frame(sourceAxis,rootNormal);
 const target=nearest(wall.vertices,[.49,-1.02,.29]),targetNormal=norm(target.n);
 // Keep source transverse proportions. Bury the original irregular root patch
 // in the myocardial side of actual supported faces; move neither tip nor cords.
 // A bounded affine search changes only uniform transverse calibre and insertion
 // depth. Every candidate has positive determinant and exact tip registration.
 let fit=null;
 for(const depth of [.015,.025,.04,.06,.08]){
  const base=sub(target.p,mul(targetNormal,depth)),to=frame(sub(tip,base),targetNormal),axial=distance(tip,base)/sourceLength,transverse=axial;
  const transformVector=v=>add(mul(to.z,dot(v,from.z)*axial),add(mul(to.x,dot(v,from.x)*transverse),mul(to.y,dot(v,from.y)*transverse)));
  const transformed=points.map(p=>add(tip,transformVector(sub(p,points[sourceTip]))));
  const attachment=sourceRoot.map(r=>({sourceVertex:r.i,...nearestPapillaryWall(wall,transformed[r.i])}));
  // Positive signed distance means lumen side; do not accept a floating root.
  const maxSigned=Math.max(...attachment.map(r=>r.signed));
  // Keep the retained source root close to the actual LV wall. This rejects
  // a numerically valid endocardial insertion that has been pushed through
  // the epicardium by an over-deep affine fit.
  const maxWallDistance=Math.max(...attachment.map(r=>r.distance));
  if(maxSigned>-.006||maxWallDistance>.08)continue;
  const tissueSupport=[base,...sourceRoot.map(r=>transformed[r.i])].map(p=>nearestPapillaryWall({faces:wall.tissueFaces},p));
  // The closest FULL LV surface must also place the root on its tissue side.
  // Endocardial distance alone cannot distinguish myocardium from exterior.
  if(tissueSupport.some(r=>r.signed>=-.001))continue;
  fit={base,to,axial,transverse,transformVector,transformed,attachment,depth,maxSigned,maxWallDistance,tissueSupport};break;
 }
 if(!fit)return null;
 const {base,transformed,transformVector,attachment}=fit,start=mesh.indices.length,vertexStart=mesh.vertices.length/12;
 // Uniform scale + proper rotation: inverse-transpose normals equal rotation.
 for(let i=0;i<points.length;i++)mesh.vertex(transformed[i],norm(transformVector(position(interior.vertices.subarray(3),source.vertexStart+i))),[.34,.055,.067],3,-1,0);
 for(let i=source.indexStart;i<source.indexStart+source.triangles*3;i++)mesh.indices.push(vertexStart+interior.indices[i]-source.vertexStart);
 const part={start,count:mesh.indices.length-start,vertexStart,vertexCount:points.length,origin:[...base],openOrigin:[...base],end:[...tip],openEnd:[...tip]};mesh.parts.push({type:'source-papillary-transfer',...part});
 return {base,tip:[...tip],chamber:3,source:'Supplemental anterior LV papillary group: illustrative affine transfer of retained inferior LV source muscle; not measured second-muscle anatomy',part,
  template:{name:NAME,layer:'interior',vertexStart:source.vertexStart,vertices:source.vertices,indexStart:source.indexStart,triangles:source.triangles,tipVertex:source.vertexStart+sourceTip,tip:points[sourceTip],rootCenter,rootVertices:sourceRoot.map(r=>source.vertexStart+r.i),axis:from.z,transverse:[from.x,from.y]},
  registration:{targetWallVertex:target.i,targetWallPoint:target.p,inwardNormal:targetNormal,baseDepth:fit.depth,axis:fit.to.z,transverse:[fit.to.x,fit.to.y],axialScale:fit.axial,transverseScale:fit.transverse,determinant:fit.axial*fit.transverse**2,rootAttachment:attachment,maxRootLumenDistance:fit.maxSigned,maxRootWallDistance:fit.maxWallDistance,sourceBounds:bounds(points),derivedBounds:bounds(transformed)},
  tissueSupport:fit.tissueSupport,
  limitations:['Contralateral template transfer preserves source shape, not measured anterior papillary anatomy.','Original root patch is embedded by intersection with source myocardium; meshes are not surgically unioned.','Conservative source normal/face evidence is not histological validation.']};
}


