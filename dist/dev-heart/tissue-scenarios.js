// Explicit educational overlays; these are not diagnoses or tissue colours
// measured from an ECG. Injury does not necessarily imply necrosis.
// https://doi.org/10.1093/eurheartj/ehag101
export const TISSUE_SCENARIOS=Object.freeze({
 normal:Object.freeze({label:'Исходная анатомия',color:null}),
 ischemia:Object.freeze({label:'Ишемия · условная область',color:Object.freeze([.76,.48,.10])}),
 injury:Object.freeze({label:'Повреждение · условная область',color:Object.freeze([.75,.21,.13])}),
 necrosis:Object.freeze({label:'Некроз · условная область',color:Object.freeze([.43,.39,.35])}),
});
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const finite=x=>typeof x==='number'&&Number.isFinite(x);
export function tissueScenarioSample(wall,scenario='normal',options={}){
 if(!Object.hasOwn(TISSUE_SCENARIOS,scenario))throw new RangeError('Unknown tissue scenario');
 const severity=options.severity??.7,angle=options.angle??0,width=options.width??Math.PI/3,axial=options.axial??.5,height=options.height??.5,depth=options.depth??.65;
 if(![severity,angle,width,axial,height,depth].every(finite)||severity<0||severity>1||width<=0||width>Math.PI||height<=0||axial<0||axial>1||depth<0||depth>1)throw new RangeError('Invalid tissue scenario parameters');
 const untouched={weight:0,ischemic:0,injured:0,necrotic:0};
 if(scenario==='normal'||severity===0||!wall?.valid||![wall.angle,wall.axial,wall.wallDepth].every(finite))return untouched;
 // wallDepth runs from the blood/endocardial boundary (0) to epicardium (1).
 // Invalid or extra-myocardial samples must never paint neighbouring chambers.
 if(wall.wallDepth<0||wall.wallDepth>1)return untouched;
 const angularDistance=Math.abs(Math.atan2(Math.sin(wall.angle-angle),Math.cos(wall.angle-angle)));
 const territory=(1-smooth(angularDistance/width))*(1-smooth(Math.abs(wall.axial-axial)/(height*.5)));
 const transmural=depth===1?1:depth===0?0:1-smooth((wall.wallDepth-depth+.08)/.16);
 const weight=severity*territory*transmural;
 return {weight,ischemic:scenario==='ischemia'?weight:0,injured:scenario==='injury'?weight:0,necrotic:scenario==='necrosis'?weight:0};
}

