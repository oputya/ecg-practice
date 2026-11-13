import {ANNULI} from './valve-landmarks.js';
const wallSnapshots=new WeakMap();
// Source-fitted chamber wall fields. Coordinates and distances use anatomy source units (normalized atlas units).
// Educational deformation only; severity/amount is illustrative, not patient measurement or ECG inference.
const finite3 = p => p && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>Math.hypot(...a), unit=a=>{const n=norm(a);return n>1e-10?a.map(v=>v/n):null;};
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const invalid=()=>({valid:false,innerRadius:NaN,outerRadius:NaN,wallThickness:NaN,wallDepth:NaN,axial:NaN,angle:NaN});

/** Build once from loadAnatomy() output. Samples are interpolated only inside four-valid-corner cells. */
export function createLvWallField(anatomy, options={}) {
  return createVentricularWallField(anatomy,options,3,'Left ventricle','LV','mitral');
}
export function createRvWallField(anatomy, options={}) {
  return createVentricularWallField(anatomy,options,2,'Right ventricle','RV','tricuspid');
}
// Atria have no ventricular apex. Orient their sampling frame from the actual
// AV base towards the area-weighted source surface centroid instead. These
// fields do not close source openings or define clinical atrial dimensions.
export function createRaWallField(anatomy, options={}) {
  return createVentricularWallField(anatomy,options,0,'Right atrium','RA','tricuspid');
}
export function createLaWallField(anatomy, options={}) {
  return createVentricularWallField(anatomy,options,1,'Left atrium','LA','mitral');
}
// Polar coordinates index actual oriented source crossings, not an ellipsoid.
// Missing/ambiguous crescent sectors retain exactly the LV support rules.
function createVentricularWallField(anatomy, options, chamber, name, label, valve) {
  const body=anatomy?.meshes?.body, meta=anatomy?.metadata;
  if(!body || !meta || !Array.isArray(meta.structures)) throw new TypeError('Expected loaded anatomy with metadata and body mesh');
  const s=meta.structures.find(x=>x.name===name || x.name===`${name}/chamber${chamber}`);
  if(!s) throw new Error(`${label} source structure not found`);
  const stride=meta.stride||12, v=body.vertices, idx=body.indices;
  if(!v || !idx || stride<3 || !Number.isInteger(s.vertexStart)||!Number.isInteger(s.indexStart)) throw new TypeError('Invalid source buffers');
  const center=anatomy.centers?.[chamber];
  if(!finite3(center)) throw new Error(`Missing ${label} source center`);
  // Use the corresponding source AV landmark supplied in metadata if present;
  // Fall back to the source chamber center only if the landmark is not finite.
  const annularCenter=meta.landmarks?.[valve]?.center || meta.valveLandmarks?.[valve]?.center || ANNULI[valve].center;
  const points=[]; for(let k=0;k<s.vertices;k++){const o=(s.vertexStart+k)*stride,p=[v[o],v[o+1],v[o+2]];if(finite3(p))points.push(p);}
  if(points.length<4) throw new Error(`Insufficient ${label} source vertices`);
  let base=finite3(annularCenter)?annularCenter.slice():center.slice();
  // The ventricular axis retains its existing most-distant-source-point rule.
  // An atrial appendage/venous sleeve can dominate that distance, so use a
  // triangle-area centroid for atria, not a guessed atrial "apex" or vertex mean.
  let apex=points[0], far=-1,areaCentroid=null;
  if(chamber<2){
    let area=0;const sum=[0,0,0];
    for(let t=s.indexStart;t<s.indexStart+s.triangles*3;t+=3){
      const ids=[idx[t],idx[t+1],idx[t+2]];if(ids.some(i=>!Number.isInteger(i)||i<s.vertexStart||i>=s.vertexStart+s.vertices))continue;
      const tri=ids.map(i=>[v[i*stride],v[i*stride+1],v[i*stride+2]]),weight=norm(cross(sub(tri[1],tri[0]),sub(tri[2],tri[0])))/2;
      if(!(weight>1e-12))continue;area+=weight;for(let k=0;k<3;k++)sum[k]+=weight*(tri[0][k]+tri[1][k]+tri[2][k])/3;
    }
    if(!(area>1e-10))throw new Error(`Insufficient ${label} source surface area`);
    areaCentroid=sum.map(x=>x/area);apex=areaCentroid;
  }else for(const p of points){const d=norm(sub(p,base));if(d>far){far=d;apex=p;}}
  const axis=unit(sub(apex,base)); if(!axis) throw new Error(`Cannot determine ${label} long axis`);
  // Deterministic orthogonal basis.
  let ref=Math.abs(axis[1])<.9?[0,1,0]:[1,0,0], u=unit(cross(axis,ref)), w=unit(cross(axis,u));
  const ns=options.axialBins||24, nt=options.angularBins||48;
  if(!Number.isInteger(ns)||ns<8||!Number.isInteger(nt)||nt<16) throw new RangeError('Grid resolution too low');
  const projections=points.map(p=>dot(sub(p,base),axis)), lo=0, hi=Math.max(...projections);
  if(!(hi>1e-8))throw new Error(`Cannot determine ${label} source extent`);
  const grid=new Array((ns+1)*nt);
  const triangles=[];
  for(let t=s.indexStart;t<s.indexStart+s.triangles*3;t+=3){
    const ids=[idx[t],idx[t+1],idx[t+2]];
    if(ids.some(i=>!Number.isInteger(i)||i<s.vertexStart||i>=s.vertexStart+s.vertices))continue;
    const [p,a,b]=ids.map(i=>[v[i*stride],v[i*stride+1],v[i*stride+2]]),e=sub(a,p),f=sub(b,p),n=cross(e,f),ee=dot(e,e),ef=dot(e,f),ff=dot(f,f),gram=ee*ff-ef*ef;
    if(gram>1e-20)triangles.push({p,e,f,n,ee,ef,ff,inverse:1/gram});
  }
  const diagnostics={rays:0,validRays:0,missingRays:0,ambiguousRays:0};
  // Ray/triangle crossings computed once. Winding sign separates inward-facing endocardial surface
  // from outward-facing epicardium; multiple same-orientation hits are rejected as ambiguous.
  for(let i=0;i<=ns;i++) for(let j=0;j<nt;j++) {
    const z=lo+(hi-lo)*i/ns, a=2*Math.PI*j/nt, dir=[u[0]*Math.cos(a)+w[0]*Math.sin(a),u[1]*Math.cos(a)+w[1]*Math.sin(a),u[2]*Math.cos(a)+w[2]*Math.sin(a)];
    const origin=base.map((x,k)=>x+axis[k]*z); let inner=[],outer=[];
    for(const {p,e,f,n,ee,ef,ff,inverse} of triangles){
      const den=dot(n,dir);if(Math.abs(den)<1e-12)continue;
      const dist=(n[0]*(p[0]-origin[0])+n[1]*(p[1]-origin[1])+n[2]*(p[2]-origin[2]))/den;if(!(dist>0))continue;
      const x=origin[0]+dist*dir[0]-p[0],y=origin[1]+dist*dir[1]-p[1],z=origin[2]+dist*dir[2]-p[2],de=x*e[0]+y*e[1]+z*e[2],df=x*f[0]+y*f[1]+z*f[2],a=(ff*de-ef*df)*inverse,b=(ee*df-ef*de)*inverse;
      if(a< -1e-7||b< -1e-7||a+b>1+1e-7)continue;
      (den<0?inner:outer).push(dist);
    }
    const uniq=values=>values.sort((a,b)=>a-b).filter((value,k,sorted)=>!k||Math.abs(value-sorted[k-1])>1e-4);
    inner=uniq(inner);outer=uniq(outer);
    // Need exactly one crossing of each expected orientation: no guessed wall where mesh is open/ambiguous.
    const ri=inner.length===1?inner[0]:NaN, ro=outer.length===1?outer[0]:NaN;
    grid[i*nt+j]=Number.isFinite(ri)&&Number.isFinite(ro)&&ro>ri&&ro-ri<1.5?{ri,ro}:null;
    diagnostics.rays++;if(grid[i*nt+j])diagnostics.validRays++;else if(inner.length>1||outer.length>1)diagnostics.ambiguousRays++;else diagnostics.missingRays++;
  }
  const cellValid=(y,x)=>y>=0&&y<ns&&[grid[y*nt+(x+nt)%nt],grid[y*nt+(x+1+nt)%nt],grid[(y+1)*nt+(x+nt)%nt],grid[(y+1)*nt+(x+1+nt)%nt]].every(Boolean);
  const support=new Float32Array(grid.length);
  for(let y=0;y<=ns;y++)for(let x=0;x<nt;x++)support[y*nt+x]=cellValid(y-1,x-1)&&cellValid(y-1,x)&&cellValid(y,x-1)&&cellValid(y,x)?1:0;
  const samplerData={base,axis,u,w,lo,hi,ns,nt,grid,support};
  const sample=createWallSampler(samplerData);wallSnapshots.set(sample,samplerData);
  const coverage=new Float64Array(nt);
  for(const point of points){const q=sample(point);if(q.valid&&q.wallDepth>=-.1&&q.wallDepth<=1.1&&q.axial>.2&&q.axial<.8)coverage[Math.floor(q.angle/(2*Math.PI)*nt)%nt]+=q.support;}
  let best=0,score=-1;for(let j=0;j<nt;j++){let sum=0;for(let k=-3;k<=3;k++)sum+=coverage[(j+k+nt)%nt];if(sum>score){score=sum;best=j;}}
  return Object.freeze({sample,diagnostics,sectorAngle:2*Math.PI*(best+.5)/nt,axis:axis.slice(),base:base.slice(),extent:hi-lo,...(chamber<2?{areaCentroid:areaCentroid.slice(),axisEnd:originAt(base,axis,hi),frameKind:'AV base towards source surface area centroid; no atrial apex'}:{apex:apex.slice()}),axialBins:ns,angularBins:nt,units:'normalized atlas source units'});
}
function originAt(base,axis,z){return base.map((x,k)=>x+axis[k]*z);}

