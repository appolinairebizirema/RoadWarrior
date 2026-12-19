(function(R,T){
'use strict';
const {roadX:X,roadY:Y,slope,clamp,tracks,Batch,solid,light}=R;
function release(root){
  root.traverse(o=>{
    if(o.geometry&&!o.geometry.userData.shared&&!o.isSprite)o.geometry.dispose();
    if(o.material&&o.material!==solid&&o.material!==light&&!o.material.userData.shared){
      // Only per-car plates are owned. The tyre and AO textures load asynchronously.
      if(o.material.map?.userData.plate)o.material.map.dispose();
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
// Approximate vertical displacement at each contact patch from pitch and
// roll. Use the rest position each frame, including when entering Garage.
R.travel=function(body,wheel,ride){
 const w=wheel.position,scale=body.scale;
 if(wheel.userData.rideY===undefined)wheel.userData.rideY=w.y;
 const offset=ride?ride.pitch*w.z*scale.z-ride.roll*w.x*scale.x-ride.heave:0;
 w.y=wheel.userData.rideY+clamp(offset,-.128,.128)/scale.y;
};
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
   const silver=0xb9c6cf,red=0xe84330;
   rim.put(new T.TorusGeometry(.481,.062,14,80),0x272b33);
   rim.put(new T.TorusGeometry(.481,.064,14,6,.079),0xffac29,0,0,0,1,1,1,0,0,Math.PI/2-.0395);
   for(let i=0;i<94;i++){
     const u=i*Math.PI*2/94;
     rim.box(red,Math.sin(u)*.444,Math.cos(u)*.444,.051,.019,.006,.005,0,0,-u);
   }
   for(const q of [-1,1]){
     rim.put(foot,0x20242d,.444*q,.102,.006,.074,.142,.067,0,0,q*.29);
     rim.box(leather,.31*q,.002,0,.326,.145,.083,0,0,q*.2);
     rim.box(silver,q*.31,-.045,.045,.27,.019,.022,0,0,q*.20);
     rim.box(steel,q*.076,-.306,.006,.043,.30,.04,0,0,-q*.16);
     rim.box(leather,q*.079,-.305,.025,.023,.26,.024,0,0,-q*.16);
     for(let i=0;i<3;i++){
       rim.box(0x394451,q*(.242+.052*i),.021+.01*i,.049,.046,.058,.018,0,0,q*.2);
       rim.box(0xbed3e7,q*(.242+.052*i),.021+.01*i,.06,.021,.006,.004,0,0,q*.2);
     }
   }
   rim.put(foot,steel,0,0,.01,.223,.182,.07);
   rim.put(foot,0x1f2631,0,.006,.035,.214,.168,.074);
   rim.cyl(silver,0,0,.108,.083,.014,Math.PI/2);
   rim.cyl(0x080b11,0,0,.117,.073,.01,Math.PI/2);
   for(const q of [-1,1])rim.box(0xffbb39,.021*q,0,.124,.018,.094,.007,0,0,.43*q);
   rim.box(0xffbb39,0,-.01,.124,.05,.013,.008);
   rim.add(this.wheel,R.solid);
   this.root.traverse(o=>o.layers.set(1));this.root.visible=false;
 }
 update(cam,visible,g){
   const frame=this.root;frame.visible=visible;if(!visible)return;
   R.dress?.(this,g);
   const half=Math.tan(cam.fov*Math.PI/360);
   frame.position.set(0,-(cam.aspect>1?.45:.19)*half,-1);
   frame.scale.setScalar(Math.min(cam.aspect>1?.76:.61,cam.aspect)*half);
   this.wheel.rotation.z=-R.clamp(g.city?g.steering:g.vx*.08,-1,1)*1.68;
   this.needles[0].rotation.z=2.32-4.64*Math.min(1,g.v*3.6/350);
   this.needles[1].rotation.z=2.32-4.64*g.rpm/7500;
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
// A narrow, horizontally reversed secondary camera, throttled on mobile.
class RearMirror {
 constructor(){
   this.camera=new T.PerspectiveCamera(31,3.55,.1,81);
   this.camera.layers.enable(1);
   this.texture=new T.WebGLRenderTarget(284,80);
   this.screen=new T.Scene();this.ortho=new T.OrthographicCamera(-1,1,1,-1,0,2);
   this.ortho.position.z=1;
   this.quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
     depthWrite:false,depthTest:false,uniforms:{image:{value:this.texture.texture}},
     vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`uniform sampler2D image;varying vec2 st;
     void main(){vec2 d=abs(st-.5);float edge=max(d.x*3.55-1.715,d.y-.44);
       vec3 c=texture2D(image,vec2(1.-st.x,st.y)).rgb;
       if(edge>-.01)c=edge<.008?vec3(.27,.31,.36):vec3(.005,.012,.02);
       gl_FragColor=vec4(c,1.);
       #include <encodings_fragment>
     }`
   }));this.screen.add(this.quad);this.last=-10;
 }
 draw(view,g,time){
   const renderer=view.renderer,cam=this.camera;
   if(time-this.last>.095||g.z<this.lastZ){
     this.last=time;this.lastZ=g.z;
     const t=view.track;
     cam.position.set(X(g.z,t)+g.x,Y(g.z,t)+1.38+g.y,-g.z+1.75);
     cam.lookAt(X(g.z-13,t)+g.x,Y(g.z-13,t)+.92,-g.z+13);
     if(g.city){
       const x=g.x,z=g.z,sn=Math.sin(g.a),cs=Math.cos(g.a),h=g.trail?R.work.hill:R.city.altitude;
       cam.position.set(x-1.8*sn,h(x,z)+1.39,-z+1.8*cs);
       cam.lookAt(x-14*sn,h(x-14*sn,z-14*cs)+1.03,-z+14*cs);
     }
     const visible=view.cabin.root.visible;view.cabin.root.visible=false;
     renderer.setRenderTarget(this.texture);renderer.render(view.scene,cam);
     renderer.setRenderTarget(null);view.cabin.root.visible=visible;
   }
   const width=Math.min(.46,.245/view.camera.aspect);
   this.quad.scale.set(width,width*view.camera.aspect/3.55,1);
   this.quad.position.y=.623;
   renderer.autoClear=false;renderer.render(this.screen,this.ortho);renderer.autoClear=true;R.mirrors?.(this,view,g,time);
 }
}
class View{
 constructor(canvas,s){
   this.s=s;this.canvas=canvas;this.doors=false;this.opening=0;this.previousTime=0;
   this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
   this.scene=new T.Scene();this.camera=new T.PerspectiveCamera(61,1,.09,430);
   this.scene.add(this.camera);
   this.cabin=new Cabin(this.camera);
   this.spray=new Spray(this.scene);
   this.crossing=new R.Crossing(this.scene);
   this.flags=new T.Group();
   this.left=R.glow(this.flags,0xffa41d,-.77,.982,1.89,.95,.54,1);
   this.right=R.glow(this.flags,0xffa41d,.77,.982,1.89,.95,.54,1);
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
 }
 resize(){
   const w=innerWidth,h=innerHeight;
   this.camera.aspect=w/h;this.renderer.setPixelRatio(Math.min(devicePixelRatio,[.92,1.46,1.9,2.34][this.s.quality])*this.res);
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
 setCar(id,mission){
   this.assignment=mission;this.carId=id;
   if(this.s.detail&&!this.carReady)this.carReady=R.loadConcept().then(()=>{
     this.conceptReady=true;
     if(this.s.detail)this.setCar(this.carId,this.assignment);
     return true;
   }).catch(err=>{console.warn('Using compact garage model',err);return false});
   if(this.hero){this.flags.removeFromParent();this.scene.remove(this.hero);release(this.hero)}
   this.hero=R.contractCar?.(mission,this.s)||(id>=6&&R.coachwork?R.coachwork(id,this.s):
     (this.s.detail&&R.concept(id,this.s))||R.car(id%6,this.s));
   this.hero.userData.body.add(this.flags);
   this.flags.position.set(0,this.hero.userData.realistic?0:-.19,this.hero.userData.realistic?0:.49);
   this.scene.add(this.hero);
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
   if(this.ridge?.root.visible&&!g?.trail){
     this.ridge.root.visible=false;this.scene.fog.near=31;this.weather.flip=0;
   }
   if(g?.reverse&&!g.city)cockpit=false;
   if(g?.trail){if(!this.ridge)this.ridge=new R.Ridge(this);this.ridge.draw(this,g,time,cockpit);return}
   if(g&&g.city){
     if(!this.urban)this.urban=new R.CityView(this);
     this.urban.draw(this,g,time,cockpit);return;
   }
   if(this.urban?.root.visible){this.urban.root.visible=false;this.weather.flip=0;this.scene.fog.near=31}
   const t=this.track,menu=!g,z=menu?0:g.z,x=menu?0:g.x,y=Y(z,t),rot=slope(z,t),cam=this.camera,quality=this.s.quality;
   const elapsed=Math.max(0,Math.min(.1,time-this.previousTime));this.previousTime=time;
   if(!garage){this.doors=false;this.opening=0}
   this.opening=clamp(this.opening+(this.doors?1:-1)*elapsed*1.68,0,1);
   const door=this.opening*this.opening*(3-2*this.opening);
   const chunkId=Math.floor(z/48),far=quality===0?3:quality===1?4:5;
   if(this.chunkId!==chunkId||this.far!==far){
     this.chunkId=chunkId;this.far=far;
     for(const [k,o] of this.chunks){
       if(k<chunkId-2||k>chunkId+far){
         this.scene.remove(o);o.traverse(v=>{if(v.geometry)v.geometry.dispose()});this.chunks.delete(k);
       }
     }
     for(let k=chunkId-2;k<=chunkId+far;k++)if(!this.chunks.has(k)){
       const obj=R.chunk(t,k);this.chunks.set(k,obj);this.scene.add(obj);
     }
   }
   this.scene.fog.far=t[2]==='mist'?118:far*44;
   this.weather.light(this,z,x,time,menu,g);
   this.crossing.update(this,g);
   this.dome.visible=t[0]==='Kigali';
   if(this.dome.visible){
     let dz=Math.floor((z+15)/768)*768+56;
     if(z-dz>29)dz+=768;
     this.dome.position.set(X(dz,t)+29,Y(dz,t),-dz);
   }
   let check=g?Math.min(g.cp,g.finish):0;
   if(g?.multi&&g.lapLength*(g.completed+1)-z<183)check=g.lapLength*(g.completed+1);
   this.gate.visible=!!g&&check-z<183;this.ramp.visible=!!g;
   if(g){
     this.place(this.gate,0,check);
     this.place(this.ramp,0,340+650*Math.ceil((z-345)/650));
   }
   this.hero.visible=!cockpit;this.place(this.hero,x,z,0,menu?(garage?this.angle:.52+.058*Math.sin(time*.52)):0);
   let body=this.hero.userData.body;
   const detail=body.userData;
   const blink=!!g&&g.t%.68<.36;
   this.left.visible=blink&&(g.hazard||g.indicate<0);this.right.visible=blink&&(g.hazard||g.indicate>0);
   if(detail.doors){
     for(const leaf of detail.doors){
       leaf.rotation.x=-door*([0,5,8].includes(this.carId)?1.12:.06);
       leaf.rotation.y=door*([0,5,8].includes(this.carId)?.19:.99)*Math.sign(leaf.position.x);
     }
     for(const mesh of detail.inside)mesh.visible=menu||quality>1;
     R.damage(body,g||{city:true,health:100-(this.s.wear?.[this.carId]||0)});
     if(g?.lights===false)detail.head.color.setHex(0x323843);
     detail.tail.color.setHex(g&&g.braking?0xff555f:0xfb0018);
     detail.signal.color.setHex(blink&&(g.indicate||g.hazard)?0xff7800:0x642100);
   }
   body.position.y=menu?0:g.y+g.ride.heave;
   body.rotation.x=menu?0:g.ride.pitch;
   body.rotation.y=menu?0:-clamp(g.vx*.014*(g.skid?2.45:1),-.42,.42);
   body.rotation.z=menu?0:g.ride.roll;
   for(const wheel of body.userData.wheels){
     R.travel(body,wheel,menu?null:g.ride);
     wheel.rotation.x=-z/(detail.doors?.384:.37);
     if(wheel.position.z<0)wheel.rotation.y=menu?-.15:body.rotation.y*.42;
   }
   for(const stop of body.userData.brakes)stop.material.opacity=g&&g.braking?1.22:.64;
   for(const jet of body.userData.jets){
     jet.visible=!!g&&(g.boost||g.shift>.079&&g.gas&&g.gear>1);
     if(jet.isGroup&&jet.visible)jet.scale.z=.82+.35*Math.sin(53*time+jet.position.x*8);
   }
   const fov=menu?50:cockpit?70:g.boost?69:61;
   cam.fov+=(fov-cam.fov)*.17;cam.updateProjectionMatrix();
   const a=clamp(cam.aspect,.32,1),wide=cam.aspect>1.07;
   const eye=menu?Math.max(5,5.49*.56/a):Math.max(7.2,8.16*.52/a);
   let shake=g&&g.hurt>.8?Math.sin(time*81)*.05:0;
   const dir=Math.atan(rot),j=g?g.y:0;
   if(menu){
     let d=(wide?(garage?6.1:6.8):garage?eye*(1.96+door*.21):eye*1.64)*(this.carId>=9?1.16:1);
     if(garage&&this.orbit)this.angle+=elapsed*.23;
     cam.position.set(X(0,t)-Math.sin(dir)*d,y+(garage?2.78:2.42),Math.cos(dir)*d);
     cam.lookAt(X(0,t)+(garage?.10:.24),y+(wide?.77:garage?-1.14+door*.29:.91),0);
     if(wide)cam.translateX(garage?d*cam.aspect*.19:-d*cam.aspect*.14);
   }else{
     const dist=cockpit?-.43:eye;
     cam.position.set(X(z,t)+x*.92-Math.sin(dir)*dist+shake,y+(cockpit?1.32+g.ride.heave:3.41)+j*.79,-z+Math.cos(dir)*dist);
     cam.lookAt(X(z,t)+x*.84+rot*12,y+((cockpit?.18+g.ride.pitch*3:-1.36)+12*(Y(z+1,t)-y))+j*.27,-z-12);
   }
   if(g?.reverse){
     cam.position.set(X(z,t)+x+Math.sin(dir)*eye,y+3.28,-z-Math.cos(dir)*eye);
     cam.lookAt(X(z,t)+x-rot*10,y-1.38-10*(Y(z+1,t)-y),-z+10);
   }
   if(g?.intro>0&&g.rivals.length&&!cockpit){
     const u=Math.pow(Math.max(0,(g.intro-.3)/2.4),2);
     cam.position.x-=6.7*u;cam.position.y+=4.2*u;
     cam.lookAt(X(z,t)+x*.84+rot*12*(1-u),y-1.36+12*(Y(z+1,t)-y)+2*u,-z-12*(1-u));
   }
   cam.rotateZ(menu?0:-body.rotation.z*.35);
   this.visible={};
   if(g){
     const draw=e=>{
       if(e.z-z>this.scene.fog.far||e.z-z<(g.reverse?-180:cockpit&&quality>0?-64:-7)||e.dead)return;
       let k=e.type,car=e.vehicle||!!e.v||k==='rival';
       const id=k==='rival'?(e.paint??((1+(e.id||0))%6)):k==='truck'?(e.paint||0)%3:k==='sedan'?(e.paint??1):3;
       let o=this.get(car?k+id:k,()=>car?R.fleet(id,k):pickup(k));
       this.place(o,e.x,e.z,car?0:.94+Math.sin(e.z+time*4)*.118,k==='coin'?Math.sin(time*4+e.z)*1.27:0);
       if(car){
         if(e.dir<0)o.rotateY(Math.PI);
         if(e.turn)o.rotateY(e.turn);
         if(e.flash>0)o.position.y+=.18;
         R.driver(o,e,time);
       }
     };
     g.objects.forEach(draw);g.shot.forEach(draw);g.rivals.forEach(draw);if(g.boss)draw(g.boss);
     if(g.peer)draw(g.peer);
     if(g.shield){
       const ring=this.get('ring',()=>new T.Mesh(new T.TorusGeometry(2.14,.044,5,32),new T.MeshBasicMaterial({color:0x51ffff})));
       this.place(ring,x,z,.65);ring.rotateX(Math.PI/2);
     }
   }
   for(const k in this.cache)for(let n=this.visible[k]||0;n<this.cache[k].length;n++)this.cache[k][n].visible=false;
   this.rain.visible=!!quality&&(g?.wet??['rain','snow'].includes(t[2]));
   if(this.rain.visible){
     this.rain.position.set(X(z,t),y-5,-z);
     const p=this.rain.geometry.attributes.position;
     let snow=t[2]==='snow';this.rain.material.opacity=snow?.84:.19;
     for(let i=0;i<p.count;i+=2){let v=(i*7.43-time*(snow?3.2:17))%25;if(v<0)v+=25;p.setY(i,v);p.setY(i+1,v-(snow?.06:.48))}
     p.needsUpdate=true;
   }
   this.cabin.update(cam,cockpit,g);
   this.spray.update(g,this.hero,quality>0&&!cockpit&&(g?.wet??t[2]==='rain'));
   this.weather.draw(this,z,y,menu);
   this.renderer.render(this.scene,cam);
   if(cockpit&&g&&quality>0&&this.res>.72){
     if(!this.rear)this.rear=new RearMirror();
     this.rear.draw(this,g,time);
   }
 }
}
R.View=View;R.RearMirror=RearMirror;
})(RW,THREE);
