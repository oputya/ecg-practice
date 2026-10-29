// Purely visual emphasis. Progress comes from the existing ECG-driven paths;
// no extra beat clock or impulse is created by this shader.
export const ELECTRICITY_GLSL=`
vec2 conductionPulse(int id,float travel){
 float progress=uActivity[id];
 bool node=id==0||id==3||id==11||id==12||id==15;
 bool irregular=((id==1||id==2)&&uJitter.x>.1)||((id==5||id==6||id==7||id==8)&&uJitter.y>.1);
 float head=0.,tail=0.;
 if(progress>.00001){
  head=node?1.:exp(-pow((travel-progress)*24.,2.));
  tail=node?1.:exp(-max(0.,progress-travel)*8.)*(1.-smoothstep(progress-.012,progress+.012,travel));
 }
 if(irregular){float spark=pow(.5+.5*sin(travel*83.-uTime*47.+float(id)*1.7),6.);head=max(head,.35+.65*spark);tail=max(tail,.5);}
 return vec2(head,tail);
}`;