/** Smooth concentric teaching displacement. Severity clamped [0,1]; amount in source units (default 0.08). */
export function deformLvHypertrophy(point, field, severity, out) {
  return deformWallHypertrophy(point,field,severity,out,.28,.08);
}
/** Conservative RV teaching thickening bounded by local source wall thickness. */
export function deformRvHypertrophy(point, field, severity, out) {
  return deformWallHypertrophy(point,field,severity,out,.12,.02);
}
function deformWallHypertrophy(point, field, severity, out, fraction, maximum) {
  if(!finite3(point)) throw new TypeError('point must be a finite 3-vector');
  const result=out||[point[0],point[1],point[2]];
  if(!result||result.length<3)throw new TypeError('out must be a 3-vector');
  result[0]=point[0];result[1]=point[1];result[2]=point[2];
  if(!Number.isFinite(severity))return result; const s=Math.max(0,Math.min(1,severity)); if(s===0||!field?.sample)return result;
  const q=field.sample(point); if(!q?.valid||!Number.isFinite(q.wallThickness)||q.wallThickness<=0)return result;
  // Radial influence vanishes around AV base and apex singularity; same field is reusable on attached surfaces.
  const axialWeight=smooth(q.axial/.18)*smooth((1-q.axial)/.16);
  const amount=Math.min(maximum,q.wallThickness*fraction)*s*axialWeight*(q.support??1);
  const depth=Math.max(0,Math.min(1,q.wallDepth));
  // Move endocardial side inward and epicardial side outward; continuous through wall.
  let displacement=amount*(2*depth-1);
  if(q.wallDepth<0)displacement=-amount*Math.max(0,1+q.wallDepth*q.wallThickness/q.innerRadius);
  if(q.wallDepth>1)displacement=amount*(1-smooth((q.wallDepth-1)*q.wallThickness/.3));
  for(let k=0;k<3;k++)result[k]=point[k]+q.radialDirection[k]*displacement;
  return result;
}



