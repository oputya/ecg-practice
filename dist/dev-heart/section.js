// Hessian normal form: dot(normal, position) - offset = 0.
export function sectionPlane(yawDegrees,pitchDegrees,offset,reverse=false,out=new Float32Array(4)){
 const yaw=yawDegrees*Math.PI/180,pitch=pitchDegrees*Math.PI/180,s=reverse?-1:1;
 out[0]=Math.sin(yaw)*Math.cos(pitch)*s;out[1]=Math.sin(pitch)*s;out[2]=Math.cos(yaw)*Math.cos(pitch)*s;out[3]=offset*s;return out;
}

