// Educational passive tethering: cardiac roots follow the same continuous field,
// with progressively less displacement toward the fixed extracardiac vessels.
export function vesselAttachmentWeight(point,centers){
 const distance=Math.sqrt(Math.min(...centers.map(c=>point.reduce((s,v,i)=>s+(v-c[i])**2,0))));
 const t=Math.max(0,Math.min(1,(distance-.65)/1.5));
 return 1-t*t*(3-2*t);
}
export const VESSEL_MOTION_GLSL=`
void deformVessel(inout vec3 p,inout vec3 n){
 vec3 rest=p,restNormal=n;float distanceToHeart=1.e10;
 for(int c=0;c<4;c++)distanceToHeart=min(distanceToHeart,length(rest-uCenters[c]));
 float attachment=1.-smoothstep(.65,2.15,distanceToHeart);
 deformContinuous(p,n);p=mix(rest,p,attachment);n=normalize(mix(restNormal,n,attachment));
}`;

