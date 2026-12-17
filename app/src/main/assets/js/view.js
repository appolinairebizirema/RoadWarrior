(function(R,T){
'use strict';
const {roadX:X,roadY:Y,slope,clamp,tracks,Batch,solid,light}=R;
function release(root){
  root.traverse(o=>{
    if(o.geometry&&!o.isSprite&&!o.geometry.userData.shared)o.geometry.dispose();
    if(o.material&&o.material!==solid&&o.material!==light&&!o.material.userData.shared){
      if(o.material.map&&o.material.map!==R.flares&&o.material.map.image.width===256)o.material.map.dispose();
      o.material.dispose();
    }
  });
}
function pickup(kind){
  let g=new T.Group(),a=new Batch(),b=new Batch();
  const color={coin:0xffb20e,shield:0x35e6ff,repair:0x4cf98c,fuel:0x6599ff,triple:0xff587a,spark:0xff3860,pulse:0x61ffff}[kind];
  if(kind==='coin'){
    a.cyl(color,0,0,0,.46,.135,Math.PI/2);
    b.put(new T.TorusGeometry(.398,.054,5,14),0xffde65,0,0,.068);
    b.box(0xfff2ad,0,0,.087,.135,.49,.04,0,0,-.3);
  }else if(kind==='spark'||kind==='pulse'){
    b.leaf(color,0,0,0,.18,.18,kind==='spark'?.56:1.5);
  }else{
    b.box(color,0,0,0,1.16,1.16,.32,0,0,Math.PI/4);
    b.box(0x183363,0,0,.18,.98,.98,.07,0,0,Math.PI/4);
    if(kind==='repair'){b.box(color,0,0,.25,.77,.22,.05);b.box(color,0,0,.25,.22,.77,.05)}
    if(kind==='shield')b.put(new T.TorusGeometry(.34,.08,4,8),color,0,0,.25);
    if(kind==='triple')for(let j of [-1,0,1])b.box(color,j*.23,0,.25,.1,.5,.04);
    if(kind==='fuel')b.box(color,0,0,.25,.23,.81,.08,0,0,-.48);
  }
  a.add(g,solid);b.add(g,light);return g;
}
// Driver view. The dashboard lives in camera space, on the main pass only.
class Cabin{
 constructor(camera){
   this.root=new T.Group();camera.add(this.root);
   const dash=new R.Batch(),marks=new R.Batch(),rim=new R.Batch();
   const leather=0x10141c,steel=0x777f89;
   const arc=new T.TorusGeometry(1,.036,8,48);
   const foot=new T.SphereGeometry(1,32,14);
   dash.put(foot,leather,0,-.36,-.12,1.97,.422,.228);
   dash.box(0x0c1118,0,-.74,-.09,3,1.21,.29);
   dash.put(foot,0x1e2631,0,-.156,-.07,.576,.312,.157);
   dash.put(foot,0x070a0d,0,-.17,-.021,.549,.298,.141);
   this.needles=[];
   for(const q of [-1,1]){
     const cx=q*.206,cy=-.08;
     dash.cyl(0x050711,cx,cy,.09,.163,.076,Math.PI/2);
     dash.put(arc,steel,cx,cy,.131,.164,.164,.164);
     for(let i=0;i<=30;i++){
       let u=-2.32+i*.155,r=.136;
       marks.box(i>25?0xf84036:i%3===0?0xedfaff:0x7faad2,cx+Math.sin(u)*r,cy+Math.cos(u)*r,.132,i%3===0?.007:.004,i%3===0?.029:.015,.004,0,0,-u);
     }
     const pin=new T.Group(),p=new R.Batch();
     p.box(0xff3422,0,.044,0,.011,.166,.007);
     p.cyl(0xc6dae8,0,0,.004,.02,.016,Math.PI/2);
     p.add(pin,R.light);pin.position.set(cx,cy,.141);
     this.root.add(pin);this.needles.push(pin);
     for(let n=0;n<4;n++)dash.box(steel,q*.743,-.097-.027*n,.068,.18,.009,.015);
     marks.box(0x1fc0ee,q*.756,-.067,.086,.36,.007,.014,0,0,-.105*q);
   }
   dash.add(this.root,R.solid);marks.add(this.root,R.light);
   this.wheel=new T.Group();this.root.add(this.wheel);
   this.wheel.position.set(0,-.274,.196);
   rim.put(new T.TorusGeometry(.481,.056,12,56),0x101218);
   rim.put(new T.TorusGeometry(.481,.0567,10,5,.055),0xe4b556,0,0,0,1,1,1,0,0,Math.PI/2-.027);
   rim.put(foot,leather,0,0,.007,.225,.183,.081);
   for(let q of [-1,1]){
     rim.box(leather,.315*q,.005,0,.355,.115,.075,0,0,q*.23);
     rim.box(steel,q*.319,-.022,.04,.27,.016,.026,0,0,q*.23);
     rim.box(steel,q*.027,0,.09,.063,.012,.014,0,0,q*.32);
   }
   rim.add(this.wheel,R.solid);
   this.root.traverse(o=>o.layers.set(1));this.root.visible=false;
 }
 update(cam,visible,g){
   const frame=this.root;frame.visible=visible;if(!visible)return;
   const half=Math.tan(cam.fov*Math.PI/360);
   frame.position.set(0,-.62*half,-1);
   frame.scale.setScalar(Math.min(.61,cam.aspect)*half);
   this.wheel.rotation.z=-R.clamp(g.vx*.061,-.68,.68);
   this.needles[0].rotation.z=2.32-4.64*Math.min(1,g.v/98);
   this.needles[1].rotation.z=1.85-3.89*(g.v%18)/18;
 }
}
// Two low mist trails behind the tyres. The droplets fall under gravity
// and stay behind the moving car when it turns. No particles on Low.
class Spray{
 constructor(scene){
   const geo=new T.BufferGeometry(),seeds=R.random(3366);
   this.drops=Array.from({length:126},(_,i)=>[i%2?1:-1,seeds(),seeds(),seeds()]);
   this.pos=new T.BufferAttribute(new Float32Array(this.drops.length*3),3);
   geo.setAttribute('position',this.pos);
   this.mist=new T.Points(geo,new T.PointsMaterial({color:0xd1e0ef,map:R.flares,
     size:.36,transparent:true,depthWrite:false,opacity:.074}));
   this.mist.layers.set(1);this.mist.frustumCulled=false;
   scene.add(this.mist);
 }
 update(g,hero,enabled){
   const o=this.mist;
   o.visible=!!(enabled&&g&&g.y<.02&&g.v>22);
   if(!o.visible)return;
   const v=Math.min(1,g.v/64);
   o.position.copy(hero.position);o.quaternion.copy(hero.quaternion);
   o.material.opacity=.105*v;
   o.material.size=.24+.25*v;
   let i=0;
   for(let [side,offset,rise,spread] of this.drops){
     const a=(offset+g.t*3.84)%1,t=a*.26;
     const x=side*(.91+spread*t*2.4)-g.vx*t*.58;
     const y=.077+t*(rise*2.1+.97)*v-4.9*t*t;
     this.pos.setXYZ(i++,x,y,1.74+t*g.v*(.32+.14*spread));
   }
   this.pos.needsUpdate=true;
 }
}
class View{
 constructor(canvas,s){
   this.s=s;this.canvas=canvas;
   this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
   const gl=this.renderer.getContext(),debugInfo=gl.getExtension('WEBGL_debug_renderer_info');
   const rendererName=gl.getParameter(debugInfo?debugInfo.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'';
   this.softwareRenderer=/swiftshader|llvmpipe|softpipe/i.test(rendererName);
   this.renderQuality=this.softwareRenderer?0:s.quality;
   this.renderer.outputColorSpace=T.SRGBColorSpace;
   this.renderer.toneMapping=T.ACESFilmicToneMapping;
   this.renderer.toneMappingExposure=1.08;
   this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(61,1,.09,430);
   this.scene.add(this.camera);
   this.cabin=new Cabin(this.camera);
   this.spray=new Spray(this.scene);
   this.weather=new R.Weather(this.scene,this.camera);
   this.sun=new T.DirectionalLight(0xffe1ce,1.55);this.sun.position.set(-7,12,-4);
   this.skyLight=new T.HemisphereLight(0xddedff,0xc3939b,1.23);
   this.rim=new T.DirectionalLight(0x679bff,.7);this.rim.position.set(5,2,2);
   this.scene.add(this.sun,this.rim,this.skyLight);this.cache={};this.visible={};
   this.gate=R.gate();this.dome=R.dome();this.scene.add(this.gate,this.dome);
   this.ramp=new T.Group();
   const ramp=new Batch();
   for(let j=0;j<5;j++)for(let u of [-1,1])ramp.box(0x33ffdc,u*1.53,.085,j*1.81-7,3.28,.075,.51,0,-u*.38);
   ramp.add(this.ramp,light);this.scene.add(this.ramp);
   const drops=[];
   for(let i=0;i<440;i++){
     let x=Math.random()*36-18,y=Math.random()*25,z=Math.random()*44-36;
     drops.push(x,y,z,x-.068,y-.42,z-.02);
   }
   const rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.Float32BufferAttribute(drops,3));
   this.rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xc6e9ff,transparent:true,opacity:.36,depthWrite:false}));
   this.scene.add(this.rain);this.chunks=new Map();this.angle=0;this.night=false;this.res=1;
   this.resize();this.map(0);this.setCar(s.car);
   this.carReady=R.loadCarConcept().then(()=>{
     this.setCar(this.carId);return true;
   }).catch(error=>{
     console.error('Could not load realistic car model; keeping procedural car.',error);
     return false;
   });
 }
 resize(){
   const w=innerWidth,h=innerHeight;
   this.renderQuality=this.softwareRenderer?0:this.s.quality;
   R.rig.quality.value=this.renderQuality;
   this.camera.aspect=w/h;this.renderer.setPixelRatio(Math.min(devicePixelRatio,[.92,1.46,1.9,2.62][this.renderQuality])*this.res);
   this.renderer.setSize(w,h,false);this.weather.flip=0;this.camera.updateProjectionMatrix();
 }
 map(id){
   if(this.track===tracks[id])return;
   this.track=tracks[id];this.chunkId=null;this.clearChunks();
   if(this.sky)this.sky.dispose();
   this.sky=R.sky(this.track);
   this.weather.setTrack(this.track,this.sky);
   this.scene.fog=new T.Fog(this.track[2]==='mist'?0xb8d3d4:0x9b8da4,31,178);
 }
 setCar(id){
   this.carId=id;
   if(this.hero){this.scene.remove(this.hero);release(this.hero)}
   this.hero=R.car(id,this.s);this.scene.add(this.hero);
 }
 clearChunks(){
   for(let o of this.chunks.values()){this.scene.remove(o);o.traverse(x=>{if(x.geometry)x.geometry.dispose()})}
   this.chunks.clear();
 }
 get(key,create){
   const all=this.cache[key]||(this.cache[key]=[]);
   let i=this.visible[key]||0;this.visible[key]=i+1;
   if(!all[i]){all[i]=create();this.scene.add(all[i])}
   all[i].visible=true;return all[i];
 }
 place(o,x,z,y=0,rotation=0){
   let t=this.track;
   o.position.set(X(z,t)+x,Y(z,t)+y,-z);
   o.rotation.set((Y(z+2,t)-Y(z-2,t))/4,-Math.atan(slope(z,t))+rotation,0,'YXZ');
 }
 render(g,time,garage=false,cockpit=false){
   const t=this.track,menu=!g,z=menu?0:g.z,x=menu?0:g.x,y=Y(z,t),rot=slope(z,t),cam=this.camera,quality=this.renderQuality;
   const chunkId=Math.floor(z/48),far=this.softwareRenderer?2:[3,4,5,7][quality];
   if(this.chunkId!==chunkId||this.far!==far){
     this.chunkId=chunkId;this.far=far;
     for(const [k,o] of this.chunks){
       if(k<chunkId-1||k>chunkId+far){
         this.scene.remove(o);o.traverse(v=>{if(v.geometry)v.geometry.dispose()});this.chunks.delete(k);
       }
     }
     for(let k=chunkId-1;k<=chunkId+far;k++)if(!this.chunks.has(k)){
       const obj=R.chunk(t,k);this.chunks.set(k,obj);this.scene.add(obj);
     }
   }
   this.scene.fog.far=t[2]==='mist'?118:far*44;
   this.weather.light(this,z,x,time,menu);
   this.dome.visible=t[0]==='Kigali';
   if(this.dome.visible){
     let dz=Math.floor((z+15)/768)*768+56;
     if(z-dz>29)dz+=768;
     this.dome.position.set(X(dz,t)+29,Y(dz,t),-dz);
   }
   let check=g?Math.min(g.cp,g.finish):0;
   this.gate.visible=!!g&&check-z<183;this.ramp.visible=!!g;
   if(g){
     this.place(this.gate,0,check);
     this.place(this.ramp,0,340+650*Math.ceil((z-345)/650));
   }
   const realistic=this.hero.userData.realistic===true;
   this.hero.visible=!cockpit||realistic;this.place(this.hero,x,z,0,menu?(garage?this.angle:.52+.058*Math.sin(time*.52)):0);
   let body=this.hero.userData.body;
   body.position.y=menu?0:g.y;
   body.rotation.y=menu?0:-clamp(g.vx*.014*(g.skid?2.45:1),-.42,.42);
   body.rotation.z=menu?0:clamp(-g.vx*.005,-.079,.079);
   for(const wheel of body.userData.wheels){
     wheel.rotation.x=(wheel.userData.baseX||0)-z/.37;
     if(wheel.userData.isFront??wheel.position.z<0)
       wheel.rotation.y=(wheel.userData.baseY||0)+(menu?-.15:body.rotation.y*.42);
   }
   for(const stop of body.userData.brakes)stop.material.opacity=g&&g.braking?1.22:.64;
   for(const jet of body.userData.jets)jet.visible=!!g&&g.boost;
   const fov=menu?50:cockpit?70:g.boost?69:61;
   cam.fov+=(fov-cam.fov)*.17;cam.updateProjectionMatrix();
   const a=clamp(cam.aspect,.32,1);
   const eye=menu?Math.max(5,5.49*.56/a):Math.max(7.2,8.16*.52/a);
   let shake=g&&g.hurt>.8?Math.sin(time*81)*.05:0;
   const dir=Math.atan(rot),j=g?g.y:0;
   if(menu){
     let d=garage?eye*1.97:eye*1.64;
     cam.position.set(X(0,t)-Math.sin(dir)*d,y+(garage?2.78:2.42),Math.cos(dir)*d);
     cam.lookAt(X(0,t)+(garage?.10:.24),y+(garage?-1.14:.91),0);
   }else{
     const dist=cockpit?-.43:eye;
     cam.position.set(X(z,t)+x*.92-Math.sin(dir)*dist+shake,y+(cockpit?1.32:3.41)+j*.79,-z+Math.cos(dir)*dist);
     cam.lookAt(X(z,t)+x*.84+rot*12,y+(.18+12*(Y(z+1,t)-y))+j*.27,-z-12);
   }
   cam.rotateZ(menu?0:-body.rotation.z*.35);
   this.visible={};
   if(g){
     const draw=e=>{
       if(e.z-z>this.scene.fog.far||e.z-z<-7||e.dead)return;
       let k=e.type,car=!!e.v||k==='rival';
       let o=this.get(k==='rival'?k+e.id:k,()=>car?R.car(k==='rival'?1+(e.id||0):k==='truck'?2:k==='sedan'?1:3,{},k):pickup(k));
       this.place(o,e.x,e.z,car?0:.94+Math.sin(e.z+time*4)*.118,k==='coin'?Math.sin(time*4+e.z)*1.27:0);
       if(car)o.position.y+=e.flash>0?.18:0;
     };
     g.objects.forEach(draw);g.shot.forEach(draw);g.rivals.forEach(draw);if(g.boss)draw(g.boss);
     if(g.peer)draw(g.peer);
     if(g.shield){
       const ring=this.get('ring',()=>new T.Mesh(new T.TorusGeometry(2.14,.044,5,32),new T.MeshBasicMaterial({color:0x51ffff})));
       this.place(ring,x,z,.65);ring.rotateX(Math.PI/2);
     }
   }
   for(const k in this.cache)for(let n=this.visible[k]||0;n<this.cache[k].length;n++)this.cache[k][n].visible=false;
   this.rain.visible=!!quality&&['rain','snow'].includes(t[2]);
   if(this.rain.visible){
     this.rain.position.set(X(z,t),y-5,-z);
     const p=this.rain.geometry.attributes.position;
     let snow=t[2]==='snow';this.rain.material.opacity=snow?.84:.19;
     for(let i=0;i<p.count;i+=2){let v=(i*7.43-time*(snow?3.2:17))%25;if(v<0)v+=25;p.setY(i,v);p.setY(i+1,v-(snow?.06:.48))}
     p.needsUpdate=true;
   }
   this.cabin.update(cam,cockpit&&!realistic,g);
   this.spray.update(g,this.hero,quality>0&&!cockpit&&t[2]==='rain');
   this.weather.draw(this,z,y,menu);
   this.renderer.render(this.scene,cam);
 }
}
R.View=View;
})(RW,THREE);
