(function(R,T){
'use strict';
const {Batch,roadX:X,roadY:Y,paintTexture,solid,light,random}=R;
const pi=Math.PI;
function sky(t){
 const r=random(t[7]*79);
 return paintTexture(2048,512,(c,w,h)=>{
   const wild=['forest','alpine','lake'].includes(t[1]);
   for(let row=0;row<5;row++){
     const grey=['#968696','#736d86','#585971','#3a435d','#1d2d40'][row];
     for(let x=0;x<w;x++){
       let y=291+row*38+Math.sin(x*.012+4*row)*19+Math.cos(x*.029+row)*9+Math.sin(x*.053+row)*4+4*r();
       if(t[1]==='alpine')y-=Math.abs(Math.sin(x*.019+row))*92;
       c.fillStyle=grey;c.fillRect(x,y,1,h-y);
       if(!wild&&row>0&&r()<.72){
         const size=r()*2;
         c.fillStyle=r()<.8?'#ffa95d':'#f1f8fe';c.fillRect(x,y+r()*53,size,.79+r()*1.05);
       }
     }
   }
 });
}

const towers=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:R.rig,
 vertexShader:`varying vec3 p,n,hue;
 void main(){
   p=position;n=normal;hue=color;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 varying vec3 p,n,hue;
 uniform vec3 haze;
 uniform float range,dusk;
 float hash(vec2 p){return fract(sin(dot(p,vec2(41.34,31.232)))*2632.27);}
 void main(){
   float u=abs(n.x)>.5?p.z:p.x;
   vec2 grid=vec2(u*.64,p.y*.321);
   vec2 coord=fract(grid);
   vec2 id=floor(grid);
   float on=hash(id);
   float win=step(.08,coord.x)*step(.18,coord.y)*step(coord.x,.93)*step(coord.y,.87);
   float curtain=1.-.65*step(.875,fract(coord.x*4.));
   vec3 sky=vec3(.139,.187,.245)*smoothstep(-7.,35.,p.y)*(.56+.55*hash(vec2(id.x,.0)));
   vec3 panes=sky*(1.-.65*dusk)+hue*.38;
   float occupied=step(.765-dusk*.19,on);
   vec3 lamp=mix(vec3(1.,.58,.26),vec3(.65,.82,1.),step(.68,hash(id.yx+33.)));
   panes+=lamp*occupied*(.12+hash(id+19.)*.70)*curtain*(.35+.65*coord.y);
   vec3 wall=hue*.5+vec3(.012,.017,.022);
   if(coord.y<.045)wall*=2.;
   vec3 col=mix(wall,panes,win);
   col*=.66+.31*abs(n.z);
   col=mix(col,haze,smoothstep(range*.18,range,length(p-cameraPosition)));
   gl_FragColor=vec4(col,1.);
   #include <encodings_fragment>
 }`});
