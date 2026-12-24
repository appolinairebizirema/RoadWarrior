(function(R,T){
const L=R.life16,N=R.network15,P=N.points;
const junction=i=>N.adj[i].length>=3&&N.adj[i].filter(a=>a.width>=5).length>=2;
function stop(i,x,z,t){
 const phase=(t+i%12)%22;
 return Math.abs(x)>Math.abs(z)?phase>9.3:phase<11||phase>20.3;
}
L.red=(car,g,len)=>{
 if(!junction(car.b)||len-car.d>13||len-car.d<3)return false;
 const a=P[car.a],b=P[car.b];return stop(car.b,b[0]-a[0],b[1]-a[1],g.t);
};
L.drive=(g,dt)=>{
 const m=g.world15,{e,d}=m.road;
 if(e.dirt)g.v*=Math.exp(-dt*.095);
 // Wheel contact now handles the speed humps.
};
function marker(){
 const group=new T.Group(),b=new R.Batch();
 b.cyl(0x464f58,0,2,0,.061,4);b.box(0x152029,0,3.55,0,.39,1.04,.27);b.add(group,R.solid);
 for(let i=0;i<3;i++){
   const o=new T.Mesh(new T.SphereGeometry(.131,10,6),new T.MeshBasicMaterial());
   group.add(o);o.position.set(0,3.87-.312*i,.13);
 }
 const map=R.paintTexture(96,64,c=>c.clearRect(0,0,96,64));
 const counter=new T.Mesh(new T.PlaneGeometry(.68,.45),new T.MeshBasicMaterial({map,toneMapped:false}));
 counter.position.set(0,4.365,.12);group.add(counter);group.timer22=map;
 return group;
}
L.street=(v,g,t)=>{
 const m=g.world15,group=v.district15.group;
 if(!group.lamps){
   group.lamps=Array.from({length:16},()=>marker());
   group.walk=Array.from({length:window.mobile16?5:14},(_,i)=>R.person21(group,i+1,false,false,true));
   group.add(...group.lamps);
 }
 if(!m.local||g.t>=m.scan16||Math.hypot(m.scanX-m.x,m.scanZ-m.z)>35){
   m.scanX=m.x;m.scanZ=m.z;m.scan16=g.t+.6;
   m.local=N.near(m.x,m.z,2).filter(e=>Math.hypot(e.p[0]-m.x,e.p[1]-m.z)<116).sort((a,b)=>Math.hypot(a.p[0]-m.x,a.p[1]-m.z)-Math.hypot(b.p[0]-m.x,b.p[1]-m.z));
 }
 let n=0,k=0;m.cross20??=new Map();m.cross20.clear();
 for(const e of m.local){
   if(e.len>10&&k<group.walk.length&&(e.id%3===0||junction(e.a))){
     const person=group.walk[k++],walk=person.root,cross=junction(e.a)&&e.kind>=2;
     // Cross once during the red interval for vehicles on this axis.
     // Alternate sides each cycle, leaving a margin before traffic resumes.
     const clock=g.t+e.a%12-(Math.abs(e.x)>Math.abs(e.z)?9.3:20.3)+44;
     const progress=R.clamp((clock%22-1.25)/9.3,0,1);
     const pace=(1.02+.11*(e.id%5))*(g.wet?1.31:1);
     const phase=cross?Math.floor(clock/22)%2+progress:(g.t*pace/e.len+e.id*.263)%2,q=phase>1?2-phase:phase;
     const along=cross?Math.min(7.2,e.len*.68):q*e.len;
     let side=cross?(q*2-1)*(e.width+.92):(e.width+1.1)*(e.id%2?1:-1);
     if(cross&&(m.cup||R.cup25.unsafe(m,e.p[0]+along*e.x-e.z*side,e.p[1]+along*e.z+e.x*side))){
       person.wait25=phase<1?-1:1;
     }
     if(!cross||Math.abs(side)>=e.width+.83)person.wait25=0;
     if(person.wait25)side=person.wait25*(e.width+1.1);
     walk.visible=true;
     walk.position.set(e.p[0]+along*e.x-e.z*side,e.p[2]+(e.q[2]-e.p[2])*along/e.len+.092,e.p[1]+along*e.z+e.x*side);
     if(R.cup25.unsafe(m,walk.position.x,walk.position.z)||R.cup25.yard(walk.position.x,walk.position.z)){walk.visible=false;continue}
     if(cross&&Math.abs(side)<e.width+.37)m.cross20.set(e.a+','+e.b,walk.position);
     const waiting=cross&&(person.wait25||progress===0||progress===1);
     const heading=-e.angle+(phase>1?Math.PI:0)-(cross?Math.PI/2:0);
     walk.rotation.y=heading+(waiting?.41*Math.sin(g.t*1.93+e.id):0);
     const speed=cross?(e.width+.92)*2/9.3:pace;
     person.pose(g.t*speed/1.28+e.id,0,waiting?0:Math.min(1.18,.72+speed*.2),g.wet?.7:0,waiting&&e.id%5===0?.64+.12*Math.sin(g.t*4):0);
     if(g.wet&&!person.umbrella){
       const canopy=new T.Group(),fabric=new T.MeshStandardMaterial({color:[0x195475,0xc4533b,0xf5ad32,0x496958][k%4],side:T.DoubleSide});
       const cap=new T.Mesh(new T.SphereGeometry(.541,12,5,0,Math.PI*2,0,1.14),fabric);
       cap.scale.y=.61;cap.position.y=1.753;
       const pole=new T.Mesh(new T.CylinderGeometry(.009,.009,.91,6),new T.MeshStandardMaterial({color:0x39373a}));pole.position.y=1.59;
       canopy.add(cap,pole);canopy.position.set(.14,0,-.184);walk.add(canopy);person.umbrella=canopy;
     }
     if(person.umbrella)person.umbrella.visible=!!g.wet;
   }
   for(let dir of [1,-1]){
     const i=dir===1?e.b:e.a;
     if(n>=group.lamps.length||!junction(i)||e.len<9)continue;
     const p=P[i],x=e.x*dir,z=e.z*dir,r=e.width+1;
     const lamp=group.lamps[n++];lamp.visible=true;
     lamp.position.set(p[0]-x*7-z*r,p[2],p[1]-z*7+x*r);lamp.rotation.y=Math.atan2(-x,-z);
     const red=stop(i,x,z,g.t),soon=stop(i,x,z,g.t+1.5);
     const phase=(g.t+i%12)%22,axis=Math.abs(x)>Math.abs(z);
     const left=Math.ceil(axis?(red?22:9.3)-phase:(phase<11?11:phase<20.3?20.3:33)-phase);
     const key=left+(red?100:0);
     if(lamp.last22!==key){
       const c=lamp.timer22.image.getContext('2d');c.fillStyle='#162126';c.fillRect(0,0,96,64);
       c.font='bold 57px monospace';c.textAlign='center';c.fillStyle=red?'#fe6157':'#4cfed3';
       c.fillText(String(left).padStart(2,'0'),48,52);lamp.timer22.needsUpdate=true;lamp.last22=key;
     }
     lamp.children[1].material.color.setHex(red?0xff2010:0x421717);
     lamp.children[2].material.color.setHex(!red&&soon?0xffbb00:0x3e3315);
     lamp.children[3].material.color.setHex(!red&&!soon?0x32ff91:0x123829);
   }
 }
 for(;n<group.lamps.length;n++)group.lamps[n].visible=false;
 for(;k<group.walk.length;k++)group.walk[k].root.visible=false;
};
L.landmark=(u,i,b,l)=>{
 const concrete=0xddded5,glass=0x23415a,gold=0xffc645;
 if(i===0){
   b.box(concrete,0,3,12,2.4,1.1,13);
   b.box(concrete,0,3.14,12,14,.24,2.3);
   b.box(0x2d719f,0,4,17,.32,2.7,1.2);
   for(const q of [-1,1])b.cyl(glass,3*q,2.55,12,.57,1.4,Math.PI/2);
 }else if(i===5||i===16){
   for(let j=-2;j<3;j++){
     b.box(0x0b777a,j*5,3.65,12,4.8,.25,7);
     b.box(concrete,j*5,1.58,12,3,2.8,6);b.box(glass,j*5,2.04,15.03,2.69,1.12,.12);
     l.box(gold,j*5,2.05,15.15,1.44,.31,.06);
   }
 }else if([2,7,17,44].includes(i)){
   for(let j=-3;j<=3;j++){
     b.box(j%2?0xff9233:0x239985,j*4,3.28,10.6,3.93,.24,4.6,.14);
     b.box(0x814832,j*4,.54,12,3.52,1,.86);
     for(let k=0;k<9;k++)b.leaf(k%2?0xd93322:gold,j*4-1.53+.37*k,1.2,12,.24,.23,.2);
   }
 }else if([14,21,28].includes(i)){
   b.box(concrete,0,4.8,8.26,6,5,.17);l.box(0xe23441,0,5,8.44,1,3.4,.17);l.box(0xe23441,0,5,8.45,3.4,1,.17);
 }else if(i===6||i===12){
   for(let j=-8;j<=8;j++)b.box(0x7096a2,j*1.8,i===6?30:14,8.5,.23,i===6?60:28,.32);
   b.cyl(0xb5cad5,3,i===6?65:31,0,.18,13);
   l.cyl(0xff2525,3,i===6?71.5:37.5,0,.28,.65);
 }else if(i===26){
   b.box(0x505559,0,.2,12,23,.45,6);b.box(0x282c31,0,1.3,10,20,2.5,.5);
 }else if(i===3){
   for(let j=0;j<8;j++)l.put(new T.TorusGeometry(14.5-j*.68,.08,4,48),[0x56c6f4,0xffcb48,0x36e486][Math.floor(j/3)],0,4+j*1.29,0,1,1,1,Math.PI/2);
 }
};
})(RW,THREE);

