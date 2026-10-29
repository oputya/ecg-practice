// Optional screen-space depth shading, edge filtering and restrained light bloom.
// One reusable framebuffer; the economical preset bypasses this pass entirely.
const V=`#version 300 es
precision highp float;
out vec2 uv;
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));uv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
const F=`#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D colorMap,depthMap;
uniform vec2 texel;
uniform float aspect;
out vec4 frag;
float depthAt(vec2 p){float d=texture(depthMap,p).r;return .2*40./(40.+.1-(d*2.-1.)*(40.-.1));}
vec3 pointAt(vec2 p,float d){return vec3((p*2.-1.)*vec2(aspect,1.)*.3443276*d,-d);}
void main(){
 vec4 source=texture(colorMap,uv);if(source.a<.002){frag=source;return;}
 vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
 vec3 l=texture(colorMap,uv-dx).rgb,r=texture(colorMap,uv+dx).rgb,t=texture(colorMap,uv+dy).rgb,b=texture(colorMap,uv-dy).rgb;
 vec3 color=source.rgb;float edge=length(l-r)+length(t-b);color=mix(color,(l+r+t+b)*.25,smoothstep(.25,.8,edge)*.24);
 float d=depthAt(uv);vec3 position=pointAt(uv,d),normal=normalize(cross(dFdx(position),dFdy(position)));
 if(normal.z<0.)normal=-normal;
 float occ=0.;
 if(d<39.)for(int i=0;i<12;i++){
  float f=float(i),angle=f*2.39996323,rad=mix(4.,22.,(f+.5)/12.);
  vec2 p=uv+vec2(cos(angle),sin(angle))*texel*rad;
  float sd=depthAt(p);vec3 delta=pointAt(p,sd)-position;float distance=length(delta);
  occ+=max(0.,dot(normal,delta/max(distance,.0001))-.08)*(1.-smoothstep(.025,.30,distance));
 }
 color*=1.-min(.40,occ/12.*1.9);
 vec3 bloom=vec3(0.);
 for(int i=0;i<8;i++){
  float angle=float(i)*.78539816;vec2 off=vec2(cos(angle),sin(angle))*texel*7.;vec3 c=texture(colorMap,uv+off).rgb;
  bloom+=max(c-vec3(.75),vec3(0.));
 }
 color+=bloom*(.12/8.);
 float vignette=1.-.09*dot((uv-.5)*vec2(aspect,1.),(uv-.5)*vec2(aspect,1.));
 frag=vec4(color*vignette,source.a);
}`;
export class HeartPost{
 constructor(gl){
  this.gl=gl;const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;},v=shader(gl.VERTEX_SHADER,V),f=shader(gl.FRAGMENT_SHADER,F);
  this.program=gl.createProgram();gl.attachShader(this.program,v);gl.attachShader(this.program,f);gl.linkProgram(this.program);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));
  this.texel=gl.getUniformLocation(this.program,'texel');this.aspect=gl.getUniformLocation(this.program,'aspect');gl.useProgram(this.program);gl.uniform1i(gl.getUniformLocation(this.program,'colorMap'),0);gl.uniform1i(gl.getUniformLocation(this.program,'depthMap'),1);
 }
 begin(width,height){
  const gl=this.gl;if(this.width!==width||this.height!==height){this.clearTargets();this.width=width;this.height=height;this.fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
   const texture=(unit,internal,format,type)=>{const t=gl.createTexture();gl.activeTexture(unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,internal,width,height,0,format,type,null);return t;};
   this.color=texture(gl.TEXTURE0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.color,0);
   // Packed, sampleable depth-stencil is the WebGL2-compatible attachment pair.
   this.depth=texture(gl.TEXTURE1,gl.DEPTH24_STENCIL8,gl.DEPTH_STENCIL,gl.UNSIGNED_INT_24_8);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_STENCIL_ATTACHMENT,gl.TEXTURE_2D,this.depth,0);
   if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Недоступен буфер постобработки.');
  }else gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
  // Unbind sampled textures while they are render attachments.
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
 }
 finish(){const gl=this.gl;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.useProgram(this.program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.color);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.depth);gl.uniform2f(this.texel,1/this.width,1/this.height);gl.uniform1f(this.aspect,this.width/this.height);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);}
 clearTargets(){const gl=this.gl;if(this.fbo)gl.deleteFramebuffer(this.fbo);if(this.color)gl.deleteTexture(this.color);if(this.depth)gl.deleteTexture(this.depth);if(this.stencil)gl.deleteRenderbuffer(this.stencil);this.fbo=this.color=this.depth=this.stencil=null;}
 destroy(){this.clearTargets();this.gl.deleteProgram(this.program);}
}