function building(walls,a,b,x,y,z,w,h,d,r,t){
 const shades=[0x2b3945,0x21283a,0x495966,0x263650];
 walls.box(shades[Math.floor(r()*4)],x,y+h/2,z,w,h,d);
 const c=t[1]==='neon'?(r()<.5?0xff3fb3:0x33ddff):r()>.5?0xf6b465:0x65c1ff;
 a.box(0x283040,x,y+h+.14,z,w+.38,.42,d+.36);
 a.box(0x293243,x,y+h+.86,z,w*.54,1.28,d*.62);
 if(r()>.58)b.box(c,x,y+h-.16,z,w+.11,.102,d+.12);
 if(r()>.54){
   a.box(0x384454,x,y+h+2.65,z,.125,5.6,.125);
   b.box(0xff2f25,x,y+h+5.5,z,.226,.176,.226);
 }
 if(r()>.5)b.box(c,x-Math.sign(x)*(w/2+.035),y+h/2,z+d*.49,.09,h,.117);
 for(let k=0;k<4;k++)a.box(0x182737,x-w*.47+k*w*.314,y+h/2,z+d/2,.185,h,.24);
}
function leaves(pine){
 const r=random(pine?16:18);
 return paintTexture(512,512,(c,w,h)=>{
   const leaf=(x,y,rad,shade)=>{
     const color=['#07191b','#0c2222','#173733','#255143','#41644a','#759176'];
     for(let i=0;i<143;i++){
       let ang=r()*pi*2,d=Math.sqrt(r())*rad;
       c.fillStyle=color[Math.min(5,Math.max(0,Math.floor(shade+1.68*r()-Math.sin(ang)*d/rad)))];
       c.beginPath();c.ellipse(x+Math.cos(ang)*d,y+Math.sin(ang)*d*.8,r()*5+1,r()*6+3,ang,0,pi*2);c.fill();
     }
   };
   function limb(x,y,x2,y2,w){
     c.lineCap='round';c.strokeStyle='#171d23';c.lineWidth=w;
     c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
   }
   limb(256,520,253,164,19);
   if(pine){
     for(let i=0;i<29;i++){
       let a=i/29,y=420-i*13;
       for(let q of [-1,1]){
         const x=252+q*(1-a)*126;
         limb(254,y-35,x,y,5);
         for(let u=0;u<4;u++)leaf(254+(x-254)*u/3,y-38+u*12,36-a*22,1+r()*2);
       }
     }
   }else{
     for(let i=0;i<22;i++){
       const a=r()*pi*2,d=Math.sqrt(r()),x=256+156*Math.cos(a)*d,y=200+103*Math.sin(a)*d;
       limb(256,374-r()*48,x,y,4+r()*6);limb(x,y,x+34,y-36,4);
     }
     for(let i=0;i<124;i++){
       const a=r()*pi*2,d=Math.sqrt(r()),x=256+179*Math.cos(a)*d,y=191+126*Math.sin(a)*d;
       leaf(x,y,18+r()*39,Math.max(.15,(328-y)*.013+.35*r()));
     }
   }
 });
}
const treeMats=[false,true].map(pine=>new T.MeshBasicMaterial({map:leaves(pine),alphaTest:.39,side:T.DoubleSide}));
const bulbMat=new T.MeshBasicMaterial({map:R.flares,transparent:true,opacity:.63,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,color:0xffb266});
// Crossed planes use a single indexed mesh per section for roadside foliage.
class Cards{
 constructor(){this.p=[];this.t=[];this.i=[]}
 add(x,y,z,w,h,r=0){
   const n=this.p.length/3,dx=Math.cos(r)*w*.5,dz=Math.sin(r)*w*.5;
   this.p.push(x-dx,y,z-dz,x+dx,y,z+dz,x-dx,y+h,z-dz,x+dx,y+h,z+dz);
   this.t.push(0,0,1,0,0,1,1,1);this.i.push(n,n+1,n+2,n+1,n+3,n+2);
 }
 finish(group,m){
   if(!this.i.length)return;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(this.t,2));g.setIndex(this.i);
   group.add(new T.Mesh(g,m));
 }
}
const domeUnit=new T.CylinderGeometry(1,1,1,56);
function dome(){
 const g=new T.Group(),a=new Batch(),b=new Batch(),p=pi/2;
 a.put(domeUnit,0x13263b,0,1,0,19.88,3,19.88);
 for(let i=0;i<35;i++){
   const rad=18*Math.cos(i/35*1.54),y=2.6+14*Math.sin(i/35*1.54);
   a.put(domeUnit,0x0d1932,0,y,0,rad,.76,rad);
   if(i%2===0)b.put(domeUnit,i<8?0x18ff98:i<14?0xffd025:0x2caaff,0,y+.17,0,rad+.12,.132,rad+.12);
 }
 const prng=random(90);
 for(let i=0;i<96;i++){
   const u=2*pi*i/96,px=Math.sin(u),pz=Math.cos(u);
   a.box(0x222935,px*20.06,1.27,pz*20.06,.074,3.23,.125,0,u);
   const lamp=prng()>.42?0xe1a76d:0x546075;
   for(let y of [.83,1.78])b.box(lamp,px*19.994,y,pz*19.994,1.08,.75,.129,0,u);
   a.box(0x202732,px*20.21,2.553,pz*20.21,1.43,.23,.77,0,u);
   if(i%3===0)for(let k=0;k<13;k++){
     let ang=(k+.5)*.112,rad=18*Math.cos(ang)+.32,h=14*Math.sin(ang)+2.6;
     a.box(0x394963,px*rad,h,pz*rad,.09,1.87,.08,-ang,u);
   }
 }
 for(let i=0;i<42;i++){
   let v=i*pi/21,x=Math.sin(v)*18.28,z=Math.cos(v)*18.28;
   a.box(0x283965,x,1.82,z,.16,4.15,.24,0,v);
   
 }
 a.add(g,solid);b.add(g,light);R.glow(g,0x1c8dff,0,8,0,69,48,.5);return g;
}
const cliff=new T.SphereGeometry(1,9,7);
function chunk(t,id){
 const group=new T.Group(),a=new Batch(),b=new Batch(),q=new Batch(),rng=random(id*521+33+t[7]);
 const start=id*48,walls=new Batch(),trees=new Cards(),bulbs=new Cards(),ground=new Batch();
 const style=t[1],urban=['city','neon','metro'].includes(style),forest=style==='forest'||style==='alpine',winter=style==='alpine';
 const signs=style==='neon'?0xff45bd:0xffb736;
 const verts=[],uv=[],indices=[];
 const xyz=(u,v,w)=>[X(v,t)+u,Y(v,t)+w,-v];
 for(let j=0;j<=12;j++){
   let z=start+j*4,x=X(z,t),y=Y(z,t);
   verts.push(x-8,y,-z,x+8,y,-z);uv.push(0,z/28,1,z/28);
   if(j===12)break;
   let k=j*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);
   function band(batch,c,x1,x2,h1,h2=h1){
     batch.quad(c,xyz(x1,z,h1),xyz(x2,z,h2),xyz(x2,z+4,h2),xyz(x1,z+4,h1));
   }
   band(ground,urban?0x14232a:t[5],-140,140,-.52);
   
   for(let u of [-1,1]){
     band(ground,0x3a4451,8.2*u,12*u,.04);
     band(ground,0x4a4e56,11.4*u,11.65*u,.06);
     const gap=urban&&Math.abs(((z+2-150+210+420)%420)-210)<4.1;
     if(gap)continue;
     band(a,0x424857,7.94*u,7.94*u,-.6,.68);
     band(a,0x778190,7.94*u,8.46*u,.68);
     band(b,j%5===0?signs:0x262d38,7.926*u,7.926*u,.37,.51);
     if(j%3===0){
       b.box(signs,x+7.89*u,y+.61,-z,.14,.082,.16);
       if(j%6===0){
         let xx=x+8.2*u;
         a.box(0x202d43,xx,y+3.75,-z,.14,8.4,.15);
         a.box(0x313644,xx-1*u,y+7.65,-z,2.6,.136,.195,0,0,-u*.26);
         a.box(0x232735,xx-2.36*u,y+8.045,-z,1.29,.158,.474);
         b.box(0xffedc3,xx-2.4*u,y+7.9,-z,1.05,.16,.33);
         bulbs.add(xx-2.4*u,y+5.0,-z+.177,5.8,5.8);
         bulbs.add(xx-2.4*u,y+7.58,-z+.177,4.8,.66);
         a.cyl(0x2e3442,xx,y+1.23,-z,.169,2.42);
         b.box(0xffbc56,xx,y+3.25,-z,.166,1.56,.17);
       }
     }
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(indices);geo.computeVertexNormals();const road=new T.Mesh(geo,R.paving);
 road.layers.set(1);group.add(road);ground.add(group,solid).layers.set(1);
 const tunnel=id>0&&id%12===8;
 if(tunnel){
   for(let j=0;j<12;j++){
     let z=start+j*4,x=X(z,t),y=Y(z,t);
     a.box(0x16243b,x,y+8.6,-z,22,1.25,5);
     for(let side of [-1,1]){
       a.box(0x394159,x+side*9.8,y+3.6,-z,1.75,9,4.4);
       b.box(0x90efff,x+side*6,y+7.8,-z,.24,.08,3.4);
     }
   }
 }
 for(let u of [-1,1]){
   for(let j=0;j<6;j++){
     const z=start+j*8,x=X(z,t),y=Y(z,t);
     const lake=style==='lake'&&u===1;
     if(lake){
       a.box(0x255d7c,x+65,y-.24,-z,111,.25,10);
       for(let i=0;i<13;i++)b.box(0x427c9e,x+13+rng()*26,y-.101,-z+3*rng(),.4+rng()*6,.015,.024);
       b.box(0x74d5fd,x+13+rng()*18,y,-z,1+rng()*6,.018,.034);continue;
     }
     if(j%2===0&&(urban||style==='desert')){
       let h=10+rng()*(style==='metro'?59:style==='neon'?48:25);
       if(t[0]!=='Kigali'||u===-1||!(id%16>=0&&id%16<=4))building(walls,a,b,x+u*(22+rng()*12),y-3,-z,9+rng()*6,h,12,rng,t);
     }
     if(!urban&&j%2===0){
       let ht=forest?14+rng()*28:5+rng()*14;
       a.put(cliff,winter?0xa0afbe:t[5],x+u*(forest?36:68),y-ht*.29,-z,21,ht*.57,24);
       if(winter)a.put(cliff,0xdde4f1,x+u*36,y+ht*.12,-z,15,ht*.18,17);
     }
     if(urban&&!tunnel&&style!=='metro'){
       for(let n=0;n<2;n++)trees.add(x+u*(11.18+n*.66),y-.77,-z-3.57*n,5.22,2.73,.88*u);
     }
     if(tunnel||style==='metro'||(urban&&j%2===1))continue;
     const tx=x+u*(11+rng()*5),ht=forest?5+rng()*6:3+rng()*3;
     
     if(winter){
       trees.add(tx,y-.62,-z,ht*1.2,ht*1.65);
       trees.add(tx,y-.62,-z,ht*1.16,ht*1.62,1.33);
     }else if(style==='desert'){
       a.cyl(0x34293b,tx,y+ht/2-1,-z,.23,ht+2);
       for(let i=0;i<6;i++)a.leaf(0x3d744b,tx+Math.sin(i)*1.55,y+ht,-z+Math.cos(i)*1.55,.7,.46,2.9,0,i);
     }else{
       const size=ht*1.48;
       trees.add(tx,y-.68,-z,size,size+.78,.15*u);
       trees.add(tx,y-.66,-z,size*.93,size+.65,1.65);
       if(forest)trees.add(tx+6*u,y-.78,-z-4,size*1.32,size*1.52);
     }
   }
 }
 a.add(group,solid);b.add(group,light);walls.add(group,towers);
 trees.finish(group,treeMats[+winter]);bulbs.finish(group,bulbMat);return group;
}
function gate(){
 const g=new T.Group(),a=new Batch(),b=new Batch();
 for(let u of [-1,1]){
   a.box(0x152133,u*7.63,3.7,0,.53,7.4,.55);b.box(0x30e7ff,u*7.63,3.7,.32,.2,7.4,.05);
 }
 a.box(0x0f1928,0,7.25,0,16,1.2,.7);
 for(let i=0;i<32;i++)b.box(0xe4fbff,i*.48-7.42,7.24+(i%2?-.24:.24),.399,.48,.48,.04);
 b.box(0x36ecff,0,6.64,0,16,.12,.84);
 a.add(g,solid);b.add(g,light);return g;
}
Object.assign(R,{sky,dome,chunk,gate,building,towers,Cards,treeMats,bulbMat});
})(RW,THREE);
