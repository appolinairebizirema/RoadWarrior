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
const environment=paintTexture(512,256,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h);
 for(let [t,col] of [[0,'#729df4'],[.24,'#254ba3'],[.34,'#fffaff'],[.415,'#fcb693'],[.46,'#253254'],[.5,'#030716'],[.61,'#233160'],[1,'#090913']])g.addColorStop(t,col);
 c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='#f1fdff';for(let j=0;j<16;j++)c.fillRect(j*32,73,4,45);
});environment.mapping=T.EquirectangularReflectionMapping;
const shell=new T.MeshPhongMaterial({vertexColors:true,specular:0x91bbff,shininess:45,envMap:environment,combine:T.AddOperation,reflectivity:.23,side:T.DoubleSide});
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
function car(id,s={},kind='hero'){
 const group=new T.Group(),body=new T.Group();group.add(body);
 const hero=kind==='hero',special=['truck','boss'].includes(kind),cop=kind==='patrol';
 const col=cop?0xefefec:kind==='boss'?0x902040:palette[s.paint]||R.cars[id][5];
 const stripe=[0x85dbff,0xffffff,0xd7ff8a,0xf6a7ff,0x43d0ff,0xfffbec][id],dark=0x0d1421,glass=[0x0d2341,0x030719,0x1a4359][s.tint||0];
 const neon=[null,0x12bcff,0xff2c89,0x84ff32][s.neon||0];
 const paint=new Batch(),base=new Batch(),lamps=new Batch();
 const deck=(id===2?.16:id===3?-.06:0),rear=2.12;
 // Build bevelled coachwork between cross sections from front to rear.
 function loft(rows,material,colour){
   let prev;
   for(let [z,w,y,hi,bev] of rows){
     let row=[[-w*.8,y,z],[-w,y+bev,z],[-w,hi-bev,z],[-w*.88,hi,z],[w*.88,hi,z],[w,hi-bev,z],[w,y+bev,z],[w*.8,y,z]];
     if(prev){
       for(let i=0;i<8;i++){let j=(i+1)%8;material.quad(colour,prev[i],row[i],row[j],prev[j])}
     }else for(let i=0;i<3;i++)material.quad(colour,row[i],row[i+1],row[6-i],row[7-i]);
     prev=row;
   }
   for(let i=0;i<3;i++)material.quad(colour,prev[i],prev[7-i],prev[6-i],prev[i+1]);
 }
 loft([[-2.25,.87,.19,.58,.09],[-1.82,.98,.16,.80,.12],[-1.15,.99,.16,.9,.14],[0,.935,.17,.82,.1],[1.24,1.01,.17,.96+deck,.13],[1.86,1.0,.18,.94+deck,.1],[rear,.94,.24,.88+deck,.09]],paint,col);
 loft([[-1.2,.84,.71,.88,.05],[-.38,.74,.76,1.304+deck,.075],[.47,.74,.79,1.32+deck,.07],[1.52,.85,.8,.966+deck,.042]],paint,glass);
 paint.box(col,0,1.322+deck,.05,1.33,.049,.91,-.018);
 if(id===2||id===4)base.box(dark,0,1.41+deck,.05,1.3,.105,.88);
 const pattern=s.pattern??1;
 for(const q of [-1,1]){
   const x=q*.99;
   paint.box(col,q*.73,1.09+deck,1.02,.09,.09,1.25,.34,q*.12);
   paint.box(col,q*.708,1.29+deck,.04,.07,.065,.95);
   base.box(dark,q*.86,1.016,-.64,.4,.06,.137);
   paint.box(col,q*1.048,1.06,-.61,.205,.093,.182,0,q*-.25);
   base.box(0x0a0d17,q*.965,.17,0,.116,.11,3.5);
   if(pattern){
     const sx=q*(pattern===1?.055:.226);
     paint.box(stripe,sx,1.352+deck,.05,.095,.012,.898,-.018);
     paint.box(stripe,sx,.949+deck,1.727,.096,.012,.51,.07);
     paint.box(stripe,sx,.764,-1.68,.1,.016,.99,-.212);
     for(let k=0;k<4;k++)paint.box(stripe,q*.976,.45,k*.22-.36,.02,.48,.055,.53);
   }
   // Tyres, hubs and spokes
   for(let z of [-1.41,1.4]){
     base.cyl(0x080a10,x*.92,.363,z,.37,.296,0,0,pi/2);
     base.cyl([0x8997ad,0xffaf27,0x16dbff,0xfd5856][s.rims||0],q*1.075,.363,z,.266,.025,0,0,pi/2);
     base.cyl(0x141e33,q*1.092,.363,z,.209,.023,0,0,pi/2);
     if(hero)for(let i=0;i<5;i++)base.box(0xccccdd,q*1.108,.363,z,.012,.043,.47,i*pi/5);
   }
   base.box(dark,q*.593,.399,2.11,.55,.235,.088,0,-q*.07);
   base.cyl(0x9facb8,q*.63,.307,2.17,.115,.175,pi/2);
   base.cyl(0x161526,q*.63,.307,2.2,.089,.18,pi/2);
   lamps.box(0xff1630,q*.616,.77+deck,2.155,.593,.072,.055,0,q*.023,q*.10);
   lamps.box(0xff9b7e,q*.608,.777+deck,2.19,.55,.019,.022,0,q*.023,q*.10);
   lamps.box(0xff1222,q*.82,.695+deck,2.15,.168,.057,.032);
   lamps.box(0xe6fcff,q*.647,.526,-2.26,.39,.055,.03);
   if(s.spoiler||kind==='rival')base.box(dark,q*.64,1.005+deck,1.83,.058,.22,.12,.23);
 }
 base.box(dark,0,.704+deck,2.102,1.858,.208,.07);
 base.box(0x131626,0,.202,2.05,1.9,.1,.35);
 lamps.box(0xf2283c,0,.731+deck,2.15,1,.022,.029);
 for(let i=-3;i<=3;i++)base.box(dark,i*.123,.221,2.174,.037,.14,.22);
 if(s.spoiler||kind==='rival'){
   base.box(s.spoiler===2?col:dark,0,1.124+deck,1.845,2.07,.053,.245,.13);
   for(let q of [-1,1])base.box(dark,q*1.02,1.142+deck,1.872,.045,.14,.265);
 }
 if(special){
   paint.box(col,0,1.73,0,2.01,1.95,3.6);base.box(dark,0,1.675,1.88,1.87,1.77,.17);
   for(let i=0;i<6;i++)lamps.box(i===5?0xff2c36:0xffad3c,0,.997+i*.265,2,1.67,.065,.06);
 }
 if(cop||kind==='drone'){
   base.box(dark,0,1.41,0,1.1,.17,.35);lamps.box(0xff2533,-.26,1.48,.03,.51,.15,.32);lamps.box(0x009aff,.26,1.48,.03,.51,.15,.32);
 }
 paint.add(body,shell);base.add(body,solid);lamps.add(body,light);
 let shadow=new T.Mesh(new T.PlaneGeometry(3.05,5.75),shadowMat);shadow.rotation.x=-pi/2;shadow.position.y=.044;group.add(shadow);
 body.userData.jets=[];
 if(hero){
   if(neon)glow(group,neon,0,.052,.7,4.6,6,.68,true);
   const plate=paintTexture(256,70,(c,w,h)=>{
     c.fillStyle='#ffad14';c.fillRect(0,0,w,h);c.fillStyle='#101222';c.font='900 55px sans-serif';c.textAlign='center';c.fillText(s.plate||'BOLT',128,56,233);
   });
   let tag=new T.Mesh(new T.PlaneGeometry(.565,.153),new T.MeshBasicMaterial({map:plate}));
   tag.position.set(0,.501,2.19);body.add(tag);
   for(let q of [-1,1]){
     glow(body,0xff0715,.638*q,.76+deck,2.225,1.2,.35,.86);
     glow(group,0xfe0026,.69*q,.05,2.46,.87,2.5,.64,true);
     let jet=glow(body,0x18cfff,.63*q,.32,2.42,.7,.57,1);
     let stream=glow(group,0x07abff,.63*q,.12,3,.65,3,1,true);
     body.userData.jets.push(jet,stream);
   }
 }
 if(kind==='boss')group.scale.set(1.58,1.22,1.3);
 group.userData.body=body;return group;
}
Object.assign(R,{Batch,solid,light,shell,car,paintTexture,glow,palette,flares});
})(RW,THREE);