(function(R,T){
 const L=R.life16,N=R.network15,old=L.landmark;
 L.landmark=(u,i,b,l)=>{
   old(u,i,b,l);
   const white=0xe1e6e4,glass=0x185171,steel=0x374b59;
   if(i===0){
     for(let k=-6;k<=6;k++){
       b.box(white,2.36*k,4.6,10,.18,9.2,.21);
       b.box(glass,2.36*k,5.5,9,2.29,6,.15);
       b.box(white,2.36*k,9.3,11,2.4,.41,6,-.11);
       l.box(0x9cddff,2.36*k,8.94,13.7,2.2,.12,.17);
     }
   }
   if(i===11||i===18){
     for(let k=0;k<48;k++){
       const a=k*Math.PI/24;
       b.box(white,20.5*Math.sin(a),7,16.6*Math.cos(a),.25,14,.37,.19,a);
       l.box([0x39baff,0xffcd27,0x00daa4][Math.floor(k/16)],20.75*Math.sin(a),10.8,16.82*Math.cos(a),1.78,.47,.22,0,a);
     }
   }
   if(i===3){
     for(let k=0;k<36;k++){
       const a=k*Math.PI/18;
       b.box(white,14.91*Math.sin(a),2.16,14.91*Math.cos(a),.16,4.72,.25,0,a);
     }
   }
   if([1,5,7,14,17,32,37,43].includes(i)){
     b.box(0x50565c,0,.02,13,25,.2,8);
     for(let k=-4;k<=4;k++)b.box(white,k*2.63,.15,13,.088,.02,5.1);
     b.box(0x038767,0,3.82,13,20,.4,6);
     b.box(0xffc925,0,3.84,16.05,20,.22,.09);
     for(let k of [-7,0,7]){
       b.cyl(steel,k,1.8,12,.15,3.58);
       b.box(white,k,.93,13,.94,1.6,.71);
       b.box(glass,k,1.32,13.38,.78,.5,.07);
     }
     for(let k=0;k<3;k++){
       const x=-5+k*1.35;
       for(const z of [13,14.27])b.cyl(0x20252c,x,.46,z,.31,.14,0,0,Math.PI/2);
       b.box(k%2?0xd24b32:0x3081d1,x,.76,13.6,.36,.47,1.08);
       b.box(steel,x,.99,13.49,.36,.11,.72);
       b.box(steel,x,1.2,14.15,.68,.07,.08);
     }
   }
 };
 L.cameraPost=(e,b,l,x,y,z)=>{
   if(!L.speedCamera(e))return;
   const a=-e.angle;
   b.cyl(0x45505a,x,y+1.9,z,.073,4);
   b.box(0xffda32,x,y+3.67,z,.56,.69,.48,0,a);
   for(const side of [-1,1])b.cyl(0x091422,x+side*e.x*.26,y+3.75,z+side*e.z*.26,.137,.1,Math.PI/2,a);
   if(e.id%24===0){
     x+=e.x*1.4;z+=e.z*1.4;
     b.box(0x17324a,x,y+.54,z,.37,.98,.28,0,a);
     b.box(0xbded37,x,y+1.21,z,.49,.58,.34,0,a);
     l.box(0xf9ffde,x,y+1.23,z,.51,.064,.35,0,a);
     b.leaf(0x854432,x,y+1.64,z,.145,.193,.143);
     b.cyl(0xf7fbff,x,y+1.82,z,.186,.12);
     b.box(0xc1f242,x+.27,y+1.32,z,.11,.52,.13,0,0,-.56);
   }
 };
})(RW,THREE);
