// Original landmarks in a condensed fictional Kigali. The existing 112 m
// traffic grid, stop lines, mission destinations and lot entrances stay valid.
(function(R,T){
'use strict';
const {altitude:H,dist}=R.city,{Batch}=R,pi=Math.PI;
const blue=0x193a50,steel=0x6a899b,ivory=0xd6d5ca,mint=0x32edd3,gold=0xffc34a;
function label(parent,text,x,y,z,width,hue='#f2fcff'){
 const map=R.paintTexture(768,104,(c,w,h)=>{
   c.fillStyle='#092034';c.fillRect(0,0,w,h);c.fillStyle=hue;
   c.fillRect(0,96,768,5);c.font='bold 67px sans-serif';c.textAlign='center';c.fillText(text,384,76,730);
 });
 const m=new T.Mesh(new T.PlaneGeometry(width,width*.1354),new T.MeshBasicMaterial({map}));
 m.position.set(x,y,z);parent.add(m);
}
function pedestrian(x,z,color,uniform=false){
 const p=R.walker(color),b=new Batch();
 b.box(0x392b23,0,1.616,-.127,.15,.027,.028);
 b.box(0x7b4e2d,0,1.58,-.142,.035,.055,.025);
 if(uniform){
    b.cyl(0x082340,0,1.793,0,.154,.112);b.box(0x182e54,0,1.75,-.117,.26,.023,.172);
    b.box(0xefef42,0,1.33,-.139,.34,.094,.052);
    b.box(0x182a3a,0,.991,0,.369,.126,.263);
    b.box(0xfcfcff,-.22,1.27,0,.117,.125,.147);
 }else if(color%2)b.box(0x253546,0,1.174,.156,.338,.473,.168);
 b.add(p,R.solid);p.position.set(x,H(x,z),-z);
 return p;
}
function landmark(parent,title,x,z,rotation,style){
 const root=new T.Group(),a=new Batch(),l=new Batch();
 root.position.set(x,H(x,z),-z);root.rotation.y=rotation;parent.add(root);
 let lights=null;
 function facade(w,floors,d,glass){
   a.box(blue,0,floors*1.68-1.23,0,w,floors*3.36+2.38,d);
   for(let k=0;k<floors;k++){
     a.box(ivory,0,3.36*k+3.12,0,w+.74,.4,d+.82);
     for(let i=-5;i<=5;i++){
       const u=i*w/11;
       a.box(glass,u,3.36*k+1.38,d/2+.09,w/11-.21,2.82,.21);
       if((i+k*3+8)%4===0)l.box(0xffcd93,u,3.36*k+2.37,d/2+.213,w/11-.38,.149,.06);
       a.box(steel,u+w/22,3.36*k+1.28,d/2+.26,.108,3.24,.54);
     }
   }
   a.box(0x242e3d,0,4,d/2+1.2,w+.7,.36,4.4);
   l.box(mint,0,4,d/2+3.46,w+.76,.108,.11);
   label(root,title,0,5.22,d/2+.7,w*.79);
 }
 if(style==='arena'){
   const barrel=new T.CylinderGeometry(16.5,14,12,52);
   a.put(barrel,blue,0,4.53,0,1,1,.88);
   a.put(new T.CylinderGeometry(16.9,16.9,.65,52),ivory,0,10.8,0,1,1,.89);
   for(let k=0;k<64;k++){
      const angle=k*pi/32,s=Math.sin(angle),c=Math.cos(angle);
      a.box(k%3?steel:ivory,15.84*s,5.5,14.25*c,.39,10.75,.61,.139,angle,.19);
   }
   for(const y of [3.6,9.38]){
     l.put(new T.TorusGeometry(16.51,.15,6,60),0x5cefff,0,y,0,1,.893,1,pi/2);
   }
   a.box(0x192d46,0,3.43,13.32,19,.58,5.3);label(root,title,0,6.34,15.2,15);
 }else if(style==='terminal'){
   facade(55,3,13,0x43718b);
   a.cyl(steel,22,12,-6,2.1,25);
   a.put(new T.CylinderGeometry(5.3,3.1,4.5,12),blue,22,24.4,-6);
   a.cyl(ivory,22,26.76,-6,5.48,.4);l.cyl(0xff2616,22,27.85,-6,.19,1.84);
   for(let i=-10;i<=10;i++)l.box(0xf1cd66,i*6,.4,-30,.25,.34,.63);
 }else if(style==='hub'){
   a.box(0x697480,0,-.77,0,45,1.94,20);
   for(let i=-3;i<=3;i++){
     const u=i*6;
     a.box(steel,u,3,0,.34,6.9,.52);
     a.box(ivory,u,6.21,0,5.9,.45,17,0,0,.17*(i%2?1:-1));
     l.box(gold,u,5.91,8.56,5.96,.21,.2);
     const bus=R.fleet(i+3,'bus');root.add(bus);
     bus.rotation.y=pi+.19;bus.position.set(u,.22,i%2?2:0);
   }
   label(root,title,0,7.3,8.75,19);
 }else if(style==='market'){
   for(let k=-4;k<=4;k++){
     a.box(0x6b462d,k*3.7,.54,0,3.14,1.1,1.27);
     a.box(k%2?0xe06827:0x18a994,k*3.7,2.55,0,3.68,.23,3,.21);
     a.cyl(steel,k*3.7-1.54,1.48,0,.083,3.06);
     for(let i=-4;i<=4;i++)a.leaf([0xff7b19,0xffc72a,0x8aba42][(i+k+12)%3],k*3.7+i*.33,1.18,.18,.17,.21,.2);
   }
 }else if(style==='lookout'){
   a.box(0x433f3b,0,.2,0,34,1.3,10);
   for(let j=-8;j<=8;j++)a.cyl(steel,2*j,1.43,-4.8,.083,1.85);
   a.box(gold,0,2.23,-4.8,32,.089,.09);
   label(root,title,0,2.92,2,11.4);
   for(let j=-8;j<=8;j++)a.box(j%2?0x4d7495:blue,j*8,-6,-65-(j%4)*7,6,14+7*Math.cos(j*3),9);
 }else{
   facade(style==='office'?29:37,style==='office'?6:7,16,style==='office'?0x456982:0x386c7d);
   for(const i of [-1,1])a.box(0xbe6143,i*11,8.33,8.82,1.33,20.6,1.03);
 }
 a.add(root,R.solid);lights=l.add(root,R.light);
 return {x,z,root,lights};
}
function aircraft(){
 const root=new T.Group(),b=new Batch(),l=new Batch();
 b.put(new T.SphereGeometry(1,18,14),ivory,0,0,0,1.56,1.64,14);
 b.box(0x1872ae,0,0,1,3.09,.42,15);
 b.box(0x1b689d,0,2.3,11,.42,5.61,2.98,.43);
 for(const q of [-1,1]){
   b.box(ivory,q*7,-.04,1.2,14,.33,3.27,0,-q*.35,q*.08);
   b.box(0x3e83bd,q*3,.19,10.71,6,.25,2.4,0,-q*.23);
   b.cyl(0x287cb4,q*5.81,-1.28,-1.27,1,3.52,pi*.5);
   b.cyl(0x112738,q*5.81,-1.28,-3.04,.77,.15,pi*.5);
   l.box(q>0?0x00ff94:0xff2c17,q*13.55,.53,3.23,.27,.2,.37);
 }
 b.add(root,R.solid);l.add(root,R.light);return root;
}
function populate(v){
 const parent=v.urban.root;
 const buildings=[
   landmark(parent,'BK ARENA',31,-193,-pi/2,'arena'),
   landmark(parent,'KIGALI HEIGHTS',-140,171,pi/2,'mall'),
   landmark(parent,'NYABUGOGO',-173,-25,0,'hub'),
   landmark(parent,'KACYIRU',84,52,pi/2,'office'),
   landmark(parent,'KIGALI INTERNATIONAL AIRPORT',151,-247,0,'terminal'),
   landmark(parent,'REBERO',-57,244,0,'lookout'),
   landmark(parent,'KIMIRONKO',163,123,pi,'market')
 ];
 const gate=new T.Group();gate.position.set(34,H(34,-63),63);gate.rotation.y=-pi/2;parent.add(gate);
 label(gate,'KIGALI CONVENTION CENTRE',0,4,20.1,21);
 const rings=[];
 for(let j=0;j<4;j++){
   const ring=new T.Mesh(new T.TorusGeometry(18.4*Math.cos(.178+j*.233),.119,5,64),new T.MeshBasicMaterial());
   ring.rotation.x=pi/2;ring.position.y=1.76+14*Math.sin(.178+j*.233);gate.add(ring);rings.push(ring);
 }
 const plane=aircraft();parent.add(plane);
 const crowd=[],rng=R.random(404);
 for(const [x,z,dx,dz,n] of [[10,-192,0,1,5],[10,-67,0,1,4],[161,121,1,0,8],[-174,-10,1,0,9],[-122,169,0,1,5],[122,-182,0,1,4],[163,-234,1,0,4],[102,49,0,1,3]]){
   for(let i=0;i<n;i++){
     const offset=(i-n/2)*3.21;
     const p=pedestrian(x,z,[0xf57233,0x279bc4,0x7e56ce,0xf1bc33,0xf8f8f2,0x009775][Math.floor(rng()*6)]);
     p.scale.setScalar(.86+rng()*.21);parent.add(p);
     crowd.push({p,x,z,dx,dz,offset,speed:.22+rng()*.19});
   }
 }
 for(const j of R.city.crossings){
   const x=j.x+10.8,z=j.z+10.9,p=pedestrian(x,z,0x164678,true);
   p.rotation.y=.75;parent.add(p);crowd.push({p,x,z,officer:true});
 }
 return {plane,buildings,crowd,rings};
}
function wings(v){
 const geo=new T.BufferGeometry(),attribute=new T.BufferAttribute(new Float32Array(9*6*3),3);
 geo.setAttribute('position',attribute);
 const flock=new T.Mesh(geo,new T.MeshBasicMaterial({color:0x222736,side:T.DoubleSide}));
 flock.frustumCulled=false;v.scene.add(flock);return flock;
}
R.living=(v,g,t,level)=>{
 if(!v.flock)v.flock=wings(v);
 v.flock.visible=level>0&&!g?.wet&&(g?.dark||0)<.7;
 if(v.flock.visible){
   const a=v.flock.geometry.attributes.position,origin=v.hero.position;
   for(let j=0;j<9;j++){
      const step=t*.16+j*.087,x=origin.x+67*Math.sin(step),z=origin.z-74*Math.cos(step)+j*.83;
      const y=origin.y+15+Math.sin(step*2)*3+Math.abs(j-4)*.55;
      for(const q of [-1,1]){
        const k=j*6+(q+1)*1.5;
        a.setXYZ(k,x,y,z-.28);a.setXYZ(k+1,x,y,z+.22);a.setXYZ(k+2,x+q*.82,y+.38*Math.sin(10*t+j),z+.21);
      }
   }
   a.needsUpdate=true;
 }
 if(!g?.city||g.trail)return;
 const city=v.cityscape||(v.cityscape=populate(v));
 if(!city.verge)city.verge=new R.Verge(v);
 city.verge.update(g,t,level);
 city.rings.forEach((m,j)=>m.material.color.setHSL((t*.064+j*.104)%1,.87,.6));
 for(const b of city.buildings)b.root.visible=dist(g,b)<v.scene.fog.far+28;
 const pass=(t*8)%440-220;
 city.plane.position.set(pass,29+8*Math.cos(t*.14),162-pass*.34);
 city.plane.rotation.set(.05,-1.27,.09*Math.sin(t*.18));
 for(const p of city.crowd){
   const {x,z,officer}=p;
   p.p.visible=dist(g,p)<(level<2?36:level>3?86:61);
   if(!p.p.visible)continue;
   if(officer){
     p.p.userData.joints[2].rotation.x=-1.31-.49*Math.cos(t*1.16);
     p.p.rotation.y=.7+.38*Math.sin(t*.53);continue;
   }
   const u=t*p.speed+p.offset,d=p.offset+Math.sin(u)*4;
   const px=x+p.dx*d,pz=z+p.dz*d;
   p.p.position.set(px,H(px,pz),-pz);
   p.p.rotation.y=-Math.atan2(p.dx,p.dz)+(Math.cos(u)>0?0:pi);
   p.p.userData.joints.forEach((o,i)=>o.rotation.x=Math.sin(t*7+p.offset)*[1,-1,-1,1][i]*.43*Math.abs(Math.cos(u)));
 }
};
})(RW,THREE);
