// Independent upland course, coordinates shared by physics, map and camera.
(function(R,T){
'use strict';
const {hill:H,trail,off}=R.work;
const place=(o,x,z,a=0,y=0)=>{
 const sn=Math.sin(a),cs=Math.cos(a);
 o.position.set(x,H(x,z)+y,-z);
 o.rotation.set(Math.atan((H(x+sn,z+cs)-H(x-sn,z-cs))*.5),-a,
   Math.atan((H(x+cs,z-sn)-H(x-cs,z+sn))*.5),'YXZ');
};
class Ridge{
 constructor(view){
   const root=this.root=new T.Group();view.scene.add(root);
   const p=new R.Batch(),wood=new R.Batch(),rng=R.random(1210);
   const ground=new T.PlaneGeometry(560,560,192,192);
   ground.rotateX(-Math.PI/2);
   const v=ground.attributes.position,C=new T.Color(),colors=[];
   for(let i=0;i<v.count;i++){
     const x=v.getX(i),z=-v.getZ(i),y=H(x,z);
     v.setY(i,y);
     const gap=off({x,z});
     C.setHex(gap<5.95?0xc17b4a:gap<8?0x9c7337:0x648041);
     C.multiplyScalar(.7+.33*rng()+.19*Math.sin(x*.11+z*.19));colors.push(C.r,C.g,C.b);
   }
   ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals();
   root.add(new T.Mesh(ground,R.solid));
   const cone=new T.ConeGeometry(1,1,8),rock=new T.DodecahedronGeometry(1,0);
   for(let i=0;i<840;i++){
     const x=(rng()-.5)*531,z=(rng()-.5)*531,h=H(x,z);
     const range=off({x,z});if(range<9)continue;
     if(i%4===0){wood.put(rock,0x6e675b,x,h,-z,1.7,1.22,2.37,0,i);continue}
     const s=.64+rng()*.77;
     wood.cyl(0x503522,x,h+s,-z,.164*s,s*3.5);
     for(let j=0;j<2;j++)wood.put(cone,j?0x376439:0x20462b,x,h+s*(2.6+j*1.33),-z,s*(1.56-j*.47),3.36*s,s*(1.55-j*.44));
   }
   for(let i=0;i<53;i++){
     const a=i*2.3999,d=344+49*rng(),h=rng()*74+86;
     wood.put(cone,i%2?0x4e5c5b:0x695e51,Math.cos(a)*d,18,Math.sin(a)*d,54,h,53);
   }
   for(let j=1;j<trail.length;j++){
     const a=trail[j-1],b=trail[j],sn=Math.sin(R.city.heading(a,b)),cs=Math.cos(R.city.heading(a,b));
     for(let r=0;r<R.city.dist(a,b);r+=2.5){
       for(const q of [-1,1]){
         const x=a.x+r*sn+q*cs,z=a.z+r*cs-q*sn;
         const dir=R.city.heading(a,b),grade=Math.atan((H(x+sn,z+cs)-H(x-sn,z-cs))*.5);
         p.box(0x995635,x,H(x,z)+.115,-z,.39,.027,2.75,grade,-dir);
         if(!(r%15)){
           const X=x+q*cs*4,Z=z-q*sn*4;
           p.box(0x564634,X,H(X,Z)+.41,-Z,.124,1.27,.127);
           p.box(0xffd542,X,H(X,Z)+.994,-Z,.146,.182,.156);
         }
       }
     }
   }
   wood.add(root,R.solid);p.add(root,R.solid);
   const posts=new R.Batch();this.gate=new T.Group();root.add(this.gate);
   for(const q of [-1,1]){
     posts.box(0xff9b21,q*4.65,2.1,0,.23,6,.23);
     posts.box(0x102136,q*4.65,1.2,0,.34,2,.35);
     posts.box(0xffefba,q*4.65,4.36,0,.85,1.74,.073);
     posts.box(0x46ffdd,q*.653,3.51,0,1.59,.27,.34,0,0,.54*q);
   }
   posts.box(0x14283a,0,5,0,9.4,.53,.52);
   for(let j=-8;j<=8;j++)posts.box(j%2?0xffdd10:0xff9c19,.52*j,5,0,.5,.177,.572);
   posts.add(this.gate,R.light);
 }
 draw(v,g,t,id){
   const {camera:cam,hero}=v,body=hero.userData.body,u=body.userData;
   if(v.urban)v.urban.root.visible=false;
   if(v.chunks.size){v.clearChunks();v.chunkId=null}
   this.root.visible=true;
   v.gate.visible=v.dome.visible=v.ramp.visible=v.crossing.root.visible=v.spray.mist.visible=false;
   for(const list of Object.values(v.cache))for(const m of list)m.visible=false;
   v.scene.fog.near=64;v.scene.fog.far=259;
   const {x,z,a,goal}=g,cab=id===1&&!g.reverse,high=id===2;
   const dir=a+(g.reverse?Math.PI:0),sn=Math.sin(dir),cs=Math.cos(dir);
   place(this.gate,goal.x,goal.z,R.city.heading(trail[g.stage],goal));
   place(hero,x,z,a,.116);hero.visible=!cab;
   body.position.y=g.ride.heave;body.rotation.set(g.ride.pitch,0,g.ride.roll);
   R.damage(body,g);
   if(u.doors)for(const door of u.doors)door.rotation.set(0,0,0);
   for(const wheel of u.wheels){R.travel(body,wheel,g.ride);wheel.rotation.x=-g.miles/.44;wheel.rotation.y=wheel.position.z<0?-g.steering*.51:0}
   for(const jet of u.jets)jet.visible=false;
   for(const l of u.brakes)l.material.opacity=g.braking?1.6:.49;
   v.left.visible=(g.hazard||g.indicate<0)&&t%.64<.32;v.right.visible=(g.hazard||g.indicate>0)&&t%.64<.32;
   const back=cab?-.18:high?4:Math.max(8.4,5.4/cam.aspect),look=high?3:cab?11:4.6;
   const bx=x-sn*back,bz=z-cs*back,ey=H(x,z)+(high?22:cab?1.68:4.12);
   cam.position.set(bx,Math.max(H(bx,bz)+1,ey),-bz);
   cam.lookAt(x+sn*look,H(x+sn*look,z+cs*look)+(cab?1.2:-.76),-z-cs*look);
   cam.fov=cab?69:61;
   if(g.reverse&&!high){
     hero.visible=false;
     cam.position.set(x,H(x,z)+2.06,-z);
     cam.lookAt(x+6*sn,H(x+6*sn,z+6*cs),-z-6*cs);cam.fov=cam.aspect<1?88:74;
   }
   cam.updateProjectionMatrix();
   v.cabin.update(cam,cab,g);
   v.rain.visible=g.wet&&v.s.quality>0;v.rain.position.set(x,-(t*13%7)+H(x,z),-z);
   v.weather.light(v,g.miles,x,t,false,g);
   v.renderer.render(v.scene,cam);
   if(cab&&v.s.quality&&v.res>.72){if(!v.rear)v.rear=new R.RearMirror();v.rear.draw(v,g,t)}
 }
}
R.Ridge=Ridge;
})(RW,THREE);