function createWallSampler(data){
  const {base,axis,u,w,lo,hi,ns,nt,grid,support}=data;
  return point=>{
    if(!finite3(point))return invalid(); const d=sub(point,base), axial=dot(d,axis), rvec=d.map((x,k)=>x-axis[k]*axial), radius=norm(rvec);
    if(radius<1e-8)return invalid(); let angle=Math.atan2(dot(rvec,w),dot(rvec,u)); if(angle<0)angle+=2*Math.PI;
    const yf=(axial-lo)/(hi-lo)*ns, xf=angle/(2*Math.PI)*nt; if(yf<0||yf>ns)return invalid();
    const y0=Math.min(ns-1,Math.floor(yf)), fy=yf-y0, x0=Math.floor(xf)%nt, fx=xf-Math.floor(xf), x1=(x0+1)%nt;
    const q=[grid[y0*nt+x0],grid[y0*nt+x1],grid[(y0+1)*nt+x0],grid[(y0+1)*nt+x1]]; if(q.some(x=>!x))return invalid();
    const blend=(key)=>(q[0][key]*(1-fx)+q[1][key]*fx)*(1-fy)+(q[2][key]*(1-fx)+q[3][key]*fx)*fy;
    const ri=blend('ri'),ro=blend('ro'),th=ro-ri,depth=(radius-ri)/th;
    const confidence=(support[y0*nt+x0]*(1-fx)+support[y0*nt+x1]*fx)*(1-fy)+(support[(y0+1)*nt+x0]*(1-fx)+support[(y0+1)*nt+x1]*fx)*fy;
    return {valid:true,support:confidence,innerRadius:ri,outerRadius:ro,wallThickness:th,wallDepth:depth,axial:(axial-lo)/(hi-lo),angle,center:originAt(base,axis,axial),radialDirection:rvec.map(x=>x/radius),axis:axis.slice(),base:base.slice(),extent:hi-lo};
  };
}

