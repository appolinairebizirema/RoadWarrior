// Compact meshes built from rings. Parts with fixed transforms share one draw call.
(function(R,T){
'use strict';
const pi=Math.PI,boxG=new T.BoxGeometry(),unit=new T.CylinderGeometry(1,1,1,16),geoBall=new T.IcosahedronGeometry(1,0);
const tmp=new T.Object3D(),point=new T.Vector3(),normal=new T.Vector3(),normalMat=new T.Matrix3(),color=new T.Color();
class Batch {
 constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 put(g,col,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0){
   const off=this.p.length/3,ps=g.attributes.position,ns=g.attributes.normal;
   tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.scale.set(w,h,d);tmp.updateMatrix();
   normalMat.getNormalMatrix(tmp.matrix);color.set(col);
   for(let i=0;i<ps.count;i++){
     point.fromBufferAttribute(ps,i).applyMatrix4(tmp.matrix);
     normal.fromBufferAttribute(ns,i).applyMatrix3(normalMat).normalize();
     this.p.push(point.x,point.y,point.z);this.n.push(normal.x,normal.y,normal.z);this.c.push(color.r,color.g,color.b);
   }
   if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(off+g.index.array[i]);
   else for(let i=0;i<ps.count;i++)this.i.push(off+i);
   return this;
 }
 box(...a){return this.put(boxG,...a)}
 cyl(col,x,y,z,r,h,rx=0,ry=0,rz=0){return this.put(unit,col,x,y,z,r,h,r,rx,ry,rz)}
 leaf(...a){return this.put(geoBall,...a)}
 quad(col,a,b,c,d){
   const off=this.p.length/3;color.set(col);
   normal.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).cross(point.set(c[0]-a[0],c[1]-a[1],c[2]-a[2])).normalize();
   for(let v of [a,b,c,d]){this.p.push(...v);this.n.push(normal.x,normal.y,normal.z);this.c.push(color.r,color.g,color.b)}
   this.i.push(off,off+1,off+2,off,off+2,off+3);
 }
 geometry(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));
   g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g;
 }
 add(parent,mat){
   if(!this.p.length)return;
   const m=new T.Mesh(this.geometry(),mat);parent.add(m);return m;
 }
}
function paintTexture(w,h,draw){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;
}
const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const flares=paintTexture(128,128,c=>{
 let a=c.createRadialGradient(64,64,1,64,64,64);
 a.addColorStop(0,'#fff');a.addColorStop(.14,'#ffffffa5');a.addColorStop(.44,'#ffffff36');a.addColorStop(1,'#ffffff00');
 c.fillStyle=a;c.fillRect(0,0,128,128);
});
function glow(parent,col,x,y,z,w,h,opacity=1,flat=false){
 const opts={map:flares,color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity};
 const obj=flat?new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial(opts)):new T.Sprite(new T.SpriteMaterial(opts));
 if(flat)obj.rotation.x=-pi/2;obj.scale.set(w,h,1);obj.position.set(x,y,z);parent.add(obj);return obj;
}
const shade=paintTexture(128,256,c=>{
 c.filter='blur(7px)';c.fillStyle='black';c.fillRect(12,18,104,221);
});
const shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity:.81});
const palette=[0x0672fe,0xea262e,0xffad06,0x2ae8ab,0x8818ff,0xfcfcff,0x293248,0xf50389];
let carTemplate=null,carLoadPromise=null;

// A continuous panoramic light probe. Buildings and bright strips break up the lacquer highlights.
const studio=paintTexture(2048,1024,(c,w,h)=>{
 const r=R.random(478),g=c.createLinearGradient(0,0,0,h);
 for(const [p,v] of [[0,'#254576'],[.28,'#4b759e'],[.405,'#a4cef9'],[.46,'#ffd8a5'],[.51,'#777685'],[.59,'#242e41'],[1,'#10161d']])g.addColorStop(p,v);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let x=0;x<w;){
   let b=12+r()*44,y=154+r()*92;
   c.fillStyle=r()>.25?'#132036':'#394860';c.fillRect(x,y,b,277-y);
   c.fillStyle='#7190b6';c.fillRect(x,y,b,1);
   for(let j=x+2;j<x+b-4;j+=6)for(let i=y+3;i<258;i+=9){
     c.fillStyle=r()>.77?'#ffe4bc':r()>.51?'#6c96be':'#263d53';c.fillRect(j,i,4,5);
   }
   x+=b+2+r()*11;
 }
 for(let i=0;i<10;i++){
   c.fillStyle=i%2?'#ffc680':'#ffffff';
   c.fillRect(10+104*i,130+(i%3)*28,37,6);
   c.fillRect(19+104*i,133+(i%3)*28,2,87);
 }
});
const rig={dusk:{value:0},haze:{value:new T.Color(0x878da3)},range:{value:200},quality:{value:3},studio:{value:studio}};
const vertexShader=`
 varying vec3 N, P, base, objectPoint;
 void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   N=mat3(modelMatrix)*normal;
   P=world.xyz; base=color; objectPoint=position;
   gl_Position=projectionMatrix*viewMatrix*world;
 }`;
