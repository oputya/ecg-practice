// Educational valve apparatus fitted to the BodyParts3D annular region.
// These complete, thin morph targets replace the atlas' incomplete leaflet
// solids. Annular landmarks and chordal trees are an illustrative reconstruction,
// not a patient segmentation or a pressure measurement from the ECG.
import {MeshBuilder,add,sub,mul,mix,norm,cross} from './mesh.js';
import {ANNULI} from './valve-landmarks.js';
import {SEMILUNAR_FRAMES} from './semilunar-landmarks.js';
import {appendReconstructedPapillary} from './papillary.js';
const TAU=Math.PI*2;
export const VALVES=[
 // Source inferior/septal leaflet area centroids project to 334°/211° in
 // the registered frame. Their old labels were reversed around this axis.
 // Widths remain illustrative; the two source solids do not define every hinge.
 {id:'tricuspid',label:'Трёхстворчатый',center:[-.48,-.19,.07],normal:[-.18,.94,-.28],radii:[.37,.32],chamber:2,cusps:3,kind:'av',phase:.30,spans:[140/360,120/360,100/360],names:['anterior','septal','posterior'],papillary:[[-.08,-.76,.71],[-.08,-1.08,.37],[-.14,-.43,.10]]},
 {id:'mitral',label:'Митральный',center:[.39,-.21,-.43],normal:[.30,.91,-.28],radii:[.36,.275],chamber:3,cusps:2,kind:'av',phase:-.647,spans:[1/3,2/3],names:['anterior','posterior'],papillary:[[.81,-.63,-.17],[.49,-.74,.23]]},
 {id:'pulmonary',label:'Лёгочный',center:[.11,.27,.405],normal:[.17,.97,.16],radii:[.245,.225],chamber:2,cusps:3,kind:'semilunar',phase:.22,spans:[1/3,1/3,1/3],names:['anterior','right','left'],papillary:[]},
 {id:'aortic',label:'Аортальный',center:[-.22,.19,-.17],normal:[.20,.97,.13],radii:[.235,.22],chamber:3,cusps:3,kind:'semilunar',phase:-.35,spans:[1/3,1/3,1/3],names:['right-coronary','left-coronary','non-coronary'],papillary:[]}
];
// Register AV insertion to the actual shared atrium/ventricle boundary. The
// previous guessed centres placed the apparatus anteriorly inside blood space.
for(const v of VALVES){if(ANNULI[v.id])Object.assign(v,ANNULI[v.id]);else if(SEMILUNAR_FRAMES[v.id])Object.assign(v,SEMILUNAR_FRAMES[v.id]);}
// At the atlas scale (22 normalized units/metre), .004 is 0.18 mm.
// Terminal chordae taper below the common stem calibre; neither is a thick rod.
export const LEAFLET_THICKNESS=.004;
// Main human tricuspid cords are roughly .8–1.1 mm thick in the source
// morphology study (doi:10.1161/01.CIR.43.3.333). These illustrative primary
// roots are .71 mm and taper through .42 mm branches to .22 mm subdivisions.
// The previous .08–.27 mm tree read as subpixel wire rather than fibrous tissue.
export const CHORD_RADIUS=.0058;
const smoothstep=t=>{const q=Math.max(0,Math.min(1,t));return q*q*(3-2*q)};
function basis(v){const n=norm(v.normal),x=norm(cross([0,0,1],n)),y=cross(n,x);return {n,x,y};}
function world(v,p){const {n,x,y}=basis(v);return add(v.center,add(mul(x,p[0]),add(mul(y,p[1]),mul(n,p[2]))));}
function contourPoint(v,theta){
 if(!v.contour)return null;
 if(!v.angularContour)v.angularContour=v.contour.map(p=>({angle:(Math.atan2(p[1]/v.radii[1],p[0]/v.radii[0])+TAU)%TAU,p})).sort((a,b)=>a.angle-b.angle);
 const angle=(theta%TAU+TAU)%TAU,points=v.angularContour;let i=points.findIndex(p=>p.angle>angle);if(i<0)i=0;
 const right=points[i],left=points[(i+points.length-1)%points.length];
 // Normalize around the wrap without changing the geometric insertion curve.
 let a=left.angle,b=right.angle,q=angle;if(b<=a)b+=TAU;if(q<a)q+=TAU;return mix(left.p,right.p,(q-a)/(b-a));
}
function ring(v,theta){return contourPoint(v,theta)?.slice(0,2)??[v.radii[0]*Math.cos(theta),v.radii[1]*Math.sin(theta)];}
export function leafletSpan(v,leaf){const start=v.phase+v.spans.slice(0,leaf).reduce((a,b)=>a+b,0)*TAU;return [start,start+v.spans[leaf]*TAU];}
function hingeHeight(v,theta,u){return contourPoint(v,theta)?.[2]??(v.kind==='semilunar'?.075-.145*Math.sin(Math.PI*u):.016*Math.cos(2*theta));}
// The anterior mitral hinge faces the aorto-mitral continuity.
{const mitral=VALVES[1],aortic=VALVES[3],b=basis(mitral),direction=sub(aortic.center,mitral.center),dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);mitral.phase=Math.atan2(dot(direction,b.y)/mitral.radii[1],dot(direction,b.x)/mitral.radii[0])-Math.PI/3;}
// Both mitral margins use the identical curve in opposite directions. Its bow
// places coaptation posteriorly: the longer anterior leaflet reaches across the orifice while inserting on
// the smaller, aortic-facing annular arc.
function mitralCoaptation(v,t){
 const [start,end]=leafletSpan(v,0),a=ring(v,start),b=ring(v,end),middle=mix(a,b,.5),angle=(start+end)/2;
 const target=mul([Math.cos(angle)*v.radii[0],Math.sin(angle)*v.radii[1]],-.35),q=smoothstep(t),wave=Math.sin(Math.PI*t);
 return [...add(mix(a,b,q),add(mul(sub(target,middle),wave),mul([Math.cos(angle)*v.radii[0],Math.sin(angle)*v.radii[1]],-.045*wave))),hingeHeight(v,start,0)*(1-t)+hingeHeight(v,end,1)*t-.024*wave];
}
function semilunarFreeEdge(v,u,hinge,opening){
 // The semilunar free margin is a shallow, scalloped cusp belly rather than
 // the straight inner rim that made the three cusps read as one flat ring.
 // Every displacement is multiplied by edge, so both commissures remain exact.
 if(v.kind!=='semilunar')return 0;
 const edge=Math.sin(Math.PI*u),openingRel=opening*(.55+.45*edge);
 return (.034*edge**1.35)*(1-openingRel)-.012*openingRel*edge;
}
function semilunarOpenMargin(v,u,theta,hinge){
 // In systole the free margin approaches the commissural level while the
 // scalloped insertion stays lower. A slightly inset, three-lobed orifice
 // retains a visible pocket instead of collapsing the whole cusp onto its rim.
 const edge=Math.sin(Math.PI*u),q=edge**1.25,radial=[Math.cos(theta)*v.radii[0],Math.sin(theta)*v.radii[1]];
 // .145 matches the existing insertion's commissure-to-nadir span. These
 // normalized proportions are illustrative, not measured patient kinematics.
 return [...mul(radial,1-.14*q),hinge+.145*edge-.015*q];
}
function semilunarOpenBelly(v,u,s,theta){
 // Curvature makes a pocket without adding thickness. It vanishes at the
 // hinge/free-edge boundaries and at both commissures.
 const edge=Math.sin(Math.PI*u),span=Math.sin(Math.PI*s),q=edge**1.25,radial=[Math.cos(theta)*v.radii[0],Math.sin(theta)*v.radii[1]];
 return [radial[0]*.040*span*q,radial[1]*.040*span*q,-.040*span*q**1.1];
}
function closedMargin(v,outer,outerZ,central,half,u){
 // Ease each commissure-to-nadir interval. This removes the old linear
 // half-cusp crease without moving either attachment or the shared nadir.
 const q=smoothstep(half), z=outerZ*(1-q)+central*q;
 return [...mul(outer,1-q),z+semilunarFreeEdge(v,u,z,0)];
}
function avOpenMargin(v,leaf,u,a,hinge){
 // Broad tongues with shallow clefts, rather than a pointed triangular skirt.
 // The posterior mitral scallops are regions of ONE continuous membrane.
 const edge=Math.sin(Math.PI*u),tongue=edge**.78;
 const posterior=v.id==='mitral'&&leaf===1;
 const lobes=posterior?3:(v.id==='tricuspid'&&v.names[leaf]==='posterior'?2:1);
 const scallop=(1-Math.cos(TAU*lobes*u))*.5;
 const depth=v.id==='mitral'?(leaf===0?.305:.195):{anterior:.255,posterior:.185,septal:.215}[v.names[leaf]];
 const inset=(posterior?.24:.22)*tongue+.045*scallop*edge;
 return [...mul(a,1-inset),hinge-depth*tongue*(.87+.13*scallop)];
}
export function leafletPoint(v,leaf,u,s,opening){
 const [start,end]=leafletSpan(v,leaf),theta=start+(end-start)*u,a=ring(v,theta),r0=ring(v,start),r1=ring(v,end),wave=Math.sin(Math.PI*u),hinge=hingeHeight(v,theta,u);
 let closed,opened;
 if(v.id==='mitral'){
  closed=mitralCoaptation(v,leaf===0?u:1-u);
  opened=avOpenMargin(v,leaf,u,a,hinge);
 }else{
  // Each cusp has two eased intervals: the commissures stay on the fitted
  // ring while the central free edge forms a shared, gently rounded nadir.
  const half=u<.5?u*2:(1-u)*2,outer=u<.5?r0:r1,outerZ=hingeHeight(v,u<.5?start:end,u<.5?0:1),centralZ=v.kind==='av'?-.028:.050;
  closed=closedMargin(v,outer,outerZ,centralZ,half,u);
  opened=v.kind==='av'?avOpenMargin(v,leaf,u,a,hinge):semilunarOpenMargin(v,u,theta,hinge);
 }
 const margin=mix(closed,opened,opening),p=mix([...a,hinge],margin,s);
 // AV membranes have a restrained flexible bow. Semilunar cusps have a
 // thicker-looking belly only through curvature, never through solid volume.
 if(v.kind==='av'){
  const belly=Math.sin(Math.PI*s)*wave;
  // Loaded leaflets dome atrially; filling leaflets have a curved belly and
  // a finer scalloped rough zone. Both deformations vanish at the insertion,
  // commissures and free edge, preserving the shared closed coaptation curve.
  const posterior=v.id==='mitral'&&leaf===1;
  const fullness=v.id==='mitral'?(leaf===0?.060:.042):{anterior:.052,posterior:.036,septal:.043}[v.names[leaf]];
  p[2]+=belly*(fullness*(1-opening)-.026*opening);
  const fold=posterior?Math.cos(6*Math.PI*u):Math.cos(2*Math.PI*u);
  const radial=belly*(.055*(1-opening)+(.10+.025*fold)*opening);
  p[0]-=a[0]*radial;p[1]-=a[1]*radial;
 }
 else {
  const belly=semilunarOpenBelly(v,u,s,theta);
  p[0]+=belly[0]*opening;p[1]+=belly[1]*opening;p[2]+=belly[2]*opening;
  p[2]+=-Math.pow(Math.sin(Math.PI*s),1.35)*wave*(.035+.012*wave)*(1-opening*.55);
 }
 return world(v,p);
}
function mean(points){return points.reduce((sum,p)=>add(sum,mul(p,1/points.length)),[0,0,0]);}
function chordPath(v,a,b,relaxed,terminalNormal=null){
 // Relax in the longitudinal plane of this cord, toward the ventricle.
 // No independent lateral noise: neighbouring fan branches retain their order.
 const axis=norm(sub(b,a)),down=mul(basis(v).n,-1);
 const bend=norm(sub(down,mul(axis,down.reduce((s,x,i)=>s+x*axis[i],0))));
 const length=Math.hypot(...sub(b,a)),amplitude=length*(relaxed?.078:.003);
 return [0,.25,.5,.75,1].map(t=>{
  const p=add(mix(a,b,t),mul(bend,amplitude*Math.sin(Math.PI*t)));
  if(!terminalNormal || t!==.75)return p;
  // Keep the approach on the attachment side of the leaflet. The cap
  // limits this educational shape adjustment and the actual endpoint remains
  // exactly on the selected membrane vertex in both poses.
  const n=norm(terminalNormal),signed=sub(p,b).reduce((s,x,i)=>s+x*n[i],0);
  const correction=Math.min(length*.035,Math.max(0,length*.003-signed));
  return add(p,mul(n,correction));
 });
}
function registerPapillaryAnchors(anatomy){
 if(!anatomy?.metadata?.structures)return null;
 const interior=anatomy.meshes.interior.vertices,nearest=(vertices,start,count,target,filter=()=>true)=>{let best=null,distance=Infinity;for(let i=start;i<start+count;i++){const p=Array.from(vertices.subarray(i*12,i*12+3));if(!filter(i,p))continue;const d=p.reduce((sum,n,k)=>sum+(n-target[k])**2,0);if(d<distance){distance=d;best=p;}}return best;};
 const names=[['Anterior papillary muscle of right ventricle','Inferior papillary muscle of right ventricle','Septal papillary muscle of right ventricle'],['Inferior papillary muscle of left ventricle']];
 // Select the valve-facing extremity of the named source muscle, not the
 // nearest shaft surface to an obsolete illustrative papillary coordinate.
 for(let valve=0;valve<2;valve++){
  const v=VALVES[valve];v.papillarySources=[];
  names[valve].forEach((name,index)=>{const s=anatomy.metadata.structures.find(s=>s.name===name&&s.layer==='interior'&&s.chamber===v.chamber);if(s){const p=nearest(interior,s.vertexStart,s.vertices,v.center);if(p){v.papillary[index]=p;v.papillarySources[index]={name,selection:'Source surface nearest fitted AV centre (valve-facing extremity)'};}}});
 }
 // Only one LV group exists in the atlas. Keep the supplemental tip explicit
 // and deterministic rather than inheriting mutable registration state.
 VALVES[1].papillary[1]=[.49,-.74,.23];
 return null;
}
function commissuralMuscles(v){
 const commissures=Array.from({length:v.cusps},(_,leaf)=>leafletPoint(v,leaf,0,0,0));
 const permutations=a=>a.length===1?[a]:a.flatMap((n,i)=>permutations(a.filter((_,j)=>i!==j)).map(p=>[n,...p]));
 const cost=p=>commissures.reduce((sum,c,i)=>sum+c.reduce((d,x,k)=>d+(x-v.papillary[p[i]][k])**2,0),0);
 // One muscle per commissure, supporting both adjacent leaflet halves.
 return permutations(v.papillary.map((_,i)=>i)).sort((a,b)=>cost(a)-cost(b))[0];
}
function membraneAttachment(mesh,part,v,j){
 // Use an actual ventricular-facing rough-zone vertex, including thickness.
 // Identical source coordinates stay attached under nonlinear deformation;
 // an analytic off-grid point can separate from the rendered membrane.
 const first=part.vertexStart+17*37+j,normal=mesh.vertices.slice(first*12+3,first*12+6);
 const vertex=first+(normal.reduce((sum,x,k)=>sum+x*v.normal[k],0)>0?19*37:0);
 return {vertex,closed:mesh.vertices.slice(vertex*12,vertex*12+3),open:mesh.morph.slice(vertex*6,vertex*6+3),openNormal:mesh.morph.slice(vertex*6+3,vertex*6+6)};
}
export function createValveGeometry(anatomy=null){
 registerPapillaryAnchors(anatomy);
 const mesh=new MeshBuilder(),leaflets=[],chords=[],insertions=[],apparatus=[];
 VALVES.forEach((v,id)=>{
  const muscleOrder=v.kind==='av'?commissuralMuscles(v):[];
  const path=-2-id,membrane=v.kind==='av'?[.31,.19,.16]:[.37,.24,.20],cord=[.50,.40,.31],valveStart=mesh.indices.length;
  for(let leaf=0;leaf<v.cusps;leaf++){
   const part=mesh.surface((u,s,o)=>leafletPoint(v,leaf,u,s,o),{rows:18,cols:36,color:membrane,chamber:v.chamber,path,thickness:LEAFLET_THICKNESS});
   const [start,end]=leafletSpan(v,leaf);
   leaflets.push({valve:id,leaf,name:v.names[leaf],hingeSpan:[start,end],hingeFraction:v.spans[leaf],commissures:[leafletPoint(v,leaf,0,0,0),leafletPoint(v,leaf,1,0,0)],...part});
   // The insertion line follows exactly the membrane's scalloped hinge.
   // A flat torus would float above the semilunar cusps' nadirs.
   const hinge=Array.from({length:37},(_,k)=>leafletPoint(v,leaf,k/36,0,0));
   insertions.push({valve:id,leaf,points:hinge,...mesh.tube(hinge,{radius:.0027,endRadius:.0027,color:[.40,.26,.23],chamber:v.chamber,path,steps:54,sides:5})});
   if(v.kind!=='av')continue;
   // Each mitral muscle supports matching commissural halves of BOTH leaflets.
   // Reversing the posterior traversal prevents crossing chordal fans.
   const anchorIndices=[muscleOrder[leaf],muscleOrder[(leaf+1)%v.cusps]];
   for(let group=0;group<2;group++){
    const js=group===0?[4,9,14]:[22,27,32],us=js.map(j=>j/36),attachments=js.map(j=>membraneAttachment(mesh,part,v,j)),muscle=v.papillary[anchorIndices[group]],closed=attachments.map(a=>a.closed),open=attachments.map(a=>a.open);
    // Short, unequal primary trunks divide near the source papillary tip;
    // fine secondary cords fan over the leaflet rough zone. This avoids the
    // common long Y spokes without adding fictitious floating muscle origins.
    const division=.27+.055*((leaf+group)%3),branch=mix(muscle,mean(closed),division),openBranch=mix(muscle,mean(open),division);
    const stem=mesh.tube(chordPath(v,muscle,branch,false),{radius:CHORD_RADIUS*1.35,endRadius:CHORD_RADIUS*.85,color:cord,chamber:v.chamber,path,from:-1,to:-1,steps:9,sides:6,openPoints:chordPath(v,muscle,openBranch,true),caps:true});
    chords.push({valve:id,leaf,group,kind:'stem',papillary:anchorIndices[group],muscle:[...muscle],closed:[...branch],open:[...openBranch],...stem});
    for(let k=0;k<us.length;k++){
     const part=mesh.tube(chordPath(v,branch,closed[k],false),{radius:CHORD_RADIUS*.80,endRadius:0,color:cord,chamber:v.chamber,path,from:-1,to:-1,steps:7,sides:5,openPoints:chordPath(v,openBranch,open[k],true,attachments[k].openNormal),caps:true,pointedEnd:true});
     chords.push({valve:id,leaf,group,kind:'marginal',papillary:anchorIndices[group],u:us[k],s:17/18,attachmentVertex:attachments[k].vertex,muscle:[...muscle],closed:closed[k],open:open[k],...part});
    }
   }
  }
  apparatus.push({id:v.id,valve:id,start:valveStart,count:mesh.indices.length-valveStart,cusps:v.cusps,chamber:v.chamber,kind:v.kind,papillary:v.papillary.map(p=>[...p]),normal:[...basis(v).n],commissuralMuscles:muscleOrder,papillarySources:v.papillarySources??[]});
 });
 const reconstructedPapillary=appendReconstructedPapillary(mesh,anatomy,VALVES[1].papillary[1],VALVES[1].center);
 return {...mesh.finish(),leaflets,chords,insertions,apparatus,reconstructedPapillary,metadata:{unitsPerMetre:22,leafletThicknessMm:LEAFLET_THICKNESS/22*1000,leafletCount:leaflets.length,chordalValves:['tricuspid','mitral'],reconstruction:'Illustrative complete valve apparatus; AV annuli derived from matched source boundaries; source papillary anchors registered to muscle surfaces; supplemental anterior LV muscle reconstructed, not measured patient anatomy.',sources:['https://pmc.ncbi.nlm.nih.gov/articles/PMC2440402/','https://pmc.ncbi.nlm.nih.gov/articles/PMC6562079/']}};
}