export function serializeWallField(field){
 const data=wallSnapshots.get(field?.sample);if(!data)throw new TypeError('Unknown source-wall sampler');
 const metadata=Object.fromEntries(Object.entries(field).filter(([key])=>key!=='sample'));
 return {kind:'source-wall-field-v1',data:structuredClone(data),metadata:structuredClone(metadata)};
}
export function restoreWallField(snapshot,{takeOwnership=false}={}){
 if(snapshot?.kind!=='source-wall-field-v1')throw new TypeError('Invalid source-wall snapshot');
 const {data,metadata}=takeOwnership?snapshot:structuredClone(snapshot),{base,axis,u,w,lo,hi,ns,nt,grid,support}=data??{};
 if(![base,axis,u,w].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))||!Number.isFinite(lo)||!Number.isFinite(hi)||!(hi>lo)||!Number.isInteger(ns)||ns<8||!Number.isInteger(nt)||nt<16||!Array.isArray(grid)||grid.length!==(ns+1)*nt||!(support instanceof Float32Array)||support.length!==grid.length||!support.every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw new TypeError('Invalid source-wall grid');
 for(const q of grid)if(q!==null&&(!Number.isFinite(q?.ri)||!Number.isFinite(q?.ro)||!(q.ri>0)||!(q.ro>q.ri)||q.ro-q.ri>=1.5))throw new TypeError('Invalid source-wall crossing');
 if(!metadata||!Array.isArray(metadata.axis)||metadata.axis.some((v,k)=>v!==axis[k]))throw new TypeError('Invalid source-wall frame');
 const sample=createWallSampler(data);wallSnapshots.set(sample,data);return Object.freeze({...metadata,sample});
}
