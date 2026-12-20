// Rebuild a small set of instanced roadside details as the driver moves.
// Edges near crossings and parking entrances stay flush.
(function(R,T){
'use strict';
const {altitude:H,lots,edges}=R.city;
const dummy=new T.Object3D(),color=new T.Color();
function instances(geometry,material,count,parent){
 const m=new T.InstancedMesh(geometry,material,count);
 m.frustumCulled=false;m.count=0;
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);
 parent.add(m);
 return m;
}
function add(m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 if(m.count>=m.instanceMatrix.count)return;
 dummy.position.set(x,y,-z);dummy.scale.set(w,h,d);
 dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix();
 m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,color.setHex(c));
}
function upload(m){
 m.instanceMatrix.needsUpdate=true;
 if(m.instanceColor)m.instanceColor.needsUpdate=true;
}
class Verge{
 constructor(v){
   const group=new T.Group();this.group=group;v.urban.root.add(group);
   const concrete=new T.MeshLambertMaterial();
   this.blocks=instances(new T.BoxGeometry(),concrete,1440,group);
   this.hedge=instances(new T.IcosahedronGeometry(1,0),concrete,1000,group);
   const stem=new T.ConeGeometry(.5,1,3);stem.translate(0,.5,0);
   const grass=new T.MeshLambertMaterial();
   this.time={value:0};
   grass.onBeforeCompile=shader=>{
     shader.uniforms.breeze=this.time;
     shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\n transformed.x+=position.y*.42*sin(breeze*1.8+instanceMatrix[3].z*.7+instanceMatrix[3].x*.55);');
   };
   this.blades=instances(stem,grass,3300,group);
   this.blocks.layers.enable(3);this.hedge.layers.enable(3);
 }
 update(g,t,level){
   this.time.value=t;this.group.visible=level>0;
   if(!level)return;
   const cx=Math.round(g.x/28)*28,cz=Math.round(g.z/28)*28,key=cx+','+cz+','+level;
   if(this.last===key)return;
   this.last=key;
   const {blocks,hedge,blades}=this;
   blocks.count=hedge.count=blades.count=0;
   const radius=[0,51,81,99,118,140][level];
   for(const [a,b] of edges){
     const vertical=a.x===b.x;
     const x0=Math.min(a.x,b.x),z0=Math.min(a.z,b.z);
     if(Math.hypot(cx-(a.x+b.x)/2,cz-(a.z+b.z)/2)>radius+56)continue;
     for(const q of [-1,1])for(let i=0;i<44;i++){
       const u=13+2*i;
       const x=x0+(vertical?q*8.38:u),z=z0+(vertical?u:q*8.38);
       if(Math.hypot(x-cx,z-cz)>radius||Math.hypot(x,z)<23)continue;
       if(lots.some(p=>Math.abs(x-p.x)<15&&Math.abs(z-p.z)<15))continue;
       const slope=vertical?Math.atan((H(x,z+1)-H(x,z-1))*.5):Math.atan((H(x+1,z)-H(x-1,z))*.5);
       const shade=i%6===0?0x394452:i%2?0xb7bcc2:0x9b9b97;
       add(blocks,shade,x,H(x,z)-.016,z,vertical?.37:1.98,.31,vertical?1.98:.37,vertical?slope:0,0,vertical?0:slope);
       const r=R.random(1+Math.floor(1e6+x*4817+z*257));
       const dx=vertical?q:0,dz=vertical?0:q;
       if(i%12===2){
         for(let k=-2;k<=2;k++){
           add(blocks,0x292f30,x-.49*dx+(vertical?0:k*.124),H(x-.49*dx,z-.49*dz)+.042,z-.49*dz+(vertical?k*.124:0),vertical?.48:.071,.04,vertical?.071:.48);
         }
       }
       if(level<2||i%10>6||Math.hypot(x-cx,z-cz)>75)continue;
       const px=x+dx*3.66,pz=z+dz*3.66,ground=H(px,pz);
       for(let k=0;k<3;k++){
         const u=(r()-.5)*1.55;
         add(hedge,[0x294d2c,0x517535,0x456736][k],px+(vertical?0:u),ground+.23,pz+(vertical?u:0),.66,.49+r()*.33,.62,r(),r(),r()*.5);
       }
       for(let k=0;k<9;k++){
         const u=(r()-.5)*2,v=r()*.53;
         add(blades,k%3===1?0x8aa846:0x55722e,px-dx*(.35+v)+(vertical?0:u),ground-.027,pz-dz*(.35+v)+(vertical?u:0),.126,.21+.38*r(),.135,0,3*r(),r()-.5);
       }
     }
   }
   for(const m of [blocks,hedge,blades]){upload(m);if(m.count)m.computeBoundingSphere?.()}
 }
}
R.Verge=Verge;
})(RW,THREE);
