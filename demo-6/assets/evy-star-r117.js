// A world-space stellar body, viewed through the original circular aperture.
// The window shader intersects actual rays with the body's spherical bounds;
// its attachment to the window never changes the centre or surface coordinates.
const CENTER=Object.freeze({x:-1.19,y:1.88,z:11.05}),RADIUS=.82;
const vertex=`
precision highp float;
attribute vec3 position;
attribute vec2 uv;
uniform mat4 world,worldViewProjection;
varying vec3 gatePoint;
varying vec2 texUV;
void main(){texUV=uv;gatePoint=(world*vec4(position,1.)).xyz;gl_Position=worldViewProjection*vec4(position,1.);}
`;
const fragment=`
precision highp float;
uniform vec3 eye,starCenter;
uniform float stellarRadius,clock;
uniform sampler2D backdrop;
varying vec3 gatePoint;
varying vec2 texUV;
float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float cloud(vec3 p){
 vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),
 mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.,1.,1.)),f.x),f.y),f.z);
}
void main(){
 vec3 ray=normalize(gatePoint-eye),v=starCenter-eye;
 float t=max(0.,dot(v,ray));
 vec3 delta=(eye+t*ray-starCenter)/stellarRadius;
 float d=length(delta);
 vec3 scene=texture2D(backdrop,texUV).rgb;
 float angle=atan(delta.y,delta.x);
 float ribbon=sin(14.*angle-1.6*clock+5.*d)*.5+.5;
 float shear=sin(23.*angle+.84*clock-7.*d)*.5+.5;
 float fall=exp(-max(0.,d-1.)*7.);
 float prominence=pow(max(0.,ribbon*shear),3.)*exp(-max(0.,d-1.)*4.6)*(1.-smoothstep(1.13,1.86,d));
 scene+=vec3(.95,.31,.095)*(fall*.29+prominence*.64)*(1.-smoothstep(1.26,2.10,d));
 if(d<=1.){
  vec3 n=delta-ray*sqrt(max(0.,1.-d*d));
  float f=clock*.16;
  vec3 p=n*8.2+vec3(f,-f*.56,f*.23);
  float ca=cloud(p),cb=cloud(n*31.7+vec3(-f*.7,f*1.14,0.));
  float grain=.68*ca+.32*cb;
  float limb=pow(max(0.,dot(n,-ray)),.52);
  float vein=smoothstep(.57,.84,grain+.10*sin(n.y*24.+n.x*17.+clock*1.12));
  vec3 copper=vec3(.93,.22,.043),gold=vec3(1.,.72,.29),cream=vec3(1.,.96,.68);
  vec3 body=mix(copper,gold,limb*.82);
  body=mix(body,cream,clamp(.17+limb*.33+vein*(.39+limb*.26),0.,1.));
  body*=.84+.16*grain;
  scene=mix(scene,body,1.-smoothstep(.992,1.,d));
 }
 gl_FragColor=vec4(clamp(scene,0.,1.),1.);
}
`;
export function mountEvyStar(stage,disc,texture,{Mesh,Shader,Vector}){
 const star=Mesh.CreateSphere('EvyStar_WorldBody',{diameter:2*RADIUS,segments:18},stage.scene);
 star.position.set(CENTER.x,CENTER.y,CENTER.z);
 star.isVisible=false;star.isPickable=false;
 const material=new Shader('EvyStar_ViewThroughPorthole',stage.scene,{vertexSource:vertex,fragmentSource:fragment},{
  attributes:['position','uv'],uniforms:['world','worldViewProjection','eye','starCenter','stellarRadius','clock'],samplers:['backdrop']
 });
 material.backFaceCulling=false;material.setTexture('backdrop',texture);
 material.setVector3('eye',new Vector(0,2,-8));material.setVector3('starCenter',star.position);
 material.setFloat('stellarRadius',RADIUS);material.setFloat('clock',0);
 // Keep the original material until the shader has compiled on this device.
 stage.__evyStar={star,material,texture,disc,ready:false};
}
export function tickEvyStar(stage,t,paintDebris){
 const v=stage.__evyStar;if(!v)return;
 paintDebris(v.texture,t);
 const eye=stage.camera.position;
 v.material.setVector3('eye',eye);v.material.setFloat('clock',t%3000);
 if(!v.ready&&v.material.isReady(v.disc)){v.disc.material=v.material;v.ready=true;}
}
