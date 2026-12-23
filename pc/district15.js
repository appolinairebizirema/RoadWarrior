(function(R,T){
'use strict';
const N=R.network15,{points:P,adj}=N,pi=Math.PI;
function sign(root,name,x,y,z,a,w){
 const map=R.paintTexture(768,132,(c,width,height)=>{
   c.fillStyle='#06443d';c.fillRect(0,0,width,height);c.strokeStyle='#eafff6';c.lineWidth=6;c.strokeRect(6,6,width-12,height-12);
   c.fillStyle='#ffffff';c.font='bold 68px sans-serif';c.textAlign='center';c.fillText(name.toUpperCase(),384,91,720);
 });
 const mesh=new T.Mesh(new T.PlaneGeometry(w,w*.172),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
 mesh.position.set(x,y,z);mesh.rotation.y=a;mesh.userData.label15=true;root.add(mesh);
}
const tilesByStop=N.stops.map(i=>N.nearest(P[i][0],P[i][1]).e.tile);
function landmark(group,point,i){
 const name=N.names[i],b=new R.Batch(),l=new R.Batch(),[x,z,h]=P[point],nb=P[adj[point][0].to];
 const a=Math.atan2(nb[0]-x,nb[1]-z),u=new T.Group();
 // Reserve space around every carriageway, including roads across the next tile.
 const rad=[3,10,11,18].includes(i)?31:24;
 let best=null;
 for(const r of [36,53,71])for(let j=0;j<20;j++){
   const t=a+j*pi/10,X=x-r*Math.cos(t),Z=z+r*Math.sin(t),d=N.nearest(X,Z).gap;
   if(!best||d>best.d)best={X,Z,d,t};
 }
 if(best.d<10){sign(group,name,x,h+6,z,a,12);return}
 u.rotation.y=best.t+pi/2;u.position.set(best.X,h,best.Z);
 u.scale.setScalar(Math.min(1,(best.d-8)/rad));group.add(u);
 const blue=0x183248,white=0xcfd2c5;
 if([3,10,11,18].includes(i)){
   if(i===3)u.add(R.dome());
   else{
     b.put(new T.CylinderGeometry(20,16,13,56),blue,0,5,0,1,1,.8);
     for(let j=0;j<64;j++){
       const t=j*pi/32;
       b.box(white,18*Math.sin(t),5.5,14.7*Math.cos(t),.38,13,.74,.24,t);
       b.box(white,17*Math.sin(t),12,13.7*Math.cos(t),2.2,.55,7,-.15,t);
     }
     l.put(new T.TorusGeometry(20,.24,5,64),0x2fdcee,0,10,0,1,.8,1,pi/2);
   }
 }else{
   const floors=[3,5,2,0,9,2,19,4,3,6,0,0,9,4][i]??(i%5+2);
   b.box(blue,0,floors*1.6-2,0,32,floors*3.2+4,16);
   for(let k=0;k<floors;k++){
     b.box(white,0,3.2*k+3,0,33,.43,17);
     for(let j=-6;j<=6;j++){
       b.box(0x708199,j*2.4,k*3.2+1.4,8.13,.14,3,.3);
       if((j+k*3)%5===0)l.box(0xffd699,j*2.4+1.1,k*3.2+1.7,8.04,1.95,1.9,.09);
     }
   }
   if(!i){
     b.cyl(white,12,14,-7,2.36,31);
     b.put(new T.CylinderGeometry(5.2,3.2,4,10),blue,12,29,-7);
     b.cyl(white,12,31,-7,5.4,.55);
     l.cyl(0xff2424,12,32,-7,.32,1.1);
   }
 }
 sign(u,name,0,6,[3,10,11,18].includes(i)?20:9,0,19);
 b.add(u,R.solid);l.add(u,R.light);
}
function build(key,items,asphalt){
 const group=new T.Group(),b=new R.Batch(),l=new R.Batch(),positions=[],uv=[];
 const art=R.life16.scenery21(group,b,l,sign);
 const vertex=p=>{positions.push(...p);uv.push(p[0]/5,p[2]/5)};
 const tri=(a,b,c)=>{vertex(a);vertex(b);vertex(c)};
 for(const e of items){
   const {p,q,len,x,z,angle,width:W}=e,r=R.random(e.id*43+22);
   const at=(t,d,y)=>[p[0]+x*t-z*d,p[2]+(q[2]-p[2])*t/len+y,p[1]+z*t+x*d];
   function strip(u,v,d,w,h,col){
     b.quad(col,at(u,d,h),at(u,d+w,h),at(v,d+w,h),at(v,d,h));
   }
   R.life16.road19(e,b,strip,at);
   const A=at(0,-W,0),B=at(0,W,0),C=at(len,W,0),D=at(len,-W,0);
   tri(A,B,C);tri(A,C,D);
   for(const t of [0,len]){
     const center=at(t,0,0);
     const arc=k=>[center[0]+W*Math.cos(k*pi/10),center[1],center[2]+W*Math.sin(k*pi/10)];
     for(let k=0;k<20;k++)tri(center,arc(k),arc(k+1));
   }
   const start=adj[e.a].length>2?W:0,end=len-(adj[e.b].length>2?W:0);
   const slope=Math.atan2(q[2]-p[2],len);
   for(const side of [-1,1]){
     if(end>start&&!e.dirt){
       if(e.kind>=2&&len>22){
         for(let u=start;u<end;u+=7.83){
           const d=side*(W-.97),v=Math.min(end,u+7.83);
           strip(u,v,d,.056*side,.044,0x514e49);
           if(v-u>3)strip(u+.18,u+.84,d-.33*side,.32*side,.041,0x454643);
         }
       }
       if(!e.one&&e.kind>=2)strip(start,end,.11*side,.105*side,.032,0xffca5f);
       strip(start,end,(W-.28)*side,.135*side,.034,0xece9d5);
       for(let t=start;t<end;t+=2){
         const stop=Math.min(t+2,end),[px,,pz]=at((t+stop)/2,(W+1)*side,0);
         const other=N.nearest(px,pz,N.near(px,pz).filter(a=>a!==e));
         if(!other||other.gap>other.e.width+1.12){
           strip(t,stop,W*side,1.85*side,.085,e.kind>=2?0xa69a88:0xb09e89);
           if(e.kind>=2){
             strip(t,stop,(W+.48)*side,.235*side,.097,0xcba459);
             if(!window.mobile16){
               for(let u=t+.49;u<stop;u+=.5)strip(u,Math.min(u+.016,stop),(W+.18)*side,1.64*side,.099,0x73685e);
               for(const line of [.47,.73,1.27])strip(t,stop,(W+line)*side,.018*side,.101,0x786d66);
             }
           }
           strip(t,stop,W*side,.177*side,.109,Math.floor(t/2)%2?0x686861:0xd5ceb6);
           strip(t,Math.min(stop,t+.037),(W+.18)*side,1.62*side,.09,0x625a54);
           b.quad(0x655f59,at(t,W*side,.109),at(stop,W*side,.109),at(stop,W*side,-.12),at(t,W*side,-.12));
         }
       }
       if(e.kind===3)for(let t=start;t<end;t+=6)strip(t,Math.min(end,t+2.6),side*3.24,.105*side,.035,0xfaf5df);
       if(start&&end-start>4&&e.kind>=2)for(let k=0;k<(W-.95)/.79;k++)strip(start,start+2.6,side*(.47+k*.79),side*.4,.06,0xeceeed);
     }
     if(len<6)continue;
     const [a,h,c]=at(len*.5,side*(19+r()*6),0);
     if(R.cup25.yard(a,c))continue;
     const open=!R.life16.clear19(a,c)||N.nearest(a,c).gap<16.5||N.stops.some(n=>Math.hypot(P[n][0]-a,P[n][1]-c)<40);
     if(!open){
       const floors=1+Math.floor(r()**2*7),w=Math.min(12,len*.78),height=floors*3.28;
       art.facade(a,h,c,x,z,side,w,floors,e.id);
       b.box([0x9c7b62,0xc9bdae,0x895748,0xc7b598,0x567182][e.id%5],a,h+height/2-4,c,w,height+9,10,0,-angle+pi/2);
       b.box(floors<3?0xa24632:0x374350,a,h+height+.65,c,w+.8,.49,10.8,0,-angle+pi/2);
       for(let f=0;f<floors;f++){
         for(const q of [-1,1]){
           const X=a+q*x*(w/2+.06),Z=c+q*z*(w/2+.06);
           b.box(0x2b475b,X,h+1.98+f*3.28,Z,.15,1.56,6.2,0,-angle+pi/2);
           b.box(0xcdcbc3,X,h+1.1+f*3.28,Z,.35,.15,6.6,0,-angle+pi/2);
         }
         for(const off of [-.29,0,.29]){
           const X=a+side*z*5.08+x*w*off,Z=c-side*x*5.08+z*w*off;
           (r()<.18?l:b).box(r()<.24?0xe8b16a:0x234156,X,h+2.02+f*3.28,Z,w*.22,1.65,.17,0,-angle+pi/2);
         }
       }
     }
     const [u,y,v]=at(1,side*(W+2.2),0);
     if(N.nearest(u,v).gap<Math.min(W+1.9,7.6))continue;
     if(side===1&&e.kind>=2&&len>21&&e.name&&e.id%4===0){
       b.cyl(0x52606a,u,y+1.53,v,.055,3.1);
       sign(group,e.name,u,y+2.81,v,Math.atan2(-x,-z),3.46);
     }
     if(e.id%3===0&&e.kind>0){
       b.cyl(0x424954,u,y+3.3,v,.09,7.4);b.box(0x414953,u+side*z,y+7,v-side*x,2.1,.14,.18,0,-angle);
       l.box(0xffefb4,u+side*z*1.83,y+6.91,v-side*x*1.83,.8,.09,.44,0,-angle);
     }else{
       b.cyl(0x584031,u,y+2,v,.18,5.6);
       art.tree(u,y,v,e.id,r);
       for(let j=-2;j<=2;j++)b.leaf(0x446232,u+x*j*.58,y+.21,v+z*j*.58,.53,.45,.51);
     }
   }
 }
 // Follow the local surface below the asphalt. Broad flat strips can cut through sloping streets.
 const [bx,bz]=key.split(',').map(n=>n*80),grid=[];
 const vicinity=N.near(bx+40,bz+40,2);
 for(let i=0;i<=10;i++){
   grid[i]=[];
   for(let j=0;j<=10;j++){
     const x=bx+8*i,z=bz+8*j,road=N.nearest(x,z);
     let ground=(road?.h??items[0]?.p[2]??0)-1.4;
     // A steep side road must not pull a terrain triangle over a lower lane.
     for(const e of vicinity){
       const dx=x-e.p[0],dz=z-e.p[1],t=R.clamp(dx*e.x+dz*e.z,0,e.len);
       if((dx-t*e.x)**2+(dz-t*e.z)**2<(e.width+11.4)**2)
         ground=Math.min(ground,e.p[2]+(e.q[2]-e.p[2])*t/e.len-1.4);
     }
     grid[i][j]=[x,ground,z];
     if(i&&j)b.quad([0x50673b,0x546b3d,0x52693c][(i*j)%3],grid[i-1][j-1],grid[i-1][j],grid[i][j],grid[i][j-1]);
   }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.computeVertexNormals();geo.computeBoundingSphere();
 const road=new T.Mesh(geo,asphalt);road.receiveShadow=true;group.add(road);
 R.life16.build19(key,group,b,l,sign);
 for(let i=0;i<N.stops.length;i++)if(tilesByStop[i]===key){if(i===5)R.cup25.station(group,sign);else art.shelter(i)}
 art.finish();
 const structures=b.add(group,R.solid);if(structures)structures.castShadow=true;
 l.add(group,R.light);
 for(let i=0;i<N.stops.length;i++){
   if(i!==5&&i<53&&!R.life16.surveyed.has(i)&&tilesByStop[i]===key)landmark(group,N.stops[i],i);
 }
 return group;
}
// A distant city belt covers the unloaded terrain beyond the streamed tiles.
function hills(){
 const b=new R.Batch(),r=R.random(562),root=new T.Group();
 const ring=(a,r,h)=>[Math.cos(a)*r,h,Math.sin(a)*r];
 for(let i=0;i<168;i++){
   const a=i*pi/84,d=pi/84;
   const high=t=>17+7*Math.sin(t*5)+4*Math.sin(t*9)+3*Math.sin(t*3);
   b.quad(0x436455,ring(a,198,-60),ring(a+d,198,-60),ring(a+d,198,high(a+d)),ring(a,198,high(a)));
   for(let j=0;j<5;j++){
     const t=a+r()*d,h=high(t)*(.18+.78*r()),[x,,z]=ring(t,191+h*.68,0);
     b.box([0x9e8774,0x87705d,0xcaba99,0x625753][j%4],x,h-3,z,3+r()*4,7,4,0,-t);
     b.box(0x8d4736,x,h+.5,z,5,.66,4.2,0,-t);
   }
   const [x,,z]=ring(a,98+r()*20,0);
   b.leaf(0x345237,x,-25,z,13,6+5*r(),13);
 }
 b.box(0x425734,0,-42,0,430,1,430);
 b.add(root,R.solid);return root;
}
function district(v,g){
 if(!v.district15){
   const group=new T.Group(),road=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.84,metalness:.08,color:0x8e949e,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1});
   road.userData.rain={value:0};
   road.onBeforeCompile=program=>{
     program.uniforms.roadRain=road.userData.rain;
     program.fragmentShader='uniform float roadRain;\n'+program.fragmentShader.replace('#include <map_fragment>',`
       #ifdef USE_MAP
         vec3 sight15=normalize(vViewPosition)*mat3(viewMatrix);
         float depth15=texture2D(roughnessMap,vMapUv).g-.5;
         vec2 shift15=depth15*.007*sight15.xz/max(.27,abs(sight15.y));
         vec3 fine20=texture2D(map,vMapUv+shift15).rgb;
         vec3 macro20=texture2D(map,vMapUv.yx*.172+.42).rgb;
         float grit20=texture2D(roughnessMap,vMapUv*3.1).r;
         diffuseColor.rgb*=mix(fine20,macro20,.21)*(.78+.35*grit20);
         diffuseColor.rgb*=1.-.13*smoothstep(.43,.63,texture2D(roughnessMap,vMapUv*.103).r);
         float puddle15=smoothstep(.28,.69,texture2D(roughnessMap,vMapUv*.29).g)*roadRain;
         float seam22=abs(fract(vMapUv.x*.317+.005*sin(vMapUv.y*13.)+.003*sin(vMapUv.y*29.))-.5);
         float wear22=smoothstep(.34,.69,texture2D(roughnessMap,vMapUv*.25).g);
         diffuseColor.rgb*=1.-.36*puddle15-.28*wear22*(1.-smoothstep(.001,.003,seam22));
         diffuseColor.rgb+=vec3(.018,.014,.01)*wear22;
         float aggregate24=texture2D(map,vMapUv*4.4).r;
         float nearby24=1.-smoothstep(3.,25.,length(vViewPosition));
         diffuseColor.rgb*=1.+nearby24*.24*(aggregate24-.34);
         diffuseColor.rgb+=vec3(.046,.059,.076)*puddle15*pow(1.-abs(sight15.y),3.);
       #endif
     `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       #ifdef USE_MAP
         roughnessFactor=mix(roughnessFactor,.085,puddle15);
       #endif
     `);
   };
   group.belt=hills();group.add(group.belt);v.scene.add(group);
   v.district15={group,road,tiles:new Map(),fleet:[]};
 }
 R.life16.time21.value=g.t;
 const d=v.district15,m=g.world15;
 d.group.visible=true;d.group.belt.position.set(m.x,m.h,m.z);
 const a=Math.floor(m.x/80),b=Math.floor(m.z/80),keys=new Set(),span=v.s.quality<2?2:3;
 for(let i=a-span;i<=a+span;i++)for(let j=b-span;j<=b+span;j++){
   const key=i+','+j,items=N.buckets.get(key);if(!items&&!R.life16.tiles19.has(key))continue;
   keys.add(key);
   if(!d.tiles.has(key)){const tile=build(key,items||[],d.road);d.tiles.set(key,tile);d.group.add(tile)}
 }
 for(const [key,tile] of d.tiles)if(!keys.has(key)){
   tile.removeFromParent();d.tiles.delete(key);
   tile.traverse(o=>{o.geometry?.dispose();if(o.userData.label15){o.material.map.dispose();o.material.dispose()}});
 }
 const maps=V13.maps;
 if(maps.ready13.value&&d.road.map!==maps.rock13.value){
   Object.assign(d.road,{map:maps.rock13.value,normalMap:maps.normal13.value,roughnessMap:maps.rough13.value,needsUpdate:true});
   d.road.normalScale.set(.49,.49);for(const tex of [d.road.map,d.road.normalMap,d.road.roughnessMap])if(tex){tex.anisotropy=window.mobile16?2:8;tex.needsUpdate=true}
 }
 const elapsed=R.clamp(g.t-(m.rainAt22??g.t),0,.3);
 m.rainAt22=g.t;m.water22=Math.max(g.water14||0,g.wet?.76:0,(m.water22||0)-elapsed*.026);
 d.road.userData.rain.value=m.water22;d.road.roughness=.93-.69*m.water22;
 if(maps.pano13.value)maps.pano13.value.mapping=T.EquirectangularReflectionMapping;d.road.envMap=maps.pano13.value;d.road.envMapIntensity=.22+.76*m.water22;
 for(const car of d.fleet)if(car)car.visible=false;
 m.traffic.forEach((e,j)=>{
   if(!e||!Number.isFinite(e.x)||Math.hypot(m.x-e.x,m.z-e.z)>195)return;
   let o=d.fleet[j];if(o&&o.userData.shape25!==e.kind){o.removeFromParent();o=null}if(!o){o=d.fleet[j]=R.fleet(m.cup?2:j%6,e.kind);o.userData.shape25=e.kind;d.group.add(o)}
   const [pitch,ground]=R.cup25.surface(e.x,e.z,e.y,e.yaw,e.kind,false);
   o.position.set(e.x,ground+.086,e.z);o.rotation.set(pitch,-e.yaw,0,'YXZ');o.visible=true;
   e.near19=Math.hypot(m.x-e.x,m.z-e.z)<(window.mobile16?55:105);e.dir=Math.cos(e.yaw-m.a)<0?-1:1;R.driver(o,e,g.t);
 });
}
R.district15=district;
})(RW,THREE);