const fragmentShader=`
 uniform sampler2D studio;
 uniform float dusk,range,quality;
 uniform vec3 haze;
 varying vec3 N,P,base,objectPoint;
 const float PI=3.14159265;
 void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-P);
   if(dot(n,v)<0.)n=-n;
   vec3 r=reflect(-v,n);
   vec2 uv=vec2(.5+atan(r.x,r.z)*.159155,.5+asin(clamp(r.y,-1.,1.))*.31831);
   vec3 env=texture2D(studio,uv).rgb;
   if(quality>2.5){
     vec2 blur=vec2(.0011,.0017);
     env=env*.4+
       texture2D(studio,uv+vec2(blur.x,0.)).rgb*.15+
       texture2D(studio,uv-vec2(blur.x,0.)).rgb*.15+
       texture2D(studio,uv+vec2(0.,blur.y)).rgb*.15+
       texture2D(studio,uv-vec2(0.,blur.y)).rgb*.15;
   }
   float ndv=max(dot(n,v),.001),edge=pow(1.-ndv,5.);
   float sky=smoothstep(-.42,.85,n.y);
   vec3 l=normalize(vec3(-.62,.86,-.43));
   float ndl=max(dot(n,l),0.);
   vec3 h=normalize(v+l);
   float ndh=max(dot(n,h),.001),vdh=max(dot(v,h),0.);
   float orangePeel=.5+.5*sin(objectPoint.x*191.3+sin(objectPoint.z*173.7)*.7+objectPoint.y*240.);
   float rough=clamp(.205+(orangePeel-.5)*.026,.17,.27);
   float a=rough*rough,a2=a*a;
   float denom=ndh*ndh*(a2-1.)+1.;
   float D=a2/max(PI*denom*denom,.0001);
   float k=(rough+1.)*(rough+1.)*.125;
   float Gv=ndv/(ndv*(1.-k)+k),Gl=ndl/(ndl*(1.-k)+k);
   float metallic=.72;
   vec3 f0=mix(vec3(.04),base,metallic);
   #ifdef GLAZING
   rough=.105;metallic=0.;f0=vec3(.075,.085,.095);
   a=rough*rough;a2=a*a;denom=ndh*ndh*(a2-1.)+1.;
   D=a2/max(PI*denom*denom,.0001);k=(rough+1.)*(rough+1.)*.125;
   Gv=ndv/(ndv*(1.-k)+k);Gl=ndl/(ndl*(1.-k)+k);
   #endif
   vec3 F=f0+(1.-f0)*pow(1.-vdh,5.);
   vec3 directSpec=D*Gv*Gl*F/max(4.*ndv*ndl,.001);
   vec2 nuv=vec2(.5+atan(n.x,n.z)*.159155,.5+asin(clamp(n.y,-1.,1.))*.31831);
   vec3 diffuseEnv=texture2D(studio,nuv).rgb;
   vec3 finish=base*(1.-metallic)*(diffuseEnv*(.18+.3*sky)+ndl*vec3(1.45,1.32,1.16));
   finish+=directSpec*vec3(1.35,1.24,1.12)*(1.-.34*dusk);
   finish+=env*F*(.54+.19*sky);
   float coatRough=.115,coatA=coatRough*coatRough,coatA2=coatA*coatA;
   float coatDenom=ndh*ndh*(coatA2-1.)+1.;
   float coatD=coatA2/max(PI*coatDenom*coatDenom,.0001);
   float coatK=(coatRough+1.)*(coatRough+1.)*.125;
   float coatGv=ndv/(ndv*(1.-coatK)+coatK),coatGl=ndl/(ndl*(1.-coatK)+coatK);
   float coatF=.04+.96*pow(1.-vdh,5.);
   float clearcoat=coatD*coatGv*coatGl*coatF/max(4.*ndv*ndl,.001);
   #ifdef GLAZING
   finish=base*.17+env*(.28+.58*edge)+directSpec*vec3(.7,.82,1.);
   #else
   finish+=vec3(.92,.97,1.)*clearcoat*(.9-.38*dusk);
   #endif
   float lampDist=mod(P.z+12.,24.)-12.;
   float lamp=exp(-lampDist*lampDist*.068);
   #ifdef GLAZING
     lamp*=.15;
   #endif
   finish*=1.-.31*dusk;
   finish+=lamp*(vec3(.117,.076,.028)*sky+vec3(.65,.41,.22)*pow(max(0.,r.y),19.));
   finish*=.58+.42*smoothstep(-.75,.71,n.y);
   float fog=smoothstep(range*.16,range,length(P-cameraPosition));
   gl_FragColor=vec4(mix(finish,haze,fog),1.);
   #include <tonemapping_fragment>
   #include <encodings_fragment>
 }`;
