import {extractPapillarySources,buildApparatusSection} from './apparatus-section.js';
import {createConductionGeometry} from './paths.js';
import {appendAccessoryPath} from './accessory-path.js';
import {createValveGeometry,VALVES} from './valves.js';
import {qualityBudget,PATHS} from './state.js';
import {regionalMotionWeight,createRegionalWeights,applyRegionalMotion,REGIONAL_MOTION_GLSL} from './regional-motion.js';
import {createLvWallField,createRvWallField} from './pathology.js';
import {createTissueModel,tissueOverlayAt} from './tissue-model.js';
import {dimensionsUnchanged,normalizeDimensions} from './dimensions.js';
import {createDimensionAssembly} from './dimension-assembly.js';
import {analyzeEndocardium} from './endocardium.js';
import {HeartPost} from './post.js';
import {sectionPlane} from './section.js';
import {buildSectionMesh} from './section-mesh.js';
import {deformBodyPositions,deformPosition,DEFORMATION_GLSL} from './deformation.js';
import {VESSEL_MOTION_GLSL} from './vessel-motion.js';
import {ELECTRICITY_GLSL} from './electricity.js';
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in float chamber;
layout(location=4) in float path;
layout(location=5) in float travel;
layout(location=6) in vec3 openPosition;
layout(location=7) in vec3 openNormal;
layout(location=8) in float tissueWeight;
uniform vec3 uPassiveDelta;
uniform mat4 uViewProjection;
uniform vec3 uCenters[4];
uniform vec4 uContraction;
uniform vec2 uJitter;
uniform float uTime,uInflate,uCap,uLayer,uGlow;
uniform float uActivity[${PATHS.length}];
uniform vec4 uCutPlane;
uniform float uValves[4];
out vec3 vPosition,vNormal,vColor,vRest;
out float vPath,vTravel,vChamber;
${DEFORMATION_GLSL}
${VESSEL_MOTION_GLSL}
${REGIONAL_MOTION_GLSL}
${ELECTRICITY_GLSL}
void main(){
 vec3 p=position,n=normal;
 if(path<=-2.){int valve=clamp(int(-path-2.+.1),0,3);float opening=clamp(uValves[valve],0.,1.);p=mix(position,openPosition,opening);vec3 blended=mix(normal,openNormal,opening);n=blended/max(length(blended),.0001);}
 vRest=p;vec3 restNormal=n;
 if(chamber>=0.)deformContinuous(p,n);else if(uLayer>.5&&uLayer<1.1)deformVessel(p,n);
 if(chamber>=0.||uLayer>.5&&uLayer<1.1)applyRegionalMotion(p,n,vRest,restNormal,tissueWeight,uPassiveDelta);
 if(uLayer>1.5){vec2 pulse=conductionPulse(clamp(int(path+.1),0,${PATHS.length-1}),travel);p+=n*(pulse.x*.018+max(pulse.x,pulse.y*.75)*uInflate);}else p+=n*uInflate;
 if(uCap>.5&&uCap<1.5){vec3 axis=abs(uCutPlane.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.);vec3 x=normalize(cross(uCutPlane.xyz,axis)),y=cross(uCutPlane.xyz,x);p=uCutPlane.xyz*uCutPlane.w+x*position.x+y*position.y;n=uCutPlane.xyz;}
 vPosition=p;vNormal=n;vColor=color;vPath=path;vTravel=travel;vChamber=chamber;
 gl_Position=uViewProjection*vec4(p,1.);
}`;
const FS=`#version 300 es
precision highp float;
in vec3 vPosition,vNormal,vColor,vRest;
in float vPath,vTravel,vChamber;
uniform vec3 uEye;
uniform float uActivity[${PATHS.length}];
uniform vec2 uJitter;
uniform float uLayer,uAlpha,uGlow,uTime,uCut,uCutScope,uCap;
uniform int uViewMode;
uniform vec4 uCutPlane;
out vec4 frag;
${ELECTRICITY_GLSL}
vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float noise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec3 a=vec3(127.1,311.7,74.7);float n000=fract(sin(dot(i,a))*43758.5453),n100=fract(sin(dot(i+vec3(1,0,0),a))*43758.5453),n010=fract(sin(dot(i+vec3(0,1,0),a))*43758.5453),n110=fract(sin(dot(i+vec3(1,1,0),a))*43758.5453),n001=fract(sin(dot(i+vec3(0,0,1),a))*43758.5453),n101=fract(sin(dot(i+vec3(1,0,1),a))*43758.5453),n011=fract(sin(dot(i+vec3(0,1,1),a))*43758.5453),n111=fract(sin(dot(i+vec3(1,1,1),a))*43758.5453);return mix(mix(mix(n000,n100,f.x),mix(n010,n110,f.x),f.y),mix(mix(n001,n101,f.x),mix(n011,n111,f.x),f.y),f.z);}
void main(){
 float outputAlpha=uAlpha;
 float sectionDistance=dot(uCutPlane.xyz,vPosition)-uCutPlane.w;
 if(uLayer>.5&&uLayer<1.1&&(vPosition.y>2.05||vPosition.y< -1.75||abs(vPosition.x)>1.85))discard;
 if(uCap<.5&&uCut>.5&&(uLayer<.5||uCutScope>.5&&uLayer<1.5)&&sectionDistance>0.)discard;
 vec3 N=normalize(vNormal);if(!gl_FrontFacing)N=-N;
 vec3 V=normalize(uEye-vPosition);
 if(uLayer>1.5){
  int id=clamp(int(vPath+.1),0,${PATHS.length-1});float progress=uActivity[id];
  bool irregular=((id==1||id==2)&&uJitter.x>.1)||((id==5||id==6||id==7||id==8)&&uJitter.y>.1);
  if(id>8&&progress<=.00001&&!irregular)discard;
  vec2 pulse=conductionPulse(id,vTravel);float head=pulse.x,tail=pulse.y,on=max(head,tail*.75);
  vec3 electric=mix(vColor,vec3(1.,.98,.78),.20);
  if(uGlow>.5){
   if(on<.012)discard;
   float radial=pow(max(abs(dot(N,V)),.025),uGlow>1.5?1.6:.75);
   float alpha=(uGlow>1.5?.38:.90)*on*radial;
   frag=vec4(mix(electric,vec3(1.),head*.55)*1.5,alpha);return;
  }
  float crackle=pow(.5+.5*sin(vTravel*245.-uTime*79.+float(id)*2.3),7.);
  float streak=tail*(.50+.50*crackle);
  vec3 carrier=pow(film(vColor*.38),vec3(1./2.2));
  vec3 lit=mix(electric,vec3(1.,1.,.96),max(head,streak*.8));
  frag=vec4(mix(carrier,lit,max(head,streak)),outputAlpha*mix(.64,1.,on));return;
 }
 // AV chordae use a deliberately quiet fibrous material; travel/path tags distinguish them from leaflets.
 bool avChord=uLayer>1.3&&uLayer<1.5&&vPath<=-2.&&vTravel<-.5;
 vec3 L=normalize(vec3(-2.4,3.5,4.5)),H=normalize(V+L);
 float nl=max(dot(N,L),0.),nv=max(abs(dot(N,V)),.045),nh=max(dot(N,H),0.);
 float organic=noise3(vRest*13.),fine=noise3(vRest*67.);
 // The epicardial surface benefits from restrained, tissue-scale variation:
 // broad mottling keeps it from reading as a uniformly painted shell, while
 // the directional grain is only a colour cue and never a fake relief layer.
 float outerMottle=noise3(vRest*vec3(3.7,5.1,4.3));
 float outerGrain=noise3(vRest*vec3(22.,8.,26.));
 float endocardial=uLayer<.5&&uCap<.5?clamp(vTravel,0.,1.):0.;
 float epicardial=(1.-smoothstep(.0,.5,uLayer))*(1.-endocardial)*(1.-step(.5,uCap));
 float footprint=length(fwidth(vRest)),detailFade=1.-smoothstep(.008,.045,footprint);
 // Small surface gradients follow the tissue rather than sliding through it.
 float tissue=uLayer<.5||uLayer>1.1?1.:.35;
 // Fully supported lining uses source geometry normals instead of pseudo-trabecular noise.
 float height=avChord?0.:(1.-endocardial)*(noise3(vRest*vec3(61.,18.,73.))*.0007+noise3(vRest*147.)*.00020)*detailFade*tissue;
 vec3 dpdx=dFdx(vPosition),dpdy=dFdy(vPosition),r1=cross(dpdy,N),r2=cross(N,dpdx);
 float determinant=dot(dpdx,r1);
 vec3 gradient=sign(determinant)*(dFdx(height)*r1+dFdy(height)*r2);
 N=normalize(max(abs(determinant),1.e-12)*N-gradient);
 nl=max(dot(N,L),0.);nv=max(abs(dot(N,V)),.045);nh=max(dot(N,H),0.);
 float rough=avChord?.88:uCap>.5?.62:uLayer>1.1?.48:mix(.32,.49,organic);rough=mix(rough,.34,endocardial);rough=mix(rough,.44,epicardial*.28);float a=rough*rough,a2=a*a,d=a2/(3.14159*pow(nh*nh*(a2-1.)+1.,2.));
 float k=pow(rough+1.,2.)/8.,g=(nv/(nv*(1.-k)+k))*(nl/(nl*(1.-k)+k));
 vec3 f=vec3(.038)+(1.-vec3(.038))*pow(1.-max(dot(H,V),0.),5.);
 vec3 spec=d*g*f/max(4.*nv*max(nl,.001),.001);
 if(avChord)spec*=.10;
 float fiber=noise3(vRest*vec3(46.,11.,57.));
 float footprintFade=1.-smoothstep(.02,.12,length(fwidth(vPosition)));
 vec3 base=avChord?vColor*(.86+.04*organic):vColor*(.88+.15*organic+(uLayer<.5?.055:0.)*(fiber-.5)*footprintFade);
 float mottled=clamp((outerMottle-.5)*.22+(outerGrain-.5)*.045,-.085,.085);
 base*=mix(vec3(1.),vec3(1.035,.965,.94),epicardial*(.5+max(mottled,0.)*.35));
 base*=1.+epicardial*mottled;
 if(uCap>.5)base=mix(vec3(.27,.064,.058),vColor,clamp(vTravel,0.,1.))*(.88+.22*organic+.09*(fine-.5));
 else if(uLayer<.5)base*=vec3(.76,1.12,.98);
 else if(uLayer<1.1&&vColor.r>vColor.b)base*=vec3(.88,.93,.94);
 base=mix(base,base*vec3(1.13,1.28,1.20),endocardial);
 vec3 diffuse=base*(.10+endocardial*.08+nl*.88+nv*.30);
 diffuse+=base*vec3(.60,.13,.09)*pow(max(dot(-N,L),0.),2.)*.55;
 float rim=pow(1.-nv,3.);
 vec3 fill=base*vec3(.18,.26,.35)*max(dot(N,normalize(vec3(3.,1.,-2.))),0.);
 // Broad wet sheen, kept off cut myocardium and semitransparent study overlays.
 float coat=avChord?0.:pow(nh,96.)*.055*nl*(uCap>.5?.15:1.);
 vec3 c=diffuse+fill+spec*nl*.8+vec3(coat)+vec3(.035,.075,.085)*rim*.25;
 // A shallow warm back-scatter cue suggests moist epicardium at grazing light
 // without outlining the silhouette or changing any anatomical boundaries.
 c+=base*vec3(.12,.026,.018)*pow(max(dot(-N,L),0.),1.35)*epicardial*.28;
 if(vChamber>=0.){float j=vChamber<1.5?uJitter.x:uJitter.y;c+=vec3(.18,.075,.025)*j*(.5+.5*sin(uTime*30.+vPosition.y*24.));}
 frag=vec4(pow(film(c*1.12),vec3(1./2.2)),outputAlpha);
}`;
// Stay clear of the look-at pole while allowing a near-axial view into valves.
const CAMERA_PITCH_LIMIT=1.42;
const clampPitch=value=>Math.max(-CAMERA_PITCH_LIMIT,Math.min(CAMERA_PITCH_LIMIT,value));
function viewProjection(out,eye,aspect,target){
 const il=1/Math.hypot(eye[0]-target[0],eye[1]-target[1],eye[2]-target[2]),zx=(eye[0]-target[0])*il,zy=(eye[1]-target[1])*il,zz=(eye[2]-target[2])*il;
 const ix=1/Math.hypot(zx,zz),xx=zz*ix,xz=-zx*ix,yx=zy*xz,yy=zz*xx-zx*xz,yz=-zy*xx;
 const f=1/Math.tan(38*Math.PI/360),A=(40+.1)/(.1-40),B=2*40*.1/(.1-40),tx=-(xx*eye[0]+xz*eye[2]),ty=-(yx*eye[0]+yy*eye[1]+yz*eye[2]),tz=-(zx*eye[0]+zy*eye[1]+zz*eye[2]);
 out[0]=f/aspect*xx;out[1]=f*yx;out[2]=A*zx;out[3]=-zx;out[4]=0;out[5]=f*yy;out[6]=A*zy;out[7]=-zy;out[8]=f/aspect*xz;out[9]=f*yz;out[10]=A*zz;out[11]=-zz;out[12]=f/aspect*tx;out[13]=f*ty;out[14]=A*tz+B;out[15]=-tz;
}
export const isRegionalTissueScenario=scenario=>scenario==='ischemia'||scenario==='injury'||scenario==='necrosis';
export class HeartRenderer{
 constructor(canvas,{quality='auto',onChange=()=>{},anatomy}={}){
  this.passiveDelta=new Float32Array(3);this.regionalFrame=null;this.baseAnatomy=anatomy;this.tissueScenario='normal';this.anatomy=anatomy;this.canvas=canvas;this.quality=quality;this.onChange=onChange;this.abort=new AbortController();this.matrix=new Float32Array(16);this.eye=new Float32Array(3);this.yaw=-.12;this.pitch=.05;this.distance=6.3;this.clearance=.12;this.cut=true;this.cutYaw=0;this.cutPitch=-8;this.cutOffset=.28;this.cutReverse=false;this.cutScope=true;this.cutPlane=new Float32Array(4);this.paths=true;this.viewMode='anatomy';this.dirty=true;this.lost=false;this.buffers=[];this.drawCalls=0;
  this.target=new Float32Array([0,.15,0]);this.focusedValve=null;
  const gl=this.gl=canvas.getContext('webgl2',{antialias:true,alpha:true,stencil:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'default'});
  if(!gl)throw Error('Для 3D нужен WebGL 2. Включите аппаратное ускорение браузера.');
  const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const error=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(error);}return s;};
  const v=shader(gl.VERTEX_SHADER,VS),f=shader(gl.FRAGMENT_SHADER,FS),program=this.program=gl.createProgram();gl.attachShader(program,v);gl.attachShader(program,f);gl.linkProgram(program);gl.deleteShader(v);gl.deleteShader(f);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  this.uniforms=Object.fromEntries(['PassiveDelta','ViewProjection','Centers','Contraction','Jitter','Time','Inflate','Eye','Activity','Layer','Alpha','Glow','Cut','CutScope','CutPlane','Valves','ViewMode','Cap'].map(n=>[n,gl.getUniformLocation(program,'u'+n)]));
  gl.useProgram(program);gl.uniform3fv(this.uniforms.Centers,anatomy.centers.flat());gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);this.build();
  try{this.post=new HeartPost(gl);}catch{this.post=null;}
  this.timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(this.timer)this.timerQuery=gl.createQuery();this.timerPending=false;this.gpuMs=null;
  let dragging=false,lastX=0,lastY=0;
  canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);},{signal:this.abort.signal});
  canvas.addEventListener('pointermove',e=>{if(!dragging)return;this.yaw+=(e.clientX-lastX)*.008;this.pitch=clampPitch(this.pitch+(e.clientY-lastY)*.006);lastX=e.clientX;lastY=e.clientY;this.invalidate();},{signal:this.abort.signal});
  const release=()=>{dragging=false;};canvas.addEventListener('pointerup',release,{signal:this.abort.signal});canvas.addEventListener('pointercancel',release,{signal:this.abort.signal});
  canvas.addEventListener('wheel',e=>{e.preventDefault();this.distance=Math.max(this.focusedValve===null?3.9:1.25,Math.min(9,this.distance+e.deltaY*.003));this.invalidate();},{passive:false,signal:this.abort.signal});
  canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key)){e.preventDefault();if(e.key==='Home')this.reset();else if(e.key==='ArrowLeft')this.yaw-=.12;else if(e.key==='ArrowRight')this.yaw+=.12;else this.pitch=clampPitch(this.pitch+(e.key==='ArrowUp'?-.08:.08));this.invalidate();}},{signal:this.abort.signal});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true;this.onChange('context-lost');},{signal:this.abort.signal});
  canvas.addEventListener('webglcontextrestored',()=>this.onChange('context-restored'),{signal:this.abort.signal});
  this.observer=new ResizeObserver(()=>this.invalidate());this.observer.observe(canvas);
 }
 invalidate(){this.dirty=true;this.onChange();}
 reset(){this.yaw=-.12;this.pitch=.05;this.distance=6.3;this.target.set([0,.15,0]);this.focusedValve=null;this.invalidate();}
 deformModelPosition(point,state,time,out=[0,0,0]){deformPosition(point,this.anatomy.centers,state,time,out);if(this.regionalFrame)applyRegionalMotion(point,out,this.passiveDelta,regionalMotionWeight(point,this.wallField,this.tissueScenario),out);return out;}
 setTissueScenario(scenario,options={},beforeApply=null){
  if(beforeApply!==null&&typeof beforeApply!=='function')throw new TypeError('beforeApply must be a function');
  const key=JSON.stringify(options);if(scenario===this.tissueScenario&&key===(this.tissueOptionsKey??'{}')){beforeApply?.(this.anatomy);return;}
  if(!['normal','lvh','rvh','ischemia','injury','necrosis'].includes(scenario))throw new RangeError('Unknown tissue model');
  for(const name of ['tissueSeverity','hypertrophySeverity'])if(options[name]!==undefined&&(!Number.isFinite(options[name])||options[name]<0||options[name]>1))throw new RangeError('Invalid tissue severity');
  if(options.territory!==undefined&&!['anterior','inferior','lateral'].includes(options.territory))throw new RangeError('Unknown teaching territory');
  if(options.hypertrophy!==undefined&&!['none','lvh','rvh'].includes(options.hypertrophy))throw new RangeError('Unknown hypertrophy model');
  if(options.accessory!==undefined&&!['none','left','right'].includes(options.accessory))throw new RangeError('Unknown accessory pathway');
  let source=this.baseAnatomy,compoundField=null,appliedScenario=scenario;
  const dimensions=normalizeDimensions(options.dimensions),hasDimensions=!dimensionsUnchanged(dimensions);
  if(hasDimensions){
   const hypertrophy=['lvh','rvh'].includes(scenario)?scenario:options.hypertrophy??'none',severity=options.hypertrophySeverity??1,geometryKey=JSON.stringify([dimensions,hypertrophy,severity,options.accessory??'none']);
   if(this.dimensionCache?.key!==geometryKey){
    let base=this.baseAnatomy;
    if(hypertrophy!=='none'&&severity>0){const wall=hypertrophy==='rvh'?(this.rvWallField??=createRvWallField(base)):(this.lvWallField??=createLvWallField(base));base=createTissueModel(base,{...wall,hypertrophySeverity:severity},hypertrophy);}
    const anatomy=createDimensionAssembly(base,dimensions,options.accessory??'none');
    this.dimensionCache={key:geometryKey,anatomy,field:isRegionalTissueScenario(scenario)?createLvWallField(anatomy):null};
   }
   source=this.dimensionCache.anatomy;
   if(isRegionalTissueScenario(scenario))compoundField=this.dimensionCache.field??=createLvWallField(source);else appliedScenario='normal';
  }else if(isRegionalTissueScenario(scenario)&&options.hypertrophy&&options.hypertrophy!=='none'&&(options.hypertrophySeverity??1)>0){
   // Compose in order: thicken the actual atlas wall, then measure that derived
   // wall for BOTH the colour and regional-motion masks. Sampling the original
   // wall after moving its boundaries would detach the two masks.
   const compoundKey=JSON.stringify([options.hypertrophy,options.hypertrophySeverity??1]);
   if(this.compoundTissueCache?.key!==compoundKey){
    const hypertrophyField=options.hypertrophy==='rvh'?(this.rvWallField??=createRvWallField(this.baseAnatomy)):(this.lvWallField??=createLvWallField(this.baseAnatomy));
    const anatomy=createTissueModel(this.baseAnatomy,{...hypertrophyField,hypertrophySeverity:options.hypertrophySeverity??1},options.hypertrophy);
    this.compoundTissueCache={key:compoundKey,anatomy,field:createLvWallField(anatomy)};
   }
   source=this.compoundTissueCache.anatomy;compoundField=this.compoundTissueCache.field;
  }
  let field=appliedScenario==='normal'?null:compoundField??(scenario==='rvh'?(this.rvWallField??=createRvWallField(this.baseAnatomy)):(this.lvWallField??=createLvWallField(this.baseAnatomy)));
  if(field&&Object.keys(options).length){
   field={...field,...options};
   if(options.territory){
    // Atlas axes: X towards anatomical left, Y superior, Z anterior. These are
    // broad teaching wall sectors, not measured coronary perfusion territories.
    const axis=field.axis,ref=Math.abs(axis[1])<.9?[0,1,0]:[1,0,0],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0),u=cross(axis,ref),length=Math.hypot(...u);
    u.forEach((v,i)=>u[i]=v/length);const w=cross(axis,u),direction={anterior:[0,0,1],inferior:[0,-1,0],lateral:[1,0,0]}[options.territory];field.sectorAngle=Math.atan2(dot(direction,w),dot(direction,u));
   }
  }
  const derived=createTissueModel(source,field,appliedScenario);beforeApply?.(derived);this.wallField=field;this.regionalFrame=null;this.passiveDelta.fill(0);this.anatomy=derived;this.accessorySide=options.accessory??'none';this.tissueScenario=scenario;this.tissueOptionsKey=key;this.sectionKey=null;this.endocardialAnalysis=null;this.build();this.invalidate();
 }
 setQuality(quality){this.quality=quality;this.invalidate();}
 setViewMode(mode){if(mode==='anatomy'||mode==='valves'||mode==='conduction'){if(mode!==this.viewMode&&this.focusedValve!==null)this.reset();this.viewMode=mode;this.invalidate();}}
 focusValve(index){const valve=VALVES[index];if(!valve)return;this.viewMode='valves';this.focusedValve=index;this.target.set(valve.center);this.yaw=Math.atan2(valve.normal[0],valve.normal[2]);this.pitch=clampPitch(Math.asin(valve.normal[1]/Math.hypot(...valve.normal)));this.distance=2.45;this.invalidate();}
 updateCamera(state,time,aspect){
  // A focused moving valve must stay under the orbit centre throughout systole.
  if(this.focusedValve!==null)this.deformModelPosition(VALVES[this.focusedValve].center,state,time,this.target);
  this.eye[0]=this.target[0]+this.distance*Math.sin(this.yaw)*Math.cos(this.pitch);this.eye[1]=this.target[1]+this.distance*Math.sin(this.pitch);this.eye[2]=this.target[2]+this.distance*Math.cos(this.yaw)*Math.cos(this.pitch);viewProjection(this.matrix,this.eye,aspect,this.target);
 }
 sectionPlane(){return sectionPlane(this.cutYaw,this.cutPitch,this.cutOffset,this.cutReverse,this.cutPlane);}
 updateSection(state,time){
  const plane=this.sectionPlane(),key=[this.cutScope,this.focusedValve,this.viewMode,...plane,...state.contraction,...state.jitter,state.jitter[0]||state.jitter[1]?time:0].join('/');if(key===this.sectionKey)return;this.sectionKey=key;
  const start=performance.now(),body=this.anatomy.meshes.body;this.sectionPositions=deformBodyPositions(body.vertices,this.anatomy.centers,state,time,this.sectionPositions,this.regionalFrame);
  const mesh=buildSectionMesh(body,plane,this.sectionPositions);if(this.wallField&&isRegionalTissueScenario(this.tissueScenario)){const point=[0,0,0],source=[0,0,0],mapped=[0,0,0];for(let i=0;i<mesh.vertices.length;i+=12){point[0]=mesh.vertices[i];point[1]=mesh.vertices[i+1];point[2]=mesh.vertices[i+2];source.splice(0,3,...point);for(let iteration=0;iteration<10;iteration++){this.deformModelPosition(source,state,time,mapped);for(let k=0;k<3;k++)source[k]+=point[k]-mapped[k];}this.deformModelPosition(source,state,time,mapped);if(Math.hypot(...point.map((v,k)=>v-mapped[k]))<.002){const overlay=tissueOverlayAt(source,this.wallField,this.tissueScenario);if(overlay){mesh.vertices.set(overlay.color,i+6);mesh.vertices[i+11]=overlay.weight;}}}}this.sectionDiagnostics={...mesh.diagnostics,buildMs:performance.now()-start};
  // An incomplete inner contour must never turn a chamber lumen into solid tissue.
  this.cap.count=mesh.diagnostics.openChainCount||mesh.diagnostics.ambiguousJunctionCount?0:mesh.indices.length;
  const apparatus=buildApparatusSection(this.apparatusSources,this.anatomy,state,time,plane,{cutScope:this.cutScope,focusedValve:this.focusedValve,viewMode:this.viewMode,regionalFrame:this.regionalFrame});
  this.sectionDiagnostics.apparatusFailedCount=apparatus.diagnostics.failedCount;
  this.apparatusCap.count=apparatus.indices.length;
  const gl=this.gl;
  for(const [buffer,data] of [[this.cap,mesh],[this.apparatusCap,apparatus]]){gl.bindVertexArray(buffer.vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer.vbo);gl.bufferData(gl.ARRAY_BUFFER,data.vertices,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer.ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.DYNAMIC_DRAW);}

 }
 build(){
  this.sectionKey=null;
  const gl=this.gl;this.clearBuffers();this.segments=this.quality==='low'?28:48;const capVertices=new Float32Array(4*12);[[-3.6,-3.6],[3.6,-3.6],[3.6,3.6],[-3.6,3.6]].forEach((p,i)=>capVertices.set([...p,0,0,0,1,.34,.055,.067,-1,-1,0],i*12));const analysis=this.endocardialAnalysis??=analyzeEndocardium(this.anatomy),lining=this.anatomy.meshes.body.vertices.slice();for(let i=0;i<analysis.masks.vertexMask.length;i++)lining[i*12+11]=analysis.masks.vertexMask[i]?analysis.masks.vertexConfidence[i]:0;const valveMesh=this.anatomy.dimensionModel?.valves??createValveGeometry(this.anatomy),conduction=this.anatomy.dimensionModel?.conduction??appendAccessoryPath(createConductionGeometry(this.anatomy),this.anatomy,this.accessorySide??'none');this.accessoryLandmark=conduction.accessoryLandmark??null;this.apparatusSources=extractPapillarySources(this.anatomy,valveMesh);for(const source of this.apparatusSources){source.regionalWeights=this.wallField&&isRegionalTissueScenario(this.tissueScenario)?createRegionalWeights(source.vertices,this.wallField,this.tissueScenario):new Float32Array(source.vertices.length/12);}const meshes={...this.anatomy.meshes,body:{...this.anatomy.meshes.body,vertices:lining},conduction,valves:valveMesh,cap:{vertices:capVertices,indices:new Uint32Array([0,1,2,0,2,3])},apparatusCap:{vertices:new Float32Array(),indices:new Uint32Array()}};this.triangles=0;this.bytes=0;
  for(const [name,mesh] of Object.entries(meshes)){
   const vao=gl.createVertexArray(),vbo=gl.createBuffer(),ibo=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
   const sizes=[3,3,3,1,1,1],offsets=[0,12,24,36,40,44];sizes.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,48,offsets[i]);});
   let regionalBuffer=null,regionalWeights=null;if(name==='cap'||name==='apparatusCap'){gl.disableVertexAttribArray(8);gl.vertexAttrib1f(8,0);}else{regionalWeights=this.wallField&&isRegionalTissueScenario(this.tissueScenario)?createRegionalWeights(mesh.vertices,this.wallField,this.tissueScenario):new Float32Array(mesh.vertices.length/12);regionalBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,regionalBuffer);gl.bufferData(gl.ARRAY_BUFFER,regionalWeights,gl.STATIC_DRAW);gl.enableVertexAttribArray(8);gl.vertexAttribPointer(8,1,gl.FLOAT,false,4,0);}
   let morphBuffer=null;if(name==='valves'){morphBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,morphBuffer);gl.bufferData(gl.ARRAY_BUFFER,mesh.morph,gl.STATIC_DRAW);gl.enableVertexAttribArray(6);gl.vertexAttribPointer(6,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(7);gl.vertexAttribPointer(7,3,gl.FLOAT,false,24,12);}
   this[name]={vao,vbo,ibo,morphBuffer,regionalBuffer,regionalWeights,count:mesh.indices.length,apparatus:mesh.apparatus,supplement:mesh.reconstructedPapillary?.part};this.buffers.push(this[name]);this.triangles+=mesh.indices.length/3;this.bytes+=mesh.vertices.byteLength+mesh.indices.byteLength+(mesh.morph?.byteLength??0)+(regionalWeights?.byteLength??0);
  }
 }
 clearBuffers(){for(const b of this.buffers){this.gl.deleteVertexArray(b.vao);this.gl.deleteBuffer(b.vbo);this.gl.deleteBuffer(b.ibo);if(b.morphBuffer)this.gl.deleteBuffer(b.morphBuffer);if(b.regionalBuffer)this.gl.deleteBuffer(b.regionalBuffer);}this.buffers=[];}
 render(state,time){
  if(this.lost)return false;
  const gl=this.gl,canvas=this.canvas;this.lastState=state;this.lastTime=time;this.drawCalls=0;this.passiveDelta.fill(0);this.regionalFrame=null;if(this.wallField&&isRegionalTissueScenario(this.tissueScenario)){if(state.contraction.some(v=>v!==0)||state.jitter.some(v=>v!==0)){const center=this.anatomy.centers[3];deformPosition(center,this.anatomy.centers,state,time,this.passiveDelta);for(let k=0;k<3;k++)this.passiveDelta[k]-=center[k];}this.regionalFrame={weights:this.body.regionalWeights,passiveDelta:this.passiveDelta};}const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),budget=qualityBudget(this.quality,w,h,devicePixelRatio);
  if(this.cut&&this.clearance<1&&this.viewMode==='anatomy')this.updateSection(state,time);
  if(this.timerPending&&gl.getQueryParameter(this.timerQuery,gl.QUERY_RESULT_AVAILABLE)){if(!gl.getParameter(this.timer.GPU_DISJOINT_EXT)){const ms=gl.getQueryParameter(this.timerQuery,gl.QUERY_RESULT)/1e6;this.gpuMs=this.gpuMs===null?ms:this.gpuMs*.8+ms*.2;}this.timerPending=false;}
  const timed=this.timer&&!this.timerPending;if(timed)gl.beginQuery(this.timer.TIME_ELAPSED_EXT,this.timerQuery);
  const width=Math.round(w*budget.ratio),height=Math.round(h*budget.ratio);if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
  this.updateCamera(state,time,w/h);
  let post=this.post&&this.quality!=='low';if(post){try{this.post.begin(width,height);}catch{this.post.destroy();this.post=null;post=false;gl.bindFramebuffer(gl.FRAMEBUFFER,null);}}else gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.viewport(0,0,width,height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);
  const U=this.uniforms;gl.uniform3fv(U.PassiveDelta,this.passiveDelta);gl.uniformMatrix4fv(U.ViewProjection,false,this.matrix);gl.uniform3fv(U.Eye,this.eye);gl.uniform4fv(U.Contraction,state.contraction);gl.uniform2fv(U.Jitter,state.jitter);gl.uniform1fv(U.Activity,state.activity);gl.uniform1fv(U.Valves,state.valves||new Float32Array([1,1,0,0]));gl.uniform1i(U.ViewMode,this.viewMode==='valves'?1:this.viewMode==='conduction'?2:0);gl.uniform1f(U.Time,time);gl.uniform1f(U.Inflate,0);gl.uniform1f(U.Glow,0);gl.uniform1f(U.Cut,this.cut?1:0);gl.uniform1f(U.CutScope,this.cutScope?1:0);gl.uniform4fv(U.CutPlane,this.sectionPlane());
  const draw=(mesh,layer,alpha,start=0,count=mesh.count)=>{gl.uniform1f(U.Layer,layer);gl.uniform1f(U.Alpha,alpha);gl.bindVertexArray(mesh.vao);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,start*4);this.drawCalls++;};
  gl.uniform1f(U.Cap,0);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.STENCIL_TEST);gl.colorMask(true,true,true,true);gl.stencilMask(255);gl.clearStencil(0);gl.clear(gl.STENCIL_BUFFER_BIT);
  const alpha=Math.min(1-this.clearance,this.viewMode==='anatomy'?1:.24);
  if(alpha>=.999)draw(this.body,0,1);
  const context=(mesh,layer,opacity,start=0,count=mesh.count)=>{gl.depthMask(opacity>.98);if(opacity<.999){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}else gl.disable(gl.BLEND);draw(mesh,layer,opacity,start,count);};
  context(this.vessels,1,this.viewMode==='anatomy'?1:.12);
  if(this.focusedValve===null)context(this.interior,1.2,this.viewMode==='conduction'?.16:1);
  else {
   // Papillary muscles are part of the selected AV apparatus, not ghost
   // context: making them transparent leaves apparently free chord roots.
   const valve=VALVES[this.focusedValve];
   for(const s of this.anatomy.metadata.structures)if(s.layer==='interior'){
    const selected=valve.kind==='av'&&s.chamber===valve.chamber;
    context(this.interior,1.2,selected?1:.18,s.indexStart,s.triangles*3);
   }
  }
  const drawTransparentBody=()=>{if(alpha>0&&alpha<.999){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.CULL_FACE);gl.cullFace(gl.FRONT);draw(this.body,0,alpha*.65);gl.cullFace(gl.BACK);gl.depthMask(alpha>.35);draw(this.body,0,alpha);gl.disable(gl.CULL_FACE);}};
  if(this.viewMode==='valves')drawTransparentBody();
  if(this.focusedValve===null)context(this.valves,1.35,this.viewMode==='conduction'?.18:1);else{const part=this.valves.apparatus[this.focusedValve];gl.disable(gl.BLEND);gl.depthMask(true);draw(this.valves,1.35,1,part.start,part.count);if(this.focusedValve===1&&this.valves.supplement){const p=this.valves.supplement;draw(this.valves,1.2,1,p.start,p.count);}}
  if(this.viewMode!=='valves')drawTransparentBody();
  // Camera-independent triangle/plane contours preserve real inner holes.
  if(this.cut&&(this.viewMode==='anatomy'||(this.cutScope&&this.viewMode==='valves'))){
   this.updateSection(state,time);
   // Exact coplanar caps receive one coverage per pixel, including buried roots.
   // Depth remains enabled; no plane offset or polygon offset is required.
   gl.enable(gl.STENCIL_TEST);gl.stencilMask(1);gl.stencilFunc(gl.EQUAL,0,1);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
   gl.uniform1f(U.Cap,2);
   if(this.apparatusCap.count){gl.disable(gl.BLEND);gl.depthMask(true);draw(this.apparatusCap,0,1);}
   if(this.viewMode==='anatomy'&&alpha>.001&&this.cap.count){gl.depthMask(alpha>.35);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);draw(this.cap,0,alpha);}
   gl.disable(gl.STENCIL_TEST);gl.stencilMask(255);gl.uniform1f(U.Cap,0);
  }

  if(this.paths&&this.viewMode!=='valves'){gl.enable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ZERO,gl.ONE);gl.uniform1f(U.Inflate,.070);gl.uniform1f(U.Glow,2);draw(this.conduction,2,1);gl.uniform1f(U.Inflate,.025);gl.uniform1f(U.Glow,1);draw(this.conduction,2,1);gl.uniform1f(U.Inflate,0);gl.uniform1f(U.Glow,0);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);draw(this.conduction,2,1);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);}
  gl.depthMask(true);gl.bindVertexArray(null);if(post)this.post.finish();if(timed){gl.endQuery(this.timer.TIME_ELAPSED_EXT);this.timerPending=true;}this.dirty=false;return true;
 }
 diagnostics(){return {triangles:this.triangles,geometryBytes:this.bytes,width:this.canvas.width,height:this.canvas.height,drawCalls:this.drawCalls+(this.post&&this.quality!=='low'?1:0),gpuMs:this.gpuMs,quality:this.quality,section:this.sectionDiagnostics,renderer:'WebGL 2',lost:this.lost};}
 project(point,chamber=-1){let [x,y,z]=point;if(chamber>=0&&this.lastState){[x,y,z]=this.deformModelPosition(point,this.lastState,this.lastTime||0);}const m=this.matrix,w=m[3]*x+m[7]*y+m[11]*z+m[15];return {x:((m[0]*x+m[4]*y+m[8]*z+m[12])/w*.5+.5)*this.canvas.clientWidth,y:(.5-(m[1]*x+m[5]*y+m[9]*z+m[13])/w*.5)*this.canvas.clientHeight,visible:w>0};}
 destroy(){this.observer.disconnect();this.abort.abort();this.clearBuffers();this.post?.destroy();if(this.timerQuery)this.gl.deleteQuery(this.timerQuery);this.gl.deleteProgram(this.program);this.gl.getExtension('WEBGL_lose_context')?.loseContext();}
}











