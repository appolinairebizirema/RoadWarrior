// WebGL1 can use the base lighting. The depth atlas is rendered only on WebGL2.
const illumination=`
uniform mat4 lightFromWorld;
uniform sampler2D sunDepth;
uniform float shadowWeight,shadowPixel;
uniform vec3 beamOrigin,beamAxis,sunAxis;
uniform float beamPower;
float shadeAt(vec3 pos){
 if(shadowWeight<.01)return 1.;
 vec3 q=(lightFromWorld*vec4(pos,1.)).xyz*.5+.5;
 float blend=smoothstep(.0,.13,min(.5-abs(q.x-.5),.5-abs(q.y-.5)));
 if(blend<=.0||q.z>=1.||q.z<=.0)return 1.;
 float sum=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   float z=texture2D(sunDepth,q.xy+vec2(float(i),float(j))*shadowPixel).x;
   sum+=step(z+.00055,q.z);
 }
 return 1.-blend*sum*shadowWeight/9.;
}
vec3 streetBeam(vec3 w){
 vec3 rel=w-beamOrigin;
 float along=dot(beamAxis,rel);
 float x=abs(dot(rel,vec3(beamAxis.z,0.,-beamAxis.x)));
 float y=rel.y+.046*along;
 float cone=1.-smoothstep(.005,.45,abs(x-.86)/max(1.,along));
 float rise=1.-smoothstep(.015,.168,abs(y)/max(1.,along));
 return vec3(.64,.79,1.)*beamPower*cone*rise*smoothstep(1.,3.2,along)/(1.+.005*along*along);
}`;
const roadway=`
uniform float brakeLevel,surfaceWater;
float roadHash(vec2 p){return fract(sin(dot(p,vec2(152.341,18.643)))*4537.87);}
vec3 enrich(vec3 paint,vec3 w,float across,float along,float grit,float water){
 // Local asphalt repairs, worn chip seal, meandering fissures and tyre tracks.
 vec2 cell=floor(vec2(across*.31,along*.094));
 float seed=roadHash(cell);
 vec2 st=fract(vec2(across*.31,along*.094))-.5;
 float patchGap=length(st*vec2(1.1,2.45))+.18*(grit-.5);
 float repaired=(1.-smoothstep(.34,.385,patchGap))*step(.86,seed);
 float hole=(1.-smoothstep(.11,.15,patchGap))*step(.946,seed);
 float fissure=abs(st.x+.092*sin(along*6.2)+.11*sin(along*1.2)+.04*(grit-.5));
 float split=(1.-smoothstep(.001,.012,fissure))*(1.-smoothstep(.1,.43,abs(st.y)))*step(.68,seed);
 float wear=step(.22,grit)*.17+.83;
 vec3 road=paint*wear*(1.-.28*repaired-.48*hole-.49*split);
 float rut=abs(abs(mod(across,3.8)-1.9)-.852);
 road*=1.-.122*(1.-smoothstep(.06,.31,rut));
 road=mix(road,vec3(.057,.092,.135),hole*water*.68);
 vec3 rel=w-beamOrigin;
 float rear=-dot(beamAxis,rel);
 float side=abs(dot(vec3(beamAxis.z,0.,-beamAxis.x),rel));
 road+=vec3(.61,.017,.001)*brakeLevel*exp(-1.22*abs(rear-3.)-1.63*abs(side-.82))*(.3+.96*surfaceWater);
 return road*shadeAt(w)+streetBeam(w)*.46;
}`;
export default function surfaces(patch){
 patch('js/models.js',
  ['const rig={dusk:',`const rig={sunDepth:{value:null},lightFromWorld:{value:new T.Matrix4()},shadowWeight:{value:0},shadowPixel:{value:.001},
  beamOrigin:{value:new T.Vector3()},beamAxis:{value:new T.Vector3()},beamPower:{value:0},sunAxis:{value:new T.Vector3(-.5,.77,-.37)},
  brakeLevel:{value:0},surfaceWater:{value:0},probeMap:{value:null},probeMix:{value:0},dusk:`],
  ['uniform sampler2D studio;',`uniform samplerCube probeMap;
    uniform float probeMix;
    ${illumination}
    uniform sampler2D studio;`],
  ['vec3 env=texture2D(studio,uv).rgb;',`vec3 env=texture2D(studio,uv).rgb;
    if(probeMix>.0)env=mix(env,textureCube(probeMap,r).rgb,probeMix);`],
  ['vec3 l=normalize(vec3(-.62,.86,-.43));','vec3 l=sunAxis;'],
  ['float fog=smoothstep(range*.16',`// Dual layer paint response with a GGX specular lobe and grazing clear coat.
    vec3 V=normalize(cameraPosition-P);
    vec3 H=normalize(V+l);
    float NoH=max(dot(n,H),0.),NoV=max(dot(n,V),.015);
    float a=.175;
    float den=NoH*NoH*(a*a-1.)+1.;
    float D=a*a/(3.14159*den*den);
    float F=.042+.958*pow(1.-max(0.,dot(V,H)),5.);
    float G=NoV/(NoV*.86+.14)*key/(key*.86+.14);
    finish+=vec3(1.,.88,.73)*min(1.4,D*F*G/(4.*NoV+.01))*(1.-dusk);
    finish=finish*(.68+.32*shadeAt(P))+streetBeam(P)*.34;
    float fog=smoothstep(range*.16`]);
 patch('js/concept.js',
  ['pattern:{value:pattern},wear:', 'pattern:{value:pattern},mud:{value:0},wear:'],
  ['float wear,pattern;','float wear,pattern,mud;'],
  ['float scuff=sin',`#ifndef GLAZING
     float spatter=fract(sin(dot(floor(local.xy*229.)+floor(local.zz*153.),vec2(34.1,51.7)))*725.5);
     float grime=clamp((1.-smoothstep(.18,.82,local.y))*(.32+.84*spatter)*mud,0.,1.);
     finish=mix(finish,vec3(.138,.068,.031)*(.58+.42*spatter),grime);
     #endif
     float scuff=sin`],
  ['const mesh=new T.Mesh(panels(geometry,id,part),mats[kind]);','const mesh=new T.Mesh(panels(geometry,id,part),mats[kind]);mesh.name=kind;']);
 patch('js/landscape.js',
  ['uniform float range,dusk;',illumination+'\n uniform float range,dusk;'],
  ['col*=.66+.31*abs(n.z);',`col*=.61+.34*abs(n.z);
   float bands=smoothstep(.0,.08,coord.y);
   vec3 sheen=vec3(.052,.084,.124)*win*max(0.,sin(p.y*.18+.7))*max(0.,1.-dusk);
   col=(col+sheen)*(.73+.27*bands)*(.65+.35*shadeAt(p))+streetBeam(p)*.52;`]);
 patch('js/optics.js', ['uniform sampler2D grain,mirror;',illumination+roadway+'\n uniform sampler2D grain,mirror;'],
   ['color*=.82+.36*grit.b;', 'color=enrich(color,world,x,z,grit.b,wet);']);
 patch('js/cityview.js', ['uniform sampler2D grain,mirror;',illumination+roadway+'\n uniform sampler2D grain,mirror;'],
  ['col=tar+refl*(.11+.39*grazing*grazing)*(.39+grit.r*.67);',
   `float pooling=smoothstep(.28,.65,grit.g*.79+noise.r*.21);
     float gloss=surfaceWater*(.32+.68*pooling);
     col=tar*(1.-.48*gloss)+refl*(.04+.64*grazing*grazing)*gloss;
     float lengthwise=d.x<d.y?p.y:p.x;
     col=enrich(col,world,side,lengthwise,noise.g,surfaceWater);
     vec2 lamp=vec2(side-6.66,mod(lengthwise+12.,28.)-14.);
     col+=vec3(.24,.104,.038)*dusk*exp(-dot(lamp*vec2(.38,.19),lamp*vec2(.38,.19)));`],
   ['if(street<.24)col*=.55;','if(street<.24)col*=.55;col=col*shadeAt(world)+streetBeam(world);'],
   ['col=mix(col,haze,smoothstep(.32*range,range,dist));','if(street>=4.8&&park>=1.1)col*=shadeAt(world);col=mix(col,haze,smoothstep(.32*range,range,dist));']);
}
