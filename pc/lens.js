// V11 camera pipeline. Process the main camera once, before the live mirrors
// and instrument overlays. Colour stays linear up to the final output pass.
(function(R,T){
'use strict';
const vertexShader=`
varying vec2 screenUV;
void main(){screenUV=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const fragmentShader=`
varying vec2 screenUV;
uniform sampler2D film,depthMap;
uniform mat4 invProj,proj,eye;
uniform vec2 pixel;
uniform float level,night,rain,motion,garage,mist,clock,focus;
vec3 scene(vec2 xy){return texture2D(film,clamp(xy,vec2(.001),vec2(.999))).rgb;}
vec3 locationAt(vec2 xy){
 float z=texture2D(depthMap,xy).x;
 vec4 v=invProj*vec4(vec3(xy,z)*2.-1.,1.);
 return v.xyz/v.w;
}
// Depth-buffer reflection rays. Reject offscreen samples and large depth
// discontinuities, leaving the road's existing planar reflection underneath.
vec4 traceWet(vec3 pos,vec3 n){
 vec3 dir=reflect(normalize(pos),n);
 vec3 march=pos+n*.08;
 float stride=.29;
 for(int i=0;i<18;i++){
   if(i>=11&&level<5.)break;
   stride*=1.21;march+=dir*stride;
   vec4 clip=proj*vec4(march,1.);
   if(clip.w<=0.)break;
   vec2 q=clip.xy/clip.w*.5+.5;
   vec2 edge=min(q,1.-q);
   if(min(edge.x,edge.y)<.006)break;
   float gap=locationAt(q).z-march.z;
   if(gap>.0&&gap<stride*1.4){
     return vec4(scene(q),smoothstep(.01,.15,min(edge.x,edge.y)));
   }
 }
 return vec4(0.);
}
vec3 shoulder(vec3 c){
 c=max(vec3(0.),c);
 return min(c,vec3(.64))+.36*(1.-exp(-max(c-.64,vec3(0.))*2.55));
}
void main(){
 vec2 p=screenUV;
 vec3 c=scene(p),v=locationAt(p);
 // Adaptive four-tap filter keeps lane paint, spokes and thin branches
 // legible after rendering to a non-multisampled HDR target.
 vec3 luminance=vec3(.2126,.7152,.0722);
 float edgeContrast=fwidth(dot(c,luminance));
 if(edgeContrast>.04){
   vec3 ax=scene(p+vec2(.68*pixel.x,0.))+scene(p-vec2(.68*pixel.x,0.));
   vec3 ay=scene(p+vec2(0.,.68*pixel.y))+scene(p-vec2(0.,.68*pixel.y));
   float horizontal=abs(dot(.5*ax-c,luminance));
   float vertical=abs(dot(.5*ay-c,luminance));
   float weight=clamp(vertical/(horizontal+vertical+.001),.29,.71);
   c=mix(c,.5*mix(ay,ax,weight),.52*smoothstep(.04,.19,edgeContrast));
 }
 float dist=-v.z;
 vec3 dx=dFdx(v),dy=dFdy(v);
 vec3 n=normalize(cross(dx,dy)+vec3(0.,0.,.00000005));
 vec3 nw=mat3(eye)*n;
 bool outdoors=dist>1.1;
 float t=clamp((dist-focus-1.3)*.22,0.,1.);
 float blur=garage*t;
 vec2 axis=(p-vec2(.5,.51));
 float vignette=dot(axis,axis);
 if(level>=2.&&outdoors){
   float ao=0.;
   vec3 glow=vec3(0.),soft=vec3(0.);
   float size=clamp(62./max(1.,dist),2.,12.);
   float samples=level>3.?8.:4.;
   for(int i=0;i<8;i++){
     if(float(i)>=samples)break;
     float a=float(i)*2.4;
     vec2 o=vec2(cos(a),sin(a))*pixel;
     vec3 diff=locationAt(p+o*size)-v;
     float l=length(diff);
     ao+=max(0.,dot(n,diff)/max(.001,l)-.08)*(1.-smoothstep(.04,1.3,l));
     vec3 light=scene(p+o*(2.5+float(i)*1.22));
     glow+=max(vec3(0.),light-.68);
     if(blur>0.)soft+=scene(p+o*(2.+float(i)*.56)*blur);
   }
   c*=1.-min(.41,.95*ao/samples);
   c=mix(c,soft/samples,blur*.82);
   c+=glow/samples*(.28+.86*night);
   if(level>=3.&&rain>.2&&nw.y>.88&&dist<42.&&dist>2.){
      vec4 hit=traceWet(v,n);
      c=mix(c,hit.rgb,hit.a*.32*rain*smoothstep(2.,12.,dist));
   }
   if(motion>.01){
     vec2 shift=axis*motion*.024*smoothstep(4.,13.,dist);
     c=c*.56+.11*(scene(p+shift)+scene(p-shift)+scene(p+shift*.47)+scene(p-shift*.47));
   }
 }
 if(mist>.02&&outdoors){
   // Integrate fog density along the visible portion of the ray.
   vec3 ray=mat3(eye)*normalize(v);
   float air=0.;
   for(int i=0;i<6;i++){
     vec3 pos=eye[3].xyz+ray*min(110.,dist)*(float(i)+.5)/6.;
     float flow=sin(pos.x*.18+clock*.24)*cos(pos.z*.104+.2*clock);
     air+=exp(-max(0.,pos.y-eye[3].y+2.3)*.18)*(.78+.22*flow);
   }
   float opacity=1.-exp(-air*.0013*min(dist,104.)*mist);
   c=mix(c,mix(vec3(.58,.68,.75),vec3(.09,.12,.17),night),opacity);
 }
 // Distant night sky, anchored to world direction, attenuated by rain.
 if(night>.32&&dist>185.&&garage<.01){
   vec3 d=normalize(mat3(eye)*v);
   vec2 sphere24=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)));
   vec2 cell24=sphere24*94.;
   float seed24=fract(sin(dot(floor(cell24),vec2(17.13,73.49)))*39213.17);
   float stars24=step(.974,seed24)*(1.-smoothstep(.0,.19,length(fract(cell24)-.5)));
   float moon24=length(d-normalize(vec3(.44,.279,-.84)));
   float light24=.58*stars24+.86*(1.-smoothstep(.016,.019,moon24))+.16*exp(-moon24*21.);
   c+=vec3(.76,.85,1.)*light24*night*night*smoothstep(.012,.16,d.y)*(1.-.92*rain);
 }
 float lum=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(lum),c,1.022);
 c*=mix(vec3(1.05,1.013,.982),vec3(.959,1.025,1.12),night);
 c=shoulder(c*(1.08+.14*night));
 c*=1.-.24*smoothstep(.105,.53,vignette);
 gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
}`;
class Lens{
 constructor(v){
   const r=v.renderer;
   this.capable=r.capabilities.isWebGL2;
   if(!this.capable)return;
   this.size=new T.Vector2();
   const hdr=r.extensions.has('EXT_color_buffer_float');
   this.target=new T.WebGLRenderTarget(1,1,{type:hdr?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)});
   this.scene=new T.Scene();this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
   const values={film:this.target.texture,depthMap:this.target.depthTexture,pixel:new T.Vector2(),
     proj:v.camera.projectionMatrix,invProj:v.camera.projectionMatrixInverse,eye:v.camera.matrixWorld,
     level:2,night:0,rain:0,garage:0,motion:0,clock:0,mist:0,focus:5};
   const uniforms=this.u=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]));
   this.scene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false})));
 }
 draw(v,g,time,garage){
   if(garage&&R.cup25?.studio)return R.cup25.studio(v,time);
   const r=v.renderer,c=v.camera;
   if(!this.capable||v.s.preset<2||v.res<.72){
     r.render(v.scene,c);return;
   }
   const u=this.u;
   r.getDrawingBufferSize(this.size);
   const {x,y}=this.size;
   this.target.setSize(x,y);
   u.pixel.value.set(1/x,1/y);
   u.night.value=g?.dark||0;
   u.level.value=v.s.preset;
   u.motion.value=R.clamp(((g?.v||0)-17)/48,0,1);
   u.clock.value=time;u.garage.value=garage?1:0;
   u.focus.value=c.position.distanceTo(v.hero.position);
   u.rain.value=g?Math.max(g.world15?.water22||0,g.wet?1:0):.8;
   u.mist.value=g?.sky===4?1:g?.wet?.34:.085;
   r.setRenderTarget(this.target);
   try{r.render(v.scene,c)}finally{r.setRenderTarget(null)}
   r.render(this.scene,this.cam);
 }
}
R.Lens=Lens;
})(RW,THREE);
