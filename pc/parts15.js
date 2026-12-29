// Split the original indexed surfaces into independent pivots, keeping UVs and normal maps.
(function(R,T){
const axles=[[-.281,.28],[-.315,.273],[-.319,.275],[-.273,.315],[-.322,.344],[-.302,.301],[-.308,.281],[-.277,.32],[-.278,.322],[-.3,.288],[-.313,.285],[-.321,.241]];
// Original coachwork. Cross sections follow a belt line, wheel arches and a separate roof profile.
R.styles32=['Factory','Toyota GR Supra','Lexus LX 600','Mercedes-AMG C 63','Porsche Cayenne','Ford Mustang GT','Toyota Land Cruiser 300','Porsche 911 GT3','Mercedes-Benz S-Class','McLaren 720S','Land Rover Defender','Lamborghini Huracan','BMW X5 M',"Lamborghini Aventador","Ferrari SF90","Bugatti Chiron","Nissan GT-R","Range Rover Sport","BMW X6 M","Toyota Land Cruiser Prado","Mercedes-Benz G-Class","BMW 7 Series","Audi A8","Rolls-Royce Phantom","Bentley Continental GT"];
R.coach38=[["Lamborghini Aventador",11,1.28,1.01,-1.67,-0.45,0.28,1.77,16737291],["Ferrari SF90",9,1.29,0.988,-1.51,-0.51,0.42,1.58,15077395],["Bugatti Chiron",7,1.32,1.008,-1.45,-0.52,0.55,1.91,1328812],["Nissan GT-R",5,1.43,0.96,-1.26,-0.46,0.69,1.86,7833496],["Range Rover Sport",6,1.88,1,-1.39,-0.68,1.33,2.12,6448727],["BMW X6 M",12,1.72,0.98,-1.43,-0.57,0.83,1.92,3495310],["Toyota Land Cruiser Prado",6,1.93,0.97,-1.3,-0.71,1.62,2.11,14470570],["Mercedes-Benz G-Class",10,1.99,0.97,-1.23,-0.91,1.9,2.16,3355439],["BMW 7 Series",8,1.54,0.957,-1.41,-0.51,1.28,1.83,2831416],["Audi A8",8,1.51,0.962,-1.4,-0.54,1.21,1.86,6648442],["Rolls-Royce Phantom",8,1.64,0.994,-1.26,-0.68,1.41,1.92,3351097],["Bentley Continental GT",3,1.43,0.981,-1.33,-0.52,0.62,1.81,1458230]];
const cars39=[["Lamborghini Revuelto", 11, 1.25, 1.018, -1.63, -0.53, 0.33, 1.81, 16609549], ["Bugatti Tourbillon", 9, 1.24, 1.02, -1.52, -0.55, 0.52, 1.94, 1927101], ["Ferrari 296 GTB", 7, 1.29, 0.976, -1.5, -0.5, 0.35, 1.73, 11797769], ["McLaren P1", 9, 1.23, 0.997, -1.62, -0.54, 0.41, 1.78, 16757004], ["Porsche 911 Turbo S", 7, 1.34, 0.96, -1.33, -0.47, 0.49, 2.02, 7903139], ["Nissan GT-R R35", 5, 1.42, 0.955, -1.24, -0.45, 0.75, 1.89, 12434877], ["Range Rover SV", 6, 1.89, 1.01, -1.43, -0.69, 1.63, 2.13, 3558980], ["BMW XM", 12, 1.76, 1.01, -1.41, -0.58, 1.15, 2.03, 2238774], ["Toyota Prado 250", 10, 1.93, 0.98, -1.4, -0.81, 1.72, 2.12, 9996400], ["Lexus LX 600 F Sport", 6, 1.9, 0.99, -1.43, -0.68, 1.51, 2.06, 15459545], ["Mercedes-AMG G 63", 10, 1.98, 0.968, -1.2, -0.93, 1.91, 2.18, 1711908], ["Toyota RAV4", 12, 1.69, 0.93, -1.38, -0.56, 1.3, 1.96, 7706781], ["Rolls-Royce Spectre", 8, 1.56, 1, -1.42, -0.56, 0.81, 1.91, 4397634], ["Mercedes-Maybach S 680", 8, 1.54, 0.97, -1.33, -0.52, 1.39, 1.9, 2896712], ["BMW i7", 8, 1.55, 0.988, -1.35, -0.51, 1.21, 1.93, 3225144], ["Audi RS 7", 3, 1.43, 0.974, -1.4, -0.45, 0.85, 2, 5730691], ["Tesla Model S", 3, 1.44, 0.96, -1.52, -0.54, 0.92, 1.99, 15658717]];
cars39.push(['BMW M4 Competition',3,1.389,.97,-1.34,-.52,.49,1.88,0x79ad35],['Porsche 911 GT3 RS',7,1.31,1.01,-1.39,-.45,.29,1.96,0xe3dfd1],['Rolls-Royce Cullinan',10,1.86,1.024,-1.36,-.84,1.69,2.16,0x1d2845]);
cars39.push(
 ['Lamborghini Temerario',11,1.21,1.015,-1.68,-.525,.295,1.72,0x28ad7e],
 ['Ferrari F80',9,1.19,1.028,-1.57,-.63,.25,1.76,0xc31a22],
 ['Bugatti Bolide',9,1.155,1.045,-1.48,-.625,.16,1.89,0x235ed2],
 ['Koenigsegg Jesko',11,1.205,1.025,-1.59,-.53,.39,1.86,0xdbe4eb],
 ['Mercedes-AMG GT 63',3,1.398,.976,-1.18,-.375,.625,1.76,0x9bafb2],
 ['BMW M5 Competition',8,1.475,.993,-1.34,-.56,1.085,1.87,0x153882],
 ['Audi RS6 Avant',12,1.525,.989,-1.32,-.602,1.62,2.11,0x414a5b],
 ['Toyota Land Cruiser 79',10,1.99,.968,-1.27,-.919,.35,.515,0xd6b991],
 ['Toyota Hilux GR Sport',6,1.837,.987,-1.25,-.66,.56,.76,0xc11a29],
 ['Ford Ranger Raptor',10,1.90,1.032,-1.31,-.728,.51,.756,0x2d73bd],
 ['Mercedes-Maybach GLS 600',6,1.891,1.012,-1.385,-.67,1.525,2.119,0x132435],
 ['Cadillac Escalade',10,1.964,1.033,-1.28,-.75,1.815,2.172,0x18181a]);
R.coach38.push(...cars39);R.styles32.push(...cars39.map(c=>c[0]));
R.shell32=(style,len)=>{
 if(style>=1&&R.readBody39)return R.readBody39(style);
 const design=R.coach38[style-13];if(design)style=design[1];
 const coupe43=[1,5,7,9,11].includes(style),box43=style===10;
 const pickup42=design&&[52,53,54].includes(R.coach38.indexOf(design)+13);
 const id=[0,0,1,6,9,0,1,0,6,0,1,0,9][style],xr=style===4,suv=style===2||style===6||style===10,gt=style===1;
 const H=design?.[2]??[0,1.42,1.91,1.57,1.74,1.39,1.96,1.36,1.55,1.4,1.92,1.32,1.76][style],rad=[0,.335,.405,.358,.387,.335,.405,.335,.358,.335,.405,.335,.387][style];
 const [f,r]=axles[id].map(x=>x*len);
 const a=design?design.slice(4,8):style===11?[-1.6,-.42,.29,1.65]:style===12?[-1.37,-.56,1.27,1.99]:style===9?[-1.48,-.61,.31,1.76]:style===10?[-1.35,-.63,1.6,2.14]:style===6?[-1.4,-.85,1.83,2.22]:style===7?[-1.42,-.44,.38,1.89]:style===8?[-1.35,-.48,1.16,1.85]:style===5?[-1.32,-.39,.42,1.71]:xr?[-1.34,-.58,1.04,1.88]:suv?[-1.28,-.68,1.61,2.07]:gt?[-1.25,-.43,.53,1.53]:[-1.26,-.51,.91,1.59];
 const positions=[],indices=[],uv=[],steps=window.mobile16?112:208;
 const clamp=x=>Math.min(1,Math.max(0,x));
 let stride;
 for(let i=0;i<=steps;i++){
   const t=i/steps,z=(t-.5)*len,end=clamp((Math.abs(t-.5)-.367)/.133);
   const dx=Math.min(Math.abs(z-f),Math.abs(z-r)),arch=rad+.055;
   const sill=suv?.255:.176;
   const archLip=Math.exp(-Math.pow((dx-arch)/.053,2));
   const bottom=dx<arch?rad+Math.sqrt(arch*arch-dx*dx):sill+(rad-sill)*Math.exp(-(dx-arch)*23);
   const flare=Math.exp(-dx*dx*4),w=(design?design[3]:style===11?.988:style===12?.977:style===9?.993:style===7?.982:style===5?.958:xr?.975:suv?.982:.939)+flare*(suv?.042:.061)+archLip*.009-.022*Math.exp(-z*z*2)-(style===6?.022:suv?.057:style===7?.145:.119)*end*end;
   const belt=pickup42&&z>a[2]?H*.594:H*(style===7?.655:xr?.644:.68)+(gt?.035:.01)*z-(z<0?.155:.047)*end*end;
   const rise=clamp(Math.min((z-a[0])/(a[1]-a[0]),(a[3]-z)/(a[3]-a[2])));
   const contour40=rise*rise*(3-2*rise);
   const roof40=box43?Math.pow(rise,.62):coupe43?.25*rise+.75*contour40:.43*rise+.57*contour40;
   const top=belt+(xr?.07*Math.exp(-((z+1.54)**2)*4):0)+roof40*(H-belt)*(1-.035*(z-.14)**2);
   const shoulder=Math.max(bottom+.035,belt-.07);
   const waist40=.55*bottom+.45*shoulder;
   const hood41=Math.exp(-Math.pow((z+1.72)/.44,2));
   const crown40=Math.min(.07,Math.max(0,top-belt))*.28+hood41*(suv?.016:.039);
   const half=[[w-.163,bottom+.034],[w-.096,bottom],[w-.067,bottom],[w-.03,bottom+.006],[w-.015,bottom+.018],[w-.005,bottom+.035],[w-.013,bottom*.7+.3*waist40],[w-.026,waist40],[w-.024,.74*waist40+.26*shoulder],[w-.01,.32*waist40+.68*shoulder],[w,shoulder-.051],[w+.002,shoulder],[w-.022,shoulder+.04],[w-.093,belt],[.802-rise*(suv?.057:.12),top-.044*rise],[.77-rise*(suv?.066:.138),top-.012*rise],[.60,top-.009+crown40*.32],[.52,top-.009+crown40],[.44,top-.004+crown40*.36],[.29,top-.002]];
   if(pickup42&&z>a[3]&&z<len*.5-.12){
     half.splice(12,6,[w-.105,belt],[w-.11,belt-.354],[w-.17,belt-.378],[.5,belt-.38],[.24,belt-.38]);
     half.push([.15,belt-.38]);
   }
   if(pickup42&&z>a[3]&&z<len*.5-.12){
     half[18]=[.44,belt-.38];half[19]=[.29,belt-.38];
   }
   // Fender swell, pressed side line and recessed lower door skin.
   const doors43=clamp((dx-arch)*3.5)*clamp((1.76-Math.abs(z))*2);
   const crease43=(coupe43?.054:.031)*doors43;
   half[5][0]-=.68*crease43;half[6][0]-=crease43;
   half[7][0]-=.57*crease43;half[9][0]+=.012*doors43;
   if(!pickup42||z<a[2]){
     half[14][0]-=rise*(coupe43?.033:.012);
     half[15][0]-=rise*(coupe43?.026:.008);
     half[16][1]+=.014*rise;half[17][1]+=.018*rise;
     half[18][1]+=.021*rise;half[19][1]+=.024*rise;
     for(let j=14;j<20;j++)half[j][1]-=hood41*(coupe43?.053:.017)*(j-13)/6;
   }
   // Keep shoulder and bonnet loops continuous as the cab meets the pickup bed.
   if(!pickup42||z<=a[2]){
     const nose44=Math.exp(-Math.pow((z+len*.37)/.44,2)),hip44=Math.exp(-((z-r)**2)/.19);
     const rear44=clamp((z-.31*len)/(.19*len));
     for(let k=9;k<=13;k++){
       half[k][0]+=(.012+hip44*(coupe43?.044:.021))*Math.sin((k-8)*Math.PI/6);
       half[k][1]+=hip44*(coupe43?.028:.011);
     }
     half[15][1]+=nose44*(suv?.018:.042);
     half[16][1]+=nose44*(suv?.015:.037);
     half[17][1]-=nose44*(coupe43?.023:.009);
     half[18][1]-=nose44*(coupe43?.036:.012);
     if(coupe43)for(let k=13;k<20;k++)half[k][1]+=.032*rear44*rear44;
     if(box43)for(let k=14;k<16;k++)half[k][0]+=.034*rise;
   }
   // Quarter-panel shoulder, aero intake and tapered rear deck.
   const air45=clamp(1-Math.abs(z-r+.59)/.35)*doors43;
   if(coupe43){
     for(let j=5;j<=9;j++)half[j][0]-=.068*air45*Math.sin((j-4)*Math.PI/6);
     const roof45=rise*clamp((z-a[1]+.25)/.48);
     half[14][0]-=.026*roof45;half[15][0]-=.033*roof45;
     half[16][1]+=.014*roof45;half[17][1]+=.012*roof45;
   }else if(suv){
     for(let j=2;j<=5;j++)half[j][0]+=.021*archLip;
     half[10][0]+=.014*doors43;
   }
   const arch46=Math.exp(-Math.pow((dx-arch)/.094,2));
   for(let k=0;k<7;k++)half[k][0]+=(1-k/7)*(.023*arch46+.016*flare);
   const shoulder46=clamp(1-Math.abs(z-f)/.88);
   for(let k=12;k<=15;k++)half[k][1]+=(coupe43?.041:.019)*shoulder46;
   if(!pickup42||z<a[2]){
     const scoop46=clamp(1-Math.abs(z+1.65)/.49);
     half[16][1]+=.021*scoop46;half[18][1]-=.019*scoop46;
     half[14][0]-=rise*(suv?.014:.029);
   }
   const line=[...half.map(([x,y])=>[-x,y]),[0,pickup42&&z>a[3]&&z<len*.5-.12?belt-.38:top+.025*rise-hood41*(coupe43?.053:.017)],...half.slice().reverse()];
   stride=line.length;
   // Pull the outer bumper corners in gradually along the longitudinal axis.
   const bend46=clamp((Math.abs(z)-len*.379)/(len*.121));
   for(const [x,y] of line){
     const setback=Math.pow(Math.abs(x),2.7)*bend46*bend46*(suv?.075:coupe43?.168:.126);
     positions.push(x,y,z-Math.sign(z)*setback);uv.push(.5+x*.45,t)
   }
   if(i)for(let k=0;k<stride-1;k++){
     const j=(i-1)*stride+k;indices.push(j,j+stride,j+1,j+1,j+stride,j+stride+1);
   }
 }
 for(const end of [0,steps]){
   const j=end*stride,mid=positions.length/3;
   positions.push(0,H*.332,(end?.5:-.5)*len);uv.push(.5,.5);
   for(let k=0;k<stride;k++){
     const l=j+k,m=j+(k+1)%stride;
     indices.push(mid,end?m:l,end?l:m);
   }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();return geo;
};
// Cache CPU-only clipping results. Each live car owns its material, pivots and GPU buffers.
const panels43=new Map();
R.split15=function(body,id,len,mesh,rims=0){
 const u=body.userData,geo=mesh.geometry,pos=geo.attributes.position,idx=geo.index.array;
 u.finish15={value:new T.Vector3(0,1,0)};
 // Side profiles measured on each centered Mint body, in a 234 x 112 reference frame.
 // bottom front, top front, top rear, bottom rear, belt line, header, B pillar, C pillar
 const [lo,hi,end,tail,belt,top,pillar,post]=u.style32?[null,[57,98,147,197,41,11,129,-20],[59,88,196,218,41,13,125,182],[59,95,164,197,41,11,125,-20],[56,92,170,210,45,12,125,169],[57,96,148,197,41,11,129,-20],[59,88,196,218,41,13,125,182],[57,98,147,197,41,11,129,-20],[59,95,164,197,41,11,125,-20],[57,98,147,197,41,11,129,-20],[59,88,196,218,41,13,125,182],[57,98,147,197,41,11,129,-20],[56,92,170,210,45,12,125,169]][R.coach38[u.style32-13]?.[1]??u.style32]:[
   [91,118,148,175,40,11,136,-20],[77,104,210,222,38,12,169,215],
   [79,107,158,177,39,11,136,-20],[82,109,140,167,43,12,161,-20],
   [48,64,207,211,46,16,123,-20],[95,120,146,164,36,11,161,-20],
   [76,106,157,187,40,11,137,-20],[84,111,136,166,38,11,153,-20],
   [62,105,132,161,38,10,151,-20],[78,106,160,193,36,12,135,169],
   [75,100,203,219,40,12,172,215],[78,99,199,207,43,11,166,213]
 ][id];
 geo.computeBoundingBox();
 const size=geo.boundingBox.getSize(new T.Vector3());if(u.style32)size.y=geo.boundingBox.max.y;
 const dye=mesh.material.color.clone();u.dye42=dye;mesh.material.color.setHex(0xffffff);
 const wheelZ=axles[id].map(k=>k*len);
 u.surface17={
   size17:{value:size}, profile17:{value:new T.Vector4(lo,hi,end,tail)},
   trim17:{value:new T.Vector4(belt,top,pillar,post)},
   axle17:{value:new T.Vector3(...wheelZ,[.335,.405,.362,.356,.338,.37,.358,.355,.349,.387,.397,.39][id])},
   color17:{value:dye},coat17:{value:new T.Vector3(mesh.material.userData.customPaint?1:0,0,0)}
 };
 if(u.style32>=13){
   const design=R.coach38[u.style32-13];
   const screen=z=>120+234*z/len;
   u.surface17.profile17.value.set(...design.slice(4,8).map(screen));
   const short=[52,53,54].includes(u.style32);
   const coupe=[1,5,7,9,11].includes(design[1]);
   u.surface17.trim17.value.z=screen(coupe?design[6]-.055:.06);
   u.surface17.trim17.value.w=coupe?-30:screen(design[6]-.075);
 }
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
       float skyline43=pow(max(0.,1.-abs(ray.y-.12)*3.),3.);
       rgb+=vec3(.14,.175,.21)*skyline43*sky18*(.35+.65*fresnel);
       float alpha=(gl_FrontFacing?tint18+.065:.12)+.45*fresnel;
       gl_FragColor=vec4(rgb,alpha);
       #include <tonemapping_fragment>
       #include <encodings_fragment>
     }`,
   transparent:true,depthWrite:false,side:T.DoubleSide
 });
 glazing.forceSinglePass=true;u.glass18=glazing;
 mesh.material.side=T.DoubleSide;
 u.soil45={value:0};u.damage38={value:0};u.paint31={value:0};u.wet31={value:0};
 mesh.material.onBeforeCompile=program=>{
   Object.assign(program.uniforms,u.surface17);
   program.uniforms.soil45=u.soil45;program.uniforms.damage38=u.damage38;program.uniforms.finish15=u.finish15;program.uniforms.paint31=u.paint31;program.uniforms.wet31=u.wet31;
   program.uniforms.liveCube16=R.rig.probeMap;
   program.uniforms.liveMix16=R.rig.probeMix;
   const header='uniform float soil45,paint31,wet31,damage38;uniform vec3 finish15; varying vec3 shell15;\n';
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
     float rim36=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
     outgoingLight+=vec3(.074,.086,.102)*rim36*rim36*rim36*panel17*(1.-roughnessFactor);
     float edge31=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
     outgoingLight+=panel17*(vec3(.036,.052,.069)*edge31+vec3(.18,.22,.26)*drops31);
     float coat43=panel17*(1.-smoothstep(.17,.56,roughnessFactor));
     vec3 reflect43=reflect(-normalize(vViewPosition),normal)*mat3(viewMatrix);
     float horizon43=pow(max(0.,1.-abs(reflect43.y-.08)*4.3),3.);
     outgoingLight+=vec3(.09,.124,.155)*horizon43*coat43*rim36;
     float ribbon46=smoothstep(.78,.97,cos(12.*reflect43.y+1.6*reflect43.z));
     float face46=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
     outgoingLight+=vec3(.055,.072,.094)*coat43*ribbon46*(1.-face46*.75);
     outgoingLight*=1.-.12*panel17*(1.-smoothstep(.08,.245,coord17.y));
     float spec44=pow(max(0.,dot(reflect43,normalize(vec3(.31,.66,-.82)))),64.);
     float upper44=smoothstep(.14,.61,coord17.y);
     outgoingLight*=1.-.21*(1.-upper44)*panel17;
     outgoingLight+=coat43*(.18+.15*wet31)*spec44*vec3(1.,.92,.78);
     if(!gl_FrontFacing)outgoingLight=vec3(.014,.018,.025);
     #include <output_fragment>`).replace('#include <map_fragment>',`#include <map_fragment>
     ${paneMask}
     if(glass17>.49)discard;
     float radius17=length(vec2(min(abs(shell15.z-axle17.x),abs(shell15.z-axle17.y)),shell15.y-axle17.z))/axle17.z;
     float rubber17=(1.-smoothstep(.94,1.055,radius17))*smoothstep(.59,.72,radius17)*side17;
     float luma17=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
     vec2 tile31=vec2(shell15.x+shell15.y*.73,shell15.z+shell15.y*.33)*97.;
     vec2 seed35=floor(tile31);
     vec2 bead31=fract(tile31)-.5+.53*(fract(sin(vec2(dot(seed35,vec2(13.1,41.7)),dot(seed35,vec2(47.2,19.4))))*3758.3)-.5);
     float drops31=wet31*(1.-smoothstep(.035,.16,length(bead31)))*(1.-smoothstep(3.,10.,length(vViewPosition)));
     float panel17=smoothstep(.014,.065,luma17)*(1.-glass17)*(1.-rubber17)*smoothstep(.09,.24,coord17.y);
     vec3 enamel17=color17*(.32+.78*sqrt(luma17));
     float flakes42=fract(sin(dot(floor(tile31*2.5),vec2(23.51,67.13)))*14623.7);
     if(paint31>1.5&&paint31<2.5)enamel17+=vec3(.095)*smoothstep(.89,1.,flakes42)*(1.-smoothstep(2.,7.,length(vViewPosition)));
     diffuseColor.rgb=mix(diffuseColor.rgb,enamel17,panel17*coat17.x);
     if(paint31>2.5&&paint31<3.5){
       vec2 weave35=(shell15.xz+shell15.y*vec2(.71,.34))*109.;
       float weaveMask35=step(.5,fract((floor(weave35.x)+floor(weave35.y))*.5));
       float twill35=sin(6.283*mix(weave35.x,weave35.y,weaveMask35));
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.036,.042,.049)*(.91+.28*twill35+.28*weaveMask35),panel17*(1.-smoothstep(2.,6.,length(vViewPosition))*.56));
     }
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
     float finish31=paint31<.5?.215:paint31<1.5?.48:paint31>3.5?.73:.115;
     roughnessFactor=mix(roughnessFactor,finish31,panel17*.88);
     roughnessFactor=mix(roughnessFactor,.055,drops31*panel17);
     if(damage38>.015){
       vec2 scuff38=vec2(coord17.z,coord17.y);
       float scrape38=sin(scuff38.x*31.)*.009+scuff38.y+scuff38.x*.17;
       float hit38=1.-smoothstep(.012,.04+damage38*.12,abs(scrape38-.39));
       float chips38=fract(sin(dot(floor(scuff38*vec2(44.,355.)),vec2(7.63,41.27)))*3245.72);
       float mark38=hit38*side17*panel17*smoothstep(.97-damage38*.54,1.,chips38);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.29,.27,.24),mark38);
       roughnessFactor=mix(roughnessFactor,.89,mark38);
     }
     float spray45=(1.-smoothstep(.07,.37,coord17.y))*soil45*panel17;
     if(spray45>.001){
       vec2 cell45=floor(shell15.yz*vec2(130.,80.));
       float mud45=fract(sin(dot(cell45,vec2(13.17,79.6)))*13573.3);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.198,.108,.053),spray45*(.29+.62*mud45));
       roughnessFactor=mix(roughnessFactor,.74,spray45);
     }
     roughnessFactor=mix(mix(roughnessFactor,.09,glass17),.84,rubber17);
     metalnessFactor=mix(metalnessFactor,paint31>1.5?.63:.34,panel17)*(1.-glass17)*(1.-rubber17);
     #include <lights_physical_fragment>
     #ifdef USE_CLEARCOAT
       material.clearcoat=mix(material.clearcoat,.87,glass17)*(1.-rubber17);
       material.clearcoatRoughness=mix(material.clearcoatRoughness,.065,glass17);
     #endif
   `);
 };
 const roof=geo.boundingBox.max.y,rad=[.335,.405,.362,.356,.338,.37,.358,.355,.349,.387,.397,.39][id];
 const [f,r]=axles[id].map(k=>k*len);
 const cacheKey=u.style32&&[u.style32,len,pos.count].join('/');
 const saved=cacheKey&&panels43.get(cacheKey);
 const bins=saved?saved.bins:Array.from({length:11},()=>[]);
 const back=[3,5,7,8].includes(id),waist=roof*.62;
 // Clip triangles against each panel plane and interpolate the source UVs and normals.
 const attrs=['position','normal','uv'],values=saved?saved.values:attrs.map(k=>Array.from(geo.attributes[k].array));
 const coord=(i,axis)=>values[0][3*i+axis];
 function splitEdge(a,b,t){
   const index=values[0].length/3;
   values.forEach((v,j)=>{
     const n=j===2?2:3;
     for(let k=0;k<n;k++)v.push(v[a*n+k]+t*(v[b*n+k]-v[a*n+k]));
   });
   return index;
 }
 const four30=![52,53,54].includes(u.style32)&&[1,2,6,9,10,11].includes(id),post30=four30?.095:.38,end30=r-rad-.048;
 const sections=[
   ...(four30?[-1,1].map(q=>[q<0?9:10,[[0,q,.697],[2,1,post30],[2,-1,-end30],[1,1,.28],[1,-1,-roof*.908]]]):[]),
   ...[-1,1].map(q=>[q<0?5:6,[[0,q,.697],[2,1,f+.455],[2,-1,-post30],[1,1,.28],[1,-1,-roof*.908]]]),
   [7,[[2,-1,.292*len],[1,1,roof*.395],[0,1,-.695],[0,-1,-.695]]],
   [8,[[2,1,.327*len],[1,1,roof*.45],[0,1,-.695],[0,-1,-.695]]]
 ];
 function cut(poly,j){
   if(poly.length<3)return;
   if(j===sections.length){emit(poly,0);return}
   const [bin,planes]=sections[j];
   if(planes.some(([a,s,d])=>poly.every(i=>s*coord(i,a)<d)))return cut(poly,j+1);
   for(const [axis,s,d] of planes){
     const inside=[],outside=[];
     let a=poly.at(-1),u=s*coord(a,axis)-d;
     for(const b of poly){
       const v=s*coord(b,axis)-d;
       if(u*v<0){const n=splitEdge(a,b,u/(u-v));inside.push(n);outside.push(n)}
       if(v>=0)inside.push(b);
       if(v<=0)outside.push(b);
       a=b;u=v;
     }
     if(inside.length<3)return cut(poly,j+1);
     if(outside.length>=3&&outside.some(i=>s*coord(i,axis)<d))cut(outside,j+1);
     poly=inside;
   }
   emit(poly,bin);
 }
 function emit(p,j){for(let i=2;i<p.length;i++)bins[j].push(p[0],p[i-1],p[i])}
 if(!saved){
   for(let j=0;j<idx.length;j+=3)cut([idx[j],idx[j+1],idx[j+2]],0);
   for(let i=0;i<values.length;i++)values[i]=new Float32Array(values[i]);
   for(let i=0;i<bins.length;i++)bins[i]=values[0].length/3<65535?new Uint16Array(bins[i]):new Uint32Array(bins[i]);
 }
 if(cacheKey){
   panels43.delete(cacheKey);panels43.set(cacheKey,{bins,values});
   if(panels43.size>(window.mobile16?2:5))panels43.delete(panels43.keys().next().value);
 }
 const skin=values.map((v,i)=>new T.BufferAttribute(v,i===2?2:3));
 function hinge(bin,z,axis,fallback){
   let sum=0,n=0;
   for(const i of bins[bin])if(Math.abs(coord(i,2)-z)<.012&&coord(i,1)>waist*.82){sum+=coord(i,axis);n++}
   return n?sum/n:fallback;
 }
 body.remove(mesh);
 const dark=new R.Batch(),liner=new T.MeshStandardMaterial({color:0x171b23,roughness:.78,side:T.DoubleSide});
 const silver=new T.MeshStandardMaterial({color:0xbec7d3,metalness:.64,roughness:.28,envMap:V13.maps.pano13?.value??null});
 const rotor=new T.MeshStandardMaterial({color:0x4b515a,metalness:.66,roughness:.41,emissive:0xef3c0d,emissiveIntensity:0});
 u.rotor43=rotor;
 const part=(i,x,y,z)=>{
   const g=new T.BufferGeometry();
   attrs.forEach((key,k)=>g.setAttribute(key,skin[k]));
   g.setIndex(new T.BufferAttribute(bins[i],1));const pivot=new T.Group(),piece=new T.Mesh(g,mesh.material);
   piece.position.set(-x,-y,-z);
   const windowMesh=new T.Mesh(g,glazing);
   windowMesh.position.copy(piece.position);windowMesh.name='Panoramic glass';windowMesh.renderOrder=3;
   pivot.add(windowMesh);pivot.position.set(x,y,z);pivot.add(piece);body.add(pivot);return pivot;
 };
 part(0,0,0,0);u.doors=[];u.rearDoors30=[];u.windows=[];u.rear=back;
 for(const q of [-1,1]){
   for(const z of [f,r]){
     // These GLBs weld tyre vertices to the fender. Keep their outer skin
     // intact and spin only a fitted wheel face inside each tyre.
     let x=0;
     if(!u.style32)for(let j=0;j<pos.count;j++){
       if(Math.hypot(pos.getY(j)-rad,pos.getZ(j)-z)<rad*.67)x=Math.max(x,q*pos.getX(j));
     }
     const wheel=new T.Group(),face=new T.Group();
     if(u.style32){
       x=.958;
       const tyre=new T.Mesh(new T.CylinderGeometry(rad,rad,.236,48),liner);
       if(!window.mobile16){
         const shoulder41=new T.Mesh(new T.TorusGeometry(rad-.032,.032,8,48),liner);
         shoulder41.rotation.y=Math.PI/2;shoulder41.position.x=-q*.012;wheel.add(shoulder41);
       }
       tyre.rotation.z=Math.PI/2;tyre.position.x=-q*.126;wheel.add(tyre);
       const brake=new R.Batch();
       for(let k=0;k<32;k++){
         const a=k*Math.PI/16;
         const y=rad*.51*Math.cos(a),z1=rad*.51*Math.sin(a);
         brake.cyl(0x20262b,q*.008,y,z1,.0055,.006,0,0,Math.PI/2);
       }
       brake.add(wheel,R.solid);
       const pad43=new R.Batch();
       pad43.box(0xc73513,q*.012,.025,.129,.025,.145,.073);
       pad43.box(0x581a13,q*.026,.025,.128,.002,.081,.012);
       const carrier=pad43.add(body,R.solid);
       carrier.position.set(q*.967,rad,z);carrier.userData.fixedHub43=true;
       wheel.userData.caliper43=carrier;
     }
     wheel.position.set(q*(x+.009),rad,z);wheel.userData.faceOnly=!u.style32;wheel.userData.radius43=rad;
     face.rotation.y=q*Math.PI/2;wheel.add(face);body.add(wheel);
     const radius=rad*(id===4?.55:.644);
     const disk=(geometry,mat,depth)=>{
       const o=new T.Mesh(geometry,mat);o.position.z=depth;face.add(o);
     };
     if(u.style32){
       disk(new T.TorusGeometry(rad*.88,rad*.089,8,48),liner,-.024);
       disk(new T.TorusGeometry(rad*.693,.006,6,48),silver,.002);
     }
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
     const count=[5,6,8,10][(rims||0)%4],spokes43=new R.Batch();
     for(let k=0;k<count;k++)for(const side of [-1,1]){

       const a=k*Math.PI*2/count+side*.092;
       spokes43.box(0xffffff,-Math.sin(a)*radius*.56,Math.cos(a)*radius*.56,.008,radius*.092,radius*.84,.016,0,0,a+side*.112);
     }
     if(!window.mobile16)for(let j=0;j<count;j++){
       const a=(j+.5)*Math.PI*2/count;
       spokes43.box(0xffffff,-Math.sin(a)*radius*.91,Math.cos(a)*radius*.91,.018,radius*.115,.021,.016,0,0,a);
     }
     spokes43.add(face,silver);u.wheels.push(wheel);
   }
   const bin=q<0?5:6,hx=hinge(bin,f+.455,0,q*.86);
   const door=part(bin,hx,waist,f+.455);u.doors.push(door);
   const trim=new R.Batch(),w=post30-f-.455,inner=q*.754-hx;
   trim.box(0x1f2531,inner,.56-waist,w*.5,.06,.52,w-.05);
   trim.box(0x101723,inner-q*.048,.607-waist,w*.53,.095,.085,w*.53);
   trim.box(0xb9bcc0,inner-q*.052,.746-waist,w*.28,.047,.031,.174);
   for(const h of [.39,.71]){
     trim.box(0x687581,inner,h-waist,.037,.103,.07,.068);
     dark.box(0x3a4650,q*.756,h,f+.424,.108,.082,.065);
   }
   dark.box(0x10141b,q*.724,.284,post30-w*.5,.079,.049,w);
   for(const z of [f+.444,post30+.008])dark.box(0x171b23,q*.73,.55,z,.07,.54,.043);
   // Recessed jambs and hinge barrels sit directly on the moving pivot.
   for(const h of [.39,.71]){
     trim.cyl(0xb6bfc5,0,h-waist,0,.022,.092);
     dark.box(0x303941,hx,h,f+.435,.081,.115,.047);
   }
   trim.box(0x202731,inner,.792-waist,w*.49,.063,.052,w-.04);
   trim.box(0x101720,inner-q*.039,.411-waist,w*.57,.048,.117,w*.52);
   dark.box(0x939da1,q*.724,.318,post30-w*.5,.068,.015,w*.83);
   // Inner seals, stitched insert, door speaker and side reflector follow the hinge.
   trim.box(0x0a111a,inner,.34-waist,w*.5,.064,.043,w*.94);
   for(let k=0;k<11;k++)trim.box(0xac8d67,inner-q*.034,.72-waist,w*(.12+k*.07),.008,.005,.028);
   trim.cyl(0x10151a,inner-q*.042,.49-waist,w*.16,.088,.024,0,0,Math.PI/2);
   trim.box(0xe63123,inner-q*.044,.371-waist,w*.88,.024,.032,.069);
   trim.add(door,R.solid);
   if(four30){
     const px=hinge(q<0?9:10,post30,0,q*.86),span=end30-post30;
     const leaf=part(q<0?9:10,px,waist,post30),pad=new R.Batch(),ix=q*.756-px;
     u.rearDoors30.push(leaf);
     pad.box(0x202833,ix,.555-waist,span*.5,.063,.516,span-.035);
     pad.box(0x121921,ix-q*.043,.613-waist,span*.56,.079,.069,span*.65);
     pad.box(0xb9c6cf,ix-q*.047,.738-waist,span*.36,.05,.025,.148);
     pad.box(0xcd3521,ix-q*.04,.39-waist,span*.89,.024,.031,.052);
     for(const h of [.39,.71])pad.cyl(0xabbac3,0,h-waist,0,.021,.094);
     pad.add(leaf,R.solid);
     dark.box(0x161f27,q*.73,.286,post30+span*.5,.08,.057,span);
     dark.box(0x161f27,q*.73,.56,end30,.071,.54,.05);
   }
 }
 const front=part(7,0,hinge(7,-.292*len,1,waist),-.292*len),deck=part(8,0,hinge(8,.327*len,1,waist),.327*len);
 for(const lid of [front,deck]){
   const q=lid===front?-1:1,arm=new R.Batch(),y=lid.position.y;
   for(const x of [-.49,.49]){
     arm.box(0x414955,x,-.064,.088*q,.05,.051,.198);
     arm.box(0x737c84,x,-.121,0,.08,.167,.052);
     dark.box(0x161c25,x,y-.189,lid.position.z,.12,.085,.1);
   }

   if((q===1)!==back){
    const z=lid.position.z+q*.071*len;
    for(const x of [-.61,.61])dark.box(0x1d242e,x,waist*.73,z,.045,.29,.14*len);
    dark.box(0x232735,0,waist*.73,lid.position.z,1.22,.31,.046);
    arm.box(0x212633,0,-.106,.066*q*len,1.1,.045,.112*len);
   }
   // Bonded underside, latch and rubber weather seal around each aperture.
   for(const side of [-1,1]){
     arm.box(0x333d4a,side*.49,-.025,.052*q,.105,.051,.17);
     dark.box(0x11171d,side*.647,waist*.874,lid.position.z+q*.073*len,.042,.061,len*.145);
     arm.box(0x343e49,side*.367,-.124,.073*q*len,.042,.042,.107*len);
   }
   arm.box(0x899498,0,-.139,.119*q*len,.094,.066,.048);
   dark.box(0x202632,0,waist*.8,lid.position.z+q*.139*len,1.26,.098,.055);
   arm.add(lid,R.solid);
 }
 u.lid=back?deck:front;u.boot=back?front:deck;
 // Recessed luggage tub, ribbed mat, striker and telescoping gas springs.
 const end29=back?-1:1,hingeZ=u.boot.position.z,baseY=u.boot.position.y;
 const floor29=waist*.59;
 dark.box(0x1c232c,0,floor29,hingeZ+end29*.073*len,1.235,.063,.146*len);
 for(let k=-9;k<=9;k++)dark.box(0x353e48,k*.058,floor29+.036,hingeZ+end29*.073*len,.017,.009,.121*len);
 const spareZ=hingeZ+end29*.073*len,sy=floor29+.101;
 for(const [col,rad,h] of [[0x161a20,.259,.104],[0x53606c,.172,.117],[0x1a2028,.129,.12],[0xa7b1be,.054,.131]])dark.cyl(col,-.22,sy,spareZ,rad,h);
 for(let j=0;j<6;j++)dark.cyl(0xa1adbb,-.22+.09*Math.cos(j*Math.PI/3),sy+.065,spareZ+.09*Math.sin(j*Math.PI/3),.014,.016);
 dark.box(0x922a20,.31,sy,spareZ,.31,.11,.18);
 dark.box(0xe6e7eb,.31,sy+.058,spareZ,.12,.005,.032);
 dark.box(0xe6e7eb,.31,sy+.058,spareZ,.032,.005,.12);
 dark.box(0xb5c1c9,0,waist*.856,hingeZ+end29*.139*len,.108,.023,.032);
 const sleeve=new T.CylinderGeometry(.018,.018,1,8),rod=new T.CylinderGeometry(.009,.009,1,8);
 const up29=new T.Vector3(0,1,0);
 const rods=[-1,1].map(side=>{
   const base=new T.Vector3(side*.557,baseY-.19,hingeZ+end29*.041*len);
   const tip=new T.Vector3(side*.557,-.076,end29*.114*len);
   const outer=new T.Mesh(sleeve,liner),inner=new T.Mesh(rod,silver);
   body.add(outer,inner);return {base,tip,outer,inner};
 });
 const axis29=new T.Vector3();
 u.struts29=()=>{
   u.boot.updateMatrix();
   for(const {base,tip,outer,inner} of rods){
     axis29.copy(tip).applyMatrix4(u.boot.matrix).sub(base);
     const len=axis29.length();axis29.normalize();
     outer.position.copy(base).addScaledVector(axis29,.26*len);
     inner.position.copy(base).addScaledVector(axis29,.75*len);
     outer.scale.y=.52*len;inner.scale.y=.50*len;
     outer.quaternion.setFromUnitVectors(up29,axis29);inner.quaternion.copy(outer.quaternion);
   }
 };
 u.struts29();
 for(const q of [-1,1])dark.box(0x0f1520,0,waist*.56,len*.36*q,1.23,.12,len*.17);
 // Exhaust tunnel, transverse members, rear silencer and twin heat shields.
 for(const q of [-1,1]){
   dark.box(0x303944,q*.49,.176,0,.078,.061,r-f);
   dark.box(0x434a50,0,.169,q*.19*len,1.23,.072,.11);
   dark.cyl(0x969699,q*.296,.163,.02,.033,len*.72,Math.PI/2);
   dark.box(0x646b73,q*.296,.165,r,.235,.102,.42);
 }
 for(let j=-5;j<=5;j++)dark.box(0x454c53,0,.147,j*.067,.36,.032,.018);
 if(u.style32){
   const design=R.coach38[u.style32-13],suv=design?[6,10,12].includes(design[1]):u.style32===2||u.style32===6||u.style32===10,gt=u.style32===1,nose=-len*.5,tailZ=-nose;
   const strip=new R.Batch();
   const model42=u.style32;
   const pane45=u.surface17.profile17.value;
   const back45=(pane45.y-pane45.x)*len/234,high45=roof*.28;
   const reach45=Math.min(.68,Math.hypot(back45,high45)*.89);
   const screen45=new T.Group();
   screen45.position.set(0,roof*.698,(pane45.x-120)*len/234);
   screen45.rotation.x=Math.atan2(back45,high45);body.add(screen45);
   u.wipers45=[];
   for(const q of [-1,1]){
     const pivot=new T.Group(),wiper=new R.Batch();
     pivot.position.set(q*.339-.225,0,-.039);screen45.add(pivot);
     wiper.box(0x151923,reach45*.31,.016,0,reach45*.62,.016,.015);
     wiper.box(0x080e13,reach45*.657,.034,0,reach45*.67,.021,.023);
     wiper.add(pivot,R.solid);u.wipers45.push(pivot);
   }
   // Stepped rear fascia with inset grille, reflectors and an undertray.
   for(const side of [-1,1]){
     const y46=roof*(suv?.36:.355);
     dark.box(0x101820,side*.608,y46,tailZ+.012,.406,.134,.063,0,-side*.108);
     for(let j=0;j<4;j++)dark.box(j===3?0x647180:0x35414b,side*.609,y46-.048+.031*j,tailZ+.052,.36,.011,.017,0,-side*.108);
     strip.box(0xe6291b,side*.683,y46-.106,tailZ+.046,.188,.019,.029,0,-side*.12);
     if(!suv)dark.box(0x101720,side*.655,.154,tailZ-.096,.45,.039,.29,-.089);
   }
   const family44=design?.[1]||model42;
   const low44=[1,7,9,11].includes(family44);
   if(low44){
     for(let k=-3;k<=3;k++)dark.box(0x151d25,k*.15,.169+.007*Math.abs(k),tailZ-.041,.021,.117,.32,-.16);
     for(const side of [-1,1]){
       dark.box(0x10151a,side*.673,.195,nose-.085,.536,.037,.16,0,side*.09);
       for(let j=0;j<4;j++)dark.box(0x37434e,side*.675,.289+j*.041,nose-.116,.248,.014,.054,.22);
       if(family44===11)for(const fork of [-1,1])strip.box(0xc7f6ff,side*.685,.565+fork*.047,nose-.17,.22,.025,.02,0,0,fork*side*.45);
       if(family44===7){
         dark.box(0x101922,side*.548,roof*.69,tailZ-.22,.036,.324,.095,.24);
         dark.box(0x151c24,side*.884,roof*.81,tailZ-.24,.032,.134,.326);
       }
     }
     if(family44===7)dark.box(0x161e26,0,roof*.82,tailZ-.24,1.78,.041,.236,.09);
   }else if(suv){
     for(const q of [-1,1]){
       dark.box(0x202730,q*.979,.242,0,.143,.069,1.82);
       for(let i=-6;i<=6;i++)dark.box(0x687480,q*.993,.28,i*.124,.084,.009,.039);
       for(let j=0;j<5;j++)dark.box(0x4c555c,q*.302,.522+.07*j,nose-.106,.51,.019,.023);
       strip.box(0xf13d2d,q*.71,.405,tailZ+.101,.177,.023,.02);
     }
   }else{
     for(const q of [-1,1])for(let k=0;k<6;k++)dark.box(0x505b66,q*(.067+k*.046),.51,nose-.144,.013,.237,.019);
   }
   if([52,53,54].includes(model42)){
     const start=design[7]+.05,end=tailZ-.13;
     for(let k=-7;k<=7;k++)dark.box(0x31363a,k*.097,roof*.594-.36,(start+end)/2,.052,.019,end-start);
     for(const side of [-1,1]){
       dark.box(0x172128,side*.883,roof*.594+.014,(start+end)/2,.085,.036,end-start);
       dark.box(0x29343b,side*.79,roof*.735,start+.04,.068,roof*.29,.073);
       strip.box(0xff2819,side*.828,.835,tailZ+.055,.12,.355,.034);
     }
     dark.box(0x303a42,0,roof*.88,start+.04,1.64,.078,.08);
     dark.box(0x181c26,0,roof*.56,tailZ+.042,.32,.064,.05);
   }
   if(model42>=45&&model42<=48){
     for(const q of [-1,1]){
       dark.box(0x0e161f,q*.72,.216,nose-.193,.58,.046,.16);
       for(let j=0;j<6;j++)dark.box(0x1a1f2b,q*.367,.845+j*.022,tailZ-.32-j*.09,.61,.034,.042);
       if(model42===47)for(const f of [-1,1])for(let k=0;k<9;k++)strip.box(0xff2611,q*(.47+k*.05),.58+f*(k-4)*.038,tailZ+.137,.054,.029,.018);
       if(model42===45)for(let k=0;k<6;k++)strip.box(0xd1eeff,q*(.44+.063*k),.49+k*.018,nose-.157,.069,.02,.015);
     }
   }
   if(model42===56||model42===55)for(const q of [-1,1]){
     strip.box(0xe82416,q*.847,1.157,tailZ+.08,.039,.92,.024);
     strip.box(0xf0fbff,q*.83,.72,nose-.12,.044,.53,.023);
   }
   const gt41=[43,46,47,48].includes(u.style32),performance41=gt41||u.style32===42||[7,9,11].includes(design?.[1]||u.style32);
   if(gt41){
     for(const q of [-1,1])dark.box(0x111820,q*.45,1.051,tailZ-.19,.036,.455,.164);
     dark.box(0x171c22,0,1.266,tailZ-.12,2.033,.058,.34);
   }
   for(const side of [-1,1]){
     const half41=design?.[3]??.966;
     dark.box(0x121922,side*(half41-.012),suv?.256:.174,(f+r)/2,.098,.059,r-f-2*rad-.18);
     if(performance41){
       for(let i=0;i<4;i++)dark.box(0x18232b,side*(half41+.024),.464+i*.04,r-rad-.235,.046,.021,.21-i*.022);
       for(let i=0;i<5;i++)dark.box(0x192329,side*(.47+.102*i),.275,nose-.129,.052,.16-i*.015,.086);
       strip.box(0xff3524,side*.38,roof*.507,tailZ+.084,.765,.019,.02);
     }else if(suv){
       for(let i=0;i<4;i++)dark.box(0x555f64,side*(half41+.014*i),.233,.03,.012,.009,1.43);
       if(![52,53,54].includes(model42))dark.box(0x151e22,side*.66,roof+.008,.42,.047,.04,1.84);
     }
     if(u.style32===44)for(let j=0;j<14;j++)dark.box(0xd7dbda,side*(.02+j*.029),.692,nose-.143,.014,.539,.029);
     if(u.style32===42)for(let j=0;j<5;j++)dark.box(0x11181e,side*.205,.32+j*.092,nose-.138,.357,.07,.033);

     for(let j=0;j<7;j++){
       const x=side*(.39+.07*j),h=roof*(suv?.47:.49);
       dark.box(0x121c27,x,h+.006*j,nose-.082,.076,.092,.052);
       strip.box(0xd6f4ff,x,h+.023+.006*j,nose-.111,.069,.016,.016);
       strip.box(0xf94520,x,h+.02,tailZ+.071,.066,.018,.016);
     }
     dark.box(0x121920,side*.89,.215,nose+.32,.07,.093,.56);
     dark.box(0x223246,side*.57,.225,nose-.079,.58,.048,.12);
   }
   dark.box(0x111920,0,suv?.586:.414,nose-.012,1.15,suv?.38:.23,.044);
   for(let i=-8;i<=8;i++)dark.box(0x58636e,i*.062,suv?.586:.414,nose-.037,.018,suv?.34:.19,.016);
   dark.box(0x1a212b,0,suv?.29:.192,nose,1.76,.071,.178);
   dark.box(0x141a22,0,suv?.31:.23,tailZ,1.68,.156,.122);
   for(let k=-3;k<=3;k++)dark.box(0x29313a,k*.164,.19,tailZ,.025,.137,.207);
   for(const q of [-1,1]){
     dark.box(0x1b2229,q*.91,.219,0,.095,.082,2.09);
     dark.cyl(0x8c939f,q*.661,.297,tailZ+.053,.077,.202,Math.PI/2);
     dark.cyl(0x101419,q*.661,.297,tailZ+.157,.058,.012,Math.PI/2);
     if(suv&&![52,53,54].includes(model42))dark.box(0x353c46,q*.54,roof+.016,.41,.063,.072,1.91);
     if(gt)dark.box(0x192329,q*.46,roof*.751,tailZ-.24,.044,.186,.09);
     const door=u.doors[q<0?0:1],detail=new R.Batch();
     const X=door.position.x,Y=door.position.y,Z=door.position.z;
     detail.box(0x192329,q*.996-X,roof*.672-Y,-.78-Z,.237,.075,.096);
     detail.box(0x212835,q*1.104-X,roof*.705-Y,-.788-Z,.201,.119,.136);
     detail.box(0xb8d1dc,q*1.104-X,roof*.705-Y,-.718-Z,.17,.088,.012);
     detail.box(0xabb6bb,q*.949-X,roof*.556-Y,-.11-Z,.027,.032,.166);
     detail.add(door,R.solid);
   }
   if(u.style32>=6){
     const truck=u.style32===6||u.style32===10,race=u.style32===7||u.style32===9;
     for(const q of [-1,1]){
       if(design){
         const n=u.style32, sport=n<=16||n===24||n>=25&&n<=30||n===40, luxury=n>=21&&n<=24||n>=37;
         const h=design[2]*.47;
         const chrome=luxury||n===20?0xc7d2de:0x263339;
         const grille=n===15?.21:n===23?.36:n===21||n===18?.415:.54;
         dark.box(0x0b1016,q*grille*.5,h-.153,nose-.052,grille-.02,luxury?.43:.32,.08);
         for(let i=0;i<8;i++)dark.box(chrome,q*(.03+grille*i/8),h-.154,nose-.1,.013,luxury?.41:.266,.017);
         if(n===20||n===24||n===35||n===29){
           for(let j=0;j<(n===24?2:1);j++){
             const x=q*(.704-j*.194);
             dark.cyl(chrome,x,h-.061,nose-.08,.116-j*.03,.098,Math.PI/2);
             strip.cyl(0xfff9df,x,h-.061,nose-.132,.093-j*.03,.02,Math.PI/2);
           }
         }else for(let i=0;i<7;i++){
           const y=h+(sport?.018:0)*i;
           strip.box(0xe4faff,q*(.46+.055*i),y,nose-.093,.061,n===21?.02:.041,.029);
           if(n===21||n===18||n===19)strip.box(0xc1eaff,q*(.46+.055*i),y-.079,nose-.09,.058,.027,.018);
         }
         if(n===16||n===14||n===30||n===27)for(let i=0;i<2;i++)strip.cyl(0xff2513,q*(.48+.24*i),h+.07,tailZ+.032,.088,.044,Math.PI/2);
         else for(let i=0;i<5;i++)strip.box(0xff170c,q*(.42+i*.09),h+.04+(n%3)*.015*i,tailZ+.046,.084,.047,.032);
         if(sport){
           dark.box(0x111820,q*.947,.209,0,.107,.08,2.19);
           dark.box(0x151921,q*.693,.311,nose-.049,.368,.163,.106);
           if(n===13||n===16||n===28||n===30){
             dark.box(0x191e26,q*.54,h+.19,tailZ-.14,.04,.22,.08);
             dark.box(0x182027,q*.425,h+.3,tailZ-.14,.85,.051,.213);
           }
         }else dark.box(chrome,q*.94,suv?.31:.217,.13,.106,.047,2.34);
         if(n>=25){
           const electric=[37,39,41].includes(n);
           if(n===25||n===28)for(let j=0;j<5;j++)strip.box(0xecfdff,q*(.55+.048*j),h-.035*j,nose-.1,.06,.031,.028);
           if(suv){
             dark.box(chrome,q*.91,.32,.14,.21,.069,2.27);
             if(n===33||n===35)dark.box(0x14191d,q*.942,.34,1.44,.105,.29,.61);
           }
           if(n===32||n===39)dark.box(0xb29869,q*.434,h-.15,nose-.118,.018,.448,.02);
           if(electric)dark.box(0x1a232b,q*.24,h-.133,nose-.121,.48,.27,.017);
           if(sport)for(let j=0;j<4;j++)dark.box(0x11161d,q*(.42+j*.084),.257,tailZ+.068,.025,.16,.28);
           if(n===26||n===37||n===40)strip.box(0xf32d17,q*.39,h+.099,tailZ+.074,.78,.026,.015);
         }
         if(n===20||n===35)dark.box(0x1a2026,q*.51,1.98,.53,.054,.073,2.39);
       }
       if(u.style32===11){
         dark.box(0x101319,q*.97,.223,.06,.094,.089,1.8);
         dark.box(0x14161c,q*.65,.394,nose-.026,.371,.238,.079);
         for(let i=0;i<6;i++){
           strip.box(0xfaffff,q*(.46+i*.058),.59+i*.019,nose-.04,.065,.034,.019);
           strip.box(0xff150d,q*(.43+i*.065),.643-i*.018,tailZ+.043,.073,.032,.023);
         }
         dark.box(0x17191e,q*.43,.826,tailZ-.13,.054,.145,.085);
         dark.box(0x17191e,q*.417,.912,tailZ-.13,.846,.051,.183);
       }
       if(u.style32===12){
         dark.box(0x151821,q*.22,.579,nose-.048,.39,.373,.052);
         for(let j=0;j<6;j++)dark.box(0x697381,q*(.069+j*.059),.579,nose-.079,.018,.31,.019);
         strip.box(0xf3fbff,q*.636,.766,nose-.063,.35,.026,.026);
         strip.box(0xff3016,q*.591,.831,tailZ+.025,.441,.032,.02);
         dark.box(0x24282d,q*.567,roof-.022,.384,.062,.056,1.48);
       }
       if(u.style32===9){
         for(let n=0;n<4;n++){
           dark.box(0x12191f,q*(.36+n*.087),.35,nose-.079,.038,.245,.073);
           strip.box(0xff3716,q*(.4+n*.118),.572,tailZ+.029,.079,.094,.032);
         }
         dark.box(0x161b20,q*.98,.226,.12,.095,.128,1.67);
       }
       if(u.style32===10){
         dark.box(0x1a2428,q*.69,.496,nose-.119,.073,.624,.089);
         dark.box(0x344549,q*.69,.634,nose-.185,.221,.226,.063);
         strip.box(0xfff1bd,q*.69,.63,nose-.223,.181,.157,.031);
         dark.box(0x242d30,0,.364,nose-.152,1.81,.098,.097);
       }
       if(truck){
         dark.box(0x182027,q*.635,roof+.014,.44,.057,.065,1.98);
         dark.box(0x33393b,q*.997,.239,0,.153,.063,2.09);
         dark.box(0x15191e,q*.716,.682,nose-.022,.329,.39,.089);
         strip.box(0xff3010,q*.78,.822,tailZ+.042,.099,.36,.043);
         for(let j=0;j<3;j++)strip.box(0xe8fdff,q*.71,.59+j*.095,nose-.079,.252,.03,.02);
       }else if(race){
         dark.box(0x15181e,q*.53,.866,tailZ-.26,.05,.32,.109);
         dark.box(0x18191b,q*.873,1.026,tailZ-.26,.037,.133,.28);
         dark.box(0x1c252c,q*.672,.389,nose-.043,.34,.23,.073);
         strip.box(0xedffff,q*.65,.611,nose-.052,.413,.028,.03);
         for(let i=0;i<5;i++)dark.box(0x232534,q*(.23+i*.1),.22,tailZ,.04,.18,.32);
       }else{
         dark.box(0xbac2c8,q*.943,.372,0,.021,.039,2.02);
         strip.box(0xff240e,q*.63,.73,tailZ+.042,.411,.046,.02);
         strip.box(0xdbfaff,q*.612,.716,nose-.048,.429,.047,.032);
       }
     }
     if(race){
       dark.box(0x171c24,0,1.013,tailZ-.26,1.77,.048,.244);
       dark.box(0x15181f,0,.174,nose-.058,1.81,.045,.21);
     }
     if(truck)for(let j=-2;j<=2;j++)dark.box(0x262d32,0,roof+.035,.45+j*.42,1.27,.042,.062);
   }
   if(u.style32===5){
     dark.box(0x13171d,0,.178,nose-.025,1.8,.062,.17);
     dark.box(0x191d23,0,.899,tailZ-.18,1.78,.058,.2);
     for(const q of [-1,1]){
       dark.box(0x202834,q*.54,.814,tailZ-.18,.05,.174,.1);
       dark.box(0x15191e,q*.67,.45,nose-.027,.34,.24,.073);
       dark.box(0x141920,q*.953,.196,0,.091,.083,1.78);
       for(let i=0;i<3;i++){
         strip.box(0xe4faff,q*(.55+.096*i),.653+.016*i,nose-.047,.074,.038,.03);
         strip.box(0xff2a15,q*(.52+.098*i),.67,tailZ+.026,.045,.13,.032);
         dark.box(0x171a1c,q*(.21+.122*i),.225,tailZ-.038,.042,.15,.27);
       }
     }
   }
   if(u.style32===4){
     // Twin roof rails, split diffuser and satin grille.
     for(const side of [-1,1]){
       dark.box(0x28303a,side*.56,roof-.009,.19,.062,.055,1.23);
       dark.box(0x151a23,side*.92,.215,0,.108,.11,1.98);
       dark.box(0x1b2028,side*.653,.491,nose-.024,.35,.28,.044);
       for(let i=0;i<4;i++)dark.box(0x51565f,side*.65,.398+i*.052,nose-.05,.31,.018,.026);
       strip.box(0xff2819,side*.713,.813,tailZ+.021,.081,.146,.034);
       strip.box(0xe8fcff,side*.69,.795,nose-.014,.344,.022,.029);
       dark.box(0x1a2028,side*.604,.45,tailZ+.029,.455,.113,.066);
       for(let i=0;i<2;i++)dark.cyl(0x9ca3ad,side*(.55+i*.134),.31,tailZ+.048,.053,.183,Math.PI/2);
     }
     dark.box(0x171b23,0,roof-.036,1.065,1.392,.046,.24);
   }
   if(gt)dark.box(0x171b23,0,roof*.824,tailZ-.224,1.74,.054,.176);
   strip.box(0xe82217,0,design?design[2]*.52:[0,.735,.955,.735,.875,.765,1.01,.694,.81,.738,1.02,.708,.895][u.style32],tailZ+.012,1.52,.021,.024);
   strip.add(body,R.light);
 }
 dark.add(body,R.solid);
 R.cabin18(body,id,roof,len);
 const bay=new T.Group();body.add(bay);u.bay=bay;bay.visible=false;
 RW.tour12.engine(bay,id,waist*.86,back?.33*len:-.48*len,back?.46*len:-.32*len);
 const lamp=c=>new T.MeshBasicMaterial({color:c});
 u.head=lamp(0xffffff);u.tail=u.lamps14;u.signal=lamp(0xffae14);
 const offset40=[0,-.038,.066][u.ride40||0]||0;
 if(offset40)for(const child of body.children)if(!u.wheels.includes(child)&&!child.userData.fixedHub43)child.position.y+=offset40;
 u.hubs43=()=>{for(const wheel of u.wheels){
   const carrier=wheel.userData.caliper43;
   if(carrier){carrier.position.copy(wheel.position);carrier.rotation.y=wheel.rotation.y}
 }};
 u.parts15=bins.filter(x=>x.length).map(x=>x.length/3);
};
})(RW,THREE);
