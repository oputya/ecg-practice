// Educational conduction overlay fitted to the loaded endocardial source mesh.
// It is a landmark-registered teaching reconstruction, not measured histology or a patient map.
import {PATHS} from './state.js';
import {MeshBuilder} from './mesh.js';
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),mul=(a,k)=>a.map(v=>v*k);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),dist2=(a,b)=>a.reduce((s,v,i)=>s+(v-b[i])**2,0);
const same=(a,b)=>dist2(a,b)<1e-14;
export const landmarks={sa:[-.96,.79,-.02],av:[-.48,-.02,.11],his:[-.31,-.20,.13],right:[-.25,-.55,.28],left:[-.02,-.43,.02]};
export const landmarkChambers={sa:0,av:0,his:2,right:2,left:3};
const colors={gold:[.82,.57,.18],cyan:[.12,.66,.68],violet:[.49,.35,.78],hot:[.78,.25,.18]};
function bodyStructures(anatomy,chamber){return (anatomy.metadata.structures||[]).filter(s=>s.layer==='body'&&s.chamber===chamber);}
function graphFor(anatomy,chamber){
 const layer=anatomy.meshes.body, structs=bodyStructures(anatomy,chamber), ranges=structs.map(s=>[s.vertexStart,s.vertexStart+s.vertices]);
 const raw=layer.vertices.length/12, representative=[], lookup=new Map(), oldToNew=new Int32Array(raw),center=anatomy.centers?.[chamber]||[0,0,0];oldToNew.fill(-1);
 const key=p=>p.map(v=>Math.round(v*1e7)).join(',');
 for(let i=0;i<raw;i++){const p=[layer.vertices[i*12],layer.vertices[i*12+1],layer.vertices[i*12+2]], inRange=ranges.some(r=>i>=r[0]&&i<r[1]);if(!inRange)continue;const k=key(p);let id=lookup.get(k);if(id===undefined){id=representative.length;lookup.set(k,id);representative.push({p,n:[layer.vertices[i*12+3],layer.vertices[i*12+4],layer.vertices[i*12+5],],source:i});}oldToNew[i]=id;}
 const adj=Array.from({length:representative.length},()=>[]), edges=new Map(), addEdge=(oa,ob)=>{const a=oldToNew[oa],b=oldToNew[ob];if(a<0||b<0||a===b)return;const pa=representative[a].p,pb=representative[b].p, w=Math.sqrt(dist2(pa,pb));if(!w)return;const k=a<b?a+','+b:b+','+a;if(!edges.has(k)){edges.set(k,1);adj[a].push([b,w]);adj[b].push([a,w]);}};
 for(let i=0;i<layer.indices.length;i+=3){const a=layer.indices[i],b=layer.indices[i+1],c=layer.indices[i+2];addEdge(a,b);addEdge(b,c);addEdge(c,a);}
 const inner=representative.map(x=>dot(x.n,sub(x.p,center))<-.015), component=new Int32Array(representative.length);component.fill(-1);
 let componentCount=0;
 for(let root=0;root<representative.length;root++)if(component[root]<0){const q=[root];component[root]=componentCount;for(let h=0;h<q.length;h++)for(const [v] of adj[q[h]])if(component[v]<0)component[v]=componentCount,q.push(v);componentCount++;}
 // The LV mesh contains an inner and an outer body component. Select the
 // component with the strongest majority of inward-facing source normals;
 // this is deliberately component-wide, never an isolated vertex guess.
 const componentInner=Array(componentCount).fill(0),componentSize=Array(componentCount).fill(0);
 for(let i=0;i<component.length;i++){componentSize[component[i]]++;if(inner[i])componentInner[component[i]]++;}
 let endocardial=0;for(let c=1;c<componentCount;c++)if(componentInner[c]/Math.max(1,componentSize[c])>componentInner[endocardial]/Math.max(1,componentSize[endocardial]))endocardial=c;
 return {center,representative,adj,inner,component,componentCount,endocardial,outerPenalty:chamber>=2?0.18:0,cache:new Map(),pos:i=>representative[i].p};
}
class MinHeap{constructor(){this.a=[];}push(x){const a=this.a;a.push(x);let i=a.length-1;while(i){const p=(i-1)>>1;if(a[p][0]<=x[0])break;a[i]=a[p];i=p;}a[i]=x;}pop(){const a=this.a;if(!a.length)return;const r=a[0],x=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let c=i*2+1;if(c+1<a.length&&a[c+1][0]<a[c][0])c++;if(a[c][0]>=x[0])break;a[i]=a[c];i=c;}a[i]=x;}return r;}}
function nearest(g,target,options={}){
 const component=options.component??null, outer=options.outer===true;
 let best=-1,score=Infinity;
 for(let i=0;i<g.representative.length;i++){
  if(component!==null&&g.component[i]!==component)continue;
  const inward=g.inner[i], d=dist2(g.pos(i),target);
  // Ventricular routes must not jump to an outward-facing fold. Atrial
  // superficial routes may explicitly ask for the outer wall.
  const penalty=outer?(inward?0.35:0):(inward?0:g.outerPenalty);
  const s=d+penalty*penalty;
  if(s<score)score=s,best=i;
 }
 if(best<0)for(let i=0;i<g.representative.length;i++){const d=dist2(g.pos(i),target);if(d<score)score=d,best=i;}
 return best;
}
function shortest(g,from,goal){const key=from+'>'+goal;if(g.cache.has(key))return g.cache.get(key);const d=new Float64Array(g.representative.length);d.fill(Infinity);const prev=new Int32Array(d.length);prev.fill(-1);d[from]=0;const q=new MinHeap();q.push([0,from]);while(q.a.length){const [du,u]=q.pop();if(du!==d[u])continue;if(u===goal)break;for(const [v,w] of g.adj[u])if(d[v]>du+w){d[v]=du+w;prev[v]=u;q.push([d[v],v]);}}if(!Number.isFinite(d[goal]))throw Error('Conduction route failure: no connected endocardial path in chamber '+JSON.stringify(g.center));const chain=[];let reached=false;for(let u=goal;u>=0;u=prev[u]){chain.push(g.pos(u));if(u===from){reached=true;break;}}if(!reached)throw Error('Conduction route failure: disconnected anchors');const result=chain.reverse();g.cache.set(key,result);return result;}
function route(g,targets,options={}){if(!targets.length)throw Error('Conduction guide has no anchors');const points=[],registration=[],ids=targets.map(t=>nearest(g,t,options));ids.forEach((id,k)=>{if(id<0)throw Error('Conduction route failure: anchor is outside chamber '+JSON.stringify(g.center));registration.push(Math.sqrt(dist2(g.pos(id),targets[k])));const segment=k?shortest(g,ids[k-1],id):[g.pos(id)];for(const p of segment)if(!points.length||!same(points.at(-1),p))points.push([...p]);});return {points,registration,ids};}
function ellipsoid(mb,center,radius,color,chamber,path,travel){const [rx,ry,rz]=[radius*1.25,radius,radius*.9];return mb.surface((u,v)=>{const th=u*Math.PI*2,ph=(v-.5)*Math.PI,c=Math.cos(ph);return [center[0]+rx*c*Math.cos(th),center[1]+ry*c*Math.sin(th),center[2]+rz*Math.sin(ph)];},{rows:8,cols:16,color,chamber,path});}
export function createConductionGeometry(anatomy){
 if(!anatomy?.meshes?.body||!anatomy?.metadata)throw Error('createConductionGeometry requires loaded anatomy for registration.');
 const mb=new MeshBuilder(),graphs={0:graphFor(anatomy,0),1:graphFor(anatomy,1),2:graphFor(anatomy,2),3:graphFor(anatomy,3)},parts=[];
 
 const guide=(name,requested,chamber,color,radius,pathName,from=0,to=1,parent=null,options={})=>{if(!['bachmann','purkinje-right','purkinje-left'].includes(pathName)){from=0;to=1;}const selected=options.component??(chamber>=2?graphs[chamber].endocardial:null),r=route(graphs[chamber],requested,{...options,component:selected}),path=r.points,pi=PATHS.indexOf(pathName);if(options.septalStart&&!same(path[0],options.septalStart)){if(Math.sqrt(dist2(path[0],options.septalStart))>.22)throw Error('Septal bridge exceeds registered junction');path.unshift([...options.septalStart]);}if(path.length<2){const part=ellipsoid(mb,path[0],radius*1.8,color,chamber,pi,from);parts.push({name,chamber,guide:requested,points:path,parent,path:pathName,registration:r.registration,position:[...path[0]],part,travel:[from]});return path;}const part=mb.tube(path,{radius,endRadius:radius*.62,color,chamber,path:pi,from,to,steps:Math.max(2,Math.ceil(10/(path.length-1)))*(path.length-1),sides:6});parts.push({name,chamber,guide:requested,points:path,parent,path:pathName,registration:r.registration,part,travel:[from,to]});return path;};
 const nodeGuide=(name,requested,chamber,color,radius,pathName)=>guide(name,[requested[0]],chamber,color,radius,pathName,0,1,null,{component:graphs[chamber].endocardial});
 const bridgeGuide=(name,raTarget,laTarget,groove,color,radius,pathName)=>{
  const ra=graphs[0],la=graphs[1],raId=nearest(ra,raTarget,{outer:true}),laId=nearest(la,laTarget,{outer:true});
  const raPoint=ra.pos(raId),laPoint=la.pos(laId),points=[...route(ra,[raTarget,raPoint],{outer:true}).points,...groove,...route(la,[laPoint,laTarget],{outer:true}).points];
  const welded=[];for(const p of points)if(!welded.length||!same(welded.at(-1),p))welded.push([...p]);
  const pi=PATHS.indexOf(pathName),part=mb.tube(welded,{radius,endRadius:radius*.62,color,chamber:0,path:pi,from:.2,to:.7,steps:Math.max(14,welded.length*2),sides:6});
  parts.push({name,chamber:'RA-LA',guide:[raTarget,laTarget],points:welded,parent:null,path:pathName,registration:[Math.sqrt(dist2(raPoint,raTarget)),Math.sqrt(dist2(laPoint,laTarget))],part,sourceEndpoints:{ra:[...raPoint],la:[...laPoint]}});return welded;
 };
 const L=landmarks;
 const sa=nodeGuide('SA node',[L.sa],0,colors.gold,.010,'sa');L.sa.splice(0,3,...sa[0]);
 guide('atrial septal propagation',[L.sa,[-.83,.35,.08],[-.65,.12,.13],L.av],0,colors.gold,.006,'atria',0,.34);
 guide('right atrial propagation',[L.sa,[-1.02,.48,-.20],[-.78,.18,-.18],L.av],0,colors.gold,.005,'atria',0,.34);
 guide('Bachmann right approach',[L.sa,[-.86,.69,-.20]],0,colors.gold,.005,'bachmann',0,.2,null,{outer:true});
 bridgeGuide('Bachmann educational route',[-.86,.69,-.20],[.25,.35,-.14],[[-.72,.70,-.27],[-.45,.66,-.38],[-.15,.58,-.36]],colors.gold,.006,'bachmann');
 guide('Bachmann left extension',[[ .25,.35,-.14],[.28,.30,-.18],[.45,.02,-.22]],1,colors.gold,.004,'bachmann',.7,1,'Bachmann educational route',{outer:true});
 const av=nodeGuide('AV node',[L.av],0,colors.gold,.010,'av');L.av.splice(0,3,...av[0]);
 const hisPath=guide('His bundle',[L.av,[-.39,-.12,.10],L.his],2,colors.cyan,.007,'his',0,1,'AV node',{septalStart:L.av});
 L.his.splice(0,3,...hisPath.at(-1));
 const rightPath=guide('right bundle',[L.his,[-.28,-.34,.25],L.right],2,colors.cyan,.006,'right',.43,.62,'His bundle');
 L.right.splice(0,3,...rightPath.at(-1));
 const leftPath=guide('left bundle',[L.his,[-.12,-.30,.03],L.left],3,colors.violet,.006,'left',0,1,'His bundle',{septalStart:L.his});
 L.left.splice(0,3,...leftPath.at(-1));
 const rRoot=L.right,lRoot=L.left;
 const rBranches=[[-.58,-.78,.42],[-.28,-.86,.56],[-.02,-.73,.18],[-.48,-.43,.14]];rBranches.forEach((tip,i)=>guide('RV Purkinje branch '+i,[rRoot,[-.35,-.62,.30],tip],2,colors.cyan,i<2?.0035:.0025,'purkinje-right',.62,.92,'right'));
 const lBranches=[[-.28,-.86,-.18],[.12,-.92,-.22],[.43,-.72,.05],[.62,-.47,-.20],[-.08,-.52,.30]];lBranches.forEach((tip,i)=>guide('LV Purkinje branch '+i,[lRoot,[-.16,-.46,.03],tip],3,colors.violet,i<2?.0035:.0024,'purkinje-left',.62,.94,'left'));
 // Daughter origins are actual registered parent vertices, not guessed hints.
 const twigSpecs=[['RV Purkinje branch 0',.55,[-.60,-.72,.31]],['LV Purkinje branch 1',.68,[.22,-.96,-.15]],['LV Purkinje branch 2',.72,[.52,-.65,.12]],['LV Purkinje branch 4',.62,[-.18,-.57,.38]]];
 for(const [i,[parentName,fraction,tip]]of twigSpecs.entries()){const parent=parts.find(p=>p.name===parentName),origin=parent.points[Math.floor((parent.points.length-1)*fraction)];guide('Purkinje daughter twig '+i,[origin,tip],parent.chamber,parent.chamber===2?colors.cyan:colors.violet,.0015,parent.path,0,1,parentName);}
 const extras=[['retrograde',[L.av,[-.72,.18,.12],[-.86,.42,.04]],0,colors.gold,.004,.2,.5],['ectopic-atria',[[-.95,.12,.16],[-.76,.08,.12],L.av],0,colors.gold,.004,.1,.34],['atrial-focus',[[-.94,.20,.10],[-.90,.18,.10]],0,colors.gold,.006,.1,.2],['ventricular-focus',[[.72,-.75,.10]],3,colors.hot,.006,.1,.2],['myocardium-right',[[ -.28,-.48,.28],[-.35,-.72,.35],[-.53,-.92,.26]],2,colors.hot,.004,.1,.4],['myocardium-left',[[ -.05,-.40,.02],[.16,-.62,-.10],[.43,-.72,-.02]],3,colors.hot,.004,.1,.4],['escape',[L.his,[-.34,-.27,.12]],2,colors.cyan,.006,.4,.55],['transseptal',[[-.30,-.36,.18],[-.05,-.42,.08],[.18,-.43,.00]],3,colors.hot,.004,.4,.65]];for(const [name,p,c,col,r,f,t] of extras){if(['atrial-focus','ventricular-focus','escape'].includes(name))nodeGuide(name,[p[0]],c,col,r,name);else guide(name,p,c,col,r,name,f,t);}
 const loop=[];for(let i=0;i<9;i++){const a=i/8*Math.PI*2;loop.push([-.92+.12*Math.cos(a),.18+.16*Math.sin(a),.10]);}guide('flutter-loop',loop,0,colors.gold,.004,'flutter-loop',.1,.6);
 const finished=mb.finish();
 // Normalize each Purkinje arbor by physical distance from its common root.
 // Child travel starts at the rendered parent's attachment, not at zero.
 for(const pathName of ['purkinje-right','purkinje-left']){
  const arbor=parts.filter(p=>p.path===pathName),metrics=new Map();let maximum=0;
  for(const part of arbor){const rings=part.part.vertexCount/7,centers=[],lengths=[0];for(let r=0;r<rings;r++){const a=(part.part.vertexStart+r*7)*12,b=a+3*12;centers.push([0,1,2].map(k=>(finished.vertices[a+k]+finished.vertices[b+k])/2));if(r)lengths.push(lengths.at(-1)+Math.sqrt(dist2(centers[r],centers[r-1])));}
   let prefix=0;const parent=metrics.get(part.parent);if(parent){let best=0;for(let i=1;i<parent.centers.length;i++)if(dist2(parent.centers[i],centers[0])<dist2(parent.centers[best],centers[0]))best=i;prefix=parent.prefix+parent.lengths[best];if(Math.sqrt(dist2(parent.centers[best],centers[0]))>1e-4)throw Error('Purkinje child misses parent attachment');}
   metrics.set(part.name,{centers,lengths,prefix});maximum=Math.max(maximum,prefix+lengths.at(-1));
  }
  for(const part of arbor){const m=metrics.get(part.name);for(let r=0;r<m.centers.length;r++)for(let j=0;j<7;j++)finished.vertices[(part.part.vertexStart+r*7+j)*12+11]=(m.prefix+m.lengths[r])/maximum;part.travel=[m.prefix/maximum,(m.prefix+m.lengths.at(-1))/maximum];}
 }
 // Keep annotation coordinates owned by this network: a later preparation
 // registers the global guide hints again for a different source anatomy.
 // Vertex/index buffers and the fitted routes above are unchanged.
 return {...finished,landmarks:Object.fromEntries(Object.entries(L).map(([name,p])=>[name,p.slice()])),landmarkChambers,parts:parts.map(part=>({...part,guide:part.guide?.map(p=>p.slice())})),metadata:{kind:'fitted educational network',registration:'nearest endocardial-facing source vertices and compact welded graph routes; registration is anchor-to-source error, not final curve-to-surface error',notPatientMap:true}};
}