function enamel(glass){
 const m=new T.ShaderMaterial({uniforms:rig,vertexShader,fragmentShader,
   defines:glass?{GLAZING:1}:{},vertexColors:true,side:T.DoubleSide});
 m.userData.shared=true;return m;
}
const shell=enamel(false),glazing=enamel(true);
shadowMat.userData.shared=true;
const tireG=new T.CylinderGeometry(1,1,1,36);
const rimG=new T.TorusGeometry(.284,.014,6,36),rubberG=new T.TorusGeometry(.323,.049,9,40);
function wheel(body,q,z,rims){
 const axle=new T.Group(),b=new Batch(),trim=[0xc6ced8,0xe4a54b,0x47c5f5,0xfe5546][rims];
 axle.position.set(q*.897,.37,z);body.add(axle);
 b.put(tireG,0x0b0c10,0,0,0,.36,.266,.36,0,0,pi/2);
 b.put(rubberG,0x111318,q*.104,0,0,1,1,1,0,pi/2);
 b.put(rimG,trim,q*.15,0,0,1,1,1,0,pi/2);
 b.put(tireG,0x1e2330,q*.135,0,0,.282,.018,.282,0,0,pi/2);
 b.put(tireG,0x60616a,q*.145,0,0,.218,.012,.218,0,0,pi/2);
 for(let i=0;i<8;i++){
   let a=i*pi/4;
   b.box(0x161920,q*.155,.174*Math.cos(a),.174*Math.sin(a),.024,.224,.05,a);
   for(let k of [-1,1])b.box(trim,q*.173,.164*Math.cos(a+k*.16),.164*Math.sin(a+k*.16),.02,.24,.018,a+k*.31);
 }
 b.cyl(0x161a23,q*.183,0,0,.068,.027,0,0,pi/2);
 b.cyl(trim,q*.199,0,0,.032,.007,0,0,pi/2);
 b.add(axle,shell);return axle;
}
// Smooth parametric panels with independently computed normals at the seams.
function patch(batch,color,n,m,at){
 const v=[],ix=[],geo=new T.BufferGeometry();
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   v.push(...at(i/n,j/m));
   const k=j*(n+1)+i;if(j<m&&i<n)ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);
 geo.computeVertexNormals();batch.put(geo,color);
}
const band=(b,c,n,f)=>patch(b,c,n,1,f);
const sq=x=>x*x,bump=x=>Math.exp(-x*x);

