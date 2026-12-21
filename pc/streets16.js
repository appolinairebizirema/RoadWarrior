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
 if(e.kind===0)g.v*=Math.exp(-dt*.095);
 if(e.kind===1&&e.id%7===0&&e.len>16)g.ride.heave+=Math.max(0,1-Math.abs(d-e.len*.48))*.044;
};
function marker(){
 const group=new T.Group(),b=new R.Batch();
 b.cyl(0x464f58,0,2,0,.061,4);b.box(0x152029,0,3.55,0,.39,1.04,.27);b.add(group,R.solid);
 for(let i=0;i<3;i++){
   const o=new T.Mesh(new T.SphereGeometry(.131,10,6),new T.MeshBasicMaterial());
   group.add(o);o.position.set(0,3.87-.312*i,.13);
 }
 return group;
}
L.street=(v,g,t)=>{
 const m=g.world15,group=v.district15.group;
 if(!group.lamps){
   group.lamps=Array.from({length:16},()=>marker());
   group.walk=Array.from({length:window.mobile16?5:14},(_,i)=>R.walker([0x226082,0xf7ba45,0xf26a45,0x008d7f][i%4]));
   group.add(...group.lamps,...group.walk);
 }
 if(!m.local||g.t>=m.scan16||Math.hypot(m.scanX-m.x,m.scanZ-m.z)>35){
   m.scanX=m.x;m.scanZ=m.z;m.scan16=g.t+.6;
   m.local=N.near(m.x,m.z,2).filter(e=>Math.hypot(e.p[0]-m.x,e.p[1]-m.z)<116).sort((a,b)=>Math.hypot(a.p[0]-m.x,a.p[1]-m.z)-Math.hypot(b.p[0]-m.x,b.p[1]-m.z));
 }
 let n=0,k=0;
 for(const e of m.local){
   if(e.len>10&&k<group.walk.length&&(e.id%3===0||junction(e.a))){
     const walk=group.walk[k++],cross=junction(e.a)&&e.kind>=2;
     const phase=((g.t*.088+e.id*.263)%2),q=phase>1?2-phase:phase;
     const along=cross?Math.min(7.2,e.len*.68):q*e.len;
     const side=cross?(q*2-1)*(e.width+.92):(e.width+1.1)*(e.id%2?1:-1);
     walk.visible=true;
     walk.position.set(e.p[0]+along*e.x-e.z*side,e.p[2]+(e.q[2]-e.p[2])*along/e.len+.092,e.p[1]+along*e.z+e.x*side);
     walk.rotation.y=-e.angle+(phase>1?Math.PI:0)-(cross?Math.PI/2:0);
     walk.userData.joints.forEach((p,i)=>p.rotation.x=Math.sin(g.t*7+e.id)*(i===1||i===2?.49:-.49));
   }
   for(let dir of [1,-1]){
     const i=dir===1?e.b:e.a;
     if(n>=group.lamps.length||!junction(i)||e.len<9)continue;
     const p=P[i],x=e.x*dir,z=e.z*dir,r=e.width+1;
     const lamp=group.lamps[n++];lamp.visible=true;
     lamp.position.set(p[0]-x*7-z*r,p[2],p[1]-z*7+x*r);lamp.rotation.y=Math.atan2(-x,-z);
     const red=stop(i,x,z,g.t),soon=stop(i,x,z,g.t+1.5);
     lamp.children[1].material.color.setHex(red?0xff2010:0x421717);
     lamp.children[2].material.color.setHex(!red&&soon?0xffbb00:0x3e3315);
     lamp.children[3].material.color.setHex(!red&&!soon?0x32ff91:0x123829);
   }
 }
 for(;n<group.lamps.length;n++)group.lamps[n].visible=false;
 for(;k<group.walk.length;k++)group.walk[k].visible=false;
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
