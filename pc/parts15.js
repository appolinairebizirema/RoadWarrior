// Split the original indexed surfaces into independent pivots, keeping UVs and normal maps.
(function(R,T){
const axles=[[-.281,.28],[-.315,.273],[-.319,.275],[-.273,.315],[-.322,.344],[-.302,.301],[-.308,.281],[-.277,.32],[-.278,.322],[-.3,.288],[-.313,.285],[-.321,.241]];
R.split15=function(body,id,len,mesh,rims=0){
 const u=body.userData,geo=mesh.geometry,pos=geo.attributes.position,idx=geo.index.array;
 u.finish15={value:new T.Vector3(0,1,0)};
 // Side profiles measured on each centered Mint body, in a 234 x 112 reference frame.
 // bottom front, top front, top rear, bottom rear, belt line, header, B pillar, C pillar
 const [lo,hi,end,tail,belt,top,pillar,post]=[
   [91,118,148,175,40,11,136,-20],[77,104,210,222,38,12,169,215],
   [79,107,158,177,39,11,136,-20],[82,109,140,167,43,12,161,-20],
   [48,64,207,211,46,16,123,-20],[95,120,146,164,36,11,161,-20],
   [76,106,157,187,40,11,137,-20],[84,111,136,166,38,11,153,-20],
   [62,105,132,161,38,10,151,-20],[78,106,160,193,36,12,135,169],
   [75,100,203,219,40,12,172,215],[78,99,199,207,43,11,166,213]
 ][id];
 geo.computeBoundingBox();
 const size=geo.boundingBox.getSize(new T.Vector3());
 const dye=mesh.material.color.clone();mesh.material.color.setHex(0xffffff);
 const wheelZ=axles[id].map(k=>k*len);
 u.surface17={
   size17:{value:size}, profile17:{value:new T.Vector4(lo,hi,end,tail)},
   trim17:{value:new T.Vector4(belt,top,pillar,post)},
   axle17:{value:new T.Vector3(...wheelZ,[.335,.405,.362,.356,.338,.37,.358,.355,.349,.387,.397,.39][id])},
   color17:{value:dye},coat17:{value:new T.Vector3(mesh.material.userData.customPaint?1:0,0,0)}
 };
 const paneMask=`
     vec3 coord17=shell15/size17;
     float sx17=120.+234.*coord17.z;
     float sy17=117.-112.*coord17.y;
     float side17=smoothstep(.295,.365,abs(coord17.x));
     float ht17=clamp((trim17.x-sy17)/(trim17.x-trim17.y),0.,1.);
     float front17=mix(profile17.x,profile17.y,ht17);
     float rear17=mix(profile17.w,profile17.z,ht17);
     float border17=min(min(sx17-front17,rear17-sx17),min(sy17-trim17.y,trim17.x-sy17));
     float divider17=min(abs(sx17-trim17.z),abs(sx17-trim17.w));
     float sidePane17=smoothstep(-.4,.7,border17)*smoothstep(1.,2.1,divider17);
     float wind17=smoothstep(trim17.y-1.,trim17.y+.4,sy17)*(1.-smoothstep(trim17.x-1.,trim17.x+1.,sy17));
     wind17*=1.-smoothstep(.30,.38,abs(coord17.x));
     wind17*=1.-smoothstep(13.,23.,min(abs(front17-sx17),abs(rear17-sx17)));
     float glass17=max(sidePane17*side17,wind17);
 `;
 // Paint writes depth first. Transparent panes render in a separate pass after the seats.
 const glazing=new T.ShaderMaterial({
   uniforms:{...u.surface17,probe22:R.rig.probeMap,shine22:R.rig.probeMix,tint18:{value:.23},sky18:{value:1}},
   vertexShader:`varying vec3 shell15,eye18,n18;
     void main(){
       shell15=position;
       vec4 mv=modelViewMatrix*vec4(position,1.);
       eye18=-mv.xyz;n18=normalMatrix*normal;
       gl_Position=projectionMatrix*mv;
     }`,
   fragmentShader:`varying vec3 shell15,eye18,n18;
     uniform vec3 size17;uniform vec4 profile17,trim17;uniform float tint18,sky18,shine22;uniform samplerCube probe22;
     void main(){
       ${paneMask}
       if(glass17<=.49)discard;
       vec3 N=normalize(n18),V=normalize(eye18);
       float fresnel=pow(1.-clamp(abs(dot(V,N)),0.,1.),4.);
       vec3 ray=reflect(-V,N)*mat3(viewMatrix);
       float sky=smoothstep(-.14,.32,ray.y);
       vec3 rgb=mix(vec3(.012,.037,.057),vec3(.20,.39,.51),sky)*sky18;
       rgb+=vec3(.45,.56,.66)*smoothstep(.92,1.,ray.y)*sky18;
       if(shine22>.01)rgb=mix(rgb,textureCube(probe22,ray).rgb,shine22*(.58+.4*fresnel));
       float alpha=(gl_FrontFacing?tint18+.065:.12)+.45*fresnel;
       gl_FragColor=vec4(rgb,alpha);
       #include <tonemapping_fragment>
       #include <encodings_fragment>
     }`,
   transparent:true,depthWrite:false,side:T.DoubleSide
 });
 glazing.forceSinglePass=true;u.glass18=glazing;
 mesh.material.side=T.DoubleSide;
 mesh.material.onBeforeCompile=program=>{
   Object.assign(program.uniforms,u.surface17);
   program.uniforms.finish15=u.finish15;
   program.uniforms.liveCube16=R.rig.probeMap;
   program.uniforms.liveMix16=R.rig.probeMix;
   const header='uniform vec3 finish15; varying vec3 shell15;\n';
   program.vertexShader=header+program.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     shell15=position;
     float impact15=smoothstep(.62,.88,position.x*finish15.y)*exp(-pow(abs(position.z+.38),2.)*2.);
     transformed.x-=finish15.y*finish15.x*impact15*.16;
   `);
   program.fragmentShader='uniform vec3 size17, axle17, color17, coat17; uniform vec4 profile17, trim17; uniform samplerCube liveCube16; uniform float liveMix16;\n'+header+program.fragmentShader.replace('#include <output_fragment>',`
     if(liveMix16>.001){
       vec3 v16=normalize(vViewPosition);
       vec3 ray16=reflect(-v16,normal)*mat3(viewMatrix);
       float f16=pow(1.-clamp(dot(v16,normal),0.,1.),3.);
       outgoingLight=mix(outgoingLight,textureCube(liveCube16,ray16).rgb,liveMix16*(.046+.39*f16+.21*glass17)*(1.-rubber17)*(1.-roughnessFactor*.65));
     }
     if(!gl_FrontFacing)outgoingLight=vec3(.014,.018,.025);
     #include <output_fragment>`).replace('#include <map_fragment>',`#include <map_fragment>
     ${paneMask}
     if(glass17>.49)discard;
     float radius17=length(vec2(min(abs(shell15.z-axle17.x),abs(shell15.z-axle17.y)),shell15.y-axle17.z))/axle17.z;
     float rubber17=(1.-smoothstep(.94,1.055,radius17))*smoothstep(.59,.72,radius17)*side17;
     float luma17=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
     float panel17=smoothstep(.014,.065,luma17)*(1.-glass17)*(1.-rubber17)*smoothstep(.09,.24,coord17.y);
     vec3 enamel17=color17*(.32+.78*sqrt(luma17));
     diffuseColor.rgb=mix(diffuseColor.rgb,enamel17,panel17*coat17.x);
     // Apply the livery in rest coordinates so the stripe follows the opening door.
     if(coat17.y>.5){
       // Pearl clearcoat and a thin contrasting sill along the taxi doors.
       vec3 pearl24=mix(vec3(.68,.78,.83),vec3(.011,.033,.046),step(.5,coat17.z));
       float edge24=1.-abs(normalize(vViewPosition).z);
       diffuseColor.rgb=mix(diffuseColor.rgb,pearl24*(.31+.81*sqrt(luma17))+.071*edge24*edge24,.76*panel17);
       float side21=side17*panel17*(1.-smoothstep(.39,.45,abs(coord17.z)));
       float belt21=shell15.y-.856-.032*shell15.z;
       float band21=1.-smoothstep(.065,.073,abs(belt21));
       float trim22=1.-smoothstep(.004,.008,abs(abs(belt21)-.101));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.026,.039,.043),trim22*side21);
       float checker21=mod(floor(shell15.z*15.)+step(0.,belt21),2.);
       vec3 stripe21=mix(vec3(.009,.023,.034),vec3(.94,.51,.032),checker21);
       if(coat17.z>.5)stripe21=mix(vec3(.078,.047,.018),vec3(.93,.62,.14),smoothstep(.03,.044,abs(belt21)));
       diffuseColor.rgb=mix(diffuseColor.rgb,stripe21,band21*side21);
       float bead21=1.-smoothstep(.006,.013,abs(shell15.y-.488));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.61,.24),bead21*side21);
     }
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.021,.032)*(1.+.44*luma17),glass17);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012+.034*luma17),rubber17);
     float dust15=.5+.24*sin(shell15.y*72.+sin(shell15.z*18.))+.26*cos(145.*shell15.z+87.*shell15.y);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.085,.042),dust15*finish15.z*(1.-smoothstep(.13,.68,shell15.y))*.62);
     float scuff15=smoothstep(.62,.88,shell15.x*finish15.y)*exp(-pow(abs(shell15.z+.38),2.)*1.4);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25),scuff15*finish15.x*smoothstep(.76,.99,sin(shell15.y*210.+shell15.z*8.)));
   `).replace('#include <lights_physical_fragment>',`
     roughnessFactor=mix(roughnessFactor,clamp(roughnessFactor,.14,.295),panel17);
     roughnessFactor=mix(mix(roughnessFactor,.09,glass17),.84,rubber17);
     metalnessFactor=mix(metalnessFactor,.34,panel17)*(1.-glass17)*(1.-rubber17);
     #include <lights_physical_fragment>
     #ifdef USE_CLEARCOAT
       material.clearcoat=mix(material.clearcoat,.87,glass17)*(1.-rubber17);
       material.clearcoatRoughness=mix(material.clearcoatRoughness,.065,glass17);
     #endif
   `);
 };
 const roof=geo.boundingBox.max.y,rad=[.335,.405,.362,.356,.338,.37,.358,.355,.349,.387,.397,.39][id];
 const [f,r]=axles[id].map(k=>k*len),bins=Array.from({length:9},()=>[]);
 const back=[3,5,7,8].includes(id),waist=roof*.62;
 for(let j=0;j<idx.length;j+=3){
   let x=0,y=0,z=0;
   for(let k=j;k<j+3;k++){let i=idx[k];x+=pos.getX(i)/3;y+=pos.getY(i)/3;z+=pos.getZ(i)/3}
   let side=x>0?1:0,p=0,ax=z<0?f:r;
   if(Math.hypot(y-rad,z-ax)<rad*1.16)p=0;
   else if(Math.abs(x)>.697&&z>f+.455&&z<.38&&y>.28&&y<roof*.908)p=5+side;
   else if(Math.abs(x)<.705&&y>roof*.395&&z<-.292*len)p=7;
   else if(Math.abs(x)<.71&&y>roof*.45&&z>.327*len)p=8;
   bins[p].push(idx[j],idx[j+1],idx[j+2]);
 }
 body.remove(mesh);
 const dark=new R.Batch(),liner=new T.MeshStandardMaterial({color:0x171b23,roughness:.78,side:T.DoubleSide});
 const silver=new T.MeshStandardMaterial({color:0xbec7d3,metalness:.64,roughness:.28,envMap:V13.maps.pano13?.value??null});
 const rotor=new T.MeshStandardMaterial({color:0x323741,metalness:.47,roughness:.52});
 const part=(i,x,y,z)=>{
   const g=new T.BufferGeometry();
   for(const key of ['position','uv','normal'])g.setAttribute(key,geo.attributes[key]);
   g.setIndex(bins[i]);const pivot=new T.Group(),piece=new T.Mesh(g,mesh.material);
   piece.position.set(-x,-y,-z);
   const windowMesh=new T.Mesh(g,glazing);
   windowMesh.position.copy(piece.position);windowMesh.name='Panoramic glass';windowMesh.renderOrder=3;
   pivot.add(windowMesh);pivot.position.set(x,y,z);pivot.add(piece);body.add(pivot);return pivot;
 };
 part(0,0,0,0);u.doors=[];u.windows=[];u.rear=back;
 for(const q of [-1,1]){
   for(const z of [f,r]){
     // These GLBs weld tyre vertices to the fender. Keep their outer skin
     // intact and spin only a fitted wheel face inside each tyre.
     let x=0;
     for(let j=0;j<pos.count;j++){
       if(Math.hypot(pos.getY(j)-rad,pos.getZ(j)-z)<rad*.67)x=Math.max(x,q*pos.getX(j));
     }
     const wheel=new T.Group(),face=new T.Group();
     wheel.position.set(q*(x+.009),rad,z);wheel.userData.faceOnly=true;
     face.rotation.y=q*Math.PI/2;wheel.add(face);body.add(wheel);
     const radius=rad*(id===4?.55:.644);
     const disk=(geometry,mat,depth)=>{
       const o=new T.Mesh(geometry,mat);o.position.z=depth;face.add(o);
     };
     disk(new T.CircleGeometry(radius,40),liner,0);
     disk(new T.RingGeometry(radius*.29,radius*.78,40),rotor,.002);
     disk(new T.TorusGeometry(radius*.94,.011,6,40),silver,.006);
     disk(new T.CircleGeometry(radius*.22,24),silver,.016);
     disk(new T.CircleGeometry(radius*.125,24),liner,.017);
     const bolts=new R.Batch();
     for(let k=0;k<5;k++){
       const a=k*Math.PI*.4;
       bolts.cyl(0xa9acb5,.032*Math.sin(a),.032*Math.cos(a),.021,.0065,.01,Math.PI/2);
     }
     bolts.add(face,R.solid);
     const count=[5,6,8,10][rims%4];
     for(let k=0;k<count;k++)for(const side of [-1,1]){
       const spoke=new T.Mesh(new T.BoxGeometry(radius*.092,radius*.84,.016),silver);
       const a=k*Math.PI*2/count+side*.092;
       spoke.position.set(-Math.sin(a)*radius*.56,Math.cos(a)*radius*.56,.008);
       spoke.rotation.z=a+side*.112;face.add(spoke);
     }
     u.wheels.push(wheel);
   }
   const door=part(q<0?5:6,q*.86,waist,f+.455);u.doors.push(door);
 }
 const front=part(7,0,waist,-.292*len),deck=part(8,0,waist,.327*len);
 u.lid=back?deck:front;u.boot=back?front:deck;
 for(const q of [-1,1])dark.box(0x0f1520,0,waist*.56,len*.36*q,1.23,.12,len*.17);
 dark.add(body,R.solid);
 R.cabin18(body,id,roof,len);
 const bay=new T.Group();body.add(bay);u.bay=bay;bay.visible=false;
 RW.tour12.engine(bay,id,waist*.86,back?.33*len:-.48*len,back?.46*len:-.32*len);
 const lamp=c=>new T.MeshBasicMaterial({color:c});
 u.head=lamp(0xffffff);u.tail=u.lamps14;u.signal=lamp(0xffae14);
 u.parts15=bins.filter(x=>x.length).map(x=>x.length/3);
};
})(RW,THREE);