function car(id,s={},kind='hero'){
 if(kind==='hero'&&carTemplate)return realisticCar(id,s);
 const group=new T.Group(),body=new T.Group();group.add(body);group.userData.body=body;
 const hero=kind==='hero',truck=kind==='truck'||kind==='boss',cop=kind==='patrol'||kind==='drone';
 const paint=new Batch(),glass=new Batch(),trim=new Batch(),led=new Batch();
 const col=cop?0xf0f2ff:kind==='boss'?0x871536:palette[s.paint]||R.cars[id][5];
 const ink=0x0c0f15,tint=[0x112539,0x03070b,0x214357][s.tint||0];
 const stripe=[0xc6e6fa,0x201c21,0xf5cb62,0x1e1928,0x174165,0xfff4d3][id];
 const pattern=hero?s.pattern:0,deck=[0,-.026,.145,.018,.085,-.03][id],arch=1.436;
 const top=[1.34,1.268,1.59,1.305,1.456,1.255][id];
 const back=[1.51,1.61,1.7,1.46,1.58,1.38][id];
 const wheels=body.userData.wheels=[];body.userData.jets=[];
 const width=z=>.936+.129*bump((z-1.37)/.68)+.096*bump((z+1.47)/.65)-.077*Math.pow(Math.abs(z)/2.21,10);
 const belt=z=>.841+.055*Math.sin(z*.985)+deck*(.6+.4*Math.sin(z))+.057*bump((z+1.32)/.53)-.166*Math.pow(Math.max(0,-z/2.21),6);
 const edge=z=>.142+.079*Math.pow(Math.abs(z/2.21),10);
 function flank(u,z,q){
   const dz=Math.abs(z)-arch;
   let low=Math.abs(dz)<.405?.373+Math.sqrt(Math.max(0,.164-dz*dz)):edge(z);
   let f=.947+.053*Math.sin(u*2.31)+.017*bump((u-.1)*18)-.019*bump((u-.42)*6);
   return [q*width(z)*f,low+(belt(z)-low)*u,z];
 }
 function hood(a,z,lift=0){
   const c=Math.abs(a);
   return [width(z)*a*.986,belt(z)+.047*(1-c*c)+.037*bump((c-.81)*8)+lift,z];
 }
 patch(paint,col,hero?32:10,hero?46:15,(u,v)=>hood(u*2-1,v*4.42-2.21));
 const tailZ=a=>2.21+.078*(1-a*a);
 const rear=(a,h,lift=0)=>[a*width(2.21)*.987,h+deck,tailZ(a)+lift];
 patch(paint,col,24,8,(u,v)=>{
   const a=u*2-1;return [a*width(2.21)*(.946+.055*Math.sin(2.31*v)),edge(2.21)+v*(hood(a,2.21)[1]-edge(2.21)),tailZ(a)-.031*Math.exp(-sq((v-.39)*9))];
 });
 patch(paint,col,20,5,(u,v)=>{
   const a=u*2-1;return [a*width(-2.21)*(.95+.05*Math.sin(2.31*v)),.206+v*(hood(a,-2.21)[1]-.206),-2.21-.09*(1-a*a)];
 });
 const aP=-.426,bP=.36+deck*1.6;
 function roof(a,z){
   return [.695*a,top-.054*a*a-.032*sq((z-.01)/.61),z];
 }
 patch(paint,col,18,8,(u,v)=>roof(u*2-1,aP+(bP-aP)*v));
 for(let dir of [-1,1]){
   const end=dir===1?back:-1.153,mid=dir===1?bP:aP;
   const wind=(a,v)=>{
     const start=roof(a,mid),e=hood(a*.849,end,.008);
     return [start[0]*(1-v)+e[0]*v,start[1]*(1-v)+e[1]*v+.039*Math.sin(pi*v),mid+(end-mid)*v+dir*.085*(1-a*a)*Math.sin(pi*v)];
   };
   patch(glass,tint,18,8,(u,v)=>wind(2*u-1,v));
   if(hero&&dir===1)for(let k=2;k<=9;k++){
     band(trim,0x344452,14,(u,v)=>{let pt=wind((u-.5)*1.77,(k+.026*v)/11);pt[1]+=.004;return pt});
   }
   for(let q of [-1,1]){
     patch(paint,col,4,9,(u,v)=>{
       const p=wind(q*(.928+.072*u),v);
       p[1]+=.009-.02*u;p[0]+=q*(.035+v*.066)*u;return p;
     });
   }
 }
 for(let q of [-1,1]){
   const cuts=[-2.21,-arch-.406,-arch-.404,-arch+.404,-arch+.406,arch-.406,arch-.404,arch+.404,arch+.406,2.21];
   for(let j=1;j<cuts.length;j++){
     let lo=cuts[j-1],hi=cuts[j];
     patch(paint,col,hi-lo<.01?1:hero?20:7,hero?7:3,(u,v)=>flank(v,lo+u*(hi-lo),q));
   }
   for(let z of [-arch,arch]){
     if(hero){
       wheels.push(wheel(body,q,z,s.rims||0));
       band(trim,0x121625,28,(u,v)=>{
         const yy=.37+(.395+.014*v)*Math.sin(u*pi),zz=z+(.401+.014*v)*Math.cos(u*pi);
         return [q*(width(zz)+.006),yy,zz];
       });
     }else{
       trim.cyl(0x0b0e14,q*.91,.365,z,.376,.29,0,0,pi/2);
       trim.cyl(0x596678,q*1.054,.365,z,.245,.02,0,0,pi/2);
     }
   }
   const side=(u,v)=>{
     let z=aP+(bP-aP)*u,foot=-1.153+(back+1.153)*u;
     return [q*(.728+.184*v+.026*Math.sin(v*pi)),roof(1,z)[1]*(1-v)+(belt(foot)+.025)*v,z*(1-v)+foot*v];
   };
   patch(glass,tint,12,5,side);
   for(let k of [.0,.67,.91]){
     patch(paint,k===.67?ink:col,3,9,(u,v)=>{
       let pt=side(k+u*(k===.67?.035:k>.9?.09:.048),v);
       pt[0]+=.011*q;return pt;
     });
   }
   band(paint,col,10,(u,v)=>[q*(.69+.048*v),roof(1,aP+(bP-aP)*u)[1]-.033*v,aP+(bP-aP)*u]);
   band(trim,ink,17,(u,v)=>{let p=side(u,1-.047*v);p[0]+=.02*q;return p});
   trim.box(ink,q*.96,.165,0,.117,.103,2.17);
   paint.box(col,q*.986,.206,0,.051,.031,2.071);
   trim.box(ink,q*.913,.97+deck,-.674,.282,.047,.126,0,0,q*.28);
   paint.put(new T.SphereGeometry(1,12,8),col,q*1.034,1.017+deck,-.693,.142,.073,.108,0,-q*.35);
   trim.box(ink,q*1.034,1.014+deck,-.603,.193,.089,.023,0,-q*.18);
   if(hero){
     trim.box(ink,q*.977,.79+deck,.588,.018,.027,.171);
     band(trim,ink,14,(u,v)=>{
       let p=flank(u,.8+v*.007-.08*Math.sin(u*pi),q);p[0]+=.004*q;return p;
     });
     for(let j=0;j<4;j++)trim.box(ink,q*.981,.377+j*.052,.811-j*.045,.032,.028,.26,-.23);
     trim.box(ink,q*.648,.37,-2.278,.336,.173,.046,0,q*.127);
     led.box(0xf5fbff,q*.618,.558,-2.281,.4,.042,.033,0,q*.122,.086*q);
     if(pattern){
       const off=pattern===1?.042:.246,ww=pattern===1?.063:.155;
       band(paint,stripe,14,(u,v)=>{let a=q*(off+ww*v),p=roof(a/.695,aP+(bP-aP)*u);p[1]+=.004;return p});
       for(const [z0,z1] of [[-2.21,-1.155],[back,2.21]]){
         band(paint,stripe,12,(u,v)=>{const z=z0+(z1-z0)*u;return hood(q*(off+ww*v)/width(z),z,.007)});
       }
     }
   }
 }
 trim.box(ink,0,.185,-2.254,1.803,.056,.205);
 trim.box(ink,0,.355,-2.306,.875,.235,.055);
 // Recessed rear lights, double blades and a finned lower diffuser.
 band(trim,0x080b14,24,(u,v)=>rear((u-.5)*1.96,.625+.188*v+.05*sq(2*u-1),.009));
 band(led,0xe60020,24,(u,v)=>rear((u-.5)*1.92,.727+.018*v+.059*sq(2*u-1),.019));
 band(trim,0x10151f,20,(u,v)=>rear((u-.5)*1.962,.153-deck+(.212+.087*deck)*v+.033*sq(u*2-1),.012));
 band(trim,0x09111c,26,(u,v)=>rear((u-.5)*1.925,.59+.009*v+.041*sq(u*2-1),.005));
 trim.box(ink,0,.167,2.17,1.821,.069,.237);
 for(let k=-2;k<=2;k++)trim.box(ink,k*.176,.212,2.248,.024,.151,.182,.2);
 for(let q of [-1,1]){
   for(let j=0;j<2;j++){
     band(led,j===0?0xff1023:0xfb001b,15,(u,v)=>{
       const a=.387+.562*u;return rear(q*a,.722-j*.074+.055*u*u+.028*v+.034*u,.024);
     });
   }
   band(led,0xffc1af,14,(u,v)=>rear(q*(.416+.518*u),.738+.055*u*u+.031*u+.008*v,.027));
   for(let k=0;k<3;k++)led.box(0xff2233,q*(.532+k*.068),.714+deck+.015*k,2.294-.011*k,.023,.071,.022,0,0,-.35*q);
   trim.box(ink,q*.744,.494+deck,2.226,.214,.127,.046,0,-q*.15);
   led.box(0xd20d18,q*.755,.475+deck,2.259,.204,.021,.031,0,-q*.17);
   for(let i=0;i<2;i++){
     const x=q*(.567+i*.195);
     trim.put(tireG,0x575d68,x,.291,2.271,.09,.136,.09,pi/2);
     trim.put(tireG,0xacb3bf,x,.291,2.341,.091,.012,.091,pi/2);
     trim.put(tireG,0x060709,x,.291,2.29,.079,.126,.079,pi/2);
   }
   if(s.spoiler===2||kind==='rival')trim.box(ink,q*.59,1.02+deck,1.927,.044,.254,.127,.33);
 }
 if(s.spoiler===2||kind==='rival'){
   trim.box(ink,0,1.162+deck,1.988,2.034,.048,.215,.105);
   for(let q of [-1,1])trim.box(ink,q*1.014,1.174+deck,1.988,.032,.114,.263);
 }else if(s.spoiler){
   band(trim,ink,28,(u,v)=>{const a=2*u-1;return [a*.923,.891+deck+.09*v-.027*a*a,2.11-.093*a*a+.14*v]});
   band(trim,0x222838,28,(u,v)=>{const a=2*u-1;return [a*.923,.981+deck-.027*a*a,2.25-.093*a*a-.109*v]});
 }
 if(truck){
   paint.box(col,0,1.71,0,2.08,2.21,3.92);trim.box(ink,0,1.797,2.032,1.96,2.009,.152);
   for(let i=0;i<7;i++)trim.box(0x414656,0,.957+i*.262,2.118,1.846,.238,.024);
   for(let q of [-1,1])led.box(0xff1d17,q*.873,1.86,2.147,.053,1.78,.066);
 }
 if(cop){
   trim.box(ink,0,top+.026,0,1.127,.086,.31);
   for(let q of [-1,1])led.box(q===1?0x008cff:0xff1735,q*.27,top+.12,.5,.5,.104,.284);
 }
 for(let q of [-1,1])led.box(0xf3faff,q*.035,.68+deck,2.332,.076,.013,.012,0,0,q*.42);
 paint.add(body,shell);glass.add(body,glazing);trim.add(body,solid);led.add(body,light);
 if(hero){
   // Soft contact patches under each wheel anchor the tread to the road.
   for(const w of wheels){
     let contact=glow(group,0x000000,w.position.x,.048,w.position.z,.94,1.41,.94,true);
     contact.material.blending=T.NormalBlending;
   }
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(3.23,5.95),shadowMat);
 shadow.rotation.x=-pi/2;shadow.position.y=.047;group.add(shadow);
 if(hero){
   const neon=[0,0x079fff,0xff1571,0x48ff54][s.neon||0];
   if(neon)glow(group,neon,0,.05,.38,4.5,5.5,.32,true);
   const plate=paintTexture(256,72,(c,w,h)=>{
     c.fillStyle='#202631';c.fillRect(0,0,w,h);c.fillStyle='#eba733';c.fillRect(6,5,w-12,h-10);
     c.fillStyle='#1053a1';c.fillRect(6,5,32,62);c.fillStyle='#fff';c.font='bold 15px sans-serif';c.fillText('RW',9,50);
     c.fillStyle='#17161b';c.font='900 51px sans-serif';c.textAlign='center';c.fillText(s.plate||'BOLT',142,55,195);
   });
   let tag=new T.Mesh(new T.PlaneGeometry(.551,.154),new T.MeshBasicMaterial({map:plate}));
   tag.position.set(0,.489+deck,2.305);body.add(tag);
   body.userData.brakes=[];
   for(let q of [-1,1]){
     body.userData.brakes.push(glow(body,0xff0014,.623*q,.742+deck,2.326,1.34,.55,.64));
     glow(group,0xff071b,.705*q,.044,2.64,.84,2.84,.57,true);
     const fire=glow(body,0x34eaff,.64*q,.297,2.481,.59,.52,.97);
     body.userData.jets.push(fire,glow(group,0x098cff,.64*q,.085,3,.73,3.79,.95,true));
   }
 }
 if(kind==='boss')group.scale.set(1.58,1.22,1.3);
 return group;
}
function mergeInto(target,mesh,material,transform){
 const source=mesh.geometry;
 if(!source.attributes.position||Object.keys(source.morphAttributes).length||transform.determinant()<0)return false;
 const geometry=source.clone();geometry.applyMatrix4(transform);geometry.clearGroups();
 const signature=Object.keys(geometry.attributes).sort().map(name=>{
   const a=geometry.attributes[name];return `${name}:${a.itemSize}:${a.normalized}:${a.array.constructor.name}`;
 }).join(',');
 const key=material.uuid+'|'+signature;
 let batch=target.get(key);
 if(!batch){
   batch={material,attributes:{},indices:[],vertexCount:0};
   for(const [name,attribute] of Object.entries(geometry.attributes)){
     batch.attributes[name]={itemSize:attribute.itemSize,normalized:attribute.normalized,
       Constructor:attribute.array.constructor,parts:[]};
   }
   target.set(key,batch);
 }
 for(const [name,attribute] of Object.entries(geometry.attributes)){
   batch.attributes[name].parts.push(attribute.array);
 }
 const start=batch.vertexCount;
 if(geometry.index){
   for(const index of geometry.index.array)batch.indices.push(start+index);
 }else{
   for(let i=0;i<geometry.attributes.position.count;i++)batch.indices.push(start+i);
 }
 batch.vertexCount+=geometry.attributes.position.count;
 geometry.dispose();
 return true;
}
function addMerged(parent,batches){
 for(const batch of batches.values()){
   const geometry=new T.BufferGeometry();
   for(const [name,attribute] of Object.entries(batch.attributes)){
     const array=new attribute.Constructor(batch.vertexCount*attribute.itemSize);
     let offset=0;
     for(const part of attribute.parts){array.set(part,offset);offset+=part.length}
     geometry.setAttribute(name,new T.BufferAttribute(array,attribute.itemSize,attribute.normalized));
   }
   const IndexArray=batch.vertexCount>65535?Uint32Array:Uint16Array;
   geometry.setIndex(new T.BufferAttribute(new IndexArray(batch.indices),1));geometry.computeBoundingSphere();
   parent.add(new T.Mesh(geometry,batch.material));
 }
}
function realisticCar(id,s){
 const group=new T.Group(),body=new T.Group(),model=carTemplate.clone(true);
 group.add(body);body.add(model);group.userData.body=body;group.userData.realistic=true;
 body.userData.realistic=true;body.userData.wheels=[];body.userData.brakes=[];body.userData.jets=[];
 const color=palette[s.paint]??R.cars[id][5],tint=[0x112539,0x03070b,0x214357][s.tint||0];
 const rimColor=[0xc6ced8,0xe4a54b,0x47c5f5,0xfe5546][s.rims||0];
 const plate=paintTexture(256,72,(c,w,h)=>{
   c.fillStyle='#171d25';c.fillRect(0,0,w,h);c.fillStyle='#e2e8eb';c.fillRect(5,5,w-10,h-10);
   c.fillStyle='#15549b';c.fillRect(5,5,30,62);c.fillStyle='#fff';c.font='bold 15px sans-serif';c.fillText('RW',8,49);
   c.fillStyle='#14191f';c.font='900 48px sans-serif';c.textAlign='center';c.fillText(s.plate||'BOLT',143,54,190);
 });
 plate.colorSpace=T.SRGBColorSpace;
 model.rotation.y=Math.PI;model.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3());
 const offset=new T.Vector3(-center.x,-bounds.min.y,-center.z);
 const offsetMatrix=new T.Matrix4().makeTranslation(offset.x,offset.y,offset.z);
 const materialCache=new Map(),wheelRoots=[];
 const wheelNodes=new Set();
 const getMaterial=source=>{
   if(materialCache.has(source))return materialCache.get(source);
   const material=source.clone(),name=(material.name||'').toLowerCase();
   material.envMap=studio;material.envMapIntensity=1.35;
   if(name.includes('paint')){
     material.color.setHex(color);material.metalness=Math.max(material.metalness,.3);
     material.roughness=Math.min(material.roughness,.27);material.clearcoat=1;material.clearcoatRoughness=.08;
   }else if(name.includes('rim')){
     material.color.setHex(rimColor);material.metalness=.86;material.roughness=.21;
   }else if(name==='glass'){
     material.color.setHex(tint);
   }else if(name.includes('license')){
     material.map=plate;material.color.setHex(0xffffff);material.needsUpdate=true;
   }
   materialCache.set(source,material);return material;
 };
 model.traverse(o=>{
   if(/^Wheel(Front|Rear)[LR]$/.test(o.name)){
     o.userData.baseX=o.rotation.x;o.userData.baseY=o.rotation.y;
     o.userData.isFront=o.name.startsWith('WheelFront');
     o.userData.carWheel=true;wheelRoots.push(o);
     o.traverse(child=>wheelNodes.add(child));
     body.userData.wheels.push(o);
   }
   if(/steering.*emblem/i.test(o.name))o.visible=false;
 });
 model.updateMatrixWorld(true);
 const staticBatches=new Map(),wheelBatches=new Map(wheelRoots.map(root=>[root,new Map()]));
 const inverse=new T.Matrix4();
 model.traverse(o=>{
   if(!o.isMesh)return;
   o.geometry.userData.shared=true;
   if(!o.visible)return;
   if(Array.isArray(o.material)){
     o.material=o.material.map(getMaterial);return;
   }
   o.material=getMaterial(o.material);
   let merged;
   if(wheelNodes.has(o)){
     let root=o;
     while(root&&!root.userData.carWheel)root=root.parent;
     inverse.copy(root.matrixWorld).invert();
     merged=mergeInto(wheelBatches.get(root),o,o.material,inverse.clone().multiply(o.matrixWorld));
   }else{
     merged=mergeInto(staticBatches,o,o.material,offsetMatrix.clone().multiply(o.matrixWorld));
   }
   if(merged)o.visible=false;
 });
 addMerged(body,staticBatches);
 for(const root of wheelRoots)addMerged(root,wheelBatches.get(root));
 model.position.copy(offset);
 model.updateMatrixWorld(true);
 const wingMaterial=new T.MeshPhysicalMaterial({color:0x11151d,metalness:.5,roughness:.27,clearcoat:.7});
 if(s.spoiler){
   const wing=new T.Mesh(new T.BoxGeometry(1.76,.065,.19),wingMaterial);
   wing.position.set(0,.98,1.72);body.add(wing);
   const support=new T.BoxGeometry(.055,.19,.09);
   for(const x of [-.59,.59]){
     const post=new T.Mesh(support,wingMaterial);post.position.set(x,.86,1.7);body.add(post);
   }
 }
 if(s.pattern){
   const stripe=[0xc6e6fa,0x201c21,0xf5cb62,0x1e1928,0x174165,0xfff4d3][id];
   const spread=s.pattern===1?.085:.31,radius=s.pattern===1?.022:.046;
   const path=[[-1.95,.79],[-1.4,.91],[-.91,1.08],[-.49,1.28],[.28,1.31],[.67,1.19],[1.25,.94],[1.9,.8]];
   const material=new T.MeshPhysicalMaterial({color:stripe,metalness:.24,roughness:.38,clearcoat:.65});
   for(const side of [-1,1]){
     const curve=new T.CatmullRomCurve3(path.map(([z,y])=>new T.Vector3(side*spread,y,z)));
     body.add(new T.Mesh(new T.TubeGeometry(curve,48,radius,6,false),material));
   }
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(3.23,5.95),shadowMat);
 shadow.rotation.x=-pi/2;shadow.position.y=.047;group.add(shadow);
 for(const side of [-1,1]){
   body.userData.brakes.push(glow(body,0xff0014,side*.62,.76,1.98,1.34,.55,.64));
   body.userData.jets.push(glow(body,0x34eaff,side*.64,.3,2.14,.59,.52,.97));
   glow(group,0x098cff,side*.64,.085,2.7,.73,3.79,.95,true);
 }
 if(s.neon){
   const neon=[0,0x079fff,0xff1571,0x48ff54][s.neon]||0;
   if(neon)glow(group,neon,0,.05,.38,4.5,5.5,.32,true);
 }
 body.userData.realistic=true;
 return group;
}
function loadCarConcept(){
 if(carTemplate)return Promise.resolve(carTemplate);
 if(carLoadPromise)return carLoadPromise;
 carLoadPromise=new Promise((resolve,reject)=>{
   const parse=()=>{
     if(typeof window.RW_CAR_CONCEPT_GLB!=='string'){
       reject(new Error('Car Concept asset script did not define its model data'));return;
     }
     try{
       const binary=atob(window.RW_CAR_CONCEPT_GLB),bytes=new Uint8Array(binary.length);
       for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
       studio.mapping=T.EquirectangularReflectionMapping;studio.needsUpdate=true;
       new T.GLTFLoader().parse(bytes.buffer,'',gltf=>{
         carTemplate=gltf.scene;resolve(carTemplate);
       },reject);
     }catch(error){reject(error)}
   };
   if(typeof window.RW_CAR_CONCEPT_GLB==='string'){parse();return}
   const script=document.createElement('script');
   script.src='models/CarConcept.js';
   script.onload=parse;
   script.onerror=()=>reject(new Error('Could not load models/CarConcept.js'));
   document.head.appendChild(script);
 });
 return carLoadPromise;
}
Object.assign(R,{Batch,solid,light,shell,car,loadCarConcept,paintTexture,glow,palette,flares,rig});
})(RW,THREE);
