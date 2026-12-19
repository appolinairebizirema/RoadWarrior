// Shared lighting, sky and wet tarmac. All maps are generated on the device.
(function(R,T){
'use strict';
const rng=R.random(9701),pixels=new Uint8Array(256*256*4);
for(let i=0;i<pixels.length;i++)pixels[i]=rng()*256;
const grain=new T.DataTexture(pixels,256,256);
grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true;
grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipMapLinearFilter;grain.needsUpdate=true;
const env={...R.rig,sunY:{value:.116},flash:{value:0},traffic:{value:0},crossing:{value:-999},motion:{value:0},grain:{value:grain},hours:{value:0},wet:{value:0},sunset:{value:new T.Color()},
  upper:{value:new T.Color()},ridge:{value:null},sunX:{value:.34},head:{value:new T.Vector3()},
  mirror:{value:null},mirrorVP:{value:new T.Matrix4()},reflected:{value:0}};

// Cloud banks use the same camera direction for the road mirror and sky.
function atmosphere(){
 const mat=new T.ShaderMaterial({uniforms:env,depthWrite:false,depthTest:true,side:T.BackSide,
 vertexShader:`
   varying vec3 ray;
   void main(){
     ray=position;
     gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
     gl_Position.z=gl_Position.w;
   }`,
 fragmentShader:`
   uniform float dusk,hours,sunX,sunY,flash;
   uniform vec3 upper,sunset;
   uniform sampler2D grain,ridge;
   varying vec3 ray;
   float noise(vec2 p){return texture2D(grain,p*.00390625).g;}
   float clouds(vec2 p){
     return .44*noise(p)+.27*noise(p*2.04)+.16*noise(p*4.23)+.09*noise(p*8.06)+.04*noise(p*17.13);
   }
   void main(){
     vec3 d=normalize(ray);
     float h=max(.0,d.y);
     float x=atan(d.x,-d.z);
     float radial=length(vec2(x-sunX,d.y-sunY));
     vec3 sky=mix(sunset,upper,1.-exp(-h*6.7));
     vec3 light=vec3(1.,.45,.13);
     sky+=light*(.48*exp(-radial*6.)+.23*exp(-radial*25.));
     vec2 p=vec2(x*15.+hours*.063,41.*pow(h+.03,.67));
     float n=clouds(p+clouds(p*.65)*2.);
     float c=smoothstep(.38,.68,n)*smoothstep(.01,.18,h);
     vec3 bank=mix(vec3(.39,.23,.24),vec3(.042,.079,.151),smoothstep(.03,.32,h));
     bank+=light*exp(-radial*3.8)*max(0.,.68-n)*2.4;
     sky=mix(sky,bank,c*.90);
     float disc=1.-smoothstep(.011,.013,radial);
     sky+=vec3(1.,.85,.54)*(.75*disc+.73*exp(-radial*55.));
     vec3 moon=vec3(.005,.015,.046)+vec3(.09,.095,.2)*exp(-h*6.);
     moon+=.06*vec3(.56,.77,1.)*exp(-length(vec2(x+.08,h-.32))*7.);
     moon+=smoothstep(.991,.999,texture2D(grain,vec2(x,h)*.59).r)*.29;
     sky=mix(sky,moon*(1.-.63*c),dusk);
     vec4 hills=texture2D(ridge,vec2(.5+x*.315,clamp(.12+d.y*2.82,.0,1.)));
     sky+=vec3(.45,.6,.78)*flash;
     sky=mix(sky,hills.rgb*(1.-.68*dusk),hills.a);
     gl_FragColor=vec4(sky,1.);
     #include <encodings_fragment>
   }`});
 const sky=new T.Mesh(new T.SphereGeometry(220,32,20),mat);
 sky.renderOrder=100;sky.frustumCulled=false;return sky;
}
const paving=new T.ShaderMaterial({uniforms:env,side:T.DoubleSide,vertexShader:`
 varying vec3 world;
 varying vec2 lane;
 varying vec4 mr;
 uniform mat4 mirrorVP;
 void main(){
   world=(modelMatrix*vec4(position,1.)).xyz;
   mr=mirrorVP*vec4(world,1.);
   lane=vec2((uv.x-.5)*16.,-world.z);
   gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
 fragmentShader:`
 uniform sampler2D grain,mirror;
 uniform float wet,reflected,dusk,range,traffic,crossing,motion;
 uniform vec3 head,haze;
 varying vec3 world;
 varying vec2 lane;
 varying vec4 mr;
 float line(float x,float w){return 1.-smoothstep(w-.014,w+.014,abs(x));}
 void main(){
   float x=lane.x,z=lane.y;
   float dx=abs(x);
   vec3 view=cameraPosition-world;
   float dist=length(view);
   vec4 grit=texture2D(grain,lane*.24);
   vec4 dust=texture2D(grain,lane*vec2(.022,.085));
   vec4 patches=texture2D(grain,lane*.0025);
   // Speed-dependent anisotropic grain, clear lane paint and water channels.
   vec4 streak=texture2D(grain,lane*vec2(.29,.014));
   grit=mix(grit,streak,motion*.63);
   float rut=abs(abs(mod(x,3.8)-1.9)-.87);
   float tire=1.-smoothstep(.08,.396,rut);
   float salt=grit.r*.46+dust.r*.37+grit.g*.17;
   float puddle=smoothstep(.23,.8,patches.r*.73+dust.a*.27);
   float gloss=wet*(.38+.41*puddle+.13*tire);
   vec3 tar=vec3(.044,.055,.076)*(.22+salt*1.31+.29*patches.g-.19*tire);
   float lamps=mod(z+12.,24.)-12.;
   float pool=exp(-pow(abs(dx-5.98)*.38,2.)-lamps*lamps*.026);
   tar*=1.-.53*dusk;
   tar+=vec3(.14,.076,.029)*pool*(.52+.56*salt);
   float gap=mod(z,12.);
   float marking=max(line(dx-7.56,.069),line(min(dx,abs(dx-3.8)),.077)*step(gap,4.));
   float edge=line(dx-7.78,.044);
   tar=mix(tar,vec3(.51,.559,.582),marking*(.6+.37*salt));
   tar=mix(tar,vec3(.78,.372,.027),edge*(.6+.4*salt));
   float median=abs(x+3.8);
   if(traffic>.5 && median<.26){
     tar=mix(vec3(.039,.037,.035),vec3(.99,.51,.028),line(median-.115,.049));
   }
   float stripe=1.-smoothstep(1.46,1.51,abs(z-crossing));
   float walk=max(stripe*step(.34,fract((x+.05)*1.23)),line(z-crossing+3.6,.165));
   tar=mix(tar,vec3(.64,.72,.76),walk*step(dx,7.42)*(.74+grit.r*.24));
   // Project nearby lamps, façades and vehicles onto the tangent plane.
   vec3 image=vec3(.078,.13,.205)+vec3(.55,.295,.06)*pool;
   if(reflected>.5&&mr.w>0.){
     vec2 st=mr.xy/mr.w*.5+.5;
     vec2 warp=vec2((grit.g-.5)*.008,(dust.b-.5)*.047+(grit.a-.5)*.059)*(.53+1.-puddle);
     vec2 offset=vec2(0.,.009+.013*dust.r);
     vec3 sampleA=texture2D(mirror,st+warp).rgb;
     vec3 sampleB=texture2D(mirror,st+warp+offset).rgb;
     vec3 sampleC=texture2D(mirror,st+warp-offset).rgb;
     float mask=smoothstep(.0,.13,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
     image=mix(image,.52*sampleA+.24*(sampleB+sampleC),mask);
   }
   float fresnel=pow(1.-clamp(abs(view.y)/dist,.0,1.),3.);
   vec3 color=tar*(1.-.57*gloss*(1.-.65*marking))+image*gloss*(.37+.59*fresnel)*(1.15-.48*marking);
   // Elliptical headlight falloff follows the vehicle, even on dry tracks.
   float ahead=z-head.y;
   float along=abs(x-head.x);
   float reach=8.+clamp(head.z-2.,0.,3.)*5.;float beam=exp(-.022*(ahead-reach)*(ahead-reach)-.54*pow(abs(along-1.19),2.));
   color+=vec3(.076,.103,.132)*head.z*beam*(.71+salt)*smoothstep(1.55,3.1,ahead);
   float lampThrow=exp(-pow(abs(x-head.x-.75)*.6,2.)-pow(abs(ahead-.3)*.33,2.));
   color*=1.-lampThrow*.52*(1.-dusk*.8);
   color+=vec3(.135,.019,.005)*exp(-pow(abs(along-.59)*1.95,2.)-pow(abs(ahead+3.25)*.58,2.))*wet;
   color*=.82+.36*grit.b;
   color=mix(color,haze,smoothstep(range*.12,range,dist));
   gl_FragColor=vec4(color,1.);
   #include <encodings_fragment>
 }`});

class Weather {
 constructor(scene,camera){
   camera.layers.enable(1);
   scene.add(atmosphere());
   this.camera=new T.PerspectiveCamera();
   this.normal=new T.Vector3();this.direction=new T.Vector3();this.point=new T.Vector3();
   this.target=null;this.flip=0;
 }
 setTrack(t,ridge){
   env.ridge.value=ridge;
   env.wet.value=t[2]==='rain'?1:t[2]==='mist'?.53:t[2]==='snow'?.29:0;
   env.sunset.value.set(t[0]==='Kigali'?0xfba689:t[4]);
   env.upper.value.set(t[0]==='Kigali'?0x214580:t[3]);
   env.sunX.value=Math.atan(R.slope(0,t))-.114;
   this.flip=0;
 }
 light(view,z,x,time,menu,g){
   env.traffic.value=view.s.twoWay?1:0;
   env.crossing.value=g&&g.signal&&!g.city?g.signal.at:-999;
   env.motion.value=g?Math.min(1,g.v/75):0;
   const t=view.track,fog=view.scene.fog;
   // Gradually fade through twilight instead of switching skyboxes.
   const p=z%2500,fade=R.clamp(Math.min(p-870,2430-p)/420,0,1);
   const d=menu?0:g?.dark??(g?.lesson?.night?1:fade*fade*(3-2*fade));
   env.wet.value=g?.sky?(g.wet?.92:g.sky===4?.36:.03):t[2]==='rain'?1:t[2]==='mist'?.53:t[2]==='snow'?.29:0;
   env.flash.value=g?.stormFlash||0;
   env.sunY.value=menu?.116:g?.s?.period===1?.42:.056+.31*(1-d);
   if(g?.sky===4){fog.far=Math.min(79,fog.far);fog.near=6}
   else if(!g?.city)fog.near=31;
   env.upper.value.set(g?.wet?0x384861:g?.sky===4?0x9aabb5:t[0]==='Kigali'?0x305ea4:t[3]);
   env.dusk.value=d;env.hours.value=time;
   env.head.value.set(x,z,menu||g?.lights===false?0:(g?.high?2.5:1)*(.64+d*1.66));
   view.sun.intensity=(1-d)*(g?.wet?.68:1.19)+.23+env.flash.value*3.8;
   view.skyLight.intensity=.88-.46*d;
   view.rim.intensity=.49+.18*d;
   fog.color.set(g?.sky===4?0xb8c7cc:t[2]==='mist'?0xc1d3d9:t[1]==='neon'?0x655181:t[2]==='rain'?0x7f7691:0xa9b5c2);
   fog.color.lerp(nightFog,d);
   env.haze.value.copy(fog.color);env.range.value=fog.far;
 }
 draw(view,z,y,menu,city){
   const q=view.s.quality,c=view.camera,r=view.renderer,plane=this.normal,cam=this.camera;
   const live=env.wet.value>.3&&q>0&&(menu||view.res>.72);
   env.reflected.value=live?1:0;
   if(!live)return;
   const w=[0,180,260,386][q],h=Math.min(816,Math.round(w/c.aspect));
   if(!this.target)this.target=new T.WebGLRenderTarget(w,h);
   if(this.target.width!==w||this.target.height!==h){this.target.setSize(w,h);this.flip=0}
   // On medium, re-use the projected texture between mirror updates.
   if(this.flip++%2===1&&(menu||q===1))return;
   const t=view.track;
   plane.set(0,1,(R.roadY(z+3,t)-R.roadY(z-3,t))/6).normalize();
   this.point.set(0,y,-z);
   if(city){
     const h=R.city.altitude,x=city.x;
     this.point.x=x;
     plane.set((h(x-2,z)-h(x+2,z))*.25,1,(h(x,z+2)-h(x,z-2))*.25).normalize();
   }
   cam.position.copy(c.position).sub(this.point).reflect(plane).add(this.point);
   c.getWorldDirection(this.direction).reflect(plane);
   cam.up.set(0,1,0).applyQuaternion(c.quaternion).reflect(plane).negate();
   cam.lookAt(this.direction.add(cam.position));
   cam.aspect=c.aspect;cam.fov=c.fov+4;cam.far=c.far;cam.updateProjectionMatrix();cam.updateMatrixWorld();
   env.mirrorVP.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
   const was=view.rain.visible;view.rain.visible=false;
   const target=r.getRenderTarget();
   try{r.setRenderTarget(this.target);r.render(view.scene,cam)}
   finally{r.setRenderTarget(target);view.rain.visible=was}
   env.mirror.value=this.target.texture;
 }
}
const nightFog=new T.Color(0x182941);
Object.assign(R,{Weather,paving});
})(RW,THREE);
